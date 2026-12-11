import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below are asserted against the tool in
// src/tools/__tests__/http-status-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTTP ステータスコード：検索できるリファレンス",
  features: [
    "100 から 511 までの 62 個の HTTP ステータスコードと理由句",
    "コード、名前、説明で検索",
    "クラスで絞り込み：1xx、2xx、3xx、4xx、5xx",
    "クリックで各コードの簡単な説明を表示",
  ],
  body: (
    <>
      <Section title="HTTP ステータスコードを調べる">
        <P>
          <strong>ステータスコードを検索</strong> に入力して一覧を絞り込むか、<strong>カテゴリーでフィルター</strong> のボタンで 1 つのクラスだけを表示します。一致したコードの数は、<strong>62 件中 10 件のステータスコードを表示</strong> のようにカウンターで表示されます。コードをクリックすると説明が展開され、もう一度クリックすると折りたたまれます。<strong>フィルターをリセット</strong> は検索とカテゴリーをクリアします。
        </P>
        <P>検索は、コード、理由句（サーバーが送るとおり英語で表示）、説明文のどの部分にも一致します。</P>
        <Table
          caption="検索例と、それによって返されるコード"
          head={["検索", "一致するコード"]}
          rows={[
            [<C key="q">40</C>, "400 から 409（10 個）"],
            [<C key="q">5</C>, "5 を含むすべてのコード：205、305、405、415、425、451、および 500 から 511 までの 11 個すべて"],
            [<C key="q">auth</C>, "203、401、407、511"],
            [<C key="q">redirect</C>, "307、308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          説明文はプレーンテキストとして検索されるため、短い語が長い語句の中で一致することがあります。<C>時間</C> では 429 Too Many Requests（「一定時間内」）が見つかりますが、説明に「時間内に」を含む 504 も一致します。検索語の前後のスペースは無視されるので、貼り付けた <C> 404 </C> でも 404 が見つかります。
        </P>
      </Section>

      <Section title="5 つのステータスクラス">
        <P>
          ステータスコードの最初の桁がそのクラスです。{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, section 15</Ext>{" "}
          が 5 つのクラスとほとんどのコードを定義しています。知らないコードを受け取ったクライアントは、同じクラスの x00 のコードと同じように扱わなければならないので、未知の 4xx は 400 として処理されます。
        </P>
        <Table
          caption="HTTP ステータスクラス"
          head={["クラス", "意味", "ツール内のコード数"]}
          rows={[
            ["1xx 情報", "暫定的なレスポンス。最終的なレスポンスが後に続く", "4"],
            ["2xx 成功", "リクエストが受信され、理解され、受け入れられた", "10"],
            ["3xx リダイレクト", "クライアントが別の手順を取る必要がある。通常は Location に従う", "8"],
            ["4xx クライアントエラー", "リクエストが誤っているか、許可されていない", "29"],
            ["5xx サーバーエラー", "有効に見えるリクエストの処理にサーバーが失敗した", "11"],
          ]}
        />
        <P>
          いくつかのコードは別の RFC に由来します。102、207、208、423、424、507、508 は WebDAV とその拡張から、103 は RFC 8297 から、425 は RFC 8470 から、428、429、431、511 は RFC 6585 から来ています。{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            IANA のステータスコードレジストリ
          </Ext>{" "}
          には、登録されたすべてのコードがそれを定義する文書とともに掲載されています。
        </P>
      </Section>

      <Section title="混同しやすいコード">
        <List>
          <Item>
            <strong>401 と 403。</strong> 401 はリクエストに有効な認証情報がないことを意味し、<C>WWW-Authenticate</C> ヘッダーとともに返されます。ログインすれば解決する可能性があります。403 は、サーバーが相手が誰かを把握しているか、あるいは気にしていないうえで、それでも拒否していることを意味します。
          </Item>
          <Item>
            <strong>301・302 と 308・307。</strong> 4 つともリダイレクトです。301 と 302 では、クライアントはリダイレクトに従う際に POST を GET に変えてもかまいません。308（恒久的）と 307（一時的）では、同じメソッドとボディが必須です。303 は常に「結果を GET で取得せよ」という意味です。
          </Item>
          <Item>
            <strong>400 と 422。</strong> 400 はサーバーが解析できないリクエストに使います。422 は、必須フィールドが欠けた JSON ボディのように、形式は正しいが内容が検証に通らないリクエストに使います。
          </Item>
          <Item>
            <strong>404 と 410。</strong> 404 は今そこに何もないことを示します。410 は意図的に削除されて今後も戻らないことを示し、キャッシュやクローラーがそれを破棄できるようにします。
          </Item>
          <Item>
            <strong>502、503、504。</strong> 502 と 504 はゲートウェイやプロキシから返されます。上流が不正なレスポンスを送った（502）か、時間内に何も返さなかった（504）場合です。503 はサービス自体が過負荷かメンテナンス中であることを意味し、<C>Retry-After</C> ヘッダーが付くことがよくあります。
          </Item>
          <Item>
            <strong>304 Not Modified</strong> はエラーではありません。条件付きリクエスト（<C>If-None-Match</C> または <C>If-Modified-Since</C>）に応答し、キャッシュしたコピーを使うようクライアントに伝えます。
          </Item>
        </List>
      </Section>

      <Section title="RFC 9110 の名前">
        <P>
          理由句は RFC 9110 に従っています。そのうち 2 つは、多くのサーバーやフレームワークがいまだに送っている理由句から名前が変わっており、ツールは新しい名前の横に旧称を表示します。どちらの名前でも検索できるので、<C>payload</C> でも <C>Content Too Large</C> でも 413 が見つかります。
        </P>
        <Table
          caption="RFC 9110 で名前が変わった理由句"
          head={["コード", "RFC 9110 での名前", "旧称"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          ツールは 418 を、エイプリルフールの RFC 2324 に由来する I&apos;m a Teapot として掲載しています。RFC 9110 では 418 は (Unused) とされ、予約されています。いずれにせよ理由句は参考情報にすぎません。クライアントは数値に基づいて動作し、HTTP/2 と HTTP/3 は理由句をまったく送りません。コード 306（未使用）は掲載されておらず、nginx の 499 や Cloudflare の 52x 番台のようなベンダー独自のコードも、IANA レジストリにないため掲載されていません。
        </P>
      </Section>

      <Section title="URL のステータスコードを確認する">
        <P>
          このリファレンスはリクエストを送りません。サーバーが実際に何を返すかを確認するには、curl や自分のコードを使ってください。
        </P>
        <Pre label="Shell (curl)">{`
# Print only the status code
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com

# Show the status line and response headers
curl -sI https://example.com
`}</Pre>
        <Pre label="JavaScript (fetch)">{`
const res = await fetch("https://example.com/api/items");
console.log(res.status, res.ok); // ok is true for 200-299
`}</Pre>
        <P>
          <C>fetch</C> は 4xx や 5xx のレスポンスでは例外を投げず、ネットワークエラーのときにだけ reject することに注意してください。<C>res.ok</C> や <C>res.status</C> は自分で確認する必要があります。
        </P>
      </Section>

      <Section title="プライバシーと関連ツール">
        <P>
          一覧はページに同梱されており、検索と絞り込みはブラウザ内で実行されます。入力した内容がどこかに送信されることはありません。API のレスポンスをデバッグするときは、<ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink> でボディを読みやすくでき、<ToolLink id="jwt-decoder" locale="ja">JWT デコーダー</ToolLink> は期限切れのトークンによる 401 の調査に役立ち、<ToolLink id="url-encoder" locale="ja">URL エンコーダー/デコーダー</ToolLink> はクエリ文字列内のエスケープされていない文字による 400 エラーを解消します。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "401 と 403 の違いは何ですか?",
      answer:
        "401 Unauthorized はリクエストに有効な認証情報がないことを意味し、サーバーはクライアントが認証できるように WWW-Authenticate ヘッダーを送ります。403 Forbidden は、サーバーがリクエストを理解したうえで拒否していることを意味し、認証情報を送り直しても結果は変わりません。",
    },
    {
      question: "恒久的なリダイレクトには 301 と 308 のどちらを使うべきですか?",
      answer:
        "どちらも恒久的です。301 では、クライアントはリダイレクトに従う際に POST を GET に変えてもかまいません。308 では、クライアントは同じメソッドとボディで繰り返す必要があるので、POST、PUT、DELETE を受け付ける API エンドポイントには 308 を、単純なページの移動には 301 を使ってください。",
    },
    {
      question: "API が 400 ではなく 422 を返すべきなのはどんなときですか?",
      answer:
        "壊れた JSON や不正な形式のヘッダーなど、リクエストを解析できない場合は 400 を返します。リクエストの形式は正しいが、必須フィールドの欠落や範囲外の値など内容が不正な場合は 422 を返します。",
    },
    {
      question: "502、503、504 の違いは何ですか?",
      answer:
        "502 Bad Gateway と 504 Gateway Timeout はプロキシやロードバランサーから返されます。上流サーバーが不正なレスポンスを送った（502）か、時間内に何も返さなかった（504）場合です。503 Service Unavailable は、メンテナンス中や過負荷などでサービス自体が今リクエストを処理できないことを意味します。",
    },
    {
      question: "一覧でステータスコードが見つからないのはなぜですか?",
      answer:
        "一覧には 100 から 511 までの 62 個のコードがあり、すべて IANA レジストリから取られています。nginx の 499 や Cloudflare の 520 から 527 のようなベンダー独自のコードは登録されていないため含まれていません。RFC 9110 で名前が変わったコードはどちらの名前でも見つかります。Payload Too Large でも Content Too Large でも 413 が見つかります。",
    },
  ],
};
