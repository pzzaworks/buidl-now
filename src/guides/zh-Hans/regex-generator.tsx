import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "正则表达式生成器：常用正则及逐项说明",
  features: [
    "15 个现成的模式，涵盖电子邮件、URL、IPv4、日期和十六进制颜色等",
    "根据简短描述查找模式",
    "从左到右逐项解释模式的每个部分",
    "模式用 ^ 和 $ 锚定，用于校验完整的值",
    "内置测试器，每行检查一个值",
    "一键复制模式",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="获取常见模式的正则表达式">
        <P>
          获取模式有两种方式。点击 <strong>或选择一个常见模式</strong>{" "}
          下的某个按钮，或者在 <strong>描述你想要匹配的内容</strong> 中输入一段简短描述，例如{" "}
          <C>email address</C>，然后点击 <strong>生成正则</strong>。模式会出现在{" "}
          <strong>生成的正则模式</strong> 中并带有复制按钮，后面是 <strong>模式说明</strong>{" "}
          和一个测试器。
        </P>
        <P>
          每个模式检查的都是一个完整的值，例如一个表单字段。要测试它，请在{" "}
          <strong>测试字符串</strong> 中输入示例值，每行一个，然后点击{" "}
          <strong>测试模式</strong>。工具会以 global 和 multiline 标志运行模式，所以每一行都会被单独检查，并在{" "}
          <strong>匹配项</strong>{" "}
          下按编号列出所有匹配的行。用电子邮件模式测试这四行：
        </P>
        <Pre label="测试字符串">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>结果是：</P>
        <Pre label="匹配项（2）">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C>{" "}
          的域名中没有点，最后一行在地址周围还有其他文本，所以两者单独来看都不是有效的电子邮件地址。生成的字段是只读的。要修改模式或尝试其他标志，请把它复制到{" "}
          <ToolLink id="regex-tester" locale="zh-Hans">正则表达式测试器</ToolLink> 中。
        </P>
      </Section>

      <Section title="描述是如何匹配的">
        <P>
          描述不是由语言模型解读的。工具会把它转为小写，拆分成单词，并按固定顺序查找关键词；第一个命中的生效。关键词只有作为完整单词（可带复数词尾）出现时才算数，所以{" "}
          <C>emails</C> 和 <C>phone numbers</C> 都能用，<C>zip code</C> 得到邮政编码模式，
          <C>ip address</C> 得到 IPv4。没有已知关键词的描述，例如 <C>birthday</C> 或{" "}
          <C>tooltip text</C>，会显示{" "}
          <strong>
            无法根据描述生成模式。请尝试从下方选择一个常见模式。
          </strong>
        </P>
        <Table
          caption="描述关键词，按此顺序检查"
          head={["关键词", "模式"]}
          rows={[
            ["email、e-mail", "电子邮件"],
            ["phone、telephone", "电话（美国）"],
            ["url、link、website", "URL"],
            ["ipv6，或 ip 与 v6 同时出现", "IPv6 地址"],
            ["ipv4、ip", "IPv4 地址"],
            ["date 与 iso 或 yyyy 同时出现", "日期（YYYY-MM-DD）"],
            ["date", "日期（MM/DD/YYYY）"],
            ["time", "时间（24 小时制）"],
            ["hex、color", "Hex 颜色"],
            ["credit、card", "信用卡"],
            ["zip、zipcode、postal", "邮政编码（美国）"],
            ["username、user name", "用户名"],
            ["password", "密码（强）"],
            ["number、digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html、tag", "HTML 标签"],
          ]}
        />
      </Section>

      <Section title="这些模式匹配什么">
        <P>
          这些模式使用 JavaScript 正则表达式语法，定义在{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript 规范
          </Ext>{" "}
          中，并在{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            MDN 指南
          </Ext>{" "}
          中有详细解释。它们检查的是值的形式，而不是值是否真实存在。以下结果来自测试器，每行一个值：
        </P>
        <Table
          caption="常见模式、示例行以及匹配的行"
          head={["模式", "测试行", "匹配项", "说明"]}
          rows={[
            ["电话（美国）", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "各组之间用空格或连字符分隔；不接受点号和开头的 1"],
            ["IPv4 地址", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "每个八位组限制在 0-255"],
            ["IPv6 地址", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "只有第一行", "只支持完整的 8 组形式；不匹配 :: 简写"],
            ["日期（YYYY-MM-DD）", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "检查月份和日期的范围，而不是真实日历"],
            ["Hex 颜色", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 位或 6 位；不支持带 alpha 的 4 位或 8 位形式"],
            ["用户名", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "3 到 16 个字符，以字母开头"],
            ["密码（强）", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "需要包含小写字母、大写字母、数字以及 @$!%*?& 中的一个"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "主机名中需要有点号；允许端口、路径、查询参数和片段"],
            ["邮政编码（美国）", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "5 位数字，可带 -1234 后缀"],
          ]}
        />
        <P>
          表格中的 <C>/</C> 分隔测试文本的各行。信用卡模式接受任意 16 位数字，每四位一组，用空格或连字符分隔，不进行 Luhn 校验。时间（24 小时制）接受{" "}
          <C>HH:MM</C>，秒数可选；Slug 接受由单个连字符连接的小写字母和数字。
        </P>
      </Section>

      <Section title="为校验而锚定">
        <P>
          每个模式都以 <C>^</C> 开头、以 <C>$</C>{" "}
          结尾，所以只有整个值都符合时才会被接受。这正是表单校验所需要的：IPv4 模式接受{" "}
          <C>10.0.0.1</C>，但不接受 <C>host 10.0.0.1 is up</C>，后者会显示{" "}
          <strong>未找到匹配项</strong>。锚点还让密码（强）中的先行断言只检查当前正在测试的那个值，所以即使下一行跟着一个更强的密码，
          <C>password</C> 也会被拒绝。
        </P>
        <P>
          要在日志文件等较长文本中搜索值，请去掉开头的 <C>^</C> 和结尾的 <C>$</C>，然后在{" "}
          <ToolLink id="regex-tester" locale="zh-Hans">正则表达式测试器</ToolLink>{" "}
          中带 global 标志运行。
        </P>
      </Section>

      <Section title="如何阅读说明">
        <P>
          说明从左到右遍历模式，每个结构一行。字面字符（包括 <C>\.</C>{" "}
          这样的转义字符）会连同它们匹配的文本一起显示，分组内部的行会缩进显示在分组下方。对于电子邮件模式，它显示：
        </P>
        <Pre label="模式说明">{`
^ - 字符串/行的开头
[...] - 字符类：匹配 a-zA-Z0-9._%+- 中的任意一个
+ - 前一个元素的一个或多个
@ - 按字面匹配“@”
[...] - 字符类：匹配 a-zA-Z0-9.- 中的任意一个
+ - 前一个元素的一个或多个
\\. - 按字面匹配“.”
[...] - 字符类：匹配 a-zA-Z 中的任意一个
{n,} - 2 次或更多出现
$ - 字符串/行的结尾
`}</Pre>
        <P>
          <C>+</C> 或 <C>{"{n}"}</C>{" "}
          这样的量词作用于它正上方的那一行。非捕获组 <C>(?:...)</C>{" "}
          会被标明为非捕获组，例如在邮政编码模式中，<C>(?:-\d{"{4}"})?</C>{" "}
          被列为一个包含字面连字符和恰好 4 位数字的非捕获组，后面跟着“? - 前一个元素的零个或一个（可选）”。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          模式查找和测试都在你的浏览器中通过内置的 <C>RegExp</C>{" "}
          引擎运行。测试字符串不会被发送到任何地方，也不会被存储，所以你可以在自己的设备上用真实的日志行或地址进行测试。
        </P>
      </Section>

      <Section title="相关工具">
        <P>
          在 <ToolLink id="regex-tester" locale="zh-Hans">正则表达式测试器</ToolLink>{" "}
          中可以带标志和捕获组测试任意模式。用{" "}
          <ToolLink id="slug-generator" locale="zh-Hans">Slug 生成器</ToolLink> 生成 URL slug，用{" "}
          <ToolLink id="password-generator" locale="zh-Hans">密码生成器</ToolLink>{" "}
          创建强密码，并在 <ToolLink id="ip-calculator" locale="zh-Hans">IP 地址计算器</ToolLink>{" "}
          中处理 IPv4 模式找到的地址。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何生成匹配电子邮件地址的正则表达式？",
      answer:
        "点击“电子邮件”按钮，或者输入 email address 并点击“生成正则”。工具会显示模式、说明和一个测试器，你可以在复制之前用自己的文本检验它。",
    },
    {
      question: "为什么测试器在一个句子中什么也找不到？",
      answer:
        "这些模式用 ^ 和 $ 锚定，所以测试文本的每一行都必须恰好是一个值，例如一个表单字段。要在较长文本中查找值，请去掉 ^ 和 $，并在正则表达式测试器中使用 global 标志。",
    },
    {
      question: "我可以用自然语言描述任意模式吗？",
      answer:
        "不可以。描述会与一个固定的关键词列表匹配，例如 email、phone、url、date、time、hex、zip 和 slug。每个关键词都必须作为完整单词出现，所以 zip code 找到的是邮政编码模式而不是 IPv4。没有已知关键词的描述会显示错误，你可以改为选择一个常见模式。",
    },
    {
      question: "生成的模式是完整的校验器吗？",
      answer:
        "不是。它们检查的是值的形式。日期模式会接受 2024-02-31，信用卡模式不进行 Luhn 校验，IPv6 模式只匹配完整的 8 组形式。",
    },
    {
      question: "我的测试文本会被发送到服务器吗？",
      answer: "不会。匹配在你的浏览器中运行，文本不会被上传或存储。",
    },
  ],
};
