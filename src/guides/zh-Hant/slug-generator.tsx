import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Slug 產生器：把標題轉成 URL slug",
  features: [
    "輸入時即時產生 URL 友善的 slug",
    "可選擇破折號或底線作為分隔符號",
    "可選擇是否轉換為小寫",
    "將帶重音符號的拉丁字母音譯（é 轉 e、ő 轉 o、İ 轉 I、ß 轉 ss、ł 轉 l）",
    "移除標點與符號，並合併重複的分隔符號",
    "一鍵複製 slug",
  ],
  body: (
    <>
      <Section title="產生 slug">
        <P>
          在<strong>文字輸入</strong>中輸入或貼上標題。輸入時 slug 就會出現在附有複製按鈕的
          <strong>產生的 Slug</strong>中；不需要按任何按鈕。<C>Hello World!</C> 會變成 <C>hello-world</C>。
        </P>
        <P>有三個選項會影響結果，只要變更其中一個，slug 就會立即更新：</P>
        <List>
          <Item>
            <strong>轉換為小寫</strong>（預設開啟）。關閉後會保留原本的大寫：<C>Hello-World</C>。
          </Item>
          <Item>
            <strong>音譯特殊字元</strong>（預設開啟）。在進行其他任何處理之前，先把帶重音符號的拉丁字母換成一般字母。
          </Item>
          <Item>
            <strong>分隔符號</strong>：<strong>破折號（-）</strong>或<strong>底線（_）</strong>。使用底線時，
            <C>Hello World!</C> 會變成 <C>hello_world</C>。
          </Item>
        </List>
        <P>
          <strong>重設</strong>會清除文字，但保留你的選項設定。
        </P>
      </Section>

      <Section title="Slug 的產生方式">
        <List ordered>
          <Item>
            若開啟了音譯選項，會先音譯帶重音符號的字母：<C>é</C> 轉 <C>e</C>、<C>ş</C> 轉 <C>s</C>、<C>İ</C> 轉{" "}
            <C>I</C>、<C>ß</C> 轉 <C>ss</C>、<C>æ</C> 轉 <C>ae</C>、<C>ł</C> 轉 <C>l</C>。大寫維持大寫。
          </Item>
          <Item>若開啟了小寫選項，文字會轉為小寫。</Item>
          <Item>
            所有不是 ASCII 字母、數字、底線、連字號或空格的字元都會被刪除。撇號會直接消失而不留空隙，所以{" "}
            <C>Don&apos;t</C> 會變成 <C>dont</C>。
          </Item>
          <Item>連續的空格、連字號與底線都會變成一個分隔符號，開頭與結尾的分隔符號則會被移除。</Item>
        </List>
        <Table
          caption="使用預設選項的 slug 範例"
          head={["輸入", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="重音符號、其他文字系統與符號">
        <P>
          音譯會先套用 Unicode 正準分解（<Ext href="https://unicode.org/reports/tr15/">NFD</Ext>
          ），把 <C>é</C>、<C>ő</C> 或 <C>İ</C> 這類字母拆成基本字母與重音符號，再丟掉重音符號。這涵蓋了任何語言中 Unicode
          能分解的所有帶重音拉丁字母：<C>Szőlő és bor</C> 會變成 <C>szolo-es-bor</C>。無法分解的字母則來自一張小表：
          <C>æ</C>、<C>œ</C>、<C>ß</C>、<C>ð</C>、<C>đ</C>、<C>þ</C>、<C>ø</C>、<C>ł</C>、<C>ı</C>{" "}
          以及其他幾個較少見的字母，所以 <C>Đorđe Łódź</C> 會變成 <C>dorde-lodz</C>
          。每個字母只對應一種一般形式，所以德文的變音字母會去掉上面的點，而不是加上 <C>e</C>：
          <C>Ärger über Straße</C> 會變成 <C>arger-uber-strasse</C>，而不是 <C>aerger-ueber-strasse</C>。
        </P>
        <P>幾個容易忽略的結果：</P>
        <List>
          <Item>
            <strong>大寫在音譯後仍會保留。</strong>關閉<strong>轉換為小寫</strong>時，
            <C>İstanbul&apos;da Şehir Gezisi</C> 會變成 <C>Istanbulda-Sehir-Gezisi</C>，<C>Ærø Øl Straße</C>{" "}
            會變成 <C>Aero-Ol-Strasse</C>。
          </Item>
          <Item>
            <strong>非拉丁文字會完全消失。</strong>西里爾字母、希臘字母、阿拉伯字母、中文與其他文字系統都不會被音譯，所以{" "}
            <C>Привет мир</C> 甚麼都不會留下，也不會顯示任何 slug。這類頁面請另外寫一個拉丁字母的標題，或保留原本的文字，交由瀏覽器進行百分比編碼。
          </Item>
          <Item>
            <strong>符號不帶任何意義。</strong><C>C++</C> 與 <C>C#</C> 都會變成 <C>c</C>，<C>&amp;</C>{" "}
            則會被移除，而不是拼寫出來。如果差異很重要，請在標題中寫出 <C>and</C>、<C>plus</C> 或 <C>sharp</C>。
          </Item>
          <Item>
            <strong>關閉音譯會刪除帶重音符號的字母。</strong>這時 <C>Crème Brûlée &amp; Café</C> 會得到{" "}
            <C>crme-brle-caf</C>，所以除非你的輸入是純 ASCII，否則請保持這個選項開啟。
          </Item>
        </List>
      </Section>

      <Section title="用破折號還是底線？">
        <P>
          URL 請用破折號。Google 的{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            URL 結構指南
          </Ext>{" "}
          建議以連字號而非底線分隔單字，大多數部落格、CMS 與框架產生的也都是以破折號分隔的
          slug。底線則適合用於不是 URL 的識別碼，例如檔名、資料庫鍵或環境變數風格的名稱。
        </P>
        <P>
          這兩種分隔符號，連同 ASCII 字母、數字、句點與波浪號，都屬於{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>{" "}
          的非保留字元。由於這個工具產生的 slug 只包含這些字元，它永遠不需要百分比編碼，在網址列、log 與連結中看起來都一樣。
        </P>
        <P>
          工具不會縮短 slug，也不會移除 <C>a</C> 或 <C>the</C> 之類的字，所以長標題會得到長 slug。如果想要精簡的
          URL，請縮短標題或手動編輯 slug。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>Slug 會在你輸入時於瀏覽器中計算。不會傳送任何東西到伺服器，也不會儲存。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="case-converter" locale="zh-Hant">
              在 camelCase、snake_case 與 kebab-case 之間轉換
            </ToolLink>
            ，適用於程式碼識別碼。
          </Item>
          <Item>
            需要保留 slug 會刪掉的字元時，可以{" "}
            <ToolLink id="url-encoder" locale="zh-Hant">
              對文字進行 URL 編碼
            </ToolLink>
            。
          </Item>
          <Item>
            <ToolLink id="punycode" locale="zh-Hant">
              把國際化網域名稱
            </ToolLink>{" "}
            轉換為 <C>xn--</C> 形式。
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="zh-Hant">
              清理來源文字中的空白
            </ToolLink>
            。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "甚麼是 URL slug？",
      answer:
        "Slug 是 URL 中用來命名頁面、人類可讀的部分，例如 example.com/blog/hello-world 中的 hello-world。它通常只包含小寫字母、數字與連字號。",
    },
    {
      question: "Slug 應該用連字號還是底線？",
      answer:
        "連字號。Google 建議在 URL 中以連字號而非底線分隔單字。這個工具預設使用破折號，並為不是 URL 的識別碼提供底線選項。",
    },
    {
      question: "帶重音符號的字元如何處理？",
      answer:
        "開啟「音譯特殊字元」時，重音符號會透過 Unicode 分解移除，所以 é 會變成 e、ő 會變成 o、İ 會變成 I；無法分解的字母則來自一張小表，例如 ß 會變成 ss、ł 會變成 l。非拉丁文字會被移除。",
    },
    {
      question: "為甚麼我的 slug 是空的？",
      answer:
        "所有不是 ASCII 字母、數字、空格、連字號或底線的字元都會被移除。只以西里爾字母、中文或其他非拉丁文字寫成，或只有符號的標題，最後甚麼都不會留下。",
    },
  ],
};
