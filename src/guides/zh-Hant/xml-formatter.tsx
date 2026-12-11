import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "XML 格式化工具：線上美化與檢查 XML",
  features: [
    "每一層以 2 個空格縮排 XML",
    "以瀏覽器的 XML 解析器檢查格式是否正確",
    "格式錯誤的 XML 會顯示解析器錯誤訊息，而不是輸出",
    "文字、CDATA 區段、註解與混合內容都完全照原樣保留",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="線上格式化 XML">
        <P>
          把 XML 貼到<strong>XML 輸入</strong>，然後按下<strong>格式化 XML</strong>。如果文件格式正確，<strong>格式化後的 XML</strong> 方塊會以每層 2 個空格縮排顯示它，可以直接複製。如果格式不正確，你會看到瀏覽器 XML 解析器的錯誤訊息，而不是輸出，所以損壞的文件絕不會被悄悄地「修好」。
        </P>
        <P>
          格式化工具只會改變標籤之間的空白。只包含子元素的元素會被拆成縮排的多行。含有文字、CDATA 區段或完全沒有內容的元素，則會照原樣複製在同一行，這也讓像 <C>{"<p>Hello <b>world</b>, again.</p>"}</C> 這樣的混合內容保持完整。註解、處理指令、XML 宣告與 DOCTYPE 都會逐字複製，屬性會保留原本的順序與引號，而像 <C>&amp;amp;</C> 這樣的實體不會被解碼。
        </P>
      </Section>

      <Section title="如何格式化 XML">
        <List ordered>
          <Item>把你的 XML（無論是壓縮過的還是縮排混亂的）貼到 XML 輸入。</Item>
          <Item>按下<strong>格式化 XML</strong>。</Item>
          <Item>
            從格式化後的 XML 複製結果，或閱讀錯誤訊息並修正它指出的位置。
            <strong>重設</strong>會清空兩個方塊。
          </Item>
        </List>
        <P>一個單行 SOAP 請求，格式化前後的樣子：</P>
        <Pre label="輸入">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="格式化後的 XML">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="格式正確與有效的 XML">
        <P>
          在{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 規格</Ext>中，這兩個詞的意思不同，而本工具只檢查第一個。
        </P>
        <SubSection title="「格式正確」的意思">
          <P>
            格式正確（well-formed）的文件遵循 XML 語法規則：只有一個根元素、每個開始標籤都以順序正確且相符的結束標籤關閉（或寫成像 <C>{"<item/>"}</C> 這樣的空標籤）、屬性值加上引號、同一個標籤上沒有重複的屬性，而且文字中的 <C>&amp;</C> 與 <C>&lt;</C> 都經過跳脫。本工具會在格式化之前，用瀏覽器內建的 <C>DOMParser</C> 檢查這些規則。
          </P>
        </SubSection>
        <SubSection title="結構描述驗證（XSD/DTD）多了甚麼">
          <P>
            有效（valid）的文件除了格式正確之外，還符合某個結構描述（XSD 或 DTD），它定義了哪些元素與屬性可以出現、以甚麼順序出現，以及使用甚麼資料型別。本工具不會依照 XSD 或 DTD 進行驗證：格式正確的{" "}
            <C>{"<price>cheap</price>"}</C> 即使你的結構描述要求十進位數字，也一樣會通過。這一步請使用支援結構描述的驗證工具，例如 <C>xmllint --schema</C> 或你的 IDE。
          </P>
        </SubSection>
      </Section>

      <Section title="常見的 XML 錯誤及修正方法">
        <P>
          錯誤文字來自你瀏覽器的 XML 解析器，所以措辭會因瀏覽器而異。例如標籤不相符，在某些瀏覽器中會回報為「mismatched tag」，在其他瀏覽器中則是「opening and ending tag mismatch」，而「not well-formed」則是一般性的訊息，表示解析器在該處遇到無法接受的字元，通常是未跳脫的 <C>&amp;</C> 或 <C>&lt;</C>。大部分訊息都會附上行與欄的位置；請查看那裡以及它前面一點的地方。
        </P>
        <Table
          caption="常見的 XML 錯誤、原因與修正方法"
          head={["錯誤", "範例", "修正方法"]}
          rows={[
            [
              "標籤不相符或未關閉",
              <C key="e">{"<a><b></a>"}</C>,
              "先關閉內層元素再關閉外層元素，順序與開啟時相反",
            ],
            [
              "未跳脫的 & 符號",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                寫成 <C>&amp;amp;</C>
              </>,
            ],
            [
              "未跳脫的小於符號",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                寫成 <C>&amp;lt;</C>，或用 CDATA 區段包住文字
              </>,
            ],
            [
              "HTML 實體",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML 只預先定義了 5 個實體；請使用數值參照，例如{" "}
                <C>&amp;#160;</C>
              </>,
            ],
            [
              "缺少唯一的根元素",
              <C key="e">{"<a/><b/>"}</C>,
              "用一個根元素包住所有內容",
            ],
            [
              "屬性沒有引號",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                每個值都要加上引號：<C>{'x="1"'}</C>
              </>,
            ],
            [
              "重複的屬性",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "只保留其中一個",
            ],
            [
              "XML 宣告前面有文字",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "宣告必須是最前面的內容；請刪除它前面的任何空格或行",
            ],
          ]}
        />
      </Section>

      <Section title="範例">
        <P>以下每個輸入都只有一行；輸出就是「格式化 XML」實際傳回的結果。</P>
        <Pre label="簡單的 XML 文件">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="含屬性的 XML">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="巢狀結構">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>一個 RSS 項目。CDATA 區段內的 HTML 會保持原封不動：</P>
        <Pre label="RSS 項目">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>一個 Maven 風格的建置檔案。註解會單獨佔一個縮排的行：</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="把 XML 轉換為 JSON 或 YAML">
        <P>
          XML 格式正確之後，你就可以
          <ToolLink id="xml-json" locale="zh-Hant">把 XML 轉換為 JSON</ToolLink>，再用
          <ToolLink id="json-yaml" locale="zh-Hant">JSON 轉 YAML</ToolLink>把那份 JSON 轉成 YAML。如果你直接處理 JSON，
          <ToolLink id="json-formatter" locale="zh-Hant">JSON 格式化工具</ToolLink>也能以同樣的方式格式化並驗證它。若要看出同一個檔案的兩個版本之間有甚麼變更，請把兩者都格式化，再
          <ToolLink id="diff-viewer" locale="zh-Hant">逐行比較兩個 XML 檔案</ToolLink>：兩邊使用相同的縮排，就只會顯示真正的變更。
        </P>
      </Section>

      <Section title="隱私">
        <P>
          解析與格式化都是在你的瀏覽器中，以內建的 <C>DOMParser</C> 與一般 JavaScript 執行。本工具不會拿你的 XML 發出任何網路請求，也不會儲存它，所以只要你信任目前使用的裝置，拿它處理含有內部主機名稱的設定檔、SOAP 酬載或建置檔案都沒問題。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何線上格式化 XML？",
      answer:
        "把你的 XML 貼到「XML 輸入」，然後按下「格式化 XML」。如果格式正確，「格式化後的 XML」方塊會以 2 個空格縮排顯示它，並附有複製按鈕；如果格式不正確，你會看到解析器的錯誤訊息。",
    },
    {
      question: "這個 XML 格式化工具會依照 XSD 進行驗證嗎？",
      answer:
        "不會。它會用瀏覽器的 XML 解析器檢查 XML 格式是否正確，但不會依照 XSD 或 DTD 結構描述進行驗證。這一步請使用支援結構描述的驗證工具，例如 xmllint 或你的 IDE。",
    },
    {
      question: "格式正確與有效的 XML 有甚麼差別？",
      answer:
        "格式正確的 XML 遵循語法規則：只有一個根元素、標籤相符且正確巢狀、屬性加上引號，以及特殊字元經過跳脫。有效的 XML 除了格式正確之外，還符合某個定義了允許的元素、屬性與型別的結構描述（XSD 或 DTD）。",
    },
    {
      question: "為甚麼我會看到「mismatched tag」或「not well-formed」錯誤？",
      answer:
        "mismatched tag 表示某個結束標籤與最近開啟的元素不相符，通常是因為標籤關閉的順序錯誤，或是缺少了某個標籤。not well-formed 通常表示解析器在該處遇到無法接受的字元，最常見的是文字中未跳脫的 & 或 <；請改寫成 &amp; 與 &lt;。",
    },
    {
      question: "我的 XML 會被上傳到任何地方嗎？",
      answer:
        "不會。XML 是由你的瀏覽器解析與格式化的。本工具不會把它傳送到伺服器，也不會儲存它。",
    },
    {
      question: "如何把 XML 轉換為 JSON？",
      answer:
        "先在這裡格式化並檢查 XML，再把它貼到「XML 轉 JSON」轉換器。接著你可以用「JSON 轉 YAML」工具，把 JSON 繼續轉換為 YAML。",
    },
  ],
};
