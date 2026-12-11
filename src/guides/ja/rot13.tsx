import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "ROT13 デコーダー/エンコーダー",
  features: [
    "ROT13 のテキストをデコード",
    "テキストを ROT13 でエンコード",
    "大文字と小文字を保持",
    "数字、句読点、スペース、改行はそのまま",
    "結果をワンクリックでコピー",
  ],
  body: (
    <>
      <Section title="ROT13 をデコードまたはエンコードする">
        <P>
          テキストを貼り付けて <strong>変換 (ROT13)</strong> を押します。ROT13 を 2 回適用すると元の
          テキストに戻るため、同じボタンでデコードもエンコードもできます。<C>Uryyb</C> は <C>Hello</C>{" "}
          に、<C>Hello</C> は <C>Uryyb</C> になります。
        </P>
        <P>
          動くのは A-Z と a-z の 26 文字のラテン文字だけです。各文字は 13 文字分ずれ、大文字小文字は
          保たれます。数字、句読点、スペース、改行はそのままの位置に残り、アクセント付きの文字や他の
          文字体系も同様です。<C>café</C> は <C>pnsé</C> になります。変換はブラウザ内で実行され、ツールは
          テキストを送信も保存もしません。
        </P>
      </Section>

      <Section title="ROT13 の仕組み">
        <P>
          ROT13 は「13 文字分回転させる (rotate by 13 places)」という意味です。アルファベットを円形に
          並べ、各文字を 13 文字先の文字に置き換えます。アルファベットは 26 文字なので 13 はちょうど円の
          半分にあたり、A と N、B と O というように入れ替わります。
        </P>
        <Table
          caption="ROT13 の換字表"
          head={["文字", "変換後", "文字", "変換後"]}
          rows={alphabetRows}
        />
        <P>
          小文字も同じ表に従います。計算例: <C>Hello, World!</C> は <C>Uryyb, Jbeyq!</C> になります。
          H は U に、e は r に、2 つの l は y に、o は b に移り、カンマ、スペース、感嘆符はそのまま
          コピーされます。
        </P>
      </Section>

      <Section title="ROT13 のテキストを見分ける方法">
        <P>ROT13 は単語の長さ、スペース、句読点を保つので、英語のテキストは綴りが奇妙なだけで文の形のまま見えます。次の手がかりを探してください。</P>
        <List>
          <Item>
            繰り返し現れる短い単語: <C>gur</C> (the)、<C>naq</C> (and)、<C>vf</C> (is)、
            <C>bs</C> (of)、<C>gb</C> (to)。<C>Gur dhvpx oebja sbk</C> のような行は{" "}
            <C>The quick brown fox</C> にデコードされます。
          </Item>
          <Item>名前そのものをエンコードしたもの: <C>EBG13</C> は ROT13 です。</Item>
          <Item>
            文字は意味をなさないのに、数字や記号は意味が通るもの。たとえば読めない単語の周りにある日付、
            価格、URL の構造などです。
          </Item>
          <Item>
            おかしな位置にある重なった文字: 英語の「ll」は <C>yy</C> に、「ee」は <C>rr</C> になります。
          </Item>
        </List>
        <P>
          確信が持てなければ、一度変換してみてください。本物の ROT13 ならすぐに読めるテキストになり、
          そうでなければ崩れたままです。
        </P>
      </Section>

      <Section title="ROT13、シーザー暗号、ROT47 の違い">
        <P>
          ROT13 はシフト量を 13 に固定したシーザー暗号です。一般的な{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">シーザー暗号</Ext> は 1 から 25 の
          任意のシフト量を使え、その場合デコードには逆方向のシフトが必要です。自分自身が逆変換になるのは
          13 だけで、だからこのツールではボタン 1 つで済みます。
        </P>
        <P>
          ROT47 は <C>!</C> (33) から <C>~</C> (126) までの 94 個の印字可能な ASCII 文字を 47 文字分
          回転させるので、数字や句読点も変わります。ROT5 は数字 0-9 だけを 5 つ回転させ、ROT18 は文字に
          ROT13 を、数字に ROT5 を組み合わせたものです。このツールは ROT13 だけを行い、数字と記号は
          そのまま残します。
        </P>
      </Section>

      <Section title="ROT13 は暗号化か?">
        <P>
          いいえ。鍵がなく、誰でも一手で元に戻せるので、ROT13 には秘匿性がまったくありません。ちらっと
          見ただけでは読めないようにするもので、実際その用途で使われています。Usenet でのネタバレや
          オチ、パズルやジオキャッシングのヒント、CTF 大会の小手調べの問題などです。
        </P>
        <P>
          データを保護するには、検証済みのライブラリによる本物の暗号化を使ってください。データを保存せずに
          指紋を取ったり比較したりするには、たとえば{" "}
          <ToolLink id="hash-generator" locale="ja">ハッシュ / チェックサム</ToolLink> ツールでハッシュを
          使います。他の遊び心のあるエンコードなら、
          <ToolLink id="morse-code" locale="ja">Morse コード翻訳</ToolLink> や{" "}
          <ToolLink id="binary-text" locale="ja">バイナリエンコーダー/デコーダー</ToolLink> を試して
          みてください。
        </P>
      </Section>

      <Section title="例">
        <Table
          caption="ROT13 の例"
          head={["ケース", "入力", "出力"]}
          rows={[
            ["シンプルなテキスト", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["数字と記号を含む", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["2 回変換すると元に戻る", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ROT13 はどうやってデコードしますか?",
      answer:
        "ROT13 のテキストを貼り付けて「変換 (ROT13)」を押してください。デコードとエンコードは同じ操作なので、出力は元のテキストになります。たとえば Uryyb, Jbeyq! は Hello, World! になります。",
    },
    {
      question: "ROT13 を 2 回かけると打ち消し合うのはなぜですか?",
      answer:
        "アルファベットは 26 文字で、ROT13 は 13 ずらすので、2 回ずらすと合計 26 となり、円を 1 周して元の文字に戻ります。そのため ROT13 は自分自身が逆変換になります。",
    },
    {
      question: "ROT13 とシーザー暗号の違いは何ですか?",
      answer:
        "ROT13 はシフト量を 13 に固定したシーザー暗号です。シーザー暗号は任意のシフト量を使えますが、エンコードと同じ操作でデコードできるのはシフト量 13 の場合だけです。",
    },
    {
      question: "ROT13 のテキストはどう見分けますか?",
      answer:
        "単語の長さや句読点は普通なのに綴りが奇妙なこと、そして gur (the)、naq (and)、vf (is) のようなよく使われる単語を探してください。一度変換すればはっきりします。本物の ROT13 なら読めるテキストになります。",
    },
    {
      question: "ROT13 は安全ですか?",
      answer:
        "いいえ。鍵がなく、誰でも一瞬で元に戻せます。ネタバレやパズルの答えを隠すために使い、パスワードや個人データの保護には決して使わないでください。",
    },
    {
      question: "ROT47 とは何ですか?",
      answer:
        "ROT47 は ! から ~ までの 94 個の印字可能な ASCII 文字すべてを 47 文字分回転させるので、文字だけでなく数字や記号も変わります。このツールは ROT13 だけを適用し、数字と記号はそのまま残します。",
    },
  ],
};
