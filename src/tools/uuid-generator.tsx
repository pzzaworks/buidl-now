"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToolConfig } from "@/types/tool";

export function UuidGeneratorTool() {
  const t = useTranslations("toolUI.uuid-generator");
  const [uuid, setUuid] = useState("");
  const [count, setCount] = useState("1");
  const [uuids, setUuids] = useState<string[]>([]);

  const handleGenerate = () => {
    const num = parseInt(count) || 1;
    const limited = Math.min(Math.max(num, 1), 100);

    if (limited === 1) {
      const newUuid = crypto.randomUUID();
      setUuid(newUuid);
      setUuids([]);
    } else {
      const newUuids = Array.from({ length: limited }, () => crypto.randomUUID());
      setUuids(newUuids);
      setUuid("");
    }
  };

  return (
    <div className="space-y-6">
      {/* Count Input */}
      <div>
        <Label className="mb-2 block text-sm">{t("numberOfUuids")}</Label>
        <Input
          type="number"
          min="1"
          max="100"
          value={count}
          onChange={(e) => setCount(e.target.value)}
          placeholder="1"
          className="mb-2"
        />
        <Button onClick={handleGenerate} variant="primary" className="w-full">
          {parseInt(count) > 1 ? t("generateUuids") : t("generateUuid")}
        </Button>
      </div>

      {/* Single UUID Output */}
      {uuid && (
        <Input
          label={t("generatedUuid")}
          value={uuid}
          readOnly
          showCopy
          className="font-mono text-sm bg-[var(--color-gray-0)]"
        />
      )}

      {/* Multiple UUIDs Output */}
      {uuids.length > 0 && (
        <Textarea
          label={t("generatedUuids", { count: uuids.length })}
          value={uuids.join("\n")}
          readOnly
          showCopy
          className="font-mono text-sm bg-[var(--color-gray-0)]"
          rows={Math.min(uuids.length, 15)}
        />
      )}
    </div>
  );
}

export const uuidGeneratorConfig: ToolConfig = {
  id: "uuid-generator",
  name: "UUID Generator",
  description: "Generate UUIDs (Universally Unique Identifiers)",
  category: "generators",
  component: UuidGeneratorTool,
  sections: [
    {
      title: "What is a UUID?",
      content:
        "A UUID (Universally Unique Identifier) is a 128-bit number used to uniquely identify information. They are commonly used in distributed systems and databases.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">UUID v4 (Random)</h4>
          <p className="text-sm mb-4">Version 4 UUIDs are randomly generated. The probability of generating duplicate UUIDs is extremely low - approximately 1 in 5.3×10³⁶ (5.3 undecillion).</p>

          <h4 className="text-base font-semibold mb-2">Format</h4>
          <p className="text-sm">UUIDs are typically displayed as 32 hexadecimal digits, displayed in 5 groups separated by hyphens: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx</p>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "Example UUID v4",
      content: "550e8400-e29b-41d4-a716-446655440000",
      type: "code",
    },
    {
      title: "Another example",
      content: "50b5d9bb-ce5d-4b8f-a7d0-99dede74f6e4",
      type: "code",
    },
  ],
  codeSnippet: `// UUID v4 with the built-in Web Crypto API: browsers (HTTPS or localhost),
// Node.js 19+, Deno and Bun. No package needed.
const id: string = crypto.randomUUID();
console.log(id); // a new random value on every call, e.g. 50b5d9bb-ce5d-4b8f-a7d0-99dede74f6e4

// Several at once
function generateUUIDs(count: number): string[] {
  return Array.from({ length: count }, () => crypto.randomUUID());
}

// Check the v4 layout: version digit 4, variant digit 8, 9, a or b
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUUIDv4(value: string): boolean {
  return UUID_V4.test(value);
}

console.log(generateUUIDs(3).every(isUUIDv4)); // true
console.log(isUUIDv4('550e8400-e29b-41d4-a716-446655440000')); // true
console.log(isUUIDv4('not-a-uuid')); // false`,
  references: [
    {
      title: "RFC 9562: Universally Unique IDentifiers (UUIDs)",
      url: "https://www.rfc-editor.org/rfc/rfc9562",
    },
    {
      title: "MDN: Crypto.randomUUID()",
      url: "https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID",
    },
    {
      title: "UUID - Wikipedia",
      url: "https://en.wikipedia.org/wiki/Universally_unique_identifier",
    },
  ],
};
