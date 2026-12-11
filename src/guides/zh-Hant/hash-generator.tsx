import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "線上雜湊產生器：MD5、SHA-1、SHA-256 與 SHA-512",
  features: [
    "同時計算同一段文字的 MD5、SHA-1、SHA-256 與 SHA-512",
    "輸入時即時更新摘要",
    "雜湊前先將文字編碼為 UTF-8",
    "小寫十六進位輸出，每種演算法都有複製按鈕",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="一次用四種演算法雜湊文字">
        <P>
          在 <strong>輸入文字</strong> 中輸入或貼上內容，<strong>雜湊值</strong>{" "}
          下方的四個欄位會隨著輸入即時填入：MD5、SHA-1、SHA-256 與 SHA-512，每個都以小寫十六進位表示，並各自附有複製按鈕。
          <strong>產生</strong> 會針對目前的文字重新計算摘要，<strong>重設</strong>{" "}
          則會清除所有內容。輸入為空時不會顯示任何摘要。
        </P>
        <P>
          文字在雜湊前會先編碼為 UTF-8，這也是大多數命令列工具與程式語言處理字串的方式。本工具只雜湊文字，沒有檔案上傳功能，所以要計算下載檔案的校驗碼，請使用後面介紹的指令。
        </P>
        <Pre label="輸入：Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="四種演算法比較">
        <Table
          caption="本工具提供的雜湊演算法"
          head={["演算法", "摘要大小", "十六進位字元數", "定義於", "抗碰撞性"]}
          rows={[
            [
              "MD5",
              "128 位元",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "已被攻破：用一般硬體就能製造碰撞",
            ],
            [
              "SHA-1",
              "160 位元",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "已被攻破：實際可行的碰撞已經公開",
            ],
            ["SHA-256", "256 位元", "64", "FIPS 180-4 (SHA-2)", "目前沒有已知的實際攻擊"],
            ["SHA-512", "512 位元", "128", "FIPS 180-4 (SHA-2)", "目前沒有已知的實際攻擊"],
          ]}
        />
        <P>
          MD5 和 SHA-1 用來偵測意外損毀的校驗碼仍然沒問題，許多下載頁面與舊系統也還在公布它們。但在有人可能刻意製造出兩個雜湊相同的不同輸入的場合，例如簽章或憑證，它們就不安全了。
          <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> 說明了 MD5 的弱點，而 NIST 也正在{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            淘汰 SHA-1
          </Ext>{" "}
          於所有應用中的使用。新的用途請選擇 SHA-256；當格式或協定要求較長的摘要時，則使用 SHA-512。
        </P>
      </Section>

      <Section title="為甚麼你的雜湊對不上">
        <P>
          輸入只要改變一個位元組，雜湊就會完全不同，所以不一致幾乎總是代表輸入並非逐位元組相同。改一個字母就夠了：
          <C>Hello, world!</C> 的 SHA-256 是 <C>315f5bdb76d0…</C>，和上面 <C>Hello, World!</C> 的{" "}
          <C>dffd6021bb2b…</C> 完全不同。常見的原因有：
        </P>
        <List>
          <Item>
            <strong>結尾的換行字元。</strong><C>echo</C> 會加上換行，所以它雜湊的是{" "}
            <C>hello\n</C>，而不是 <C>hello</C>。在命令列上請使用 <C>printf</C> 或 <C>echo -n</C>
            ，並確認你的編輯器沒有在結尾加上換行。
          </Item>
          <Item>
            <strong>空白與大小寫。</strong>開頭或結尾多一個空格、用 tab 取代空格，或是大小寫不同，都算是不同的輸入。
          </Item>
          <Item>
            <strong>字元編碼。</strong>本工具雜湊的是 UTF-8，所以 <C>é</C> 是兩個位元組{" "}
            <C>c3 a9</C>。以 Latin-1 或 UTF-16 編碼同一段文字的程式，雜湊的是不同的位元組，得到的摘要也會不同。
          </Item>
          <Item>
            <strong>十六進位的大小寫。</strong>有些工具會輸出大寫的十六進位。<C>2CF24D…</C> 和{" "}
            <C>2cf24d…</C> 是同一個摘要，所以比較時請忽略大小寫。
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          第一行和工具對 <C>hello</C> 顯示的結果一致。第二行則是 <C>hello</C> 加上一個換行字元的雜湊。
        </P>
      </Section>

      <Section title="驗證下載的檔案">
        <P>
          要用公布的校驗碼檢查下載的檔案，請在本機雜湊檔案後再比對。在 macOS 與 Linux 上執行{" "}
          <C>shasum -a 256 file.zip</C>（或 <C>sha256sum file.zip</C>），在 Windows PowerShell 上則執行{" "}
          <C>Get-FileHash file.zip -Algorithm SHA256</C>。和檔案放在同一台伺服器上的校驗碼只能抓出下載損毀；經過簽署的校驗碼，或公布在其他地方的雜湊，還能防範伺服器遭到竄改。
        </P>
      </Section>

      <Section title="不要用這個來雜湊密碼">
        <P>
          MD5、SHA-1 與 SHA-2 系列函式的設計目標就是快速，而這正是儲存密碼時最不想要的特性：拿到外洩資料表的攻擊者每秒可以嘗試數十億次猜測，而常見密碼的未加鹽雜湊更是可以直接查表找到。請使用緩慢且加鹽的密碼雜湊函式（例如 Argon2id、scrypt 或 bcrypt）來儲存密碼，這也是{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>{" "}
          的建議。要產生密碼本身，請使用{" "}
          <ToolLink id="password-generator" locale="zh-Hant">
            密碼產生器
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="Web3 中的雜湊：Keccak-256 不是 SHA-256">
        <P>
          Ethereum 使用 Keccak-256 進行雜湊，也就是最初提交的 Keccak 版本。它與 SHA-256 以及標準化的 SHA3-256 都不同，所以本頁的任何摘要都不會和 Ethereum 雜湊相符。這種情況請使用{" "}
          <ToolLink id="keccak-hash" locale="zh-Hant">
            Keccak-256 雜湊工具
          </ToolLink>
          ，或是用{" "}
          <ToolLink id="function-selector" locale="zh-Hant">
            函式選擇器計算工具
          </ToolLink>{" "}
          和{" "}
          <ToolLink id="event-topic" locale="zh-Hant">
            事件 Topic 工具
          </ToolLink>{" "}
          取得 Solidity 簽章的前 4 個位元組與完整雜湊。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          雜湊是在你的瀏覽器中以 crypto-js 函式庫計算的。你的文字不會傳送到伺服器，也不會被儲存。如果你需要的是隨機值，而不是已知輸入的指紋，
          <ToolLink id="random-string-generator" locale="zh-Hant">
            隨機字串產生器
          </ToolLink>{" "}
          可以產生十六進位或英數字元的權杖。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在線上產生 SHA-256 雜湊？",
      answer:
        "在「輸入文字」中輸入或貼上你的文字。SHA-256 摘要會隨著輸入即時出現，同時還有 MD5、SHA-1 與 SHA-512，每一個都附有複製按鈕。",
    },
    {
      question: "為甚麼我的雜湊和終端機輸出的不一樣？",
      answer:
        "通常是因為輸入並不完全相同。echo 會在結尾加上換行，所以請使用 printf 或 echo -n。多餘的空格、不同的大小寫以及不同的文字編碼也會改變雜湊。本工具以 UTF-8 雜湊文字。",
    },
    {
      question: "MD5 或 SHA-1 還安全嗎？",
      answer:
        "兩者用來偵測意外損毀都沒問題，但都已有實際可行的碰撞攻擊，所以不要把它們用在簽章、憑證或任何攻擊者可能竄改的東西上。請改用 SHA-256 或 SHA-512。",
    },
    {
      question: "可以用這個工具雜湊檔案嗎？",
      answer:
        "不行，它只能雜湊文字。檔案請在 macOS 與 Linux 上執行 shasum -a 256 或 sha256sum，或在 Windows PowerShell 中執行 Get-FileHash。",
    },
    {
      question: "雜湊可以反推回原文嗎？",
      answer:
        "無法直接反推：雜湊函式是單向的。但較短或常見的輸入（例如簡單的密碼）可以透過猜測並比對找出來，這也是單純的雜湊不適合用來儲存密碼的原因。",
    },
  ],
};
