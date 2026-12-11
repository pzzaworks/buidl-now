import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "國際化網域名稱的 Punycode 轉換器",
  features: [
    "把 Unicode 網域名稱轉換為 Punycode（xn--）形式",
    "把 xn-- 標籤解碼回 Unicode",
    "逐一轉換每個標籤；ASCII 標籤保持原樣",
    "可貼上完整的 URL 或電子郵件地址：只會轉換主機名稱",
    "針對無效的 xn-- 標籤與不允許的字元提供清楚的錯誤訊息",
    "採用 RFC 3492 的 Punycode 演算法，包含 emoji 與其他非 BMP 字元",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="轉換網域名稱">
        <P>
          選擇<strong>編碼（Unicode 轉 Punycode）</strong>或
          <strong>解碼（Punycode 轉 Unicode）</strong>，輸入網域名稱，然後按下
          <strong>編碼為 Punycode</strong>或<strong>解碼為 Unicode</strong>。結果會顯示在下方，並附有複製按鈕。<strong>重設</strong>會清除輸入與結果。
        </P>
        <Table
          caption="Unicode 網域及其 Punycode 形式"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          網域會在點的位置被切開，每個標籤分別轉換。本來就是純 ASCII 的標籤，例如 <C>de</C> 或 <C>example</C>，會保持不變。解碼時會轉換每個以 <C>xn--</C> 開頭的標籤，其餘的則維持原樣。
        </P>
      </Section>

      <Section title="Punycode 的運作方式">
        <P>
          DNS 只能承載字母、數字與連字號。國際化網域名稱（IDN）為了繞過這個限制，會把每個非 ASCII 標籤以 ASCII 形式儲存，這種形式由{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492（Punycode）</Ext> 定義，並由{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008（RFC 5891）</Ext> 使用：
        </P>
        <List ordered>
          <Item>
            先複製標籤中所有的 ASCII 字元，再加上一個連字號：
            <C>münchen</C> 會以 <C>mnchen-</C> 開頭。
          </Item>
          <Item>
            非 ASCII 字元及其位置會被編碼成一個以 <C>a-z</C> 與 <C>0-9</C> 書寫的精簡數字：這裡的 <C>3ya</C> 表示「在位置 1 插入 ü」。
          </Item>
          <Item>
            前綴 <C>xn--</C> 標示這個標籤經過編碼，最後得到 <C>xn--mnchen-3ya</C>。
          </Item>
        </List>
        <P>
          完全以其他文字系統書寫的標籤沒有 ASCII 部分，也沒有分隔用的連字號，例如 <C>例え</C> 對應的 <C>xn--r8jz45g</C>。本工具也能處理基本多文種平面（BMP）以外的字元：<C>😀.example</C> 會編碼為 <C>xn--e28h.example</C>，不過大多數註冊管理機構都不接受 emoji 網域。
        </P>
      </Section>

      <Section title="URL、電子郵件地址與清單">
        <P>
          你可以貼上完整的 URL 或電子郵件地址。只有主機名稱會被轉換；協定、使用者名稱、連接埠、路徑、查詢字串與片段都會完全照你輸入的內容保留：
        </P>
        <Table
          caption="URL 與地址中的主機名稱"
          head={["輸入", "結果"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          路徑不會被百分比編碼，所以主機名稱後面的非 ASCII 文字會保持原樣；這部分請使用
          <ToolLink id="url-encoder" locale="zh-Hant">URL 編碼／解碼器</ToolLink>。每行輸入一個網域或 URL，就能一次轉換多個。解碼的方式也相同，所以{" "}
          <C>https://xn--mnchen-3ya.de/path</C> 會解碼為 <C>https://münchen.de/path</C>。
        </P>
      </Section>

      <Section title="無效的標籤">
        <P>
          解碼時會檢查每個 <C>xn--</C> 標籤，並顯示指出該標籤的錯誤，而不是原封不動地傳回它。以下情況的標籤會被拒絕：
        </P>
        <List>
          <Item>
            含有不屬於 Punycode 數字的字元，例如 <C>xn--zz!.com</C>：
            <C>標籤 xn--zz!：無效的 Punycode：無效的數字</C>；
          </Item>
          <Item>
            被截斷，例如 <C>xn--mnchen-3y.de</C>：<C>輸入意外結束</C>；
          </Item>
          <Item>
            解碼後得到任何網域都不能包含的字元，例如控制字元：
            <C>xn--a</C> 是 U+0080 的有效 Punycode，所以本工具會回報{" "}
            <C>網域名稱中不允許使用 U+0080</C>；
          </Item>
          <Item>
            解碼後是純 ASCII，例如 <C>xn--abc-.com</C>，這種標籤必須寫成不帶前綴的形式；
          </Item>
          <Item>它不是其解碼結果文字的標準編碼。</Item>
        </List>
        <P>
          編碼時也會套用相同的字元檢查，所以 <C>mün chen.de</C> 會回報 U+0020（空格）不被允許。
        </P>
      </Section>

      <Section title="轉換器不會做的事">
        <P>
          本工具套用的是 Punycode 演算法加上前述檢查，而不是瀏覽器或網域註冊商所執行的完整 IDNA 處理：
        </P>
        <List>
          <Item>
            <strong>只有經過編碼的標籤會統一大小寫。</strong>含有非 ASCII 字元的標籤會在編碼前轉成小寫，但 ASCII 標籤會保留原本的大小寫：
            <C>MÜNCHEN.DE</C> 會得到 <C>xn--mnchen-3ya.DE</C>。DNS 不區分大小寫，所以仍然可以運作，但通常會使用小寫形式。
          </Item>
          <Item>
            <strong>不做正規化，也不套用註冊規則。</strong>輸入不會被正規化為 NFC，不會依照{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext>{" "}
            的要求進行對應，也不會檢查混用文字系統或 63 字元的標籤長度上限。因此本工具的結果可能是任何註冊管理機構都不會核發的名稱。
          </Item>
        </List>
      </Section>

      <Section title="辨識相似網域">
        <P>
          其他文字系統中的某些字母看起來與拉丁字母一模一樣。西里爾字母 <C>а</C>{" "}
          （U+0430）看起來就像拉丁字母 <C>a</C>，所以用它寫成的 <C>аpple.com</C> 其實是另一個網域：本工具會把它編碼為 <C>xn--pple-43d.com</C>。攻擊者會註冊這類名稱來進行網路釣魚，這種手法稱為 IDN 同形異義字攻擊。
        </P>
        <P>
          解碼可疑連結的 Punycode 就能看出它在模仿甚麼：
          <C>xn--80ak6aa92e.com</C> 會解碼為完全以西里爾字母寫成的 <C>аррӏе.com</C>。正是基於這個原因，瀏覽器在遇到許多混用文字系統的名稱時，會改為顯示 <C>xn--</C> 形式。如果在你預期看到熟悉品牌的地方出現了 <C>xn--</C> 名稱，請先在這裡解碼，再決定是否信任它。
        </P>
      </Section>

      <Section title="預設即保護隱私">
        <P>
          轉換會以內建的 Punycode 實作在你的瀏覽器中執行。本工具不會進行 DNS 查詢，也不會發出任何網路請求，更不會儲存任何東西。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="zh-Hant">URL 編碼／解碼器</ToolLink>：處理 URL 的路徑與查詢字串，它們使用的是百分比編碼，而非 Punycode。
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="zh-Hant">Unicode 跳脫編碼器</ToolLink>：查看可疑名稱中每個字元的碼位。
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="zh-Hant">ENS 名稱解析器</ToolLink>：處理 Ethereum Name Service 名稱，它們遵循自己的正規化規則，而非 IDNA。
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="zh-Hant">Slug 產生器</ToolLink>：產生純 ASCII 的 URL 路徑。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "甚麼是 Punycode？",
      answer:
        "Punycode 定義於 RFC 3492，是一種只用 DNS 允許的 ASCII 字母、數字與連字號來書寫 Unicode 文字的方式。國際化網域名稱會把每個非 ASCII 標籤以這種形式儲存，並加上 xn-- 前綴。",
    },
    {
      question: "網域名稱中的 xn-- 是甚麼意思？",
      answer:
        "它標示這個標籤經過 Punycode 編碼。解碼後就能看到原本的 Unicode 名稱，例如 xn--mnchen-3ya.de 就是 münchen.de。",
    },
    {
      question: "如何把 IDN 轉換為 Punycode？",
      answer:
        "選擇「編碼（Unicode 轉 Punycode）」，輸入網域或完整的 URL，然後按下「編碼為 Punycode」。主機名稱中的每個非 ASCII 標籤都會變成 xn-- 標籤，而 ASCII 標籤與 URL 的其他部分則保持不變。",
    },
    {
      question: "Punycode 能揭露釣魚網域嗎？",
      answer:
        "可以。相似網域經常使用其他文字系統中長得像拉丁字母的字母。解碼 xn-- 形式就能看到真正的字元，例如 xn--80ak6aa92e.com 會解碼為一個以西里爾字母寫成、看起來像 apple.com 的名稱。",
    },
  ],
};
