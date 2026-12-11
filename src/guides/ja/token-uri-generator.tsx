import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "NFT トークン URI ジェネレーター",
  features: [
    "メタデータの SHA-256 から IPFS の CIDv1 を算出し、ゲートウェイ URL も表示",
    "Arweave 形式の ar:// プレースホルダーと Base64 データ URI（data:application/json;base64）",
    "ストレージタイプのボタンで IPFS、Arweave、Data URI の出力を切り替え",
    "UTF-8 エンコードなので、アクセント付き文字や絵文字もそのまま保持",
    "JSON が解析でき、name、description、image を含んでいるかをチェック",
    "すべての出力にコピーボタン",
  ],
  body: (
    <>
      <Section title="ジェネレーターが出力するもの">
        <P>
          メタデータを<strong>NFT メタデータ JSON</strong>に貼り付け、<strong>URI を生成</strong>を押します。JSON は解析可能で、<C>name</C>、<C>description</C>、<C>image</C>{" "}
          を含んでいる必要があります。そうでない場合は「無効な JSON 形式」または「メタデータには少なくとも name、description、image を含める必要があります」と表示されます。ツールは JSON をスペース 2 つのインデントで整形して<strong>メタデータプレビュー</strong>として表示し、そのバイト列（UTF-8、末尾の改行なし）そのものからすべての出力を計算します。<strong>ストレージタイプ</strong>のボタンで、どの出力を表示するかを選びます：
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>：<C>ipfs://</C> URI、CID、そして ipfs.io、dweb.link、Pinata、4EVERLAND のゲートウェイ URL。
          </Item>
          <Item>
            <strong>Arweave</strong>：<C>ar://</C> URI とその <C>https://arweave.net/</C> の URL。
          </Item>
          <Item>
            <strong>データ URI</strong>：メタデータそのものを表す<strong>Base64 データ URI</strong>。
          </Item>
        </List>
        <P>
          生成後に切り替えても、再実行は必要ありません。すべてはブラウザ内で計算され、ツール上にも「ブラウザ内でローカルに計算しています。アップロードやピン留めは一切行いません。」と表示されます。次のメタデータの場合：
        </P>
        <Pre label="入力">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="出力">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 データ URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="識別子の計算方法">
        <P>
          CID は <C>raw</C> コーデックと SHA-256 のマルチハッシュを使った CIDv1 で、base32 で書かれます（<C>bafkrei</C>{" "}
          で始まります）。これは 256 KiB までのファイルに対して <C>ipfs add --cid-version=1</C>{" "}
          が返すものと同じで、ほぼすべてのメタデータファイルがこの範囲に収まります。空のファイルに対してツールは{" "}
          <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C>{" "}
          を返しますが、これは IPFS が返す値と同じです。ただし、ピンニングサービスが CIDv0（<C>Qm...</C>）を使ったり、ファイルを UnixFS ノードで包んだり、異なる方法でチャンク分割したりすると、同じファイルでも別の CID が返されることがあります。そのため、コントラクトにはサービスが返した CID を入れてください。ゲートウェイの URL は、ファイルがどこかでピン留めされて初めて機能します。
        </P>
        <P>
          Arweave の値は正しい形式のプレースホルダーにすぎません。メタデータの SHA-256 を 43 文字の base64url で表したものです。実際の Arweave トランザクション ID は署名されたアップロードトランザクションのハッシュなので、アップロードして初めて存在します。プレースホルダーはその ID に置き換えてください。どちらの値も実際のハッシュから得られるので、JSON を少しでも変えれば、文字を並べ替えただけでも識別子は変わります。
        </P>
      </Section>

      <Section title="トークン URI の形式">
        <P>
          トークン URI とは、<Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext>{" "}
          の <C>tokenURI(tokenId)</C>（または{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> の <C>uri(id)</C>）が返す文字列です。メタデータの JSON を指しており、ウォレットやマーケットプレイスはそこから JSON を取得します。
        </P>
        <Table
          caption="トークン URI のスキーム"
          head={["スキーム", "形式", "識別子の出どころ"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>コンテンツのハッシュ。CIDv0 は <C>Qm</C> で始まり（base58 で 46 文字）、CIDv1 は UnixFS のファイルやディレクトリなら <C>bafy</C>、raw ブロックなら <C>bafkrei</C> で始まる</>,
            ],
            ["IPFS ゲートウェイ", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "同じ CID を配信する任意の HTTP ゲートウェイ"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "アップロードトランザクションの 43 文字の ID。https://arweave.net/<ID> で配信される"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "URI にエンコードされたメタデータそのもの"],
          ]}
        />
        <P>
          CID はファイルのバイト列から計算されるので、JSON を 1 バイト変えるだけで CID も変わります。詳しくは{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">IPFS ドキュメントのコンテンツアドレス指定</Ext>を参照してください。コンテンツにアクセスできるようになるのは、<C>ipfs add</C>、ローカルの IPFS ノード、またはピンニングサービスで追加してからです。Arweave の ID は{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext>{" "}
          へのアップロードによって得られます。Data URI は{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext> に従います。
        </P>
      </Section>

      <Section title="オンチェーンで Data URI を使う">
        <P>
          Data URI は、プレビューに表示されているとおりの、スペース 2 つでインデントされた JSON の base64 です。コントラクトはこれを直接返すことができ、ストレージの gas と引き換えにメタデータをオンチェーンに保持できます。ほとんどのオンチェーンコレクションは、文字列を保存する代わりに <C>tokenURI</C>{" "}
          の中で組み立てています：
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

function tokenURI(uint256 tokenId) public view override returns (string memory) {
    _requireOwned(tokenId);
    bytes memory json = abi.encodePacked(
        '{"name":"Example #', Strings.toString(tokenId),
        '","description":"A sample token.","image":"ipfs://<CID>/', Strings.toString(tokenId), '.png"}'
    );
    return string.concat("data:application/json;base64,", Base64.encode(json));
}
`}</Pre>
        <P>
          整形するとバイト数が増え、オンチェーンではその分の費用がかかります。保存する場合は{" "}
          <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>で JSON を圧縮してください。IPFS でホストするファイルの場合は、<C>ipfs://&lt;CID&gt;/</C>{" "}
          のようなベース URI にトークン ID を付けるのが一般的なパターンで、OpenZeppelin の <C>ERC721</C>{" "}
          で <C>_baseURI()</C> をオーバーライドしたときの動作もこれです。
        </P>
      </Section>

      <Section title="エッジケース">
        <List>
          <Item>
            <strong>ASCII 以外のテキスト。</strong>Data URI は base64 にする前に JSON を UTF-8 でエンコードするので、<C>Café 🚀</C>{" "}
            のような名前もデコードすると元どおりに戻ります。CID と Arweave のプレースホルダーも同じ UTF-8 のバイト列から計算されます。
          </Item>
          <Item>
            <strong>ゲートウェイのレート制限。</strong>ipfs.io や dweb.link などのパブリックゲートウェイは、大量の利用を制限して HTTP 429 を返します。ピンニングプロバイダーは独自の専用ゲートウェイを提供しています。
          </Item>
          <Item>
            <strong>コントラクト内のゲートウェイ。</strong>ゲートウェイの URL ではなく <C>ipfs://</C>{" "}
            の URI を保存してください。ゲートウェイはなくなる可能性がありますが、<C>ipfs://</C>{" "}
            の URI ならどのクライアントも自分が信頼するゲートウェイを通じて解決できます。
          </Item>
          <Item>
            <strong>ピン留め。</strong>IPFS のコンテンツは、どこかのノードが保持している間しか利用できません。メタデータと画像は、サービスか自分のノードでピン留めしてください。
          </Item>
        </List>
      </Section>

      <Section title="プライバシー">
        <P>
          すべてはブラウザ内で実行されます。ツールは JSON をローカルでエンコードし、ネットワークリクエストを行わず、IPFS や Arweave に何もアップロードしません。実際のファイルをアップロードする前に、
          <ToolLink id="nft-metadata-validator" locale="ja">NFT メタデータバリデーター</ToolLink>で JSON をチェックしてください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "このツールの CID は本物の IPFS ハッシュですか?",
      answer:
        "プレビューに表示されているメタデータの本物の CIDv1（raw コーデック、SHA-256）をブラウザ内で計算したもので、256 KiB までのファイルに対して ipfs add --cid-version=1 が返す値と一致します。何もアップロードもピン留めもされず、CIDv0 などの設定を使うピンニングサービスは同じファイルでも別の CID を返すので、サービスが返した CID を使ってください。Arweave の値は、アップロードするまでは正しい形式のプレースホルダーにすぎません。",
    },
    {
      question: "NFT のトークン URI の形式は?",
      answer:
        "通常は ipfs://<CID>/<file>、https:// の URL、Arweave なら ar://<transaction ID>、オンチェーンに保存するメタデータなら data:application/json;base64,<base64 JSON> です。コントラクトの tokenURI(tokenId) がその文字列を返し、クライアントはそこから JSON を取得します。",
    },
    {
      question: "NFT のメタデータを完全にオンチェーンで保存するには?",
      answer:
        "tokenURI から Data URI を返します。メタデータの JSON を base64 でエンコードし、先頭に data:application/json;base64, を付けます。コントラクトは通常、固定の文字列を保存するのではなく、tokenURI の中で JSON を組み立て、OpenZeppelin のものなどの Base64 ライブラリでエンコードします。",
    },
    {
      question: "Data URI はアクセント付き文字や絵文字に対応していますか?",
      answer:
        "はい。ツールは base64 にする前に JSON を UTF-8 のバイト列にエンコードするので、どんな Unicode テキストもデコードすると元どおりに戻ります。JSON テキストは定義上 UTF-8 であり（RFC 8259）、URI をデコードするクライアントもそれを前提としています。",
    },
  ],
};
