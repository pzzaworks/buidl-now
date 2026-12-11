import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Windows 上の Chrome 120", "Chrome 120.0.0.0", "Windows 10/11", "デスクトップ", "Blink 120.0.0.0"],
  ["Windows 上の Edge 120", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "デスクトップ", "Blink 120.0.0.0"],
  ["Windows 上の Opera 106", "Opera 106.0.0.0", "Windows 10/11", "デスクトップ", "Blink 120.0.0.0"],
  ["Mac 上の Safari 17", "Safari 17.2", "macOS 10.15.7", "デスクトップ", "WebKit 605.1"],
  ["Ubuntu 上の Firefox 121", "Firefox 121.0", "Ubuntu", "デスクトップ", "Gecko 121.0"],
  ["iPhone 上の Safari", "Safari 17.0", "iOS 17.0", "モバイル、Apple、iPhone", "WebKit 605.1"],
  ["iPad 上の Safari", "Safari 17.2", "iOS 17.2", "タブレット、Apple、iPad", "WebKit 605.1"],
  ["iPhone 上の Chrome", "Chrome 120.0.6099.119", "iOS 17.2", "モバイル、Apple、iPhone", "WebKit 605.1"],
  ["Samsung Galaxy S9 上の Chrome", "Chrome 74.0.3729.157", "Android 9", "モバイル、Samsung、SM-G960F", "Blink 74.0.3729.157"],
  ["Android タブレット上の Chrome", "Chrome 120.0.0.0", "Android 13", "タブレット", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "デスクトップ", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "不明", "不明", "デスクトップ", "不明"],
];

