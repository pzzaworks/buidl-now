import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "在线哈希生成器：MD5、SHA-1、SHA-256 和 SHA-512",
  features: [
    "同时计算同一段文本的 MD5、SHA-1、SHA-256 和 SHA-512",
    "摘要边输入边更新",
    "哈希之前先将文本按 UTF-8 编码",
    "小写十六进制输出，每种算法各带一个复制按钮",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="用四种算法同时哈希文本">
        <P>
          在 <strong>输入文本</strong> 中输入或粘贴内容，<strong>哈希值</strong>{" "}
          下的四个字段会边输入边填充：MD5、SHA-1、SHA-256 和 SHA-512，均为小写十六进制，各带一个复制按钮。<strong>生成</strong> 会为当前文本重新计算摘要，<strong>重置</strong> 会清空所有内容。输入为空时不显示任何摘要。
        </P>
        <P>
          文本在哈希之前会按 UTF-8 编码，这也是大多数命令行工具和编程语言处理字符串的方式。本工具只哈希文本，不支持上传文件；要计算下载文件的校验和，请使用后文中的命令。
        </P>
        <Pre label="输入：Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="四种算法对比">
        <Table
          caption="本工具提供的哈希算法"
          head={["算法", "摘要长度", "十六进制字符数", "定义于", "抗碰撞性"]}
          rows={[
            [
              "MD5",
              "128 位",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "已被攻破：用普通硬件就能制造碰撞",
            ],
            [
              "SHA-1",
              "160 位",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "已被攻破：已有实际碰撞被公开",
            ],
            ["SHA-256", "256 位", "64", "FIPS 180-4 (SHA-2)", "尚无已知的实际攻击"],
            ["SHA-512", "512 位", "128", "FIPS 180-4 (SHA-2)", "尚无已知的实际攻击"],
          ]}
        />
        <P>
          MD5 和 SHA-1 用作防止意外损坏的校验和仍然没问题，很多下载页面和旧系统也还在发布它们。但在有人可能构造出两个哈希相同的不同输入的场景下，例如签名或证书，它们并不安全。{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> 讨论了 MD5 的弱点，NIST 也正在{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            在所有应用中淘汰 SHA-1
          </Ext>
          。新项目请选择 SHA-256；如果某种格式或协议要求更长的摘要，则选择 SHA-512。
        </P>
      </Section>

      <Section title="为什么你的哈希对不上">
        <P>
          输入中哪怕只改动一个字节，哈希也会完全不同，所以哈希不一致几乎总是意味着输入并非逐字节相同。改一个字母就足够了：
          <C>Hello, world!</C> 的 SHA-256 是 <C>315f5bdb76d0…</C>，与上面 <C>Hello, World!</C> 的{" "}
          <C>dffd6021bb2b…</C> 毫无相似之处。常见原因有：
        </P>
        <List>
          <Item>
            <strong>末尾的换行符。</strong><C>echo</C> 会添加一个换行，所以它哈希的是{" "}
            <C>hello\n</C>，而不是 <C>hello</C>。在命令行中请使用 <C>printf</C> 或 <C>echo -n</C>，并检查编辑器是否在末尾添加了换行。
          </Item>
          <Item>
            <strong>空白和大小写。</strong>开头或结尾的空格、用制表符代替空格，或者大小写不同，都算作不同的输入。
          </Item>
          <Item>
            <strong>字符编码。</strong>本工具哈希的是 UTF-8，所以 <C>é</C> 是两个字节 <C>c3 a9</C>。把同一文本编码为 Latin-1 或 UTF-16 的程序哈希的是不同的字节，得到的摘要也不同。
          </Item>
          <Item>
            <strong>十六进制大小写。</strong>有些工具输出大写十六进制。<C>2CF24D…</C> 和{" "}
            <C>2cf24d…</C> 是同一个摘要，所以比较时请忽略大小写。
          </Item>
        </List>
        <Pre label="Shell（macOS、Linux）">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          第一行与工具对 <C>hello</C> 显示的结果一致。第二行是{" "}
          <C>hello</C> 加一个换行符的哈希。
        </P>
      </Section>

      <Section title="校验下载的文件">
        <P>
          要用发布的校验和检查下载的文件，请在本地计算文件的哈希并进行比较。在 macOS 和 Linux 上运行 <C>shasum -a 256 file.zip</C>（或 <C>sha256sum file.zip</C>），在 Windows PowerShell 中运行 <C>Get-FileHash file.zip -Algorithm SHA256</C>。与文件来自同一服务器的校验和只能发现下载损坏；经过签名的校验和，或者发布在其他地方的哈希，还能防范被篡改的服务器。
        </P>
      </Section>

      <Section title="不要用它来哈希密码">
        <P>
          MD5、SHA-1 和 SHA-2 系列函数的设计目标是速度快，而这恰恰是存储密码时不想要的：拿到泄露数据表的攻击者每秒可以尝试数十亿次猜测，而常见密码的无盐哈希可以直接查表得到。请像{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>{" "}
          建议的那样，使用 Argon2id、scrypt 或 bcrypt 等慢速、加盐的密码哈希函数来存储密码。要生成密码本身，请使用{" "}
          <ToolLink id="password-generator" locale="zh-Hans">密码生成器</ToolLink>。
        </P>
      </Section>

      <Section title="Web3 中的哈希：Keccak-256 不是 SHA-256">
        <P>
          Ethereum 使用 Keccak-256 进行哈希，即最初提交的 Keccak 版本。它与 SHA-256 和标准化后的 SHA3-256 都不同，所以本页上的任何摘要都不会与 Ethereum 哈希一致。这种场景请使用 <ToolLink id="keccak-hash" locale="zh-Hans">Keccak-256 哈希工具</ToolLink>；要计算 Solidity 签名的前 4 个字节和完整哈希，请使用 <ToolLink id="function-selector" locale="zh-Hans">函数选择器计算器</ToolLink>{" "}
          和 <ToolLink id="event-topic" locale="zh-Hans">事件 Topic 工具</ToolLink>。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          哈希在你的浏览器中通过 crypto-js 库计算。你的文本不会被发送到服务器，也不会被存储。如果你需要的是随机值，而不是已知输入的指纹，{" "}
          <ToolLink id="random-string-generator" locale="zh-Hans">随机字符串生成器</ToolLink>{" "}
          可以生成十六进制或字母数字令牌。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在线生成 SHA-256 哈希？",
      answer:
        "在“输入文本”中输入或粘贴文本。SHA-256 摘要会边输入边显示，同时还有 MD5、SHA-1 和 SHA-512，每个都带有复制按钮。",
    },
    {
      question: "为什么我的哈希和终端输出的不一样？",
      answer:
        "通常是因为输入并不完全相同。echo 会在末尾添加换行符，所以请使用 printf 或 echo -n。多余的空格、不同的大小写以及不同的文本编码也会改变哈希。本工具按 UTF-8 哈希文本。",
    },
    {
      question: "MD5 或 SHA-1 还安全吗？",
      answer:
        "两者用来检测意外损坏都没问题，但它们都存在实际可行的碰撞攻击，所以不要把它们用于签名、证书或任何攻击者可能篡改的东西。请改用 SHA-256 或 SHA-512。",
    },
    {
      question: "可以用这个工具哈希文件吗？",
      answer:
        "不可以，它只哈希文本。对于文件，请在 macOS 和 Linux 上运行 shasum -a 256 或 sha256sum，或在 Windows PowerShell 中运行 Get-FileHash。",
    },
    {
      question: "哈希可以被逆向吗？",
      answer:
        "不能直接逆向：哈希函数是单向的。但简短或常见的输入，例如简单的密码，可以通过猜测并比对找出来，这也是为什么普通哈希不是存储密码的安全方式。",
    },
  ],
};
