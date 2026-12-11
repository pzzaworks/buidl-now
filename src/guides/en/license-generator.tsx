import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Open source license generator",
  features: [
    "Eight licenses: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense and MPL 2.0",
    "Summary of permissions, conditions and limitations for each license",
    "Year and copyright holder filled into the license text",
    "Copy the LICENSE text with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Generate a LICENSE file">
        <P>
          Choose a license under <strong>Select License</strong>, check the{" "}
          <strong>Year</strong> (it starts at the current year) and enter the{" "}
          <strong>Author / Copyright Holder</strong>, then press{" "}
          <strong>Generate License</strong>. The text appears in{" "}
          <strong>Generated LICENSE</strong> with a copy button. Save it as <C>LICENSE</C> (or{" "}
          <C>LICENSE.md</C>, <C>LICENSE.txt</C>) in the root of your repository, where GitHub and
          package registries look for it.
        </P>
        <Pre label="MIT License, first lines">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          Both fields are inserted exactly as typed, so a range such as <C>2019-2024</C> gives{" "}
          <C>Copyright (c) 2019-2024 Example Labs</C>. If you leave the author empty the text says{" "}
          <C>[Author Name]</C>, and an empty year falls back to the current year. Changing the
          license or the fields does not update a text you already generated; press Generate
          License again. <strong>Reset</strong> returns to MIT, the current year and an empty
          author.
        </P>
      </Section>

      <Section title="Compare the licenses">
        <P>
          Above the fields, the tool summarises the selected license in three lists:{" "}
          <strong>Permissions</strong>, <strong>Conditions</strong> and{" "}
          <strong>Limitations</strong>. The same data side by side:
        </P>
        <Table
          caption="Licenses offered and their main terms"
          head={["License", "SPDX ID", "Type", "Conditions", "Patent grant"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "Permissive", "Keep license and copyright notice", "No"],
            ["ISC License", <C key="s">ISC</C>, "Permissive", "Keep license and copyright notice", "No"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "Permissive", "Keep license and copyright notice", "No"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "Permissive", "As 2-Clause, plus no endorsement using your name", "No"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "Permissive", "Keep notices, state changes", "Yes"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "Weak copyleft (per file)", "Share changed files under MPL", "Yes"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "Strong copyleft", "Share full source under GPL, state changes", "Yes"],
            ["The Unlicense", <C key="s">Unlicense</C>, "Public domain dedication", "None", "No"],
          ]}
        />
        <P>
          Every license on the list disclaims warranty and liability. Apache 2.0 and MPL 2.0 also
          list trademark use as a limitation: the license covers the code, not your project name
          or logo. For the exact terms, read the full texts on the{" "}
          <Ext href="https://spdx.org/licenses/">SPDX License List</Ext> or the{" "}
          <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext>, and{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> explains the
          trade-offs in plain language.
        </P>
      </Section>

      <Section title="GPL 3.0 and MPL 2.0 output is not the full text">
        <P>
          For these two licenses the generated text is a header, a note reading{" "}
          <C>[Full GPL-3.0 text would go here - abbreviated for space]</C> (or the MPL-2.0
          equivalent) and the short notice you put at the top of source files. That is not a
          valid LICENSE file. Both licenses require recipients to get the complete text, so
          download it from the source instead:
        </P>
        <List>
          <Item>
            GPL 3.0: the plain text at{" "}
            <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>.
            The generated notice (&quot;This program is free software...&quot;) is still the right
            text for the top of each source file.
          </Item>
          <Item>
            MPL 2.0: the text at{" "}
            <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>. The
            generated three-line notice (&quot;This Source Code Form is subject to the
            terms...&quot;) is Exhibit A, the header MPL expects in each file.
          </Item>
        </List>
        <P>
          MIT, ISC, both BSD variants, the Unlicense and Apache 2.0 are generated in full. For
          Apache 2.0, the nine sections of terms are followed by your copyright line and the
          standard &quot;Licensed under the Apache License, Version 2.0&quot; notice, filled in
          rather than left as the appendix template.
        </P>
      </Section>

      <Section title="Details that trip people up">
        <List>
          <Item>
            <strong>The copyright line differs per license.</strong> MIT writes{" "}
            <C>Copyright (c) 2024 Example Labs</C>; BSD and ISC add a comma,{" "}
            <C>Copyright (c) 2024, Example Labs</C>; Apache, GPL and MPL omit the{" "}
            <C>(c)</C>. Keep whatever form the license uses.
          </Item>
          <Item>
            <strong>The Unlicense ignores the year and author.</strong> It dedicates the work to
            the public domain, so there is no copyright line to fill in. Some jurisdictions do not
            recognise public domain dedications; if that matters, MIT or{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> are common
            alternatives.
          </Item>
          <Item>
            <strong>Who is the copyright holder?</strong> Use the person or organisation that owns
            the code. Work done for an employer often belongs to the employer.
          </Item>
          <Item>
            <strong>Changing license later</strong> needs agreement from everyone who holds
            copyright in the code, which gets harder as contributors join. Pick before you accept
            outside contributions.
          </Item>
        </List>
        <P>
          This page generates license text; it is not legal advice. For commercial or
          company-owned code, check with whoever handles legal questions for you.
        </P>
      </Section>

      <Section title="Declare the license in your project">
        <P>
          Besides the LICENSE file, package managers and scanners read an{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">SPDX identifier</Ext>. Use
          the IDs from the table above:
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="Source file header (Solidity, JavaScript, Rust...)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          The Solidity compiler warns when a source file has no{" "}
          <C>SPDX-License-Identifier</C> comment, so smart contract repositories usually carry it
          on the first line of every <C>.sol</C> file. Mention the license in your README too; the{" "}
          <ToolLink id="readme-generator">README generator</ToolLink> adds a License section, and
          the <ToolLink id="gitignore-generator">.gitignore generator</ToolLink> covers the other
          file most new repositories need.
        </P>
      </Section>

      <Section title="Runs in your browser">
        <P>
          All license texts are bundled with the page and filled in by JavaScript in your
          browser. The name and year you enter are not sent to a server or stored.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I add a license to my project?",
      answer:
        "Select a license, enter the year and the copyright holder, press Generate License and save the text as LICENSE in the root of your repository. For GPL 3.0 and MPL 2.0, download the full text from gnu.org or mozilla.org, because the generated text is abbreviated.",
    },
    {
      question: "What is the difference between MIT and Apache 2.0?",
      answer:
        "Both are permissive. MIT is short and only asks that the copyright and license notice be kept. Apache 2.0 adds an explicit patent grant from contributors, requires modified files to state that they were changed, and says the license does not grant trademark rights.",
    },
    {
      question: "Which license makes others share their changes?",
      answer:
        "GPL 3.0 requires anyone who distributes the software or a derivative to release the complete source under GPL 3.0. MPL 2.0 is weaker: only changed files that were MPL-licensed must stay under MPL. MIT, BSD, ISC, Apache 2.0 and the Unlicense do not require sharing changes.",
    },
    {
      question: "Why does the Unlicense not include my name?",
      answer:
        "The Unlicense dedicates the work to the public domain, so it has no copyright line. The tool ignores the year and author fields for it.",
    },
  ],
};
