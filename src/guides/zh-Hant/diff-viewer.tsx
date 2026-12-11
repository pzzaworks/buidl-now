import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Diff 檢視器：逐行比較兩段文字",
  features: [
    "逐行差異比較，兩個版本都附行號",
    "逐字差異比較，並以行內醒目標示",
    "新增、刪除與未變更的計數",
    "一鍵對調原始文字與修改後文字",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="比較同一段文字的兩個版本">
        <P>
          把舊版本貼到<strong>原始文字</strong>，新版本貼到
          <strong>修改後文字</strong>。在<strong>差異模式</strong>中，保留
          <strong>逐行</strong>（預設）或改選<strong>逐字</strong>，然後按下
          <strong>比較</strong>。<strong>對調</strong>會交換兩邊的輸入，
          <strong>重設</strong>會清除所有內容。結果一旦顯示在畫面上，<strong>對調</strong>
          與模式按鈕就會立即重新計算，所以結果永遠與輸入內容及所選模式一致。
        </P>
        <P>
          結果分成兩部分。<strong>統計</strong>會計算新增、刪除與未變更的項目數（逐行模式下是行數，逐字模式下是字數）。<strong>差異</strong>
          則顯示合併後的檢視：新增的內容以綠色顯示，移除的內容以紅色顯示，其餘照原樣呈現。
        </P>
        <P>
          在逐行模式下，每一列有四欄：原始文字中的行號、修改後文字中的行號、<C>+</C> 或 <C>-</C> 標記，以及該行內容。以下是一個小型設定檔，其中一個值被修改，並在結尾新增了一行：
        </P>
        <Table
          caption="兩個設定檔的逐行差異"
          head={["原始", "修改後", "", "行內容"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          這組檔案的統計結果為<strong>新增：2</strong>、
          <strong>刪除：1</strong>、<strong>未變更：2</strong>。
        </P>
      </Section>

      <Section title="差異的計算方式">
        <P>
          本工具會找出兩段輸入的{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            最長共同子序列
          </Ext>
          （LCS）：也就是以相同順序同時出現在兩邊的最大一組行（或詞元）。原始文字中不屬於它的部分都是刪除，修改後文字中不屬於它的部分都是新增。這與經典 Unix{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext>{" "}
          背後的概念相同。
        </P>
        <P>閱讀輸出結果時，有幾個值得了解的影響：</P>
        <List>
          <Item>
            沒有「已修改的行」這種類型。被修改的行會顯示為一行移除，接著一行新增，就像上面的 <C>port=8080</C> 與 <C>port=9090</C>。
          </Item>
          <Item>
            每一行都以完全相同的字串進行比較。大小寫、縮排與行尾空格都算數，所以 <C>x</C> 與後面接兩個空格的 <C>x</C> 會得到一個刪除與一個新增。
          </Item>
          <Item>
            LCS 表格中每一對行都佔一格，所以運算量會隨兩邊行數的乘積成長。幾千行的檔案沒問題；非常大的檔案會讓頁面變慢。
          </Item>
        </List>
      </Section>

      <Section title="逐行與逐字的差別">
        <P>
          <strong>逐行</strong>適合程式碼、設定檔、CSV，以及任何以行為變更單位的內容。兩邊都會有行號，方便你在編輯器中找到變更的位置。
        </P>
        <P>
          <strong>逐字</strong>會依連續的空白字元把兩段文字切開，再比較切出來的詞元，所以適合一般文章、commit 訊息與單一長行。結果是一整段文字：移除的字以紅色加刪除線顯示，新增的字以綠色顯示。拿 <C>the quick brown fox</C> 與 <C>the quick red fox</C> 比較，會把{" "}
          <C>brown</C> 標為移除，<C>red</C> 標為新增。
        </P>
        <P>
          統計只計算單字。上述範例會顯示<strong>新增：1</strong>、
          <strong>刪除：1</strong> 與<strong>未變更：3</strong>，也就是 <C>the</C>、
          <C>quick</C> 與 <C>fox</C>。字與字之間的空白仍然會被比較並保留在輸出中，所以單純的間距變化會被標示出來，但不會增加任何計數：以一個空格分隔的{" "}
          <C>a</C> 與 <C>b</C>，對上以兩個空格分隔的相同單字，會顯示 0 個新增、0 個刪除與 2 個未變更。逐字模式不顯示行號。若要比較字元層級的差異，例如雜湊或 ID 中錯了一個字母，請使用{" "}
          <ToolLink id="text-comparer" locale="zh-Hant">文字比對器</ToolLink>的字元模式。
        </P>
      </Section>

      <Section title="邊界情況與意外狀況">
        <List>
          <Item>
            <strong>結尾換行。</strong>輸入會以換行切分，所以以換行結尾的文字會多出一個空白的最後一行。拿 <C>a</C>、<C>b</C> 加上結尾換行，與沒有結尾換行的同樣兩行比較，會顯示一個刪除：空白的第 3 行。
          </Item>
          <Item>
            <strong>其中一邊是空的。</strong>空的方塊沒有任何行。原始文字為空、修改後文字為{" "}
            <C>hello</C> 時，只會得到一個新增，其他甚麼都沒有。
          </Item>
          <Item>
            <strong>換行字元。</strong>瀏覽器會把文字方塊中的換行統一轉為 LF，所以使用 Windows CRLF 換行的檔案與使用 Unix LF 換行的同一個檔案會被視為完全相同。若要檢查換行字元，請在命令列使用 <C>git diff</C> 或 <C>file</C>。
          </Item>
          <Item>
            <strong>比較後再編輯。</strong>在任一方塊中輸入文字不會更新結果；請再按一次<strong>比較</strong>。<strong>對調</strong>與模式按鈕則會更新結果：把 <C>a</C> 對上 <C>a</C>、<C>b</C> 的比較對調後，一個新增會變成一個刪除。
          </Item>
          <Item>
            <strong>格式造成的雜訊。</strong>重新格式化的 JSON 或重新排序的行會顯示成大量變更。請先用
            <ToolLink id="json-formatter" locale="zh-Hant">JSON 格式化工具</ToolLink>把兩邊格式化成相同樣式，用
            <ToolLink id="whitespace-remover" locale="zh-Hant">空白字元移除器</ToolLink>清除多餘的空格，或在順序不重要時用
            <ToolLink id="line-sorter" locale="zh-Hant">行排序器</ToolLink>把兩份清單都排序。
          </Item>
        </List>
      </Section>

      <Section title="在命令列產生相同的差異">
        <P>
          逐行檢視包含的資訊與{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            unified diff
          </Ext>{" "}
          相同。以上面的設定檔為例，<C>diff -u a.conf b.conf</C> 會在兩行檔案標頭之後印出這個區塊：
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git 可以用 <C>--no-index</C> 比較任意兩個檔案，無論是否受版本控制，而{" "}
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> 則能在終端機中提供逐字檢視：
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="隱私與相關工具">
        <P>
          比較完全在你的瀏覽器中執行。你貼上的文字不會被上傳或儲存，所以你可以放心比較私人的設定檔或尚未發布的草稿。
        </P>
        <P>
          若要把兩份清單當成集合來比較（只在 A 中、只在 B 中，或兩者都有的項目），請使用{" "}
          <ToolLink id="list-comparer" locale="zh-Hant">清單比對器</ToolLink>。至於已部署的智慧合約，
          <ToolLink id="bytecode-differ" locale="zh-Hant">位元組碼差異比對器</ToolLink>可以比較編譯後的程式碼。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何比較兩段文字並看出哪裡有變更？",
      answer:
        "把舊版本貼到「原始文字」，新版本貼到「修改後文字」，選擇「逐行」或「逐字」，然後按下「比較」。移除的行或字以紅色顯示，新增的以綠色顯示，「統計」方塊則會計算新增、刪除與未變更的項目數。",
    },
    {
      question: "為甚麼被修改的行會顯示成一個刪除加一個新增？",
      answer:
        "差異是根據兩段文字的最長共同子序列建立的，而兩行之間只有完全相同與不相同兩種結果。被修改的行不會同時存在於兩段文字中，所以它會被列為從原始文字中移除，並在修改後文字中新增。",
    },
    {
      question: "我該用逐行模式還是逐字模式？",
      answer:
        "程式碼、設定檔與資料請用「逐行」，這樣兩個版本都會有行號。一般文章或單一長行請用「逐字」，否則只改了一個字，整行都會被標記為不同。",
    },
    {
      question: "為甚麼差異結果會顯示一個空白行被移除？",
      answer:
        "文字會以換行切分，所以以換行結尾的文字會有一個空白的最後一行，而另一個版本可能沒有。請把其中一邊的結尾換行刪掉，或直接忽略那一列。",
    },
    {
      question: "我的文字會被傳送到伺服器嗎？",
      answer:
        "不會。差異在你的瀏覽器中計算，文字不會被上傳或儲存。",
    },
  ],
};
