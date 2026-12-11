import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "GraphQL フォーマッター：クエリとスキーマをインデント",
  features: [
    "GraphQL のクエリ、ミューテーション、フラグメント、スキーマ定義を Prettier で整形",
    "フィールドを 1 行に 1 つずつ、階層ごとにスペース 2 つでインデント",
    "文字列と # コメントは書かれたとおりに保持",
    "構文エラーを行と列つきで表示",
    "ワンクリックで結果をコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="GraphQL クエリを整形する">
        <P>
          クエリ、ミューテーション、サブスクリプション、フラグメント、スキーマを<strong>GraphQL クエリ / スキーマ</strong>に貼り付け、<strong>GraphQL を整形</strong>を押します。結果はコピーボタンつきで<strong>整形済み GraphQL</strong>{" "}
          として表示され、<strong>リセット</strong>を押すと両方のフィールドが空になります。特に役立つのは、ネットワークログ、cURL コマンド、JSON のリクエストボディからコピーした 1 行のクエリです：
        </P>
        <Pre label="入力">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="GraphQL を整形">{`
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

      <Section title="フォーマッターが変えるもの">
        <P>
          ツールはドキュメントを解析し、<Ext href="https://prettier.io/docs/">Prettier</Ext>{" "}
          の GraphQL プリンターで出力し直します。そのため、レイアウトはクエリの入力のされ方ではなく、クエリの構造で決まります：
        </P>
        <List>
          <Item>
            選択セットの各フィールドは、入力でスペース、改行、
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              意味を持たないカンマ
            </Ext>
            のどれで区切られていても、それぞれ 1 行に置かれます。
          </Item>
          <Item>波かっこの階層ごとにスペース 2 つでインデントされます。</Item>
          <Item>
            引数と変数定義は、80 文字に収まる間は間に <C>, </C>{" "}
            を挟んで 1 行にまとめられ、収まらない場合はそれぞれ 1 行ずつになります。
          </Item>
          <Item>
            コロンの後にはスペースが 1 つ入り、開き波かっこの前にもスペースが 1 つ入ります。
          </Item>
        </List>
        <Pre label="入力">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="GraphQL を整形">{`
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
          文字列の値とコメントは書かれたとおりに保持されます。文字列の中のコロンやカンマは値の一部であり、<C>#</C>{" "}
          コメントは独立した行、または書かれていた行の末尾にそのまま残ります：
        </P>
        <Pre label="入力">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="GraphQL を整形">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="GraphQL を整形">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="構文エラー">
        <P>
          GraphQL の構文として正しくないドキュメントは整形されません。代わりに、エラーが問題を行と列つきで示します。たとえば書きかけの <C>{"query { user {"}</C>{" "}
          では <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C>、閉じ波かっこが余分な場合は <C>{'Syntax Error: Unexpected "}". (1:32)'}</C>{" "}
          と表示されます。<C>{"posts(first: 5) { title }"}</C>{" "}
          のようなフィールドの選択だけのものもドキュメントではありません。先に <C>{"query { ... }"}</C>{" "}
          で囲んでください。
        </P>
        <P>
          ツールがチェックするのは構文だけです。スキーマは知らないので、綴りを間違えたフィールドや足りない引数があっても警告なしに整形されます。クエリをスキーマに照らしてチェックするのはサーバーや GraphQL IDE の役割です。
        </P>
      </Section>

      <Section title="GraphQL ドキュメントの概要">
        <P>
          <Ext href="https://spec.graphql.org/October2021/">GraphQL 仕様</Ext>は、このツールで整形できる 2 種類のドキュメントを定義しています。実行可能ドキュメントはオペレーションとフラグメントを含みます。スキーマ定義言語（SDL）は、サーバーが公開する型を記述します。
        </P>
        <Table
          caption="よく使われる GraphQL のキーワード"
          head={["キーワード", "種類", "用途"]}
          rows={[
            [<C key="k">query</C>, "オペレーション", "データを読み取る。匿名クエリではキーワードを省略可能"],
            [<C key="k">mutation</C>, "オペレーション", "データを変更して結果を返す"],
            [<C key="k">subscription</C>, "オペレーション", "イベントの発生に合わせて結果のストリームを受け取る"],
            [<C key="k">fragment</C>, "実行可能", "...Name で展開する、再利用可能な選択セット"],
            [<C key="k">type</C>, "スキーマ", "フィールドを持つオブジェクト型"],
            [<C key="k">input</C>, "スキーマ", "引数として使うオブジェクト型"],
            [<C key="k">enum</C>, "スキーマ", "許可される値の固定されたセット"],
            [<C key="k">interface</C>, "スキーマ", "複数のオブジェクト型が共有するフィールド"],
          ]}
        />
        <P>スキーマ定義も、選択セットと同じくフィールドが 1 行に 1 つずつ置かれます：</P>
        <Pre label="GraphQL を整形">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          整形はブラウザ内で実行されます。このツールはクエリを GraphQL エンドポイントにもほかのどこにも送信せず、保存もしません。そのため、ID、引数に含まれるトークン、内部のフィールド名を含むクエリもデバイスの外に出ません。
        </P>
      </Section>

      <Section title="関連ツール">
        <P>
          GraphQL のレスポンスは JSON です。
          <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>で整形し、<ToolLink id="json-path" locale="ja">JSON パスファインダー</ToolLink>でネストしたフィールドを取り出せます。データベースのクエリには{" "}
          <ToolLink id="sql-formatter" locale="ja">SQL フォーマッター</ToolLink>を、リゾルバーのコードには{" "}
          <ToolLink id="js-formatter" locale="ja">JavaScript/TypeScript フォーマッター</ToolLink>を使ってください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "GraphQL クエリをオンラインで整形するには?",
      answer:
        "クエリを入力欄に貼り付け、「GraphQL を整形」を押します。ツールがクエリを解析し、フィールドを 1 行に 1 つずつ、階層ごとにスペース 2 つでインデントして出力します。結果はコピーできます。",
    },
    {
      question: "引数が 1 行にまとまっているのはなぜですか?",
      answer:
        "引数と変数定義は、行が 80 文字に収まる間は 1 行にまとめられます。それより長いリストは、引数を 1 行に 1 つずつ置く形に分割されます。",
    },
    {
      question: "GraphQL フォーマッターはクエリを検証しますか?",
      answer:
        "構文はチェックします。無効なドキュメントでは、結果の代わりに行と列つきのエラーが表示されます。スキーマに照らしたフィールドや引数のチェックは行わないので、それには GraphQL サーバーや IDE を使ってください。",
    },
    {
      question: "フォーマッターがクエリの内容を変えることはありますか?",
      answer:
        "変わるのはレイアウトだけです。文字列、コメント、名前、値は書かれたとおりに保持されるので、整形後のクエリは元のクエリとまったく同じ意味になります。",
    },
    {
      question: "GraphQL クエリはどこかに送信されますか?",
      answer:
        "いいえ。クエリはブラウザ内で整形され、GraphQL サーバーに送信されることも、保存されることもありません。",
    },
  ],
};
