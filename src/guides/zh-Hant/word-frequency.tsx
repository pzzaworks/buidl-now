import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "詞頻計數器",
  features: [
    "邊輸入邊計算每個字詞出現的次數",
    "附次數、百分比與長條圖的排名清單",
    "可選擇過濾 119 個常見英文停用字",
    "預設不區分大小寫，也可選擇區分大小寫",
    "最短字詞長度篩選",
    "支援帶重音的字母與任何文字系統",
    "顯示前 1 到 500 個字詞",
  ],
  body: (
    <>
      <Section title="計算詞頻">
        <P>
          把文字貼到 <strong>文字輸入</strong>，統計數字會隨著輸入即時更新。兩個方塊分別顯示{" "}
          <strong>總字詞數</strong> 與 <strong>不重複字詞數</strong>，而 <strong>字詞頻率</strong>{" "}
          清單會依出現次數由多到少排列字詞，每個字詞都附有次數、佔總數的比例，以及以排名第一的字詞為基準縮放的長條。
        </P>
        <P>有四個設定會影響結果：</P>
        <List>
          <Item>
            <strong>顯示前 N 個字詞</strong>：要列出幾列，預設為 25，最多 500。上方的總計永遠涵蓋所有字詞。
          </Item>
          <Item>
            <strong>最短字詞長度</strong>：略過比這個值短的字詞，預設為 1。
          </Item>
          <Item>
            <strong>忽略常見字（the、and、is 等）</strong>，預設開啟：排除 119 個常見的英文停用字。
          </Item>
          <Item>
            <strong>區分大小寫</strong>，預設關閉：關閉時，<C>Cat</C> 與 <C>cat</C>{" "}
            會合併計算並以小寫列出。開啟時，兩者會分開計算，並照原本的寫法列出。
          </Item>
        </List>
      </Section>

      <Section title="計算範例">
        <Pre label="文字">{wordFrequencySample}</Pre>
        <P>使用預設設定時，會得到 16 個總字詞與 12 個不重複字詞：</P>
        <Table
          caption="預設設定下的熱門字詞"
          head={["排名", "字詞", "次數", "比例"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>從這裡可以看出字詞計算方式的幾個重點：</P>
        <List>
          <Item>
            <strong>百分比是以列入計算的字詞為基準。</strong>停用字會先被移除，所以 16 個中的 2 個是 12.5%。取消勾選停用字選項後，
            <C>the</C> 會以 26 個字詞中的 5 個、19.2% 排到第一。
          </Item>
          <Item>
            <strong>同分時保持首次出現的順序。</strong><C>cat</C>、<C>hat</C>、<C>cats</C> 與{" "}
            <C>42</C> 都出現兩次，並依它們首次出現的順序列出。
          </Item>
          <Item>
            <strong>不做詞幹還原。</strong><C>cat</C>、<C>cats</C> 與 <C>cat&apos;s</C>{" "}
            是三個不同的字詞，<C>hat</C> 與 <C>hats</C> 也是。
          </Item>
          <Item>
            <strong>數字也算字詞</strong>，所以 <C>42</C>{" "}
            會出現在清單中。把最短字詞長度提高到 4，就只剩下 <C>cats</C>（2）、<C>cat&apos;s</C>、
            <C>cat-lovers</C>、<C>rule</C> 與 <C>hats</C>：6 個字詞，其中 5 個不重複。
          </Item>
        </List>
      </Section>

      <Section title="字詞的切分方式">
        <P>
          字詞是以 Unicode 斷詞規則找出的，這和瀏覽器在雙擊選取字詞時使用的規則相同。任何文字系統中的字母與數字都屬於字詞，其餘的則是分隔符號。因此：
        </P>
        <List>
          <Item>
            縮寫與所有格會保持完整：<C>cat&apos;s</C>、<C>don&apos;t</C>。
          </Item>
          <Item>
            以連字號連接的複合詞會保持完整：<C>Cat-lovers</C> 是一個字詞，列為{" "}
            <C>cat-lovers</C>。
          </Item>
          <Item>逗號、句號、冒號與雙引號等標點符號永遠不會黏在字詞上。</Item>
          <Item>
            <strong>帶重音的字母與其他文字系統都屬於字詞的一部分。</strong>
            <C>Café naïve résumé café</C> 會得到 <C>café</C>（2）、<C>naïve</C> 與 <C>résumé</C>
            ，<C>Привет мир, привет</C> 則會得到 <C>привет</C>（2）與 <C>мир</C>
            。以獨立組合符號輸入的重音，會與預組字母算作同一個字詞。
          </Item>
        </List>
      </Section>

      <Section title="停用字與大小寫">
        <P>
          停用字是簡短且頻繁出現的字，例如冠詞、代名詞、介系詞與助動詞（<C>the</C>、<C>and</C>、
          <C>is</C>、<C>of</C>、<C>you</C>、<C>would</C>
          ）。把它們過濾掉，可以讓文字中的主題字詞浮上頂端，這通常正是關鍵字檢查與內容分析所需要的。這份清單只有英文。
        </P>
        <P>
          比對停用字時不分大小寫，即使開啟了 <strong>區分大小寫</strong>{" "}
          也一樣，所以句首大寫的 <C>The</C> 會和 <C>the</C>{" "}
          一樣被過濾掉。在上面的範例中，區分大小寫模式下仍然是 16 個字詞、12 個不重複；唯一的差別是{" "}
          <C>Cat-lovers</C> 保留了它的大寫字母。當你需要把名稱或縮寫和一般字詞區分開來時，請開啟區分大小寫。
        </P>
      </Section>

      <Section title="適合的用途">
        <List>
          <Item>找出草稿、README 或版本說明中過度使用的字詞。</Item>
          <Item>檢查登陸頁或文章實際強調了哪些詞彙。</Item>
          <Item>找出貼上的欄位中最常見的值，例如狀態碼、標籤或事件名稱。</Item>
        </List>
        <P>所有處理都在你輸入時於瀏覽器中執行；文字不會被傳送到任何地方，也不會被儲存。</P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="zh-Hant">
              文字分析器
            </ToolLink>
            ，用來計算字元、字詞、句子與行數。
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="zh-Hant">
              移除重複的行
            </ToolLink>
            ，取得清單中不重複的值。
          </Item>
          <Item>
            <ToolLink id="line-sorter" locale="zh-Hant">
              排序行
            </ToolLink>
            ，由 A 到 Z 或由 Z 到 A。
          </Item>
          <Item>
            如果你想對大小寫一致的文字做區分大小寫的計數，可以在計數之前先{" "}
            <ToolLink id="case-converter" locale="zh-Hant">
              轉換文字大小寫
            </ToolLink>
            。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何計算每個字詞出現的次數？",
      answer:
        "把文字貼到輸入欄位。工具會列出每個字詞及其次數與佔總數的百分比，出現最多的排在最前面，並會隨著輸入即時更新。",
    },
    {
      question: "甚麼是停用字？",
      answer:
        "停用字是非常常見的字，例如 the、and、is 與 of。開啟「忽略常見字」時，119 個英文停用字會被排除在次數與百分比之外，讓有意義的字詞更加突出。",
    },
    {
      question: "cat 和 cats 會被算成同一個字詞嗎？",
      answer:
        "不會。本工具不做詞幹還原，所以單數與複數形式、cat's 這類所有格以及其他變化形式都會分開計算。",
    },
    {
      question: "詞頻計數器支援帶重音的字母嗎？",
      answer:
        "支援。字詞是以 Unicode 斷詞規則找出的，所以 café、naïve 以及西里爾字母、希臘字母或其他文字系統中的字詞都會被完整計算。停用字清單只有英文。",
    },
  ],
};
