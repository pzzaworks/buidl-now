import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "リストから重複行を削除",
  features: [
    "繰り返し出てくる行を削除し、最初に出現した行を残す",
    "元の行の順序を保持",
    "デフォルトでは大文字と小文字を区別せず、区別するオプションもあり",
    "元の行数、固有の行数、削除された重複の数を表示",
    "ワンクリックで結果をコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="重複行を削除する">
        <P>
          リストを<strong>入力テキスト（1 行に 1 項目）</strong>に貼り付け、<strong>重複を削除</strong>を押します。1 行が 1 項目です。ツールは上から下へ順に行をたどり、初めて見た行は残し、それ以降のコピーはすべて取り除きます。並べ替えは行わないので、結果は元のリストの順序のままです。
        </P>
        <P>
          結果の上には 3 つの数値、<strong>元の行数</strong>、<strong>固有の行数</strong>、<strong>削除された重複</strong>が表示されます。整理されたリストはコピーボタンつきで<strong>出力（重複削除済み）</strong>に表示されます。<strong>リセット</strong>を押すと両方のフィールドが空になります。
        </P>
        <Pre label="入力">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="出力（デフォルト、大文字と小文字を区別しない）">{`
apple
banana
cherry
`}</Pre>
        <P>
          この場合、元の行数は 6、固有の行数は 3、削除された重複は 3 と表示されます。3 行目の <C>Apple</C>{" "}
          は、先に <C>apple</C>{" "}
          が出てきているので削除されることに注意してください。大文字と小文字だけが違う 2 つの行では、最初の行の綴りが残ります。
        </P>
      </Section>

      <Section title="大文字と小文字を区別するかどうか">
        <P>
          デフォルトでは比較の際に大文字と小文字を無視するので、<C>Apple</C>、<C>apple</C>、<C>APPLE</C>{" "}
          は同じ項目として数えられます。別々の行として扱うには<strong>大文字と小文字を区別</strong>にチェックを入れてください。オプションを変えると現在の結果が消えるので、その後もう一度ボタンを押してください。
        </P>
        <Table
          caption="同じ入力を「大文字と小文字を区別」ありとなしで処理した場合"
          head={["モード", "出力", "元の行数", "固有", "削除"]}
          rows={[
            ["デフォルト", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["大文字と小文字を区別", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          大文字と小文字を無視する場合は、比較の前に各行に JavaScript の{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>{" "}
          を適用します。これは単純な小文字へのマッピングであり、完全な Unicode のケースフォールディングではないので、人が同じだと読むいくつかの組は別のままになります。<C>Straße</C> と <C>STRASSE</C>{" "}
          は 2 つの異なる行で、トルコ語の <C>İstanbul</C> と <C>istanbul</C> も同様です。
        </P>
      </Section>

      <Section title="何が重複とみなされるか">
        <P>
          大文字と小文字のオプションを除けば、2 つの行は 1 文字ずつ完全に一致する必要があります。最もよくある想定外は空白です：
        </P>
        <List>
          <Item>
            <strong>末尾と先頭のスペースも区別されます。</strong><C>apple</C>、<C>{"apple "}</C>（末尾にスペース）、<C>{" apple"}</C>（先頭にスペース）は 3 つの異なる行なので、何も削除されません。先に<ToolLink id="whitespace-remover" locale="ja">空白文字除去</ToolLink>でリストを整理して「行をトリム」を押し、それから重複を削除してください。
          </Item>
          <Item>
            <strong>空行も行です。</strong>最初の空行は残り、それ以降の空行はほかの繰り返しと同じように削除されます。<C>a</C>、空行、<C>b</C>、空行、<C>c</C>{" "}
            という入力は、<C>a</C>、空行、<C>b</C>、<C>c</C>{" "}
            になります。元の行数は 5、固有は 4、削除は 1 です。
          </Item>
          <Item>
            <strong>比較されるのは行全体だけです。</strong>行の中のカンマ、タブ、その他の区切り文字は行の一部です。カンマ区切りのリストの重複を取り除くには、まず 1 行に 1 項目ずつ並べてください。
          </Item>
        </List>
      </Section>

      <Section title="コードで同じことをする">
        <P>
          リストがファイルやスクリプトの中にある場合、次の方法はこのツールと同じく、最初の出現と元の順序を保持します：
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C> でも重複は削除できますが、行の並べ替えも行われます。また、<C>uniq</C>{" "}
          を単独で使うと、隣り合った繰り返ししか削除されません。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          行の比較はブラウザ内で行われます。このツールはテキストを使ったネットワークリクエストを行わず、保存もしないので、メールアドレスのリスト、ウォレットアドレスのリスト、アップロードしたくないログの行にも安心して使えます。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            リストから重複がなくなったら、<ToolLink id="line-sorter" locale="ja">行ソート</ToolLink>で A から Z、または Z から A の順に並べ替え。
          </Item>
          <Item>
            一方のリストにだけあってもう一方にない項目を見つけるなら<ToolLink id="list-comparer" locale="ja">リスト比較</ToolLink>。
          </Item>
          <Item>
            繰り返しを削除するだけでなく、各項目が何回繰り返されているかを知りたいなら<ToolLink id="word-frequency" locale="ja">単語頻度カウンター</ToolLink>。
          </Item>
          <Item>
            2 つのテキストを行ごとに比較して変更点を確認するなら<ToolLink id="text-comparer" locale="ja">テキスト比較</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "リストから重複行を削除するには?",
      answer:
        "1 行に 1 項目ずつリストを貼り付け、「重複を削除」を押します。ツールは各行の最初の出現を残してそれ以降のコピーを削除し、元の順序を保持します。",
    },
    {
      question: "比較では大文字と小文字が区別されますか?",
      answer:
        "デフォルトでは区別されません。Apple と apple は同じ行として数えられ、最初の綴りが残ります。大文字と小文字だけが違う行を別の項目として扱うには、「大文字と小文字を区別」にチェックを入れてください。",
    },
    {
      question: "一部の重複が削除されないのはなぜですか?",
      answer:
        "行は 1 文字ずつ完全に一致する必要があるので、末尾や先頭のスペースがあると 2 つの行は別物になります。先に空白文字除去ツールで行をトリムしてから、もう一度重複を削除してください。",
    },
    {
      question: "重複を削除すると行の順序は変わりますか?",
      answer:
        "いいえ。行は元の順序のままで、削除されるのは後から出てくる繰り返しだけです。並べ替えが必要な場合は、結果を別途ソートしてください。",
    },
  ],
};
