"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";

interface StorageSlot {
  name: string;
  type: string;
  slot: number;
  offset: number;
  size: number;
}

interface AnalysisResult {
  proxySlots: StorageSlot[];
  implementationSlots: StorageSlot[];
  proxyUnsupported: string[];
  implementationUnsupported: string[];
  conflicts: Conflict[];
  safetyScore: "Safe" | "Warning" | "Dangerous";
  recommendations: string[];
  hasGap: boolean;
  gapSize?: number;
}

interface Conflict {
  slot: number;
  proxyVar: string;
  implVar: string;
  severity: "high" | "medium" | "low";
  description: string;
}

// ---------------------------------------------------------------------------
// Storage layout, following the Solidity rules in
// https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html:
// - value types are packed in declaration order; one that does not fit in the
//   rest of the current slot starts the next slot;
// - mappings, dynamic arrays, bytes and string take one full slot;
// - structs and fixed-size arrays start a new slot, occupy whole slots, and the
//   variable after them starts a new slot too;
// - constant, immutable and transient variables take no storage slot.
// ---------------------------------------------------------------------------

/** How a type occupies storage: packed bytes, or a number of whole slots. */
type TypeLayout = { kind: "bytes"; bytes: number } | { kind: "slots"; slots: number };

interface Declaration {
  type: string;
  name: string;
  modifiers: string[];
  initializer?: string;
}

interface TypeDefinitions {
  structs: Map<string, Declaration[]>;
  enums: Map<string, number>;
  valueTypes: Map<string, string>;
  constants: Map<string, number>;
}

export interface StorageLayout {
  slots: StorageSlot[];
  /** Declarations whose size could not be determined; later slots may be off. */
  unsupported: string[];
}

type SourceItem =
  | { kind: "statement"; text: string }
  | { kind: "block"; header: string; body: string };

const DECLARATION_MODIFIERS = new Set([
  "public",
  "private",
  "internal",
  "constant",
  "immutable",
  "transient",
  "override",
  "virtual",
]);
const NO_STORAGE_MODIFIERS = ["constant", "immutable", "transient"];
const NON_DECLARATION_STATEMENT =
  /^(using|event|error|import|pragma|type|function\s+\w|modifier|constructor|fallback|receive|return|emit|delete|if|for|while|do|assembly)\b/;
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/**
 * Removes comments and blanks the contents of string literals, so that braces,
 * semicolons and slashes inside them do not confuse the statement splitter.
 */
function stripCommentsAndStrings(source: string): string {
  let out = "";
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === "/" && next === "/") {
      while (i < source.length && source[i] !== "\n") i++;
    } else if (ch === "/" && next === "*") {
      const end = source.indexOf("*/", i + 2);
      i = end === -1 ? source.length : end + 2;
      out += " ";
    } else if (ch === '"' || ch === "'") {
      out += ch;
      i++;
      while (i < source.length && source[i] !== ch && source[i] !== "\n") {
        if (source[i] === "\\") i++;
        i++;
        out += " ";
      }
      out += ch;
      i++;
    } else {
      out += ch;
      i++;
    }
  }
  return out;
}

/** Splits text into `;`-terminated statements and `{ }` blocks at depth 0. */
function splitTopLevel(text: string): SourceItem[] {
  const items: SourceItem[] = [];
  let buffer = "";
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === ";") {
      if (buffer.trim()) items.push({ kind: "statement", text: buffer.trim() });
      buffer = "";
      i++;
    } else if (ch === "{") {
      let depth = 1;
      let j = i + 1;
      while (j < text.length && depth > 0) {
        if (text[j] === "{") depth++;
        else if (text[j] === "}") depth--;
        j++;
      }
      const body = text.slice(i + 1, depth === 0 ? j - 1 : j);
      items.push({ kind: "block", header: buffer.trim(), body });
      buffer = "";
      i = j;
    } else if (ch === "}") {
      buffer = "";
      i++;
    } else {
      buffer += ch;
      i++;
    }
  }
  return items;
}

