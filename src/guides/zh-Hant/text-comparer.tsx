import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "文字比對：找出兩段文字之間的差異",
  features: [
    "適用於一般文章、電子郵件與合約的字詞層級差異比較",
    "適用於 ID、雜湊與單一字母拼字錯誤的字元層級差異比較",
    "新增的文字以綠色醒目標示，移除的文字以紅色加刪除線顯示",
    "新增、刪除與未變更的計數",
    "在你的瀏覽器中執行，不需要帳號",
  ],
  body: (
    <>
      <Section title="線上比對兩段文字">
        <P>
          把原始文字貼到第一個方塊（<strong>原始文字</strong>），把修改後的版本貼到第二個方塊（<strong>修改後的文字</strong>），選擇
          <strong>字詞層級</strong>或<strong>字元層級</strong>，然後按下
          <strong>比較文字</strong>。結果會把兩個版本合併成一份顯示：新增的文字以綠色顯示，移除的文字以紅色加刪除線顯示，其餘部分保持不變。結果上方的三個計數器會顯示新增、刪除與未變更部分的數量。
        </P>
        <P>
          它完全免費，不需要帳號，而且比較是在你的瀏覽器中執行：本工具不會傳送或儲存你貼上的文字。
        </P>
      </Section>

      <Section title="如何比對兩段文字">
        <List ordered>
          <Item>把原始文字貼到<strong>原始文字</strong>。</Item>
          <Item>把修改後的文字貼到<strong>修改後的文字</strong>。</Item>
          <Item>
            選擇<strong>字詞層級</strong>（預設）或<strong>字元層級</strong>。
          </Item>
          <Item>
            按下<strong>比較文字</strong>。如果之後切換了模式，請再按一次以重新計算。
          </Item>
          <Item>
            查看<strong>差異</strong>方塊（綠色代表新增，紅色加刪除線代表移除），以及<strong>新增</strong>、<strong>刪除</strong>與
            <strong>未變更</strong>計數器。
          </Item>
        </List>
      </Section>

      <Section title="字詞、字元或逐行差異：該用哪一種">
        <P>
          模式決定了一個變更單位是甚麼。請選擇符合你文字結構的模式：
        </P>
        <Table
          caption="各種差異模式及其最適合的用途"
          head={["模式", "最適合", "範例"]}
          rows={[
            ["字詞（本工具）", "一般文章、電子郵件、合約、版本說明", <C key="w">brown fox</C>],
            ["字元（本工具）", "ID、雜湊、單一字母的拼字錯誤、拼寫", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="zh-Hant">逐行（Diff 檢視器）</ToolLink>,
              "原始碼、設定檔、CSV、格式化後的 JSON",
              <C key="l2">one changed line</C>,
            ],
          ]}
        />
        <SubSection title="字詞模式">
          <P>
            字詞模式會把文字切成字詞與連續的空白，再比較這些詞元。被修改的字詞會顯示為舊字詞被移除、新字詞被新增，這也是人們閱讀句子修改的方式。標點符號會黏附在它所屬的字詞上，所以{" "}
            <C>grey.</C> 與 <C>gray.</C> 是兩個不同的字詞。
          </P>
        </SubSection>
        <SubSection title="字元模式">
          <P>
            字元模式一次比較一個字元。當變更發生在字詞內部時請使用它：例如拼字錯誤、發票號碼中的一個數字、雜湊或位址中的一個字母。用在整句文字上可能會很雜亂，因為它也會比對到兩個不同字詞碰巧共有的單一字母。
          </P>
        </SubSection>
        <SubSection title="逐行模式（Diff 檢視器）">
          <P>
            本工具沒有逐行模式。程式碼與設定檔請使用
            <ToolLink id="diff-viewer" locale="zh-Hant">附行號的逐行差異比較</ToolLink>：它會把每一行標記為新增（+）或移除（-），並為兩個版本的行編號，當檔案有數百行而只有少數幾行變更時，這正是你需要的。
          </P>
        </SubSection>
      </Section>

      <Section title="閱讀結果">
        <P>
          綠色文字只存在於修改後的版本中（新增）。紅色加刪除線的文字只存在於原始版本中（刪除）。其他部分都沒有變更，只會出現一次。當某個字詞被替換時，會先顯示被移除的字詞，再顯示新增的字詞。
        </P>
        <P>
          以下是字詞模式的實際範例。下方的 <C>[-x-]</C> 代表紅色加刪除線的文字，<C>{"{+x+}"}</C> 則代表綠色文字：
        </P>
        <Pre label="字詞模式">{`
原始文字：The quick brown fox jumps over the lazy dog.
修改後的文字：The quick red fox jumped over the lazy dog.

結果：The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
統計  新增：2  刪除：2  未變更：15
`}</Pre>
        <P>
          計數器計算的是部分，而不是文字的行數或字元數。在字詞模式下，一個部分就是一個字詞或一段連續的空白，所以 15 個未變更的部分是 7 個字詞加上它們之間的 8 個空格。在字元模式下，每個字元都是一個部分。同樣一組短文字就能顯示兩種模式的差別：
        </P>
        <Pre label="字詞與字元的比較">{`
原始文字：The colour is grey.
修改後的文字：The color is gray.

字詞層級：The [-colour-]{+color+} is [-grey.-]{+gray.+}
字元層級：The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          字詞模式回報兩個被替換的字詞（2 個新增、2 個刪除）。字元模式則精確指出是哪些字母：移除了一個 <C>u</C>，以及一個 <C>e</C> 被換成 <C>a</C>（1 個新增、2 個刪除）。拿像 <C>INV-2024-0042</C> 這樣的 ID 與 <C>INV-2024-0043</C> 比較時，字元模式會顯示 <C>INV-2024-004[-2-]{"{+3+}"}</C>。
        </P>
      </Section>

      <Section title="比對檔案、清單、程式碼與網頁">
        <SubSection title="兩個文字檔">
          <P>
            本工具不會開啟檔案。請在編輯器中開啟每個檔案，複製其內容，再貼到兩個方塊中。這適用於任何純文字格式：.txt、.md、.csv、日誌、字幕。Word 或 PDF 文件則需要先把文字複製出來。
          </P>
        </SubSection>
        <SubSection title="兩份清單（順序不重要）">
          <P>
            文字差異比較會在意順序：同樣的項目換了順序就會顯示為變更。若要找出某份清單中缺少了哪些電子郵件、SKU 或位址，請改用
            <ToolLink id="list-comparer" locale="zh-Hant">清單比對器</ToolLink>。它會傳回只在清單 1、只在清單 2，以及兩個清單皆有的項目。
          </P>
        </SubSection>
        <SubSection title="程式碼與設定檔">
          <P>
            程式碼是以行為單位組織的，所以逐行差異比較更容易審閱。請使用
            <ToolLink id="diff-viewer" locale="zh-Hant">Diff 檢視器</ToolLink>。至於編譯後的智慧合約，
            <ToolLink id="bytecode-differ" locale="zh-Hant">位元組碼差異比對器</ToolLink>會比較 EVM bytecode，並把結尾的編譯器 metadata 分開處理，因為即使邏輯相同，這部分也經常不同。
          </P>
        </SubSection>
        <SubSection title="兩個網頁">
          <P>
            本工具不會擷取 URL。請複製每個頁面上可見的文字（如果你在意標記，則複製頁面原始碼），再把兩個版本貼上。複製兩次部署的原始碼，是找出被修改的 meta 標籤或指令碼的快速方法。
          </P>
        </SubSection>
        <SubSection title="JSON 與 XML">
          <P>
            兩份資料相同的 JSON 或 XML 文件，可能只在間距與換行上有所不同。請先用
            <ToolLink id="json-formatter" locale="zh-Hant">JSON 格式化工具</ToolLink>或
            <ToolLink id="xml-formatter" locale="zh-Hant">XML 格式化工具</ToolLink>處理兩者，讓它們使用相同的版面，再比較格式化後的輸出，最好是在 Diff 檢視器中逐行比較。
          </P>
        </SubSection>
      </Section>

      <Section title="隱私導向的設計：在你的瀏覽器中處理">
        <P>
          比較就是在頁面中執行的一般 JavaScript。本工具不會拿你的文字發出任何網路請求，不會儲存它，也不會建立分享連結，所以你貼上的草稿、合約或客戶資料都不會被傳送到本工具或由它儲存。不需要登入，也不需要安裝任何東西。關閉或重新載入分頁就會清空兩個方塊。
        </P>
      </Section>

      <Section title="比較的運作方式">
        <P>
          本工具會計算兩個詞元清單的{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            最長共同子序列
          </Ext>
          （LCS）：在字詞模式下是字詞與連續空白，在字元模式下則是字元。屬於這個共同子序列的詞元就是未變更的部分。原始文字中不在其中的詞元是刪除，修改後文字中不在其中的詞元則是新增。這與經典{" "}
          <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext> 工具背後的概念相同，只是套用在字詞或字元上，而不是行上。比對是完全相符的，所以大小寫與間距都算數。
        </P>
      </Section>

      <Section title="值得了解的限制">
        <List>
          <Item>
            <strong>大小。</strong>LCS 會填滿一個每對詞元各佔一格的表格，所以運算量會隨兩段文字長度的乘積成長。在字元模式下比較兩段 5,000 字元的文字，大約需要 2,500 萬格。幾頁的文字沒問題；非常大的輸入會變慢，甚至可能讓分頁當掉。字詞模式能處理比字元模式更長的文字。
          </Item>
          <Item>
            <strong>沒有忽略選項。</strong>沒有忽略大小寫或忽略空白的開關：<C>Hello</C> 與 <C>hello</C> 不同，一個空格與兩個空格也不同。請先用
            <ToolLink id="case-converter" locale="zh-Hant">大小寫轉換器</ToolLink>或
            <ToolLink id="whitespace-remover" locale="zh-Hant">空白字元移除器</ToolLink>統一兩段文字。
          </Item>
          <Item>
            <strong>不能合併或儲存。</strong>本工具只顯示差異；它不會合併版本、保留歷史記錄，也不會建立比較結果的連結。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何線上比對兩段文字？",
      answer:
        "把原始文字貼到「原始文字」，把修改後的版本貼到「修改後的文字」，選擇「字詞層級」或「字元層級」，然後按下「比較文字」。新增的文字以綠色顯示，移除的文字以紅色加刪除線顯示，計數器則會顯示新增、刪除與未變更部分的數量。",
    },
    {
      question: "比較時我的文字會被上傳或儲存嗎？",
      answer:
        "不會。比較是以 JavaScript 在你的瀏覽器中執行。本工具不會把你的文字傳送到伺服器，不會儲存它，也不會建立分享連結。",
    },
    {
      question: "字詞比較與字元比較有甚麼差別？",
      answer:
        "字詞模式比較的是完整的字詞，所以被修改的字詞會顯示為一個字詞被移除、一個字詞被新增。字元模式比較的是單一字元，能精確指出被修改的字母或數字，適合 ID、雜湊與拼字錯誤，但用在一般文章上會比較雜亂。",
    },
    {
      question: "可以線上比較兩個檔案嗎？",
      answer:
        "可以，只要貼上它們的內容：開啟每個檔案，複製文字，再貼到兩個方塊中。本工具本身不會上傳或開啟檔案。若是程式碼或設定檔，Diff 檢視器會顯示附行號的逐行差異。",
    },
    {
      question: "如何比較兩份清單並找出缺少的項目？",
      answer:
        "請使用清單比對器，它會忽略順序，並傳回只在清單 1、只在清單 2，以及兩個清單皆有的項目。文字差異比較會在意順序，所以會把重新排序的項目回報為變更。",
    },
    {
      question: "可以比較兩個網頁嗎？",
      answer:
        "無法透過 URL 比較：本工具不會擷取網頁。請複製每個頁面上可見的文字或頁面原始碼，再把兩個版本貼上，就能看出哪裡有變更。",
    },
    {
      question: "有大小限制嗎？",
      answer:
        "沒有固定的上限，但比較時會在你的瀏覽器中建立一個大小等於兩段輸入長度乘積的表格。幾頁的文字可以很快比較完；非常長的輸入，尤其是在字元模式下，會變慢，甚至可能讓分頁當掉。",
    },
    {
      question: "它會忽略大小寫或多餘的空格嗎？",
      answer:
        "不會。比對是完全相符的，所以大小寫或空格數量的變化都會被算成差異。如果這些變化對你來說不重要，請先用大小寫轉換器或空白字元移除器統一兩段文字。",
    },
  ],
};
