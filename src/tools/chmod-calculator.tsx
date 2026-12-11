"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ToolConfig } from "@/types/tool";

interface PermissionSet {
  read: boolean;
  write: boolean;
  execute: boolean;
}

// The optional leading octal digit: setuid (4), setgid (2) and sticky (1).
interface SpecialBits {
  setuid: boolean;
  setgid: boolean;
  sticky: boolean;
}

interface Permissions {
  owner: PermissionSet;
  group: PermissionSet;
  other: PermissionSet;
  special: SpecialBits;
}

type Role = "owner" | "group" | "other";

const ROLES: readonly Role[] = ["owner", "group", "other"];

const DEFAULT_PERMISSIONS: Permissions = {
  owner: { read: true, write: true, execute: true },
  group: { read: true, write: false, execute: true },
  other: { read: true, write: false, execute: true },
  special: { setuid: false, setgid: false, sticky: false },
};

// Each special bit shows in the execute position of one role: setuid on the owner,
// setgid on the group, sticky on other.
const SPECIAL_SLOTS: Record<Role, { bit: keyof SpecialBits; letter: "s" | "t" }> = {
  owner: { bit: "setuid", letter: "s" },
  group: { bit: "setgid", letter: "s" },
  other: { bit: "sticky", letter: "t" },
};

// 3 digits, or 4 with the special bits in front (4755, 2755, 1777).
const NUMERIC_PATTERN = /^[0-7]{3,4}$/;

// Each position takes only its own letter or "-". The execute positions also take
// s or S (owner and group) and t or T (other): lowercase when execute is set too,
// uppercase when only the special bit is.
const SYMBOLIC_PATTERN = /^[r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-]$/;

function permissionToNumber(perm: PermissionSet): number {
  return (perm.read ? 4 : 0) + (perm.write ? 2 : 0) + (perm.execute ? 1 : 0);
}

function numberToPermission(num: number): PermissionSet {
  return {
    read: (num & 4) !== 0,
    write: (num & 2) !== 0,
    execute: (num & 1) !== 0,
  };
}

function specialToNumber(special: SpecialBits): number {
  return (special.setuid ? 4 : 0) + (special.setgid ? 2 : 0) + (special.sticky ? 1 : 0);
}

function numberToSpecial(num: number): SpecialBits {
  return {
    setuid: (num & 4) !== 0,
    setgid: (num & 2) !== 0,
    sticky: (num & 1) !== 0,
  };
}

function roleToSymbolic(perms: Permissions, role: Role): string {
  const perm = perms[role];
  const { bit, letter } = SPECIAL_SLOTS[role];
  let execute = perm.execute ? "x" : "-";
  if (perms.special[bit]) execute = perm.execute ? letter : letter.toUpperCase();
  return (perm.read ? "r" : "-") + (perm.write ? "w" : "-") + execute;
}

// The special digit is only written when one of its bits is set, so 755 stays 755.
function toNumeric(perms: Permissions): string {
  const special = specialToNumber(perms.special);
  const modes = ROLES.map((role) => permissionToNumber(perms[role])).join("");
  return special === 0 ? modes : `${special}${modes}`;
}

function toSymbolic(perms: Permissions): string {
  return ROLES.map((role) => roleToSymbolic(perms, role)).join("");
}

function parseNumeric(value: string): Permissions | null {
  if (!NUMERIC_PATTERN.test(value)) return null;
  const [special, owner, group, other] = value.padStart(4, "0").split("").map(Number);
  return {
    owner: numberToPermission(owner),
    group: numberToPermission(group),
    other: numberToPermission(other),
    special: numberToSpecial(special),
  };
}

function parseSymbolic(value: string): Permissions | null {
  if (!SYMBOLIC_PATTERN.test(value)) return null;
  const triplet = (start: number): { perm: PermissionSet; special: boolean } => {
    const execute = value[start + 2];
    return {
      perm: {
        read: value[start] === "r",
        write: value[start + 1] === "w",
        execute: execute === "x" || execute === "s" || execute === "t",
      },
      special: execute !== "x" && execute !== "-",
    };
  };
  const owner = triplet(0);
  const group = triplet(3);
  const other = triplet(6);
  return {
    owner: owner.perm,
    group: group.perm,
    other: other.perm,
    special: { setuid: owner.special, setgid: group.special, sticky: other.special },
  };
}

