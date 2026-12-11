import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "密码生成器：在线生成高强度随机密码",
  features: [
    "长度为 4 到 128 个字符，默认 16 个",
    "小写字母、大写字母、数字和符号，每种都可单独开关",
    "通过 crypto.getRandomValues 均匀随机选取字符，没有取模偏差",
    "一键复制密码",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="生成高强度密码">
        <P>
          设置 <strong>密码长度（4-128）</strong>，选择 <strong>字符类型</strong>，然后点击{" "}
          <strong>生成密码</strong>。结果会显示在 <strong>生成的密码</strong>{" "}
          下方，并带有复制按钮。每次点击都会生成一个新密码。
        </P>
        <P>
          长度默认为 16。小于 4 的值（包括 0）会被提高到 4，大于 128 的值会被降到 128，输入框为空时则回退为
          16。如果四种字符类型全部取消勾选，就没有可供选取的字符，因此不会显示密码。
        </P>
        <Table
          caption="字符类型及其数量"
          head={["选项", "字符", "数量"]}
          rows={[
            ["小写字母（a-z）", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["大写字母（A-Z）", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["数字（0-9）", <C key="c">0123456789</C>, "10"],
            ["符号", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["全部四种（默认）", "", "88"],
          ]}
        />
      </Section>

      <Section title="字符是如何选取的">
        <P>
          选中的类型会合并成一个字符池，每个位置都通过{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          （浏览器提供的密码学安全随机源）从中独立抽取。对随机 32 位数直接做{" "}
          <C>value % 88</C>{" "}
          会让某些字符的概率略微偏高，所以落在顶部不完整区间内的抽取结果会被丢弃并重新抽取（拒绝采样）。字符池中的每个字符被选中的概率完全相同。
        </P>
        <P>
          由于每个位置都是独立的，工具不会强制每种类型至少出现一个字符。从全部 88
          个字符中取 16 个时，大约每 7 个密码中就有 1 个（14.5%）不含数字。如果某个网站要求必须有数字或符号，而结果中没有，就再生成一个。
        </P>
      </Section>

      <Section title="密码应该多长？">
        <P>
          随机密码的强度就是它以比特计的熵：长度 × log₂(字符池大小)。从 88
          个字符的字符池中每取一个字符大约增加 6.46 比特，而单独一位数字只有
          3.32 比特；每多 1 比特，暴力破解所需的猜测次数就翻一倍。
        </P>
        <Table
          caption="按长度和字符池划分的熵（比特）"
          head={["长度", "小写字母（26）", "小写字母 + 数字（36）", "字母 + 数字（62）", "全部四种（88）"]}
          rows={entropyRows}
        />
        <P>
          长度比多样性更重要：16 个小写字母（75 比特）胜过从全部四种类型中取 8 个字符（52
          比特）。默认从全部四种类型中取 16 个字符，约有 103
          比特。如果某个网站不接受符号，多加两个字符就能弥补：18 个字母和数字约有 107
          比特。这些数字只适用于随机生成的密码；你自己想出来的密码，熵远低于其长度所暗示的水平。
        </P>
        <P>
          NIST 的{" "}
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext>{" "}
          也指向同样的方向。它要求服务在密码是唯一认证因素时至少要求 15
          个字符（有第二因素时为 8 个），至少接受 64 个字符，取消“必须包含一个大写字母和一个符号”之类的组成规则，不再强制定期修改密码，并允许使用密码管理器和粘贴。
        </P>
      </Section>

      <Section title="容易出问题的符号">
        <P>
          符号集中不含引号、反斜杠、反引号、斜杠或空格，避免了最棘手的转义问题。但当密码被用在登录表单之外时，其中有几个字符仍需留意：
        </P>
        <List>
          <Item>
            <C>$</C> 在双引号包裹的 shell 字符串中会被展开，所以在命令行中请用单引号包裹该值。
          </Item>
          <Item>
            值没有加引号时，<C>#</C> 在 shell 脚本和许多 <C>.env</C> 解析器中会开始一段注释。
          </Item>
          <Item>
            <C>@</C>、<C>:</C>、<C>?</C>、<C>#</C> 和 <C>&amp;</C> 在 URL
            中有特殊含义，所以放在 <C>postgres://user:pass@host</C>{" "}
            这类连接字符串中的密码必须进行百分号编码。
            <ToolLink id="url-encoder" locale="zh-Hans">URL 编码器/解码器</ToolLink> 可以完成这一步。
          </Item>
        </List>
        <P>
          对于只存放在配置文件里的机器密钥，通常更简单的做法是取消勾选符号并增加长度，或者使用{" "}
          <ToolLink id="random-string-generator" locale="zh-Hans">随机字符串生成器</ToolLink>{" "}
          的 Hex 或字母数字字符集。
        </P>
      </Section>

      <Section title="在线密码生成器安全吗？">
        <P>
          这取决于随机性从哪里来，以及结果去了哪里。这里的随机性来自{" "}
          <C>crypto.getRandomValues</C>，而不是并非为密钥设计的{" "}
          <C>Math.random</C>。密码在你的浏览器中生成；工具不会把它发送到服务器，也不会存储它，所以如果你没有复制就关闭了页面，它就没了。请把它直接粘贴到密码管理器中，而不是笔记、聊天记录或截图里。
        </P>
        <List>
          <Item>每个账户都使用不同的密码，这样一处泄露只影响一处。</Item>
          <Item>服务提供双因素认证时，请开启它。</Item>
          <Item>在有理由时修改密码，例如有报道称发生了数据泄露，而不是按固定周期修改。</Item>
        </List>
        <P>
          密码不是钱包备份。要为加密钱包创建恢复短语，请使用{" "}
          <ToolLink id="mnemonic-generator" locale="zh-Hans">助记词生成器/验证器</ToolLink>
          ；如果要为文本生成指纹而不是保护账户，请使用{" "}
          <ToolLink id="hash-generator" locale="zh-Hans">Hash / 校验和</ToolLink> 工具。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "我的密码应该多长？",
      answer:
        "当密码是保护账户的唯一手段时，至少 15 个字符，这是 NIST SP 800-63B-4 要求服务设定的最低长度。这里的默认设置是从全部四种类型中取 16 个字符，约有 103 比特熵。使用密码管理器时，20 个或更多字符也不会增加任何负担。",
    },
    {
      question: "每个生成的密码都包含数字和符号吗？",
      answer:
        "不一定。每个字符都是从你选择的字符池中独立抽取的，所以 16 个字符的密码中大约每 7 个就有 1 个不含数字。如果网站要求必须有数字，请重新生成。",
    },
    {
      question: "这个密码生成器安全吗？",
      answer:
        "随机性来自浏览器的密码学随机数生成器 crypto.getRandomValues，并使用拒绝采样，让每个字符出现的概率相同。密码在你的浏览器中生成，不会发送到任何地方，也不会被存储。",
    },
    {
      question: "应该包含符号吗？",
      answer:
        "符号会提高每个字符的熵，但增加长度的效果更大。如果某个网站或配置文件处理不了符号，就取消勾选符号并多加两个字符：18 个字母和数字约有 107 比特，比含符号的 16 个字符还多。",
    },
    {
      question: "我生成的密码会被保存吗？",
      answer:
        "不会。工具只在页面上保留密码，不会发送或存储它。刷新或关闭页面后密码就会丢失，所以请先把它复制到密码管理器中。",
    },
  ],
};
