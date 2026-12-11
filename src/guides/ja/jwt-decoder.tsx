import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

// The example token, its decoded parts and every error message below are asserted in
// src/tools/__tests__/jwt-decoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JWT デコーダー: JSON Web Token のヘッダーとペイロードを読む",
  features: [
    "貼り付けた瞬間に JWT をデコード",
    "ヘッダーとペイロードを整形済み JSON で表示し、コピーボタン付き",
    "iat、exp、nbf のタイムスタンプをローカル時刻の日付で表示",
    "生の Base64url セグメントと署名を表示",
    "不正な形式のトークンには分かりやすいエラーを表示",
    "ブラウザ内で実行され、トークンがどこかに送信されることはない",
  ],
  body: (
    <>
      <Section title="JWT をデコードする">
        <P>
          トークンを <strong>JWT トークン</strong> に貼り付けます。ボタンを押す必要はなく、すぐに
          デコードされて 3 つのパネルに表示されます。
        </P>
        <List>
          <Item>
            <strong>ヘッダー</strong>: エンコードされたセグメントとデコードされた JSON で、通常は署名
            アルゴリズム (<C>alg</C>) と種類 (<C>typ</C>) が含まれます。
          </Item>
          <Item>
            <strong>ペイロード</strong>: エンコードされたセグメント、JSON としてデコードされたクレーム、
            そして <C>iat</C>、<C>exp</C>、<C>nbf</C> をブラウザのローカルタイムゾーンと形式で読みやすい
            日付に変換する <strong>タイムスタンプクレーム</strong> の一覧です。
          </Item>
          <Item>
            <strong>署名</strong>: トークン内に現れるとおりの 3 番目のセグメントです。
          </Item>
        </List>
        <Pre label="JWT トークン">{exampleJwt}</Pre>
        <Pre label="ヘッダー (デコード後)">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="ペイロード (デコード後)">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          ここで <C>iat</C> は 1516239022 で、2018-01-18 01:30:22 UTC にあたります。タイムスタンプ
          クレームの一覧では、これが自分のタイムゾーンで <strong>発行日時 (iat)</strong> として表示されます。
        </P>
      </Section>

      <Section title="JWT の構造">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext> で定義されている
          JSON Web Token は、ドットで区切られた 3 つの Base64url セグメント{" "}
          <C>header.payload.signature</C> です。ヘッダーとペイロードは JSON オブジェクトです。署名は、
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>{" "}
          に従い、ヘッダーで指定されたアルゴリズムを使って最初の 2 つのセグメントに対して計算されます。
          Base64url は、<C>+</C> と <C>/</C> の代わりに <C>-</C> と <C>_</C> を使い、<C>=</C> の
          パディングを取り除いた Base64 です。デコーダーはデコード前にパディングを復元します。
        </P>
        <Table
          caption="登録済みの JWT クレーム"
          head={["クレーム", "名前", "意味"]}
          rows={[
            [<C key="c">iss</C>, "Issuer (発行者)", "トークンを作成し署名した者"],
            [<C key="c">sub</C>, "Subject (主体)", "トークンの対象となる者 (通常はユーザー ID)"],
            [<C key="c">aud</C>, "Audience (受信者)", "トークンの宛先となるサービス"],
            [<C key="c">exp</C>, "Expiration time (有効期限)", "これ以降はトークンを拒否しなければならない Unix 秒"],
            [<C key="c">nbf</C>, "Not before (有効開始)", "これより前はトークンを拒否しなければならない Unix 秒"],
            [<C key="c">iat</C>, "Issued at (発行日時)", "トークンが作成された Unix 秒"],
            [<C key="c">jti</C>, "JWT ID", "リプレイの検出に使う一意の ID"],
          ]}
        />
        <P>
          3 つの時刻クレームはミリ秒ではなく秒単位です。手動で確認するには、
          <ToolLink id="epoch-converter" locale="ja">エポックタイムスタンプ変換</ToolLink> に貼り付けて
          ください。
        </P>
      </Section>

      <Section title="デコードは検証ではない">
        <P>
          このツールはデコードするだけです。署名はチェックせず、<C>exp</C> や <C>nbf</C> を現在時刻と
          比較することもないので、偽造されたトークンや期限切れのトークンも、有効なトークンと同じように
          きれいにデコードされます。トークンを持っている人なら誰でも同じ方法でペイロードを読めるため、
          次のことに注意してください。
        </P>
        <List>
          <Item>
            トークンが暗号化 (JWE) されていない限り、JWT のペイロードにシークレット、パスワード、機微な
            個人データを入れてはいけません。
          </Item>
          <Item>
            メンテナンスされているライブラリで署名を検証せずに、サーバー側でクレームを信頼してはいけません。
            また、受け入れるアルゴリズムを固定してください。<C>{`"alg": "none"`}</C> や想定外の
            アルゴリズムを持つトークンは拒否しなければなりません。
          </Item>
          <Item>
            リクエストごとに <C>exp</C>、<C>nbf</C>、<C>iss</C>、<C>aud</C> をチェックしてください。
            JWT のベストカレントプラクティスである{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext> に、よくある攻撃が
            まとめられています。
          </Item>
        </List>
      </Section>

      <Section title="エラーメッセージと落とし穴">
        <Table
          caption="デコーダーのエラーとよくある原因"
          head={["メッセージ", "よくある原因"]}
          rows={[
            [
              <C key="m">無効な JWT 形式です。JWT はドットで区切られた 3 つの部分で構成される必要があります。</C>,
              "トークンの一部しかコピーされていない、または 5 つの部分を持つ暗号化された JWE トークンである",
            ],
            [
              <C key="m">無効な base64 エンコーディング</C>,
              "トークンに Authorization ヘッダーの Bearer プレフィックスが残っている、またはセグメントが途中で切れている",
            ],
            [<C key="m">ヘッダーの JSON が無効です</C>, "最初のセグメントはデコードできるが、JSON にならない"],
            [<C key="m">ペイロードの JSON が無効です</C>, "2 番目のセグメントはデコードできるが、JSON にならない"],
          ]}
        />
        <P>
          トークンだけを貼り付けてください。ヘッダーの値全体ではなく、<C>Bearer </C> の後ろの部分を
          コピーします。ドットで終わる保護なしのトークンのように署名が空の場合も受け付けられ、空として
          表示されます。
        </P>
        <P>
          ヘッダーとペイロードは{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>{" "}
          の要件どおり UTF-8 として読み取られるので、アクセント記号、他の文字体系、絵文字を含むクレームも
          書かれたとおりに表示されます。<C>{`"name": "José Müller"`}</C> を含むペイロードは{" "}
          <C>José Müller</C> と表示されます。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          JWT は通常、有効な認証情報です。持っている人は誰でも、期限が切れるまでそのユーザーとして
          行動できます。このデコーダーは完全にブラウザ内で動作します。トークンはサーバーに送信されず、
          ログにも記録されず、保存もされず、共有リンクもありません。それでも、できればテスト用のトークンや
          期限切れのトークンを使い、貼り付けた本番トークンはパスワードと同じように扱ってください。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            個々のセグメントには <ToolLink id="base64-text" locale="ja">Base64 エンコーダー/デコーダー</ToolLink>{" "}
            を使います。
          </Item>
          <Item>
            大きなペイロードを調べるには <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>{" "}
            を使います。
          </Item>
          <Item>
            <C>exp</C>、<C>iat</C>、<C>nbf</C> の値には{" "}
            <ToolLink id="epoch-converter" locale="ja">エポックタイムスタンプ変換</ToolLink> を使います。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JWT はどうやってデコードしますか?",
      answer:
        "トークンを「JWT トークン」フィールドに貼り付けてください。ヘッダーとペイロードがすぐに整形済み JSON で表示され、iat、exp、nbf もローカル時刻の日付で表示されます。",
    },
    {
      question: "このツールは JWT の署名を検証しますか?",
      answer:
        "いいえ。ヘッダーとペイロードをデコードし、署名セグメントを表示するだけです。クレームを信頼する前に、サーバー側で JWT ライブラリと正しい鍵を使ってトークンを検証してください。",
    },
    {
      question: "ここに JWT を貼り付けても安全ですか?",
      answer:
        "トークンはブラウザ内でデコードされ、サーバーに送信も保存もされません。それでも JWT は認証情報なので、テスト用や期限切れのトークンを使い、有効なトークンは決して共有しないでください。",
    },
    {
      question: "「無効な base64 エンコーディング」と表示されるのはなぜですか?",
      answer:
        "多くの場合、入力に Authorization ヘッダーの Bearer プレフィックスが残っているか、コピー時にトークンが途中で切れています。ドットで区切られた 3 つのセグメントだけを貼り付けてください。",
    },
    {
      question: "exp、iat、nbf は何を意味しますか?",
      answer:
        "いずれも秒単位の Unix タイムスタンプです。exp はトークンの有効期限、iat は発行日時、nbf はそれより前にはトークンが有効にならない時刻です。",
    },
  ],
};
