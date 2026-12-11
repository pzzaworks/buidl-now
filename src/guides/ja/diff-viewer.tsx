import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "差分ビューアー: 2 つのテキストを行ごとに比較",
  features: [
    "両方のバージョンの行番号付きの行単位の差分",
    "インラインでハイライトする単語単位の差分",
    "追加、削除、変更なしのカウンター",
    "元のテキストと変更後のテキストをワンクリックで入れ替え",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="テキストの 2 つのバージョンを比較する">
        <P>
          古いバージョンを<strong>元のテキスト</strong>に、新しいバージョンを<strong>変更後のテキスト</strong>に貼り付けます。<strong>差分モード</strong>で<strong>行単位</strong> (デフォルト) のままにするか<strong>単語単位</strong>を選び、<strong>比較</strong>を押します。<strong>入れ替え</strong>は 2 つの入力を交換し、<strong>リセット</strong>はすべてをクリアします。結果が表示されている間は、<strong>入れ替え</strong>とモードのボタンがすぐに結果を再計算するので、結果は常に入力と選択中のモードに一致します。
        </P>
        <P>
          結果は 2 つの部分で構成されます。<strong>統計</strong>は追加、削除、変更なしの項目 (行モードでは行、単語モードでは単語) を数えます。<strong>差分</strong>は統合されたビューで、追加された内容を緑、削除された内容を赤、それ以外をそのまま表示します。
        </P>
        <P>
          行モードでは各行に 4 つの列があります。元のテキストでの行番号、変更後のテキストでの行番号、<C>+</C> または <C>-</C> のマーカー、そして行そのものです。次の例は、値が 1 つ変わり、1 行が末尾に追加された小さな設定ファイルです。
        </P>
        <Table
          caption="2 つの設定ファイルの行差分"
          head={["元", "変更後", "", "行"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          この組み合わせの統計は <strong>追加: 2</strong>、<strong>削除: 1</strong>、<strong>変更なし: 2</strong> となります。
        </P>
      </Section>

      <Section title="差分の計算方法">
        <P>
          ツールは 2 つの入力の<Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">最長共通部分列</Ext> (LCS)、つまり両方に同じ順序で現れる行 (またはトークン) の最大の集合を求めます。元のテキストのうちそれに含まれないものはすべて削除、変更後のテキストのうちそれに含まれないものはすべて追加になります。これは古典的な Unix の <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext> と同じ考え方です。
        </P>
        <P>出力を読むときに知っておきたい点がいくつかあります。</P>
        <List>
          <Item>
            「変更された行」という種類はありません。変更された行は、上の <C>port=8080</C> と <C>port=9090</C> のように、削除された行とその後の追加された行として表示されます。
          </Item>
          <Item>
            行は文字列として完全一致で比較されます。大文字と小文字、インデント、末尾のスペースもすべて区別されるので、<C>x</C> と、後ろに 2 つのスペースが付いた <C>x</C> は、1 つの削除と 1 つの追加になります。
          </Item>
          <Item>
            LCS の表は行の組み合わせごとに 1 つのセルを持つので、処理量は 2 つの行数の積に比例して増えます。数千行程度のファイルなら問題ありませんが、非常に大きなファイルではページが遅くなります。
          </Item>
        </List>
      </Section>

      <Section title="行単位と単語単位">
        <P>
          <strong>行単位</strong>は、コード、設定ファイル、CSV など、行が変更の単位になるものに向いています。両側の行番号が表示されるので、エディターで変更箇所を見つけやすくなります。
        </P>
        <P>
          <strong>単語単位</strong>は、両方のテキストを連続した空白で分割し、得られたトークンの差分を取るので、文章、コミットメッセージ、長い 1 行のテキストに向いています。結果は 1 つのテキストのブロックで、削除された単語は取り消し線付きの赤、追加された単語は緑で表示されます。<C>the quick brown fox</C> と <C>the quick red fox</C> を比較すると、<C>brown</C> が削除、<C>red</C> が追加としてマークされます。
        </P>
        <P>
          統計は単語だけを数えます。この例では <strong>追加: 1</strong>、<strong>削除: 1</strong>、<strong>変更なし: 3</strong> (<C>the</C>、<C>quick</C>、<C>fox</C>) となります。単語間の空白も比較されて出力に残るので、空白だけの変更もハイライトされますが、カウンターには加算されません。1 つのスペースで区切られた <C>a</C> と <C>b</C> を、2 つのスペースで区切られた同じ単語と比べると、追加 0、削除 0、変更なし 2 となります。単語モードでは行番号は表示されません。ハッシュや ID の 1 文字の誤りのような文字レベルの違いを調べるには、<ToolLink id="text-comparer" locale="ja">テキスト比較</ToolLink>の文字レベルのモードを使ってください。
        </P>
      </Section>

      <Section title="エッジケースと意外な挙動">
        <List>
          <Item>
            <strong>末尾の改行。</strong>入力は改行で分割されるので、改行で終わるテキストには空の最終行が 1 行余分にあります。<C>a</C>、<C>b</C> と最後の改行を、改行なしの同じ 2 行と比べると、削除が 1 つ (空の 3 行目) と報告されます。
          </Item>
          <Item>
            <strong>片側が空。</strong>空のボックスには行がありません。元のテキストが空で、変更後のテキストが <C>hello</C> の場合、追加が 1 つだけになり、それ以外は何もありません。
          </Item>
          <Item>
            <strong>改行コード。</strong>ブラウザはテキストボックス内の改行を LF に正規化するので、Windows の CRLF で終わるファイルと Unix の LF で終わる同じファイルは同一として比較されます。改行コードを確認するには、コマンドラインで <C>git diff</C> や <C>file</C> を使ってください。
          </Item>
          <Item>
            <strong>比較後の編集。</strong>どちらかのボックスに入力しても結果は更新されないので、もう一度<strong>比較</strong>を押してください。<strong>入れ替え</strong>とモードのボタンは結果を更新します。<C>a</C> と <C>a</C>、<C>b</C> を入れ替えると、1 つの追加が 1 つの削除に変わります。
          </Item>
          <Item>
            <strong>フォーマットによるノイズ。</strong>再フォーマットされた JSON や並べ替えられた行は、大きな変更として表示されます。先に <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>で両側を同じようにフォーマットするか、<ToolLink id="whitespace-remover" locale="ja">空白文字除去</ToolLink>で余分なスペースを取り除くか、順序が重要でない場合は <ToolLink id="line-sorter" locale="ja">行ソート</ToolLink>で両方のリストを並べ替えてください。
          </Item>
        </List>
      </Section>

      <Section title="コマンドラインで同じ差分を取る">
        <P>
          行ビューは <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">unified diff</Ext> と同じ情報を持っています。上の設定ファイルの例では、<C>diff -u a.conf b.conf</C> は 2 行のファイルヘッダーの後に次のハンクを出力します。
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git は <C>--no-index</C> を使えば、追跡されているかどうかに関係なく任意の 2 つのファイルの差分を取れます。また <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> を使うと、ターミナルで単語ビューが得られます。
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="プライバシーと関連ツール">
        <P>
          比較はすべてブラウザ内で行われます。貼り付けたテキストはアップロードも保存もされないので、非公開の設定ファイルや未公開の下書きの差分も取れます。
        </P>
        <P>
          2 つのリストを集合として比較する (A だけにある項目、B だけにある項目、両方にある項目) には、<ToolLink id="list-comparer" locale="ja">リスト比較</ToolLink>を使ってください。デプロイ済みのスマートコントラクトについては、<ToolLink id="bytecode-differ" locale="ja">バイトコード差分ツール</ToolLink>がコンパイル済みのコードを比較します。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "2 つのテキストを比較して変更点を確認するには?",
      answer:
        "古いバージョンを元のテキストに、新しいバージョンを変更後のテキストに貼り付け、行単位か単語単位を選んで比較を押します。削除された行や単語は赤、追加されたものは緑で表示され、統計ボックスが追加、削除、変更なしの項目を数えます。",
    },
    {
      question: "変更された行が 1 つの削除と 1 つの追加として表示されるのはなぜですか?",
      answer:
        "差分は 2 つのテキストの最長共通部分列から作られ、2 つの行は完全に一致するかしないかのどちらかです。変更された行は両方のテキストに含まれていないので、元のテキストから削除され、変更後のテキストに追加されたものとして表示されます。",
    },
    {
      question: "行モードと単語モードのどちらを使うべきですか?",
      answer:
        "両方のバージョンの行番号が欲しいコード、設定ファイル、データには行単位を使ってください。文章や長い 1 行のテキストには単語単位を使ってください。そうしないと、1 単語の変更で行全体が異なるものとしてマークされてしまいます。",
    },
    {
      question: "差分に空の行が削除として表示されるのはなぜですか?",
      answer:
        "テキストは改行で分割されるので、改行で終わるテキストには、もう一方のバージョンにはないかもしれない空の最終行があります。片側から末尾の改行を取り除くか、その行を無視してください。",
    },
    {
      question: "テキストはサーバーに送信されますか?",
      answer:
        "いいえ。差分はブラウザ内で計算され、テキストがアップロードされたり保存されたりすることはありません。",
    },
  ],
};
