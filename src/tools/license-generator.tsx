"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToolConfig } from "@/types/tool";
import { LICENSE_TEXTS, type LicenseId as LicenseType } from "@/lib/license-texts";

// Rule ids of the summary lists; their labels live in the catalog under `rules`.
type LicenseRule =
  | "commercialUse"
  | "modification"
  | "distribution"
  | "privateUse"
  | "patentUse"
  | "licenseNotice"
  | "stateChanges"
  | "discloseSource"
  | "sameLicense"
  | "sameLicenseFile"
  | "liability"
  | "trademarkUse"
  | "warranty";

// The placeholder strings a template uses for the year and the copyright holder.
interface TemplateFields {
  year: string;
  author: string;
}

// `name` is the license's official title, kept in English like the legal text in
// LICENSE_TEXTS; the summary shown above them is translated.
interface LicenseInfo {
  name: string;
  descriptionKey: string;
  permissions: LicenseRule[];
  conditions: LicenseRule[];
  limitations: LicenseRule[];
  // Placeholders inside the license text itself. GPL-3.0, MPL-2.0 and the Unlicense
  // have none: their text is used exactly as published.
  fields?: TemplateFields;
  // The notice the license asks you to put at the top of each source file, taken
  // from its own "how to apply" appendix (Exhibit A for MPL-2.0).
  notice?: { template: string; fields: TemplateFields };
}

const CHOOSEALICENSE_FIELDS: TemplateFields = { year: "[year]", author: "[fullname]" };

const PERMISSIVE: Pick<LicenseInfo, "permissions" | "conditions" | "limitations"> = {
  permissions: ["commercialUse", "modification", "distribution", "privateUse"],
  conditions: ["licenseNotice"],
  limitations: ["liability", "warranty"],
};

// Apache-2.0 appendix boilerplate, without the license's three-space indent.
const APACHE_NOTICE = `Copyright [yyyy] [name of copyright owner]

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.`;

// GPL-3.0 "How to Apply These Terms" notice, without the license's four-space indent.
// The first line is the license's own prompt for the program's name and purpose.
const GPL_NOTICE = `<one line to give the program's name and a brief idea of what it does.>
Copyright (C) <year>  <name of author>

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.`;

// MPL-2.0 Exhibit A, without its two-space indent. Exhibit A allows adding
// "additional accurate notices of copyright ownership", hence the first line.
const MPL_NOTICE = `Copyright [year] [fullname]

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.`;

