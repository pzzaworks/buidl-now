import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "国際化ドメイン名のための Punycode 変換ツール",
  features: [
    "Unicode のドメイン名を Punycode (xn--) 形式に変換",
    "xn-- ラベルを Unicode にデコード",
    "ラベルごとに変換し、ASCII のラベルはそのまま",
    "URL やメールアドレス全体を貼り付けても、変換するのはホスト名だけ",
    "無効な xn-- ラベルや使用できない文字にはわかりやすいエラーを表示",
    "絵文字などの BMP 外の文字にも対応した RFC 3492 の Punycode アルゴリズム",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="ドメイン名を変換する">
        <P>
          <strong>エンコード (Unicode から Punycode)</strong> または{" "}
          <strong>デコード (Punycode から Unicode)</strong> を選び、ドメイン名を入力して{" "}
          <strong>Punycode にエンコード</strong> または <strong>Unicode にデコード</strong>{" "}
          を押します。結果はその下にコピーボタン付きで表示されます。<strong>リセット</strong>{" "}
          は入力と結果をクリアします。
        </P>
        <Table
          caption="Unicode ドメインとその Punycode 形式"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          ドメインはドットで分割され、各ラベルが個別に変換されます。<C>de</C> や <C>example</C>{" "}
          のように、すでにただの ASCII であるラベルは変更されません。デコードでは、<C>xn--</C>{" "}
          で始まるラベルをすべて変換し、それ以外はそのまま残します。
        </P>
      </Section>

      <Section title="Punycode の仕組み">
        <P>
          DNS が扱えるのは英字、数字、ハイフンだけです。国際化ドメイン名 (IDN) は、ASCII
          以外を含む各ラベルを ASCII の形式で保存することでこの制約を回避します。この形式は{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> で定義され、
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext>{" "}
          で使われています。
        </P>
        <List ordered>
          <Item>
            まずラベル内のすべての ASCII 文字がコピーされ、その後にハイフンが続きます。<C>münchen</C> は{" "}
            <C>mnchen-</C> から始まります。
          </Item>
          <Item>
            ASCII 以外の文字とその位置は、<C>a-z</C> と <C>0-9</C>{" "}
            で書かれたコンパクトな数値としてエンコードされます。この例の <C>3ya</C> は「位置 1 に ü を挿入」を意味します。
          </Item>
          <Item>
            プレフィックス <C>xn--</C> がラベルがエンコード済みであることを示し、<C>xn--mnchen-3ya</C>{" "}
            になります。
          </Item>
        </List>
        <P>
          すべて別の文字体系で書かれたラベルには ASCII 部分も区切りのハイフンもなく、<C>例え</C> は{" "}
          <C>xn--r8jz45g</C>{" "}
          になります。このツールは基本多言語面 (BMP) の外にある文字も扱えます。<C>😀.example</C> は{" "}
          <C>xn--e28h.example</C> にエンコードされますが、ほとんどのレジストリは絵文字ドメインを受け付けません。
        </P>
      </Section>

      <Section title="URL、メールアドレス、リスト">
        <P>
          URL 全体やメールアドレスを貼り付けることもできます。変換されるのはホスト名だけで、スキーム、ユーザー名、ポート、パス、クエリ、フラグメントは入力したとおりに保たれます。
        </P>
        <Table
          caption="URL やアドレスに含まれるホスト名"
          head={["入力", "結果"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          パスはパーセントエンコードされないので、ホストの後にある ASCII
          以外のテキストはそのまま残ります。その部分には{" "}
          <ToolLink id="url-encoder" locale="ja">URL エンコーダー/デコーダー</ToolLink>{" "}
          を使ってください。1 行に 1 つずつドメインや URL を入力すれば、複数をまとめて変換できます。デコードも同じように動くので、
          <C>https://xn--mnchen-3ya.de/path</C> は <C>https://münchen.de/path</C> にデコードされます。
        </P>
      </Section>

      <Section title="無効なラベル">
        <P>
          デコードではすべての <C>xn--</C>{" "}
          ラベルをチェックし、問題があればラベルをそのまま返すのではなく、そのラベル名を示したエラーを表示します。ラベルが拒否されるのは次の場合です。
        </P>
        <List>
          <Item>
            <C>xn--zz!.com</C> のように Punycode の桁でない文字を含む場合:{" "}
            <C>ラベル xn--zz!: 無効な Punycode: 無効な桁です</C>
          </Item>
          <Item>
            <C>xn--mnchen-3y.de</C> のように途中で切れている場合: <C>入力が途中で終了しています</C>
          </Item>
          <Item>
            制御文字のように、どのドメインにも含められない文字にデコードされる場合: <C>xn--a</C> は U+0080
            を表す有効な Punycode なので、ツールは <C>U+0080 はドメイン名に使用できません</C> と報告します
          </Item>
          <Item>
            <C>xn--abc-.com</C>{" "}
            のようにただの ASCII にデコードされる場合。これはプレフィックスなしで書かなければなりません
          </Item>
          <Item>デコード結果のテキストの標準的なエンコードになっていない場合</Item>
        </List>
        <P>
          エンコードでも同じ文字チェックが行われるので、<C>mün chen.de</C> では U+0020
          (スペース) は使用できないと報告されます。
        </P>
      </Section>

      <Section title="この変換ツールが行わないこと">
        <P>
          このツールが適用するのは、上記のチェック付きの Punycode
          アルゴリズムであり、ブラウザやレジストラが行う完全な IDNA 処理ではありません。
        </P>
        <List>
          <Item>
            <strong>大文字・小文字の統一はエンコードされるラベルだけ。</strong> ASCII
            以外の文字を含むラベルはエンコード前に小文字化されますが、ASCII のラベルは大文字・小文字がそのまま保たれます。
            <C>MÜNCHEN.DE</C> は <C>xn--mnchen-3ya.DE</C>{" "}
            になります。DNS は大文字・小文字を区別しないので動作はしますが、小文字が一般的な形式です。
          </Item>
          <Item>
            <strong>正規化やレジストリのルールは適用しない。</strong> 入力は NFC に正規化されず、
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext>{" "}
            が求めるマッピングも行われず、複数の文字体系の混在や 63
            文字のラベル長制限もチェックされません。そのため、このツールの結果が、どのレジストリも発行しない名前になることもあります。
          </Item>
        </List>
      </Section>

      <Section title="なりすましドメインを見抜く">
        <P>
          他の文字体系の文字の中には、ラテン文字とまったく同じに見えるものがあります。キリル文字の <C>а</C>{" "}
          (U+0430) はラテン文字の <C>a</C> に見えるので、これを使って書いた <C>аpple.com</C>{" "}
          は別のドメインです。このツールはこれを <C>xn--pple-43d.com</C>{" "}
          とエンコードします。攻撃者はこうした名前をフィッシングのために登録します。これは IDN ホモグラフ攻撃と呼ばれる手法です。
        </P>
        <P>
          怪しいリンクの Punycode をデコードすると、何を模倣しているかがわかります。<C>xn--80ak6aa92e.com</C> は、すべてキリル文字で書かれた{" "}
          <C>аррӏе.com</C>{" "}
          にデコードされます。ブラウザが文字体系の混在した多くの名前を <C>xn--</C>{" "}
          形式で表示するのは、まさにこの理由からです。見慣れたブランドがあるはずの場所に <C>xn--</C>{" "}
          の名前が出てきたら、信用する前にここでデコードしてください。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          変換は、組み込みの Punycode 実装を使ってブラウザ内で行われます。ツールは DNS
          の問い合わせもネットワークリクエストも行わず、何も保存しません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="ja">URL エンコーダー/デコーダー</ToolLink>: Punycode
            ではなくパーセントエンコーディングを使う、URL のパスやクエリに。
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="ja">Unicode エスケープエンコーダー</ToolLink>:
            怪しい名前に含まれる各文字のコードポイントを確認できます。
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="ja">ENS 名リゾルバー</ToolLink>: IDNA
            ではなく独自の正規化ルールに従う Ethereum Name Service の名前に。
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="ja">スラッグジェネレーター</ToolLink>: ASCII だけの URL パスに。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Punycode とは何ですか?",
      answer:
        "Punycode は RFC 3492 で定義された、DNS が許可する ASCII の英字、数字、ハイフンだけで Unicode テキストを書く方法です。国際化ドメイン名では、ASCII 以外を含む各ラベルがこの形式で xn-- プレフィックス付きで保存されます。",
    },
    {
      question: "ドメイン名の xn-- とはどういう意味ですか?",
      answer:
        "Punycode でエンコードされたラベルであることを示します。デコードすると元の Unicode の名前がわかります。たとえば xn--mnchen-3ya.de は münchen.de です。",
    },
    {
      question: "IDN を Punycode に変換するにはどうすればよいですか?",
      answer:
        "エンコード (Unicode から Punycode) を選び、ドメインか URL 全体を入力して Punycode にエンコードを押します。ホスト名のうち ASCII 以外を含む各ラベルが xn-- ラベルになり、ASCII のラベルや URL のその他の部分は変わりません。",
    },
    {
      question: "Punycode でフィッシングドメインを見抜けますか?",
      answer:
        "はい。なりすましドメインでは、ラテン文字に似た他の文字体系の文字がよく使われます。xn-- 形式をデコードすると実際の文字がわかります。たとえば xn--80ak6aa92e.com は、apple.com に見えるキリル文字で書かれた名前にデコードされます。",
    },
  ],
};