/** Index of the closing bracket that matches the opening one at `start`. */
function matchingBracket(text: string, start: number, open: string, close: string): number {
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === open) depth++;
    else if (text[i] === close && --depth === 0) return i;
  }
  return -1;
}

/** Parses `type [modifiers] name [= value]`, or returns null for anything else. */
function parseDeclaration(statement: string): Declaration | null {
  const text = statement.replace(/\s+/g, " ").trim();
  if (!text || NON_DECLARATION_STATEMENT.test(text)) return null;

  // Split off an initializer: the first "=" outside brackets that is not "=>" or "==".
  let initializer: string | undefined;
  let left = text;
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    else if (ch === "=" && depth === 0 && text[i + 1] !== ">" && text[i + 1] !== "=" && text[i - 1] !== "=") {
      left = text.slice(0, i).trim();
      initializer = text.slice(i + 1).trim();
      break;
    }
  }

  let type: string;
  let rest: string;
  if (/^mapping\s*\(/.test(left)) {
    const end = matchingBracket(left, left.indexOf("("), "(", ")");
    if (end === -1) return null;
    type = left.slice(0, end + 1).replace(/\s+/g, " ");
    rest = left.slice(end + 1);
  } else if (/^function\s*\(/.test(left)) {
    // Function-type variables are recognized but not laid out.
    return { type: "function", name: left.split(" ").at(-1) ?? "", modifiers: [], initializer };
  } else {
    const match = left.match(/^([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)( payable\b)?/);
    if (!match) return null;
    type = match[1] + (match[2] ? " payable" : "");
    rest = left.slice(match[0].length);
  }

  // Array suffixes such as [] or [50] (possibly nested).
  rest = rest.trimStart();
  while (rest.startsWith("[")) {
    const end = matchingBracket(rest, 0, "[", "]");
    if (end === -1) return null;
    type += `[${rest.slice(1, end).trim()}]`;
    rest = rest.slice(end + 1).trimStart();
  }

  const tokens = rest.replace(/override\s*\([^)]*\)/g, "override").split(" ").filter(Boolean);
  const name = tokens.pop();
  if (!name || !IDENTIFIER.test(name) || DECLARATION_MODIFIERS.has(name)) return null;
  if (!tokens.every((token) => DECLARATION_MODIFIERS.has(token))) return null;
  return { type, name, modifiers: tokens, initializer };
}

function parseIntegerLiteral(value: string, constants: Map<string, number>): number | null {
  const literal = value.trim().replace(/_/g, "");
  if (/^\d+$/.test(literal)) return Number(literal);
  if (/^0x[0-9a-fA-F]+$/.test(literal)) return parseInt(literal, 16);
  return constants.get(value.trim()) ?? null;
}

/** Lays out declarations from slot 0; returns their slots and the number of slots used. */
function layoutDeclarations(
  declarations: Declaration[],
  defs: TypeDefinitions,
  seenStructs: Set<string>,
): StorageLayout & { slotCount: number } {
  const slots: StorageSlot[] = [];
  const unsupported: string[] = [];
  let slot = 0;
  let offset = 0;

  for (const declaration of declarations) {
    if (declaration.modifiers.some((m) => NO_STORAGE_MODIFIERS.includes(m))) continue;
    const layout = resolveType(declaration.type, defs, seenStructs);
    if (!layout) {
      unsupported.push(declaration.name);
      continue;
    }
    if (layout.kind === "bytes") {
      if (offset + layout.bytes > 32) {
        slot++;
        offset = 0;
      }
      slots.push({ name: declaration.name, type: declaration.type, slot, offset, size: layout.bytes });
      offset += layout.bytes;
    } else {
      // Whole-slot items start a new slot, and so does whatever follows them.
      if (offset > 0) {
        slot++;
        offset = 0;
      }
      slots.push({ name: declaration.name, type: declaration.type, slot, offset: 0, size: layout.slots * 32 });
      slot += layout.slots;
    }
  }

  return { slots, unsupported, slotCount: slot + (offset > 0 ? 1 : 0) };
}

function resolveType(type: string, defs: TypeDefinitions, seenStructs: Set<string>): TypeLayout | null {
  if (type.startsWith("mapping")) return { kind: "slots", slots: 1 };
  // Function-type variables (8 or 24 bytes) are not laid out.
  if (type === "function") return null;

  // T[a][b] is an array of b elements of T[a]: the last brackets are outermost.
  const array = type.match(/^(.*)\[([^\]]*)\]$/);
  if (array) {
    const [, elementType, lengthText] = array;
    if (lengthText === "") return { kind: "slots", slots: 1 };
    const length = parseIntegerLiteral(lengthText, defs.constants);
    const element = resolveType(elementType, defs, seenStructs);
    if (!length || !element) return null;
    if (element.kind === "slots") return { kind: "slots", slots: length * element.slots };
    const perSlot = Math.floor(32 / element.bytes);
    return { kind: "slots", slots: Math.ceil(length / perSlot) };
  }

  if (type === "bool") return { kind: "bytes", bytes: 1 };
  if (type === "address" || type === "address payable") return { kind: "bytes", bytes: 20 };
  if (type === "bytes" || type === "string") return { kind: "slots", slots: 1 };

  const int = type.match(/^u?int(\d*)$/);
  if (int) {
    const bits = int[1] ? Number(int[1]) : 256;
    return bits >= 8 && bits <= 256 && bits % 8 === 0 ? { kind: "bytes", bytes: bits / 8 } : null;
  }
  const fixedBytes = type.match(/^bytes(\d+)$/);
  if (fixedBytes) {
    const bytes = Number(fixedBytes[1]);
    return bytes >= 1 && bytes <= 32 ? { kind: "bytes", bytes } : null;
  }

  const struct = defs.structs.get(type);
  if (struct) {
    if (seenStructs.has(type)) return null;
    const inner = layoutDeclarations(struct, defs, new Set([...seenStructs, type]));
    if (inner.unsupported.length > 0) return null;
    return { kind: "slots", slots: Math.max(inner.slotCount, 1) };
  }
  const enumMembers = defs.enums.get(type);
  if (enumMembers !== undefined) return { kind: "bytes", bytes: enumMembers <= 256 ? 1 : 2 };
  const underlying = defs.valueTypes.get(type);
  if (underlying) return resolveType(underlying, defs, seenStructs);

  // A dotted name (Library.Struct) is defined elsewhere: its size is unknown.
  if (type.includes(".") || !IDENTIFIER.test(type)) return null;
  // Any other name not defined in the paste is taken as a contract or
  // interface type, which is stored as a 20-byte address.
  return { kind: "bytes", bytes: 20 };
}