const LICENSES: Record<LicenseType, LicenseInfo> = {
  mit: { name: "MIT License", descriptionKey: "descMit", ...PERMISSIVE, fields: CHOOSEALICENSE_FIELDS },
  "apache-2.0": {
    name: "Apache License 2.0",
    descriptionKey: "descApache2",
    permissions: ["commercialUse", "modification", "distribution", "patentUse", "privateUse"],
    conditions: ["licenseNotice", "stateChanges"],
    limitations: ["liability", "trademarkUse", "warranty"],
    // The appendix asks for the bracketed fields to be replaced, as GitHub does.
    fields: { year: "[yyyy]", author: "[name of copyright owner]" },
    notice: { template: APACHE_NOTICE, fields: { year: "[yyyy]", author: "[name of copyright owner]" } },
  },
  "gpl-3.0": {
    name: "GNU General Public License v3.0",
    descriptionKey: "descGpl3",
    permissions: ["commercialUse", "modification", "distribution", "patentUse", "privateUse"],
    conditions: ["licenseNotice", "stateChanges", "discloseSource", "sameLicense"],
    limitations: ["liability", "warranty"],
    notice: { template: GPL_NOTICE, fields: { year: "<year>", author: "<name of author>" } },
  },
  "bsd-3-clause": { name: "BSD 3-Clause License", descriptionKey: "descBsd3", ...PERMISSIVE, fields: CHOOSEALICENSE_FIELDS },
  "bsd-2-clause": { name: "BSD 2-Clause License", descriptionKey: "descBsd2", ...PERMISSIVE, fields: CHOOSEALICENSE_FIELDS },
  isc: { name: "ISC License", descriptionKey: "descIsc", ...PERMISSIVE, fields: CHOOSEALICENSE_FIELDS },
  unlicense: { name: "The Unlicense", descriptionKey: "descUnlicense", ...PERMISSIVE, conditions: [] },
  "mpl-2.0": {
    name: "Mozilla Public License 2.0",
    descriptionKey: "descMpl2",
    permissions: ["commercialUse", "modification", "distribution", "patentUse", "privateUse"],
    conditions: ["discloseSource", "licenseNotice", "sameLicenseFile"],
    limitations: ["liability", "trademarkUse", "warranty"],
    notice: { template: MPL_NOTICE, fields: CHOOSEALICENSE_FIELDS },
  },
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Replaces both placeholders in one pass, so a year or name that happens to contain
// the other placeholder (or `$&`-style replacement patterns) is inserted literally.
function fillTemplate(template: string, fields: TemplateFields, year: string, author: string): string {
  const pattern = new RegExp(`${escapeRegExp(fields.year)}|${escapeRegExp(fields.author)}`, "g");
  return template.replace(pattern, (match) => (match === fields.year ? year : author));
}

export interface GeneratedLicense {
  text: string;
  notice: string | null;
}

export function generateLicense(type: LicenseType, year: string, author: string): GeneratedLicense {
  const license = LICENSES[type];
  const text = LICENSE_TEXTS[type];
  return {
    text: license.fields ? fillTemplate(text, license.fields, year, author) : text,
    notice: license.notice ? fillTemplate(license.notice.template, license.notice.fields, year, author) : null,
  };
}

export function LicenseGeneratorTool() {
  const t = useTranslations("toolUI.license-generator");
  const currentYear = new Date().getFullYear().toString();
  const [licenseType, setLicenseType] = useState<LicenseType>("mit");
  const [year, setYear] = useState(currentYear);
  const [author, setAuthor] = useState("");
  const [output, setOutput] = useState<GeneratedLicense | null>(null);

  const selectedLicense = LICENSES[licenseType];

  const handleGenerate = () => {
    const authorName = author.trim() || "[Author Name]";
    const licenseYear = year.trim() || currentYear;
    setOutput(generateLicense(licenseType, licenseYear, authorName));
  };

  const handleReset = () => {
    setLicenseType("mit");
    setYear(currentYear);
    setAuthor("");
    setOutput(null);
  };

  return (
    <div className="space-y-6">
      {/* License Selection */}
      <div>
        <Label className="mb-2 block text-sm">{t("selectLicense")}</Label>
        <select
          value={licenseType}
          onChange={(e) => setLicenseType(e.target.value as LicenseType)}
          className="flex h-11 w-full rounded-[var(--radius-12)] bg-[var(--color-gray-0)] px-4 text-sm text-[var(--color-gray-950)] border border-[var(--color-gray-200)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-blue-500)]/20 focus-visible:border-[var(--color-blue-500)]"
        >
          {Object.entries(LICENSES).map(([key, license]) => (
            <option key={key} value={key}>
              {license.name}
            </option>
          ))}
        </select>
      </div>

      {/* License Info */}
      <div className="p-4 rounded-[12px] bg-[var(--color-gray-50)] border border-[var(--color-gray-200)]">
        <p className="text-sm text-[var(--color-gray-700)] mb-3">{t(selectedLicense.descriptionKey)}</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <Label className="text-[var(--color-green-600)] mb-1 block">{t("permissions")}</Label>
            <ul className="space-y-0.5">
              {selectedLicense.permissions.map((p) => (
                <li key={p} className="text-[var(--color-gray-600)]">+ {t(`rules.${p}`)}</li>
              ))}
            </ul>
          </div>
          <div>
            <Label className="text-[var(--color-blue-600)] mb-1 block">{t("conditions")}</Label>
            <ul className="space-y-0.5">
              {selectedLicense.conditions.length > 0 ? (
                selectedLicense.conditions.map((c) => (
                  <li key={c} className="text-[var(--color-gray-600)]">= {t(`rules.${c}`)}</li>
                ))
              ) : (
                <li className="text-[var(--color-gray-600)]">{t("none")}</li>
              )}
            </ul>
          </div>
          <div>
            <Label className="text-[var(--color-red-600)] mb-1 block">{t("limitations")}</Label>
            <ul className="space-y-0.5">
              {selectedLicense.limitations.map((l) => (
                <li key={l} className="text-[var(--color-gray-600)]">- {t(`rules.${l}`)}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Year and Author */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label={t("yearLabel")}
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder={currentYear}
        />
        <Input
          label={t("authorLabel")}
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder={t("authorPlaceholder")}
        />
      </div>

      {/* Buttons */}
      <div className="flex gap-2">
        <Button onClick={handleGenerate} variant="primary" className="flex-1">
          {t("generate")}
        </Button>
        <Button onClick={handleReset} variant="secondary">
          {t("reset")}
        </Button>
      </div>

      {/* Output */}
      {output && (
        <Textarea
          label={t("outputLabel")}
          value={output.text}
          readOnly
          showCopy
          className="font-mono min-h-[400px] text-sm"
        />
      )}
      {output?.notice && (
        <Textarea
          label={t("noticeLabel")}
          value={output.notice}
          readOnly
          showCopy
          className="font-mono min-h-[240px] text-sm"
        />
      )}
    </div>
  );
}

export const licenseGeneratorConfig: ToolConfig = {
  id: "license-generator",
  name: "License Generator",
  description: "Generate open source license files for your projects",
  category: "generators",
  component: LicenseGeneratorTool,
  sections: [
    {
      title: "What is an Open Source License?",
      content:
        "An open source license is a legal document that defines how others can use, modify, and distribute your software. Choosing the right license is important as it determines what others can and cannot do with your code, and protects both you and users of your software.",
    },
    {
      title: "How does it work?",
      content: (
        <>
          <h4 className="text-base font-semibold mb-2">Popular Licenses</h4>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li><strong>MIT:</strong> Simple and permissive, allows almost anything</li>
            <li><strong>Apache 2.0:</strong> Permissive with patent protection</li>
            <li><strong>GPL 3.0:</strong> Copyleft, requires derivative works to be open source</li>
            <li><strong>BSD:</strong> Permissive, similar to MIT with variations</li>
            <li><strong>ISC:</strong> Simplified BSD-style license</li>
          </ul>

          <h4 className="text-base font-semibold mb-2">Choosing a License</h4>
          <ul className="list-disc list-inside space-y-1 text-sm mb-4">
            <li>Want simplicity? Use MIT or ISC</li>
            <li>Need patent protection? Use Apache 2.0</li>
            <li>Want to ensure derivatives stay open source? Use GPL</li>
            <li>Want to release to public domain? Use Unlicense</li>
          </ul>
        </>
      ),
    },
  ],
  examples: [
    {
      title: "MIT License header",
      content: "MIT License\n\nCopyright (c) 2024 John Doe\n\nPermission is hereby granted...",
      type: "code",
    },
    {
      title: "Apache 2.0 notice",
      content: "Licensed under the Apache License, Version 2.0",
      type: "text",
    },
  ],
  codeSnippet: `// License Generator

interface License {
  name: string;
  template: (year: string, author: string) => string;
}

const licenses: Record<string, License> = {
  mit: {
    name: 'MIT License',
    template: (year, author) => \`MIT License

Copyright (c) \${year} \${author}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.\`
  },
  isc: {
    name: 'ISC License',
    template: (year, author) => \`ISC License

Copyright (c) \${year} \${author}

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
\`
  }
};

function generateLicense(type: string, year: string, author: string): string {
  const license = licenses[type];
  if (!license) throw new Error(\`Unknown license type: \${type}\`);
  return license.template(year, author);
}

// Example usage
const mitLicense = generateLicense('mit', '2024', 'John Doe');
console.log(mitLicense);`,
  references: [
    {
      title: "Choose a License",
      url: "https://choosealicense.com/",
    },
    {
      title: "Open Source Initiative - Licenses",
      url: "https://opensource.org/licenses/",
    },
    {
      title: "GitHub - Licensing a Repository",
      url: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository",
    },
  ],
};
