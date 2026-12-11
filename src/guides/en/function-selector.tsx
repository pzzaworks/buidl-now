import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Solidity Function Selector Calculator",
  features: [
    "4-byte function selector from a signature or a full Solidity declaration",
    "Shows the canonical signature that was hashed",
    "Updates as you type, with a Convert button to recalculate",
    "Clear errors for unparseable input and struct names",
    "Works for custom error signatures, which use the same formula",
    "Tuple (struct) and array parameter types",
    "Copy the selector with one click",
  ],
  body: (
    <>
      <Section title="Calculate a function selector">
        <P>
          Type a function signature such as <C>transfer(address,uint256)</C>, or paste a full
          declaration such as <C>function transfer(address to, uint256 amount) external returns (bool)</C>,
          into the <strong>Function</strong> field. As you type, the{" "}
          <strong>Canonical signature</strong> field shows the exact string that is hashed, here{" "}
          <C>transfer(address,uint256)</C>, and the{" "}
          <strong>Function selector (4 byte encoding)</strong> field shows the selector,{" "}
          <C>0xa9059cbb</C>. Both have a copy button. <strong>Convert</strong> recalculates the
          current input and <strong>Reset</strong> clears everything.
        </P>
        <P>
          Input that cannot be parsed shows an error instead of a selector. A bare name like{" "}
          <C>transfer</C> gives{" "}
          <em>
            Not a valid function signature. Use a form like transfer(address,uint256) or function
            transfer(address to, uint256 amount).
          </em>{" "}
          The signature is parsed with{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem&apos;s parseAbiItem</Ext> and hashed
          with <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> in your browser;
          nothing is sent over the network.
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

      <Section title="Declarations are turned into the canonical signature">
        <P>
          Hashing a declaration as raw text gives a valid-looking but wrong selector: the text{" "}
          <C>function ownerOf(uint256 tokenId)</C>, the field&apos;s own placeholder, hashes to{" "}
          <C>0xa761a7bb</C>, not the ERC-721 <C>0x6352211e</C>. So the tool parses what you type
          and rebuilds the canonical signature before hashing it. Every input below gives the
          correct selector:
        </P>
        <Table
          caption="Inputs, the canonical signature and the selector the tool returns"
          head={["Input", "Canonical signature", "Selector"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="What the parser does and does not do">
          <List>
            <Item>
              It drops the <C>function</C> or <C>error</C> keyword, parameter names,{" "}
              <C>memory</C>/<C>calldata</C>, <C>payable</C>, visibility, mutability,{" "}
              <C>returns (...)</C>, spaces and a trailing semicolon. Without a keyword the input
              is read as a function.
            </Item>
            <Item>
              It expands <C>uint</C> to <C>uint256</C> and <C>int</C> to <C>int256</C>.
            </Item>
            <Item>
              Inline tuples work: <C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              becomes <C>batch((address,address,uint256,bytes)[])</C>, selector <C>0xc16ae7a4</C>.
            </Item>
            <Item>
              It cannot see your type definitions. A struct written by name, as in{" "}
              <C>function deposit(Order order)</C>, gives{" "}
              <em>
                Unknown type &quot;Order&quot;. Write a struct as a tuple of its member types, such
                as (address,uint256), and an enum as uint8.
              </em>{" "}
              Likewise write contract and interface types as <C>address</C> and user-defined value
              types as their underlying type.
            </Item>
            <Item>
              Events are refused, because their topic is the full 32-byte hash; constructors,{" "}
              <C>fallback</C> and <C>receive</C> are refused, because they have no selector.
            </Item>
            <Item>
              The name stays case-sensitive: <C>Transfer(address,uint256)</C> is <C>0x69ca02dd</C>,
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
          viem&apos;s <C>toFunctionSelector</C> also parses its input first, so like this tool it
          accepts a full function declaration and normalises it:
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          In ethers v6, <C>id(signature).slice(0, 10)</C> hashes the text as it is, so it needs the
          canonical form; copy it from the <strong>Canonical signature</strong> field. In Solidity, use the <C>.selector</C> member of a function, or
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
        "The signature that was hashed is almost always not canonical. Parameter names, the function keyword, spaces or uint instead of uint256 all change the hash when the text is hashed as is. This tool parses the declaration and shows the canonical signature it hashed, so compare that with what your code hashes. A struct must be written as a tuple of its member types, because the tool cannot see its definition.",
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
