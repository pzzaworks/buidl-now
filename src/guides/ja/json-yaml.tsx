import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON から YAML へ、YAML から JSON へ変換",
  features: [
    "入力に合わせて JSON をブロックスタイルの YAML に変換",
    "YAML をスペース 2 つのインデントの JSON に戻す変換",
    "双方向の編集：どちらの欄にも入力可能",
    "数値、真偽値、null、日付として読まれてしまう文字列は引用符で囲む",
    "YAML 1.2 を完全に読み取り：マッピングのリスト、フロースタイル、コメント、ブロック文字列、アンカー、マージキー",
    "行と列を示すエラーメッセージ",
    "入れ替えボタンで向きを反転して変換",
  ],
  body: (
    <>
      <Section title="JSON と YAML を相互に変換する">
        <P>
          ページには 2 つの欄があり、上が <strong>JSON</strong>、下が <strong>YAML</strong> です。どちらかに入力または貼り付けると、入力に合わせてもう一方が更新されます。JSON は階層ごとにスペース 2 つのインデントで YAML になり、YAML はスペース 2 つで整形された JSON になります。
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          オブジェクトはインデントされた <C>key: value</C> のブロックに、配列は <C>- </C> で始まる項目のリストになります。配列内のオブジェクトはダッシュの行から始まります。
        </P>
        <Pre label="オブジェクトの配列">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          2 つの欄の間にある丸いボタン <strong>入れ替え</strong> は向きを反転します。YAML 欄が上に移動し、その下の JSON はその YAML から変換し直されます。もう一度押すと JSON が上に戻ります。どちらの状態でも、両方の欄は編集できます。
        </P>
      </Section>

      <Section title="JSON と YAML の概要">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext> は波括弧、角括弧、引用符で囲んだ文字列を使います。<Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext> は同じデータをインデントで表し、JSON のスーパーセットとして設計されているため、ほとんどの YAML パーサーは JSON も読めます。ブロックスタイルの YAML は、設定ファイルで人が手で書くときによく使われる形式です。主な要素の対応は次の表のとおりです。
        </P>
        <Table
          caption="JSON と、このツールが書き出す YAML"
          head={["JSON", "ツールが書き出す YAML"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="文字列は型を保つ">
        <P>
          通常の文字列は引用符なしで書き出されます。YAML パーサーが別の型として読んでしまう文字列や、YAML の構文を含む文字列は、YAML を読み戻したときにも文字列のままになるようにシングルクォートで囲まれます。
        </P>
        <Pre label="引用符が必要な文字列">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            <C>&apos;1.0&apos;</C> は引用符がなければ数値の 1 になります。<C>&apos;yes&apos;</C> と <C>&apos;2024-01-01&apos;</C> が引用符で囲まれているのは、今も多くのツールで使われている YAML 1.1 のパーサーがそれぞれを真偽値と日付として読むためです。
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> が引用符で囲まれているのは、コロンの後にスペースが続くと新しいマッピングが始まってしまうためです。
          </Item>
          <Item>
            空の文字列、配列、オブジェクトは <C>&apos;&apos;</C>、<C>[]</C>、<C>{`{}`}</C> として書き出されるので、<C>null</C> にはなりません。
          </Item>
        </List>
        <P>改行を含む文字列はリテラルブロックになります。</P>
        <Pre label="複数行の文字列">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          不正な JSON ではブラウザのパーサーのメッセージが表示されます。たとえば Chromium ベースのブラウザでは、<C>{`{"name": "Ada",}`}</C> に対して{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>{" "}
          と表示されます。
        </P>
      </Section>

      <Section title="YAML の読み取り">
        <P>
          YAML から JSON への変換には、完全な YAML 1.2 パーサー（core スキーマを使う js-yaml）を使います。マッピングのリスト、フローコレクション、値の後のコメントもすべて扱えます。
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="ブロック文字列、アンカー、マージキー">
          <P>
            <C>|</C> は改行を保持し、<C>&gt;</C> は行を 1 行に折りたたみます。そのため、<C>one</C> と <C>two</C> の行に対する <C>folded: &gt;</C> は <C>&quot;one two\n&quot;</C> になり、<C>literal: |</C> は <C>&quot;one\ntwo\n&quot;</C> になります。Docker Compose や CI のファイルでよく使われるアンカー、エイリアス、<C>&lt;&lt;</C> マージキーも解決されます。
          </P>
          <Pre label="マージキー">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="値の型の決まり方">
          <List>
            <Item>
              引用符が取り除かれるのは値全体を囲んでいる場合だけなので、<C>title: &quot;It&apos;s fine&quot;</C> は <C>&quot;It&apos;s fine&quot;</C> になります。
            </Item>
            <Item>
              引用符のない数値は数値になります。<C>version: 1.10</C> は <C>1.1</C> になります。テキストのまま残すには <C>&quot;1.10&quot;</C> のように引用符で囲んでください。
            </Item>
            <Item>
              YAML 1.2 の core スキーマを使うので、<C>yes</C>、<C>no</C>、<C>on</C>、<C>off</C> は文字列のままで、<C>2024-01-01</C> のような日付もタイムスタンプに変換されずに文字列のままです。
            </Item>
            <Item>
              <C>.inf</C> と <C>.nan</C> には JSON での対応物がないため、<C>null</C> になります。
            </Item>
          </List>
        </SubSection>
        <SubSection title="エラー">
          <P>
            構文エラーでは行と列が示され、問題のある行がその下に表示されます。YAML の仕様が求めるとおり、同じマッピング内でキーが重複するとエラーになります。<C>a: 1</C> の後に <C>a: 2</C> が続くと <C>2 行目 1 列: duplicated mapping key</C> になります。JSON 欄は 1 つの値しか持てないため、<C>---</C> で区切られた複数のドキュメントを含むファイルでは <C>expected a single document in the stream, but found more</C> となります。そのようなファイルは <ToolLink id="yaml-validator" locale="ja">YAML バリデーター</ToolLink> が配列として読み取ります。
          </P>
        </SubSection>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          どちらの方向の変換もブラウザ内で実行されます。ツールは入力を使ってネットワークリクエストを送ることはなく、保存もしないので、ホスト名や内部設定を含む設定ファイルもデバイスの外に出ません。それでも共有のコンピューターでは、どこかに貼り付ける前に API キーなどの秘密情報をファイルから取り除いてください。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink> は JSON 側を検証して整形します。
          </Item>
          <Item>
            <ToolLink id="yaml-validator" locale="ja">YAML バリデーター</ToolLink> は、複数のドキュメントを含むファイルも含めて YAML ファイルをチェックします。
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="ja">TOML から JSON へ変換</ToolLink> は、もう 1 つのよく使われる設定形式を扱います。
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="ja">XML から JSON へ変換</ToolLink> と{" "}
            <ToolLink id="csv-json" locale="ja">CSV から JSON へ変換</ToolLink> は、ほかの形式のデータを変換します。
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="ja">テキスト比較</ToolLink> は、設定の 2 つのバージョン間で何が変わったかを表示します。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSON を YAML に変換するにはどうすればよいですか?",
      answer:
        "JSON 欄に JSON を貼り付けます。入力に合わせて YAML 欄が埋まり、インデントはスペース 2 つ、オブジェクトは key: value のブロック、配列はダッシュのリストになります。\"1.0\" や \"yes\" のように型が変わってしまう文字列は引用符で囲まれます。",
    },
    {
      question: "このツールで YAML を JSON に変換できますか?",
      answer:
        "はい。YAML 欄に YAML を入力または貼り付けるか、入れ替えを押して YAML 欄を上に移動してください。ツールは完全な YAML 1.2 パーサーを使うので、マッピングのリスト、[a, b] のようなフロースタイル、コメント、| と > のブロック文字列、アンカー、マージキーがすべて使えます。重複したキーや構文エラーは、行と列とともに報告されます。",
    },
    {
      question: "YAML で文字列が引用符で囲まれるのはなぜですか?",
      answer:
        "引用符がないと、YAML パーサーがそれを別の型や YAML の構文として読んでしまうためです。\"1.0\" は数値、\"yes\" は YAML 1.1 では真偽値、\"2024-01-01\" は日付、\"a: b\" はネストしたマッピングとして読まれます。引用符があれば、YAML を読み戻したときにも文字列のままです。",
    },
    {
      question: "YAML は JSON のスーパーセットですか?",
      answer:
        "YAML 1.2 は、有効な JSON が有効な YAML にもなるように設計されているため、ほとんどの YAML パーサーは JSON を直接読めます。ブロックスタイルの YAML への変換は、主に読みやすさのためです。",
    },
  ],
};
