import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Windows 上的 Chrome 120", "Chrome 120.0.0.0", "Windows 10/11", "桌上型電腦", "Blink 120.0.0.0"],
  ["Windows 上的 Edge 120", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "桌上型電腦", "Blink 120.0.0.0"],
  ["Windows 上的 Opera 106", "Opera 106.0.0.0", "Windows 10/11", "桌上型電腦", "Blink 120.0.0.0"],
  ["Mac 上的 Safari 17", "Safari 17.2", "macOS 10.15.7", "桌上型電腦", "WebKit 605.1"],
  ["Ubuntu 上的 Firefox 121", "Firefox 121.0", "Ubuntu", "桌上型電腦", "Gecko 121.0"],
  ["iPhone 上的 Safari", "Safari 17.0", "iOS 17.0", "手機、Apple、iPhone", "WebKit 605.1"],
  ["iPad 上的 Safari", "Safari 17.2", "iOS 17.2", "平板、Apple、iPad", "WebKit 605.1"],
  ["iPhone 上的 Chrome", "Chrome 120.0.6099.119", "iOS 17.2", "手機、Apple、iPhone", "WebKit 605.1"],
  ["Samsung Galaxy S9 上的 Chrome", "Chrome 74.0.3729.157", "Android 9", "手機、Samsung、SM-G960F", "Blink 74.0.3729.157"],
  ["Android 平板上的 Chrome", "Chrome 120.0.0.0", "Android 13", "平板", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "桌上型電腦", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "未知", "未知", "桌上型電腦", "未知"],
];

