import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

// The example token, its decoded parts and every error message below are asserted in
// src/tools/__tests__/jwt-decoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JWT 解碼器：讀取 JSON Web Token 的 header 與 payload",
  features: [
    "貼上 JWT 的同時即完成解碼",
    "header 與 payload 以格式化的 JSON 顯示，並附有複製按鈕",
    "iat、exp 與 nbf 時間戳記以你當地時間的日期顯示",
    "顯示原始的 Base64url 區段與簽章",
    "格式錯誤的 token 會顯示清楚的錯誤訊息",
    "在你的瀏覽器中執行；token 不會被傳送到任何地方",
  ],
  body: (
    <>
      <Section title="解碼 JWT">
        <P>
          把 token 貼到 <strong>JWT 權杖</strong>。它會立即被解碼，不需要按任何按鈕，並分成三個面板顯示：
        </P>
        <List>
          <Item>
            <strong>標頭</strong>：已編碼的區段與解碼後的 JSON，通常是簽章演算法（<C>alg</C>）與類型（
            <C>typ</C>）。
          </Item>
          <Item>
            <strong>負載</strong>：已編碼的區段、解碼後以 JSON 呈現的 claims，以及一份{" "}
            <strong>時間戳記宣告</strong> 清單，會把 <C>iat</C>、<C>exp</C> 和 <C>nbf</C>{" "}
            轉換成以你瀏覽器當地時區與格式顯示的易讀日期。
          </Item>
          <Item>
            <strong>簽章</strong>：第三個區段，與它在 token 中出現的樣子相同。
          </Item>
        </List>
        <Pre label="JWT 權杖">{exampleJwt}</Pre>
        <Pre label="標頭，已解碼">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="負載，已解碼">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          這裡的 <C>iat</C> 是 1516239022，也就是 2018-01-18 01:30:22 UTC；時間戳記宣告清單會以你自己的時區把它顯示為{" "}
          <strong>簽發時間（iat）</strong>。
        </P>
      </Section>

      <Section title="JWT 的組成方式">
        <P>
          JSON Web Token 定義於{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>，由三個以點分隔的 Base64url 區段組成：
          <C>header.payload.signature</C>。header 與 payload 都是 JSON 物件。簽章是依照{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>
          ，以 header 中指定的演算法對前兩個區段計算而得。Base64url 就是以 <C>-</C> 和 <C>_</C>{" "}
          取代 <C>+</C> 和 <C>/</C>，並移除 <C>=</C> 填補字元的 Base64；解碼器在解碼前會先補回填補字元。
        </P>
        <Table
          caption="已註冊的 JWT claims"
          head={["Claim", "名稱", "意義"]}
          rows={[
            [<C key="c">iss</C>, "Issuer（簽發者）", "建立並簽署這個 token 的一方"],
            [<C key="c">sub</C>, "Subject（主體）", "token 所描述的對象，通常是使用者 ID"],
            [<C key="c">aud</C>, "Audience（受眾）", "token 預定要給哪個服務使用"],
            [<C key="c">exp</C>, "Expiration time（到期時間）", "以 Unix 秒數表示，在此之後必須拒絕這個 token"],
            [<C key="c">nbf</C>, "Not before（生效時間）", "以 Unix 秒數表示，在此之前必須拒絕這個 token"],
            [<C key="c">iat</C>, "Issued at（簽發時間）", "以 Unix 秒數表示的 token 建立時間"],
            [<C key="c">jti</C>, "JWT ID", "唯一的 ID，用來偵測重送攻擊"],
          ]}
        />
        <P>
          這三個時間 claim 的單位是秒，不是毫秒。要手動檢查其中一個，可以把它貼到{" "}
          <ToolLink id="epoch-converter" locale="zh-Hant">
            Epoch 時間戳記轉換器
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="解碼不等於驗證">
        <P>
          本工具只負責解碼。它不會檢查簽章，也不會把 <C>exp</C> 或 <C>nbf</C>{" "}
          與目前時間比較，所以偽造或過期的 token 也能像有效的 token 一樣順利解碼。任何持有 token 的人都能用同樣的方式讀取它的 payload，這代表：
        </P>
        <List>
          <Item>
            除非 token 同時經過加密（JWE），否則絕對不要在 JWT payload 中放入機密、密碼或敏感的個人資料。
          </Item>
          <Item>
            在伺服器端，若沒有用持續維護的函式庫驗證簽章，絕對不要信任其中的 claims，並且要明確限定你接受的演算法。帶有{" "}
            <C>{`"alg": "none"`}</C> 或非預期演算法的 token 都必須拒絕。
          </Item>
          <Item>
            每個請求都要檢查 <C>exp</C>、<C>nbf</C>、<C>iss</C> 和 <C>aud</C>。JWT 最佳現行實務{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext> 列出了常見的攻擊手法。
          </Item>
        </List>
      </Section>

      <Section title="錯誤訊息與常見陷阱">
        <Table
          caption="解碼器錯誤及其常見原因"
          head={["訊息", "常見原因"]}
          rows={[
            [
              <C key="m">無效的 JWT 格式。JWT 必須以點分隔為剛好 3 個部分。</C>,
              "只複製了 token 的一部分，或它是有 5 個部分的加密 JWE token",
            ],
            [
              <C key="m">無效的 base64 編碼</C>,
              "token 仍帶有 Authorization header 中的 Bearer 前綴，或某個區段被截斷",
            ],
            [<C key="m">標頭中的 JSON 無效</C>, "第一個區段可以解碼，但結果不是 JSON"],
            [<C key="m">負載中的 JSON 無效</C>, "第二個區段可以解碼，但結果不是 JSON"],
          ]}
        />
        <P>
          只貼上 token 本身：複製 header 中 <C>Bearer </C>{" "}
          後面的部分，而不是整個 header 的值。空白的簽章（例如以點結尾的不安全 token）會被接受，並顯示為空白。
        </P>
        <P>
          header 與 payload 會依照{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>{" "}
          的要求以 UTF-8 讀取，所以含有重音符號、其他文字系統或 emoji 的 claims 都會照原樣顯示：payload 中的{" "}
          <C>{`"name": "José Müller"`}</C> 會顯示為 <C>José Müller</C>。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          JWT 通常是有效中的憑證：持有它的人在它過期前都能以該使用者的身分行事。這個解碼器完全在你的瀏覽器中執行。token 不會被傳送到伺服器，不會被記錄，也不會被儲存，而且沒有分享連結。即便如此，能用測試 token 或過期 token 時就盡量使用，並把貼上的正式環境 token 當成密碼一樣看待。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="base64-text" locale="zh-Hant">
              Base64 文字
            </ToolLink>{" "}
            編碼與解碼工具，可處理單一區段。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hant">
              JSON 格式化工具
            </ToolLink>
            ，用來檢視大型 payload。
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="zh-Hant">
              Epoch 時間戳記轉換器
            </ToolLink>
            ，用於 <C>exp</C>、<C>iat</C> 和 <C>nbf</C> 的值。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "要如何解碼 JWT？",
      answer:
        "把 token 貼到「JWT 權杖」欄位。header 與 payload 會立即以格式化的 JSON 顯示，iat、exp 與 nbf 也會以你當地時間的日期顯示。",
    },
    {
      question: "這個工具會驗證 JWT 簽章嗎？",
      answer:
        "不會。它只解碼 header 與 payload，並顯示簽章區段。在信任任何 claim 之前，請在伺服器端用 JWT 函式庫與正確的金鑰驗證 token。",
    },
    {
      question: "把 JWT 貼到這裡安全嗎？",
      answer:
        "token 是在你的瀏覽器中解碼的，不會被傳送到伺服器或被儲存。不過 JWT 仍然是憑證，所以請盡量使用測試或過期的 token，並且絕對不要分享有效中的 token。",
    },
    {
      question: "為甚麼我會看到「無效的 base64 編碼」？",
      answer:
        "輸入通常仍帶有 Authorization header 中的 Bearer 前綴，或 token 在複製時被截斷了。請只貼上以點分隔的三個區段。",
    },
    {
      question: "exp、iat 和 nbf 是甚麼意思？",
      answer:
        "它們是以秒為單位的 Unix 時間戳記：exp 是 token 的到期時間，iat 是簽發時間，nbf 則是 token 在此之前無效的時間。",
    },
  ],
};
