import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Solidity 函数选择器计算器",
  features: [
    "根据函数签名或完整的 Solidity 声明计算 4 字节函数选择器",
    "显示实际参与哈希的规范签名",
    "输入时实时更新，也可点击“转换”按钮重新计算",
    "对无法解析的输入和结构体名称给出清晰的错误提示",
    "同样适用于自定义错误签名，两者计算公式相同",
    "支持元组（结构体）和数组参数类型",
    "一键复制选择器",
  ],
  body: (
    <>
      <Section title="计算函数选择器">
        <P>
          在 <strong>函数</strong> 字段中输入函数签名，例如 <C>transfer(address,uint256)</C>，或粘贴完整声明，例如{" "}
          <C>function transfer(address to, uint256 amount) external returns (bool)</C>。输入时，
          <strong>规范签名</strong> 字段会显示实际参与哈希的字符串，这里是{" "}
          <C>transfer(address,uint256)</C>；<strong>函数选择器（4 字节编码）</strong> 字段则显示选择器{" "}
          <C>0xa9059cbb</C>。两个字段都有复制按钮。<strong>转换</strong> 会重新计算当前输入，
          <strong>重置</strong> 会清空所有内容。
        </P>
        <P>
          无法解析的输入会显示错误而不是选择器。像 <C>transfer</C> 这样只有名称的输入会显示{" "}
          <em>
            不是有效的函数签名。请使用 transfer(address,uint256) 或 function transfer(address to,
            uint256 amount) 这样的格式。
          </em>{" "}
          签名由{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem 的 parseAbiItem</Ext> 解析，并在你的浏览器中用{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> 计算哈希；不会通过网络发送任何内容。
        </P>
      </Section>

      <Section title="选择器是如何计算的">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI 规范
          </Ext>{" "}
          把选择器定义为函数规范签名的 Keccak-256 哈希的前 4 个字节。规范签名由函数名和括号内的参数类型列表组成，类型之间用逗号分隔，不含空格。返回类型不包含在内。
        </P>
        <Pre label="选择器">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>本工具计算出的常见 ERC-20 和 ERC-721 函数选择器：</P>
        <Table
          caption="常见函数选择器"
          head={["签名", "选择器"]}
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
          自定义错误的选择器也用同样的公式：<C>InsufficientBalance(uint256,uint256)</C>{" "}
          是 <C>0xcf479181</C>，<C>require(cond, &quot;message&quot;)</C> 使用的内置{" "}
          <C>Error(string)</C> 是 <C>0x08c379a0</C>。事件则不同：它们的 topic 是完整的 32 字节哈希，可以用{" "}
          <ToolLink id="event-topic" locale="zh-Hans">事件 Topic 计算器</ToolLink> 计算。
        </P>
      </Section>

      <Section title="声明会被转换成规范签名">
        <P>
          把声明当作原始文本直接哈希，会得到一个看似有效却是错误的选择器：文本{" "}
          <C>function ownerOf(uint256 tokenId)</C>（也就是该字段自己的占位符）哈希后是{" "}
          <C>0xa761a7bb</C>，而不是 ERC-721 的 <C>0x6352211e</C>。所以工具会先解析你输入的内容，重建规范签名后再进行哈希。下面每个输入都能得到正确的选择器：
        </P>
        <Table
          caption="输入、规范签名以及工具返回的选择器"
          head={["输入", "规范签名", "选择器"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="解析器会做什么、不会做什么">
          <List>
            <Item>
              它会去掉 <C>function</C> 或 <C>error</C> 关键字、参数名、
              <C>memory</C>/<C>calldata</C>、<C>payable</C>、可见性、可变性、
              <C>returns (...)</C>、空格以及末尾的分号。没有关键字时，输入按函数处理。
            </Item>
            <Item>
              它会把 <C>uint</C> 展开为 <C>uint256</C>，把 <C>int</C> 展开为 <C>int256</C>。
            </Item>
            <Item>
              支持内联元组：<C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              会变成 <C>batch((address,address,uint256,bytes)[])</C>，选择器为 <C>0xc16ae7a4</C>。
            </Item>
            <Item>
              它看不到你的类型定义。按名称书写的结构体，例如{" "}
              <C>function deposit(Order order)</C>，会显示{" "}
              <em>
                未知类型“Order”。请把结构体写成其成员类型组成的元组，例如 (address,uint256)，把枚举写成 uint8。
              </em>{" "}
              同样，合约和接口类型要写成 <C>address</C>，用户定义值类型要写成其底层类型。
            </Item>
            <Item>
              事件会被拒绝，因为它们的 topic 是完整的 32 字节哈希；构造函数、
              <C>fallback</C> 和 <C>receive</C> 也会被拒绝，因为它们没有选择器。
            </Item>
            <Item>
              函数名区分大小写：<C>Transfer(address,uint256)</C> 是 <C>0x69ca02dd</C>，而不是{" "}
              <C>0xa9059cbb</C>。
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="calldata 中的选择器">
        <P>
          合约调用的 calldata 由选择器加上 ABI 编码的参数组成。对于{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C>，用{" "}
          <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码器/解码器</ToolLink>（类型为{" "}
          <C>address,uint256</C>）编码的参数会追加在 <C>0xa9059cbb</C> 之后：
        </P>
        <Pre label="transfer calldata">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          反过来，从未知 calldata 的前 4 个字节推出签名，需要一个已知签名的数据库，因为哈希无法逆推。
          <ToolLink id="method-id-finder" locale="zh-Hans">智能合约方法 ID 查找器</ToolLink>{" "}
          会在 4byte.directory 上打开相应的搜索。
        </P>
        <SubSection title="碰撞">
          <P>
            4 个字节只有大约 43 亿种可能的值，所以不同的签名可能共用同一个选择器。
            <C>burn(uint256)</C> 和 <C>collate_propagate_storage(bytes16)</C> 都得到{" "}
            <C>0x42966c68</C>。编译器不允许同一个合约中出现两个选择器相同的函数，但代理合约和它的实现合约是分开编译的：如果代理合约的某个函数与实现合约的某个函数选择器相同，本应发往实现合约的调用就会落到代理合约上。编写或审计代理合约时，请对比两边的选择器。
          </P>
        </SubSection>
      </Section>

      <Section title="在代码中计算选择器">
        <P>
          viem 的 <C>toFunctionSelector</C> 也会先解析输入，所以和本工具一样，它接受完整的函数声明并将其规范化：
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          在 ethers v6 中，<C>id(signature).slice(0, 10)</C> 会按原样哈希文本，所以需要规范形式；可以从{" "}
          <strong>规范签名</strong> 字段复制。在 Solidity 中，可以使用函数的 <C>.selector</C>{" "}
          成员，或者对签名字符串做哈希：
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          要对其他字符串或原始字节做哈希，请使用{" "}
          <ToolLink id="keccak-hash" locale="zh-Hans">keccak256 哈希</ToolLink>{" "}
          工具。要识别 revert 数据开头的选择器，请使用{" "}
          <ToolLink id="revert-reason-decoder" locale="zh-Hans">Revert 原因解码器</ToolLink>。更多合约工具见{" "}
          <PageLink href="/?category=web3" locale="zh-Hans">Web3 开发者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Solidity 函数选择器是怎么计算的？",
      answer:
        "取规范签名，即函数名加上参数类型，不含空格和参数名，例如 transfer(address,uint256)。用 Keccak-256 对它做哈希，保留前 4 个字节。transfer(address,uint256) 的结果是 0xa9059cbb。",
    },
    {
      question: "为什么我的选择器和交易中的对不上？",
      answer:
        "几乎都是因为参与哈希的签名不是规范形式。当文本按原样哈希时，参数名、function 关键字、空格或用 uint 代替 uint256 都会改变哈希值。本工具会解析声明并显示它实际哈希的规范签名，你可以拿它和代码中哈希的内容对比。结构体必须写成其成员类型组成的元组，因为工具看不到它的定义。",
    },
    {
      question: "返回类型是函数选择器的一部分吗？",
      answer:
        "不是。选择器只涵盖函数名和参数类型。可见性、状态可变性和 returns 子句都不包含在内，所以修改函数的返回值不会改变它的选择器。",
    },
    {
      question: "两个函数会有相同的选择器吗？",
      answer:
        "会，4 个字节可能发生碰撞：burn(uint256) 和 collate_propagate_storage(bytes16) 的选择器都是 0x42966c68。Solidity 会拒绝同一合约内的冲突，但代理合约和它的实现合约之间可能冲突，这也是代理模式要专门检查它的原因。",
    },
    {
      question: "自定义错误使用同样的选择器公式吗？",
      answer:
        "是的。自定义错误的选择器是其规范签名 keccak256 哈希的前 4 个字节，所以 InsufficientBalance(uint256,uint256) 是 0xcf479181。revert 数据以这个选择器开头，就像 calldata 以函数选择器开头一样。",
    },
  ],
};
