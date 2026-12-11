import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "大小寫轉換器：camelCase、snake_case、kebab-case 等格式",
  features: [
    "一次產生八種格式：大寫、小寫、標題格式、camelCase、PascalCase、snake_case、kebab-case、CONSTANT_CASE",
    "依空格、底線、連字號、camelCase 邊界與縮寫切分單字",
    "多行輸入會逐行轉換",
    "輸入時即時轉換",
    "每個結果都能一鍵複製",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="把文字轉換成任何大小寫格式">
        <P>
          在 <strong>輸入文字</strong> 中輸入或貼上內容，<strong>轉換結果</strong>{" "}
          下方的八個結果都會隨著輸入即時更新。每個結果都有自己的複製按鈕，所以不必先選擇模式，就能直接拿走你需要的那一個。
        </P>
        <Table
          caption="user profile data 的所有轉換結果"
          head={["格式", "user profile data 的結果", "常見用途"]}
          rows={[
            ["大寫", <C key="r">USER PROFILE DATA</C>, "標題、標籤"],
            ["小寫", <C key="r">user profile data</C>, "比較前先將文字正規化"],
            ["標題格式", <C key="r">User Profile Data</C>, "標題、選單項目"],
            ["camelCase", <C key="r">userProfileData</C>, "JavaScript 與 Solidity 的變數和函式"],
            ["PascalCase", <C key="r">UserProfileData</C>, "類別、型別、React 元件、Solidity 合約"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python、Rust、SQL 欄位"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URL、CSS 類別、檔案名稱、CLI 旗標"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "常數、環境變數"],
          ]}
        />
      </Section>

      <Section title="兩種轉換方式">
        <P>前三個結果只改變字母的大小寫，其餘部分維持原樣：</P>
        <List>
          <Item>
            <strong>大寫</strong> 和 <strong>小寫</strong>{" "}
            會改變每個字母，並保留空格、標點符號與分隔符號，所以 <C>user_id-v2 field</C> 會變成{" "}
            <C>USER_ID-V2 FIELD</C>。
          </Item>
          <Item>
            <strong>標題格式</strong>{" "}
            會先把文字轉成小寫，再將每個以空格分隔的單字首字母大寫，並保持原本的空格。它會把每個單字都大寫，包括
            &quot;of&quot; 和 &quot;the&quot; 這類短字，而且不會依底線或連字號切分：
            <C>user_id-v2 field</C> 會變成 <C>User_id-v2 Field</C>。
          </Item>
        </List>
        <P>
          其他五種是識別字格式。它們會先把文字切分成單字，再依照各格式自己的規則把單字組合起來。單字的切分點包括空格、底線（
          <C>_</C>）、連字號（<C>-</C>
          ）、任何小寫字母或數字後面接著大寫字母的位置，以及一串大寫字母後面接著首字母大寫單字時，那串大寫字母的結尾。所以{" "}
          <C>user_id-v2 field</C> 會變成 <C>userIdV2Field</C>、<C>user_id_v2_field</C> 和{" "}
          <C>user-id-v2-field</C>，而 <C>HELLO_WORLD</C> 會變成 <C>helloWorld</C>
          。這讓本工具很適合在不同語言之間重新命名，例如把 Solidity 的 <C>balanceOf</C> 改成 Python 風格的{" "}
          <C>balance_of</C>。
        </P>
      </Section>

      <Section title="縮寫、數字與標點符號">
        <P>
          縮寫和數字的切分方式與大多數命名函式庫相同。縮寫會成為一個單字，所以在 camelCase 和 PascalCase
          中只會有一個大寫字母：
        </P>
        <Table
          caption="縮寫、數字與標點符號的切分方式"
          head={["輸入", "camelCase", "snake_case", "原因"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "結尾的縮寫成為一個單字"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "同上：縮寫在首字母之後轉成小寫"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "一串大寫字母在下一個首字母大寫的單字之前結束"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "同上，縮寫位於中間"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "數字後面接大寫字母時開始新的單字"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "字母後面的數字留在同一個單字中"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "句點不是分隔符號"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "撇號會被保留"],
          ]}
        />
        <P>
          句點和撇號不是分隔符號。如果它們應該切分單字，請先把它們換成空格。標題格式會把每個單字的其餘部分轉成小寫，所以{" "}
          <C>getUserID</C> 會變成 <C>Getuserid</C>，而 <C>iPhone 15 pro</C> 會變成{" "}
          <C>Iphone 15 Pro</C>。
        </P>
        <P>
          帶有重音符號的字母也能正常運作，因為本工具使用 JavaScript 支援 Unicode 的大小寫函式：
          <C>café au lait</C> 會變成 <C>caféAuLait</C> 和 <C>CAFÉ_AU_LAIT</C>
          。大小寫邊界適用於任何文字系統的字母，所以 <C>étatCivil</C> 會變成 <C>état_civil</C>。
        </P>
        <P>
          多行輸入會逐行轉換，結果也會保留換行，所以你可以貼上一份名稱清單，一次全部轉換。空白行會維持空白。
          <C>user id</C>、<C>XMLHttpRequest</C> 和 <C>balanceOf</C> 這三行，在 snake_case 中會變成{" "}
          <C>user_id</C>、<C>xml_http_request</C> 和 <C>balance_of</C>，仍然是一行一個。
        </P>
      </Section>

      <Section title="各語言的命名慣例">
        <P>
          大多數風格指南是依名稱的種類，而不是依專案來決定大小寫格式。有兩份值得了解：
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            Solidity 風格指南
          </Ext>{" "}
          對合約、事件和結構使用 CapWords（PascalCase），對函式和變數使用 mixedCase（camelCase），對常數則使用
          UPPER_CASE_WITH_UNDERSCORES。
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext> 對 Python
          的函式和變數使用 snake_case，對類別使用 CapWords。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>所有轉換都是在你的瀏覽器中進行的字串操作。本工具不會用你的文字發出任何網路請求，也不會儲存它。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            用{" "}
            <ToolLink id="slug-generator" locale="zh-Hant">
              Slug 產生器
            </ToolLink>{" "}
            從標題產生 URL 安全的 slug。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="text-analyzer" locale="zh-Hant">
              文字分析器
            </ToolLink>{" "}
            計算單字與字元數。
          </Item>
          <Item>
            用{" "}
            <ToolLink id="function-selector" locale="zh-Hant">
              函式選擇器
            </ToolLink>{" "}
            工具取得重新命名後的 Solidity 函式的選擇器。改變函式名稱的大小寫，就會改變它的選擇器。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 camelCase 轉換成 snake_case？",
      answer:
        "把名稱貼到「輸入文字」中，然後複製 snake_case 的結果。本工具會在小寫字母後面接大寫字母的位置切分單字，所以 balanceOf 會變成 balance_of。",
    },
    {
      question: "camelCase 和 PascalCase 有甚麼不同？",
      answer:
        "兩者都是不加分隔符號地組合單字，並將每個單字首字母大寫。camelCase 讓第一個單字保持小寫（userProfileData），PascalCase 則連第一個單字也大寫（UserProfileData）。",
    },
    {
      question: "像 XMLHttpRequest 這樣的縮寫是怎麼切分的？",
      answer:
        "一串大寫字母算是一個單字，當最後一個大寫字母是某個小寫單字的開頭時，這串字母會在它之前結束。XMLHttpRequest 在 snake_case 中會變成 xml_http_request，在 camelCase 中會變成 xmlHttpRequest，而 getUserID 會變成 get_user_id。",
    },
    {
      question: "標題格式是否遵循 AP 或 Chicago 規則？",
      answer:
        "不是。它會把每個以空格分隔的單字首字母大寫，包括短字，並把每個單字的其餘部分轉成小寫。",
    },
  ],
};
