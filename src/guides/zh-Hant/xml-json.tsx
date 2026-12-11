import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "XML 轉 JSON 轉換器，也能把 JSON 轉回 XML",
  features: [
    "使用瀏覽器的 XML 解析器，邊輸入邊將 XML 轉為 JSON",
    "屬性對應到 @attributes 物件，與屬性或子元素並存的文字對應到 #text",
    "重複的子元素會群組成陣列",
    "將 JSON 轉回經過縮排與跳脫的 XML",
    "顯示解析器對格式錯誤 XML 的報告",
    "以交換按鈕反轉轉換方向",
  ],
  body: (
    <>
      <Section title="將 XML 轉為 JSON">
        <P>
          把 XML 貼到 <strong>XML</strong> 欄位，下方的 <strong>JSON</strong>{" "}
          欄位就會隨著輸入即時填入，並以 2 個空格美化排版。反方向也行得通：編輯 JSON，XML 就會重新建立。兩個欄位之間的圓形{" "}
          <strong>交換</strong>{" "}
          按鈕會反轉方向：原本在下方的欄位會移到上方成為來源，並再轉換一次，所以下方的欄位永遠與上方的欄位一致。
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="XML 如何對應到 JSON">
        <P>
          XML 和 JSON 的資料模型並不相同：XML 有屬性、混合文字，以及可重複名稱且有順序的元素，而 JSON 則有物件、陣列與具型別的值。兩者之間沒有單一的標準對應方式。本工具採用以下規則：
        </P>
        <Table
          caption="XML 轉 JSON 的對應規則"
          head={["XML", "JSON"]}
          rows={[
            ["根元素", "只有一個鍵（根元素名稱）的物件"],
            ["只含文字的元素", <span key="t">字串：<C>{`"title": "Dune"`}</C></span>],
            ["空元素", <span key="e">空字串：<C>{`<b/>`}</C> 會得到 <C>{`"b": ""`}</C></span>],
            ["屬性", <span key="a">由字串組成的 <C>@attributes</C> 物件</span>],
            ["在含有屬性或子元素的元素中的文字", <span key="x"><C>#text</C> 鍵</span>],
            ["只出現一次的子元素", "存放其值的鍵"],
            ["重複出現的子元素", "存放值陣列的鍵"],
          ]}
        />
        <Pre label="與屬性並存的文字">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          每個值都是字串，包括 <C>&quot;9.99&quot;</C> 與 <C>&quot;42&quot;</C>{" "}
          這樣的數字，因為 XML 沒有數字型別。如果你需要數字，請在自己的程式碼中轉換。
        </P>
      </Section>

      <Section title="需要注意的邊界情況">
        <List>
          <Item>
            <strong>一個項目還是多個。</strong>只出現一次的子元素是單一值，同一個子元素出現兩次就是陣列。讀取 JSON 的程式碼應該兩者都能接受，否則只有單一{" "}
            <C>&lt;tag&gt;</C> 的資料來源就會讓它出錯。
          </Item>
          <Item>
            <strong>混合內容。</strong>子元素之間的文字會放在 <C>#text</C>{" "}
            底下，每一段都會去除前後空白並以一個空格串接：<C>{`<p>Hello <b>world</b>!</p>`}</C>{" "}
            會變成 <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>
            。文字相對於子元素的位置不會保留，所以這種對應方式比較適合資料型的 XML，而不適合 XHTML 這類文件。
          </Item>
          <Item>
            <strong>註解與 CDATA。</strong>註解會被忽略。CDATA 內容會保留為純文字：
            <C>{`<a><![CDATA[x < y]]></a>`}</C> 會得到 <C>{`"a": "x < y"`}</C>。
          </Item>
          <Item>
            <strong>空白。</strong>文字的前後空白都會被去除。
          </Item>
          <Item>
            <strong>命名空間。</strong>像 <C>soap:Body</C> 這樣帶前綴的名稱會照原樣保留，
            <C>xmlns</C> 宣告則會以一般屬性的形式出現。
          </Item>
          <Item>
            <strong>格式錯誤的 XML。</strong>訊息會以 <C>無效的 XML：</C>{" "}
            開頭，後面接著瀏覽器本身的報告，其中會指出問題所在，例如未關閉的標籤。Chrome、Firefox 與 Safari 的措辭各不相同。
          </Item>
        </List>
        <P>
          解析器是瀏覽器在 XML 模式下的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>
          ，它會依照 <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>{" "}
          的定義強制要求格式正確。要找出語法錯誤的確切行數，請把文件交給{" "}
          <ToolLink id="xml-formatter" locale="zh-Hant">
            XML 格式化工具
          </ToolLink>{" "}
          檢查。
        </P>
      </Section>

      <Section title="將 JSON 轉為 XML">
        <P>
          在 JSON 欄位中輸入內容時，會以 2 個空格縮排重新建立 XML，並反向套用相同的規則：
          <C>@attributes</C> 變成屬性，<C>#text</C> 變成文字，陣列變成重複的元素，<C>null</C>{" "}
          則變成自我關閉的標籤。在文字中，<C>&amp;</C>、<C>&lt;</C> 與 <C>&gt;</C> 會寫成{" "}
          <C>&amp;amp;</C>、<C>&amp;lt;</C> 與 <C>&amp;gt;</C>，屬性值還會把 <C>&quot;</C> 跳脫為{" "}
          <C>&amp;quot;</C>，所以結果永遠是格式正確的。
        </P>
        <Pre label="JSON 轉 XML">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="跳脫後的文字與屬性">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML 只有一個根元素。只有一個頂層鍵的 JSON 物件會以該鍵作為根元素。若有多個頂層鍵，或唯一的鍵存放的是陣列，元素就會被包在{" "}
            <C>&lt;root&gt;</C> 中：<C>{`{"a":1,"b":2}`}</C> 會得到包含 <C>{`<a>1</a>`}</C> 與{" "}
            <C>{`<b>2</b>`}</C> 的 <C>{`<root>`}</C>。頂層陣列也會以同樣方式包裝，每個項目對應一個{" "}
            <C>&lt;item&gt;</C>。
          </Item>
          <Item>
            與子元素並存的 <C>#text</C> 會單獨寫成一行，放在子元素之前：
            <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C> 會得到一個 <C>{`<p>`}</C>，其中先是一行{" "}
            <C>Hello !</C>，接著是 <C>{`<b>world</b>`}</C>。
          </Item>
          <Item>鍵必須是有效的 XML 名稱；含有空格的鍵會產生無效的標籤。</Item>
        </List>
      </Section>

      <Section title="在你的瀏覽器中執行">
        <P>兩個方向的轉換都在你的瀏覽器中執行；XML 由瀏覽器內建的解析器解析，任何內容都不會傳送到伺服器或被儲存。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="xml-formatter" locale="zh-Hant">
              XML 格式化工具
            </ToolLink>{" "}
            會縮排 XML 並檢查它是否格式正確。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hant">
              JSON 格式化工具
            </ToolLink>{" "}
            負責驗證 JSON 這一端，而{" "}
            <ToolLink id="json-path" locale="zh-Hant">
              JSON Path
            </ToolLink>{" "}
            可以從結果中取出單一的值。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="zh-Hant">
              JSON 轉 YAML
            </ToolLink>{" "}
            與{" "}
            <ToolLink id="csv-json" locale="zh-Hant">
              CSV 轉 JSON
            </ToolLink>{" "}
            則涵蓋其他資料格式。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 XML 轉成 JSON？",
      answer:
        "把 XML 貼到 XML 欄位，JSON 就會隨著輸入即時出現在下方。屬性會放進 @attributes 物件，重複的元素會變成陣列，只含文字的元素則會變成字串。",
    },
    {
      question: "XML 屬性在 JSON 中如何表示？",
      answer:
        "以字串形式放在元素物件的 @attributes 鍵底下。如果元素也有文字，文字會放在旁邊的 #text 鍵底下。",
    },
    {
      question: "為甚麼 JSON 輸出中的數字是字串？",
      answer:
        "XML 的元素內容與屬性都沒有資料型別，所以每個值都是文字。轉換器會把它們保留為字串，而不是去猜哪些是數字。",
    },
    {
      question: "為甚麼某個欄位有時是陣列，有時又不是？",
      answer:
        "只出現一次的子元素會變成單一值，出現不只一次的則會變成陣列。讀取 JSON 的程式碼應該要能處理這兩種形式。",
    },
    {
      question: "可以把 JSON 轉回 XML 嗎？",
      answer:
        "可以。在 JSON 欄位中輸入或貼上 JSON，或按「交換」把 JSON 移到上方。單一頂層鍵會成為根元素，多個鍵則會被包在 <root> 元素中，值中的 &、< 與 > 都會被跳脫，讓 XML 保持格式正確。",
    },
  ],
};
