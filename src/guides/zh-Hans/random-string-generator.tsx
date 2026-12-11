import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "随机字符串生成器：令牌、十六进制和 API 密钥",
  features: [
    "字母数字、Hex、数字和自定义四种字符集",
    "自定义字符集可由小写字母、大写字母、数字和符号组合而成",
    "长度 1 到 512 个字符，默认 32",
    "批量生成，一次 1 到 100 个字符串",
    "字符通过 crypto.getRandomValues 均匀随机抽取，没有取模偏差",
  ],
  body: (
    <>
      <Section title="生成随机字符串">
        <P>
          选择 <strong>字符类型</strong>，设置 <strong>长度（1-512）</strong> 和{" "}
          <strong>字符串数量（1-100）</strong>，然后点击 <strong>生成字符串</strong>{" "}
          （要生成多个时，按钮同样是 <strong>生成字符串</strong>）。单个字符串会显示在一个带复制按钮的字段中；多个字符串每行一个，复制按钮会一次性复制全部。
        </P>
        <P>
          长度默认为 32。两个字段都只接受整数：长度为 0、输入框为空或数值大于 512 时，会在输入框下方显示{" "}
          <strong>长度必须是 1 到 512 之间的整数。</strong>，数量字段也会以同样的方式显示{" "}
          <strong>字符串数量必须是 1 到 100 之间的整数。</strong>。只要有字段无效，点击按钮就不会生成任何内容，并且会清除之前的输出。
        </P>
      </Section>

      <Section title="字符集">
        <Table
          caption="字符类型、包含的字符以及每个字符的熵"
          head={["字符类型", "字符", "字符池大小", "每字符比特数"]}
          rows={[
            ["字母数字（默认）", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["数字", <C key="c">0-9</C>, "10", "3.32"],
            ["自定义，四项全部勾选", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>自定义</strong> 会在 <strong>包含字符</strong> 下显示四个复选框：
          <strong>小写字母（a-z）</strong>、<strong>大写字母（A-Z）</strong> 和 <strong>数字（0-9）</strong>{" "}
          默认勾选，<strong>符号（!@#$%...）</strong> 默认不勾选。符号集是这 26 个字符：
          <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>。Hex 输出为小写，并且不带 <C>0x</C> 前缀。
        </P>
        <P>
          每个字符都通过{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          抽取，会让某些字符概率偏高的抽取结果会被丢弃并重新抽取，所以字符集中的每个字符出现的概率完全相同。这与{" "}
          <ToolLink id="password-generator" locale="zh-Hans">密码生成器</ToolLink> 使用的是同一个生成器。
        </P>
      </Section>

      <Section title="令牌应该多长？">
        <P>
          熵等于长度 × 每字符比特数。对于不能被猜中的令牌，128 位是常见的目标，而{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          要求会话 ID 至少有 64 位熵。
        </P>
        <Table
          caption="常见长度及其熵"
          head={["设置", "熵", "典型用途"]}
          rows={[
            ["数字，6 个字符", "约 19.9 位", "一次性验证码，必须配合限流"],
            ["Hex，32 个字符", "128 位（16 字节）", "请求 ID、CSRF 令牌"],
            ["字母数字，22 个字符", "约 131 位", "超过 128 位的最短字母数字字符串"],
            ["字母数字，32 个字符（默认）", "约 190.5 位", "API 密钥、会话令牌"],
            ["Hex，64 个字符", "256 位（32 字节）", "签名密钥、配置中的加密密钥"],
          ]}
        />
        <P>
          两个十六进制字符构成一个字节，所以当某个库要求一个十六进制形式的 32 字节密钥时，请生成 64 个十六进制字符。
        </P>
      </Section>

      <Section title="边界情况">
        <List>
          <Item>
            <strong>前导零。</strong>数字和 Hex 字符串可能以 <C>0</C> 开头。请把它们作为文本存储；把{" "}
            <C>000123</C> 存进整数列或电子表格会变成 <C>123</C>。
          </Item>
          <Item>
            <strong>配置文件中的符号。</strong>在 shell、<C>.env</C> 文件和 URL 中，<C>$</C>、<C>#</C> 和{" "}
            <C>&amp;</C> 可能会被解析为变量、注释或分隔符。使用字母数字或 Hex 可以避免这个问题。
          </Item>
          <Item>
            <strong>自定义字符集为空。</strong>所有复选框都取消勾选时就没有可抽取的字符，所以本工具会显示{" "}
            <strong>请至少选择一个字符集来生成字符串。</strong>，在你勾选某一项之前不会生成任何内容。
          </Item>
          <Item>
            <strong>并非天然唯一。</strong>随机字符串只是在实践中唯一，较短的字符串重复得比你预想的更早。对于 ID，请添加唯一约束，或者使用{" "}
            <ToolLink id="uuid-generator" locale="zh-Hans">UUID 生成器</ToolLink> 或{" "}
            <ToolLink id="nanoid-generator" locale="zh-Hans">NanoID 生成器</ToolLink>。
          </Item>
        </List>
      </Section>

      <Section title="在代码中实现">
        <P>
          当脚本或部署流水线需要密钥时，请在使用它的地方生成，而不是从网页上复制：
        </P>
        <Pre label="Shell（OpenSSL）">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>
          两者都会输出 64 个十六进制字符，相当于长度为 64 的 Hex 类型。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          字符串在你的浏览器中生成，不会被发送到服务器，也不会被存储。重新加载页面会丢弃它们，所以请先复制你需要的内容。如果你要为已有的值生成指纹，而不是创建新值，请使用{" "}
          <ToolLink id="hash-generator" locale="zh-Hans">Hash / 校验和</ToolLink> 工具。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何生成随机 API 密钥？",
      answer:
        "选择“字母数字”，保持长度为 32，然后点击“生成字符串”。这样大约有 190 位熵。如果系统需要十六进制形式的 32 字节密钥，请选择 Hex 并把长度设为 64。",
    },
    {
      question: "这些字符串在密码学上安全吗？",
      answer:
        "安全。每个字符都通过浏览器的密码学安全随机源 crypto.getRandomValues 抽取，并使用拒绝采样，因此字符集中的每个字符出现的概率都相同。",
    },
    {
      question: "如何包含符号？",
      answer:
        "选择“自定义”并勾选“符号（!@#$%...）”。符号集是 !@#$%^&*()_+-=[]{}|;:,.<>?，可以与小写字母、大写字母和数字组合使用。",
    },
    {
      question: "一次可以生成多少个字符串？",
      answer:
        "最多 100 个，每个最长 512 个字符。它们每行显示一个，一个复制按钮即可复制全部。",
    },
  ],
};
