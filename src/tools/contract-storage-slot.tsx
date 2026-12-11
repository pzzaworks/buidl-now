"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Code } from "@/components/ui/code";
import {
  arrayElementSlot,
  mappingKeyTypes,
  nestedMappingSlots,
  parseIndex,
  parseSlot,
  slotToHex,
  type MappingKey,
  type MappingKeyType,
} from "@/lib/web3/storage-slot";
import { ToolConfig } from "@/types/tool";
import { MdClose } from "react-icons/md";

const selectClassName =
  "flex h-11 w-full rounded-[var(--radius-12)] bg-[var(--color-gray-0)] px-4 text-sm text-[var(--color-gray-950)] border border-[var(--color-gray-200)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue-500)]/20 focus-visible:border-[var(--color-blue-500)]";

// Solidity type names shown for each key encoding (not translated: they are code).
// The uint and int options add a translated note (`keyTypeAnyWidth`).
const keyTypeLabels: Record<MappingKeyType, string> = {
  address: "address",
  uint: "uint256",
  int: "int256",
  bytes32: "bytes1 ... bytes32",
  bool: "bool",
  string: "string",
  bytes: "bytes",
};

const elementSizes = [32, 20, 16, 8, 4, 2, 1, 64, 96];

interface SlotResult {
  /** Labelled 32-byte values, in calculation order; the last one is the answer. */
  rows: { label: string; value: string }[];
  slot: string;
}

