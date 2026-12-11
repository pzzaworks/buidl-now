import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "必須。文字列である必要があり、50 文字を超えると警告"],
  ["description", "20", "必須。文字列である必要があり、1000 文字を超えると警告"],
  ["image", "20", "必須。ipfs://、https://、http://、ar://、data: のいずれかで始まる必要がある（http:// は警告が出るが点数は保たれる）。image がない場合は、代わりに image_data の生の SVG 文字列が評価される"],
  ["attributes", "15", "配列である必要がある。すべての要素に trait_type と value があり、display_type があればそれが有効な場合にだけ加点"],
  ["external_url", "10", "http で始まる必要がある"],
  ["animation_url", "10", "mp4、webm、mp3、wav、ogg、gltf、glb、html 以外の拡張子では警告。ipfs://<CID> のように拡張子のない URI は合格"],
  ["background_color", "5", "# なしの 16 進数 6 桁である必要がある"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "NFT メタデータバリデーター",
  features: [
    "貼り付けた JSON を検証、または ipfs://、https://、http:// の URI からメタデータを取得",
    "name、description、image または image_data、attributes、external_url、animation_url、background_color をチェック",
    "0 から 100% までの準拠スコア",
    "エラーと警告を別々に一覧表示",
    "属性の display_type を OpenSea の値と照合",
    "名前、説明、画像 URI、トレイトのプレビュー",
  ],
  body: (
    <>
      <Section title="NFT メタデータを検証する">
        <P>
          <strong>JSON 入力</strong> を選んでメタデータを貼り付けるか、<strong>URI 入力</strong> を選んでコントラクトの <C>tokenURI</C> が返す URL を入力します。<strong>メタデータを検証</strong> を押すと、<strong>準拠スコア</strong>、件数付きの <strong>エラー</strong> と <strong>警告</strong> の一覧、そして <strong>OpenSea プレビュー</strong> が表示されます。プレビューには名前、説明、画像 URI（または <C>image_data</C> の SVG）の先頭 50 文字、各トレイトが表示されます。エラーがない場合は「メタデータは有効で、OpenSea/ERC-721/ERC-1155 標準に準拠しています！」とも表示されます。警告があってもメタデータが無効になることはありません。
        </P>
        <P>次のメタデータは、エラーも警告もなく 100% のスコアになります。</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="メタデータの標準">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> は任意のメタデータ拡張を定義しています。<C>tokenURI(tokenId)</C> は、<C>name</C>、<C>description</C>、<C>image</C> を含む JSON ファイルの URI を返します。そのスキーマは 3 つのフィールドを挙げていますが、どれも必須とはしていません。ウォレットやマーケットプレイスがこれらを前提としているため、バリデーターは 3 つとも必須として扱います。<Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> は同じ 3 つのフィールドを使い、<C>decimals</C>、<C>properties</C>、<C>localization</C> を追加し、URI に <C>{"{id}"}</C> を含めることを認めています。クライアントはこれを、小文字の 16 進数 64 桁で表したトークン ID に置き換えます。
        </P>
        <P>
          残りは、ほとんどのマーケットプレイスが従っている{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">OpenSea のメタデータ標準</Ext>
          {" "}に由来します。<C>trait_type</C>、<C>value</C>、任意の <C>display_type</C>（<C>number</C>、<C>boost_number</C>、<C>boost_percentage</C>、<C>date</C>）を持つ <C>attributes</C>、<C>external_url</C>、<C>animation_url</C>、<C>background_color</C>、<C>youtube_url</C>、そして <C>image_data</C> です。<C>image_data</C> はオンチェーンで生成される画像のための生の SVG マークアップで、マーケットプレイスは <C>image</C> がない場合にだけこれを使います。
        </P>
      </Section>

      <Section title="スコアの計算方法">
        <P>
          各フィールドは、存在してチェックに合格した場合にだけ点数を加え、合計は最大 100 です。チェックに失敗したフィールドは、点数の代わりにエラーか警告を追加します。
        </P>
        <Table caption="フィールド、点数、チェック内容" head={["フィールド", "点数", "チェック内容"]} rows={scoreRows} />
        <P>
          プロトコルが不正な <C>image</C>、先頭に # が付いた <C>background_color</C>、<C>trait_type</C> のない属性は、そのフィールドの点数を得られません。50 文字を超える名前や <C>http://</C> の画像のような助言的な警告では、点数は保たれます。name、description、image だけの場合は 60% で、「&apos;attributes&apos; フィールドがありません（トレイトベースの NFT に推奨されます）」という警告が 1 つ出ます。name、description、<C>image_data</C>、空の <C>attributes</C> 配列を持つ完全オンチェーンのメタデータは、指摘なしで 75% になります。<C>properties</C> と <C>youtube_url</C> 以外のトップレベルのキーには、そのキー名を示す「不明なフィールド」の警告が追加されます。
        </P>
      </Section>

      <Section title="よくある間違い">
        <P>次のメタデータには典型的な問題が 6 つあり、スコアは name の分だけの 20% です。</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="バリデーターが報告する内容と修正方法"
          head={["メッセージ", "修正方法"]}
          rows={[
            [<C key="m">必須フィールドがありません: &apos;description&apos;</C>, "description の文字列を追加する"],
            [<C key="m">&apos;image&apos; は ipfs://、https://、ar://、または data: URI を使用する必要があります</C>, <>CID だけでは URI ではありません。<C>ipfs://Qm...</C> と書きます</>],
            [<C key="m">属性 0 に &apos;trait_type&apos; がありません</C>, "トレイトに名前を付ける（属性は 0 から数える）"],
            [<C key="m">属性 1 の &apos;display_type&apos; が無効です: integer</C>, <>数値のトレイトには <C>number</C> を使う</>],
            [<C key="m">&apos;background_color&apos; は 6 文字の hex カラー（# なし）である必要があります</C>, <><C>0F172A</C> と書く</>],
            [<C key="m">不明なフィールド: &apos;edition&apos;（すべてのプラットフォームで表示されるとは限りません）</C>, "独自のデータは attributes に移すか、意図したものなら無視する"],
          ]}
        />
        <P>ツールが行わないチェックも知っておいてください。</P>
        <List>
          <Item>
            <C>decimals</C> や <C>localization</C> のような ERC-1155 のフィールドは、不明なフィールドとして報告されます。
          </Item>
          <Item>
            ツールは画像やアニメーションの URL を開かないので、リンク切れでも合格します。
          </Item>
        </List>
      </Section>

      <Section title="URI からの取得とプライバシー">
        <P>
          URI モードでは、<C>ipfs://</C> の URI は <C>https://ipfs.io/ipfs/</C> にパスの残りを付けた形に書き換えられ、それ以外の値は入力どおりに取得されます。<C>ar://</C> は書き換えられないので、代わりに <C>https://arweave.net/</C> の URL を使ってください。サーバーエラーは、たとえば <C>HTTP 404: Not Found</C> のように報告されます。リクエストはブラウザから送られるため、サーバーがクロスオリジンリクエストを許可している必要があり、そのサーバー（または ipfs.io）には IP アドレスと URL が見えます。<C>data:application/json;base64,...</C> の URI は、<ToolLink id="base64-text" locale="ja">Base64 テキスト</ToolLink> でデコードしてから JSON を貼り付けてください。
        </P>
        <P>
          JSON モードでは、何もブラウザの外に出ません。先に JSON を整えるには <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink> を、完成したメタデータの URI と data URI を作るには <ToolLink id="token-uri-generator" locale="ja">トークン URI ジェネレーター</ToolLink> を使ってください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "NFT メタデータにはどんなフィールドが必要ですか?",
      answer:
        "ERC-721 と ERC-1155 は name、description、image を定めています。マーケットプレイスはさらに、OpenSea のメタデータ標準にある attributes（trait_type と value の配列）、external_url、animation_url、background_color も読み取ります。バリデーターは name、description、image（image がない場合は生の SVG である image_data）を必須とし、残りは点数で評価します。",
    },
    {
      question: "エラーがないのにスコアが 100% 未満なのはなぜですか?",
      answer:
        "スコアは、存在してチェックに合格したフィールドごとに点数を加えたものです。name、description、image はそれぞれ 20、attributes は 15、external_url と animation_url はそれぞれ 10、background_color は 5 です。任意のフィールドがないとエラーにはならずにスコアが下がり、チェックに失敗したフィールドは点数を得られません。",
    },
    {
      question: "image には ipfs:// と https:// のどちらを使うべきですか?",
      answer:
        "どちらも受け付けます。ipfs:// は画像をそのコンテンツハッシュに結び付け、どの IPFS ゲートウェイでも使えるため、ほとんどのコレクションで使われています。https:// の URL は、そのサーバーがオンラインであり続けることに依存します。ipfs:// のない CID だけの値は拒否されます。",
    },
    {
      question: "background_color に # を付けると警告が出るのはなぜですか?",
      answer:
        "OpenSea の標準では、background_color は先頭に # を付けない 16 進数 6 文字（たとえば 0F172A）と定義されているためです。",
    },
    {
      question: "コントラクトから直接メタデータを検証できますか?",
      answer:
        "直接はできません。ツールはコントラクトを呼び出しません。ブロックエクスプローラーや cast call で tokenURI(tokenId) を読み取り、その URI を URI 入力モードで貼り付けてください。オンチェーンのメタデータが返す data: URI の場合は、base64 の部分をデコードして JSON を貼り付けてください。",
    },
  ],
};
