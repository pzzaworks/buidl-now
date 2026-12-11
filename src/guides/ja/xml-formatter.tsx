import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "XML フォーマッター: XML をオンラインで整形・チェック",
  features: [
    "1 レベルにつきスペース 2 つで XML をインデント",
    "ブラウザの XML パーサーによる整形式 (well-formed) のチェック",
    "不正な形式の XML には出力の代わりにパーサーのエラーメッセージを表示",
    "テキスト、CDATA セクション、コメント、混合コンテンツは書かれたとおりに保持",
    "ワンクリックで結果をコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="XML をオンラインで整形する">
        <P>
          <strong>XML 入力</strong> に XML を貼り付けて <strong>XML を整形</strong>{" "}
          を押します。ドキュメントが整形式であれば、<strong>整形された XML</strong> ボックスに 1
          レベルにつきスペース 2 つでインデントされた結果が表示され、そのままコピーできます。整形式でなければ、出力の代わりにブラウザの
          XML パーサーのエラーメッセージが表示されるので、壊れたドキュメントが黙って「修正」されることはありません。
        </P>
        <P>
          フォーマッターが変更するのはタグ間の空白だけです。子要素だけを含む要素は、インデントした複数の行に分けられます。テキスト、CDATA
          セクションを含む要素や空の要素は書かれたとおりに 1 行でコピーされるので、
          <C>{"<p>Hello <b>world</b>, again.</p>"}</C>{" "}
          のような混合コンテンツもそのまま保たれます。コメント、処理命令、XML 宣言、DOCTYPE はそのままコピーされ、属性は順序とクォートを保ち、
          <C>&amp;amp;</C> のようなエンティティはデコードされません。
        </P>
      </Section>

      <Section title="XML の整形手順">
        <List ordered>
          <Item>圧縮された XML やインデントの乱れた XML を XML 入力に貼り付けます。</Item>
          <Item><strong>XML を整形</strong> を押します。</Item>
          <Item>
            整形された XML から結果をコピーするか、エラーを読んで示された箇所を修正します。<strong>リセット</strong>{" "}
            は両方のボックスをクリアします。
          </Item>
        </List>
        <P>1 行の SOAP リクエストの整形前と整形後です。</P>
        <Pre label="入力">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="整形された XML">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="整形式 (well-formed) と妥当 (valid) な XML">
        <P>
          この 2 つの言葉は <Ext href="https://www.w3.org/TR/xml/">XML 仕様</Ext>{" "}
          では別の意味を持ち、このツールがチェックするのは前者だけです。
        </P>
        <SubSection title="「整形式」の意味">
          <P>
            整形式のドキュメントは XML の構文ルールに従っています。ルート要素がちょうど 1
            つあり、すべての開始タグが正しい順序で対応する終了タグで閉じられ (または <C>{"<item/>"}</C>{" "}
            のような空要素タグで書かれ)、属性値がクォートで囲まれ、1 つのタグで同じ属性が繰り返されず、テキスト内の{" "}
            <C>&amp;</C> と <C>&lt;</C> がエスケープされている、という状態です。このツールは整形の前に、ブラウザ組み込みの{" "}
            <C>DOMParser</C> でこれをチェックします。
          </P>
        </SubSection>
        <SubSection title="スキーマ検証 (XSD/DTD) で加わるもの">
          <P>
            妥当なドキュメントは、整形式であることに加え、どの要素と属性がどの順序でどのデータ型で現れてよいかを定義するスキーマ (XSD
            または DTD) にも一致しています。このツールは XSD や DTD に対する検証は行いません。スキーマが小数を要求していても、整形式の{" "}
            <C>{"<price>cheap</price>"}</C> は通ります。その段階には <C>xmllint --schema</C> や IDE
            など、スキーマに対応したバリデーターを使ってください。
          </P>
        </SubSection>
      </Section>

      <Section title="よくある XML エラーと直し方">
        <P>
          エラーの文言はブラウザの XML パーサーから来るので、ブラウザによって表現が異なります。たとえばタグの不一致は、ブラウザによって「mismatched
          tag」と報告されたり「opening and ending tag mismatch」と報告されたりします。一方「not
          well-formed」は、パーサーがその位置で受け付けられない文字に対する汎用的なメッセージで、多くはエスケープされていない{" "}
          <C>&amp;</C> や <C>&lt;</C> が原因です。ほとんどのメッセージには行と列が含まれているので、その位置とその直前を確認してください。
        </P>
        <Table
          caption="よくある XML エラー、その原因と直し方"
          head={["エラー", "例", "直し方"]}
          rows={[
            [
              "タグの不一致または閉じ忘れ",
              <C key="e">{"<a><b></a>"}</C>,
              "開いた順の逆に、内側の要素を外側の要素より先に閉じる",
            ],
            [
              "エスケープされていないアンパサンド",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                <C>&amp;amp;</C> と書く
              </>,
            ],
            [
              "エスケープされていない小なり記号",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                <C>&amp;lt;</C> と書くか、テキストを CDATA セクションで囲む
              </>,
            ],
            [
              "HTML エンティティ",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML で事前定義されているエンティティは 5 つだけ。<C>&amp;#160;</C>{" "}
                のような数値参照を使う
              </>,
            ],
            [
              "ルート要素が 1 つでない",
              <C key="e">{"<a/><b/>"}</C>,
              "全体を 1 つのルート要素で囲む",
            ],
            [
              "クォートのない属性",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                すべての値をクォートで囲む: <C>{'x="1"'}</C>
              </>,
            ],
            [
              "重複した属性",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "どちらか 1 つだけ残す",
            ],
            [
              "XML 宣言の前にあるテキスト",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "宣言は先頭に置く必要がある。その前にあるスペースや行はすべて削除する",
            ],
          ]}
        />
      </Section>

      <Section title="例">
        <P>以下の各入力は 1 行で、出力は XML を整形が返す結果そのものです。</P>
        <Pre label="シンプルな XML ドキュメント">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="属性付きの XML">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="ネスト構造">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>RSS アイテムの例です。CDATA セクション内の HTML はそのまま残ります。</P>
        <Pre label="RSS アイテム">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>Maven 形式のビルドファイルの例です。コメントはインデントされた独立した行になります。</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="XML を JSON や YAML に変換する">
        <P>
          XML が整形式になったら、<ToolLink id="xml-json" locale="ja">XML から JSON へ変換</ToolLink>{" "}
          し、その JSON を <ToolLink id="json-yaml" locale="ja">JSON から YAML へ変換</ToolLink>{" "}
          で YAML にできます。JSON を直接扱う場合は、<ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>{" "}
          が同じように整形と検証を行います。ファイルの 2 つのバージョン間の変更を確認するには、両方を整形してから
          <ToolLink id="diff-viewer" locale="ja">2 つの XML ファイルを 1 行ずつ比較</ToolLink>
          してください。両方のインデントがそろっていれば、実際の変更だけが表示されます。
        </P>
      </Section>

      <Section title="プライバシー">
        <P>
          解析と整形は、組み込みの <C>DOMParser</C> と素の JavaScript を使ってブラウザ内で行われます。ツールは XML
          を使ってネットワークリクエストを行うことも保存することもないので、使っているデバイスを信頼できる限り、内部のホスト名を含む設定ファイル、SOAP
          ペイロード、ビルドファイルにも使えます。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "XML をオンラインで整形するにはどうすればよいですか?",
      answer:
        "XML 入力に XML を貼り付けて XML を整形を押します。整形式であれば、整形された XML ボックスにスペース 2 つのインデントで表示され、コピーボタンが付きます。整形式でなければ、パーサーのエラーメッセージが表示されます。",
    },
    {
      question: "この XML フォーマッターは XSD に対する検証を行いますか?",
      answer:
        "いいえ。ブラウザの XML パーサーを使って XML が整形式かどうかはチェックしますが、XSD や DTD のスキーマに対する検証は行いません。それには xmllint や IDE など、スキーマに対応したバリデーターを使ってください。",
    },
    {
      question: "整形式の XML と妥当な XML の違いは何ですか?",
      answer:
        "整形式の XML は構文ルールに従っています。ルートが 1 つで、タグが対応して正しくネストされ、属性がクォートで囲まれ、特殊文字がエスケープされています。妥当な XML は整形式であることに加え、使用できる要素、属性、型を定義するスキーマ (XSD または DTD) にも一致しています。",
    },
    {
      question: "「mismatched tag」や「not well-formed」というエラーが出るのはなぜですか?",
      answer:
        "mismatched tag は、終了タグが直前に開いた要素と一致しないことを意味します。通常はタグを閉じる順序が間違っているか、タグが 1 つ欠けていることが原因です。not well-formed は通常、パーサーがその位置で受け付けられない文字を指しており、最も多いのはテキスト内のエスケープされていない & や < です。代わりに &amp; や &lt; と書いてください。",
    },
    {
      question: "XML はどこかにアップロードされますか?",
      answer:
        "いいえ。XML はブラウザで解析・整形されます。ツールがサーバーに送信したり保存したりすることはありません。",
    },
    {
      question: "XML を JSON に変換するにはどうすればよいですか?",
      answer:
        "まずここで XML を整形してチェックし、それから XML から JSON へ変換ツールに貼り付けます。JSON からは、JSON から YAML へ変換ツールで YAML に変換できます。",
    },
  ],
};
