import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Slug 生成器：把标题转换为 URL slug",
  features: [
    "输入时即时生成 URL 友好的 slug",
    "可选短横线或下划线作为分隔符",
    "可选转换为小写",
    "音译带重音的拉丁字母（é 转 e、ő 转 o、İ 转 I、ß 转 ss、ł 转 l）",
    "移除标点和符号，合并重复的分隔符",
    "一键复制 slug",
  ],
  body: (
    <>
      <Section title="生成 slug">
        <P>
          在<strong>文本输入</strong>中输入或粘贴标题。输入时 slug 会即时显示在<strong>生成的 Slug</strong> 中，并带有复制按钮；不需要点击任何按钮。<C>Hello World!</C> 会变成 <C>hello-world</C>。
        </P>
        <P>有三个选项会影响结果，只要修改其中任何一个，slug 就会立即更新：</P>
        <List>
          <Item>
            <strong>转换为小写</strong>（默认开启）。关闭后会保留原有的大写字母：<C>Hello-World</C>。
          </Item>
          <Item>
            <strong>音译特殊字符</strong>（默认开启）。在进行其他任何处理之前，先把带重音的拉丁字母替换为普通字母。
          </Item>
          <Item>
            <strong>分隔符</strong>：<strong>短横线（-）</strong> 或<strong>下划线（_）</strong>。使用下划线时，<C>Hello World!</C> 会变成 <C>hello_world</C>。
          </Item>
        </List>
        <P>
          <strong>重置</strong>会清空文本，但保留你的选项设置。
        </P>
      </Section>

      <Section title="slug 是如何生成的">
        <List ordered>
          <Item>
            如果开启了音译选项，会先音译带重音的字母：<C>é</C> 转 <C>e</C>、<C>ş</C> 转 <C>s</C>、<C>İ</C> 转 <C>I</C>、<C>ß</C> 转 <C>ss</C>、<C>æ</C> 转 <C>ae</C>、<C>ł</C> 转 <C>l</C>。大写字母保持大写。
          </Item>
          <Item>如果开启了小写选项，文本会被转换为小写。</Item>
          <Item>
            所有不是 ASCII 字母、数字、下划线、连字符或空格的字符都会被删除。撇号会直接消失而不留空隙，所以 <C>Don&apos;t</C> 会变成 <C>dont</C>。
          </Item>
          <Item>
            每一串连续的空格、连字符和下划线都会变成一个分隔符，开头和结尾的分隔符会被移除。
          </Item>
        </List>
        <Table
          caption="默认选项下的 slug 示例"
          head={["输入", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="重音、其他文字和符号">
        <P>
          音译首先进行 Unicode 规范分解（<Ext href="https://unicode.org/reports/tr15/">NFD</Ext>），把 <C>é</C>、<C>ő</C> 或 <C>İ</C> 这样的字母拆分为基本字母和重音符号，然后丢弃这些符号。这覆盖了 Unicode 能够分解的所有带重音的拉丁字母，无论是哪种语言：<C>Szőlő és bor</C> 会变成 <C>szolo-es-bor</C>。无法分解的字母则来自一张小型对照表：<C>æ</C>、<C>œ</C>、<C>ß</C>、<C>ð</C>、<C>đ</C>、<C>þ</C>、<C>ø</C>、<C>ł</C>、<C>ı</C> 以及少数更罕见的字母，所以 <C>Đorđe Łódź</C> 会变成 <C>dorde-lodz</C>。每个字母只对应一种普通形式，所以德语变音字母会去掉两点，而不是加上一个 <C>e</C>：<C>Ärger über Straße</C> 会变成 <C>arger-uber-strasse</C>，而不是 <C>aerger-ueber-strasse</C>。
        </P>
        <P>有几个结果容易被忽略：</P>
        <List>
          <Item>
            <strong>音译后大写字母会保留。</strong>关闭<strong>转换为小写</strong>时，<C>İstanbul&apos;da Şehir Gezisi</C> 会变成 <C>Istanbulda-Sehir-Gezisi</C>，<C>Ærø Øl Straße</C> 会变成 <C>Aero-Ol-Strasse</C>。
          </Item>
          <Item>
            <strong>非拉丁文字会完全消失。</strong>西里尔文、希腊文、阿拉伯文、中文等文字不会被音译，所以 <C>Привет мир</C> 什么也不会留下，也不会显示任何 slug。对于这类页面，请写一个拉丁字母的标题，或者保留原文字，让浏览器对其进行百分号编码。
          </Item>
          <Item>
            <strong>符号不承载含义。</strong><C>C++</C> 和 <C>C#</C> 都会变成 <C>c</C>，<C>&amp;</C> 会被移除，而不是拼写出来。如果这种区别很重要，请在标题中写上 <C>and</C>、<C>plus</C> 或 <C>sharp</C>。
          </Item>
          <Item>
            <strong>关闭音译会删除带重音的字母。</strong>这时 <C>Crème Brûlée &amp; Café</C> 会得到 <C>crme-brle-caf</C>，所以除非你的输入是纯 ASCII，否则请保持该选项开启。
          </Item>
        </List>
      </Section>

      <Section title="用短横线还是下划线？">
        <P>
          URL 请使用短横线。Google 的 <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">URL 结构指南</Ext>建议用连字符而不是下划线来分隔单词，大多数博客、CMS 和框架生成的也都是短横线 slug。下划线适用于非 URL 的标识符，例如文件名、数据库键或环境变量风格的名称。
        </P>
        <P>
          两种分隔符都属于 <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext> 的非保留字符，此外还有 ASCII 字母、数字、句点和波浪号。由于本工具生成的 slug 只包含这些字符，它永远不需要百分号编码，在地址栏、日志和链接中看起来都一样。
        </P>
        <P>
          工具不会缩短 slug，也不会删除 <C>a</C> 或 <C>the</C> 这样的单词，所以长标题会得到长 slug。如果你想要简短的 URL，请缩短标题，或者手动编辑 slug。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          slug 在你输入时由浏览器计算。不会向服务器发送或存储任何内容。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="case-converter" locale="zh-Hans">在 camelCase、snake_case 和 kebab-case 之间转换</ToolLink>，用于代码标识符。
          </Item>
          <Item>
            当你需要保留 slug 会丢弃的字符时，可以<ToolLink id="url-encoder" locale="zh-Hans">对文本进行 URL 编码</ToolLink>。
          </Item>
          <Item>
            <ToolLink id="punycode" locale="zh-Hans">把国际化域名转换</ToolLink>为 <C>xn--</C> 形式。
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="zh-Hans">清理源文本中的空白</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "什么是 URL slug？",
      answer:
        "slug 是 URL 中用来命名页面、便于阅读的部分，例如 example.com/blog/hello-world 中的 hello-world。它通常只包含小写字母、数字和连字符。",
    },
    {
      question: "slug 应该用连字符还是下划线？",
      answer:
        "连字符。Google 建议在 URL 中用连字符而不是下划线来分隔单词。本工具默认使用短横线，并为非 URL 的标识符提供下划线选项。",
    },
    {
      question: "带重音的字符如何处理？",
      answer:
        "开启「音译特殊字符」时，重音会通过 Unicode 分解被移除，所以 é 变成 e、ő 变成 o、İ 变成 I；无法分解的字母来自一张小型对照表，例如 ß 变成 ss、ł 变成 l。非拉丁文字会被移除。",
    },
    {
      question: "为什么我的 slug 是空的？",
      answer:
        "所有不是 ASCII 字母、数字、空格、连字符或下划线的字符都会被移除。只用西里尔文、中文或其他非拉丁文字书写的标题，或者只有符号的标题，什么也不会留下。",
    },
  ],
};