/**
 * Reads the state variables of pasted Solidity (one or more contracts in
 * inheritance order, or bare declarations) and assigns their storage slots.
 * Struct, enum and user-defined value type definitions in the paste are used
 * for sizes; inherited contracts that are not pasted are not followed.
 */
export function parseStorageLayout(source: string): StorageLayout {
  const topLevel = splitTopLevel(stripCommentsAndStrings(source));
  const containers = topLevel.filter(
    (item): item is Extract<SourceItem, { kind: "block" }> =>
      item.kind === "block" && /^(abstract\s+)?(contract|library|interface)\b/.test(item.header),
  );
  const scopes = [topLevel, ...containers.map((container) => splitTopLevel(container.body))];

  const defs: TypeDefinitions = {
    structs: new Map(),
    enums: new Map(),
    valueTypes: new Map(),
    constants: new Map(),
  };
  for (const items of scopes) {
    for (const item of items) {
      if (item.kind === "block") {
        const struct = item.header.match(/^struct\s+(\w+)$/);
        if (struct) {
          const members = splitTopLevel(item.body)
            .flatMap((member) => (member.kind === "statement" ? [parseDeclaration(member.text)] : []))
            .filter((member): member is Declaration => member !== null);
          defs.structs.set(struct[1], members);
        }
        const enumMatch = item.header.match(/^enum\s+(\w+)$/);
        if (enumMatch) defs.enums.set(enumMatch[1], item.body.split(",").filter((m) => m.trim()).length);
      } else {
        const valueType = item.text.match(/^type\s+(\w+)\s+is\s+(\w+)$/);
        if (valueType) defs.valueTypes.set(valueType[1], valueType[2]);
      }
    }
  }

  // State variables come from the contract bodies, or from the whole paste when
  // it has no contract wrapper. Interfaces and libraries hold no state.
  const stateScopes =
    containers.length > 0
      ? containers
          .filter((container) => /^(abstract\s+)?contract\b/.test(container.header))
          .map((container) => splitTopLevel(container.body))
      : [topLevel];
  const declarations = stateScopes
    .flat()
    .flatMap((item) => (item.kind === "statement" ? [parseDeclaration(item.text)] : []))
    .filter((declaration): declaration is Declaration => declaration !== null);

  for (const declaration of declarations) {
    if (declaration.modifiers.includes("constant") && declaration.initializer) {
      const value = parseIntegerLiteral(declaration.initializer, defs.constants);
      if (value !== null) defs.constants.set(declaration.name, value);
    }
  }

  const { slots, unsupported } = layoutDeclarations(declarations, defs, new Set());
  return { slots, unsupported };
}