export function ContractStorageSlotTool() {
  const t = useTranslations("toolUI.contract-storage-slot");
  const [mode, setMode] = useState<"mapping" | "array">("mapping");
  const [slotNumber, setSlotNumber] = useState("");
  const [keys, setKeys] = useState<MappingKey[]>([{ type: "address", value: "" }]);
  const [arrayIndex, setArrayIndex] = useState("");
  const [elementBytes, setElementBytes] = useState(32);
  const [result, setResult] = useState<SlotResult | null>(null);
  const [error, setError] = useState("");

  const clearOutput = () => {
    setResult(null);
    setError("");
  };

  const updateKey = (index: number, change: Partial<MappingKey>) => {
    setKeys((current) => current.map((key, i) => (i === index ? { ...key, ...change } : key)));
    clearOutput();
  };

  const calculateSlot = () => {
    const filledKeys = keys.every((key) => key.value.trim() || key.type === "string");
    if (!slotNumber.trim() || (mode === "mapping" ? !filledKeys : !arrayIndex.trim())) {
      clearOutput();
      return;
    }

    try {
      const baseSlot = parseSlot(slotNumber);
      if (mode === "mapping") {
        const slots = nestedMappingSlots(baseSlot, keys).map(slotToHex);
        setResult({
          rows: slots.slice(0, -1).map((value, index) => ({
            label: t("slotAfterKey", { n: index + 1 }),
            value,
          })),
          slot: slots[slots.length - 1],
        });
      } else {
        const element = arrayElementSlot(baseSlot, parseIndex(arrayIndex), elementBytes);
        setResult({
          rows: [
            { label: t("dataStartLabel"), value: slotToHex(element.dataStart) },
            { label: t("offsetLabel"), value: String(element.offsetBytes) },
          ],
          slot: slotToHex(element.slot),
        });
      }
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("calcFailed"));
      setResult(null);
    }
  };

  const handleReset = () => {
    setSlotNumber("");
    setKeys([{ type: "address", value: "" }]);
    setArrayIndex("");
    setElementBytes(32);
    clearOutput();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-2">
        <Button
          onClick={() => {
            setMode("mapping");
            clearOutput();
          }}
          variant={mode === "mapping" ? "primary" : "secondary"}
        >
          {t("modeMapping")}
        </Button>
        <Button
          onClick={() => {
            setMode("array");
            clearOutput();
          }}
          variant={mode === "array" ? "primary" : "secondary"}
        >
          {t("modeArray")}
        </Button>
      </div>

      <div className="space-y-4">
        <div>
          <Label className="mb-2 block text-sm">
            {mode === "mapping" ? t("slotNumberLabel") : t("arraySlotLabel")}
          </Label>
          <Input
            value={slotNumber}
            onChange={(e) => {
              setSlotNumber(e.target.value);
              clearOutput();
            }}
            placeholder="0"
            className="font-mono text-sm"
          />
          <div className="mt-1 text-xs text-muted-foreground">{t("baseSlotHelp")}</div>
        </div>

        {mode === "mapping" ? (
          <div className="space-y-4">
            {keys.map((key, index) => (
              <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_minmax(0,1fr)]">
                <div>
                  <Label className="mb-2 block text-sm">{t("keyTypeLabel")}</Label>
                  <select
                    value={key.type}
                    onChange={(e) => updateKey(index, { type: e.target.value as MappingKeyType })}
                    className={selectClassName}
                  >
                    {mappingKeyTypes.map((type) => (
                      <option key={type} value={type}>
                        {type === "uint" || type === "int"
                          ? `${keyTypeLabels[type]} (${t("keyTypeAnyWidth", { type: `${type}N` })})`
                          : keyTypeLabels[type]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label className="mb-2 block text-sm">
                    {index === 0 ? t("mappingKeyValueLabel") : t("nestedKeyLabel", { n: index + 1 })}
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      value={key.value}
                      onChange={(e) => updateKey(index, { value: e.target.value })}
                      placeholder={index === 0 ? t("mappingKeyPlaceholder") : "1"}
                      className="font-mono text-sm"
                    />
                    {index > 0 ? (
                      <Button
                        onClick={() => {
                          setKeys((current) => current.filter((_, i) => i !== index));
                          clearOutput();
                        }}
                      >
                        {t("removeKey")}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
            <Button
              onClick={() => {
                setKeys((current) => [...current, { type: "uint", value: "" }]);
                clearOutput();
              }}
            >
              {t("addNestedKey")}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="mb-2 block text-sm">{t("indexLabel")}</Label>
              <Input
                value={arrayIndex}
                onChange={(e) => {
                  setArrayIndex(e.target.value);
                  clearOutput();
                }}
                placeholder="5"
                className="font-mono text-sm"
              />
            </div>
            <div>
              <Label className="mb-2 block text-sm">{t("elementSizeLabel")}</Label>
              <select
                value={elementBytes}
                onChange={(e) => {
                  setElementBytes(Number(e.target.value));
                  clearOutput();
                }}
                className={selectClassName}
              >
                {elementSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <div className="mt-1 text-xs text-muted-foreground">{t("elementSizeHelp")}</div>
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <Button onClick={calculateSlot} variant="primary" className="flex-1">
            {t("calculate")}
          </Button>
          <Button onClick={handleReset}>{t("reset")}</Button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-[12px] border bg-[var(--color-red-50)] border-red-500/30 text-[var(--color-red-500)]">
          <div className="text-sm font-medium flex items-center gap-1">
            <MdClose className="w-4 h-4 shrink-0" /> {error}
          </div>
        </div>
      )}

      {result && (
        <>
          {result.rows.map((row) => (
            <Input
              key={row.label}
              label={row.label}
              value={row.value}
              readOnly
              showCopy
              className="font-mono text-sm bg-[var(--color-gray-0)]"
            />
          ))}
          <Input
            label={t("storageSlotLabel")}
            value={result.slot}
            readOnly
            showCopy
            className="font-mono text-sm bg-[var(--color-gray-0)]"
          />

          <div className="p-4 rounded-[12px] border border-border bg-[var(--color-gray-0)]">
            <Label className="mb-2 block text-sm">{t("howToUseLabel")}</Label>
            <Code language="javascript">
              {`// Using viem
import { createPublicClient, http } from 'viem';
import { mainnet } from 'viem/chains';

const client = createPublicClient({
  chain: mainnet,
  transport: http()
});

const value = await client.getStorageAt({
  address: '0x...', // Contract address
  slot: '${result.slot}'
});

console.log('Storage value:', value);`}
            </Code>
          </div>
        </>
      )}
    </div>
  );
}

export const contractStorageSlotConfig: ToolConfig = {
  id: "contract-storage-slot",
  name: "Contract Storage Slot Calculator",
  description: "Calculate storage slots for mappings and arrays in Solidity smart contracts",
  category: "web3",
  component: ContractStorageSlotTool,
  sections: [
    {
      title: "What is a storage slot?",
      content:
        "Contract storage is a key-value store of 32-byte slots. State variables take slots in declaration order starting at 0, while mapping values and dynamic array elements live at slots derived with keccak256 from the variable's own slot.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <p className="text-sm mb-4">
            For a mapping at slot <code className="text-xs bg-[var(--color-gray-0)] px-1 py-0.5 rounded-[6px]">p</code>, the value for key <code className="text-xs bg-[var(--color-gray-0)] px-1 py-0.5 rounded-[6px]">k</code> is at <code className="text-xs bg-[var(--color-gray-0)] px-1 py-0.5 rounded-[6px]">keccak256(h(k) . p)</code>: value-type keys are padded to 32 bytes, string and bytes keys are used as they are. A dynamic array at slot <code className="text-xs bg-[var(--color-gray-0)] px-1 py-0.5 rounded-[6px]">p</code> keeps its length at p and its elements from <code className="text-xs bg-[var(--color-gray-0)] px-1 py-0.5 rounded-[6px]">keccak256(p)</code>.
          </p>
          <div className="mb-4">
            <Code language="solidity">
{`contract Token {
    mapping(address => uint256) public balances; // slot 0

    function balanceSlot(address user) public pure returns (bytes32) {
        return keccak256(abi.encode(user, uint256(0)));
    }
}`}
            </Code>
          </div>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "ERC-20 balance mapping",
      content: `mapping(address => uint256) balances at slot 0
Key: 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
→ 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33`,
      type: "code",
    },
    {
      title: "Nested mapping",
      content: "Add a nested key: the slot of the outer key becomes the base slot of the inner key, as in keccak256(k2 . keccak256(k1 . p)).",
      type: "text",
    },
    {
      title: "Dynamic array element",
      content: "uint256[] at slot 2: element i is at keccak256(2) + i. Smaller elements share slots, e.g. 32 uint8 values per slot.",
      type: "text",
    },
  ],
  codeSnippet: `// npm install viem

import { encodeAbiParameters, keccak256, toHex } from 'viem';

// mapping(address => uint256) at slot 0: keccak256(abi.encode(key, slot))
const balanceSlot = keccak256(
  encodeAbiParameters(
    [{ type: 'address' }, { type: 'uint256' }],
    ['0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045', 0n],
  ),
);
// 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33

// uint256[] at slot 2: element i is at keccak256(abi.encode(2)) + i
const dataStart = BigInt(keccak256(toHex(2n, { size: 32 })));
const elementSlot = toHex(dataStart + 5n, { size: 32 });

// Read either with eth_getStorageAt:
// await publicClient.getStorageAt({ address: '0x...', slot: balanceSlot });`,
  references: [
    {
      title: "Solidity: Layout of State Variables in Storage",
      url: "https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html",
    },
    {
      title: "eth_getStorageAt JSON-RPC",
      url: "https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getstorageat",
    },
    {
      title: "viem: getStorageAt",
      url: "https://viem.sh/docs/actions/public/getStorageAt",
    },
  ],
};
