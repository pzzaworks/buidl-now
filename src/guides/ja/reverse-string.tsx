import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "文字列反転: テキストをオンラインで逆順にする",
  features: [
    "入力に合わせてテキストを 1 文字ずつ反転",
    "絵文字、国旗、アクセント付きの文字は崩れない",
    "複数行のテキストにも対応",
    "反転したテキストを入力に戻して入れ替え",
    "入力の文字数と単語数を表示",
    "反転したテキストをワンクリックでコピー",
    "ブラウザ内で実行",
  ],
  body: (
    <>
      <Section title="任意のテキストを反転する">
        <P>
          <strong>入力テキスト</strong> に入力または貼り付けると、入力に合わせて反転した結果が{" "}
          <strong>反転されたテキスト</strong> にコピーボタン付きで表示されます。押すボタンはありません。
          2 つのフィールドの下には、入力の <strong>文字数</strong> と <strong>単語数</strong> が
          表示されます。
        </P>
        <Pre label="入力テキスト → 反転されたテキスト">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          この例では <strong>文字数</strong> は 13、<strong>単語数</strong> は 2 と表示されます。単語は
          スペース、タブ、改行で区切られたテキストのまとまりとして数えるので、句読点は接している単語の
          一部になります。
        </P>
        <List>
          <Item>
            <strong>入力／出力を入れ替え</strong> は反転したテキストを入力にコピーし、それがもう一度
            反転されます。<C>stressed</C> で入れ替えると、入力は <C>desserts</C> に、出力は{" "}
            <C>stressed</C> に戻ります。入れ替えるものがない間、ボタンは無効になります。
          </Item>
          <Item>
            <strong>リセット</strong> は入力をクリアし、それに伴って出力とカウントもクリアされます。
          </Item>
        </List>
      </Section>

      <Section title="反転される範囲">
        <P>
          入力全体が、スペース、句読点、改行も含めて 1 つの文字列として反転されます。つまり各行の中の
          文字だけでなく、行の順序や単語の順序も逆になります。各単語を読める形のまま単語の順序だけを
          逆にするわけではありません。
        </P>
        <Table
          caption="テキストの反転例"
          head={["入力テキスト", "反転されたテキスト", "備考"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "句読点とスペースも移動する"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "回文: 文字は同じだが、スペースの位置が変わる"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "逆さ言葉: 逆から読むと別の単語になる"],
            [
              <span key="i">
                <C>first / second</C> (2 行)
              </span>,
              <C key="o">dnoces / tsrif</C>,
              "2 行目が先に来る",
            ],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "バイト単位ではなく文字単位で反転"],
          ]}
        />
        <P>
          最後の行は 16 進数データで重要です。<C>0x1234</C> を 1 文字ずつ反転すると <C>4321x0</C> に
          なりますが、これはバイトスワップではありません。バイト <C>12 34</C> を逆順にすると{" "}
          <C>34 12</C> です。ビッグエンディアンとリトルエンディアンを変換する場合は、16 進数 2 桁ずつの
          ペアでバイトを反転してください。
        </P>
      </Section>

      <Section title="絵文字とアクセント付きの文字">
        <P>
          ツールは、
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode テキスト分割</Ext>{" "}
          のルールで定義される書記素クラスター (読み手が 1 文字として見る単位) ごとに反転します。多くの
          文字は複数のコードユニットとして格納されており、生のコードユニットを反転するとバラバラに
          なってしまいます。クラスターを保つことで、次のようになります。
        </P>
        <List>
          <Item>
            <strong>絵文字は崩れません。</strong> <C>a😀b</C> は <C>b😀a</C> に反転されます。国旗、
            結合子で組み立てた家族の絵文字、肌の色付きの絵文字はそれぞれ 1 つのクラスターなので、
            <C>🇹🇷 👨‍👩‍👧 👍🏽</C> は <C>👍🏽 👨‍👩‍👧 🇹🇷</C> になります。
          </Item>
          <Item>
            <strong>アクセントは元の文字に付いたままです。</strong> <C>café</C> を <C>e</C> と結合用
            アクセント U+0301 で入力した場合、アクセントは <C>e</C> と一緒に移動し、結果は{" "}
            <C>éfac</C> になります。合成済みの <C>é</C> (U+00E9) の場合と同じです。
          </Item>
          <Item>
            <strong>文字数は見たとおりの数を数えます。</strong> 絵文字は 1 と数えるので、<C>a😀b</C> は
            3、<C>🇹🇷 👨‍👩‍👧 👍🏽</C> はスペースを含めて 5 と表示されます。
          </Item>
        </List>
        <P>
          自分のコードで同じことをするには、<C>split(&quot;&quot;)</C> ではなく{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          でテキストを分割します。
        </P>
        <Pre label="JavaScript: 書記素クラスター単位で反転">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="反転したテキストが役立つ場面">
        <List>
          <Item>単語やフレーズが回文かどうかを確認する。</Item>
          <Item>パーサー、検索インデックス、ソート処理のテスト用文字列を作る。</Item>
          <Item>パズル、言葉遊び、簡単な鏡文字の効果。</Item>
        </List>
        <P>
          反転は暗号化でも難読化でもありません。同じツールを使えば誰でも元に戻せます。
        </P>
      </Section>

      <Section title="関連するテキストツール">
        <P>
          別のシンプルな文字変換なら <ToolLink id="rot13" locale="ja">ROT13 暗号</ToolLink> を
          試してください。絵文字やアクセントの裏にあるコードユニットやエスケープを確認するには、
          <ToolLink id="unicode-escape" locale="ja">Unicode エスケープエンコーダー</ToolLink> または{" "}
          <ToolLink id="hex-text" locale="ja">Hex エンコーダー/デコーダー</ToolLink> を使います。
          大文字小文字を変えるには <ToolLink id="case-converter" locale="ja">ケース変換</ToolLink>、
          単語数、文数、読了時間の統計には <ToolLink id="text-analyzer" locale="ja">テキストアナライザー</ToolLink>{" "}
          を使ってください。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          テキストは入力に合わせてブラウザ内で反転されます。ツールは入力内容を使ってネットワーク
          リクエストを行わず、保存もしません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "文字列をオンラインで反転するにはどうすればよいですか?",
      answer:
        "テキストを「入力テキスト」に入力または貼り付けてください。反転した結果がすぐに「反転されたテキスト」にコピーボタン付きで表示されます。「入力／出力を入れ替え」を押すと、結果が入力に戻ります。",
    },
    {
      question: "反転するのは単語ですか、文字ですか?",
      answer:
        "文字です。テキスト全体がスペースや改行も含めて 1 文字ずつ反転されるので、各単語の中の文字と単語の順序の両方が逆になります。",
    },
    {
      question: "絵文字やアクセント付きの文字にも対応していますか?",
      answer:
        "はい。ツールは UTF-16 のコードユニットではなく書記素クラスター単位で反転するので、絵文字、国旗、肌の色、結合用アクセント付きの文字は崩れません。a😀b は b😀a に反転され、絵文字は 1 文字と数えられます。",
    },
    {
      question: "単語が回文かどうかはどう確認しますか?",
      answer:
        "貼り付けて、入力と反転されたテキストを比べてください。racecar は反転しても racecar です。フレーズの場合は、先にスペースと句読点を取り除き、大文字小文字をそろえてください。テキストは書かれたとおりに反転されるので、never odd or even は neve ro ddo reven になります。",
    },
  ],
};
