import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "文字列トランケーター: 省略記号でテキストを短くする",
  features: [
    "省略記号を含めた最大長までテキストを切り詰め",
    "省略記号の位置は末尾、中央、先頭から選択",
    "単語の途中で切らないよう、単語の境界を尊重するオプション",
    "… などのカスタム省略記号",
    "入力と出力の長さをリアルタイムで表示し、絵文字は 1 文字として数える",
    "ワンクリックで結果をコピー",
  ],
  body: (
    <>
      <Section title="文字列を切り詰める">
        <P>
          <strong>テキスト入力</strong> にテキストを貼り付け、<strong>最大長</strong> を設定します (デフォルトは
          50)。結果は入力に合わせて <strong>切り詰められたテキスト</strong>{" "}
          に表示され、オプションの上の行には入力と出力の長さが文字数で表示されます。すでに収まっているテキストはそのまま返されます。
        </P>
        <P>その他の設定は次のとおりです。</P>
        <List>
          <Item>
            <strong>省略記号</strong>: 切った箇所を示す記号で、デフォルトは <C>...</C> です。1 文字の <C>…</C>{" "}
            (U+2026) を使えば 2 文字節約でき、その他の記号も使えます。空欄にすると <C>...</C> に戻ります。
          </Item>
          <Item>
            <strong>省略記号の位置</strong>: <strong>末尾</strong> は先頭部分を残し、<strong>先頭</strong>{" "}
            は末尾部分を残し、<strong>中央</strong> は両端を残します。
          </Item>
          <Item>
            <strong>単語の境界を尊重する（単語の途中で切らない）</strong>{" "}
            はデフォルトでオンで、単語が分割されないよう切る位置をスペースまで移動します。
          </Item>
        </List>
        <P>
          省略記号も上限に含まれるので、最大長が 20 なら、記号を含めて常に 20 文字以内になります。
          <strong>リセット</strong> はテキストをクリアし、すべての設定をデフォルトに戻します。
        </P>
      </Section>

      <Section title="末尾、中央、先頭の比較">
        <P>
          次の各行は、<C>The quick brown fox jumps over the lazy dog</C> (43 文字) を、デフォルトの{" "}
          <C>...</C> で最大長 20 に短くした結果です。
        </P>
        <Table
          caption="位置と単語の境界の設定ごとの切り詰め結果"
          head={["位置", "単語の境界", "結果", "長さ"]}
          rows={[
            ["末尾", "オン", <C key="r">The quick brown...</C>, "18"],
            ["末尾", "オフ", <C key="r">The quick brown f...</C>, "20"],
            ["中央", "オン/オフどちらでも", <C key="r">The quick...lazy dog</C>, "20"],
            ["先頭", "オン", <C key="r">...the lazy dog</C>, "15"],
            ["先頭", "オフ", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          単語の境界がオンの場合、結果が上限より短くなることがあります。ツールは <C>f...</C>{" "}
          のような中途半端な形を残すより、数文字を犠牲にするほうを選びます。切る位置を移動するのは、スペースが十分近くにある場合だけです。末尾の場合、最後のスペースが上限の最初の
          30% より後ろになければならず、そうでなければ上限の位置で単語が切られます。そのため、非常に長い単語や URL
          が 1 つだけあっても切り詰められます。
        </P>
        <P>
          省略記号に <C>…</C> を使うと、末尾の結果は <C>The quick brown…</C> の 16 文字になります。
        </P>
      </Section>

      <Section title="それぞれの位置の使いどころ">
        <List>
          <Item>
            <strong>末尾</strong>: タイトル、プレビュー、メタディスクリプション、表のセルなど、先頭に意味がある場合に。
          </Item>
          <Item>
            <strong>中央</strong>: ファイルパス、トランザクションハッシュ、ウォレットアドレスなど、両端が重要な識別子に。
          </Item>
          <Item>
            <strong>先頭</strong>: 長いパスやログ行の末尾など、終わりの部分が最も重要な値に。
          </Item>
        </List>
        <P>
          42 文字の Ethereum アドレスを中央で 13 文字に短くすると、<C>0x</C>{" "}
          プレフィックスとそれに続く 3 文字、そして最後の 5 文字が残ります。
        </P>
        <Pre label="アドレスと、中央・最大長 13 での結果">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          短縮したアドレスを表示するときは、完全な値をコピーできるようにしておき、送金する前には見えている文字以外も比較してください。なりすましのアドレスは、最初と最後の数文字が一致するように作られます。
        </P>
      </Section>

      <Section title="エッジケース">
        <List>
          <Item>
            <strong>絵文字やアクセント付きの文字は 1 文字として数える。</strong>{" "}
            長さは UTF-16 のコードユニットではなく、見た目どおりの文字 (
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>{" "}
            で求めた書記素クラスター) で数えるので、<C>Hi 😀😀😀 there</C> は 12
            文字と表示され、絵文字の途中で切られることはありません。最大長 7、末尾、単語の境界オフでは{" "}
            <C>Hi 😀...</C> になります。<C>👨‍👩‍👧</C>{" "}
            のように複数のコードポイントからなる家族の絵文字も 1 文字として数え、丸ごと残すか丸ごと落とします。
            <C>👨‍👩‍👧 family photo</C> を最大長 6 にすると <C>👨‍👩‍👧 f...</C> になります。
          </Item>
          <Item>
            <strong>結果が最大長を超えることはない。</strong>{" "}
            上限が省略記号の長さ以下の場合はテキストを入れる余地がないので、CSS の <C>text-overflow</C>{" "}
            と同じように省略記号そのものが上限で切られます。最大長 2 なら <C>..</C>、3 なら <C>...</C>{" "}
            になります。中央モードでは奇数の 1 文字は先頭側に割り当てられるので、最大長 4 なら <C>T...</C>、5 なら{" "}
            <C>T...g</C> になります。
          </Item>
          <Item>
            <strong>最大長が 0 または空欄なら 50 とみなす。</strong>{" "}
            空の文字列を出力するのではなく、欄がデフォルト値に戻ります。
          </Item>
          <Item>
            <strong>バイト数の上限は別物。</strong> データベースの列、SMS
            のセグメント、一部の API は文字数ではなくバイト数で制限します。UTF-8 ではアクセント付きの文字は 2 バイト、絵文字は 4
            バイトを使うので、50 文字の文字列が 50 バイトを大きく超えることもあります。
          </Item>
        </List>
      </Section>

      <Section title="コードと CSS での切り詰め">
        <P>表示だけが目的なら、CSS でテキストを変えずに省略記号を付けられます。</P>
        <Pre label="CSS (1 行)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            MDN の text-overflow
          </Ext>{" "}
          を参照してください。ページタイトル、通知、最大長のある欄など、上限がデータの一部である場合は、文字列そのものを切り詰めてください。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>切り詰めは入力に合わせてブラウザ内で行われます。ツールがテキストを送信したり保存したりすることはありません。</P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            上限を決める前に
            <ToolLink id="text-analyzer" locale="ja">文字数、単語数、行数を数える</ToolLink>。
          </Item>
          <Item>
            タイトルから
            <ToolLink id="slug-generator" locale="ja">URL スラッグを生成する</ToolLink>。
          </Item>
          <Item>
            スペースで上限を使い切らないよう、先に
            <ToolLink id="whitespace-remover" locale="ja">余分な空白をまとめる</ToolLink>。
          </Item>
          <Item>
            表示用に短くする前に
            <ToolLink id="address-checksum" locale="ja">Ethereum アドレスのチェックサムを確認する</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "省略記号は最大長に含まれますか?",
      answer:
        "はい。最大長 20 でデフォルトの 3 点の省略記号なら、残るテキストは最大 17 文字なので、結果が 20 文字を超えることはありません。上限が省略記号より大きくない場合は、省略記号そのものが収まるように短くなります。",
    },
    {
      question: "単語の途中で切らずに切り詰めるにはどうすればよいですか?",
      answer:
        "単語の境界を尊重するをオンのままにしてください。切る位置が最も近いスペースまで戻るので、結果は上限より数文字短くなることがあります。The quick brown fox jumps over the lazy dog を 20 文字にすると、The quick brown f... ではなく The quick brown... になります。",
    },
    {
      question: "ウォレットアドレスやハッシュを中央で短くするにはどうすればよいですか?",
      answer:
        "省略記号の位置で中央を選び、希望の長さを設定します。Ethereum アドレスを最大長 13 にすると、最初の 5 文字と最後の 5 文字の間に ... が入った形になります。たとえば 0x71C...8976F です。",
    },
    {
      question: "絵文字やアクセント付きの文字はどう数えられますか?",
      answer:
        "それぞれ 1 文字として数えます。ツールは見た目どおりの文字である書記素クラスターを数えるので、絵文字、国旗、結合アクセント付きの文字は 1 回だけ数えられ、途中で切られることはありません。JavaScript の String の length は代わりに UTF-16 のコードユニットを数えるので、絵文字ではより大きな数になります。",
    },
  ],
};
