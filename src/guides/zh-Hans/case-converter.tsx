import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "命名格式转换器：camelCase、snake_case、kebab-case 等",
  features: [
    "一次生成八种格式：大写（UPPERCASE）、小写（lowercase）、标题格式（Title Case）、camelCase、PascalCase、snake_case、kebab-case、CONSTANT_CASE",
    "按空格、下划线、连字符、camelCase 边界和缩写词拆分单词",
    "多行输入逐行转换",
    "边输入边转换",
    "每个结果一键复制",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="把文本转换成任意命名格式">
        <P>
          在 <strong>输入文本</strong> 中输入或粘贴内容，<strong>转换结果</strong>{" "}
          下的全部八个结果会边输入边更新。每个结果都有自己的复制按钮，无需先选择模式，直接复制需要的那个即可。
        </P>
        <Table
          caption="user profile data 的所有转换结果"
          head={["格式", "user profile data 的结果", "常用于"]}
          rows={[
            ["大写", <C key="r">USER PROFILE DATA</C>, "标题、标签"],
            ["小写", <C key="r">user profile data</C>, "比较前规范化文本"],
            ["标题格式", <C key="r">User Profile Data</C>, "标题、菜单项"],
            ["camelCase", <C key="r">userProfileData</C>, "JavaScript 和 Solidity 的变量与函数"],
            ["PascalCase", <C key="r">UserProfileData</C>, "类、类型、React 组件、Solidity 合约"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python、Rust、SQL 列名"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URL、CSS 类名、文件名、CLI 参数"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "常量、环境变量"],
          ]}
        />
      </Section>

      <Section title="两类转换">
        <P>
          前三个结果只改变字母大小写，文本的其他部分保持不变：
        </P>
        <List>
          <Item>
            <strong>大写</strong> 和 <strong>小写</strong>{" "}
            会改变每个字母，并保留空格、标点和分隔符，所以 <C>user_id-v2 field</C> 会变成{" "}
            <C>USER_ID-V2 FIELD</C>。
          </Item>
          <Item>
            <strong>标题格式</strong>{" "}
            先把文本转为小写，然后把每个以空格分隔的单词首字母大写，空格保持原样。它会把每个单词都大写，包括「of」和「the」这样的短词，并且不会按下划线或连字符拆分：
            <C>user_id-v2 field</C> 会变成 <C>User_id-v2 Field</C>。
          </Item>
        </List>
        <P>
          其余五种是标识符格式。它们先把文本拆分成单词，再按各自的规则把单词连接起来。单词边界位于空格、下划线（<C>_</C>）、连字符（<C>-</C>）处，位于小写字母或数字后面紧跟大写字母的位置，以及一串大写字母后面紧跟一个首字母大写单词时这串大写字母的末尾。所以{" "}
          <C>user_id-v2 field</C> 会变成 <C>userIdV2Field</C>、<C>user_id_v2_field</C> 和{" "}
          <C>user-id-v2-field</C>，而 <C>HELLO_WORLD</C> 会变成 <C>helloWorld</C>。这让本工具很适合在不同语言之间重命名，例如把 Solidity 的 <C>balanceOf</C> 改成 Python 风格的{" "}
          <C>balance_of</C>。
        </P>
      </Section>

      <Section title="缩写词、数字和标点">
        <P>
          缩写词和数字的拆分方式与大多数命名库一致。缩写词会成为一个单词，因此在 camelCase 和 PascalCase 中只保留一个大写字母：
        </P>
        <Table
          caption="缩写词、数字和标点的拆分方式"
          head={["输入", "camelCase", "snake_case", "原因"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "末尾的缩写词成为一个单词"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "同上：缩写词首字母之后的部分转为小写"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "一串大写字母在下一个首字母大写的单词之前结束"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "同上，只是缩写词在中间"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "数字后面跟大写字母时开始一个新单词"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "字母后面的数字仍属于同一个单词"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "点号不是分隔符"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "撇号会被保留"],
          ]}
        />
        <P>
          点号和撇号不是分隔符。如果它们应当用来拆分单词，请先把它们替换成空格。标题格式会把每个单词的其余部分转为小写，所以 <C>getUserID</C> 会变成{" "}
          <C>Getuserid</C>，<C>iPhone 15 pro</C> 会变成 <C>Iphone 15 Pro</C>。
        </P>
        <P>
          带重音的字母也能正常处理，因为本工具使用 JavaScript 支持 Unicode 的大小写函数：<C>café au lait</C>{" "}
          会变成 <C>caféAuLait</C> 和 <C>CAFÉ_AU_LAIT</C>。大小写边界适用于任何文字的字母，所以{" "}
          <C>étatCivil</C> 会变成 <C>état_civil</C>。
        </P>
        <P>
          多行输入会逐行转换，结果保留换行，所以你可以粘贴一列名称一次性全部转换。空行保持为空。<C>user id</C>、
          <C>XMLHttpRequest</C> 和 <C>balanceOf</C> 这三行在 snake_case 下会变成 <C>user_id</C>、
          <C>xml_http_request</C> 和 <C>balance_of</C>，仍然每行一个。
        </P>
      </Section>

      <Section title="各语言的命名规范">
        <P>
          大多数风格指南按名称的种类而不是按项目来规定大小写。有两个值得了解：{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            Solidity 风格指南
          </Ext>{" "}
          对合约、事件和结构体使用 CapWords（PascalCase），对函数和变量使用 mixedCase（camelCase），对常量使用 UPPER_CASE_WITH_UNDERSCORES。{" "}
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext>{" "}
          对 Python 的函数和变量使用 snake_case，对类使用 CapWords。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          所有转换都是在你的浏览器中进行的字符串操作。本工具不会携带你的文本发起任何网络请求，也不会存储它。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            用 <ToolLink id="slug-generator" locale="zh-Hans">Slug 生成器</ToolLink>{" "}
            从标题生成 URL 安全的 slug。
          </Item>
          <Item>
            用 <ToolLink id="text-analyzer" locale="zh-Hans">文本分析器</ToolLink>{" "}
            统计单词数和字符数。
          </Item>
          <Item>
            用 <ToolLink id="function-selector" locale="zh-Hans">函数选择器</ToolLink>{" "}
            工具获取重命名后的 Solidity 函数的选择器。改变函数名的大小写会改变它的选择器。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 camelCase 转换成 snake_case？",
      answer:
        "把名称粘贴到“输入文本”中，然后复制 snake_case 结果。工具会在小写字母后面跟着大写字母的位置拆分单词，所以 balanceOf 会变成 balance_of。",
    },
    {
      question: "camelCase 和 PascalCase 有什么区别？",
      answer:
        "两者都不用分隔符连接单词，并且每个单词首字母大写。camelCase 让第一个单词保持小写（userProfileData），PascalCase 则把第一个单词也大写（UserProfileData）。",
    },
    {
      question: "XMLHttpRequest 这样的缩写词是怎么拆分的？",
      answer:
        "一串大写字母算作一个单词，如果其中最后一个大写字母开始了一个小写单词，这串大写字母就在它之前结束。XMLHttpRequest 在 snake_case 下变成 xml_http_request，在 camelCase 下变成 xmlHttpRequest，getUserID 则变成 get_user_id。",
    },
    {
      question: "标题格式遵循 AP 或 Chicago 规则吗？",
      answer:
        "不遵循。它会把每个以空格分隔的单词首字母大写，包括短词，并把每个单词的其余部分转为小写。",
    },
  ],
};
