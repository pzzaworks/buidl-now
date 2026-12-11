import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "スラッグジェネレーター: タイトルを URL スラッグに変換",
  features: [
    "入力に合わせて URL に適したスラッグを生成",
    "区切り文字はダッシュまたはアンダースコア",
    "小文字への変換 (任意)",
    "アクセント付きラテン文字の音訳 (é は e、ő は o、İ は I、ß は ss、ł は l)",
    "句読点と記号を削除し、連続する区切り文字を 1 つにまとめる",
    "スラッグをワンクリックでコピー",
  ],
  body: (
    <>
      <Section title="スラッグを生成する">
        <P>
          タイトルを <strong>テキスト入力</strong> に入力または貼り付けます。入力に合わせてスラッグが{" "}
          <strong>生成されたスラッグ</strong> にコピーボタン付きで表示され、押すボタンはありません。
          <C>Hello World!</C> は <C>hello-world</C> になります。
        </P>
        <P>結果を変える 3 つのオプションがあり、変更するとすぐにスラッグが更新されます。</P>
        <List>
          <Item>
            <strong>小文字に変換</strong> (デフォルトでオン)。オフにすると元の大文字が残ります:{" "}
            <C>Hello-World</C>。
          </Item>
          <Item>
            <strong>特殊文字を音訳</strong> (デフォルトでオン)。他の処理より先に、アクセント付きの
            ラテン文字を通常の文字に置き換えます。
          </Item>
          <Item>
            <strong>区切り文字</strong>: <strong>ダッシュ (-)</strong> または{" "}
            <strong>アンダースコア (_)</strong>。アンダースコアにすると、<C>Hello World!</C> は{" "}
            <C>hello_world</C> になります。
          </Item>
        </List>
        <P>
          <strong>リセット</strong> はテキストをクリアし、オプションはそのまま残します。
        </P>
      </Section>

      <Section title="スラッグの組み立て方">
        <List ordered>
          <Item>
            オプションがオンなら、アクセント付きの文字を音訳します: <C>é</C> は <C>e</C>、
            <C>ş</C> は <C>s</C>、<C>İ</C> は <C>I</C>、<C>ß</C> は <C>ss</C>、<C>æ</C> は{" "}
            <C>ae</C>、<C>ł</C> は <C>l</C>。大文字は大文字のままです。
          </Item>
          <Item>オプションがオンなら、テキストを小文字にします。</Item>
          <Item>
            ASCII の英字、数字、アンダースコア、ハイフン、スペース以外の文字はすべて削除します。
            アポストロフィは隙間を残さずに消えるので、<C>Don&apos;t</C> は <C>dont</C> になります。
          </Item>
          <Item>
            連続するスペース、ハイフン、アンダースコアはそれぞれ 1 つの区切り文字になり、先頭と末尾の
            区切り文字は削除されます。
          </Item>
        </List>
        <Table
          caption="デフォルトのオプションでのスラッグの例"
          head={["入力", "スラッグ"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="アクセント、他の文字体系、記号">
        <P>
          音訳ではまず Unicode の正準分解 (
          <Ext href="https://unicode.org/reports/tr15/">NFD</Ext>) を適用し、<C>é</C>、<C>ő</C>、
          <C>İ</C> のような文字を基本文字とアクセント記号に分けてから、記号を取り除きます。これで、
          Unicode が分解できるアクセント付きラテン文字であれば、どの言語のものでもカバーできます。
          <C>Szőlő és bor</C> は <C>szolo-es-bor</C> になります。分解できない文字は小さな対応表から
          変換します。<C>æ</C>、<C>œ</C>、<C>ß</C>、<C>ð</C>、<C>đ</C>、<C>þ</C>、<C>ø</C>、<C>ł</C>、
          <C>ı</C> と、いくつかのより珍しい文字です。そのため <C>Đorđe Łódź</C> は <C>dorde-lodz</C> に
          なります。各文字は 1 つの通常の形に対応するので、ドイツ語のウムラウトは <C>e</C> が付くのでは
          なく点が取れるだけです。<C>Ärger über Straße</C> は <C>aerger-ueber-strasse</C> ではなく{" "}
          <C>arger-uber-strasse</C> になります。
        </P>
        <P>見落としやすい結果をいくつか挙げます。</P>
        <List>
          <Item>
            <strong>音訳しても大文字は残ります。</strong> <strong>小文字に変換</strong> をオフにすると、
            <C>İstanbul&apos;da Şehir Gezisi</C> は <C>Istanbulda-Sehir-Gezisi</C> に、
            <C>Ærø Øl Straße</C> は <C>Aero-Ol-Strasse</C> になります。
          </Item>
          <Item>
            <strong>ラテン文字以外の文字体系は完全に消えます。</strong> キリル文字、ギリシャ文字、
            アラビア文字、中国語などの文字体系は音訳されないので、<C>Привет мир</C> からは何も残らず、
            スラッグは表示されません。そうしたページにはラテン文字のタイトルを付けるか、元の文字のまま
            ブラウザにパーセントエンコードさせてください。
          </Item>
          <Item>
            <strong>記号は意味を持ちません。</strong> <C>C++</C> と <C>C#</C> はどちらも <C>c</C> になり、
            <C>&amp;</C> は単語に置き換えられずに削除されます。違いが重要な場合は、タイトルに{" "}
            <C>and</C>、<C>plus</C>、<C>sharp</C> と書いてください。
          </Item>
          <Item>
            <strong>音訳をオフにするとアクセント付きの文字は削除されます。</strong> その場合{" "}
            <C>Crème Brûlée &amp; Café</C> は <C>crme-brle-caf</C> になるので、入力がプレーンな ASCII で
            ない限り、オプションはオンのままにしてください。
          </Item>
        </List>
      </Section>

      <Section title="ダッシュとアンダースコアのどちらを使うか">
        <P>
          URL にはダッシュを使ってください。Google の{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            URL 構造に関するガイドライン
          </Ext>{" "}
          では、単語の区切りにはアンダースコアよりハイフンを推奨しており、ほとんどのブログ、CMS、
          フレームワークはダッシュ区切りのスラッグを生成します。アンダースコアは、ファイル名、データベースの
          キー、環境変数風の名前など、URL ではない識別子に便利です。
        </P>
        <P>
          どちらの区切り文字も、ASCII の英字、数字、ピリオド、チルダと並んで{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext> の非予約文字に
          含まれます。このツールが生成するスラッグはそれらの文字だけで構成されるので、パーセント
          エンコードは一切不要で、アドレスバーでもログでもリンクでも同じように読めます。
        </P>
        <P>
          ツールはスラッグを短縮したり、<C>a</C> や <C>the</C> のような単語を削除したりしないので、
          長いタイトルからは長いスラッグができます。短い URL にしたい場合は、タイトルを短くするか、
          スラッグを手で編集してください。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          スラッグは入力に合わせてブラウザ内で計算されます。サーバーに送信されることも保存されることも
          ありません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            コードの識別子には{" "}
            <ToolLink id="case-converter" locale="ja">camelCase、snake_case、kebab-case を相互変換</ToolLink>
            。
          </Item>
          <Item>
            スラッグでは削除される文字を残したい場合は{" "}
            <ToolLink id="url-encoder" locale="ja">テキストを URL エンコード</ToolLink>。
          </Item>
          <Item>
            <ToolLink id="punycode" locale="ja">国際化ドメイン名を変換</ToolLink> して <C>xn--</C> 形式に。
          </Item>
          <Item>
            元のテキストの <ToolLink id="whitespace-remover" locale="ja">空白文字を整理</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "URL スラッグとは何ですか?",
      answer:
        "スラッグは、ページを表す URL の読みやすい部分です。たとえば example.com/blog/hello-world の hello-world です。通常は小文字、数字、ハイフンだけで構成されます。",
    },
    {
      question: "スラッグにはハイフンとアンダースコアのどちらを使うべきですか?",
      answer:
        "ハイフンです。Google は URL 内の単語の区切りにアンダースコアよりハイフンを推奨しています。このツールはデフォルトでダッシュを使い、URL ではない識別子用にアンダースコアのオプションも用意しています。",
    },
    {
      question: "アクセント付きの文字はどう処理されますか?",
      answer:
        "「特殊文字を音訳」がオンなら、Unicode の分解によってアクセントが取り除かれ、é は e、ő は o、İ は I になります。分解できない文字は小さな対応表から変換され、たとえば ß は ss、ł は l になります。ラテン文字以外の文字体系は削除されます。",
    },
    {
      question: "スラッグが空になるのはなぜですか?",
      answer:
        "ASCII の英字、数字、スペース、ハイフン、アンダースコア以外はすべて削除されます。キリル文字や中国語などラテン文字以外の文字体系だけ、または記号だけで書かれたタイトルからは何も残りません。",
    },
  ],
};
