import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "XML から JSON への変換ツール (JSON から XML への逆変換にも対応)",
  features: [
    "ブラウザーの XML パーサーを使い、入力に合わせて XML を JSON に変換",
    "属性は @attributes オブジェクトに、属性や子要素と並ぶテキストは #text に対応付け",
    "繰り返される子要素は配列にまとめる",
    "JSON をインデント付きでエスケープ済みの XML に戻す",
    "不正な XML にはパーサーのレポートを表示",
    "入れ替えボタンで変換の方向を反転",
  ],
  body: (
    <>
      <Section title="XML を JSON に変換する">
        <P>
          XML を <strong>XML</strong> 欄に貼り付けると、入力に合わせて下の <strong>JSON</strong>{" "}
          欄が 2 スペースで整形された JSON で埋まります。逆方向にも使えます: JSON を編集すると XML が再構築されます。欄の間にある丸い{" "}
          <strong>入れ替え</strong>{" "}
          ボタンは変換の方向を反転します: 下にあった欄がソースとして上に移って再び変換されるので、下の欄は常に上の欄と一致します。
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="XML が JSON にどう対応するか">
        <P>
          XML と JSON はデータモデルが同じではありません: XML には属性、混在したテキスト、同じ名前が繰り返される順序付きの要素がありますが、JSON にはオブジェクト、配列、型付きの値があります。両者の間に唯一の標準的な対応付けはありません。このツールは次のルールを使います:
        </P>
        <Table
          caption="XML から JSON への対応ルール"
          head={["XML", "JSON"]}
          rows={[
            ["ルート要素", "ルートの名前を唯一のキーとするオブジェクト"],
            ["テキストだけを持つ要素", <span key="t">文字列: <C>{`"title": "Dune"`}</C></span>],
            ["空の要素", <span key="e">空文字列: <C>{`<b/>`}</C> は <C>{`"b": ""`}</C> になる</span>],
            ["属性", <span key="a">文字列からなる <C>@attributes</C> オブジェクト</span>],
            ["属性または子要素を持つ要素内のテキスト", <span key="x"><C>#text</C> キー</span>],
            ["1 回だけ現れる子要素", "その値を持つキー"],
            ["繰り返し現れる子要素", "値の配列を持つキー"],
          ]}
        />
        <Pre label="属性と並ぶテキスト">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          XML には数値型がないため、<C>&quot;9.99&quot;</C> や{" "}
          <C>&quot;42&quot;</C>{" "}
          のような数値も含め、すべての値は文字列になります。数値が必要な場合は、自分のコードで変換してください。
        </P>
      </Section>

      <Section title="注意すべき特殊なケース">
        <List>
          <Item>
            <strong>1 つか複数か。</strong>{" "}
            1 回だけ現れる子要素は値になり、同じ子要素が 2 回現れると配列になります。JSON を読み取るコードは両方を受け付ける必要があります。そうしないと、<C>&lt;tag&gt;</C>{" "}
            が 1 つしかないフィードで壊れてしまいます。
          </Item>
          <Item>
            <strong>混在コンテンツ。</strong> 子要素の間にあるテキストは{" "}
            <C>#text</C>{" "}
            に入り、各部分は前後の空白が除去されてスペースで連結されます:{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C> は{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>{" "}
            になります。子要素に対するテキストの位置は保持されないので、この対応付けは XHTML のような文書よりもデータとしての XML に向いています。
          </Item>
          <Item>
            <strong>コメントと CDATA。</strong>{" "}
            コメントは無視されます。CDATA の内容はプレーンテキストとして保持されます: <C>{`<a><![CDATA[x < y]]></a>`}</C> は <C>{`"a": "x < y"`}</C> になります。
          </Item>
          <Item>
            <strong>空白。</strong> テキストの両端の空白は除去されます。
          </Item>
          <Item>
            <strong>名前空間。</strong> <C>soap:Body</C>{" "}
            のようなプレフィックス付きの名前は書かれたとおりに保持され、<C>xmlns</C>{" "}
            宣言は通常の属性として表示されます。
          </Item>
          <Item>
            <strong>不正な XML。</strong> メッセージは <C>無効な XML:</C>{" "}
            で始まり、その後にブラウザー自身のレポートが続きます。レポートには閉じられていないタグなどの問題が示されます。文言は Chrome、Firefox、Safari で異なります。
          </Item>
        </List>
        <P>
          パーサーは XML モードで動作するブラウザーの{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>{" "}
          で、<Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>{" "}
          で定義された整形式 (well-formedness) を強制します。構文エラーの正確な行を見つけるには、ドキュメントを{" "}
          <ToolLink id="xml-formatter" locale="ja">XML フォーマッター</ToolLink> に通してください。
        </P>
      </Section>

      <Section title="JSON を XML に変換する">
        <P>
          JSON 欄に入力すると、同じルールを逆に適用して 2 スペースでインデントされた XML が再構築されます: <C>@attributes</C>{" "}
          は属性に、<C>#text</C>{" "}
          はテキストに、配列は繰り返される要素に、<C>null</C>{" "}
          は自己終了タグになります。テキスト中の <C>&amp;</C>、<C>&lt;</C>、<C>&gt;</C> は <C>&amp;amp;</C>、{" "}
          <C>&amp;lt;</C>、<C>&amp;gt;</C> として書き出され、属性値ではさらに <C>&quot;</C> も{" "}
          <C>&amp;quot;</C> にエスケープされるので、結果は常に整形式になります。
        </P>
        <Pre label="JSON から XML へ">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="エスケープされたテキストと属性">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML のルート要素は 1 つです。トップレベルのキーが 1 つの JSON オブジェクトでは、そのキーがルートになります。トップレベルのキーが複数ある場合や、1 つのキーが配列を持つ場合は、要素が{" "}
            <C>&lt;root&gt;</C> で囲まれます: <C>{`{"a":1,"b":2}`}</C> は <C>{`<a>1</a>`}</C> と{" "}
            <C>{`<b>2</b>`}</C> を含む <C>{`<root>`}</C>{" "}
            になります。トップレベルの配列も同じように囲まれ、要素ごとに 1 つの <C>&lt;item&gt;</C>{" "}
            になります。
          </Item>
          <Item>
            子要素と並ぶ <C>#text</C> は、子要素の前の独立した行に書き出されます:{" "}
            <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C> は、<C>Hello !</C>{" "}
            の行の後に <C>{`<b>world</b>`}</C> が続く <C>{`<p>`}</C> になります。
          </Item>
          <Item>キーは有効な XML 名である必要があります。スペースを含むキーは無効なタグになります。</Item>
        </List>
      </Section>

      <Section title="ブラウザー内で動作">
        <P>
          どちらの方向の変換もブラウザー内で行われます。XML はブラウザー組み込みのパーサーで解析され、サーバーへの送信も保存も一切行われません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="xml-formatter" locale="ja">XML フォーマッター</ToolLink>{" "}
            は XML をインデントし、整形式かどうかをチェックします。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>{" "}
            は JSON 側を検証し、<ToolLink id="json-path" locale="ja">JSON パス</ToolLink>{" "}
            は結果から個々の値を取り出します。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="ja">JSON から YAML へ変換</ToolLink> と{" "}
            <ToolLink id="csv-json" locale="ja">CSV から JSON へ変換</ToolLink>{" "}
            は他のデータ形式に対応しています。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "XML を JSON に変換するにはどうすればよいですか?",
      answer:
        "XML を XML 欄に貼り付けると、入力に合わせて下に JSON が表示されます。属性は @attributes オブジェクトに入り、繰り返される要素は配列に、テキストだけの要素は文字列になります。",
    },
    {
      question: "XML の属性は JSON でどのように表されますか?",
      answer:
        "要素のオブジェクトの @attributes キーの下に、文字列として入ります。要素がテキストも持つ場合、テキストはその隣の #text キーに入ります。",
    },
    {
      question: "JSON 出力で数値が文字列になっているのはなぜですか?",
      answer:
        "XML には要素の内容や属性のデータ型がないため、すべての値はテキストです。変換ツールはどれが数値かを推測せず、文字列のまま保持します。",
    },
    {
      question: "フィールドが配列になったりならなかったりするのはなぜですか?",
      answer:
        "1 回だけ現れる子要素は単一の値になり、2 回以上現れる子要素は配列になります。JSON を読み取るコードは両方の形に対応する必要があります。",
    },
    {
      question: "JSON を XML に戻せますか?",
      answer:
        "はい。JSON を JSON 欄に入力または貼り付けるか、入れ替えを押して JSON を上に置きます。トップレベルのキーが 1 つならそれがルート要素になり、複数のキーは <root> 要素で囲まれ、値の中の &、<、> はエスケープされるので、XML は整形式になります。",
    },
  ],
};