export function ChmodCalculatorTool() {
  const t = useTranslations("toolUI.chmod-calculator");
  const [permissions, setPermissions] = useState<Permissions>(DEFAULT_PERMISSIONS);
  const [numericInput, setNumericInput] = useState(toNumeric(DEFAULT_PERMISSIONS));
  const [symbolicInput, setSymbolicInput] = useState(toSymbolic(DEFAULT_PERMISSIONS));
  // Set while the text in a field cannot be read; the other views keep the last valid value.
  const [numericError, setNumericError] = useState(false);
  const [symbolicError, setSymbolicError] = useState(false);

  // Permissions and both text forms change together, in the handler: an effect copying them
  // into the inputs rendered every toggle twice.
  const applyPermissions = (next: Permissions) => {
    setPermissions(next);
    setNumericInput(toNumeric(next));
    setSymbolicInput(toSymbolic(next));
    setNumericError(false);
    setSymbolicError(false);
  };

  const handleCheckboxChange = (role: Role, permission: keyof PermissionSet, checked: boolean) => {
    applyPermissions({
      ...permissions,
      [role]: {
        ...permissions[role],
        [permission]: checked,
      },
    });
  };

  const handleSpecialChange = (bit: keyof SpecialBits, checked: boolean) => {
    applyPermissions({
      ...permissions,
      special: { ...permissions.special, [bit]: checked },
    });
  };

  // The field being typed in keeps its text (a leading 0 in 0755 is not rewritten away).
  const handleNumericChange = (value: string) => {
    const next = parseNumeric(value);
    if (next) applyPermissions(next);
    setNumericInput(value);
    setNumericError(next === null);
  };

  const handleSymbolicChange = (value: string) => {
    const next = parseSymbolic(value);
    if (next) applyPermissions(next);
    setSymbolicInput(value);
    setSymbolicError(next === null);
  };

  const handleReset = () => {
    applyPermissions(DEFAULT_PERMISSIONS);
  };

  const roleLabels: Record<Role, string> = {
    owner: t("roleOwner"),
    group: t("roleGroup"),
    other: t("roleOther"),
  };

  const presets = [
    { label: "755 (rwxr-xr-x)", value: "755", desc: "Standard for directories/executables" },
    { label: "644 (rw-r--r--)", value: "644", desc: "Standard for files" },
    { label: "777 (rwxrwxrwx)", value: "777", desc: "Full permissions (caution)" },
    { label: "700 (rwx------)", value: "700", desc: "Owner only" },
    { label: "600 (rw-------)", value: "600", desc: "Private file" },
    { label: "444 (r--r--r--)", value: "444", desc: "Read-only for all" },
  ];

  // A plain render helper, not a component defined during render: a nested
  // component gets a new identity each render, remounting the checkboxes and
  // dropping keyboard focus on every toggle.
  const renderPermissionCheckboxes = (role: Role, label: string) => (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="flex gap-4">
        <Checkbox
          checked={permissions[role].read}
          onChange={(e) => handleCheckboxChange(role, "read", e.target.checked)}
          label={`${t("read")} (r)`}
        />
        <Checkbox
          checked={permissions[role].write}
          onChange={(e) => handleCheckboxChange(role, "write", e.target.checked)}
          label={`${t("write")} (w)`}
        />
        <Checkbox
          checked={permissions[role].execute}
          onChange={(e) => handleCheckboxChange(role, "execute", e.target.checked)}
          label={`${t("execute")} (x)`}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Permission Checkboxes */}
      <div className="space-y-4 p-4 bg-[var(--color-gray-0)] border border-border rounded-[12px]">
        {renderPermissionCheckboxes("owner", t("ownerLabel"))}
        {renderPermissionCheckboxes("group", t("groupLabel"))}
        {renderPermissionCheckboxes("other", t("otherLabel"))}
        <div className="space-y-2">
          <Label className="text-sm font-medium">{t("specialLabel")}</Label>
          <div className="flex flex-wrap gap-4">
            <Checkbox
              checked={permissions.special.setuid}
              onChange={(e) => handleSpecialChange("setuid", e.target.checked)}
              label={`${t("setuid")} (4)`}
            />
            <Checkbox
              checked={permissions.special.setgid}
              onChange={(e) => handleSpecialChange("setgid", e.target.checked)}
              label={`${t("setgid")} (2)`}
            />
            <Checkbox
              checked={permissions.special.sticky}
              onChange={(e) => handleSpecialChange("sticky", e.target.checked)}
              label={`${t("sticky")} (1)`}
            />
          </div>
        </div>
      </div>

      {/* Numeric Input */}
      <div>
        <Input
          label={t("numericLabel")}
          value={numericInput}
          onChange={(e) => handleNumericChange(e.target.value)}
          placeholder="755"
          maxLength={4}
          showCopy
          aria-invalid={numericError}
          className="font-mono text-lg"
        />
        <p className="text-xs text-muted-foreground mt-1">
          {t("numericHelp")}
        </p>
        {numericError && (
          <p role="alert" className="text-xs font-medium text-[var(--color-red-500)] mt-1">
            {t("numericError")}
          </p>
        )}
      </div>

      {/* Symbolic Input */}
      <div>
        <Input
          label={t("symbolicLabel")}
          value={symbolicInput}
          onChange={(e) => handleSymbolicChange(e.target.value)}
          placeholder="rwxr-xr-x"
          maxLength={9}
          showCopy
          aria-invalid={symbolicError}
          className="font-mono text-lg"
        />
        <p className="text-xs text-muted-foreground mt-1">
          {t("symbolicHelp")}
        </p>
        {symbolicError && (
          <p role="alert" className="text-xs font-medium text-[var(--color-red-500)] mt-1">
            {t("symbolicError")}
          </p>
        )}
      </div>

      {/* chmod Command */}
      <div>
        <Input
          label={t("commandLabel", { cmd: "chmod" })}
          value={`chmod ${toNumeric(permissions)} filename`}
          readOnly
          showCopy
          className="font-mono bg-[var(--color-gray-0)]"
        />
      </div>

      {/* Presets */}
      <div>
        <Label className="mb-2 block text-sm">{t("commonPresets")}</Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {presets.map((preset) => (
            <Button
              key={preset.value}
              onClick={() => handleNumericChange(preset.value)}
              variant={numericInput === preset.value ? "primary" : "secondary"}
              size="sm"
              className="text-xs"
            >
              {preset.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Reset Button */}
      <Button onClick={handleReset} className="w-full">
        {t("resetDefault")} (755)
      </Button>

      {/* Permission Table */}
      <div className="overflow-x-auto">
        <Label className="mb-2 block text-sm">{t("permissionBreakdown")}</Label>
        <table className="w-full text-sm border border-border rounded-[12px] overflow-hidden">
          <thead>
            <tr className="bg-[var(--color-gray-0)]">
              <th className="px-3 py-2 text-left border-b border-border">{t("colRole")}</th>
              <th className="px-3 py-2 text-center border-b border-border">{t("read")} (4)</th>
              <th className="px-3 py-2 text-center border-b border-border">{t("write")} (2)</th>
              <th className="px-3 py-2 text-center border-b border-border">{t("execute")} (1)</th>
              <th className="px-3 py-2 text-center border-b border-border">{t("colValue")}</th>
              <th className="px-3 py-2 text-center border-b border-border">{t("colSymbolic")}</th>
            </tr>
          </thead>
          <tbody>
            {ROLES.map((role) => (
              <tr key={role}>
                <td className="px-3 py-2 border-b border-border">{roleLabels[role]}</td>
                <td className="px-3 py-2 text-center border-b border-border">
                  {permissions[role].read ? "4" : "-"}
                </td>
                <td className="px-3 py-2 text-center border-b border-border">
                  {permissions[role].write ? "2" : "-"}
                </td>
                <td className="px-3 py-2 text-center border-b border-border">
                  {permissions[role].execute ? "1" : "-"}
                </td>
                <td className="px-3 py-2 text-center border-b border-border font-mono">
                  {permissionToNumber(permissions[role])}
                </td>
                <td className="px-3 py-2 text-center border-b border-border font-mono">
                  {roleToSymbolic(permissions, role)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const chmodCalculatorConfig: ToolConfig = {
  id: "chmod-calculator",
  name: "Chmod Calculator",
  description: "Convert between numeric and symbolic Unix file permissions",
  category: "utilities",
  component: ChmodCalculatorTool,
  sections: [
    {
      title: "What is chmod?",
      content:
        "chmod (change mode) is a Unix/Linux command used to change file and directory permissions. Permissions control who can read, write, or execute a file. This calculator helps you convert between numeric (octal) and symbolic permission representations.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Permission Types</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li><strong>Read (r = 4)</strong> - View file contents or list directory</li>
            <li><strong>Write (w = 2)</strong> - Modify file or add/remove files in directory</li>
            <li><strong>Execute (x = 1)</strong> - Run file as program or access directory</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Permission Groups</h4>
          <ul className="list-disc list-inside space-y-1 mb-4">
            <li><strong>Owner (User)</strong> - The file&apos;s owner</li>
            <li><strong>Group</strong> - Users in the file&apos;s group</li>
            <li><strong>Other (World)</strong> - All other users</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Calculating Numeric Values</h4>
          <p className="text-sm mb-2">
            Add the values for each permission: read (4) + write (2) + execute (1).
            For example, rwx = 4+2+1 = 7, r-x = 4+0+1 = 5.
          </p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "755 - Standard directory",
      content: "rwxr-xr-x: Owner can read/write/execute, others can read/execute",
      type: "text",
    },
    {
      title: "644 - Standard file",
      content: "rw-r--r--: Owner can read/write, others can only read",
      type: "text",
    },
    {
      title: "700 - Private directory",
      content: "rwx------: Only owner has any permissions",
      type: "text",
    },
    {
      title: "600 - Private file",
      content: "rw-------: Only owner can read and write",
      type: "text",
    },
  ],
  codeSnippet: `// Chmod permission calculator in TypeScript
// No external dependencies required

interface PermissionSet {
  read: boolean;
  write: boolean;
  execute: boolean;
}

interface Permissions {
  owner: PermissionSet;
  group: PermissionSet;
  other: PermissionSet;
}

function permissionToOctal(perm: PermissionSet): number {
  return (perm.read ? 4 : 0) + (perm.write ? 2 : 0) + (perm.execute ? 1 : 0);
}

function octalToPermission(num: number): PermissionSet {
  return {
    read: (num & 4) !== 0,
    write: (num & 2) !== 0,
    execute: (num & 1) !== 0,
  };
}

function permissionToSymbolic(perm: PermissionSet): string {
  return (
    (perm.read ? 'r' : '-') +
    (perm.write ? 'w' : '-') +
    (perm.execute ? 'x' : '-')
  );
}

function parseOctalString(octal: string): Permissions {
  if (!/^[0-7]{3}$/.test(octal)) {
    throw new Error('Invalid octal format. Use 3 digits (0-7).');
  }

  return {
    owner: octalToPermission(parseInt(octal[0])),
    group: octalToPermission(parseInt(octal[1])),
    other: octalToPermission(parseInt(octal[2])),
  };
}

function toOctalString(perms: Permissions): string {
  return (
    permissionToOctal(perms.owner).toString() +
    permissionToOctal(perms.group).toString() +
    permissionToOctal(perms.other).toString()
  );
}

function toSymbolicString(perms: Permissions): string {
  return (
    permissionToSymbolic(perms.owner) +
    permissionToSymbolic(perms.group) +
    permissionToSymbolic(perms.other)
  );
}

// Example usage
console.log('=== Parse Octal ===');
const perms755 = parseOctalString('755');
console.log('755 =', toSymbolicString(perms755)); // rwxr-xr-x

const perms644 = parseOctalString('644');
console.log('644 =', toSymbolicString(perms644)); // rw-r--r--

console.log('\\n=== Build Permissions ===');
const customPerms: Permissions = {
  owner: { read: true, write: true, execute: false },
  group: { read: true, write: false, execute: false },
  other: { read: false, write: false, execute: false },
};

console.log('Custom:', toOctalString(customPerms)); // 640
console.log('Symbolic:', toSymbolicString(customPerms)); // rw-r-----

console.log('\\n=== chmod Command ===');
console.log(\`chmod \${toOctalString(perms755)} myfile.sh\`);

// Output:
// === Parse Octal ===
// 755 = rwxr-xr-x
// 644 = rw-r--r--
//
// === Build Permissions ===
// Custom: 640
// Symbolic: rw-r-----
//
// === chmod Command ===
// chmod 755 myfile.sh`,
  references: [
    {
      title: "chmod - Wikipedia",
      url: "https://en.wikipedia.org/wiki/Chmod",
    },
    {
      title: "Linux File Permissions Explained",
      url: "https://www.linux.com/training-tutorials/understanding-linux-file-permissions/",
    },
    {
      title: "chmod Man Page",
      url: "https://man7.org/linux/man-pages/man1/chmod.1.html",
    },
  ],
};
