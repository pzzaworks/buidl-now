import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "NFT Token URI 產生器",
  features: [
    "從 metadata 的 SHA-256 計算 IPFS CIDv1，並附上 gateway URL",
    "Arweave 格式的 ar:// 佔位值，以及 Base64 data URI（data:application/json;base64）",
    "以儲存類型按鈕切換 IPFS、Arweave 與 data URI 的輸出",
    "採用 UTF-8 編碼，帶重音符號的字母與表情符號都能完整保留",
    "檢查 JSON 能否解析，以及是否含有 name、description 與 image",
    "每個輸出都有複製按鈕",
  ],
  body: (
    <>
      <Section title="產生器會產生甚麼">
        <P>
          把 metadata 貼到<strong>NFT 中繼資料 JSON</strong>，然後按下<strong>產生 URI</strong>。JSON
          必須能解析，且含有 <C>name</C>、<C>description</C> 與 <C>image</C>，否則會得到「無效的 JSON
          格式」或「中繼資料至少必須包含：name、description 與 image」。工具會以 2 個空格縮排格式化 JSON，將它顯示為
          <strong>中繼資料預覽</strong>，並以這些確切的位元組（UTF-8，結尾沒有換行）計算每一項輸出。
          <strong>儲存類型</strong>按鈕決定要顯示哪一種輸出：
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>：<C>ipfs://</C> URI、CID，以及 ipfs.io、dweb.link、Pinata 與 4EVERLAND 上的
            gateway URL。
          </Item>
          <Item>
            <strong>Arweave</strong>：一個 <C>ar://</C> URI 及其 <C>https://arweave.net/</C> URL。
          </Item>
          <Item>
            <strong>Data URI</strong>：以 <strong>Base64 Data URI</strong> 表示的 metadata 本身。
          </Item>
        </List>
        <P>
          產生之後再切換不需要重新執行。所有內容都在你的瀏覽器中計算，工具也會這樣說明：「在你的瀏覽器中本機計算：不會上傳或釘選任何內容。」以這份
          metadata 為例：
        </P>
        <Pre label="輸入">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="輸出">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 Data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="識別碼的計算方式">
        <P>
          CID 是使用 <C>raw</C> codec 與 SHA-256 multihash 的 CIDv1，以 base32 表示（以 <C>bafkrei</C>{" "}
          開頭）。這正是 <C>ipfs add --cid-version=1</C> 對 256 KiB 以內的檔案所傳回的結果，幾乎涵蓋所有 metadata
          檔案：工具對空檔案算出的是 <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C>
          ，與 IPFS 給出的值相同。如果 pinning 服務使用 CIDv0（<C>Qm...</C>）、把檔案包進 UnixFS
          節點，或以不同方式分塊，它仍可能對同一個檔案傳回不同的 CID，所以請把服務傳回的 CID 放進合約。Gateway URL
          只有在檔案被釘選到某處之後才能使用。
        </P>
        <P>
          Arweave 的值只是格式正確的佔位值：由 metadata 的 SHA-256 產生的 43 個 base64url 字元。真正的 Arweave 交易
          ID 是已簽署上傳交易的雜湊，所以只有在你上傳之後才會存在；請用它替換佔位值。由於兩個值都來自真正的雜湊，JSON
          的任何變動，即使只是調換字元順序，都會產生不同的識別碼。
        </P>
      </Section>

      <Section title="Token URI 格式">
        <P>
          Token URI 是 <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> 中{" "}
          <C>tokenURI(tokenId)</C> 傳回的字串（在{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> 中則是 <C>uri(id)</C>
          ）。它指向 metadata JSON，錢包與交易市場會從那裡擷取它。
        </P>
        <Table
          caption="Token URI 的 scheme"
          head={["Scheme", "形式", "識別碼的來源"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>內容的雜湊：CIDv0 以 <C>Qm</C> 開頭（46 個 base58 字元），CIDv1 則在 UnixFS 檔案或目錄時以 <C>bafy</C> 開頭，在 raw 區塊時以 <C>bafkrei</C> 開頭</>,
            ],
            ["IPFS gateway", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "任何提供相同 CID 的 HTTP gateway"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "上傳交易的 43 字元 ID；透過 https://arweave.net/<ID> 提供"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "metadata 本身，編碼在 URI 中"],
          ]}
        />
        <P>
          CID 是由檔案的位元組計算而來，所以 JSON 只要改動一個位元組，CID 就會改變；請參考{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">IPFS 文件中的內容定址</Ext>
          。只有在你用 <C>ipfs add</C>、本機 IPFS 節點或 pinning 服務加入內容之後，它才能被存取。Arweave ID 來自{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext> 上傳。Data URI 遵循{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>。
        </P>
      </Section>

      <Section title="在鏈上使用 data URI">
        <P>
          Data URI 是預覽中所示、以 2 個空格縮排之 JSON 的 base64。合約可以直接傳回它，讓 metadata
          留在鏈上，代價是儲存的 gas。大多數鏈上收藏會在 <C>tokenURI</C> 中組出這個字串，而不是把它存起來：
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
          美化排版會增加在鏈上需要付費的位元組；如果要儲存，請用{" "}
          <ToolLink id="json-formatter" locale="zh-Hant">
            JSON 格式化工具
          </ToolLink>{" "}
          壓縮 JSON。對於放在 IPFS 上的檔案，常見的做法是 <C>ipfs://&lt;CID&gt;/</C> 這樣的 base URI 加上 token
          ID，這也是覆寫 <C>_baseURI()</C> 時 OpenZeppelin 的 <C>ERC721</C> 的做法。
        </P>
      </Section>

      <Section title="邊界情況">
        <List>
          <Item>
            <strong>非 ASCII 文字。</strong>Data URI 會先把 JSON 編碼為 UTF-8 再轉成 base64，所以像{" "}
            <C>Café 🚀</C> 這樣的名稱解碼後會完全不變。CID 與 Arweave 佔位值也是由相同的 UTF-8 位元組計算。
          </Item>
          <Item>
            <strong>Gateway 速率限制。</strong>ipfs.io 與 dweb.link 等公共 gateway 會限制大量使用，並回應 HTTP
            429。Pinning 服務供應商會提供自己的專用 gateway。
          </Item>
          <Item>
            <strong>合約中的 gateway。</strong>請儲存 <C>ipfs://</C> URI，而不是 gateway URL。Gateway
            可能會消失，而任何用戶端都能透過自己信任的 gateway 解析 <C>ipfs://</C> URI。
          </Item>
          <Item>
            <strong>釘選。</strong>IPFS 內容只有在有節點保存它時才能存取。請透過服務或自己的節點釘選你的 metadata 與圖片。
          </Item>
        </List>
      </Section>

      <Section title="隱私">
        <P>
          所有處理都在你的瀏覽器中執行：工具在本機編碼 JSON，不發出任何網路請求，也不會上傳任何東西到 IPFS 或
          Arweave。上傳真正的檔案之前，請先用{" "}
          <ToolLink id="nft-metadata-validator" locale="zh-Hant">
            NFT metadata 驗證器
          </ToolLink>{" "}
          檢查 JSON。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "這個工具產生的 CID 是真正的 IPFS 雜湊嗎？",
      answer:
        "它是對預覽中所示 metadata 計算出的真正 CIDv1（raw codec，SHA-256），在你的瀏覽器中計算，並與 ipfs add --cid-version=1 對 256 KiB 以內檔案傳回的結果相同。不會上傳或釘選任何東西，而且使用 CIDv0 或其他設定的 pinning 服務會對同一個檔案傳回不同的 CID，所以請使用服務給你的 CID。Arweave 的值在你上傳之前只是格式正確的佔位值。",
    },
    {
      question: "NFT token URI 的格式是甚麼？",
      answer:
        "通常是 ipfs://<CID>/<file>、https:// URL、Arweave 的 ar://<transaction ID>，或鏈上 metadata 使用的 data:application/json;base64,<base64 JSON>。合約的 tokenURI(tokenId) 會傳回這個字串，用戶端再從那裡擷取 JSON。",
    },
    {
      question: "如何把 NFT metadata 完全存放在鏈上？",
      answer:
        "從 tokenURI 傳回 data URI：把 metadata JSON 以 base64 編碼，並加上 data:application/json;base64, 前綴。合約通常會在 tokenURI 中組出 JSON，再用 OpenZeppelin 等 Base64 函式庫編碼，而不是儲存固定字串。",
    },
    {
      question: "Data URI 支援帶重音符號的字母與表情符號嗎？",
      answer:
        "支援。工具會先把 JSON 編碼為 UTF-8 位元組再轉成 base64，所以任何 Unicode 文字解碼後都會完全不變。依定義，JSON 文字就是 UTF-8（RFC 8259），這也是解碼 URI 的用戶端所預期的。",
    },
  ],
};
