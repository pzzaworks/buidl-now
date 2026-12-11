import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Nano ID ジェネレーター: 短くて URL セーフな一意の ID",
  features: [
    "64 文字の URL セーフなアルファベットから Nano ID を生成",
    "長さは 1 から 128 文字 (デフォルトは 21)",
    "一括生成に対応し、一度に 1 から 100 個の ID を生成",
    "選んだ長さに対する衝突確率の見積もりをリアルタイムで表示",
    "crypto.getRandomValues による暗号論的に安全な乱数",
    "1 行に 1 つの ID を表示し、ワンクリックですべてコピー",
  ],
  body: (
    <>
      <Section title="Nano ID を生成する">
        <P>
          <strong>長さ (1-128)</strong> と <strong>ID の数 (1-100)</strong> を設定し、
          <strong>Nanoid を生成</strong> を押します (1 つでも複数でも同じボタンです)。ID が 1 つなら
          1 つのフィールドに表示され、複数なら 1 行に 1 つずつ表示されます。コピーボタンはリスト全体を
          コピーします。
        </P>
        <P>
          どちらのフィールドも整数のみを受け付けます。長さが 0、空欄、小数、128 を超える値の場合は、
          フィールドの下に <strong>長さは 1 から 128 までの整数で入力してください。</strong> と表示され、
          ID の数でも同様に{" "}
          <strong>ID の数は 1 から 100 までの整数で入力してください。</strong> と表示されます。
          フィールドが無効な間は、ボタンを押しても何も生成されず、以前の出力もクリアされます。
        </P>
      </Section>

      <Section title="アルファベットと乱数">
        <P>
          すべての文字は、<Ext href="https://github.com/ai/nanoid">nanoid</Ext> ライブラリが
          デフォルトで使うのと同じ 64 文字のアルファベット (<C>A-Z</C>、<C>a-z</C>、<C>0-9</C>、
          <C>_</C>、<C>-</C>) から選ばれます。これは{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext> の base64url の
          文字集合で、すべてが{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext> の非予約文字に
          含まれるため、ID はパーセントエンコードなしで URL のパスやクエリ文字列に入れられます。
        </P>
        <P>
          ツールはパッケージを読み込まず、独自の小さな実装を持っています。
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          でバイト配列を埋め、各バイトの下位 6 ビットを使います。256 は 64 のちょうど倍数なので、
          どの文字も等しい確率で出現し、剰余によるバイアスはありません。各文字はちょうど 6 ビットを
          持つので、21 文字の ID は 126 ビットのランダム性を持ちます。
        </P>
      </Section>

      <Section title="ID の長さはどれくらいにすべきか">
        <P>
          問題は、2 つの ID が衝突するまでにいくつ作るかです。ツールは <strong>長さ</strong>{" "}
          フィールドの下に、入力した長さに対する答えを、アルファベットのサイズと長さから計算して表示します。
          デフォルトの 21 文字では次のように表示されます。
        </P>
        <Pre label="長さ 21 での衝突確率の見積もり">{`
約 1.3 × 10¹⁸ 個の ID で衝突の確率が 1% になります。毎秒 100 万個の ID を生成すると 4.14万 年 かかります。
`}</Pre>
        <P>
          計算には{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">Nano ID collision calculator</Ext> と同じ
          誕生日問題の近似式を使います。少なくとも 1 回衝突する確率が 1% になる ID の数は、2 ×
          2<sup>bits</sup> × ln(1 / 0.99) の平方根です。見積もりは長さを変えるたびに更新されます。
        </P>
        <Table
          caption="Nano ID の長さ、ランダムビット数、ツールによる衝突確率の見積もり"
          head={["長さ", "ランダムビット数", "衝突確率が 1% になる ID の数", "毎秒 100 万個での所要時間"]}
          rows={[
            ["8", "48", "238万", "2 秒"],
            ["10", "60", "1.52億", "3 分"],
            ["12", "72", "97.4億", "3 時間"],
            ["16", "96", "39.9兆", "1.26 年"],
            ["21 (デフォルト)", "126", "1.3 × 10¹⁸", "4.14万 年"],
            ["32", "192", "1.1 × 10²⁸", "356兆 年"],
          ]}
        />
        <P>
          短い ID はすぐに衝突します。8 文字はランダムに見えますが、数百万個で衝突確率が 1% に達するため、
          短い ID をデータベースのキーに使う場合は、一意制約と衝突時の再試行が必要です。上でリンクした
          計算ツールでは、他のアルファベットや生成ペースも指定できます。
        </P>
      </Section>

      <Section title="注意すべき点">
        <List>
          <Item>
            <strong>ID が <C>-</C> や <C>_</C> で始まることがある。</strong> <C>-abc…</C> のような ID を
            コマンドラインツールに渡すとオプションとして解釈される場合があるので、引用符で囲むか{" "}
            <C>--</C> の後に置いてください。
          </Item>
          <Item>
            <strong>大文字と小文字は区別される。</strong> <C>aBc</C> と <C>abc</C> は別の ID です。
            大文字小文字を区別しないカラムの照合順序やファイルシステムではこれらが同一視され、取り得る値の
            数が知らないうちに減ってしまいます。
          </Item>
          <Item>
            <strong>単語選択。</strong> 多くのエディターやターミナルではダブルクリックによる選択が{" "}
            <C>-</C> で止まるため、ID の半分しかコピーできないことがあります。コピーボタンを使ってください。
          </Item>
          <Item>
            <strong>ソートできない。</strong> Nano ID はランダムなので作成順を表さず、UUID v4 と同様に
            B-tree インデックスへの挿入が分散します。
          </Item>
        </List>
      </Section>

      <Section title="Nano ID と UUID の比較">
        <P>
          UUID v4 はハイフンを含めて 36 文字で、122 ビットのランダム性を持ちます。デフォルトの Nano ID は
          21 文字で 126 ビットを持ちます。各文字が 16 進数 1 桁の 4 ビットではなく 6 ビットを持つからです。
          データベースのカラム、API、ライブラリがその形式を想定しているなら UUID を、URL やファイル名など
          人が読む場所に値が現れるなら Nano ID を選んでください。
          <ToolLink id="uuid-generator" locale="ja">UUID ジェネレーター</ToolLink> は v4 UUID を生成し、
          <ToolLink id="random-string-generator" locale="ja">ランダム文字列ジェネレーター</ToolLink> は
          16 進数や数字のみといった他のアルファベットに対応しています。
        </P>
        <Pre label="JavaScript (nanoid package)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          ID はブラウザ内で生成されます。ツールはそれらをどこにも送信せず、保存もしません。ページを
          再読み込みすると消えてしまうので、必要なものは先にコピーしてください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Nano ID とは何ですか?",
      answer:
        "URL セーフな文字 (A-Z、a-z、0-9、アンダースコア、ハイフン) で構成される短いランダムな ID です。デフォルトの長さは 21 文字で、126 ビットのランダム性を持ちます。",
    },
    {
      question: "Nano ID は UUID より短いですか?",
      answer:
        "はい。デフォルトの Nano ID は 21 文字で、ハイフン付きの UUID の 36 文字より短く、ランダム性もわずかに高くなっています (UUID v4 の 122 ビットに対して 126 ビット)。",
    },
    {
      question: "Nano ID が衝突する可能性はどれくらいですか?",
      answer:
        "デフォルトの 21 文字では、1 回の衝突の確率が 1% になるまでに約 1.3 × 10¹⁸ 個の ID が必要で、毎秒 100 万個のペースで 4.14万 年かかります。短い ID はずっと早く衝突し、8 文字では約 238万 個の ID で同じ 1% に達します。ツールは入力した長さに対するこの見積もりを「長さ」フィールドの下に表示します。",
    },
    {
      question: "Nano ID は URL で使えますか?",
      answer:
        "はい。すべての文字が RFC 3986 の非予約文字に含まれるので、パスやクエリ文字列でパーセントエンコードは不要です。",
    },
    {
      question: "Nano ID を一度にたくさん生成できますか?",
      answer:
        "はい。「ID の数」を 1 から 100 の任意の値に設定し、「Nanoid を生成」を押してください。ID は 1 行に 1 つずつ表示され、1 つのコピーボタンですべてコピーできます。",
    },
  ],
};
