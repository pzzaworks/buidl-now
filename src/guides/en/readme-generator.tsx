import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "README generator for README.md files",
  features: [
    "Three template styles: Minimal, Standard and Detailed",
    "Project name, author, description and feature list fields",
    "Custom installation and usage commands",
    "License choice: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, ISC or Unlicense",
    "Table of contents and license badge in the Detailed style",
    "Copy the Markdown with one click",
  ],
  body: (
    <>
      <Section title="Generate a README.md">
        <P>
          Choose a <strong>Template Style</strong>, fill in the fields and press{" "}
          <strong>Generate README</strong>. The Markdown appears in{" "}
          <strong>Generated README.md</strong> with a copy button; save it as <C>README.md</C> in
          the root of your repository. <strong>Project Name</strong> is the only required field.
          If it is empty, pressing Generate README clears the output instead of producing a file.
        </P>
        <P>
          <strong>Installation Command</strong> and <strong>Usage Command</strong> start as{" "}
          <C>npm install</C> and <C>npm start</C>, and <strong>License</strong> starts at MIT.
          Put one feature per line in <strong>Features</strong>: each line becomes a Markdown
          bullet, surrounding spaces are trimmed and blank lines are skipped. Here is the Minimal
          style for a small indexer:
        </P>
        <Pre label="Minimal">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          The output is a snapshot. Switching style or editing a field does not change it until
          you press Generate README again. <strong>Reset</strong> puts the fields back to their
          defaults and clears the output, but keeps the selected style.
        </P>
      </Section>

      <Section title="Minimal, Standard or Detailed">
        <Table
          caption="Sections in each template style"
          head={["Style", "Sections after the title and description", "Uses author and features"]}
          rows={[
            ["Minimal", "Installation, Usage, License", "No"],
            ["Standard", "Features, Installation, Usage, Contributing, License, Author", "Yes"],
            [
              "Detailed",
              "License badge, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "Yes",
            ],
          ]}
        />
        <P>
          Minimal suits scripts and small packages. Standard is a reasonable default for most
          open source projects. Detailed is a full skeleton: it adds clone and <C>cd</C> steps
          built from the project name (lowercased, spaces turned into hyphens, so &quot;Transfer
          Indexer&quot; becomes <C>transfer-indexer</C>), a Table of Contents that links to each
          heading, and a numbered contribution workflow.
        </P>
      </Section>

      <Section title="Placeholders to replace">
        <P>
          The Standard and Detailed styles fill gaps with sample text so the structure is
          complete. Search the output for these before you publish:
        </P>
        <List>
          <Item>
            <C>- Feature 1</C>, <C>- Feature 2</C>, <C>- Feature 3</C> when the Features field is
            empty, and <C>Your Name</C> when Author is empty.
          </Item>
          <Item>
            In Detailed: <C>github.com/username/...</C> in the clone URL, the GitHub and Twitter
            handles <C>@username</C>, the <C>Node.js &gt;= 18.0.0</C> and <C>npm &gt;= 9.0.0</C>{" "}
            prerequisites, the sample <C>.env</C> variables and the example{" "}
            <C>GET /api/example</C> endpoint. Delete the sections that do not apply; a library
            with no HTTP API does not need an API Reference.
          </Item>
          <Item>
            The Testing section always says <C>npm test</C>, whatever your install and usage
            commands are.
          </Item>
        </List>
        <P>
          Field values are inserted as written, without escaping, so Markdown in your description
          (links, <C>**bold**</C>, inline code) is rendered when the README is viewed. That is
          useful, but a stray <C>#</C> or <C>*</C> at the start of a line will turn into a heading
          or a bullet.
        </P>
      </Section>

      <Section title="The license badge in the Detailed style">
        <P>
          Detailed starts with a{" "}
          <Ext href="https://shields.io/badges/static-badge">Shields.io static badge</Ext> built
          from the license name:
        </P>
        <Pre label="Apache 2.0 selected">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields reads the path as <C>label-message-color</C> separated by single hyphens, so a
          hyphen inside the license name has to be written as <C>--</C> (and an underscore as{" "}
          <C>__</C>). The generator does that for you: <C>Apache-2.0</C> becomes{" "}
          <C>Apache--2.0</C> and <C>BSD-3-Clause</C> becomes <C>BSD--3--Clause</C>, and the
          badge still reads &quot;license: Apache-2.0&quot;. MIT, ISC and Unlicense have no
          hyphen and are used as they are.
        </P>
      </Section>

      <Section title="What makes a README useful">
        <P>
          GitHub shows the README on the repository page and{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            describes what a README should cover
          </Ext>
          : what the project does, why it is useful, how to get started, where to get help and who
          maintains it. The generated sections map onto that list. A few things the templates
          cannot know and you should add: a one-line example of real output, supported versions
          or chains, and the status of the project.
        </P>
        <P>
          The file is{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>, which adds
          tables and fenced code blocks to{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext>. To see how it renders before
          you push, paste it into the <ToolLink id="markdown-preview">Markdown preview</ToolLink>,
          or turn it into HTML with <ToolLink id="markdown-html">Markdown to HTML</ToolLink>.
        </P>
      </Section>

      <Section title="Pair it with a LICENSE and .gitignore">
        <P>
          The README only names the license. The legal text belongs in a separate{" "}
          <C>LICENSE</C> file, which the Detailed style already links to: create it with the{" "}
          <ToolLink id="license-generator">license generator</ToolLink>. For a fresh repository,
          the <ToolLink id="gitignore-generator">.gitignore generator</ToolLink> covers the third
          file most projects start with.
        </P>
        <P>
          Everything is generated by JavaScript in your browser. The project details you type are
          not sent to a server or stored, and closing the tab discards them.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I create a README.md file?",
      answer:
        "Pick a template style, enter at least a project name, add a description, features and commands, and press Generate README. Copy the Markdown and save it as README.md in the root of your repository.",
    },
    {
      question: "Which README style should I choose?",
      answer:
        "Minimal gives installation, usage and license only. Standard adds features, contributing and author sections. Detailed adds a badge, table of contents, prerequisites, configuration, API reference and testing, with placeholder text you need to replace.",
    },
    {
      question: "Why does the badge URL contain Apache--2.0?",
      answer:
        "Shields.io separates the badge label, message and color with single hyphens, so a hyphen inside the license name must be doubled. The generator writes Apache-2.0 as Apache--2.0, GPL-3.0 as GPL--3.0 and BSD-3-Clause as BSD--3--Clause, and the badge shows the name with single hyphens.",
    },
    {
      question: "Does the README generator also create the LICENSE file?",
      answer:
        "No. It only mentions the license in the README. Use the license generator to create the LICENSE file itself.",
    },
  ],
};
