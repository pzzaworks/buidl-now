import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SQL 格式化工具：讓每個子句各自獨立成行",
  features: [
    "支援標準 SQL、PostgreSQL、MySQL、MariaDB、SQLite、SQL Server、Oracle PL/SQL、BigQuery、Snowflake 等多種方言的查詢格式化",
    "每個子句從新的一行開始，內容以 2 個空格縮排",
    "SQL 關鍵字轉為大寫，並讓 LEFT JOIN 這類多字關鍵字保持在一起",
    "字串常值、加引號的識別碼與註解完全依原樣保留",
    "回報所選方言無法讀取的查詢",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="格式化 SQL 查詢">
        <P>
          在 <strong>SQL 方言</strong> 中選擇你的資料庫，把查詢貼到{" "}
          <strong>SQL 輸入</strong>，然後按 <strong>格式化 SQL</strong>。結果會出現在{" "}
          <strong>格式化後的 SQL</strong> 中並附有複製按鈕；<strong>重設</strong>{" "}
          會清空兩個欄位。來自日誌或 ORM 的單行查詢，一眼就能看懂：
        </P>
        <Pre label="SQL 輸入">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="格式化後的 SQL">{`
SELECT
  status,
  count(*) AS total
FROM
  orders
GROUP BY
  status
HAVING
  count(*) > 5
ORDER BY
  total DESC
`}</Pre>
      </Section>

      <Section title="格式化工具會做甚麼">
        <P>
          格式化由開源的{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>{" "}
          函式庫完成，它會先依照所選方言的規則把查詢切分成 token，然後才調整任何空白。
        </P>
        <List>
          <Item>
            每個子句關鍵字（<C>SELECT</C>、<C>FROM</C>、<C>WHERE</C>、<C>GROUP BY</C>、
            <C>ORDER BY</C> 等）都會從新的一行開始，子句的內容以兩個空格縮排，每行一個欄位或條件。
          </Item>
          <Item>
            <C>AS</C>、<C>DESC</C> 和 <C>TRUE</C> 這類關鍵字會轉為大寫。像 <C>count</C>{" "}
            這樣的函式名稱，以及你的資料表和欄位名稱，都會保留原本的大小寫。
          </Item>
          <Item>JOIN 會和它的條件保持在同一行，簡短的清單維持在行內，子查詢則會在括號內縮排：</Item>
        </List>
        <Pre label="格式化後的 SQL">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="格式化後的 SQL">{`
SELECT
  name,
  (
    SELECT
      count(*)
    FROM
      orders o
    WHERE
      o.user_id = u.id
  ) AS orders
FROM
  users u
`}</Pre>
        <P>
          以 <C>;</C>{" "}
          分隔的多個陳述式會依序格式化，彼此之間以一個空行隔開。SQL 關鍵字不分大小寫，所以轉成大寫對資料庫來說沒有任何影響；可參考例如{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            PostgreSQL lexical structure
          </Ext>{" "}
          文件。
        </P>
      </Section>

      <Section title="字串與註解不會被更動">
        <P>
          字串常值、加引號的識別碼和註解都是單一 token，所以其中的單字和逗號永遠不會被轉成大寫或拆開。與{" "}
          <C>{`'where are you, and why'`}</C> 比較的查詢，會原封不動地保留這個值：
        </P>
        <Pre label="格式化後的 SQL">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          <C>--</C> 單行註解會保留它的換行，因此它後面的程式碼在下一行仍然有效：
        </P>
        <Pre label="SQL 輸入">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="格式化後的 SQL">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="選擇方言">
        <P>
          各資料庫為識別碼加引號和撰寫佔位符的方式不同，所以請選擇查詢原本所針對的方言。
          <strong>標準 SQL</strong> 接受 <C>?</C> 佔位符，但不接受 PostgreSQL 的編號式{" "}
          <C>$1</C>；選擇 <strong>PostgreSQL</strong> 時，
          <C>select * from t where id = $1 and x = ?</C> 會格式化成：
        </P>
        <Pre label="格式化後的 SQL">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          像 <C>`name`</C> 這樣的 MySQL 反引號識別碼，以及像 <C>[name]</C>{" "}
          這樣的 SQL Server 方括號識別碼，都能在各自的方言中正常運作。佔位符會原樣保留，所以你可以先格式化 ORM 查詢，之後再代入數值。
        </P>
      </Section>

      <Section title="錯誤">
        <P>
          當所選方言無法讀取查詢時，工具會顯示附有行號與欄號的錯誤，而不是結果。在{" "}
          <strong>標準 SQL</strong> 中，上面那個 <C>$1</C> 查詢會得到：
        </P>
        <Pre label="錯誤">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          未閉合的字串或括號也會以同樣方式回報。不過，格式化工具並不是驗證器：它只檢查排版查詢所需的部分，所以缺少資料表名稱或含有未知欄位的查詢仍然可以被格式化。請在你的資料庫中執行查詢來檢查它。
        </P>
      </Section>

      <Section title="預設保護隱私">
        <P>
          格式化在你的瀏覽器中執行。查詢不會傳送到伺服器、不會被執行，也不會被儲存，所以其中的資料表名稱、欄位名稱和數值都會留在你的電腦上。
        </P>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hant">
              JSON 格式化工具
            </ToolLink>
            ：處理以 JSON 回傳的查詢結果。
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="zh-Hant">
              CSV 轉 JSON
            </ToolLink>
            ：處理匯出的結果集。
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="zh-Hant">
              文字比對器
            </ToolLink>
            ：將格式化後的查詢與原始查詢比對。
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="zh-Hant">
              Epoch 時間戳記轉換器
            </ToolLink>
            ：處理時間戳欄位。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何格式化 SQL 查詢？",
      answer:
        "選擇 SQL 方言、貼上查詢，然後按「格式化 SQL」。SELECT、FROM、WHERE、GROUP BY 和 ORDER BY 等每個子句都會從新的一行開始，其內容以兩個空格縮排，關鍵字則轉為大寫。",
    },
    {
      question: "SQL 格式化工具會驗證我的查詢嗎？",
      answer:
        "只會部分驗證。所選方言無法讀取的查詢，例如未閉合的字串或括號，或是來自其他資料庫的語法，會連同行號與欄號一起回報。缺少的資料表、未知的欄位以及其他資料庫才會發現的錯誤則不會檢查。",
    },
    {
      question: "格式化會改變查詢的行為嗎？",
      answer:
        "不會。只有空白與關鍵字的大小寫會改變。字串常值、加引號的識別碼和註解都完全依原樣保留，而 -- 單行註解會保留它的換行，所以它後面的程式碼不會被註解掉。",
    },
    {
      question: "支援哪些 SQL 方言？",
      answer:
        "標準 SQL、PostgreSQL、MySQL、MariaDB、SQLite、SQL Server（T-SQL）、Oracle PL/SQL、BigQuery、Snowflake、Amazon Redshift、DuckDB、Spark SQL、Trino / Presto、Hive 與 Db2。請選擇查詢原本所針對的方言，這樣它的識別碼、佔位符和關鍵字才能被正確辨識。",
    },
  ],
};
