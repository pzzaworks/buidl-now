import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below match the tool with the zh-Hant catalog
// descriptions (the English counterparts are asserted in
// src/tools/__tests__/http-status-guide.test.tsx).

export const guide: ToolGuide = {
  heading: "HTTP 狀態碼：可搜尋的參考表",
  features: [
    "收錄 100 到 511 共 62 個 HTTP 狀態碼及其原因短語",
    "可依代碼、名稱或說明搜尋",
    "依類別篩選：1xx、2xx、3xx、4xx 與 5xx",
    "點擊即可查看每個代碼的簡短說明",
  ],
  body: (
    <>
      <Section title="查詢 HTTP 狀態碼">
        <P>
          在 <strong>搜尋狀態碼</strong> 中輸入文字來縮小清單範圍，或使用{" "}
          <strong>依類別篩選</strong>{" "}
          按鈕只顯示某一個類別。計數器會顯示有多少代碼符合，例如{" "}
          <strong>顯示 62 個狀態碼中的 10 個</strong>。點擊代碼即可展開其說明，再點一次則會收合。
          <strong>重設篩選</strong> 會清除搜尋內容與類別。
        </P>
        <P>
          搜尋會比對代碼、原因短語（以英文顯示）或說明中的任何部分：
        </P>
        <Table
          caption="搜尋範例與其傳回的代碼"
          head={["搜尋", "符合結果"]}
          rows={[
            [<C key="q">40</C>, "400 到 409（10 個代碼）"],
            [<C key="q">5</C>, "所有包含 5 的代碼：205、305、405、415、425、451，以及 500 到 511 的全部 11 個代碼"],
            [<C key="q">auth</C>, "203、401、407 與 511"],
            [<C key="q">redirect</C>, "307 與 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          由於說明是以純文字搜尋，較短的詞也可能比對到較長詞語中的一部分：<C>代理</C> 會找到 305 與
          407，也會找到 300，因為它的說明中含有「使用者代理程式」。查詢前後的空格會被忽略，所以貼上的{" "}
          <C> 404 </C> 仍然能找到 404。
        </P>
      </Section>

      <Section title="五個狀態類別">
        <P>
          狀態碼的第一個數字就是它的類別。
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110 第 15 節</Ext>{" "}
          定義了這五個類別以及大部分的代碼。用戶端收到不認識的代碼時，必須把它當作同類別的 x00
          代碼處理，所以未知的 4xx 會被當成 400 處理。
        </P>
        <Table
          caption="HTTP 狀態類別"
          head={["類別", "意義", "工具中的代碼數"]}
          rows={[
            ["1xx 資訊", "暫時性的回應；最終回應隨後才會送達", "4"],
            ["2xx 成功", "請求已被接收、理解並接受", "10"],
            ["3xx 重新導向", "用戶端必須採取進一步的動作，通常是依循 Location", "8"],
            ["4xx 用戶端錯誤", "請求有誤或不被允許", "29"],
            ["5xx 伺服器錯誤", "伺服器處理一個看似有效的請求時失敗", "11"],
          ]}
        />
        <P>
          有幾個代碼來自其他 RFC：102、207、208、423、424、507 與 508 來自 WebDAV 及其擴充，103 來自 RFC
          8297，425 來自 RFC 8470，而 428、429、431 與 511 則來自 RFC 6585。
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            IANA 狀態碼登錄表
          </Ext>{" "}
          列出了每個已登錄的代碼及其定義文件。
        </P>
      </Section>

      <Section title="容易混淆的代碼">
        <List>
          <Item>
            <strong>401 與 403。</strong>401 表示請求沒有有效的憑證，並會附上{" "}
            <C>WWW-Authenticate</C> 標頭；登入可能會有幫助。403
            表示伺服器知道你是誰（或者根本不在乎），但仍然拒絕。
          </Item>
          <Item>
            <strong>301 和 302 與 308 和 307。</strong>這四個都會重新導向。對於 301 和
            302，用戶端在依循重新導向時可以把 POST 改成 GET；308（永久）與 307（暫時）則要求使用相同的方法與本文。303
            一律表示「以 GET 取得結果」。
          </Item>
          <Item>
            <strong>400 與 422。</strong>400 用於伺服器無法解析的請求。422
            用於格式正確、但內容未通過驗證的請求，例如缺少必填欄位的 JSON 本文。
          </Item>
          <Item>
            <strong>404 與 410。</strong>404 表示目前那裡沒有任何東西。410
            表示它是被刻意移除的，而且不會再回來，這讓快取與爬蟲可以將它捨棄。
          </Item>
          <Item>
            <strong>502、503 與 504。</strong>502 與 504 來自閘道或代理：上游傳回了無效的回應（502），或沒有及時回應（504）。503
            表示服務本身過載或正在維護，通常會附上 <C>Retry-After</C> 標頭。
          </Item>
          <Item>
            <strong>304 Not Modified</strong> 不是錯誤。它回應的是條件式請求（
            <C>If-None-Match</C> 或 <C>If-Modified-Since</C>），告訴用戶端使用它快取的副本。
          </Item>
        </List>
      </Section>

      <Section title="RFC 9110 中的名稱">
        <P>
          原因短語依照 RFC 9110。其中有兩個是從許多伺服器與框架仍在使用的短語改名而來，工具會在新名稱旁邊顯示舊名稱。兩個名稱都可以搜尋，所以{" "}
          <C>payload</C> 和 <C>Content Too Large</C> 都能找到 413：
        </P>
        <Table
          caption="RFC 9110 中改名的原因短語"
          head={["代碼", "RFC 9110 中的名稱", "舊名稱"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          工具將 418 列為 I&apos;m a Teapot，出自愚人節的 RFC 2324；RFC 9110 則將 418 標示為
          (Unused) 並保留。無論如何，原因短語只是參考資訊：用戶端是依據數字行動，而 HTTP/2 與 HTTP/3
          根本不會傳送短語。代碼 306（未使用）沒有列出，nginx 499 或 Cloudflare 52x 範圍這類廠商自訂代碼也沒有列出，因為它們不在
          IANA 登錄表中。
        </P>
      </Section>

      <Section title="檢查 URL 的狀態碼">
        <P>
          這份參考表不會發出請求。若要查看伺服器實際傳回的內容，請使用 curl 或你自己的程式碼：
        </P>
        <Pre label="Shell (curl)">{`
# Print only the status code
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com

# Show the status line and response headers
curl -sI https://example.com
`}</Pre>
        <Pre label="JavaScript (fetch)">{`
const res = await fetch("https://example.com/api/items");
console.log(res.status, res.ok); // ok is true for 200-299
`}</Pre>
        <P>
          請注意，<C>fetch</C> 遇到 4xx 或 5xx 回應時不會拋出例外；它只會在網路錯誤時 reject，所以請自行檢查{" "}
          <C>res.ok</C> 或 <C>res.status</C>。
        </P>
      </Section>

      <Section title="隱私與相關工具">
        <P>
          清單隨頁面一起載入，搜尋與篩選都在你的瀏覽器中執行。你輸入的任何內容都不會被傳送到任何地方。除錯 API 回應時，
          <ToolLink id="json-formatter" locale="zh-Hant">JSON 格式化工具</ToolLink>{" "}
          可以讓回應本文更容易閱讀，
          <ToolLink id="jwt-decoder" locale="zh-Hant">JWT 解碼器</ToolLink>{" "}
          可以協助處理因權杖過期而造成的 401，而{" "}
          <ToolLink id="url-encoder" locale="zh-Hant">URL 編碼／解碼器</ToolLink>{" "}
          則能修正查詢字串中未跳脫字元所造成的 400 錯誤。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "401 和 403 有甚麼不同？",
      answer:
        "401 Unauthorized 表示請求沒有有效的憑證，伺服器會傳送 WWW-Authenticate 標頭，讓用戶端可以進行驗證。403 Forbidden 表示伺服器理解了請求但拒絕它，再次傳送憑證也不會改變結果。",
    },
    {
      question: "永久重新導向應該用 301 還是 308？",
      answer:
        "兩者都是永久的。使用 301 時，用戶端在依循它時可以把 POST 改成 GET。308 要求用戶端重複相同的方法與本文，所以接收 POST、PUT 或 DELETE 的 API 端點請使用 308，單純的頁面搬移則使用 301。",
    },
    {
      question: "API 甚麼時候應該傳回 422 而不是 400？",
      answer:
        "當請求無法解析時傳回 400，例如損壞的 JSON 或格式錯誤的標頭。當請求格式正確但內容無效時傳回 422，例如缺少必填欄位或數值超出範圍。",
    },
    {
      question: "502、503 和 504 有甚麼不同？",
      answer:
        "502 Bad Gateway 與 504 Gateway Timeout 來自代理或負載平衡器：上游伺服器傳回了無效的回應（502），或沒有及時回應（504）。503 Service Unavailable 表示服務本身目前無法處理請求，例如正在維護或過載。",
    },
    {
      question: "為甚麼我在清單中找不到某個狀態碼？",
      answer:
        "清單收錄了 100 到 511 共 62 個代碼，全部取自 IANA 登錄表。nginx 499 或 Cloudflare 520 到 527 這類廠商自訂代碼沒有登錄，因此不包含在內。在 RFC 9110 中改名的代碼可以用任一名稱找到：Payload Too Large 和 Content Too Large 都能找到 413。",
    },
  ],
};