/** First slot shared by two storage items, or null when their bytes do not overlap. */
function overlappingSlot(a: StorageSlot, b: StorageSlot): number | null {
  const startA = a.slot * 32 + a.offset;
  const startB = b.slot * 32 + b.offset;
  const start = Math.max(startA, startB);
  const end = Math.min(startA + a.size, startB + b.size);
  return start < end ? Math.floor(start / 32) : null;
}

/** Same variable declared at the same place on both sides: shared storage, not a collision. */
function isSameVariable(a: StorageSlot, b: StorageSlot): boolean {
  return a.name === b.name && a.type === b.type && a.slot === b.slot && a.offset === b.offset && a.size === b.size;
}

export function DelegatecallAnalyzerTool() {
  const t = useTranslations("toolUI.delegatecall-analyzer");
  const [proxySource, setProxySource] = useState("");
  const [implementationSource, setImplementationSource] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const detectConflicts = (
    proxySlots: StorageSlot[],
    implSlots: StorageSlot[]
  ): Conflict[] => {
    const conflicts: Conflict[] = [];

    // Slot collisions: different variables whose bytes overlap. The same
    // variable at the same place on both sides is shared storage, not a collision.
    proxySlots.forEach((proxySlot) => {
      implSlots.forEach((implSlot) => {
        if (isSameVariable(proxySlot, implSlot)) return;
        const slot = overlappingSlot(proxySlot, implSlot);
        if (slot === null) return;
        conflicts.push({
          slot,
          proxyVar: proxySlot.name,
          implVar: implSlot.name,
          severity: "high",
          description: t("collisionDescription", { slot, proxyName: proxySlot.name, implName: implSlot.name }),
        });
      });
    });

    // Check for type mismatches in same position
    proxySlots.forEach((proxySlot, idx) => {
      if (idx < implSlots.length) {
        const implSlot = implSlots[idx];
        if (proxySlot.type !== implSlot.type && proxySlot.slot === implSlot.slot) {
          conflicts.push({
            slot: proxySlot.slot,
            proxyVar: proxySlot.name,
            implVar: implSlot.name,
            severity: "medium",
            description: t("typeMismatchDescription", { slot: proxySlot.slot, proxyName: proxySlot.name, proxyType: proxySlot.type, implName: implSlot.name, implType: implSlot.type }),
          });
        }
      }
    });

    return conflicts;
  };

  // A missing __gap is advice for future upgrades, not a problem with this
  // pair of layouts, so it only adds a recommendation.
  const calculateSafetyScore = (conflicts: Conflict[]): "Safe" | "Warning" | "Dangerous" => {
    if (conflicts.some((c) => c.severity === "high")) {
      return "Dangerous";
    }
    if (conflicts.some((c) => c.severity === "medium")) {
      return "Warning";
    }
    return "Safe";
  };

  const generateRecommendations = (
    conflicts: Conflict[],
    hasGap: boolean,
    proxySlots: StorageSlot[]
  ): string[] => {
    const recommendations: string[] = [];

    if (conflicts.length > 0) {
      recommendations.push(t("recResolveConflicts"));
    }

    if (!hasGap) {
      recommendations.push(t("recAddGap"));
    }

    const highConflicts = conflicts.filter((c) => c.severity === "high");
    if (highConflicts.length > 0) {
      recommendations.push(t("recCritical"));
      recommendations.push(t("recImplAfterProxy"));
    }

    if (proxySlots.some((s) => s.name === "_owner" || s.name === "owner")) {
      recommendations.push(t("recOwnership"));
    }

    if (recommendations.length === 0) {
      recommendations.push(t("recSafe"));
    }

    return recommendations;
  };

  const handleAnalyze = () => {
    setError("");
    setResult(null);
    setLoading(true);

    try {
      if (!proxySource || !implementationSource) {
        throw new Error(t("errorProvideSources"));
      }

      const proxyLayout = parseStorageLayout(proxySource);
      const implementationLayout = parseStorageLayout(implementationSource);
      const proxySlots = proxyLayout.slots;
      const implementationSlots = implementationLayout.slots;
      const conflicts = detectConflicts(proxySlots, implementationSlots);

      const gapSlot = implementationSlots.find((slot) => slot.name === "__gap");
      const hasGap = gapSlot !== undefined;
      const gapSize = gapSlot ? gapSlot.size / 32 : undefined;

      const safetyScore = calculateSafetyScore(conflicts);
      const recommendations = generateRecommendations(conflicts, hasGap, proxySlots);

      setResult({
        proxySlots,
        implementationSlots,
        proxyUnsupported: proxyLayout.unsupported,
        implementationUnsupported: implementationLayout.unsupported,
        conflicts,
        safetyScore,
        recommendations,
        hasGap,
        gapSize,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : t("errorGeneric"));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setProxySource("");
    setImplementationSource("");
    setResult(null);
    setError("");
  };

  const getSafetyColor = (score: string) => {
    switch (score) {
      case "Safe":
        return "text-[var(--color-green-500)] bg-[var(--color-green-50)] border-green-500/30";
      case "Warning":
        return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30";
      case "Dangerous":
        return "text-[var(--color-red-500)] bg-[var(--color-red-50)] border-red-500/30";
      default:
        return "text-gray-400 bg-gray-500/10 border-gray-500/30";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-500/20 border-red-500/50 text-[var(--color-red-500)]";
      case "medium":
        return "bg-yellow-500/20 border-yellow-500/50 text-yellow-400";
      case "low":
        return "bg-blue-500/20 border-blue-500/50 text-blue-400";
      default:
        return "bg-gray-500/20 border-gray-500/50 text-gray-400";
    }
  };

  const safetyLabels: Record<AnalysisResult["safetyScore"], string> = {
    Safe: t("safetySafe"),
    Warning: t("safetyWarning"),
    Dangerous: t("safetyDangerous"),
  };

  const severityLabels: Record<Conflict["severity"], string> = {
    high: t("severityHigh"),
    medium: t("severityMedium"),
    low: t("severityLow"),
  };

  return (
    <div className="space-y-6">
      {/* Proxy Contract */}
      <div>
        <Label className="mb-2 block text-sm">{t("proxyContractLabel")}</Label>
        <Textarea
          value={proxySource}
          onChange={(e) => setProxySource(e.target.value)}
          placeholder={`contract Proxy {
    address private _implementation;
    address private _owner;
    // ... storage variables
}`}
          className="font-mono text-xs min-h-[150px]"
        />
      </div>

      {/* Implementation Contract */}
      <div>
        <Label className="mb-2 block text-sm">{t("implementationContractLabel")}</Label>
        <Textarea
          value={implementationSource}
          onChange={(e) => setImplementationSource(e.target.value)}
          placeholder={`contract Implementation {
    uint256 private _value;
    address private _admin;
    uint256[48] private __gap;
    // ... storage variables
}`}
          className="font-mono text-xs min-h-[150px]"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button onClick={handleAnalyze} variant="primary" className="flex-1" disabled={loading}>
          {loading ? t("analyzing") : t("analyzeStorageLayout")}
        </Button>
        <Button onClick={handleReset}>
          {t("reset")}
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium">{error}</div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Safety Score */}
          <div className={`p-4 rounded-[12px] border ${getSafetyColor(result.safetyScore)}`}>
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold">{t("safetyScore")}</Label>
              <span className="text-lg font-bold">{safetyLabels[result.safetyScore]}</span>
            </div>
            {result.hasGap && (
              <div className="text-xs mt-2">
                {t("storageGapDetected", { gapSize: result.gapSize ?? 0 })}
              </div>
            )}
          </div>

          {/* Conflicts */}
          {result.conflicts.length > 0 && (
            <div className="p-4 rounded-[12px] border bg-[var(--color-gray-0)] border-[var(--color-gray-200)]">
              <Label className="text-sm mb-3 block text-[var(--color-red-500)] font-semibold">
                {t("storageConflicts", { count: result.conflicts.length })}
              </Label>
              <div className="space-y-2">
                {result.conflicts.map((conflict, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-[12px] border ${getSeverityColor(conflict.severity)}`}
                  >
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <div className="font-mono text-sm font-semibold">
                        {t("slot", { slot: conflict.slot })}
                      </div>
                      <span className="text-xs uppercase font-semibold whitespace-nowrap">
                        {severityLabels[conflict.severity]}
                      </span>
                    </div>
                    <div className="text-sm break-words">{conflict.description}</div>
                    <div className="flex flex-wrap gap-2 mt-2 text-xs">
                      <span className="bg-[var(--color-gray-0)] px-2 py-1 rounded-[12px] break-all">
                        {t("proxyPrefix")} {conflict.proxyVar}
                      </span>
                      <span className="bg-[var(--color-gray-0)] px-2 py-1 rounded-[12px] break-all">
                        {t("implPrefix")} {conflict.implVar}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Storage Layout Comparison */}
          <div className="p-4 rounded-[12px] border bg-[var(--color-gray-0)] border-[var(--color-gray-200)]">
            <Label className="text-sm mb-3 block">{t("storageLayoutComparison")}</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Proxy Storage */}
              <div>
                <div className="text-xs text-gray-400 mb-2 font-semibold">
                  {t("proxyContract")}
                </div>
                <div className="space-y-1">
                  {result.proxySlots.length > 0 ? (
                    result.proxySlots.map((slot, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-[12px] bg-[var(--color-gray-0)] border border-[var(--color-gray-200)] text-xs"
                      >
                        <div className="flex items-center justify-between mb-1 gap-2">
                          <span className="font-mono font-semibold text-blue-400 break-all">
                            {slot.name}
                          </span>
                          <span className="text-gray-500 whitespace-nowrap">{t("slot", { slot: slot.slot })}</span>
                        </div>
                        <div className="text-gray-400 break-all">
                          {t("slotDetails", { type: slot.type, offset: slot.offset, size: slot.size })}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-gray-500">{t("noStorage")}</div>
                  )}
                  {result.proxyUnsupported.length > 0 && (
                    <div className="text-xs text-yellow-400">
                      {t("unsupportedDeclarations", { names: result.proxyUnsupported.join(", ") })}
                    </div>
                  )}
                </div>
              </div>

              {/* Implementation Storage */}
              <div>
                <div className="text-xs text-gray-400 mb-2 font-semibold">
                  {t("implementationContract")}
                </div>
                <div className="space-y-1">
                  {result.implementationSlots.length > 0 ? (
                    result.implementationSlots.map((slot, idx) => (
                      <div
                        key={idx}
                        className={`p-2 rounded-[12px] border text-xs ${
                          slot.name === "__gap"
                            ? "bg-[var(--color-green-50)] border-green-500/30"
                            : "bg-[var(--color-gray-0)] border-[var(--color-gray-200)]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1 gap-2">
                          <span
                            className={`font-mono font-semibold break-all ${
                              slot.name === "__gap" ? "text-[var(--color-green-500)]" : "text-blue-400"
                            }`}
                          >
                            {slot.name}
                          </span>
                          <span className="text-gray-500 whitespace-nowrap">{t("slot", { slot: slot.slot })}</span>
                        </div>
                        <div className="text-gray-400 break-all">
                          {t("slotDetails", { type: slot.type, offset: slot.offset, size: slot.size })}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-gray-500">{t("noStorage")}</div>
                  )}
                  {result.implementationUnsupported.length > 0 && (
                    <div className="text-xs text-yellow-400">
                      {t("unsupportedDeclarations", { names: result.implementationUnsupported.join(", ") })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="p-4 rounded-[12px] border bg-[var(--color-gray-0)] border-[var(--color-gray-200)]">
            <Label className="text-sm mb-3 block">{t("recommendations")}</Label>
            <ul className="space-y-2">
              {result.recommendations.map((rec, idx) => (
                <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                  <span className="text-blue-400 mt-0.5">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export const delegatecallAnalyzerConfig: ToolConfig = {
  id: "delegatecall-analyzer",
  name: "Delegate Call Analyzer",
  description: "Analyze storage layout compatibility for upgradeable proxy contracts",
  category: "web3",
  component: DelegatecallAnalyzerTool,
  sections: [
    {
      title: "What is Delegatecall?",
      content:
        "Delegatecall executes code from another contract in the context of the calling contract. This means it uses the caller's storage, making it essential for upgradeable proxy patterns.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            Delegatecall preserves msg.sender and msg.value while executing another contract&apos;s code in the caller&apos;s storage context. Storage slots are accessed by position (0, 1, 2...), not by variable names. This enables proxies to run implementation logic while maintaining proxy state, but requires careful storage layout alignment.
          </p>

          <h4 className="text-base font-semibold mb-2">Storage Layout Compatibility</h4>
          <p className="text-sm mb-4">
            When upgrading a proxy, the new implementation must maintain storage compatibility with the old one. Variables must be in the same order, and new variables should only be appended at the end.
          </p>

          <h4 className="text-base font-semibold mb-2">Storage Collisions</h4>
          <p className="text-sm mb-4">
            Storage collisions occur when proxy and implementation contracts use the same storage slots. This can lead to data corruption and security vulnerabilities. Always ensure proxy uses different slots.
          </p>

          <h4 className="text-base font-semibold mb-2">Storage Gaps</h4>
          <p className="text-sm">
            A storage gap (e.g., uint256[50] private __gap) reserves storage slots for future variables in upgradeable contracts, allowing you to add new state variables without affecting existing storage layout.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Aave V3 Pool (0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2)",
      content: "EIP-1967 Transparent Proxy with complex storage. Implementation extends base contracts with __gap[50] to allow safe future upgrades.",
      type: "code",
    },
    {
      title: "Compound III (0xc3d67e4b63a3c385042d8d6b13e3e0ff485e0994)",
      content: "EIP-1967 UUPS Proxy. Verify storage layout matches when upgrading - reOrdering state vars or changing types will corrupt user balances.",
      type: "text",
    },
    {
      title: "Safe Storage Gap Pattern",
      content: "Add uint256[50] private __gap; at end of implementation. This reserves slots for future vars without breaking existing storage layout.",
      type: "code",
    },
  ],
  codeSnippet: `// No external packages needed - pure TypeScript
// Simplified Solidity storage layout: value types, mappings, string/bytes and
// fixed or dynamic arrays of value types. For real projects, read the
// compiler's layout: forge inspect MyContract storageLayout

interface StorageSlot {
  name: string;
  type: string;
  slot: number;
  offset: number;
  size: number; // bytes
}

function valueTypeSize(type: string): number | null {
  if (type === 'bool') return 1;
  if (type === 'address') return 20;
  const int = type.match(/^u?int(\\d*)$/);
  if (int) return (int[1] ? Number(int[1]) : 256) / 8;
  const fixedBytes = type.match(/^bytes(\\d+)$/);
  if (fixedBytes) return Number(fixedBytes[1]);
  return null;
}

function parseStorageLayout(source: string): StorageSlot[] {
  const slots: StorageSlot[] = [];
  let slot = 0;
  let offset = 0;
  const declaration =
    /^\\s*(mapping\\s*\\(.*\\)|\\w+(?:\\[\\d*\\])*)\\s+((?:\\w+\\s+)*)(\\w+)\\s*(?:=[^;]*)?;/;

  for (const line of source.split('\\n')) {
    const match = line.match(declaration);
    if (!match) continue;
    const [, type, modifiers, name] = match;
    // constant and immutable variables take no storage slot
    if (/\\b(constant|immutable)\\b/.test(modifiers)) continue;

    const array = type.match(/^(\\w+)\\[(\\d*)\\]$/);
    const valueSize = valueTypeSize(type);
    if (valueSize !== null) {
      // Pack into the current slot, or start the next one
      if (offset + valueSize > 32) { slot++; offset = 0; }
      slots.push({ name, type, slot, offset, size: valueSize });
      offset += valueSize;
      continue;
    }

    // Mappings, dynamic arrays, string, bytes: one full slot.
    // Fixed arrays (such as __gap): whole slots, starting a new slot.
    let slotCount = 1;
    if (array && array[2]) {
      const elementSize = valueTypeSize(array[1]) ?? 32;
      slotCount = Math.ceil(Number(array[2]) / Math.floor(32 / elementSize));
    }
    if (offset > 0) { slot++; offset = 0; }
    slots.push({ name, type, slot, offset: 0, size: slotCount * 32 });
    slot += slotCount;
  }

  return slots;
}

// Different variables sharing bytes collide; the same variable declared at
// the same place on both sides is shared storage, not a collision.
function detectConflicts(proxySlots: StorageSlot[], implSlots: StorageSlot[]): string[] {
  const conflicts: string[] = [];
  for (const p of proxySlots) {
    for (const i of implSlots) {
      const same = p.name === i.name && p.type === i.type && p.slot === i.slot && p.offset === i.offset;
      const pStart = p.slot * 32 + p.offset;
      const iStart = i.slot * 32 + i.offset;
      const overlap = Math.max(pStart, iStart) < Math.min(pStart + p.size, iStart + i.size);
      if (overlap && !same) {
        conflicts.push('Conflict: ' + p.name + ' (proxy) vs ' + i.name + ' (impl)');
      }
    }
  }
  return conflicts;
}

// Example
const proxySource = \`
  address private _implementation;
  address private _owner;
\`;

const implSource = \`
  uint256 private _value;
  address private _admin;
  uint256[48] private __gap;
\`;

const proxySlots = parseStorageLayout(proxySource);
const implSlots = parseStorageLayout(implSource);
const conflicts = detectConflicts(proxySlots, implSlots);

console.log('Proxy slots:', proxySlots);
console.log('Implementation slots:', implSlots);
console.log('Conflicts:', conflicts);`,
  references: [
    {
      title: "OpenZeppelin Proxy Upgrade Pattern",
      url: "https://docs.openzeppelin.com/upgrades-plugins/1.x/proxies",
    },
    {
      title: "Writing Upgradeable Contracts",
      url: "https://docs.openzeppelin.com/upgrades-plugins/1.x/writing-upgradeable",
    },
  ],
};
