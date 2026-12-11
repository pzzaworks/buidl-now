import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Solidity Function Selector Calculator",
  features: [
    "4-byte function selector from a function signature",
    "Updates as you type, with a Convert button to recalculate",
    "Works for custom error signatures, which use the same formula",
    "Tuple (struct) and array parameter types",
    "Copy the selector with one click",
  ],
  body: (
    <>
      <Section title="Calculate a function selector">
        <P>
          Type a function signature such as <C>transfer(address,uint256)</C> into the{" "}
          <strong>Function</strong> field. The selector appears in the{" "}
          <strong>Function selector (4 byte encoding)</strong> field as you type, here{" "}
          <C>0xa9059cbb</C>, with a copy button next to it. <strong>Convert</strong> recalculates
          the current input and <strong>Reset</strong> clears both fields.
        </P>
        <P>
          The output stays empty until the input contains both an opening and a closing
          parenthesis, so a bare name like <C>transfer</C> gives nothing. Spaces at the start and
          end are trimmed; everything else is hashed exactly as typed, which matters a lot (see
          below). The hash is computed in your browser with{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">viem&apos;s keccak256</Ext>; nothing
          is sent over the network.
        </P>
      </Section>

      <Section title="How a selector is computed">
        <P>
          The{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI specification
          </Ext>{" "}
          defines the selector as the first 4 bytes of the Keccak-256 hash of the function&apos;s
          canonical signature: its name and the parenthesised list of parameter types, separated
          by commas, with no spaces. The return type is not part of it.
        </P>
        <Pre label="Selector">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>Selectors of common ERC-20 and ERC-721 functions, as the tool computes them:</P>
        <Table
          caption="Common function selectors"
          head={["Signature", "Selector"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          The same formula gives custom error selectors: <C>InsufficientBalance(uint256,uint256)</C>{" "}
          is <C>0xcf479181</C>, and the built-in <C>Error(string)</C> used by{" "}
          <C>require(cond, &quot;message&quot;)</C> is <C>0x08c379a0</C>. Events are different: their
          topic is the full 32-byte hash, which the{" "}
          <ToolLink id="event-topic">event topic calculator</ToolLink> gives you.
        </P>
      </Section>

      <Section title="Write the canonical signature, not the declaration">
        <P>
          The tool does not parse Solidity. It hashes the trimmed text as it is, so a
          declaration, a parameter name or a single space produces a valid-looking but wrong
          selector. The field&apos;s own placeholder, <C>function ownerOf(uint256 tokenId)</C>, is a
          declaration; typed in as is, it does not give the ERC-721 <C>ownerOf</C> selector:
        </P>
        <Table
          caption="Inputs and the selector the tool returns"
          head={["Input", "Output", "Correct?"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="o">0xa761a7bb</C>, "No: keyword and parameter name are hashed"],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="o">0xcdb995c5</C>, "No: parameter name is hashed"],
            [<C key="i">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>, "Yes"],
            [<C key="i">transfer(address, uint256)</C>, <C key="o">0x9d61d234</C>, "No: the space is hashed"],
            [<C key="i">transfer(address,uint)</C>, <C key="o">0x6cb927d8</C>, "No: uint must be written uint256"],
            [<C key="i">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>, "Yes"],
          ]}
        />
        <SubSection title="Rules for the canonical form">
          <List>
            <Item>
              Drop the <C>function</C> keyword, parameter names, <C>memory</C>/<C>calldata</C>,
              visibility, mutability and <C>returns (...)</C>.
            </Item>
            <Item>
              No spaces anywhere. Use the full type name: <C>uint256</C> not <C>uint</C>,{" "}
              <C>int256</C> not <C>int</C>.
            </Item>
            <Item>
              Write a struct as a tuple of its member types in parentheses. A function taking an
              array of <C>{"{address target; address token; uint256 amount; bytes data}"}</C>{" "}
              structs is <C>batch((address,address,uint256,bytes)[])</C>, selector{" "}
              <C>0xc16ae7a4</C>.
            </Item>
            <Item>
              Contract and interface types become <C>address</C>, enums become <C>uint8</C>, and
              user-defined value types become their underlying type.
            </Item>
            <Item>
              The name is case-sensitive: <C>Transfer(address,uint256)</C> is <C>0x69ca02dd</C>,
              not <C>0xa9059cbb</C>.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Selectors in calldata">
        <P>
          A contract call&apos;s calldata is the selector followed by the ABI-encoded arguments. For{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C>, the
          arguments encoded with the <ToolLink id="abi-encoder">ABI encoder</ToolLink> (types{" "}
          <C>address,uint256</C>) are appended to <C>0xa9059cbb</C>:
        </P>
        <Pre label="transfer calldata">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          Going the other way, from the first 4 bytes of unknown calldata to a signature, needs a
          database of known signatures, because a hash cannot be reversed. The{" "}
          <ToolLink id="method-id-finder">method ID finder</ToolLink> opens that search on
          4byte.directory.
        </P>
        <SubSection title="Collisions">
          <P>
            Four bytes leave about 4.3 billion possible values, so different signatures can share
            a selector. <C>burn(uint256)</C> and <C>collate_propagate_storage(bytes16)</C> both
            give <C>0x42966c68</C>. The compiler refuses two functions with the same selector in
            one contract, but a proxy and its implementation are compiled separately: if a proxy
            function shares a selector with an implementation function, calls meant for the
            implementation hit the proxy. Compare the selectors of both sides when you write or
            audit a proxy.
          </P>
        </SubSection>
      </Section>

      <Section title="Compute a selector in code">
        <P>
          viem&apos;s <C>toFunctionSelector</C> parses its input first, so unlike this tool it accepts
          a full declaration and normalises it:
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          In ethers v6, <C>id(signature).slice(0, 10)</C> hashes the text like this tool does, so it
          needs the canonical form. In Solidity, use the <C>.selector</C> member of a function, or
          hash the signature string:
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          To hash other strings or raw bytes, use the{" "}
          <ToolLink id="keccak-hash">Keccak-256 hash</ToolLink> tool. To name the selector at the
          start of a revert, use the{" "}
          <ToolLink id="revert-reason-decoder">revert reason decoder</ToolLink>. More contract tools
          are in the <PageLink href="/?category=web3">Web3 developer tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How is a Solidity function selector calculated?",
      answer:
        "Take the canonical signature, the function name and its parameter types with no spaces or names, for example transfer(address,uint256). Hash it with Keccak-256 and keep the first 4 bytes. For transfer(address,uint256) that gives 0xa9059cbb.",
    },
    {
      question: "Why does my selector not match the one in the transaction?",
      answer:
        "The signature you hashed is almost always not canonical. Parameter names, the function keyword, spaces, uint instead of uint256, or a struct written by name instead of as a tuple all change the hash. This tool hashes the text exactly as typed, so enter only the name and the comma-separated types.",
    },
    {
      question: "Is the return type part of the function selector?",
      answer:
        "No. The selector covers only the function name and parameter types. Visibility, state mutability and the returns clause are not included, so changing what a function returns does not change its selector.",
    },
    {
      question: "Can two functions have the same selector?",
      answer:
        "Yes, 4 bytes can collide: burn(uint256) and collate_propagate_storage(bytes16) both have selector 0x42966c68. Solidity rejects a clash inside one contract, but a proxy and its implementation can clash, which is why proxy patterns check for it.",
    },
    {
      question: "Do custom errors use the same selector formula?",
      answer:
        "Yes. A custom error's selector is the first 4 bytes of keccak256 of its canonical signature, so InsufficientBalance(uint256,uint256) is 0xcf479181. Revert data starts with that selector, like calldata starts with the function's.",
    },
  ],
};
