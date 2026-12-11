import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Case converter: camelCase, snake_case, kebab-case and more",
  features: [
    "Eight case styles at once: UPPERCASE, lowercase, Title Case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE",
    "Splits words on spaces, underscores, hyphens, camelCase boundaries and acronyms",
    "Converts multi-line input line by line",
    "Live conversion as you type",
    "Copy each result with one click",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Convert text to any case">
        <P>
          Type or paste into <strong>Input Text</strong> and all eight results under{" "}
          <strong>Conversions</strong> update as you type. Each has its own copy button, so you
          can grab the one you need without picking a mode first.
        </P>
        <Table
          caption="All conversions of user profile data"
          head={["Style", "Result for user profile data", "Common in"]}
          rows={[
            ["UPPERCASE", <C key="r">USER PROFILE DATA</C>, "Headings, labels"],
            ["lowercase", <C key="r">user profile data</C>, "Normalising text before comparing"],
            ["Title Case", <C key="r">User Profile Data</C>, "Titles, menu items"],
            ["camelCase", <C key="r">userProfileData</C>, "JavaScript and Solidity variables and functions"],
            ["PascalCase", <C key="r">UserProfileData</C>, "Classes, types, React components, Solidity contracts"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python, Rust, SQL columns"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URLs, CSS classes, file names, CLI flags"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "Constants, environment variables"],
          ]}
        />
      </Section>

      <Section title="Two kinds of conversion">
        <P>
          The first three results only change letter case and keep your text otherwise intact:
        </P>
        <List>
          <Item>
            <strong>UPPERCASE</strong> and <strong>lowercase</strong> change every letter and keep
            spaces, punctuation and separators, so <C>user_id-v2 field</C> becomes{" "}
            <C>USER_ID-V2 FIELD</C>.
          </Item>
          <Item>
            <strong>Title Case</strong> lowercases the text, then capitalises the first letter of
            each space-separated word, keeping the spacing as it is. It capitalises every word, including short ones like
            &quot;of&quot; and &quot;the&quot;, and it does not split on underscores or hyphens:{" "}
            <C>user_id-v2 field</C> becomes <C>User_id-v2 Field</C>.
          </Item>
        </List>
        <P>
          The other five are identifier styles. They first split the text into words, then join
          the words with the style&apos;s own rule. Word breaks are found at spaces, underscores
          (<C>_</C>), hyphens (<C>-</C>), wherever a lowercase letter or a digit is followed by
          an uppercase letter, and at the end of a run of capitals that is followed by a
          capitalised word. So <C>user_id-v2 field</C> becomes <C>userIdV2Field</C>,{" "}
          <C>user_id_v2_field</C> and <C>user-id-v2-field</C>, and <C>HELLO_WORLD</C> becomes{" "}
          <C>helloWorld</C>. That makes the tool handy for renaming between languages, for
          example a Solidity <C>balanceOf</C> to a Python-style <C>balance_of</C>.
        </P>
      </Section>

      <Section title="Acronyms, numbers and punctuation">
        <P>
          Acronyms and numbers are split the way most naming libraries split them. An acronym
          becomes one word, so it is written with one capital in camelCase and PascalCase:
        </P>
        <Table
          caption="How acronyms, numbers and punctuation are split"
          head={["Input", "camelCase", "snake_case", "Why"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "A trailing acronym becomes one word"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "Same: the acronym is lowercased after its first letter"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "A run of capitals ends before the next capitalised word"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "Same, with the acronym in the middle"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "A digit followed by a capital starts a new word"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "A digit after a letter stays in the same word"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "Dots are not separators"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "Apostrophes are kept"],
          ]}
        />
        <P>
          Dots and apostrophes are not separators. Replace them with a space first if they
          should break words. Title Case lowercases the rest of each word, so <C>getUserID</C> becomes <C>Getuserid</C> and{" "}
          <C>iPhone 15 pro</C> becomes <C>Iphone 15 Pro</C>.
        </P>
        <P>
          Accented letters work, because the tool uses JavaScript&apos;s Unicode-aware case
          functions: <C>café au lait</C> becomes <C>caféAuLait</C> and <C>CAFÉ_AU_LAIT</C>. Case
          boundaries work with letters from any script, so <C>étatCivil</C> becomes{" "}
          <C>état_civil</C>.
        </P>
        <P>
          Multi-line input is converted line by line, and the results keep the line breaks, so
          you can paste a list of names and convert them all at once. Empty lines stay empty.
          The three lines <C>user id</C>, <C>XMLHttpRequest</C> and <C>balanceOf</C> become{" "}
          <C>user_id</C>, <C>xml_http_request</C> and <C>balance_of</C> in snake_case, still
          one per line.
        </P>
      </Section>

      <Section title="Naming conventions by language">
        <P>
          Most style guides fix the case per kind of name rather than per project. Two worth
          knowing: the{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            Solidity style guide
          </Ext>{" "}
          uses CapWords (PascalCase) for contracts, events and structs, mixedCase (camelCase) for
          functions and variables and UPPER_CASE_WITH_UNDERSCORES for constants.{" "}
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext> uses
          snake_case for Python functions and variables and CapWords for classes.
        </P>
      </Section>

      <Section title="Private by default">
        <P>
          All conversions are string operations in your browser. The tool makes no network
          request with your text and does not store it.
        </P>
      </Section>

      <Section title="Related tools">
        <List>
          <Item>
            Make a URL-safe slug from a title with the{" "}
            <ToolLink id="slug-generator">slug generator</ToolLink>.
          </Item>
          <Item>
            Count words and characters with the{" "}
            <ToolLink id="text-analyzer">text analyzer</ToolLink>.
          </Item>
          <Item>
            Get the selector of a renamed Solidity function with the{" "}
            <ToolLink id="function-selector">function selector</ToolLink> tool. Changing the case
            of a function name changes its selector.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert camelCase to snake_case?",
      answer:
        "Paste the name into Input Text and copy the snake_case result. The tool breaks words where a lowercase letter is followed by an uppercase one, so balanceOf becomes balance_of.",
    },
    {
      question: "What is the difference between camelCase and PascalCase?",
      answer:
        "Both join words without separators and capitalise each word. camelCase keeps the first word lowercase (userProfileData), PascalCase capitalises it too (UserProfileData).",
    },
    {
      question: "How are acronyms like XMLHttpRequest split?",
      answer:
        "A run of capitals is one word, and it ends before the last capital when that capital starts a lowercase word. XMLHttpRequest becomes xml_http_request in snake_case and xmlHttpRequest in camelCase, and getUserID becomes get_user_id.",
    },
    {
      question: "Does Title Case follow AP or Chicago rules?",
      answer:
        "No. It capitalises the first letter of every space-separated word, including short words, and lowercases the rest of each word.",
    },
  ],
};
