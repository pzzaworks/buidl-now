import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "リスト比較: 2 つのリストの違いを見つける",
  features: [
    "リスト 1 のみ、リスト 2 のみ、両方のリストにある項目を表示",
    "1 行に 1 項目、前後のスペースは除去し、空行は無視",
    "重複はどの結果でも 1 回だけ表示",
    "結果ごとの項目数",
    "各結果をワンクリックでコピー",
    "ブラウザー内で動作",
  ],
  body: (
    <>
      <Section title="2 つのリストを比較する">
        <P>
          一方のリストを <strong>リスト 1</strong> に、もう一方を <strong>リスト 2</strong>{" "}
          に 1 行に 1 項目ずつ貼り付けて、<strong>リストを比較</strong>{" "}
          を押します。項目数とコピーボタン付きで 3 つの結果が得られます: <strong>リスト 1 のみ</strong>、{" "}
          <strong>リスト 2 のみ</strong>、<strong>両方のリスト</strong> です。
        </P>
        <P>ルールはシンプルで厳密です:</P>
        <List>
          <Item>各行が 1 つの項目です。行頭と行末のスペースとタブは除去されます。</Item>
          <Item>空行は無視されます。</Item>
          <Item>
            一致判定は完全一致で、大文字と小文字を区別します: <C>Bob@example.com</C> と{" "}
            <C>bob@example.com</C> は別の項目です。
          </Item>
          <Item>
            重複は結果から取り除かれます。各結果では項目が 1 回だけ、そのリストで最初に現れた順に表示されます (両方のリストはリスト 1 の順序に従います)。
          </Item>
        </List>
        <P>
          比較はブラウザー内で行われ、ツールはリストを送信も保存もしません。
        </P>
      </Section>

      <Section title="3 ステップで 2 つのリストを比較する方法">
        <List ordered>
          <Item>最初のリストを 1 行に 1 項目ずつリスト 1 に貼り付けます。</Item>
          <Item>2 番目のリストをリスト 2 に貼り付けます。</Item>
          <Item>
            <strong>リストを比較</strong>{" "}
            を押し、必要な結果を見出しの横にあるコピーアイコンでコピーします。<strong>リセット</strong>{" "}
            で両方のリストがクリアされます。
          </Item>
        </List>
      </Section>

      <Section title="リスト 1 のみ、リスト 2 のみ、両方">
        <P>
          3 つの結果は基本的な集合演算です。リスト 1 を A、リスト 2 を B とすると、{" "}
          <strong>リスト 1 のみ</strong> は差集合 A - B、{" "}
          <strong>リスト 2 のみ</strong> は B - A、<strong>両方のリスト</strong> は A と B の共通部分 (積集合) です。2 つの「のみ」の結果を合わせると対称差になります: どちらか一方のリストにだけある項目すべてです。
        </P>
        <Pre label="例">{`
List 1: apple, banana, orange   (one per line)
List 2: banana, grape, orange

リスト 1 のみ (1): apple
リスト 2 のみ (1): grape
両方のリスト (2):  banana, orange
`}</Pre>
        <P>
          ベン図で表すと、<C>apple</C> は左の円だけに、<C>grape</C> は右の円だけに、{" "}
          <C>banana</C> と <C>orange</C> は重なった部分に入ります。
        </P>
      </Section>

      <Section title="よくある使い方">
        <P>
          典型的な用途: ニュースレターの購読者のうち CRM のエクスポートに含まれていない人を見つける、倉庫のレポートにはあるがショップにはない SKU を見つける、2 回のエクスポートの間にグループに参加した、または脱退したユーザー名を見つける、などです。次は、余分なスペース、重複、大文字と小文字の違いというよくある乱れを含むメールアドレスのリストです:
        </P>
        <Pre label="メールアドレスのリスト">{`
List 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

List 2:
bob@example.com
carol@example.com
dave@example.com

リスト 1 のみ (2): alice@example.com, Bob@example.com
リスト 2 のみ (2): bob@example.com, dave@example.com
両方のリスト (1):  carol@example.com
`}</Pre>
        <P>
          インデントされた <C>alice@example.com</C>{" "}
          の重複は除去されて 1 回だけ表示されますが、<C>Bob@example.com</C> と{" "}
          <C>bob@example.com</C>{" "}
          は大文字と小文字が異なるため一致しません。これを解決する方法は下のヒントを参照してください。
        </P>
        <SubSection title="Excel や Google スプレッドシートの列を比較する">
          <P>
            スプレッドシートで 1 つの列を選択してコピーし、リスト 1 に貼り付けます。もう一方の列も同様にリスト 2 に貼り付けます。各セルは 1 行ずつ入り、すべての行が前後の空白を除去されるので Windows の改行コードも問題なく扱えます。列は 1 つずつコピーしてください: 複数の列をコピーすると、各行がセル間にタブを含む 1 行として貼り付けられ、行全体が 1 つの項目になってしまいます。
          </P>
        </SubSection>
        <SubSection title="ウォレットアドレスのリストを比較する">
          <P>
            許可リスト (allowlist) をトークン保有者やエアドロップの請求者と比較する場合も同じ方法で行えますが、1 つ注意点があります。Ethereum のアドレスは大文字と小文字が混在した{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55 チェックサム</Ext>{" "}
            形式で書かれることが多い一方、多くのエクスポートは小文字を使います。{" "}
            <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>{" "}
            とその小文字形は同じアドレスですがテキストとしては異なるため、一致しません。まず{" "}
            <ToolLink id="case-converter" locale="ja">ケース変換</ToolLink>{" "}
            で両方のリストを小文字に変換してください。1 つのアドレスのチェックサム形式を確認または生成するには、{" "}
            <ToolLink id="address-checksum" locale="ja">アドレスチェックサムツール</ToolLink>{" "}
            を使います。
          </P>
        </SubSection>
      </Section>

      <Section title="きれいな結果を得るためのヒント">
        <Table
          caption="よくある問題と解決方法"
          head={["問題", "解決方法"]}
          rows={[
            [
              "同じ項目で大文字と小文字が異なる",
              <>
                先に両方のリストの <ToolLink id="case-converter" locale="ja">大文字と小文字を統一</ToolLink>{" "}
                する
              </>,
            ],
            [
              "1 行にカンマ区切りのリスト",
              "先にエディターで各カンマを改行に置き換える。1 行全体が 1 つの項目として扱われるため",
            ],
            [
              "結果をアルファベット順に並べたい",
              <>
                結果を <ToolLink id="line-sorter" locale="ja">行ソート</ToolLink> に貼り付ける
              </>,
            ],
            [
              "1 つのリスト内の重複",
              <>
                結果はすでに重複が除去されている。1 つのリストを整理するには{" "}
                <ToolLink id="remove-duplicates" locale="ja">重複削除</ToolLink> を使う
              </>,
            ],
          ]}
        />
        <P>
          除去されるのは行の両端のスペースだけです。項目内のスペースは区別されるので、スペースが 2 つの{" "}
          <C>New  York</C> は <C>New York</C> と一致しません。
        </P>
      </Section>

      <Section title="リスト比較とテキスト比較の違い">
        <P>
          リスト比較は順序と位置を無視し、項目がもう一方のリストに存在するかどうかだけを調べます。メールアドレス、ID、アドレスのような集合を扱うときにはこれが最適です。ドキュメント、契約書、設定ファイルの 2 つのバージョンのように順序が重要な場合は、{" "}
          <ToolLink id="text-comparer" locale="ja">順序を考慮してテキストを比較するツール</ToolLink>{" "}
          を使ってください。追加・削除された単語や文字をその場でハイライトします。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "2 つのリストを比較して違いを見つけるにはどうすればよいですか?",
      answer:
        "それぞれのリストを各ボックスに 1 行に 1 項目ずつ貼り付けて、リストを比較を押します。リスト 1 のみとリスト 2 のみに、もう一方のリストにない項目が、件数とコピーボタン付きで表示されます。",
    },
    {
      question: "両方のリストにある項目を見つけるにはどうすればよいですか?",
      answer:
        "リストを比較を押すと、両方のリストの結果に、両方のリストに現れるすべての項目がリスト 1 の順序でそれぞれ 1 回ずつ表示されます。これは 2 つのリストの共通部分です。",
    },
    {
      question: "比較では大文字と小文字が区別されますか?",
      answer:
        "はい。項目は完全に一致する必要があるため、Apple と apple は別物です。大文字と小文字を区別したくない場合は、先にケース変換で両方のリストを同じケースに変換してください。",
    },
    {
      question: "カンマ区切りのリストを比較できますか?",
      answer:
        "直接はできません: 各行が 1 つの項目なので、カンマ区切りの行は 1 つの項目として扱われます。先にエディターの検索と置換などでカンマを改行に置き換えてください。",
    },
    {
      question: "Excel の 2 つの列をオンラインで比較するにはどうすればよいですか?",
      answer:
        "Excel または Google スプレッドシートから 1 つの列をコピーしてリスト 1 に貼り付け、もう一方の列をリスト 2 に貼り付けてリストを比較を押します。各セルが 1 行になります。複数列の行は 1 つの項目として扱われるので、列は 1 つずつコピーしてください。",
    },
    {
      question: "重複は取り除かれますか?",
      answer:
        "はい、結果からは取り除かれます。ある項目がリスト内に何度も現れても、該当する結果には 1 回だけ表示されます。入力は変更されません。",
    },
  ],
};
