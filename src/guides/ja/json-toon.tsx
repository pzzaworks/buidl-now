import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "LLM プロンプト向けの JSON から TOON への変換",
  features: [
    "TOON の仕様に従い、入力に合わせて JSON を TOON に変換",
    "同じキーを持つオブジェクトの配列を、1 つのヘッダーとデータ行で表現",
    "長さと行のチェック付きで、任意の TOON ドキュメントを JSON に戻す",
    "キーの順序を保ち、\"007\" のような引用符付きの値を文字列のまま保持",
    "入れ替えボタンで出力を入力にして逆方向に変換",
  ],
  body: (
    <>
      <Section title="JSON を TOON に変換する">
        <P>
          <strong>JSON</strong>フィールドに JSON を貼り付けると、入力に合わせて下の <strong>TOON</strong>フィールドが埋まります。逆方向にも使えます。下のフィールドに TOON を入力すると JSON が再構築され、2 スペースで整形されます。丸い<strong>入れ替え</strong>ボタンは方向を反転させます。TOON が入力として上に移動し、その下の JSON はその TOON から改めて変換されます。フィールドの下にある <strong>TOON 形式について</strong>では、この形式の考え方を簡単にまとめています。
        </P>
        <P>
          最も大きく節約できるのは、すべて同じキーを持つオブジェクトの配列です。各オブジェクトでキーを毎回繰り返す代わりに、キーを 1 度だけ宣言し、オブジェクトごとに値の行を 1 行ずつ続けます。
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> は行数、<C>{`{id,name,role}`}</C> はフィールドの一覧です。上の JSON は圧縮しても 84 文字ありますが、TOON 版は 50 文字です。トークンは文字とは違いますが、言語モデルにとって JSON の繰り返されるキー、引用符、波括弧は行ごとにトークンを消費し、TOON はそれを取り除きます。
        </P>
      </Section>

      <Section title="TOON とは">
        <P>
          TOON (Token-Oriented Object Notation) は JSON データモデルのテキストエンコーディングで、大規模言語モデルに構造化データを渡すためのものです。オブジェクトには YAML のようなインデントを、均一な配列には CSV のような行を組み合わせて使います。形式は <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">TOON の仕様</Ext>に記述されており、このツールは仕様のバージョン 4.4 に従うリファレンス実装 <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext> で変換します。
        </P>
        <P>
          どれだけ節約できるかはデータの形によって変わります。同じキーを持つフラットなレコードの長い配列が最も小さくなります。深くネストしたオブジェクトや、項目ごとにキーが異なる配列ではあまり効果がなく、そうしたデータでは単純に圧縮した JSON でも同じくらいコンパクトになることがあります。
        </P>
      </Section>

      <Section title="JSON が TOON になる仕組み">
        <P>
          仕様の定めにより、各値の形式はその形から決まります。キーは JSON での順序を保ち、表の列は最初のオブジェクトのキーの順序に従います。
        </P>
        <Pre label="トップレベルの配列">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="JSON の形と、このツールが書き出す TOON"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: の後に - a: 1 と - b: 2`}</C>],
          ]}
        />
        <P>
          ネストしたオブジェクトは YAML のように 2 スペースでインデントされます。オブジェクトごとにキーが異なる配列は、要素ごとに <C>- </C> の項目を 1 つずつ持つリストになり、最初のフィールドはダッシュと同じ行に書かれます。
        </P>
        <Pre label="キーが異なるオブジェクト">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          構造化されたレコードでスペースを節約する表の形式がさらに 2 つあります。ある列のすべての値が同じキーを持つオブジェクトである場合、それらのキーはヘッダーに入り、行はフラットなままになります。値が均一なオブジェクトであるオブジェクトはキー付きの表になり、<C>[2:]</C> のコロンで示され、各行の先頭にエントリーのキーが置かれます。
        </P>
        <Pre label="ネストしたフィールドとキー付きの行">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            文字列が引用符で囲まれるのは、そうしないと別のものとして読まれてしまう場合だけです。具体的には、空文字列、数値に見える文字列、<C>true</C>、<C>false</C>、<C>null</C>、カンマ、コロン、引用符、角括弧、波括弧を含む文字列、<C>-</C> または <C>#</C> で始まる文字列です。そのため <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C> からは <C>&quot;007&quot;,&quot;a, b&quot;</C> と <C>&quot;008&quot;,&quot;&quot;</C> の行が得られ、<C>{`{"flag":"true"}`}</C> からは <C>flag: &quot;true&quot;</C> が得られます。
          </Item>
          <Item>
            仕様の定めにより、空の JSON オブジェクトからは空の TOON ドキュメントが得られます。
          </Item>
        </List>
      </Section>

      <Section title="TOON を JSON に戻す">
        <P>
          TOON フィールドは任意の TOON ドキュメントを読み取ります。<C>name: Ada</C> のようなキーと値の行、ネストしたオブジェクト、インライン配列、リスト、両方の表の形式に対応しています。引用符のない数値、<C>true</C>、<C>false</C>、<C>null</C> は対応する JSON の型になり、それ以外はすべて文字列のままです。
        </P>
        <Pre label="TOON から JSON へ">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            引用符付きの値は文字列のままで、先頭にゼロがある数値も同様です。<C>&quot;007&quot;,&quot;a, b&quot;</C> と <C>008,</C> の行からは <C>{`{"id": "007", "note": "a, b"}`}</C> と <C>{`{"id": "008", "note": ""}`}</C> が得られます。
          </Item>
          <Item>
            仕様がデフォルトで求めるとおり、読み取りは厳格です。行は 2 スペースのインデントを前提とし、宣言された長さと行の幅がチェックされます。
          </Item>
        </List>
        <Table
          caption="失敗する TOON 入力と、そのときのメッセージ"
          head={["入力", "メッセージ"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: に 2 行</C>,
              <C key="m">TOON の解析に失敗しました: Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">users[2]{"{id,name}"}: の下に 1,Ada,x</C>,
              <C key="m">TOON の解析に失敗しました: Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada の後に name: Bob</C>,
              <C key="m">TOON の解析に失敗しました: Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="標準でプライベート">
        <P>
          変換はブラウザ内で行われ、ネットワークリクエストは送られないので、プロンプト用に準備しているデータは、自分でモデルに貼り付けるまでどこにも送信されません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>は JSON を検証・圧縮します。TOON と比較する際の基準になります。
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="ja">CSV から JSON へ変換</ToolLink>は、スプレッドシートのエクスポートを、TOON が最もよく圧縮できるオブジェクトの配列に変換します。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="ja">JSON から YAML へ変換</ToolLink>は、ネストしたデータ向けのインデントベースの代替手段です。
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="ja">テキストアナライザー</ToolLink>は、結果の文字数と単語数を数えます。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "TOON とは何ですか?",
      answer:
        "TOON (Token-Oriented Object Notation) は、言語モデルのプロンプト向けの JSON データのコンパクトなテキストエンコーディングです。同じキーを持つオブジェクトの配列を、users[2]{id,name,role}: のようにフィールドを列挙する 1 つのヘッダーと、オブジェクトごとに 1 行のカンマ区切りの行で書き表します。",
    },
    {
      question: "TOON は JSON よりどれくらい小さくなりますか?",
      answer:
        "データによって異なります。キーが 1 度しか書かれないため、同一のキーを持つフラットなオブジェクトの大きな配列が最も小さくなります。このページの例では、84 文字の圧縮済み JSON が 50 文字の TOON になります。ネストしたデータや不規則なデータでは、節約できる量はずっと少なくなります。",
    },
    {
      question: "TOON を JSON に戻せますか?",
      answer:
        "はい。TOON フィールドに TOON を入力または貼り付けると、その上に JSON が表示されます。読み取りは TOON の仕様の strict モードに従うので、行数の誤り、セルが多すぎる行、重複したキーがあると、行番号付きのエラーが表示されます。",
    },
    {
      question: "出力は他の TOON パーサーと互換性がありますか?",
      answer:
        "はい。ツールは TOON 仕様のバージョン 4.4 のリファレンス実装を使っているので、出力は標準のヘッダー形式を使い、キーの順序を保ち、tags[2]: math,poetry のように単純な値の配列をインラインで書き出します。",
    },
  ],
};
