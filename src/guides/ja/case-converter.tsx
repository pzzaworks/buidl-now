import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "ケース変換: camelCase、snake_case、kebab-case など",
  features: [
    "8 種類のケースを同時に表示: 大文字 (UPPERCASE)、小文字 (lowercase)、タイトルケース (Title Case)、camelCase、PascalCase、snake_case、kebab-case、CONSTANT_CASE",
    "スペース、アンダースコア、ハイフン、camelCase の境界、頭字語で単語を分割",
    "複数行の入力を行ごとに変換",
    "入力に合わせてリアルタイムに変換",
    "各結果をワンクリックでコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="テキストを任意のケースに変換">
        <P>
          <strong>入力テキスト</strong>に入力または貼り付けると、<strong>変換結果</strong>の下にある 8 つの結果すべてが入力に合わせて更新されます。それぞれに専用のコピーボタンがあるので、先にモードを選ばなくても必要なものをすぐに取り出せます。
        </P>
        <Table
          caption="user profile data のすべての変換結果"
          head={["スタイル", "user profile data の結果", "主な用途"]}
          rows={[
            ["大文字 (UPPERCASE)", <C key="r">USER PROFILE DATA</C>, "見出し、ラベル"],
            ["小文字 (lowercase)", <C key="r">user profile data</C>, "比較前のテキストの正規化"],
            ["タイトルケース (Title Case)", <C key="r">User Profile Data</C>, "タイトル、メニュー項目"],
            ["camelCase", <C key="r">userProfileData</C>, "JavaScript と Solidity の変数と関数"],
            ["PascalCase", <C key="r">UserProfileData</C>, "クラス、型、React コンポーネント、Solidity のコントラクト"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python、Rust、SQL のカラム"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URL、CSS クラス、ファイル名、CLI フラグ"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "定数、環境変数"],
          ]}
        />
      </Section>

      <Section title="2 種類の変換">
        <P>
          最初の 3 つの結果は文字の大小だけを変え、それ以外はテキストをそのまま保ちます。
        </P>
        <List>
          <Item>
            <strong>大文字</strong>と<strong>小文字</strong>はすべての文字を変換し、スペース、句読点、区切り文字は保持します。そのため <C>user_id-v2 field</C> は <C>USER_ID-V2 FIELD</C> になります。
          </Item>
          <Item>
            <strong>タイトルケース</strong>はテキストを小文字にしてから、スペースで区切られた各単語の先頭の文字を大文字にし、スペースはそのまま保ちます。&quot;of&quot; や &quot;the&quot; のような短い単語も含めてすべての単語を大文字で始め、アンダースコアやハイフンでは分割しません。<C>user_id-v2 field</C> は <C>User_id-v2 Field</C> になります。
          </Item>
        </List>
        <P>
          残りの 5 つは識別子のスタイルです。まずテキストを単語に分割し、それからスタイルごとのルールで単語を連結します。単語の区切りは、スペース、アンダースコア (<C>_</C>)、ハイフン (<C>-</C>)、小文字または数字の後に大文字が続く位置、そして大文字の連続の後に大文字で始まる単語が続く場合はその連続の終わりで検出されます。そのため <C>user_id-v2 field</C> は <C>userIdV2Field</C>、<C>user_id_v2_field</C>、<C>user-id-v2-field</C> になり、<C>HELLO_WORLD</C> は <C>helloWorld</C> になります。これにより、たとえば Solidity の <C>balanceOf</C> を Python スタイルの <C>balance_of</C> にするといった、言語間での名前の付け替えに便利です。
        </P>
      </Section>

      <Section title="頭字語、数字、句読点">
        <P>
          頭字語と数字は、多くの命名ライブラリと同じように分割されます。頭字語は 1 つの単語になるため、camelCase と PascalCase では大文字 1 文字で書かれます。
        </P>
        <Table
          caption="頭字語、数字、句読点の分割方法"
          head={["入力", "camelCase", "snake_case", "理由"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "末尾の頭字語は 1 つの単語になる"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "同上: 頭字語は先頭の文字以降が小文字になる"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "大文字の連続は、次の大文字で始まる単語の手前で終わる"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "同上 (頭字語が途中にある場合)"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "数字の後に大文字が続くと新しい単語が始まる"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "文字の後の数字は同じ単語にとどまる"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "ドットは区切り文字ではない"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "アポストロフィは保持される"],
          ]}
        />
        <P>
          ドットとアポストロフィは区切り文字ではありません。単語を区切りたい場合は、先にスペースに置き換えてください。タイトルケースは各単語の残りの部分を小文字にするので、<C>getUserID</C> は <C>Getuserid</C> に、<C>iPhone 15 pro</C> は <C>Iphone 15 Pro</C> になります。
        </P>
        <P>
          ツールは JavaScript の Unicode 対応の大文字・小文字変換関数を使っているので、アクセント付き文字も扱えます。<C>café au lait</C> は <C>caféAuLait</C> や <C>CAFÉ_AU_LAIT</C> になります。大文字と小文字の境界はどの文字体系の文字でも機能するので、<C>étatCivil</C> は <C>état_civil</C> になります。
        </P>
        <P>
          複数行の入力は行ごとに変換され、結果でも改行が保たれるので、名前のリストを貼り付けて一度にまとめて変換できます。空行は空のまま残ります。<C>user id</C>、<C>XMLHttpRequest</C>、<C>balanceOf</C> の 3 行は、snake_case では 1 行に 1 つずつのまま <C>user_id</C>、<C>xml_http_request</C>、<C>balance_of</C> になります。
        </P>
      </Section>

      <Section title="言語ごとの命名規則">
        <P>
          ほとんどのスタイルガイドは、プロジェクトごとではなく名前の種類ごとにケースを定めています。知っておきたいのは次の 2 つです。<Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">Solidity スタイルガイド</Ext>は、コントラクト、イベント、構造体に CapWords (PascalCase)、関数と変数に mixedCase (camelCase)、定数に UPPER_CASE_WITH_UNDERSCORES を使います。<Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext> は、Python の関数と変数に snake_case、クラスに CapWords を使います。
        </P>
      </Section>

      <Section title="標準でプライベート">
        <P>
          すべての変換はブラウザ内の文字列操作です。ツールがテキストを含むネットワークリクエストを送ることはなく、テキストを保存することもありません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="slug-generator" locale="ja">スラッグジェネレーター</ToolLink>でタイトルから URL セーフなスラッグを作成できます。
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="ja">テキストアナライザー</ToolLink>で単語数と文字数を数えられます。
          </Item>
          <Item>
            名前を変えた Solidity 関数のセレクターは <ToolLink id="function-selector" locale="ja">関数セレクター</ToolLink>ツールで取得できます。関数名の大文字・小文字を変えるとセレクターも変わります。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "camelCase を snake_case に変換するには?",
      answer:
        "名前を入力テキストに貼り付け、snake_case の結果をコピーします。ツールは小文字の後に大文字が続く位置で単語を区切るので、balanceOf は balance_of になります。",
    },
    {
      question: "camelCase と PascalCase の違いは何ですか?",
      answer:
        "どちらも区切り文字なしで単語を連結し、各単語を大文字で始めます。camelCase は最初の単語を小文字のままにし (userProfileData)、PascalCase は最初の単語も大文字で始めます (UserProfileData)。",
    },
    {
      question: "XMLHttpRequest のような頭字語はどう分割されますか?",
      answer:
        "大文字の連続は 1 つの単語で、最後の大文字が小文字の続く単語の先頭である場合は、その大文字の手前で終わります。XMLHttpRequest は snake_case で xml_http_request、camelCase で xmlHttpRequest になり、getUserID は get_user_id になります。",
    },
    {
      question: "タイトルケースは AP や Chicago のルールに従っていますか?",
      answer:
        "いいえ。短い単語も含め、スペースで区切られたすべての単語の先頭の文字を大文字にし、各単語の残りの部分を小文字にします。",
    },
  ],
};
