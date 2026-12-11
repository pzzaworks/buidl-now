import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SQL フォーマッター: 各句を独立した行に",
  features: [
    "標準 SQL、PostgreSQL、MySQL、MariaDB、SQLite、SQL Server、Oracle PL/SQL、BigQuery、Snowflake などのクエリを整形",
    "各句を新しい行から始め、その中身を 2 スペースでインデント",
    "SQL キーワードを大文字にし、LEFT JOIN のような複数語のキーワードはまとめて保持",
    "文字列リテラル、引用符付き識別子、コメントは書いたとおりに保持",
    "選択した方言で読み取れないクエリを報告",
    "ワンクリックで結果をコピー",
    "ブラウザー内で動作",
  ],
  body: (
    <>
      <Section title="SQL クエリを整形する">
        <P>
          <strong>SQL 方言</strong> で使っているデータベースを選び、クエリを{" "}
          <strong>SQL 入力</strong> に貼り付けて <strong>SQL を整形</strong>{" "}
          を押します。結果はコピーボタン付きで <strong>整形された SQL</strong>{" "}
          に表示されます。<strong>リセット</strong>{" "}
          で両方のボックスがクリアされます。ログや ORM から取った 1 行のクエリも、ひと目で読めるようになります:
        </P>
        <Pre label="SQL 入力">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="整形された SQL">{`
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

      <Section title="フォーマッターが行うこと">
        <P>
          整形はオープンソースの{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>{" "}
          ライブラリが行います。このライブラリは、空白を変更する前に、選択した方言のルールに従ってクエリをトークンに分割します。
        </P>
        <List>
          <Item>
            各句のキーワード (<C>SELECT</C>、<C>FROM</C>、<C>WHERE</C>、<C>GROUP BY</C>、{" "}
            <C>ORDER BY</C> など) が行の先頭になり、句の中身は 2 スペースでインデントされ、1 行に 1 つの列または条件が置かれます。
          </Item>
          <Item>
            <C>AS</C>、<C>DESC</C>、<C>TRUE</C> のようなキーワードは大文字になります。<C>count</C>{" "}
            のような関数名や、テーブル名・列名は大文字小文字がそのまま保たれます。
          </Item>
          <Item>
            JOIN はその条件とともに 1 行に収まり、短いリストはインラインのまま、サブクエリは括弧の中でインデントされます:
          </Item>
        </List>
        <Pre label="整形された SQL">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="整形された SQL">{`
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
          <C>;</C>{" "}
          で区切られた複数のステートメントは、間に空行を挟んで順に整形されます。SQL のキーワードは大文字と小文字を区別しないので、大文字にしてもデータベースにとっては何も変わりません。たとえば{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            PostgreSQL の字句構造
          </Ext>{" "}
          のドキュメントを参照してください。
        </P>
      </Section>

      <Section title="文字列とコメントには手を加えない">
        <P>
          文字列リテラル、引用符付き識別子、コメントはそれぞれ 1 つのトークンなので、その中の単語やカンマが大文字にされたり分割されたりすることはありません。{" "}
          <C>{`'where are you, and why'`}</C> と比較するクエリでは、その値がそのまま保たれます:
        </P>
        <Pre label="整形された SQL">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          <C>--</C>{" "}
          の行コメントは改行を保持するので、その後ろのコードは次の行で有効なままです:
        </P>
        <Pre label="SQL 入力">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="整形された SQL">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="方言の選び方">
        <P>
          識別子の引用方法やプレースホルダーの書き方はデータベースによって異なるので、クエリが書かれた対象の方言を選んでください。<strong>標準 SQL</strong>{" "}
          は <C>?</C> プレースホルダーを受け付けますが、PostgreSQL の番号付きの <C>$1</C>{" "}
          は受け付けません。<strong>PostgreSQL</strong> を選ぶと、{" "}
          <C>select * from t where id = $1 and x = ?</C>{" "}
          は次のように整形されます:
        </P>
        <Pre label="整形された SQL">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          <C>`name`</C> のような MySQL のバッククォート識別子や、<C>[name]</C>{" "}
          のような SQL Server の角括弧識別子は、それぞれの方言で機能します。プレースホルダーはそのまま保たれるので、ORM のクエリを先に整形してから値を代入できます。
        </P>
      </Section>

      <Section title="エラー">
        <P>
          選択した方言でクエリを読み取れない場合、ツールは結果の代わりに行と列付きのエラーを表示します。<strong>標準 SQL</strong>{" "}
          では、上の <C>$1</C> のクエリは次のようになります:
        </P>
        <Pre label="エラー">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          閉じていない文字列や括弧も同じように報告されます。ただし、フォーマッターはバリデーターではありません: クエリをレイアウトするのに必要なことしかチェックしないので、テーブル名が抜けていたり未知の列があったりするクエリでも整形できてしまいます。クエリを確認するには、データベースで実行してください。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          整形はブラウザー内で行われます。クエリはサーバーに送信されず、実行も保存もされないので、その中のテーブル名、列名、値はあなたのマシンから出ることはありません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>{" "}
            は JSON で返されたクエリ結果に使えます。
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="ja">CSV から JSON へ変換</ToolLink>{" "}
            はエクスポートした結果セットに使えます。
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="ja">テキスト比較</ToolLink>{" "}
            で整形後のクエリを元のクエリと照合できます。
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="ja">エポックタイムスタンプ変換</ToolLink>{" "}
            はタイムスタンプ列に使えます。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "SQL クエリを整形するにはどうすればよいですか?",
      answer:
        "SQL 方言を選び、クエリを貼り付けて SQL を整形を押します。SELECT、FROM、WHERE、GROUP BY、ORDER BY などの各句が行の先頭になり、その中身は 2 スペースでインデントされ、キーワードは大文字になります。",
    },
    {
      question: "SQL フォーマッターはクエリを検証しますか?",
      answer:
        "部分的にのみ検証します。閉じていない文字列や括弧、別のデータベースの構文など、選択した方言で読み取れないクエリは、行と列付きで報告されます。テーブルの欠落、未知の列など、データベースなら検出するようなその他の誤りはチェックされません。",
    },
    {
      question: "整形によってクエリの動作が変わることはありますか?",
      answer:
        "いいえ。変わるのは空白とキーワードの大文字小文字だけです。文字列リテラル、引用符付き識別子、コメントは書いたとおりに保持され、-- の行コメントは改行を保持するので、その後ろのコードがコメントアウトされることはありません。",
    },
    {
      question: "どの SQL 方言に対応していますか?",
      answer:
        "標準 SQL、PostgreSQL、MySQL、MariaDB、SQLite、SQL Server (T-SQL)、Oracle PL/SQL、BigQuery、Snowflake、Amazon Redshift、DuckDB、Spark SQL、Trino / Presto、Hive、Db2 です。識別子、プレースホルダー、キーワードが正しく認識されるよう、クエリが書かれた対象のものを選んでください。",
    },
  ],
};