export const guide: ToolGuide = {
  heading: "User-Agent 文字列パーサー",
  features: [
    "ブラウザの名前とバージョン：Chrome、Edge、Firefox、Safari、Opera、Internet Explorer",
    "オペレーティングシステムとバージョン：Windows、macOS、Android、iOS、Linux ディストリビューション、Chrome OS",
    "デバイスの種類（デスクトップ、モバイル、タブレット、スマート TV）と、文字列に含まれていればベンダーとモデル",
    "レンダリングエンジンとバージョン：Blink、WebKit、Gecko、Trident、Presto",
    "自分のブラウザの User-Agent をワンクリックで解析",
    "試せるサンプル文字列",
  ],
  body: (
    <>
      <Section title="User-Agent 文字列を解析する">
        <P>
          文字列を<strong>User-Agent 文字列</strong>に貼り付けて<strong>User-Agent を解析</strong>を押すか、<strong>自分の User-Agent を解析</strong>を押して、自分のブラウザが報告している文字列を入力して解析します。この文字列はツールの上部に表示されています。<strong>User-Agent の例</strong>の下にある 3 つのボタン（Windows 上の Chrome、iPhone 上の Safari、macOS 上の Chrome）を押すと、サンプルの文字列を読み込んで解析します。結果は 4 つのボックスに表示されます：
        </P>
        <List>
          <Item>
            <strong>ブラウザ</strong>：名前とバージョン。
          </Item>
          <Item>
            <strong>オペレーティングシステム</strong>：名前とバージョン。
          </Item>
          <Item>
            <strong>デバイス</strong>：タイプ、ベンダー、モデル。
          </Item>
          <Item>
            <strong>レンダリングエンジン</strong>：名前とバージョン。
          </Item>
        </List>
        <P>
          パーサーが見つけられなかったフィールドは、名前なら<strong>不明</strong>、バージョン、ベンダー、モデルなら<strong>N/A</strong>{" "}
          と表示されます。解析はブラウザ内で一連の文字列チェックによって行われ、貼り付けたテキストはどこにも送信されません。
        </P>
      </Section>

      <Section title="User-Agent 文字列に含まれるもの">
        <P>
          ブラウザはこの文字列を <C>User-Agent</C>{" "}
          リクエストヘッダーで送ります。このヘッダーは{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext>{" "}
          で、括弧で囲んだ任意のコメントつきのプロダクトトークンのリストとして定義されています。実際には、ほぼすべてのブラウザが歴史的な互換性のために <C>Mozilla/5.0</C>{" "}
          で始まり、その後にプラットフォームと、同じように扱ってほしいエンジンを並べます：
        </P>
        <Pre label="Windows 上の Chrome 120">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          ここで Chrome は WebKit、KHTML、Gecko、Safari に言及していますが、実際のブラウザを示しているのは <C>Chrome/120.0.0.0</C>{" "}
          だけです。そのため、パーサーは決まった順序でトークンをチェックします。Edge と Opera の文字列にも Chrome のトークンが、Chrome の文字列には Safari のトークンが含まれているので、Edge と Opera は Chrome より先に、Chrome は Safari より先にチェックされます。
        </P>
        <Table
          caption="よく使われる User-Agent 文字列の解析結果"
          head={["文字列", "ブラウザ", "OS", "デバイス", "エンジン"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="パーサーの判定方法">
        <List>
          <Item>
            <strong>ブラウザ</strong>：<C>Firefox/</C> または <C>FxiOS/</C>、<C>Edg/</C>（<C>EdgA/</C> と <C>EdgiOS/</C>{" "}
            も含む）、<C>OPR/</C> または <C>Opera/</C>、<C>CriOS/</C> または <C>Chrome/</C>、<C>Safari/</C>（バージョンは <C>Version/</C>{" "}
            から取得）、最後に <C>MSIE</C> または <C>Trident/</C>{" "}
            の順にチェックします。最初に一致したものが採用されるので、Opera は Chrome ではなく、<C>OPR/</C>{" "}
            のバージョンを持つ Opera として表示されます。
          </Item>
          <Item>
            <strong>Windows</strong>：NT のバージョンがリリースに対応付けられます。Windows 11 も 10.0 を送るので、<C>Windows NT 10.0</C> は <C>10/11</C>{" "}
            と表示されます。6.3 は 8.1、6.2 は 8、6.1 は 7 です。
          </Item>
          <Item>
            <strong>Apple のモバイルデバイス</strong>：<C>iPhone</C>、<C>iPad</C>、<C>iPod</C>{" "}
            を含む文字列は iOS で、バージョンは <C>OS 17_2</C>{" "}
            から 17.2 として取得されます。これらの文字列には <C>like Mac OS X</C>{" "}
            も含まれるので、macOS より先にチェックされます。
          </Item>
          <Item>
            <strong>その他のシステム</strong>：<C>Mac OS X 10_15_7</C> は macOS 10.15.7 になり、Android のバージョンは <C>Android</C>{" "}
            の後から読み取られ、Ubuntu、Fedora、Debian に言及している Linux の文字列ではそのディストリビューションが表示されます。<C>CrOS</C>{" "}
            は Chrome OS です。
          </Item>
          <Item>
            <strong>デバイス</strong>：<C>iPad</C> はタブレット、<C>iPhone</C> と <C>iPod</C>{" "}
            はモバイルで、いずれもベンダーは Apple です。<C>TV</C> はスマート TV です。<C>Android</C>{" "}
            の文字列は、<C>Mobile</C>{" "}
            を含んでいればモバイル、含んでいなければタブレットです。これは Android のブラウザが両者を区別する方法そのものです。それ以外の文字列は、<C>Mobile</C>{" "}
            を含めばモバイル、<C>Tablet</C>{" "}
            を含めばタブレットで、どちらでもなければデスクトップです。Android の場合、モデルは <C>Build/</C>{" "}
            の前のテキストで、<C>SM-</C>{" "}
            で始まるモデルや Pixel、Xiaomi、Redmi を含むモデルには、ベンダーとして Samsung、Google、Xiaomi が付きます。
          </Item>
          <Item>
            <strong>エンジン</strong>：Apple が義務付けているため、iPhone、iPad、iPod 上のブラウザはすべて WebKit です。それ以外では、<C>Gecko/</C>{" "}
            は <C>rv:</C> のバージョンを持つ Gecko、<C>Chrome/</C>{" "}
            トークンは Chromium のバージョンを持つ Blink（Chrome、Edge、Opera などの Chromium 系ブラウザ）を意味し、Mac の Safari のようなその他の <C>AppleWebKit/</C>{" "}
            の文字列は WebKit です。Trident と Presto は古い Internet Explorer と Opera に対応します。
          </Item>
        </List>
      </Section>

      <Section title="User-Agent 解析の限界">
        <P>
          User-Agent 文字列は自己申告であり、簡単に変更でき、互換性のためのトークンだらけです。そのため、文字列だけを頼りにするパーサーはどれも、一部のケースで判定を誤ります。次の点を知っておくと、このパーサーの結果を正しく読み取れます：
        </P>
        <List>
          <Item>
            iPadOS の Safari はデフォルトでデスクトップの Mac の文字列を送るので、どのパーサーも Mac と区別できず、macOS とデスクトップとして表示されます。iPad として表示されるのは <C>iPad</C>{" "}
            と書かれた文字列だけです。
          </Item>
          <Item>
            Android タブレットは <C>Mobile</C>{" "}
            トークンがないことで識別されるので、スマートフォン上でこのトークンを省く Android のアプリやブラウザはタブレットとして表示されます。
          </Item>
          <Item>
            Edge と Opera 以外の Chromium 系ブラウザは Chrome として表示されます。Samsung Internet は Chromium のバージョンを持つ Chrome として表示され、Brave と Vivaldi は意図的に普通の Chrome の文字列を送ります。
          </Item>
          <Item>
            <C>curl/8.4.0</C>{" "}
            や Googlebot のようなボットやコマンドラインクライアントは認識されません。すべてのフィールドが不明になり、デバイスのタイプはデスクトップにフォールバックします。
          </Item>
        </List>
        <P>
          Chromium 系ブラウザは<Ext href="https://www.chromium.org/updates/ua-reduction/">文字列を縮小</Ext>してもいます。マイナーバージョンは常に <C>0.0.0</C>、macOS は <C>10_15_7</C>、Windows は <C>NT 10.0</C>{" "}
          に固定され、Android はバージョン 10、モデル <C>K</C>{" "}
          に固定されます。そのため、<C>Linux; Android 10; K</C>{" "}
          のような縮小された Android の文字列は、実際のスマートフォンが何であっても、ベンダーもモデルもない Android 10 として解析されます。正確なプラットフォームとモデルの情報が必要なら、Chromium は{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>（<C>Sec-CH-UA-*</C> ヘッダーと <C>navigator.userAgentData</C>）を提供しています。Firefox と Safari はこれに対応していません。
        </P>
        <P>
          機能のサポートを判定するには、
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            MDN が推奨しているとおり
          </Ext>
          、ブラウザ名ではなく機能そのものをテストしてください。User-Agent の解析は、分析、ログ、デバッグのために使いましょう。
        </P>
      </Section>

      <Section title="関連ツール">
        <P>
          サーバーがレスポンスと一緒に返したステータスコードを調べるには{" "}
          <ToolLink id="http-status" locale="ja">HTTP ステータスコードリファレンス</ToolLink>を使ってください。アクセスログのパーセントエンコードされた文字列をデコードするには{" "}
          <ToolLink id="url-encoder" locale="ja">URL エンコーダー/デコーダー</ToolLink>を、User-Agent 文字列のリストに対して正規表現を試すには<ToolLink id="regex-tester" locale="ja">正規表現テスター</ToolLink>を使ってください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "User-Agent 文字列とは何ですか?",
      answer:
        "User-Agent HTTP ヘッダーの値です。ブラウザやその他のクライアントは、ソフトウェア、そのバージョン、動作しているプラットフォームを識別するために、すべてのリクエストでこれを送ります。サーバーはこれを分析やログに使い、ときには異なるコンテンツを返すためにも使います。",
    },
    {
      question: "自分のブラウザの User-Agent を調べるには?",
      answer:
        "パーサーを開いてください。ブラウザの文字列がツールの上部に表示され、「自分の User-Agent を解析」を押すと、ブラウザ、オペレーティングシステム、デバイス、エンジンに分解されます。コードでは navigator.userAgent が同じ文字列を返します。",
    },
    {
      question: "Windows 11 の PC が Windows 10/11 と表示されるのはなぜですか?",
      answer:
        "Windows 11 のブラウザも、Windows 10 と同じく User-Agent 文字列で Windows NT 10.0 を送るので、文字列からは両者を区別できません。Chromium 系ブラウザは、Sec-CH-UA-Platform-Version のクライアントヒントで実際のバージョンを公開しています。",
    },
    {
      question: "文字列に AppleWebKit とあるのに、Chrome が Blink と表示されるのはなぜですか?",
      answer:
        "Chrome のエンジンは WebKit からフォークした Blink ですが、User-Agent 文字列には互換性のために今も AppleWebKit/537.36 が含まれています。パーサーは Chrome/ トークンを Blink として扱うので、Chrome、Edge、Opera は Chromium のバージョンを持つ Blink と表示されます。iPhone や iPad では Chrome を含むすべてのブラウザが WebKit を使う必要があるので、WebKit と表示されます。",
    },
    {
      question: "貼り付けた User-Agent はサーバーに送信されますか?",
      answer:
        "いいえ。文字列はブラウザ内で解析され、ページの外に出ることはありません。",
    },
  ],
};
