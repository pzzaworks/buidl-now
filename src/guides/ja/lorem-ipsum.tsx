import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Lorem Ipsum ジェネレーター: 段落、文、単語単位のダミーテキスト",
  features: [
    "ダミーテキストを段落、文、単語の単位で生成",
    "生成する数を 1 から 100 の範囲で指定",
    "おなじみの書き出し Lorem ipsum dolor sit amet を任意で付加",
    "生成したテキストをワンクリックでコピー",
    "ブラウザ内で実行",
  ],
  body: (
    <>
      <Section title="ダミーテキストを生成する">
        <P>
          <strong>個数</strong> を設定し、<strong>種類</strong> (
          <strong>段落</strong>、<strong>文</strong>、<strong>単語</strong>) を選んで{" "}
          <strong>Lorem Ipsum を生成</strong> を押します。結果はコピーボタン付きで{" "}
          <strong>生成されたテキスト</strong> に表示されます。ページを開いた時点では 3 段落が選択され、
          <strong>&quot;Lorem ipsum dolor sit amet&quot; で開始</strong>{" "}
          オプションにチェックが入っているので、ワンクリックでおなじみの書き出しで始まる 3 つの段落が
          得られます。
        </P>
        <P>
          押すたびに新しいテキストが生成されます。単語は元の文章の語彙 (<C>dolor</C>、<C>tempor</C>、
          <C>exercitation</C> など 62 個のラテン語の単語) からランダムに選ばれるため、出力は Lorem Ipsum
          らしく見えますが、元の文章を一語一語そのまま繰り返すことはありません。
        </P>
      </Section>

      <Section title="段落、文、単語">
        <Table
          caption="種類ごとの生成内容"
          head={["種類", "個数の意味", "出力の形"]}
          rows={[
            [
              "段落",
              "段落の数",
              "それぞれ 3 から 6 文で、段落は空行で区切られる",
            ],
            [
              "文",
              "文の数",
              "それぞれ 5 から 14 単語で、最初の単語は大文字で始まり、ピリオドで終わり、スペースでつながる",
            ],
            [
              "単語",
              "単語の数",
              "スペースで区切られた単語で、最初の単語は大文字で始まり、末尾にピリオドが付く",
            ],
          ]}
        />
        <P>
          ランダムな文にはカンマが含まれず、同じ単語が 2 回続くこともあります。レイアウトの確認には
          問題ありませんが、近くで見ると本物の文章のようには見えません。
        </P>
      </Section>

      <Section title="おなじみの書き出し">
        <P>
          <strong>&quot;Lorem ipsum dolor sit amet&quot; で開始</strong> にチェックを入れると、出力は
          よく知られた最初の文で始まります。そのうちどれだけが使われるかは種類によって異なります。
        </P>
        <List>
          <Item>
            <strong>文</strong>: 最初の文は常に{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C> で、残りはランダムです。
            個数が 1 なら、ちょうどその文だけになります。
          </Item>
          <Item>
            <strong>段落</strong>: 最初の段落は同じ文で始まり、その後に 3 つのランダムな文が続きます。
            以降の段落は完全にランダムです。
          </Item>
          <Item>
            <strong>単語</strong>: 最初の 5 単語は書き出しから取られ、個数に合わせて切り詰められます。
            3 単語なら <C>Lorem ipsum dolor.</C>、5 単語なら <C>Lorem ipsum dolor sit amet.</C> に
            なります。6 単語以上では、元の文のカンマの後にランダムな単語が続きます。
          </Item>
        </List>
        <Pre label="単語、個数 7 (最後の 2 単語はランダム)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          このオプションのチェックを外すと、最初の単語からランダムなテキストが得られます。1 つのページに
          ある複数のプレースホルダーがすべて同じ書き出しにならないようにしたいときに便利です。
        </P>
      </Section>

      <Section title="個数の制限">
        <P>
          個数は 1 から 100 の整数でなければなりません。空のフィールド、<C>0</C>、負の数、
          <C>2.5</C> のような小数、手入力した 100 を超える数では、フィールドの下に{" "}
          <strong>1〜100 の整数を入力してください。</strong> と表示され、テキストは生成されません。
          100 を超える段落が必要な場合は、2 回生成して結果を結合してください。
        </P>
      </Section>

      <Section title="Lorem Ipsum の由来">
        <P>
          Lorem Ipsum は、キケロの <em>De finibus bonorum et malorum</em> (紀元前 45 年) から取った
          ラテン語を崩したものです。1960 年代に Letraset の転写シートを通じて埋め草のテキストとして広まり、
          その後 DTP ソフトウェアにも採用され、今でも多くのデザインツールでデフォルトのプレースホルダーに
          なっています。読めない文章なので、人は内容ではなくタイポグラフィとレイアウトを評価します。歴史と
          元の文章については{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Wikipedia の Lorem ipsum の記事</Ext> を
          参照してください。
        </P>
        <P>
          ダミーテキストには限界があります。実際の文章は通常もっと長かったり短かったりし、言語によっては
          長い単語を使い、見出し、リスト、リンクも含みます。公開前には、すべてのプレースホルダーを
          置き換えてください。本番のページに Lorem Ipsum が残っているのはよくあるミスで、スクリーン
          リーダーはそれを意味のない言葉として読み上げてしまいます。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            ダミーテキストや実際の文章の長さ、単語数、読了時間は{" "}
            <ToolLink id="text-analyzer" locale="ja">テキストアナライザー</ToolLink> で確認できます。
          </Item>
          <Item>
            テキストを決まった文字数で切り詰めるには{" "}
            <ToolLink id="string-truncator" locale="ja">文字列トランケーター</ToolLink> を使います。
          </Item>
          <Item>
            文章ではなくランダムな識別子やテスト用文字列が必要なら、
            <ToolLink id="random-string-generator" locale="ja">ランダム文字列ジェネレーター</ToolLink>{" "}
            を使ってください。
          </Item>
          <Item>
            テキストを Markdown の下書きに入れて、
            <ToolLink id="markdown-preview" locale="ja">Markdown プレビュー</ToolLink> で結果を確認できます。
          </Item>
        </List>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          テキストは JavaScript の <C>Math.random()</C> を使ってブラウザ内で生成されます。サーバーに
          送信されることも保存されることもありません。<C>Math.random()</C> は埋め草のテキストには十分
          ですが、パスワードや鍵のような秘密の情報には適していません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Lorem Ipsum のテキストはどう生成しますか?",
      answer:
        "個数を入力し、「段落」「文」「単語」のいずれかを選んで「Lorem Ipsum を生成」を押してください。テキストはコピーボタン付きで「生成されたテキスト」に表示されます。もう一度ボタンを押すと、新しいランダムなバージョンが得られます。",
    },
    {
      question: "生成される段落の長さはどれくらいですか?",
      answer:
        "ランダムな段落はそれぞれ 3 から 6 文で、各文は 5 から 14 単語です。おなじみの書き出しを持つ最初の段落は 4 文で、Lorem ipsum dolor sit amet, consectetur adipiscing elit. の後に 3 つのランダムな文が続きます。",
    },
    {
      question: "Lorem ipsum で始まらないテキストを生成できますか?",
      answer:
        "はい。生成する前に「\"Lorem ipsum dolor sit amet\" で開始」のチェックを外すと、出力は最初の単語からランダムになります。",
    },
    {
      question: "Lorem Ipsum とはどういう意味ですか?",
      answer:
        "紀元前 45 年に書かれたキケロの De finibus bonorum et malorum から取ったラテン語を崩したものです。ほとんどの単語はラテン語で、一部は途中で切れています。生成されるテキストに意味はありませんが、それこそが狙いで、読み手は内容ではなくレイアウトに集中できます。",
    },
  ],
};
