import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "GraphQL 格式化工具：縮排 query 與 schema",
  features: [
    "以 Prettier 格式化 GraphQL query、mutation、fragment 與 schema 定義",
    "每行一個欄位，每一層縮排 2 個空格",
    "字串與 # 註解完全照原樣保留",
    "回報語法錯誤時附上行號與欄號",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="格式化 GraphQL query">
        <P>
          把 query、mutation、subscription、fragment 或 schema 貼到<strong>GraphQL 查詢 / 結構描述</strong>
          ，然後按下<strong>格式化 GraphQL</strong>。結果會顯示在附有複製按鈕的<strong>格式化後的 GraphQL</strong>
          中，<strong>重設</strong>則會清除兩個欄位。它最適合處理從網路紀錄、cURL 指令或 JSON 請求主體複製來的單行 query：
        </P>
        <Pre label="輸入">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="格式化 GraphQL">{`
query GetUser($id: ID!) {
  user(id: $id) {
    name
    email
    posts(first: 5) {
      title
    }
  }
}
`}</Pre>
      </Section>

      <Section title="格式化工具會改變甚麼">
        <P>
          工具會解析文件，再用 <Ext href="https://prettier.io/docs/">Prettier</Ext> 的 GraphQL
          printer 重新輸出，所以版面取決於 query 的結構，而不是原本的輸入方式：
        </P>
        <List>
          <Item>
            selection set 中的每個欄位都獨佔一行，不論輸入是用空格、換行還是{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">無意義的逗號</Ext>{" "}
            分隔；
          </Item>
          <Item>每一層大括號縮排 2 個空格；</Item>
          <Item>
            引數與變數定義在 80 個字元以內時維持在同一行，彼此以 <C>, </C> 分隔，超過時則每個各佔一行；
          </Item>
          <Item>冒號後面加一個空格，左大括號前面加一個空格。</Item>
        </List>
        <Pre label="輸入">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="格式化 GraphQL">{`
query Search(
  $term: String!
  $first: Int = 10
  $after: String
  $orderBy: SearchOrder
) {
  search(term: $term, first: $first, after: $after, orderBy: $orderBy) {
    id
  }
}
`}</Pre>
        <P>
          字串值與註解會照原樣保留。字串中的冒號或逗號是值的一部分，<C>#</C>{" "}
          註解則維持在自己的一行，或留在原本所在那一行的結尾：
        </P>
        <Pre label="輸入">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="格式化 GraphQL">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="格式化 GraphQL">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="語法錯誤">
        <P>
          不符合 GraphQL 語法的文件不會被格式化，而是會顯示錯誤，並指出問題所在的行號與欄號，例如未完成的{" "}
          <C>{"query { user {"}</C> 會得到 <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C>
          ，多出一個右大括號則會得到 <C>{'Syntax Error: Unexpected "}". (1:32)'}</C>。單獨的欄位選取，例如{" "}
          <C>{"posts(first: 5) { title }"}</C>，也不是文件；請先用 <C>{"query { ... }"}</C> 包起來。
        </P>
        <P>
          工具只檢查語法。它不知道你的 schema，所以拼錯的欄位或缺少的引數會在沒有任何警告的情況下被格式化。依 schema
          檢查 query 是你的伺服器或 GraphQL IDE 的工作。
        </P>
      </Section>

      <Section title="GraphQL 文件簡介">
        <P>
          <Ext href="https://spec.graphql.org/October2021/">GraphQL 規格</Ext>{" "}
          定義了這個工具能格式化的兩種文件。可執行文件包含 operation 與 fragment。Schema 定義語言（SDL）則描述伺服器公開的型別。
        </P>
        <Table
          caption="常見的 GraphQL 關鍵字"
          head={["關鍵字", "種類", "用途"]}
          rows={[
            [<C key="k">query</C>, "Operation", "讀取資料；匿名 query 可以省略這個關鍵字"],
            [<C key="k">mutation</C>, "Operation", "修改資料並回傳結果"],
            [<C key="k">subscription</C>, "Operation", "在事件發生時接收一連串結果"],
            [<C key="k">fragment</C>, "可執行", "可重複使用的 selection set，以 ...Name 展開"],
            [<C key="k">type</C>, "Schema", "帶有欄位的物件型別"],
            [<C key="k">input</C>, "Schema", "用作引數的物件型別"],
            [<C key="k">enum</C>, "Schema", "一組固定的允許值"],
            [<C key="k">interface</C>, "Schema", "多個物件型別共用的欄位"],
          ]}
        />
        <P>Schema 定義和 selection set 一樣，每行一個欄位：</P>
        <Pre label="格式化 GraphQL">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="預設保護隱私">
        <P>
          格式化在你的瀏覽器中執行。工具不會把你的 query 傳送到任何 GraphQL 端點或其他地方，也不會儲存它，所以含有
          ID、引數中的 token 或內部欄位名稱的 query 都會留在你的裝置上。
        </P>
      </Section>

      <Section title="相關工具">
        <P>
          GraphQL 回應是 JSON：可以用{" "}
          <ToolLink id="json-formatter" locale="zh-Hant">
            JSON 格式化工具
          </ToolLink>{" "}
          格式化，再用{" "}
          <ToolLink id="json-path" locale="zh-Hant">
            JSON 路徑查找器
          </ToolLink>{" "}
          取出巢狀欄位。資料庫查詢請使用{" "}
          <ToolLink id="sql-formatter" locale="zh-Hant">
            SQL 格式化工具
          </ToolLink>
          ，resolver 程式碼則使用{" "}
          <ToolLink id="js-formatter" locale="zh-Hant">
            JavaScript 格式化工具
          </ToolLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何在線上格式化 GraphQL query？",
      answer:
        "把 query 貼到輸入欄位並按下「格式化 GraphQL」。工具會解析它，並以每行一個欄位、每層縮排兩個空格的方式輸出，你可以複製結果。",
    },
    {
      question: "為甚麼我的引數都在同一行？",
      answer: "引數與變數定義在該行不超過 80 個字元時會維持在同一行。較長的清單會拆成每行一個引數。",
    },
    {
      question: "GraphQL 格式化工具會驗證我的 query 嗎？",
      answer:
        "它會檢查語法：無效的文件會顯示附有行號與欄號的錯誤，而不是結果。它不會依 schema 檢查欄位或引數；這部分請使用你的 GraphQL 伺服器或 IDE。",
    },
    {
      question: "格式化工具會改變我的 query 嗎？",
      answer: "只會改變版面。字串、註解、名稱與值都照原樣保留，所以格式化後的 query 與原本的意義完全相同。",
    },
    {
      question: "我的 GraphQL query 會被傳送到任何地方嗎？",
      answer: "不會。Query 在你的瀏覽器中格式化，不會被傳送到 GraphQL 伺服器，也不會被儲存。",
    },
  ],
};
