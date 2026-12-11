import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "UUID ジェネレーター: ランダムな v4 UUID をオンラインで生成",
  features: [
    "ランダムなバージョン 4 の UUID を生成",
    "一括生成: 一度に 1 から 100 個の UUID",
    "crypto.randomUUID() による暗号学的に安全な乱数",
    "1 行に 1 つの UUID、ワンクリックですべてコピー",
  ],
  body: (
    <>
      <Section title="UUID を生成する">
        <P>
          必要な UUID の数を 1 から 100 の間で入力し、<strong>UUID を生成</strong>{" "}
          を押します。1 つなら 1 つの欄に、複数なら 1 行に 1 つずつ表示され、コード、フィクスチャ、シードファイル、データベースの行にそのまま貼り付けられます。コピーボタンを押すとリスト全体がコピーされます。100 を超える数は 100 に制限され、0 または空欄の場合は UUID が 1 つ生成されます。
        </P>
        <P>
          すべての値は、ブラウザーの{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>{" "}
          によるランダムなバージョン 4 の UUID で、暗号学的に安全な乱数生成器から取得されます。UUID はブラウザー内で作成され、ツールが送信したり保存したりすることはありません。
        </P>
      </Section>

      <Section title="v4 UUID の構造">
        <P>
          UUID は 128 ビットの値で、8-4-4-4-12 の 5 つのグループに分けた 32 桁の16進数として書かれ、ハイフンを含めると 36 文字になります。バージョン 4 の UUID で固定されているのは 2 か所だけです:
        </P>
        <Pre label="レイアウト">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="v4 UUID の各部分"
          head={["部分", "例での値", "意味"]}
          rows={[
            ["グループ 3 の最初の桁", <C key="v">4</C>, "バージョン 4: ランダム"],
            [
              "グループ 4 の最初の桁",
              <C key="y">a</C>,
              "バリアントビット 10。そのためこの桁は常に 8、9、a、b のいずれか",
            ],
            ["残りの 30 桁と y の下位 2 ビット", "ランダムな16進数", "122 ビットのランダム値"],
          ]}
        />
        <P>
          128 ビットからバージョンの 4 ビットとバリアントの 2 ビットを引くと、122 ビットのランダム値が残ります。どちらのフィールドも、2024 年に RFC 4122 を置き換えた{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext> で定義されています。
        </P>
      </Section>

      <Section title="2 つの UUID が衝突することはあるか?">
        <P>
          理論上はありますが、実際にはありません。取りうる値は 2<sup>122</sup> 通り (約 5.32 ×
          10<sup>36</sup>) あるので、誕生日問題の上限によれば、重複が起こりそうになるまでにおよそその平方根の数の UUID が必要です:
        </P>
        <Pre label="誕生日問題の上限">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          これは、衝突が 1 回でも起こる確率が 50% になるまでに約 271 京個 (2.71 × 10^18) の v4 UUID が必要ということで、毎秒 10 億個の UUID を生成し続けて約 86 年かかります。103 兆個の UUID を生成しても、何らかの衝突が起こる確率は約 10 億分の 1 にとどまります。
        </P>
        <P>
          これらの数値は良質な乱数源を前提としています。<C>Math.random()</C>{" "}
          のような弱い生成器ではもっと早く重複する可能性があり、それがこのツールが{" "}
          <C>crypto.randomUUID()</C> を使う理由です。
        </P>
      </Section>

      <Section title="データベースのキーとしての UUID v4、v7、v1 の比較">
        <Table
          caption="UUID のバージョンの比較"
          head={["バージョン", "構成要素", "時刻順に並ぶか", "注意点"]}
          rows={[
            ["v4", "122 ビットのランダム値", "いいえ", "ランダムな挿入が B-tree インデックス全体に散らばる"],
            [
              "v7",
              "ミリ秒単位の 48 ビット Unix 時刻と、それに続くランダムビット",
              "はい",
              "ID がいつ作られたかがわかってしまう",
            ],
            [
              "v1",
              "60 ビットのタイムスタンプ、クロックシーケンス、ノード ID",
              "テキストとしては並ばない",
              "ノード ID が MAC アドレスであることが多い",
            ],
          ]}
        />
        <P>
          何の情報も漏らしてはいけない ID には、v4 が安全なデフォルトです。ただし B-tree インデックス (PostgreSQL、MySQL InnoDB) の主キーとして使うと、新しいランダム値はそれぞれランダムなページに入るため、大きなテーブルではページ分割やキャッシュミスのコストがかかります。バージョン 7 はタイムスタンプで始まるので、マシン間で一意性を保ちながら、新しい ID はインデックスの末尾に隣り合って入ります。RFC 9562 は新しいシステムには v1 や v6 よりも v7 を推奨しています。PostgreSQL 18 には{" "}
          <C>uuidv7()</C> 関数があり、Python 3.14 では <C>uuid.uuid7()</C>{" "}
          が追加されています。このツールは v4 のみを生成します。
        </P>
      </Section>

      <Section title="UUID、GUID、Nano ID の違い">
        <P>
          GUID (globally unique identifier) は同じ 128 ビットの値に対する Microsoft の呼び名で、RFC 9562 も UUID は GUID とも呼ばれると記しています。Microsoft のツールは GUID を大文字や波括弧で囲んだ形で表示することが多く、Windows の <C>GUID</C>{" "}
          構造体は最初の 3 つのグループをリトルエンディアンのバイト順で格納しますが、テキスト形式では同じ値を表します。
        </P>
        <P>
          URL や短いコードに 36 文字は長すぎる場合は、{" "}
          <ToolLink id="nanoid-generator" locale="ja">より短い URL セーフな ID</ToolLink>{" "}
          を使ってください: デフォルトの Nano ID は 64 種類の記号からなる 21 文字で、126 ビットのランダム値になります。名前を付けるのではなくコンテンツのフィンガープリントを取りたい場合は、{" "}
          <ToolLink id="hash-generator" locale="ja">ハッシュジェネレーター</ToolLink> を使います。
        </P>
      </Section>

      <Section title="コードで UUID を生成する">
        <Pre label="JavaScript / TypeScript (ブラウザー、Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          ブラウザーでは、<C>crypto.randomUUID()</C>{" "}
          はセキュアコンテキスト (HTTPS または localhost) を必要とします。古い Node.js のバージョンでは{" "}
          <C>node:crypto</C> からエクスポートされています。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "UUID をオンラインで生成するにはどうすればよいですか?",
      answer:
        "数を 1 のままにして UUID を生成を押し、値をコピーします。UUID はブラウザー内で作成されるランダムなバージョン 4 の値です。",
    },
    {
      question: "UUID v4 の値は一意ですか?",
      answer:
        "保証はされませんが、衝突する可能性は極めて低いです。v4 UUID には 122 ビットのランダム値があるので、乱数源が暗号学的に安全である限り、重複が 1 つ起こる確率が 50% になるまでに約 271 京個が必要です。",
    },
    {
      question: "UUID v4 と v7 の違いは何ですか?",
      answer:
        "v4 はバージョンとバリアントのビットを除いて完全にランダムです。v7 はミリ秒単位の 48 ビット Unix タイムスタンプで始まるため、v7 の ID は作成時刻順に並び、データベースのキーとしてインデックスの効率が良くなりますが、いつ作られたかがわかってしまいます。",
    },
    {
      question: "UUID と GUID は同じものですか?",
      answer:
        "はい。GUID は同じ 128 ビットの識別子に対する Microsoft の呼び名です。Microsoft のツールでは大文字や波括弧付きで表示されることがありますが、値は同じです。",
    },
    {
      question: "UUID を一括で生成できますか?",
      answer:
        "はい。数を 1 から 100 の任意の値に設定して UUID を生成を押します。1 行に 1 つずつ表示され、コピーボタンでリスト全体をコピーできます。",
    },
    {
      question: "v4 UUID を秘密のトークンとして使っても安全ですか?",
      answer:
        "唯一の保護手段としては使わないでください。crypto.randomUUID() の値は推測しにくいものの、RFC 9562 は UUID が推測しにくいと仮定することや、UUID をセキュリティ上の権限 (capability) として使うことに対して警告しています。セッショントークンや API キーには専用のランダムトークン生成器を使い、トークンを秘密として扱ってください。",
    },
  ],
};
