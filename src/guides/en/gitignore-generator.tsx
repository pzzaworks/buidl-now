import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: ".gitignore generator",
  features: [
    "16 templates for languages, frameworks, operating systems, editors and tools",
    "Combine any number of templates into one .gitignore",
    "Select All and Clear All shortcuts",
    "Each template keeps a comment header naming its source",
    "Copy the result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Generate a .gitignore file">
        <P>
          Tick the templates that match your project under <strong>Select Templates</strong> and
          press <strong>Generate .gitignore</strong>. The result appears in{" "}
          <strong>Generated .gitignore</strong> with a copy button; save it as a file named{" "}
          <C>.gitignore</C> in the root of your repository. Node.js, macOS and VS Code are ticked
          when the page opens, which covers a typical JavaScript project on a Mac.
        </P>
        <P>
          Each template starts with a comment such as <C># Node.js</C> and templates are separated
          by a blank line, so you can still see where every rule came from. They appear in the
          order you ticked them, not the order on screen. Clear All, then VS Code, then Linux
          gives:
        </P>
        <Pre label="Generated .gitignore">{`
# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*
`}</Pre>
        <P>
          The output does not follow the checkboxes live. After changing the selection, press
          Generate .gitignore again. With nothing ticked the output is cleared.
        </P>
      </Section>

      <Section title="Available templates">
        <Table
          caption="Templates by category"
          head={["Category", "Templates"]}
          rows={[
            ["Languages", "Node.js, Python, Java, Go, Rust"],
            ["Frameworks", "React, Vue, Next.js"],
            ["OS", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["Tools", "Docker, Terraform"],
          ]}
        />
        <P>
          The templates are short, curated lists in the spirit of GitHub&apos;s{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> collection, not
          copies of it. A good combination is one language, the framework if any, the operating
          systems your team uses and their editors. OS and editor files are also a good fit for a
          global ignore file (see below), so they do not need to live in every repository.
        </P>
      </Section>

      <Section title="Review the result before you commit it">
        <P>
          A generated file is a starting point. Read it once, because a few rules may not fit
          your project:
        </P>
        <List>
          <Item>
            <strong>Rust ignores <C>Cargo.lock</C>.</strong> That was the old advice for
            libraries. The{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              Cargo FAQ
            </Ext>{" "}
            now suggests committing it by default, and applications should always commit it.
            Delete the line if you want reproducible builds.
          </Item>
          <Item>
            <strong>Docker ignores <C>docker-compose*.yml</C>.</strong> Most projects commit
            their Compose files. Remove the line unless yours are generated or local only.
          </Item>
          <Item>
            <strong>Python ignores <C>lib/</C>, <C>build/</C> and <C>dist/</C>.</strong> If your
            source code lives in a folder called <C>lib</C>, those files will silently stay out of
            Git.
          </Item>
          <Item>
            <strong>Java ignores archives</strong> such as <C>*.jar</C>, <C>*.zip</C> and{" "}
            <C>*.tar.gz</C>, but re-includes <C>gradle-wrapper.jar</C>, which the Gradle wrapper
            needs.
          </Item>
          <Item>
            <strong>Overlapping templates repeat lines.</strong> Nothing is deduplicated: with
            Select All, <C>.idea/</C> appears three times (Java, Rust, JetBrains) and{" "}
            <C>/build</C> three times. Duplicates are harmless to Git but you may tidy them.
          </Item>
        </List>
        <P>
          The Node.js and Python templates ignore <C>.env</C> files, and Node.js also ignores{" "}
          <C>.env.local</C> and the per-environment <C>.local</C> variants. Keep those lines: they
          stop credentials from ending up in your history. If you share a template such as{" "}
          <C>.env.example</C>, it is not matched by these patterns and will be committed.
        </P>
      </Section>

      <Section title="How .gitignore patterns work">
        <P>
          The rules are defined in the{" "}
          <Ext href="https://git-scm.com/docs/gitignore">gitignore documentation</Ext>. The ones
          you will meet in the generated file:
        </P>
        <Table
          caption="gitignore pattern syntax"
          head={["Pattern", "Meaning", "Example from the templates"]}
          rows={[
            [<C key="p">*</C>, "Any characters except /", <C key="e">*.log</C>],
            [<C key="p">**</C>, "Any number of directories", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "Exactly one character except /", "None; useful for names like log?.txt"],
            [<C key="p">[abc]</C>, "One character from the set or range", <C key="e">*.py[cod]</C>],
            ["Trailing /", "Matches directories only", <C key="e">node_modules/</C>],
            ["Leading /", "Anchored to the folder of the .gitignore", <C key="e">/build</C>],
            [<C key="p">!</C>, "Re-includes a file an earlier rule excluded", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "Comment line", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          A <C>!</C> rule cannot bring back a file whose parent directory is ignored, because Git
          never looks inside an excluded directory. That is why the VS Code template ignores{" "}
          <C>.vscode/*</C> (the contents) rather than <C>.vscode/</C> (the folder): the shared
          settings files can then be re-included.
        </P>
      </Section>

      <Section title="Files that are already tracked">
        <P>
          <C>.gitignore</C> only affects untracked files. If a file was committed before you added
          the rule, Git keeps tracking it. Remove it from the index while keeping it on disk, then
          commit:
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          If the file held a secret, removing it now does not remove it from history: rotate the
          secret. For personal files that should never be in any repository, set a global ignore
          file with <C>git config --global core.excludesFile ~/.gitignore_global</C>, and for
          rules only you need in one repository, use <C>.git/info/exclude</C>.
        </P>
      </Section>

      <Section title="Private and offline">
        <P>
          The templates are bundled with the page and combined by JavaScript in your browser.
          Nothing about your selection is sent to a server. While setting up a new repository you
          may also want a <ToolLink id="readme-generator">README generator</ToolLink> and a{" "}
          <ToolLink id="license-generator">LICENSE file generator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I create a .gitignore file?",
      answer:
        "Tick the templates for your language, framework, operating system and editor, press Generate .gitignore, copy the result and save it as .gitignore in the root of your repository.",
    },
    {
      question: "Why is a file still tracked after I added it to .gitignore?",
      answer:
        "A .gitignore only applies to untracked files. Run git rm --cached on the file (or git rm -r --cached on a folder) and commit; the file stays on disk but Git stops tracking it.",
    },
    {
      question: "Should I commit .env files?",
      answer:
        "No. They usually hold credentials. The Node.js and Python templates ignore .env, and Node.js also ignores .env.local and its variants. Commit a .env.example with dummy values instead.",
    },
    {
      question: "Can I combine several templates?",
      answer:
        "Yes. Tick as many as you need. They are joined in the order you ticked them, each with its own comment header. Overlapping lines are not removed, which does no harm.",
    },
  ],
};
