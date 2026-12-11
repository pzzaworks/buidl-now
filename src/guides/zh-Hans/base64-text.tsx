import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Base64 文本编码与解码",
  features: [
    "将文本按 UTF-8 编码为标准 Base64",
    "将 Base64 解码回 UTF-8 文本，支持带重音的字母、中日韩文字和 emoji",
    "接受不带填充、含空格或换行的 Base64",
    "针对无效 Base64 和二进制数据给出清晰的错误提示",
    "一键复制结果",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="编码或解码 Base64">
        <P>
          在顶部选择 <strong>编码</strong> 或 <strong>解码</strong>，粘贴输入内容，然后点击输入框下方同名的按钮。结果显示在下方的框中，并带有复制按钮。切换模式会清空结果；
          <strong>重置</strong> 会清空两个框。
        </P>
        <Table
          caption="Base64 示例"
          head={["模式", "输入", "结果"]}
          rows={[
            ["编码", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["解码", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["解码，无填充", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["解码，含空格", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          解码时比较宽容：空格和换行会被忽略，缺少 <C>=</C>{" "}
          填充也能接受，因此来自电子邮件或 PEM 文件、经过折行的 Base64 可以直接解码。
        </P>
      </Section>

      <Section title="Base64 的工作原理">
        <P>
          Base64 由{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>{" "}
          定义，用 64 个安全字符表示二进制数据：<C>A-Z</C>、<C>a-z</C>、<C>0-9</C>、<C>+</C> 和{" "}
          <C>/</C>。它每次读取 3 字节（24 位）输入，写成 4 个各占 6 位的字符。如果输入长度不是 3 的倍数，最后一组会用一个或两个 <C>=</C> 填充。
        </P>
        <P>
          因此输出大约比输入大三分之一。<C>Hello, World!</C> 有 13
          字节，编码后变成 20 个字符：四个完整的 3 字节组，再加上剩下的 1 个字节，写成 2 个字符外加 <C>==</C>。
        </P>
        <P>
          Base64 是一种编码，不是加密。任何人都能解码，所以它无法隐藏密码、API 密钥或个人数据。它的用途是让字节能够通过为文本设计的通道传输：电子邮件附件（MIME）、data URL、JSON 字段、HTTP Basic 认证头和 PEM 证书。
        </P>
      </Section>

      <Section title="重音字母、其他文字和 emoji">
        <P>
          Base64 编码的是字节，所以文本必须先转换成字节。本工具使用 UTF-8，与 JavaScript 的 TextEncoder、Python、Node.js 以及 <C>base64</C>{" "}
          命令相同，因此输出与它们一致：
        </P>
        <Table
          caption="UTF-8 示例"
          head={["文本", "UTF-8 字节数", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          解码时会把字节按 UTF-8 读回，所以 <C>Y2Fmw6k=</C> 解码为 <C>café</C>，
          <C>8J+YgA==</C> 解码为 <C>😀</C>。在代码中进行同样的转换：
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="错误">
        <List>
          <Item>
            <strong>URL 安全的 Base64。</strong>base64url 变体（
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 第 5 节</Ext>
            ）用于 JWT 和许多 URL，它用 <C>-</C> 和 <C>_</C> 代替 <C>+</C> 和{" "}
            <C>/</C>。本工具只接受标准字母表，所以 <C>PDw_Pz8-Pg==</C> 会显示“无效的 Base64”，而 <C>PDw/Pz8+Pg==</C> 会解码为{" "}
            <C>{"<<???>>"}</C>。请先替换这两个字符；如果是令牌，请使用{" "}
            <ToolLink id="jwt-decoder" locale="zh-Hans">JWT 解码器</ToolLink>。
          </Item>
          <Item>
            <strong>无效字符或长度。</strong>字母表之外的字符（如 <C>$</C>），或者会留下单个多余字符的长度（如 <C>A</C>），都会显示同样的“无效的 Base64”提示。
          </Item>
          <Item>
            <strong>二进制数据。</strong>如果 Base64 中保存的字节不是 UTF-8 文本，例如 PNG 文件头（<C>iVBORw0KGgo=</C>）或 Latin-1 文本（<C>6Q==</C> 是单字节表示的 <C>é</C>），工具会提示这些字节不是有效的 UTF-8 文本，而不是显示乱码。图片请使用{" "}
            <ToolLink id="image-base64" locale="zh-Hans">图片转 Base64 工具</ToolLink>。
          </Item>
        </List>
      </Section>

      <Section title="默认保护隐私">
        <P>
          编码和解码都在你的浏览器中进行。工具不会通过网络发送任何内容，也不会存储任何内容。Base64 经常用来包装凭据，例如 Basic 认证头，所以值得知道：只要你信任当前使用的设备，在这里解码它们并不会造成泄露。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="zh-Hans">文本转十六进制</ToolLink>和{" "}
            <ToolLink id="binary-text" locale="zh-Hans">文本转二进制</ToolLink>用其他表示法展示同样的字节。
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="zh-Hans">URL 编码器</ToolLink>，用于对查询参数值进行百分号编码。
          </Item>
          <Item>
            <ToolLink id="jwt-decoder" locale="zh-Hans">JWT 解码器</ToolLink>，用于由 base64url 片段组成的令牌。
          </Item>
          <Item>
            <ToolLink id="hash-generator" locale="zh-Hans">哈希生成器</ToolLink>，适合需要指纹而不是可逆编码的场景。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何解码 Base64 字符串？",
      answer:
        "选择“解码”，粘贴 Base64，然后点击“解码”。例如，SGVsbG8sIFdvcmxkIQ== 会解码为 Hello, World!。空格、换行和缺失的填充都可以接受。",
    },
    {
      question: "Base64 是加密吗？",
      answer:
        "不是。Base64 是一种没有密钥的可逆编码。任何人都能解码，所以绝不能用它来保护机密信息。",
    },
    {
      question: "为什么 Base64 以 = 或 == 结尾？",
      answer:
        "Base64 把 3 个字节编码成 4 个字符。如果输入长度不是 3 的倍数，最后一组会用一个或两个 = 填充。",
    },
    {
      question: "支持重音字母和 emoji 吗？",
      answer:
        "支持。文本按 UTF-8 编码，所以 é 变成 w6k=，😀 变成 8J+YgA==，与 Node.js、Python 和 base64 命令的结果相同。解码时会把字节按 UTF-8 读回；如果它们不是有效的 UTF-8，工具会给出提示，而不是显示乱码。",
    },
    {
      question: "这个工具支持 URL 安全的 Base64 吗？",
      answer:
        "不支持。它接受使用 + 和 / 的标准字母表。解码 base64url 输入前，请把 - 替换为 +，把 _ 替换为 /。",
    },
  ],
};