export const guide: ToolGuide = {
  heading: "User-Agent 字串解析器",
  features: [
    "瀏覽器名稱與版本：Chrome、Edge、Firefox、Safari、Opera 和 Internet Explorer",
    "作業系統與版本：Windows、macOS、Android、iOS、Linux 發行版和 Chrome OS",
    "裝置類型（桌上型電腦、手機、平板、智慧電視），字串中有提供時一併顯示廠商與型號",
    "算繪引擎與版本：Blink、WebKit、Gecko、Trident 和 Presto",
    "一鍵解析你自己瀏覽器的 User-Agent",
    "提供可直接試用的範例字串",
  ],
  body: (
    <>
      <Section title="解析 User-Agent 字串">
        <P>
          把字串貼到 <strong>User-Agent 字串</strong>，然後按{" "}
          <strong>解析 User-Agent</strong>；或是按 <strong>解析我的 User-Agent</strong>{" "}
          來填入並解析你自己瀏覽器回報的字串，這個字串會顯示在工具的最上方。
          <strong>User-Agent 範例</strong>{" "}
          下方的三個按鈕（Windows 上的 Chrome、iPhone 上的 Safari、macOS 上的 Chrome）會載入並解析一個範例字串。結果分成四個區塊：
        </P>
        <List>
          <Item>
            <strong>瀏覽器</strong>：名稱與版本。
          </Item>
          <Item>
            <strong>作業系統</strong>：名稱與版本。
          </Item>
          <Item>
            <strong>裝置</strong>：類型、廠商與型號。
          </Item>
          <Item>
            <strong>算繪引擎</strong>：名稱與版本。
          </Item>
        </List>
        <P>
          解析器找不到的欄位，名稱會顯示 <strong>未知</strong>，版本、廠商和型號則顯示{" "}
          <strong>N/A</strong>。解析是在你的瀏覽器中透過一組字串檢查完成的；你貼上的文字不會被傳送到任何地方。
        </P>
      </Section>

      <Section title="User-Agent 字串包含甚麼">
        <P>
          瀏覽器會在 <C>User-Agent</C> 請求標頭中送出這個字串，
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext>{" "}
          將它定義為一串產品 token，並可附帶以括號包住的註解。實務上，幾乎每個瀏覽器都會為了歷史相容性而以{" "}
          <C>Mozilla/5.0</C> 開頭，接著列出平台以及它希望被視為同類的引擎：
        </P>
        <Pre label="Windows 上的 Chrome 120">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          Chrome 在這裡提到了 WebKit、KHTML、Gecko 和 Safari，但只有 <C>Chrome/120.0.0.0</C>{" "}
          才是實際的瀏覽器名稱。這就是解析器要以固定順序檢查 token 的原因：Edge 和 Opera 的字串也包含 Chrome token，而 Chrome 的字串包含 Safari token，所以 Edge 和 Opera 要在 Chrome 之前檢查，Chrome 則要在 Safari 之前檢查。
        </P>
        <Table
          caption="常見 User-Agent 字串的解析結果"
          head={["字串", "瀏覽器", "作業系統", "裝置", "引擎"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="解析器如何判斷">
        <List>
          <Item>
            <strong>瀏覽器</strong>：依序檢查 <C>Firefox/</C> 或 <C>FxiOS/</C>、<C>Edg/</C>（以及{" "}
            <C>EdgA/</C> 和 <C>EdgiOS/</C>）、<C>OPR/</C> 或 <C>Opera/</C>、<C>CriOS/</C> 或{" "}
            <C>Chrome/</C>、<C>Safari/</C>（版本取自 <C>Version/</C>），最後是 <C>MSIE</C> 或{" "}
            <C>Trident/</C>。第一個符合的就採用，所以 Opera 會以 Opera 及其 <C>OPR/</C>{" "}
            版本回報，而不是 Chrome。
          </Item>
          <Item>
            <strong>Windows</strong>：NT 版本會對應到某個發行版本。<C>Windows NT 10.0</C> 會顯示為{" "}
            <C>10/11</C>，因為 Windows 11 仍然送出 10.0；6.3 是 8.1，6.2 是 8，6.1 是 7。
          </Item>
          <Item>
            <strong>Apple 行動裝置</strong>：含有 <C>iPhone</C>、<C>iPad</C> 或 <C>iPod</C>{" "}
            的字串就是 iOS，版本取自 <C>OS 17_2</C>，即 17.2。這些字串也包含{" "}
            <C>like Mac OS X</C>，所以會在 macOS 之前檢查。
          </Item>
          <Item>
            <strong>其他系統</strong>：<C>Mac OS X 10_15_7</C> 會變成 macOS 10.15.7，Android 版本從{" "}
            <C>Android</C> 後面讀取，提到 Ubuntu、Fedora 或 Debian 的 Linux 字串會顯示該發行版。
            <C>CrOS</C> 是 Chrome OS。
          </Item>
          <Item>
            <strong>裝置</strong>：<C>iPad</C> 是平板，<C>iPhone</C> 和 <C>iPod</C>{" "}
            是手機，廠商都是 Apple。<C>TV</C> 是智慧電視。<C>Android</C> 字串含有{" "}
            <C>Mobile</C> 時是手機，不含時是平板，Android 瀏覽器就是以此區分兩者。其他含有{" "}
            <C>Mobile</C> 的字串是手機，含有 <C>Tablet</C>{" "}
            的是平板，其餘一律是桌上型電腦。在 Android 上，型號是 <C>Build/</C>{" "}
            前面的文字，而以 <C>SM-</C> 開頭或包含 Pixel、Xiaomi 或 Redmi 的型號，廠商會分別判定為 Samsung、Google 或 Xiaomi。
          </Item>
          <Item>
            <strong>引擎</strong>：iPhone、iPad 和 iPod 上的每個瀏覽器都是 WebKit，因為 Apple 如此要求。在其他平台上，
            <C>Gecko/</C> 是 Gecko 並採用 <C>rv:</C> 版本，<C>Chrome/</C>{" "}
            token 代表 Blink（Chrome、Edge、Opera 及其他 Chromium 瀏覽器）並採用 Chromium 版本，而其他任何{" "}
            <C>AppleWebKit/</C> 字串（例如 Mac 上的 Safari）則是 WebKit。Trident 和 Presto 涵蓋舊版的 Internet Explorer 與 Opera。
          </Item>
        </List>
      </Section>

      <Section title="User-Agent 解析的限制">
        <P>
          User-Agent 字串是自行回報的、很容易修改，而且充滿相容性 token，所以任何只靠字串本身判斷的解析器都會在某些情況下出錯。了解這些情況，有助於你解讀本工具的結果：
        </P>
        <List>
          <Item>
            iPadOS 上的 Safari 預設會送出桌上型 Mac 的字串，任何解析器都無法把它和 Mac 區分開來，所以它會顯示為 macOS 與桌上型電腦。只有寫明{" "}
            <C>iPad</C> 的字串才會被回報為 iPad。
          </Item>
          <Item>
            Android 平板是以缺少 <C>Mobile</C> token 來辨識的，所以在手機上省略這個 token 的 Android 應用程式或瀏覽器會被回報為平板。
          </Item>
          <Item>
            Edge 和 Opera 以外的 Chromium 瀏覽器都會被回報為 Chrome：Samsung Internet 會顯示為 Chrome 並附上 Chromium 版本，而 Brave 和 Vivaldi 則是刻意送出單純的 Chrome 字串。
          </Item>
          <Item>
            <C>curl/8.4.0</C>{" "}
            或 Googlebot 這類機器人和命令列用戶端無法被辨識：每個欄位都是「未知」，裝置類型則退回為桌上型電腦。
          </Item>
        </List>
        <P>
          Chromium 瀏覽器也會{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">精簡字串</Ext>：次要版本一律是{" "}
          <C>0.0.0</C>，macOS 固定為 <C>10_15_7</C>，Windows 固定為 <C>NT 10.0</C>，Android 則固定為版本 10、型號{" "}
          <C>K</C>。因此像 <C>Linux; Android 10; K</C>{" "}
          這樣精簡過的 Android 字串，無論實際是哪支手機，都會被解析為 Android 10，且沒有廠商或型號。若需要準確的平台與型號資料，Chromium 提供{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>
          （<C>Sec-CH-UA-*</C> 標頭與 <C>navigator.userAgentData</C>）；Firefox 和 Safari 不支援它們。
        </P>
        <P>
          若要判斷功能支援，請直接測試該功能本身，而不是看瀏覽器名稱，這也是{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            MDN 的建議
          </Ext>
          。User-Agent 解析請留給分析、日誌與除錯使用。
        </P>
      </Section>

      <Section title="相關工具">
        <P>
          要查詢伺服器隨回應送回的狀態碼，請使用{" "}
          <ToolLink id="http-status" locale="zh-Hant">
            HTTP 狀態碼參考
          </ToolLink>
          。要解碼存取日誌中的百分比編碼字串，請使用{" "}
          <ToolLink id="url-encoder" locale="zh-Hant">
            URL 編碼／解碼器
          </ToolLink>
          ；要拿正規表達式比對一串 User-Agent 字串，請使用{" "}
          <ToolLink id="regex-tester" locale="zh-Hant">
            正規表達式測試器
          </ToolLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "甚麼是 User-Agent 字串？",
      answer:
        "它是 User-Agent HTTP 標頭的值，瀏覽器和其他用戶端會在每個請求中送出它，用來識別軟體、版本以及執行的平台。伺服器會把它用於分析、日誌記錄，有時也用來提供不同的內容。",
    },
    {
      question: "如何找到我瀏覽器的 User-Agent？",
      answer:
        "打開解析器：你瀏覽器的字串會顯示在工具最上方，按「解析我的 User-Agent」就能把它拆解成瀏覽器、作業系統、裝置與引擎。在程式碼中，navigator.userAgent 會回傳同一個字串。",
    },
    {
      question: "為甚麼我的 Windows 11 電腦顯示為 Windows 10/11？",
      answer:
        "Windows 11 上的瀏覽器仍在 User-Agent 字串中送出 Windows NT 10.0，和 Windows 10 一樣，所以光看字串無法區分兩者。Chromium 瀏覽器會透過 Sec-CH-UA-Platform-Version client hint 提供真正的版本。",
    },
    {
      question: "為甚麼 Chrome 的字串寫著 AppleWebKit，卻顯示為 Blink？",
      answer:
        "Chrome 的引擎是 Blink，它是 WebKit 的分支，但為了相容性，它的 User-Agent 字串仍包含 AppleWebKit/537.36。解析器把 Chrome/ token 視為 Blink，所以 Chrome、Edge 和 Opera 都會顯示 Blink 並附上 Chromium 版本。在 iPhone 或 iPad 上，包括 Chrome 在內的每個瀏覽器都必須使用 WebKit，所以那些會顯示為 WebKit。",
    },
    {
      question: "我貼上的 User-Agent 會被傳送到伺服器嗎？",
      answer: "不會。字串在你的瀏覽器中解析，永遠不會離開這個頁面。",
    },
  ],
};
