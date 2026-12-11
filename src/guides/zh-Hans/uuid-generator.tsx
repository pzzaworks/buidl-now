import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "UUID 生成器：在线生成随机 v4 UUID",
  features: [
    "生成随机的第 4 版 UUID",
    "批量生成，一次 1 到 100 个 UUID",
    "通过 crypto.randomUUID() 获得密码学安全的随机性",
    "每行一个 UUID，一键复制全部",
  ],
  body: (
    <>
      <Section title="生成 UUID">
        <P>
          输入需要的 UUID 数量（1 到 100），然后点击 <strong>生成 UUID</strong>。生成一个时显示在单个字段中；生成多个时每行一个，可以直接粘贴到代码、测试数据、种子文件或数据库行中。复制按钮会复制整个列表。超过 100 的数字会被限制为 100，0 或空字段会生成一个 UUID。
        </P>
        <P>
          每个值都是由浏览器的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>{" "}
          生成的随机第 4 版 UUID，它取自密码学安全的随机数生成器。UUID 在你的浏览器中创建，本工具不会发送或存储它们。
        </P>
      </Section>

      <Section title="v4 UUID 长什么样">
        <P>
          UUID 是 128 位，写成分为五组（8-4-4-4-12）的 32 个十六进制数字，加上连字符共 36 个字符。在第 4 版 UUID 中，只有两个位置是固定的：
        </P>
        <Pre label="结构">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="v4 UUID 的组成部分"
          head={["部分", "示例中的值", "含义"]}
          rows={[
            ["第 3 组的第一位", <C key="v">4</C>, "版本 4：随机"],
            [
              "第 4 组的第一位",
              <C key="y">a</C>,
              "变体位为 10，所以这一位总是 8、9、a 或 b",
            ],
            ["其余 30 位以及 y 的低 2 位", "随机十六进制", "122 个随机位"],
          ]}
        />
        <P>
          128 位减去 4 个版本位和 2 个变体位，剩下 122 个随机位。这两个字段都定义在{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext>{" "}
          中，它在 2024 年取代了 RFC 4122。
        </P>
      </Section>

      <Section title="两个 UUID 会重复吗？">
        <P>
          理论上会，实际上不会。可能的取值有 2<sup>122</sup> 个（约 5.32 × 10<sup>36</sup>），根据生日界限，大约需要生成这个数量的平方根那么多个 UUID，出现重复才变得有可能：
        </P>
        <Pre label="生日界限">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          也就是说，大约需要 271 京（2.71 × 10<sup>18</sup>）个 v4 UUID，才有 50% 的概率出现一次碰撞，相当于每秒生成十亿个 UUID 持续约 86 年。即使生成 103 万亿个 UUID，出现任何碰撞的概率也只有大约十亿分之一。
        </P>
        <P>
          这些数字的前提是使用良好的随机源。<C>Math.random()</C>{" "}
          这样的弱生成器可能会早得多就出现重复，这就是本工具使用 <C>crypto.randomUUID()</C>{" "}
          的原因。
        </P>
      </Section>

      <Section title="用作数据库键：UUID v4、v7 与 v1 对比">
        <Table
          caption="UUID 版本对比"
          head={["版本", "构成", "是否按时间排序", "注意事项"]}
          rows={[
            ["v4", "122 个随机位", "否", "随机插入会分散在整个 B-tree 索引中"],
            [
              "v7",
              "48 位毫秒级 Unix 时间，后面是随机位",
              "是",
              "会暴露 ID 的创建时间",
            ],
            [
              "v1",
              "60 位时间戳、时钟序列和节点 ID",
              "按文本排序时不是",
              "节点 ID 通常是 MAC 地址",
            ],
          ]}
        />
        <P>
          对于不能泄露任何信息的 ID，v4 是安全的默认选择。不过，在 B-tree 索引（PostgreSQL、MySQL InnoDB）中用作主键时，每个新的随机值都会落在随机的页上，在大表上会造成页分裂和缓存未命中。第 7 版以时间戳开头，所以新的 ID 会彼此相邻地落在索引末尾，同时在多台机器之间保持唯一。RFC 9562 建议新系统使用 v7 而不是 v1 和 v6。PostgreSQL 18 提供了{" "}
          <C>uuidv7()</C> 函数，Python 3.14 新增了 <C>uuid.uuid7()</C>。本工具只生成 v4。
        </P>
      </Section>

      <Section title="UUID、GUID 与 Nano ID">
        <P>
          GUID（全局唯一标识符）是 Microsoft 对同一种 128 位值的称呼，RFC 9562 也指出 UUID 又称为 GUID。Microsoft 的工具经常以大写或用花括号括起来的形式打印 GUID，Windows 的{" "}
          <C>GUID</C>{" "}
          结构体以小端字节序存储前三组，但文本形式标识的是同一个值。
        </P>
        <P>
          当 36 个字符对于 URL 或短代码来说太长时，请使用{" "}
          <ToolLink id="nanoid-generator" locale="zh-Hans">更短的 URL 安全 ID</ToolLink>
          ：默认的 Nano ID 由 64 个符号的字母表中的 21 个字符组成，即 126 个随机位。如果要为内容生成指纹而不是为它命名，请使用{" "}
          <ToolLink id="hash-generator" locale="zh-Hans">Hash / 校验和</ToolLink> 工具。
        </P>
      </Section>

      <Section title="在代码中生成 UUID">
        <Pre label="JavaScript / TypeScript（浏览器、Node.js 19+）">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          在浏览器中，<C>crypto.randomUUID()</C>{" "}
          需要安全上下文（HTTPS 或 localhost）。较旧的 Node.js 版本从 <C>node:crypto</C>{" "}
          导出它。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线生成 UUID？",
      answer:
        "数量保持为 1，点击“生成 UUID”，然后复制该值。这个 UUID 是在你的浏览器中创建的随机第 4 版值。",
    },
    {
      question: "UUID v4 的值是唯一的吗？",
      answer:
        "不能保证，但发生碰撞的可能性极低。v4 UUID 有 122 个随机位，只要随机源是密码学安全的，大约需要 271 京（2.71 × 10^18）个才有 50% 的概率出现一次重复。",
    },
    {
      question: "UUID v4 和 v7 有什么区别？",
      answer:
        "v4 除版本位和变体位外完全随机。v7 以 48 位毫秒级 Unix 时间戳开头，所以 v7 ID 按创建时间排序，作为数据库键时索引效果更好，但会暴露它们的创建时间。",
    },
    {
      question: "UUID 和 GUID 是一回事吗？",
      answer:
        "是的。GUID 是 Microsoft 对同一种 128 位标识符的称呼。Microsoft 的工具可能以大写或花括号的形式显示它，但值是相同的。",
    },
    {
      question: "可以批量生成 UUID 吗？",
      answer:
        "可以。把数量设为 1 到 100 之间的任意数字，然后点击“生成 UUID”。它们每行显示一个，复制按钮会复制整个列表。",
    },
    {
      question: "v4 UUID 可以安全地用作秘密令牌吗？",
      answer:
        "不能作为唯一的保护手段。crypto.randomUUID() 生成的值很难猜到，但 RFC 9562 警告不要假设 UUID 难以猜测，也不要把它们用作安全凭证。对于会话令牌或 API 密钥，请使用专门的随机令牌生成器，并把令牌当作机密对待。",
    },
  ],
};
