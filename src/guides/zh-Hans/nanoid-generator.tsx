import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Nano ID 生成器：简短、URL 安全的唯一 ID",
  features: [
    "使用 64 个字符的 URL 安全字母表生成 Nano ID",
    "长度为 1 到 128 个字符，默认 21",
    "批量生成，每次 1 到 100 个 ID",
    "实时显示所选长度下的碰撞概率估算",
    "通过 crypto.getRandomValues 获得密码学安全的随机性",
    "每行一个 ID，一键全部复制",
  ],
  body: (
    <>
      <Section title="生成 Nano ID">
        <P>
          设置<strong>长度（1-128）</strong>和 <strong>ID 数量（1-100）</strong>，然后点击<strong>生成 Nanoid</strong>（无论生成一个还是多个 ID，都是这个按钮）。单个 ID 会显示在一个字段中；多个 ID 每行显示一个，复制按钮会复制整个列表。
        </P>
        <P>
          两个字段都只接受整数。长度为 0、字段为空、输入小数或大于 128 的值时，字段下方会显示<strong>长度必须是 1 到 128 之间的整数。</strong>；数量字段也会以同样的方式显示 <strong>ID 数量必须是 1 到 100 之间的整数。</strong>。只要有字段无效，点击按钮就不会生成任何内容，并会清空之前的输出。
        </P>
      </Section>

      <Section title="字母表和随机性">
        <P>
          每个字符都来自 <Ext href="https://github.com/ai/nanoid">nanoid</Ext> 库默认使用的同一个 64 字符字母表：<C>A-Z</C>、<C>a-z</C>、<C>0-9</C>、<C>_</C> 和 <C>-</C>。这正是 <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext> 中的 base64url 字符集，而且全部属于 <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext> 的非保留字符集，所以 ID 可以直接放进 URL 路径或查询字符串，无需百分号编码。
        </P>
        <P>
          工具使用自己的小型实现，而不是加载这个包。它用 <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">crypto.getRandomValues</Ext> 填充一个字节数组，并保留每个字节的低 6 位。由于 256 恰好是 64 的整数倍，每个字符出现的概率完全相同，不存在取模偏差。每个字符正好携带 6 位，所以 21 个字符的 ID 有 126 个随机位。
        </P>
      </Section>

      <Section title="ID 应该多长？">
        <P>
          关键在于，在两个 ID 发生冲突之前你会生成多少个 ID。工具会在<strong>长度</strong>字段下方，根据字母表大小和你输入的长度给出答案。对于默认的 21 个字符，显示如下：
        </P>
        <Pre label="长度为 21 时的碰撞估算">{`
生成约 1.3 × 10¹⁸ 个 ID 时，发生碰撞的概率为 1%。以每秒 100 万个 ID 的速度，需要 4.14万年。
`}</Pre>
        <P>
          它使用与 <Ext href="https://zelark.github.io/nano-id-cc/">Nano ID 碰撞计算器</Ext>相同的生日界公式：至少发生一次碰撞的概率达到 1% 所需的 ID 数量，等于 2 × 2<sup>bits</sup> × ln(1 / 0.99) 的平方根。估算值会随着你修改长度而更新：
        </P>
        <Table
          caption="Nano ID 长度、随机位数以及工具给出的碰撞估算"
          head={["长度", "随机位数", "碰撞概率达到 1% 所需的 ID 数", "以每秒 100 万个 ID 计所需时间"]}
          rows={[
            ["8", "48", "238万", "2秒钟"],
            ["10", "60", "1.52亿", "3分钟"],
            ["12", "72", "97.4亿", "3小时"],
            ["16", "96", "39.9万亿", "1.26年"],
            ["21（默认）", "126", "1.3 × 10¹⁸", "4.14万年"],
            ["32", "192", "1.1 × 10²⁸", "356万亿年"],
          ]}
        />
        <P>
          短 ID 很快就会冲突：8 个字符看起来很随机，但生成几百万个 ID 后碰撞概率就会达到 1%，所以用作数据库键的短 ID 需要唯一约束，并在冲突时重试。上面链接的计算器还支持其他字母表和生成速率。
        </P>
      </Section>

      <Section title="需要注意的事项">
        <List>
          <Item>
            <strong>ID 可能以 <C>-</C> 或 <C>_</C> 开头。</strong>像 <C>-abc…</C> 这样的 ID 传给命令行工具时可能被当作选项，所以请给它加上引号，或者放在 <C>--</C> 之后。
          </Item>
          <Item>
            <strong>区分大小写。</strong><C>aBc</C> 和 <C>abc</C> 是不同的 ID。不区分大小写的列排序规则或文件系统会把它们视为相同，从而悄悄减少可能取值的数量。
          </Item>
          <Item>
            <strong>双击选词。</strong>许多编辑器和终端在双击选择时会在 <C>-</C> 处停下，所以你可能只复制到半个 ID。请使用复制按钮。
          </Item>
          <Item>
            <strong>不可排序。</strong>Nano ID 是随机的，所以它不包含任何创建顺序的信息，插入时会分散在 B 树索引的各处，和 UUID v4 一样。
          </Item>
        </List>
      </Section>

      <Section title="Nano ID 与 UUID 对比">
        <P>
          UUID v4 带连字符共 36 个字符，携带 122 个随机位。默认的 Nano ID 为 21 个字符，携带 126 个随机位，因为每个字符包含 6 位，而一个十六进制数字只有 4 位。当数据库列、API 或库要求 UUID 格式时，请选择 UUID；当值会出现在 URL、文件名或任何需要人阅读的地方时，请选择 Nano ID。<ToolLink id="uuid-generator" locale="zh-Hans">UUID 生成器</ToolLink>可以生成 v4 UUID，<ToolLink id="random-string-generator" locale="zh-Hans">随机字符串生成器</ToolLink>则支持十六进制或纯数字等其他字母表。
        </P>
        <Pre label="JavaScript（nanoid 包）">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="默认保护隐私">
        <P>
          ID 在你的浏览器中生成。工具不会把它们发送到任何地方，也不会存储它们，刷新页面后它们就会消失，所以请先复制你需要的内容。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "什么是 Nano ID？",
      answer:
        "一种由 URL 安全字符组成的简短随机 ID，字符包括 A-Z、a-z、0-9、下划线和连字符。默认长度为 21 个字符，包含 126 个随机位。",
    },
    {
      question: "Nano ID 比 UUID 短吗？",
      answer:
        "是的。默认的 Nano ID 为 21 个字符，而带连字符的 UUID 为 36 个字符，并且 Nano ID 的随机性略高：126 位，而 UUID v4 为 122 位。",
    },
    {
      question: "Nano ID 发生碰撞的可能性有多大？",
      answer:
        "在默认的 21 个字符下，需要约 1.3 × 10¹⁸ 个 ID 才会有 1% 的概率发生一次碰撞，以每秒 100 万个 ID 的速度需要 4.14 万年。更短的 ID 会早得多发生碰撞：8 个字符时，大约生成 238 万个 ID 就会达到同样 1% 的概率。工具会在「长度」字段下方针对你输入的任意长度显示这一估算。",
    },
    {
      question: "可以在 URL 中使用 Nano ID 吗？",
      answer:
        "可以。每个字符都属于 RFC 3986 的非保留字符集，所以 ID 放在路径或查询字符串中都无需百分号编码。",
    },
    {
      question: "可以一次生成很多个 Nano ID 吗？",
      answer:
        "可以。把「ID 数量」设为 1 到 100 之间的任意值，然后点击「生成 Nanoid」。ID 每行显示一个，一个复制按钮就能全部复制。",
    },
  ],
};
