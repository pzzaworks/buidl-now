import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "清單比對：找出兩份清單之間的差異",
  features: [
    "只在清單 1、只在清單 2，以及兩個清單皆有的項目",
    "每行一個項目，前後空格會被去除，空白行會被忽略",
    "每個結果中的重複項目只列出一次",
    "每個結果都有項目計數",
    "一鍵複製每個結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="比較兩份清單">
        <P>
          把一份清單貼到<strong>清單 1</strong>，另一份貼到<strong>清單 2</strong>，每行一個項目，然後按下<strong>比較清單</strong>。你會得到三個結果，各自附有項目計數與複製按鈕：<strong>只在清單 1</strong>、
          <strong>只在清單 2</strong>與<strong>兩個清單皆有</strong>。
        </P>
        <P>規則簡單而精確：</P>
        <List>
          <Item>每一行就是一個項目。行首與行尾的空格與 Tab 會被去除。</Item>
          <Item>空白行會被忽略。</Item>
          <Item>
            比對是完全相符且區分大小寫的：<C>Bob@example.com</C> 與{" "}
            <C>bob@example.com</C> 是不同的項目。
          </Item>
          <Item>
            結果中會移除重複項目。每個結果中的項目只列出一次，順序依照它在所屬清單中第一次出現的位置（兩個清單皆有則依照清單 1 的順序）。
          </Item>
        </List>
        <P>
          比較在你的瀏覽器中執行；本工具不會傳送或儲存你的清單。
        </P>
      </Section>

      <Section title="三個步驟比較兩份清單">
        <List ordered>
          <Item>把第一份清單貼到清單 1，每行一個項目。</Item>
          <Item>把第二份清單貼到清單 2。</Item>
          <Item>
            按下<strong>比較清單</strong>，再用標題旁的複製圖示複製你需要的結果。<strong>重設</strong>會清空兩份清單。
          </Item>
        </List>
      </Section>

      <Section title="只在清單 1、只在清單 2、兩個清單皆有">
        <P>
          這三個結果是基本的集合運算。若 A 是清單 1、B 是清單 2，
          <strong>只在清單 1</strong>就是 A 減 B 的差集，
          <strong>只在清單 2</strong>是 B 減 A，<strong>兩個清單皆有</strong>則是 A 與 B 的交集。兩個「只在」結果合起來就是對稱差集：也就是剛好只出現在其中一份清單中的所有項目。
        </P>
        <Pre label="範例">{`
清單 1：apple, banana, orange（每行一個）
清單 2：banana, grape, orange

只在清單 1（1）：apple
只在清單 2（1）：grape
兩個清單皆有（2）：banana, orange
`}</Pre>
        <P>
          在文氏圖中，<C>apple</C> 只在左邊的圓內，<C>grape</C> 只在右邊的圓內，而 <C>banana</C> 與 <C>orange</C> 位於重疊的部分。
        </P>
      </Section>

      <Section title="常見用途">
        <P>
          典型的工作包括：找出哪些電子報訂閱者沒有出現在 CRM 匯出資料中、哪些 SKU 出現在倉庫報表中卻不在商店裡，或是在兩次匯出之間有哪些使用者名稱加入或離開了某個群組。以下是一份帶有常見雜亂情況的電子郵件清單，包括多餘的空格、重複項目與不同的大小寫：
        </P>
        <Pre label="電子郵件清單">{`
清單 1：
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

清單 2：
bob@example.com
carol@example.com
dave@example.com

只在清單 1（2）：alice@example.com, Bob@example.com
只在清單 2（2）：bob@example.com, dave@example.com
兩個清單皆有（1）：carol@example.com
`}</Pre>
        <P>
          縮排的重複項目 <C>alice@example.com</C> 會被去除空格並只列出一次，但{" "}
          <C>Bob@example.com</C> 與 <C>bob@example.com</C> 因為大小寫不同而不相符。修正方法請見下方的技巧。
        </P>
        <SubSection title="比較 Excel 或 Google 試算表的欄">
          <P>
            在試算表中選取一欄，複製後貼到清單 1；再對另一欄做同樣的動作，貼到清單 2。每個儲存格都會成為獨立的一行，而且因為每一行都會被去除前後空白，Windows 的換行字元也能正確處理。請一次只複製一欄：如果你複製了多欄，每一列會被貼成一行、儲存格之間以 Tab 分隔，整列就會變成單一項目。
          </P>
        </SubSection>
        <SubSection title="比較錢包位址清單">
          <P>
            拿許可名單與代幣持有人或空投領取者比較，做法也相同，只有一個要注意的地方。以太坊位址經常以大小寫混合的{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55 校驗碼</Ext>格式書寫，而許多匯出資料使用的是小寫。<C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> 與它的小寫形式是同一個位址，但文字不同，所以不會相符。請先用
            <ToolLink id="case-converter" locale="zh-Hant">大小寫轉換器</ToolLink>把兩份清單都轉成小寫。若要檢查或產生單一位址的校驗碼形式，請使用
            <ToolLink id="address-checksum" locale="zh-Hant">位址校驗和</ToolLink>工具。
          </P>
        </SubSection>
      </Section>

      <Section title="取得乾淨結果的技巧">
        <Table
          caption="常見問題與解決方法"
          head={["問題", "解決方法"]}
          rows={[
            [
              "同一個項目大小寫不同",
              <>
                先<ToolLink id="case-converter" locale="zh-Hant">統一兩份清單的大小寫</ToolLink>
              </>,
            ],
            [
              "以逗號分隔、寫在同一行的清單",
              "先在編輯器中把每個逗號換成換行；整行會被視為一個項目",
            ],
            [
              "需要依字母順序排列的結果",
              <>
                把結果貼到<ToolLink id="line-sorter" locale="zh-Hant">行排序器</ToolLink>
              </>,
            ],
            [
              "單一清單內的重複項目",
              <>
                結果已經去除重複；若要清理單一清單，請使用
                <ToolLink id="remove-duplicates" locale="zh-Hant">移除重複</ToolLink>
              </>,
            ],
          ]}
        />
        <P>
          只有行首與行尾的空格會被去除。項目內部的空格仍然算數，所以含兩個空格的{" "}
          <C>New  York</C> 與 <C>New York</C> 不相符。
        </P>
      </Section>

      <Section title="清單比對與文字比對的差別">
        <P>
          清單比對會忽略順序與位置：它只在乎某個項目是否存在於另一份清單中。這正是你處理電子郵件、ID 或位址這類集合時需要的。當順序很重要時，例如同一份文件、合約或設定檔的兩個版本，請使用
          <ToolLink id="text-comparer" locale="zh-Hant">考慮順序的文字比對工具</ToolLink>
          ，它會在原位醒目標示新增與移除的字詞或字元。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何比較兩份清單並找出差異？",
      answer:
        "把每份清單貼到各自的方塊中，每行一個項目，然後按下「比較清單」。「只在清單 1」與「只在清單 2」會顯示另一份清單中沒有的項目，各自附有計數與複製按鈕。",
    },
    {
      question: "如何找出兩份清單都有的項目？",
      answer:
        "按下「比較清單」後，「兩個清單皆有」結果會依照清單 1 的順序，把同時出現在兩份清單中的每個項目各列出一次。這就是兩份清單的交集。",
    },
    {
      question: "比較會區分大小寫嗎？",
      answer:
        "會。項目必須完全相符，所以 Apple 與 apple 是不同的。如果大小寫不重要，請先用大小寫轉換器把兩份清單轉成相同的大小寫。",
    },
    {
      question: "可以比較以逗號分隔的清單嗎？",
      answer:
        "無法直接比較：每一行就是一個項目，所以以逗號分隔的一行會被視為單一項目。請先把逗號換成換行，例如使用編輯器的尋找與取代功能。",
    },
    {
      question: "如何在線上比較兩個 Excel 欄？",
      answer:
        "從 Excel 或 Google 試算表複製一欄並貼到清單 1，再把另一欄貼到清單 2，然後按下「比較清單」。每個儲存格會成為一行；請一次只複製一欄，因為多欄的一列會被視為單一項目。",
    },
    {
      question: "重複項目會被移除嗎？",
      answer:
        "會，在結果中會。如果某個項目在一份清單中出現多次，它在所屬的結果中只會列出一次。你的輸入內容不會被更改。",
    },
  ],
};
