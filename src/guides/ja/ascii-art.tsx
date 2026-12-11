import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "ASCII アートテキストジェネレーター",
  features: [
    "入力に合わせてテキストを ASCII アートのバナーに変換",
    "10 種類の FIGlet フォント：Standard、Banner、Doom、Big、Slant、Small、Script、Mini、Block、Lean",
    "コード、README、ターミナルにそのまま貼れるプレーンテキスト出力",
    "ダークなプレビューパネル",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="テキストから ASCII アートを作る">
        <P>
          <strong>テキスト入力</strong>に単語や短い一行を入力し、<strong>フォントスタイル</strong>でフォントを選びます。アートは入力に合わせて<strong>ASCII アート出力</strong>に表示され、そこにはコピーボタンがあります。さらに<strong>プレビュー</strong>パネルにも、暗い背景に明るい文字で表示されます。これはターミナルでの見え方におおよそ近いものです。
          <strong>リセット</strong>を押すとテキストが消え、フォントが Standard に戻ります。
        </P>
        <P>
          出力は <C>_</C>、<C>|</C>、<C>/</C>、<C>#</C>{" "}
          といった普通のキーボード文字でできたプレーンテキストなので、等幅フォントで表示される場所ならどこにでも貼り付けられます。次は Standard フォントで描いた <C>Hi</C> を JavaScript のコメントに貼り付けたものです：
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>同じ単語を Small と Mini で描き、シェルのコメントにしたものです：</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="フォントについて">
        <P>
          アートを描いているのは{" "}
          <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext> です。これは 1991
          年からテキストバナーを作り続けているプログラム{" "}
          <Ext href="http://www.figlet.org/">FIGlet</Ext> を JavaScript に移植したものです。各フォントは FIGlet のフォントファイルで、すべての文字を数行からなる小さなブロックとして定義し、隣り合う文字をどう重ねてよいかのルールも持っています。このツールは各フォント自身のデフォルトの文字間隔を使います。
        </P>
        <Table
          caption="10 種類のフォントと出力の高さ"
          head={["フォント", "見た目", "Hi の行数"]}
          rows={[
            ["Standard", "| と _ で描く、定番の FIGlet スタイル", "6"],
            ["Small", "Standard をコンパクトにしたもの", "5"],
            ["Mini", "2 行の線で描く、ここで最も小さいフォント", "4"],
            ["Big", "Standard を縦に大きくしたもの", "8"],
            ["Doom", "Big のような背の高い文字で、角が斜めになっている", "8"],
            ["Slant", "/ と _ で描く、右に傾いたイタリック体", "6"],
            ["Banner", "# 文字で描いた文字", "8"],
            ["Block", "_| の線で描いた文字", "8"],
            ["Lean", "_/ の線で描いた斜めの文字", "8"],
            ["Script", "細い手書き風の文字", "7"],
          ]}
        />
        <P>
          行数には、フォントによって文字の上下に入る空白の余白行も含まれます。どのフォントも普通のテキストより横幅が広くなるので、80
          桁で折り返すターミナルに長いテキストを貼る前に幅を確認してください。
        </P>
      </Section>

      <Section title="描画されない文字">
        <P>
          FIGlet フォントは印字可能な ASCII 文字をカバーしており、いくつかのアクセント付き文字を追加しているフォントもあります。フォントに定義されていない文字は、エラーを出さずにスキップされます：
        </P>
        <List>
          <Item>
            絵文字は消えます。<C>Hello 😀 World</C>{" "}
            では、2 つの単語と絵文字の前後のスペースだけが描かれます。
          </Item>
          <Item>
            Standard フォントの <C>€</C> のような ASCII 以外の記号は、それだけを入力すると何も出力されません。
          </Item>
          <Item>キリル文字、ギリシャ文字、漢字などの非ラテン文字は描画されません。</Item>
        </List>
        <P>
          アートの各行を揃えるには等幅フォントも必要です。ほとんどのチャットアプリやワープロのようなプロポーショナルフォントでは、文字がばらばらに崩れます。README、issue、チャットに貼るときは、アートをコードブロック（Markdown ならバッククォート 3 つ）で囲んでください。
        </P>
      </Section>

      <Section title="ASCII バナーの使い道">
        <List>
          <Item>
            <strong>CLI ツールやサーバー</strong>は、起動時に名前とバージョン入りのバナーを表示します。
          </Item>
          <Item>
            <strong>ソースファイル</strong>では、長い設定ファイルのセクション見出しや、コントラクトやスクリプト冒頭の署名として使われます。
          </Item>
          <Item>
            <strong>README</strong> では、画像なしで使えるテキストロゴとして使われます。
          </Item>
          <Item>
            <strong>ログ</strong>では、デプロイやテスト実行の開始位置に印を付け、スクロール中に見つけやすくするために使われます。
          </Item>
        </List>
        <P>
          描画はページに同梱されたフォントを使ってブラウザ内で行われ、テキストはどこにも送信されません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            文字コードを調べるなら <ToolLink id="ascii-table" locale="ja">ASCII テーブルリファレンス</ToolLink>。
          </Item>
          <Item>
            バナーの周りに README の残りの部分を組み立てるなら{" "}
            <ToolLink id="readme-generator" locale="ja">README ジェネレーター</ToolLink>。
          </Item>
          <Item>
            テキストを別の形で書き表すなら{" "}
            <ToolLink id="morse-code" locale="ja">Morse コード翻訳</ToolLink>と<ToolLink id="binary-text" locale="ja">バイナリエンコーダー/デコーダー</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "テキストから ASCII アートを作るには?",
      answer:
        "テキストを入力し、10 種類のフォントから 1 つを選んで、ASCII アート出力から結果をコピーします。アートは入力に合わせて更新されます。",
    },
    {
      question: "FIGlet とは何ですか?",
      answer:
        "FIGlet は 1991 年に登場したプログラムで、フォントファイルを使って普通の文字から大きな文字を描きます。このツールは JavaScript 移植版の figlet.js と、同梱の 10 種類の FIGlet フォントを使っています。",
    },
    {
      question: "一部の文字が表示されないのはなぜですか?",
      answer:
        "FIGlet フォントが定義しているのは印字可能な ASCII といくつかの追加文字だけです。絵文字、ASCII 以外のほとんどの記号、非ラテン文字はエラーを出さずにスキップされます。",
    },
    {
      question: "貼り付けた ASCII アートが崩れて見えるのはなぜですか?",
      answer:
        "ASCII アートには等幅フォントが必要です。コードブロックやターミナルに貼り付けてください。プロポーショナルフォントでは列が揃わなくなります。",
    },
  ],
};
