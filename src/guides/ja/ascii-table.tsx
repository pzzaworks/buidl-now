import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "C の文字列終端"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "タブ"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Linux と macOS の改行"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "Windows や HTTP ヘッダーで LF と組み合わせて使用 (CR LF)"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "ターミナルの色やカーソル制御シーケンスの開始"],
  ["127", "0x7F", "DEL", "", "削除"],
];

export const guide: ToolGuide = {
  heading: "ASCII コード表: 10 進数・16 進数・8 進数・2 進数",
  features: [
    "全 128 文字の ASCII 文字を 10 進数、16 進数、8 進数、8 ビットの 2 進数で表示",
    "33 個の制御文字の名前と略称",
    "10 進数、16 進数、文字、説明で検索",
    "10 進数の範囲でフィルター",
    "印字可能文字のみ、または制御文字のみを表示",
  ],
  body: (
    <>
      <Section title="文字コードを調べる">
        <P>
          この表には 128 個の ASCII 文字すべてが 1 行に 1 文字ずつ並び、<strong>10 進</strong>、<strong>16 進</strong>、<strong>8 進</strong>、<strong>2 進</strong>、<strong>文字</strong>、<strong>説明</strong>の各列があります。絞り込みには次の 3 つの方法があり、組み合わせて使えます。
        </P>
        <List>
          <Item>
            <strong>検索</strong>は 10 進数の値、16 進数の値、文字そのもの、制御文字の名前に対して、大文字と小文字を区別せずに一致を探します。<C>0x41</C> のようにプレフィックス付きの 16 進数、8 進数、2 進数の値は完全一致で検索されます。
          </Item>
          <Item>
            <strong>範囲でフィルター (10 進数)</strong>は開始から終了まで (両端を含む) の行を残します。48 から 57 を指定すると 10 個の数字が表示されます。
          </Item>
          <Item>
            <strong>すべて (128)</strong>、<strong>印字可能 (95)</strong>、<strong>制御 (33)</strong>で文字グループを切り替えます。<strong>リセット</strong>ですべてのフィルターを解除します。
          </Item>
        </List>
        <P><C>65</C> を検索すると 2 行が返ります。65 は 10 進数の値でもあり、16 進数の値でもあるためです。</P>
        <Table
          caption="65 の検索結果"
          head={["10 進", "16 進", "8 進", "2 進", "文字", "説明"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "文字「A」"],
            ["101", "0x65", "145", "01100101", "e", "文字「e」"],
          ]}
        />
      </Section>

      <Section title="検索のコツ">
        <List>
          <Item>
            <strong>プレフィックス付きの数値は完全一致です。</strong><C>0x41</C> または <C>\x41</C> (16 進数)、<C>0o101</C> (8 進数)、<C>0b1000001</C> (2 進数) は、いずれも 65 (<C>A</C>) の行だけを返します。
          </Item>
          <Item>
            <strong>プレフィックスなしの数値は Dec 列と Hex 列のどこにでも一致します。</strong><C>41</C> では 41 (<C>)</C>) と 0x41 (<C>A</C>) の両方が見つかります。
          </Item>
          <Item>
            <strong>1 文字を入力するとその文字が見つかります。</strong><C>a</C> (または引用符付きの <C>&apos;a&apos;</C>) では、検索が大文字と小文字を区別しないため <C>A</C> と <C>a</C> が返ります。1 桁の数字は、その 10 進数の値を持つコードにも一致します。<C>5</C> では ENQ (5) と数字の <C>5</C> (53) が返ります。
          </Item>
          <Item>
            <strong>制御文字は名前で検索できます。</strong><C>LF</C> では改行 (10)、<C>del</C> では 127 が見つかり、<C>esc</C> では ESC (27) と、名前が Data Link Escape である DLE (16) の両方が見つかります。印字可能文字の行にある「文字「X」」というラベルは検索対象外なので、<C>character</C> のような単語では何も見つかりません。
          </Item>
          <Item>
            <strong>クエリの前後の空白は無視されます。</strong><C> 65 </C> を貼り付けても <C>65</C> と同じ結果になります。
          </Item>
          <Item>
            <strong>開始は終了より小さくする必要があります。</strong>90 から 65 のような範囲では行が表示されません。
          </Item>
        </List>
      </Section>

      <Section title="ASCII の構成">
        <P>
          ASCII は 7 ビットのコードで、0 から 127 までの 128 個の値を持ちます。ANSI X3.4 として標準化され、ネットワークでの利用については <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> に記述されています。値は最上位ビットが 0 の 1 バイトに収まるため、このツールでは Binary 列を 8 桁で表示します。
        </P>
        <Table
          caption="ASCII の範囲"
          head={["範囲 (10 進数)", "Hex", "内容"]}
          rows={[
            ["0-31 と 127", "0x00-0x1F, 0x7F", "制御文字 (33 個)"],
            ["32", "0x20", "スペース (文字列では ␣ と表示)"],
            ["48-57", "0x30-0x39", "数字 0-9"],
            ["65-90", "0x41-0x5A", "大文字 A-Z"],
            ["97-122", "0x61-0x7A", "小文字 a-z"],
            ["33-126 の残り", "", "句読点と記号"],
          ]}
        />
        <P>この構成には便利な性質がいくつかあります。</P>
        <List>
          <Item>
            大文字とその小文字の差は 32 (<C>0x20</C>、1 ビット) です。<C>A</C> は 65、<C>a</C> は 97 なので、そのビットを反転させると大文字と小文字が切り替わります。
          </Item>
          <Item>
            数字の値は、そのコードから 48 を引いたものです。<C>7</C> は 55 です。
          </Item>
          <Item>
            印字可能グループ (32 から 126) にはスペースが含まれます。制御グループは 0 から 31 に 127 (DEL) を加えたもので、そのため 33 個になります。
          </Item>
        </List>
      </Section>

      <Section title="よく出会う制御文字">
        <Table
          caption="よく使われる制御文字"
          head={["Dec", "Hex", "名前", "エスケープ", "使われる場面"]}
          rows={controlRows}
        />
        <P>
          トラブルの原因になりやすいのは改行コードです。Windows で書かれたファイルは各行を CR LF (13 10) で終えますが、Unix のツールは LF だけを想定しています。行末に紛れ込んだ <C>\r</C> は、シェルスクリプトや文字列比較を壊します。<ToolLink id="hex-text" locale="ja">Hex エンコーダー/デコーダー</ToolLink>ではテキストの生のバイトが表示されるので、<C>0d 0a</C> の組を見つけられます。
        </P>
      </Section>

      <Section title="コードでの ASCII">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="127 より先">
        <P>
          ASCII が 127 までなので、表も 127 で終わります。128 から 255 の値は ASCII ではありません。いわゆる拡張 ASCII の表は ISO-8859-1 や Windows 1252 などの別々のコードページで、互いに内容が一致しません。現在のテキストはほぼ常に <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext> です。UTF-8 は 0 から 127 を ASCII とまったく同じに保ち、それ以外の文字はすべて 2 から 4 バイトで表し、その各バイトは 128 以上になります。したがって、ASCII のファイルはすべて有効な UTF-8 でもあります。
        </P>
        <P>
          ASCII 以外の文字には <ToolLink id="unicode-escape" locale="ja">Unicode エスケープエンコーダー</ToolLink>、文字列全体の変換には <ToolLink id="binary-text" locale="ja">バイナリエンコーダー/デコーダー</ToolLink>、任意の基数での単一の値には <ToolLink id="number-base" locale="ja">基数変換</ToolLink>を使ってください。
        </P>
      </Section>

      <Section title="プライバシー">
        <P>
          表はブラウザ内で生成され、検索がページの外に出ることはありません。入力した内容がサーバーに送信されることは一切ありません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "A の ASCII コードは何ですか?",
      answer:
        "大文字の A は 10 進数で 65、16 進数で 0x41、8 進数で 101、2 進数で 01000001 です。小文字の a は 97 (0x61) でちょうど 32 大きく、これはすべての文字に当てはまります。",
    },
    {
      question: "ASCII 文字はいくつありますか?",
      answer:
        "0 から 127 までの 128 個です。そのうち 95 個が印字可能文字 (スペースを含む 32 から 126)、33 個が制御文字 (0 から 31 と、DEL の 127) です。",
    },
    {
      question: "LF と CR の違いは何ですか?",
      answer:
        "LF (ラインフィード、10、\\n) は Linux と macOS で行を終えます。CR (キャリッジリターン、13、\\r) は Windows や HTTP などのプロトコルで、LF と組み合わせた CR LF として使われます。両者が混在すると、スクリプトが壊れたりテキストの比較が失敗したりする原因になりがちです。",
    },
    {
      question: "16 進数のコードから文字を調べるには?",
      answer:
        "0x41 や \\x41 のようにプレフィックス付きでコードを入力すると、表にはちょうどその行 (65、A) が表示されます。プレフィックスなしの 41 は 10 進数と 16 進数の列のどこにでも一致するため、41 と 0x41 の両方が返ります。8 進数 (0o101) と 2 進数 (0b1000001) のプレフィックスも同じように機能します。",
    },
    {
      question: "拡張 ASCII (128 から 255) は含まれていますか?",
      answer:
        "いいえ。ASCII が定義しているのは 0 から 127 だけです。それより上の値は ISO-8859-1、Windows 1252、UTF-8 などの別のエンコーディングに属し、それぞれで異なる文字を表すため、この表には載せていません。",
    },
  ],
};
