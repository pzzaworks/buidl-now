import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "国际化域名 Punycode 转换器",
  features: [
    "把 Unicode 域名转换为 Punycode（xn--）形式",
    "把 xn-- 标签解码回 Unicode",
    "逐个标签转换；ASCII 标签保持不变",
    "可粘贴完整的 URL 或电子邮件地址：只转换主机名部分",
    "对无效的 xn-- 标签和不允许的字符给出清晰的错误提示",
    "采用 RFC 3492 中的 Punycode 算法，支持 emoji 和其他非 BMP 字符",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="转换域名">
        <P>
          选择 <strong>编码（Unicode 转 Punycode）</strong> 或{" "}
          <strong>解码（Punycode 转 Unicode）</strong>，输入域名，然后点击{" "}
          <strong>编码为 Punycode</strong> 或 <strong>解码为 Unicode</strong>。结果显示在下方，并带有复制按钮。
          <strong>重置</strong> 会清空输入和结果。
        </P>
        <Table
          caption="Unicode 域名及其 Punycode 形式"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          域名会在点号处拆分，每个标签单独转换。已经是纯 ASCII 的标签，例如 <C>de</C> 或{" "}
          <C>example</C>，保持不变。解码时会转换每个以 <C>xn--</C> 开头的标签，其余部分保持原样。
        </P>
      </Section>

      <Section title="Punycode 的工作原理">
        <P>
          DNS 只能承载字母、数字和连字符。国际化域名（IDN）通过把每个非 ASCII 标签存储为 ASCII 形式来绕过这一限制，该形式由{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> 定义，并被{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext> 采用：
        </P>
        <List ordered>
          <Item>
            先复制标签中的所有 ASCII 字符，后面跟一个连字符：<C>münchen</C> 以{" "}
            <C>mnchen-</C> 开头。
          </Item>
          <Item>
            非 ASCII 字符及其位置被编码成一个用 <C>a-z</C> 和 <C>0-9</C>{" "}
            书写的紧凑数字：这里的 <C>3ya</C> 表示“在位置 1 插入 ü”。
          </Item>
          <Item>
            前缀 <C>xn--</C> 表示该标签已被编码，最终得到 <C>xn--mnchen-3ya</C>。
          </Item>
        </List>
        <P>
          完全用其他文字书写的标签没有 ASCII 部分，也就没有分隔用的连字符，例如 <C>例え</C>{" "}
          对应 <C>xn--r8jz45g</C>。工具同样能处理基本多文种平面之外的字符：<C>😀.example</C>{" "}
          编码为 <C>xn--e28h.example</C>，不过大多数注册局不接受 emoji 域名。
        </P>
      </Section>

      <Section title="URL、电子邮件地址和列表">
        <P>
          你可以粘贴完整的 URL 或电子邮件地址。只有主机名会被转换；协议、用户名、端口、路径、查询参数和片段都按输入原样保留：
        </P>
        <Table
          caption="URL 和地址中的主机名"
          head={["输入", "结果"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          路径不会进行百分号编码，所以主机名之后的非 ASCII 文本保持原样；这部分请使用{" "}
          <ToolLink id="url-encoder" locale="zh-Hans">URL 编码器/解码器</ToolLink>。每行输入一个域名或 URL，即可一次转换多个。解码的方式相同，所以{" "}
          <C>https://xn--mnchen-3ya.de/path</C> 会解码为 <C>https://münchen.de/path</C>。
        </P>
      </Section>

      <Section title="无效标签">
        <P>
          解码时会检查每个 <C>xn--</C> 标签，出错时显示指明该标签的错误信息，而不是原样返回。以下情况的标签会被拒绝：
        </P>
        <List>
          <Item>
            包含不属于 Punycode 数字的字符，例如 <C>xn--zz!.com</C>：
            <C>标签 xn--zz!：无效的 Punycode：无效的数字</C>；
          </Item>
          <Item>
            被截断，例如 <C>xn--mnchen-3y.de</C>：<C>输入意外结束</C>；
          </Item>
          <Item>
            解码后得到任何域名都不能包含的字符，例如控制字符：<C>xn--a</C> 是 U+0080
            的有效 Punycode，所以工具会报告 <C>域名中不允许使用 U+0080</C>；
          </Item>
          <Item>
            解码后是纯 ASCII，例如 <C>xn--abc-.com</C>，这种标签必须去掉前缀书写；
          </Item>
          <Item>它不是解码所得文本的标准编码。</Item>
        </List>
        <P>
          编码时也会进行同样的字符检查，所以 <C>mün chen.de</C> 会报告 U+0020（即空格）不被允许。
        </P>
      </Section>

      <Section title="转换器不做的事">
        <P>
          工具执行的是带有上述检查的 Punycode 算法，而不是浏览器或域名注册商执行的完整 IDNA 处理：
        </P>
        <List>
          <Item>
            <strong>只有被编码的标签会转换大小写。</strong>含非 ASCII 字符的标签在编码前会转成小写，但 ASCII 标签保留原有大小写：
            <C>MÜNCHEN.DE</C> 得到 <C>xn--mnchen-3ya.DE</C>。DNS 不区分大小写，所以它仍然可用，但通常写成小写。
          </Item>
          <Item>
            <strong>不做规范化，也不检查注册规则。</strong>输入不会被规范化为 NFC，不会按{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext>{" "}
            的要求进行映射，也不检查混合文字或 63 个字符的标签长度限制。因此本工具的结果可能是任何注册局都不会发放的名称。
          </Item>
        </List>
      </Section>

      <Section title="识别仿冒域名">
        <P>
          其他文字中的某些字母看起来与拉丁字母一模一样。西里尔字母 <C>а</C>{" "}
          (U+0430) 看起来像拉丁字母 <C>a</C>，所以用它写成的 <C>аpple.com</C>{" "}
          是另一个域名：本工具会把它编码为 <C>xn--pple-43d.com</C>。攻击者会注册这类名称来进行网络钓鱼，这种手法被称为 IDN 同形异义字攻击。
        </P>
        <P>
          解码可疑链接中的 Punycode 就能看出它在模仿什么：<C>xn--80ak6aa92e.com</C>{" "}
          解码后是 <C>аррӏе.com</C>，完全由西里尔字母写成。正是出于这个原因，浏览器对许多混合文字的名称会退回显示 <C>xn--</C>{" "}
          形式。如果在你预期看到熟悉品牌的地方出现了 <C>xn--</C> 名称，请先在这里解码，再决定是否信任它。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          转换使用内置的 Punycode 实现，在你的浏览器中运行。工具不进行 DNS 查询，不发起任何网络请求，也不保存任何内容。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="zh-Hans">URL 编码器/解码器</ToolLink>：处理 URL 的路径和查询参数，它们使用百分号编码而不是 Punycode。
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="zh-Hans">Unicode 转义编码器</ToolLink>：查看可疑名称中每个字符的码位。
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="zh-Hans">ENS 名称解析器</ToolLink>：处理 Ethereum Name Service 名称，它们遵循自己的规范化规则，而不是 IDNA。
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="zh-Hans">Slug 生成器</ToolLink>：生成纯 ASCII 的 URL 路径。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "什么是 Punycode？",
      answer:
        "Punycode 由 RFC 3492 定义，是一种只用 DNS 允许的 ASCII 字母、数字和连字符来书写 Unicode 文本的方法。国际化域名把每个非 ASCII 标签以这种形式存储，并加上 xn-- 前缀。",
    },
    {
      question: "域名中的 xn-- 是什么意思？",
      answer:
        "它表示该标签是用 Punycode 编码的。解码后就能看到原始的 Unicode 名称，例如 xn--mnchen-3ya.de 就是 münchen.de。",
    },
    {
      question: "如何把 IDN 转换成 Punycode？",
      answer:
        "选择“编码（Unicode 转 Punycode）”，输入域名或完整的 URL，然后点击“编码为 Punycode”。主机名中的每个非 ASCII 标签都会变成 xn-- 标签，而 ASCII 标签和 URL 的其余部分保持不变。",
    },
    {
      question: "Punycode 能揭穿钓鱼域名吗？",
      answer:
        "能。仿冒域名经常使用其他文字中与拉丁字母相似的字母。解码 xn-- 形式就能看到真实的字符，例如 xn--80ak6aa92e.com 解码后是一个由西里尔字母写成、看起来像 apple.com 的名称。",
    },
  ],
};
