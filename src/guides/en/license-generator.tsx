import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Open source license generator",
  features: [
    "Eight licenses: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense and MPL 2.0",
    "Summary of permissions, conditions and limitations for each license",
    "Complete, verbatim license texts from gnu.org, mozilla.org, apache.org and GitHub's templates",
    "Year and copyright holder filled in where each license expects them",
    "Per-file notice for Apache 2.0, GPL 3.0 and MPL 2.0",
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
          Every license is the complete text exactly as its publisher distributes it, ending
          with a newline, so GitHub and license scanners recognise it. Both fields are inserted
          exactly as typed, so a range such as <C>2019-2024</C> gives{" "}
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

      <Section title="Where the year and author go">
        <P>
          The texts come from the publishers:{" "}
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>,{" "}
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>,{" "}
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>{" "}
          and, for the short licenses, the templates GitHub uses on{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext>. Only the fields
          those templates mark are filled in; nothing else is changed.
        </P>
        <List>
          <Item>
            <strong>MIT, ISC, BSD 2-Clause and BSD 3-Clause</strong> have a copyright line near
            the top, which gets the year and author.
          </Item>
          <Item>
            <strong>Apache 2.0</strong> is the full text including its appendix, &quot;How to
            apply the Apache License to your work&quot;. The appendix asks you to replace its{" "}
            <C>[yyyy]</C> and <C>[name of copyright owner]</C> fields, so they get the year and
            author, the same as GitHub does.
          </Item>
          <Item>
            <strong>GPL 3.0 and MPL 2.0</strong> must be distributed unchanged, so the year and
            author are not written into them. They go into the notice below the license text.
          </Item>
          <Item>
            <strong>The Unlicense</strong> has no copyright line at all.
          </Item>
        </List>
        <P>
          For Apache 2.0, GPL 3.0 and MPL 2.0 a second box, <strong>Notice for the top of each
          source file</strong>, holds the notice the license itself asks you to put in a comment
          at the start of every source file. It is copied from the license&apos;s own appendix
          (Exhibit A for MPL) with your year and name filled in. For GPL 3.0 the first line is
          still the license&apos;s prompt for a one-line name and description of your program;
          replace it with your own.
        </P>
        <Pre label="GPL 3.0 notice, first lines">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="MPL 2.0 notice">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          MPL&apos;s Exhibit A has no copyright line of its own but allows &quot;additional
          accurate notices of copyright ownership&quot;, which is where the first line comes
          from.
        </P>
      </Section>

      <Section title="Details that trip people up">
        <List>
          <Item>
            <strong>The copyright line differs per license.</strong> MIT and ISC write{" "}
            <C>Copyright (c) 2024 Example Labs</C>; both BSD variants add a comma,{" "}
            <C>Copyright (c) 2024, Example Labs</C>; Apache writes{" "}
            <C>Copyright 2024 Example Labs</C>, and the GPL notice{" "}
            <C>Copyright (C) 2024  Example Labs</C> with two spaces. Keep whatever form the
            license uses.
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
        "Select a license, enter the year and the copyright holder, press Generate License and save the text as LICENSE in the root of your repository. For Apache 2.0, GPL 3.0 and MPL 2.0, also copy the generated notice into a comment at the top of each source file.",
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
