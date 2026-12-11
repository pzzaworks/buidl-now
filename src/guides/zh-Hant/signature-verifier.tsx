import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "以太坊簽章驗證器（personal_sign）",
  features: [
    "從 EIP-191 personal_sign 訊息簽章回復簽署者位址",
    "可選擇與預期的簽署者位址比對",
    "接受 v 為 27/28 或 0/1 的 65 位元組簽章，以及 64 位元組的 EIP-2098 精簡簽章",
    "針對格式錯誤的簽章與無效的預期位址提供清楚的錯誤訊息",
    "支援多行訊息，例如 Sign-In with Ethereum 文字",
    "以 viem 的 recoverMessageAddress 在瀏覽器中執行，不發出網路請求",
  ],
  body: (
    <>
      <Section title="驗證已簽署的訊息">
        <P>
          把被簽署的完整文字貼到<strong>原始訊息</strong>，把簽章貼到<strong>簽章（65 或 64 位元組 hex）</strong>
          ，然後按下<strong>驗證簽章</strong>。工具會回復產生該簽章的位址，並顯示在
          <strong>回復出的簽署者位址</strong>中。
        </P>
        <P>
          如果你也填寫了<strong>預期的簽署者位址（選填）</strong>，工具會檢查它是否為有效位址、在忽略大小寫的情況下比對兩者，並顯示
          <strong>簽章與預期位址相符</strong>或<strong>簽章與預期位址不符</strong>
          。只有再次按下按鈕時結果才會改變；<strong>重設</strong>會清除所有欄位。
        </P>
        <P>
          可以用示範私鑰 <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>{" "}
          產生的簽章試試看。這是一把任何人都能輕易猜到、也都能用來簽署的示範金鑰，所以它的位址絕對不能存放任何資金：
        </P>
        <Pre label="範例">{`
原始訊息              Hello, Ethereum!
簽章                  ${signature}
回復出的簽署者位址    ${signer}
`}</Pre>
      </Section>

      <Section title="實際被簽署的內容：EIP-191 personal_sign">
        <P>
          工具檢查的是以 <C>personal_sign</C> 產生的簽章（在 viem 中是 <C>signMessage</C>；在 ethers 中是{" "}
          <C>signer.signMessage</C>）。這些簽章遵循{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext> 的 <C>0x45</C>{" "}
          版本：錢包不是直接簽署你的文字，而是簽署加上前綴後之文字的 Keccak-256 雜湊。
        </P>
        <Pre label="EIP-191 版本 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" 是 16 個位元組，所以錢包雜湊的是
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          長度是 UTF-8 位元組的數量，以十進位表示。這個前綴確保已簽署的訊息永遠不會是一筆有效的交易。從雜湊與簽章出發，在{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> 上進行 ECDSA
          回復可以得到公鑰，再由公鑰得到位址。
        </P>
        <SubSection title="回復一定會傳回一個位址">
          <P>訊息錯誤時，ECDSA 回復並不會失敗，而是傳回另一個位址。結尾多一個空格或一個字母改成小寫就足以造成差異：</P>
          <Table
            head={["訊息", "回復出的位址"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C>（結尾有空格）
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>所以光是回復出的位址本身並不能證明任何事。請務必填寫預期位址，或自行將結果與你預期的帳戶比對。</P>
        </SubSection>
      </Section>

      <Section title="接受的格式與錯誤訊息">
        <List>
          <Item>
            <strong>簽章：</strong>65 個位元組，即 130 個 hex 字元，依序為 r、s、v。v 可以是 27/28（<C>1b</C>/
            <C>1c</C>）或 0/1。high-s 簽章也會被接受，並回復出相同的簽署者，雖然許多合約會拒絕它。<C>0x</C>{" "}
            前綴可有可無，簽章前後的空格或換行都會被忽略。
          </Item>
          <Item>
            <strong>精簡簽章：</strong>64 個位元組（128 個 hex 字元）會被當作{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> 精簡簽章讀取，也就是 r 後面接上{" "}
            <C>yParityAndS</C>，其中第二個字組的最高位元就是 y 奇偶性。工具會在回復出的位址下方註明
            <C>已依 64 位元組 EIP-2098 精簡簽章讀取：Y 奇偶性取自後 32 位元組的最高位元。</C>示範金鑰簽署{" "}
            <C>Hello World!</C> 的精簡形式為{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>
            ，並會回復出 <C>{signer}</C>。
          </Item>
          <Item>
            <strong>預期位址：</strong>必須是有效位址。全小寫可以，但 EIP-55 校驗碼錯誤的大小寫混合位址，或任何其他無效文字，都會被拒絕並顯示
            <C>預期的簽署者位址不是有效位址。請使用 0x 加 40 個 hex 字元；若大小寫混合，EIP-55 校驗和必須正確。</C>
          </Item>
        </List>
        <P>其他任何情況都會顯示錯誤，而不是結果：</P>
        <Table
          head={["輸入", "錯誤"]}
          rows={[
            ["空白訊息", <C key="e">請輸入被簽署的訊息。</C>],
            ["空白簽章", <C key="e">請輸入簽章。</C>],
            [<C key="i">0x1234zz</C>, <C key="e">簽章不是 hex 字串。</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                簽章必須是 65 位元組（130 個 hex 字元）或 64 位元組的 EIP-2098 精簡簽章（128 個 hex
                字元），但目前有 4 個 hex 字元。
              </C>,
            ],
            ["v = 37（EIP-155 交易使用的值）", <C key="e">不支援的 v 值 37：訊息簽章使用 27 或 28（或 0 或 1）。</C>],
            [
              "r 或 s 超出曲線階數",
              <span key="e">
                <C>無法還原簽署者：</C>後面接著原因
              </span>,
            ],
          ]}
        />
        <P>
          若要查看簽章的各個部分，
          <ToolLink id="ecdsa-signature" locale="zh-Hant">
            ECDSA 簽章解析器
          </ToolLink>{" "}
          會把它拆成 r、s 與 v。
        </P>
        <SubSection title="訊息一律是文字">
          <P>
            訊息欄位會以 UTF-8 文字逐位元組雜湊，包含換行。像 <C>0x1234</C>{" "}
            這樣的訊息是六個字元，而不是兩個位元組。如果應用程式簽署的是原始位元組（viem 的{" "}
            <C>signMessage({"{ message: { raw } }"})</C>），工具會回復出不同的位址：示範金鑰簽署位元組{" "}
            <C>0x1234</C> 時，工具會顯示 <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>。
          </P>
        </SubSection>
      </Section>

      <Section title="這個工具不驗證的項目">
        <List>
          <Item>
            <strong>EIP-712 型別化資料</strong>（<C>eth_signTypedData_v4</C>、permit、訂單）。它的雜湊建構方式不同；請用{" "}
            <ToolLink id="eip712-hasher" locale="zh-Hant">
              EIP-712 雜湊計算器
            </ToolLink>{" "}
            計算。
          </Item>
          <Item>
            <strong>針對原始 32 位元組雜湊的簽章</strong>，也就是沒有 EIP-191 前綴的簽章。
          </Item>
          <Item>
            <strong>智慧合約錢包</strong>，例如 Safe。它們是在鏈上透過{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext> 的 <C>isValidSignature</C>{" "}
            檢查，需要 RPC 呼叫。這個工具離線運作，所以合約錢包的簽章不會回復成錢包位址。
          </Item>
          <Item>
            <strong>Sign-In with Ethereum 規則。</strong>SIWE 訊息就是一般的 <C>personal_sign</C>{" "}
            文字，所以只要貼上包含換行的完整訊息，工具就能回復其簽署者，但它不會檢查網域、nonce 或到期時間。
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="隱私">
        <P>
          回復是以 viem 的 <C>recoverMessageAddress</C>{" "}
          在你的瀏覽器中執行。工具不發出任何網路請求，也不儲存任何東西。簽章會揭露簽署者的公鑰，但不會揭露私鑰，所以在這裡檢查簽章不會洩漏任何機密。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何驗證以太坊的簽署訊息？",
      answer:
        "貼上完整的訊息與 65 位元組的簽章（或 64 位元組的 EIP-2098 精簡簽章），加上你預期的位址，然後按下「驗證簽章」。工具會從 EIP-191 personal_sign 雜湊回復簽署者，並告訴你它是否與預期位址相符。",
    },
    {
      question: "為甚麼回復出的位址對不上？",
      answer:
        "最常見的原因是訊息差了一個字元、一個空格或一個換行，使得回復傳回另一個位址。其他原因包括簽署的是 EIP-712 型別化資料或原始位元組，或是使用智慧合約錢包，而這些都不在這個工具的驗證範圍內。",
    },
    {
      question: "驗證器接受哪些簽章格式？",
      answer:
        "v 為 27、28、0 或 1 的 65 位元組 r、s、v 簽章，或 64 位元組的 EIP-2098 精簡簽章。0x 前綴可有可無，前後的空白會被忽略。其他任何長度、非 hex 字元或其他 v 值，都會顯示說明問題所在的錯誤。",
    },
    {
      question: "這個工具可以驗證 EIP-712 或智慧合約錢包的簽章嗎？",
      answer:
        "不行。它只處理一般帳戶的 personal_sign（EIP-191）簽章。型別化資料使用不同的雜湊，合約錢包則是在鏈上透過 EIP-1271 驗證。",
    },
  ],
};
