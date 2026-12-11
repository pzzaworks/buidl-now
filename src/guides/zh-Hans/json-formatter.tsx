import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "在线 JSON 格式化与校验工具",
  features: [
    "以 2 个空格缩进美化 JSON",
    "将 JSON 压缩为一行",
    "校验 JSON 并显示解析器的错误信息",
    "数字、字符串转义和键的顺序完全保持原样",
    "一键复制结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="格式化、压缩或校验 JSON">
        <P>
          把 JSON 粘贴到 <strong>JSON 输入</strong> 中，点击 <strong>格式化（美化）</strong>{" "}
          以每级 2 个空格进行缩进，或者点击 <strong>压缩</strong> 把它放在一行内，去掉多余的空白。两个按钮都会先进行校验。输入有效时会显示{" "}
          <strong>有效的 JSON</strong> 和结果，并带有复制按钮。输入无效时会显示{" "}
          <strong>无效的 JSON：</strong>，后面跟着你浏览器自身解析器给出的信息，让你知道哪里出了问题、在什么位置。
        </P>
        <P>
          校验使用浏览器内置的 <C>JSON.parse</C>，它遵循 JSON 标准（<Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>）。随后输出是根据你的原始文本生成的，而不是根据解析后的值，所以数字、<C>é</C> 这样的字符串转义以及键的顺序都会与你写的完全一致。这对大整数很重要：先解析再序列化的往返转换会把{" "}
          <C>9007199254740993</C> 变成 <C>9007199254740992</C>。
        </P>
        <Pre label="格式化（美化）">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="常见 JSON 错误及修复方法">
        <P>
          大多数无效 JSON 来自按 JavaScript 对象语法书写，或者文本经过了文字处理软件。下表中的信息是基于 Chromium 的浏览器和 Node.js（两者都使用 V8 引擎）针对每个示例输出的内容。Firefox 和 Safari 的措辞不同，措辞也可能随浏览器版本变化，但原因是一样的。
        </P>
        <Table
          caption="常见 JSON 错误、V8 信息及修复方法"
          head={["问题", "无效输入", "信息（Chromium、Node.js）", "修复方法"]}
          rows={[
            [
              "末尾多余的逗号",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "删除最后一项后面的逗号",
            ],
            [
              "单引号",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "键和字符串都使用双引号",
            ],
            [
              "键没有加引号",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "给每个键加上引号：\"name\"",
            ],
            [
              "注释",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "删除 // 和 /* */ 注释；JSON 不支持注释",
            ],
            [
              "NaN 或 undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "改用 null、数字或字符串",
            ],
            [
              "弯引号",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "把弯引号替换为直双引号",
            ],
            [
              "缺少逗号",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "在成员之间加上逗号",
            ],
            [
              "输入被截断",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "复制完整的响应，包括结尾的括号",
            ],
            [
              "多余的右花括号",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "删除顶层值之后的内容",
            ],
          ]}
        />
        <P>
          <strong>如何理解位置。</strong>position 是从零开始的字符索引，而行号和列号从 1 开始计数，所以 position 29 是第 30 个字符。在编辑器中跳到那里，并查看它前面紧挨着的内容：例如，末尾多余的逗号会在它后面的右花括号处报错。旧版本的 Chrome 和 Node.js 使用更简短的形式，例如 <C>{"Unexpected token } in JSON at position 29"}</C>。
        </P>
        <P>
          <strong>不可见字符。</strong>带字节顺序标记（BOM）保存的文件以不可见字符 U+FEFF 开头，<C>JSON.parse</C> 会以{" "}
          <C>Unexpected token</C> 拒绝它，而引号里看起来什么也没有。请删除第一个字符，或者把文件重新保存为不带 BOM 的 UTF-8。
        </P>
      </Section>

      <Section title="美化与压缩">
        <P>
          美化是给人看的：查看 API 响应、阅读配置文件，或者提交一个别人会做 diff 的文件。压缩是给机器用的：它会删除字符串之外的所有空格和换行，让载荷、测试夹具和环境变量更小，并让一个值保持在一行内。上面的示例压缩后为 83 个字符，美化后为 113 个字符，同样的数据多了约 36%。嵌套越深，差距越大，因为每多一层，其中的每一行都会多出两个空格。
        </P>
        <P>
          两种操作都只改变词法单元之间的空白。值、键的顺序和重复的键都保持原样；不会对键排序。
        </P>
      </Section>

      <Section title="处理 API 响应">
        <List ordered>
          <Item>
            在浏览器的开发者工具中打开 Network 标签页，选中请求并复制它的响应。
          </Item>
          <Item>粘贴到这里并点击“格式化（美化）”来阅读它，或者查看它为什么解析失败。</Item>
          <Item>
            <ToolLink id="json-path" locale="zh-Hans">用路径查询 JSON</ToolLink>，提取你需要的字段，或者用{" "}
            <ToolLink id="json-to-table" locale="zh-Hans">JSON 转表格</ToolLink>以网格形式查看对象数组。
          </Item>
          <Item>
            当另一个系统需要其他格式时，用 <ToolLink id="json-yaml" locale="zh-Hans">JSON 转 YAML</ToolLink> 或{" "}
            <ToolLink id="csv-json" locale="zh-Hans">CSV 转 JSON</ToolLink> 进行转换。
          </Item>
          <Item>
            要查看两次响应之间有什么变化，先把两者都格式化，然后{" "}
            <ToolLink id="text-comparer" locale="zh-Hans">比较两个 JSON 文档</ToolLink>。先格式化能让两者布局一致，这样只会显示真正的变化。
          </Item>
        </List>
        <P>
          处理的是 XML？<ToolLink id="xml-formatter" locale="zh-Hans">XML 格式化工具</ToolLink>{" "}
          可以缩进 XML 并检查它是否格式良好。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          格式化和校验都在你的浏览器中通过内置 JSON 解析器完成。工具不会带着你的输入发起网络请求，不会存储它，也没有保存或分享链接，所以你粘贴的任何内容都不会出现在公开 URL 上。因此，只要你信任当前使用的设备，它也适合处理包含令牌、内部主机名或客户数据的响应。
        </P>
      </Section>

      <Section title="面向 Web3 开发者的 JSON">
        <P>
          合约 ABI、编译器产物和 NFT 元数据都是 JSON。格式化 ABI 可以帮你找到函数或事件签名，然后用{" "}
          <ToolLink id="abi-encoder" locale="zh-Hans">ABI 编码器</ToolLink>编码或解码调用。对于代币元数据，本页检查语法，而 <ToolLink id="nft-metadata-validator" locale="zh-Hans">NFT 元数据验证器</ToolLink>{" "}
          会检查交易市场所需的字段，例如 name、image 和 attributes。
        </P>
        <P>
          由于输出会按原样保留每个数字，像{" "}
          <C>uint256</C> 最大值或以 wei 计的余额这样的值，即使以 JSON 数字而非字符串存储，格式化后也能逐位保持不变。不过你自己的代码仍需小心：JavaScript 中普通的{" "}
          <C>JSON.parse</C> 会把这样的数字转换为浮点数，超过 2^53 就会丢失精度。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线格式化 JSON？",
      answer:
        "把 JSON 粘贴到输入框中，然后点击“格式化（美化）”。工具会校验它，并以 2 个空格缩进输出，可直接复制。如果想放在一行内，请改为点击“压缩”。",
    },
    {
      question: "为什么我的 JSON 无效？",
      answer:
        "最常见的原因是末尾多余的逗号、单引号、键没有加引号、注释、NaN 或 undefined 之类的值、文字处理软件产生的弯引号以及被截断的输入。错误信息会给出问题所在的位置；请查看该字符以及它前面的那个字符。",
    },
    {
      question: "JSON 允许末尾逗号或注释吗？",
      answer:
        "不允许。标准 JSON（RFC 8259）两者都不允许，JSON.parse 也会拒绝两者。JSON5 或 JSONC 等格式接受它们，但需要专门的解析器。",
    },
    {
      question: "格式化和压缩 JSON 有什么区别？",
      answer:
        "格式化会添加换行和缩进，方便人阅读结构。压缩会删除字符串之外的所有空白，让数据尽可能小。两者保留的值完全相同。",
    },
    {
      question: "把 JSON 粘贴到在线格式化工具安全吗？",
      answer:
        "使用本工具时，JSON 由你浏览器中的 JavaScript 解析和格式化，不会发送到服务器或被存储，也没有可分享的链接。尽管如此，在共用或不受信任的电脑上，仍应避免粘贴正在使用的密钥。",
    },
    {
      question: "如何校验 JSON？",
      answer:
        "粘贴后点击“格式化（美化）”或“压缩”。输入有效时显示“有效的 JSON”；输入无效时显示解析器的错误信息以及问题所在的位置。这里检查的是 JSON 语法，而不是 JSON Schema。",
    },
  ],
};
