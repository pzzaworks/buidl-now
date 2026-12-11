import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "単語頻度カウンター",
  features: [
    "各単語の出現回数を入力に合わせてカウント",
    "回数、割合、バー付きのランキング",
    "よく使われる 119 個の英語のストップワードを除外するオプション",
    "デフォルトで大文字と小文字を区別せず、区別するオプションも用意",
    "最小単語長のフィルター",
    "アクセント付き文字やあらゆる文字体系に対応",
    "上位 1 から 500 単語を表示",
  ],
  body: (
    <>
      <Section title="単語の頻度を数える">
        <P>
          <strong>テキスト入力</strong>にテキストを貼り付けます。回数は入力に合わせて更新されます。2 つのボックスに<strong>総単語数</strong>と<strong>固有の単語数</strong>が表示され、<strong>単語頻度</strong>のリストでは単語が多い順に並び、それぞれの回数、全体に占める割合、最上位の単語を基準にしたバーが表示されます。
        </P>
        <P>結果は 4 つの設定で調整できます。</P>
        <List>
          <Item>
            <strong>上位 N 単語を表示</strong>: 表示する行数で、デフォルトは 25、最大 500 です。上の合計は常にすべての単語を対象にします。
          </Item>
          <Item>
            <strong>最小単語長</strong>: これより短い単語をスキップします。デフォルトは 1 です。
          </Item>
          <Item>
            <strong>一般的な単語を無視 (the, and, is など)</strong>: デフォルトでオンです。よく使われる 119 個の英語のストップワードを除外します。
          </Item>
          <Item>
            <strong>大文字と小文字を区別</strong>: デフォルトでオフです。オフのときは <C>Cat</C> と <C>cat</C> がまとめて数えられ、小文字で表示されます。オンのときは別々に数えられ、書かれたとおりに表示されます。
          </Item>
        </List>
      </Section>

      <Section title="具体例">
        <Pre label="テキスト">{wordFrequencySample}</Pre>
        <P>デフォルトの設定では、総単語数 16、固有の単語数 12 になります。</P>
        <Table
          caption="デフォルト設定での上位の単語"
          head={["順位", "単語", "回数", "割合"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>この例から、単語の数え方についていくつかのことがわかります。</P>
        <List>
          <Item>
            <strong>割合は数えた単語に対するものです。</strong>先にストップワードが除外されるので、16 個中 2 個で 12.5% です。ストップワードのオプションのチェックを外すと、<C>the</C> が 26 語中 5 回、19.2% で 1 位になります。
          </Item>
          <Item>
            <strong>同数の場合は最初に出現した順になります。</strong><C>cat</C>、<C>hat</C>、<C>cats</C>、<C>42</C> はいずれも 2 回出現し、最初に現れた順に並びます。
          </Item>
          <Item>
            <strong>語幹処理は行いません。</strong><C>cat</C>、<C>cats</C>、<C>cat&apos;s</C> は 3 つの異なる単語で、<C>hat</C> と <C>hats</C> も別の単語です。
          </Item>
          <Item>
            <strong>数字も単語として数えられる</strong>ので、<C>42</C> がリストに表示されます。最小単語長を 4 に上げると、残るのは <C>cats</C> (2)、<C>cat&apos;s</C>、<C>cat-lovers</C>、<C>rule</C>、<C>hats</C> だけで、6 単語、固有の単語は 5 個になります。
          </Item>
        </List>
      </Section>

      <Section title="単語の区切り方">
        <P>
          単語は Unicode の単語分割で見つけます。これは、ブラウザがダブルクリックで単語を選択するときと同じルールです。どの文字体系でも英字と数字は単語の一部になり、それ以外は区切り文字になります。その結果、次のようになります。
        </P>
        <List>
          <Item>
            短縮形と所有格はひとまとまりのままです: <C>cat&apos;s</C>、<C>don&apos;t</C>。
          </Item>
          <Item>
            ハイフンでつながった複合語もひとまとまりのままです。<C>Cat-lovers</C> は 1 つの単語で、<C>cat-lovers</C> として表示されます。
          </Item>
          <Item>
            カンマ、ピリオド、コロン、ダブルクォートなどの句読点が単語にくっつくことはありません。
          </Item>
          <Item>
            <strong>アクセント付き文字や他の文字体系も単語の一部です。</strong><C>Café naïve résumé café</C> からは <C>café</C> (2)、<C>naïve</C>、<C>résumé</C> が、<C>Привет мир, привет</C> からは <C>привет</C> (2) と <C>мир</C> が得られます。アクセントを独立した結合文字として入力した場合も、合成済みの文字と同じ単語として数えられます。
          </Item>
        </List>
      </Section>

      <Section title="ストップワードと大文字・小文字">
        <P>
          ストップワードは、冠詞、代名詞、前置詞、助動詞のような短くて頻繁に使われる単語です (<C>the</C>、<C>and</C>、<C>is</C>、<C>of</C>、<C>you</C>、<C>would</C>)。これらを除外すると、テキストの話題を表す単語が上位に来ます。キーワードのチェックやコンテンツ分析では、たいていそれが望ましい結果です。リストは英語のみです。
        </P>
        <P>
          ストップワードは、<strong>大文字と小文字を区別</strong>がオンのときでも大文字・小文字を区別せずに照合されるので、文頭の大文字の <C>The</C> も <C>the</C> と同じように除外されます。上の例では、大文字と小文字を区別するモードでも 16 単語、固有の単語 12 個のままで、違いは <C>Cat-lovers</C> が大文字を保つことだけです。名前や頭字語を普通の単語と区別したいときに、大文字と小文字の区別をオンにしてください。
        </P>
      </Section>

      <Section title="用途">
        <List>
          <Item>下書き、README、リリースノートで使いすぎている単語を見つける。</Item>
          <Item>ランディングページや記事が実際にどの用語を強調しているかを確認する。</Item>
          <Item>
            貼り付けた列の中で最もよく出てくる値 (ステータスコード、タグ、イベント名など) を見つける。
          </Item>
        </List>
        <P>
          すべては入力に合わせてブラウザ内で動作し、テキストがどこかに送信されたり保存されたりすることはありません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            文字数、単語数、文の数、行数を数えるなら <ToolLink id="text-analyzer" locale="ja">テキストアナライザー</ToolLink>。
          </Item>
          <Item>
            リストの重複しない値を得るなら <ToolLink id="remove-duplicates" locale="ja">重複行の削除</ToolLink>。
          </Item>
          <Item>
            行を A から Z、または Z から A の順に並べるなら <ToolLink id="line-sorter" locale="ja">行の並べ替え</ToolLink>。
          </Item>
          <Item>
            大文字・小文字がそろったテキストで、大文字と小文字を区別して数えたい場合は、数える前に <ToolLink id="case-converter" locale="ja">テキストのケースを変換</ToolLink>してください。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "各単語が何回出現するかを数えるには?",
      answer:
        "入力欄にテキストを貼り付けます。ツールはすべての単語を、回数と全体に占める割合とともに、頻度の高い順に一覧表示し、入力に合わせて更新します。",
    },
    {
      question: "ストップワードとは何ですか?",
      answer:
        "ストップワードは the、and、is、of のような非常によく使われる単語です。一般的な単語を無視をオンにすると、119 個の英語のストップワードが回数と割合から除外され、意味のある単語が目立つようになります。",
    },
    {
      question: "cat と cats は同じ単語として数えられますか?",
      answer:
        "いいえ。ツールは語幹処理を行わないので、単数形と複数形、cat's のような所有格、その他の変化形は別々に数えられます。",
    },
    {
      question: "単語カウンターはアクセント付き文字に対応していますか?",
      answer:
        "はい。単語は Unicode の単語分割で見つけるので、café や naïve、キリル文字やギリシャ文字などの文字体系の単語もひとまとまりで数えられます。ストップワードのリストは英語のみです。",
    },
  ],
};
