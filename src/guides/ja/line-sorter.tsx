import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "行ソート：行をアルファベット順に並べ替えて重複を削除",
  features: [
    "行を昇順（A から Z）または降順（Z から A）に並べ替え",
    "大文字と小文字を区別しない比較、または区別する比較",
    "重複する行を削除し、最初に出現したものを残す",
    "空行と空白だけの行を削除",
    "ワンクリックで並べ替え結果をコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="行のリストを並べ替える">
        <P>
          <strong>入力テキスト（1 行に 1 項目）</strong> にリストを貼り付け、<strong>並べ替え順</strong> を選び、3 つのオプションを設定して <strong>行を並べ替え</strong> を押します。結果はコピーボタン付きで <strong>並べ替え後の出力</strong> に表示されます。ボタンを押すまでは何も起きないので、オプションを変えて何度でも並べ替え直せます。<strong>リセット</strong> は入力と出力の両方をクリアします。
        </P>
        <List>
          <Item>
            <strong>昇順 (A → Z)</strong> または <strong>降順 (Z → A)</strong> で向きを設定します。ページを開いたときは昇順が選択されています。
          </Item>
          <Item>
            <strong>大文字と小文字を区別</strong>（デフォルトはオフ）は、<C>Apple</C> と <C>apple</C> を同じテキストとみなすかどうかを、並べ替えと重複の削除の両方について決めます。
          </Item>
          <Item>
            <strong>重複を削除</strong>（デフォルトはオフ）は、各行の最初の出現だけを残します。
          </Item>
          <Item>
            <strong>空行を削除</strong>（デフォルトはオン）は、空行と、スペースやタブだけを含む行を取り除きます。
          </Item>
        </List>
        <P>
          処理は常に同じ順序で行われます。まず空行が削除され、次に重複が削除され、その後で残った行が並べ替えられます。
        </P>
      </Section>

      <Section title="オプションによる結果の違い">
        <P>次の 4 つの結果はすべて、1 行が空行である同じ 6 行から始めています。</P>
        <Pre label="入力">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="オプションの組み合わせごとの並べ替え後の出力"
          head={["オプション", "並べ替え後の出力"]}
          rows={[
            ["デフォルト（昇順、大文字と小文字を区別しない）", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["重複を削除", <C key="o">Apple, banana, cherry</C>],
            ["重複を削除 + 大文字と小文字を区別", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["重複を削除 + 降順 (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          出力は 1 行に 1 項目です。表ではスペースを節約するためにカンマでつないでいるだけです。知っておくとよい点がいくつかあります。
        </P>
        <List>
          <Item>
            大文字と小文字を区別がオフの場合、大文字・小文字だけが異なる行は等しいとみなされるので、入力での順序のまま残ります。<C>Apple</C> は <C>apple</C> より前に、<C>banana</C> は <C>Banana</C> より前にありました。
          </Item>
          <Item>
            重複の削除では、最初に見つかった表記が残ります。入力では <C>banana</C> が <C>Banana</C> より前にあるので、小文字のほうが残ります。
          </Item>
          <Item>
            大文字と小文字を区別がオンの場合、それ以外が同じなら小文字の行が大文字で始まる行より前に来ます。これは辞書順であり、すべての大文字がすべての小文字より前に来る、素の <C>sort</C> コマンドの ASCII 順とは異なります。
          </Item>
        </List>
      </Section>

      <Section title="並べ替え順と照合順序">
        <P>
          行は JavaScript の{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          で比較され、ブラウザの言語の照合規則に従います。これらの規則は{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext> に由来するため、アクセント付きの文字は <C>z</C> の後ではなく、元の文字の隣に並びます（<C>é</C> は <C>e</C> の近く）。スウェーデン語で <C>å</C> が <C>z</C> の後に置かれるように独自の規則を持つ言語もあるため、英語以外のテキストの正確な順序はブラウザの言語設定によって変わることがあります。
        </P>
      </Section>

      <Section title="よくある意外な結果">
        <List>
          <Item>
            <strong>数値はテキストとして並べ替えられる。</strong> 比較は 1 文字ずつ行われるので、<C>10</C>、<C>9</C>、<C>100</C>、<C>2</C> は <C>10</C>、<C>100</C>、<C>2</C>、<C>9</C> になります。数値順にしたい場合は、先頭をゼロで埋めてください（<C>002</C>、<C>009</C>、<C>010</C>）。
          </Item>
          <Item>
            <strong>先頭のスペースも比較される。</strong> 行はトリムされず、スペースは文字より前に並ぶため、<C>{"  zebra"}</C> は <C>apple</C> より上に来ます。インデントに意味がないなら、先に取り除いてください。
          </Item>
          <Item>
            <strong>末尾のスペースがあると重複の削除が効かない。</strong> <C>apple</C> と <C>{"apple "}</C>（末尾にスペースあり）は別の行なので、両方とも残ります。
          </Item>
          <Item>
            <strong>空行は先頭に来る。</strong> 空行を削除をオフにすると、昇順では空行がほかのすべてより前に並びます。<C>b</C>、空行、<C>a</C> は、空の 1 行目の後に <C>a</C> と <C>b</C> が続く結果になります。
          </Item>
          <Item>
            <strong>空の入力からは何も出ない。</strong> 空のボックスを並べ替えても出力は表示されず、空行を削除した結果として空になる入力でも同じです。
          </Item>
        </List>
      </Section>

      <Section title="関連するテキストツール">
        <List>
          <Item>
            一方のリストにだけある行を見つけるには <ToolLink id="list-comparer" locale="ja">リスト比較</ToolLink> を使ってください。
          </Item>
          <Item>
            ファイルの 2 つのバージョン間で何が変わったかを見るには <ToolLink id="text-comparer" locale="ja">テキスト比較</ToolLink> か <ToolLink id="diff-viewer" locale="ja">差分ビューアー</ToolLink> を使ってください。先に両方を並べ替えておくと、順序が入れ替わっただけの変更は表示されなくなります。
          </Item>
          <Item>
            テキスト内で各単語が何回出現するかを数えるには <ToolLink id="word-frequency" locale="ja">単語頻度カウンター</ToolLink> を使ってください。
          </Item>
          <Item>
            並べ替える前に大文字・小文字をそろえるには、<ToolLink id="case-converter" locale="ja">ケース変換</ToolLink> に行を通してください。
          </Item>
        </List>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          並べ替え、重複の削除、空行の削除はすべてブラウザ内で行われます。ツールはリストをどこにも送信せず、保存もしないので、使っているデバイスを信頼できる限り、メールアドレス、ホスト名、ウォレットアドレスのリストにも使えます。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "行をアルファベット順に並べ替えるにはどうすればよいですか?",
      answer:
        "1 行に 1 項目ずつテキストを貼り付け、昇順 (A → Z) を選んだまま行を並べ替えを押します。逆順にするには降順 (Z → A) を選んでください。結果はコピーボタン付きで並べ替え後の出力に表示されます。",
    },
    {
      question: "重複する行を削除するにはどうすればよいですか?",
      answer:
        "行を並べ替えを押す前に重複を削除にチェックを入れます。各行の最初の出現が残ります。大文字と小文字を区別がオフの場合、大文字・小文字だけが異なる行も重複とみなされます。",
    },
    {
      question: "10 が 2 より前に来るのはなぜですか?",
      answer:
        "このソーターは行をテキストとして 1 文字ずつ比較し、文字 1 は 2 より前に来るためです。このツールで数値を値の順に並べ替えるには、すべて同じ長さになるように先頭をゼロで埋めてください。",
    },
    {
      question: "同じに見える 2 つの行が両方とも残ったのはなぜですか?",
      answer:
        "行は書かれたとおりに正確に比較されるため、末尾のスペース、タブ、別の種類のスペースがあると別の行になります。大文字と小文字を区別がオンの場合は、大文字・小文字の違いでも両方の行が残ります。",
    },
  ],
};
