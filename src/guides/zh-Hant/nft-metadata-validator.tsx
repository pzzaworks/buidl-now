import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "必填。必須為字串；超過 50 個字元會產生警告"],
  ["description", "20", "必填。必須為字串；超過 1000 個字元會產生警告"],
  ["image", "20", "必填。必須以 ipfs://、https://、http://、ar:// 或 data: 開頭（http:// 會產生警告但仍保留分數）。沒有 image 時，改以 image_data 中的原始 SVG 字串計分"],
  ["attributes", "15", "必須為陣列；只有在每個項目都有 trait_type 與 value，且所有 display_type 都有效時才計分"],
  ["external_url", "10", "必須以 http 開頭"],
  ["animation_url", "10", "副檔名不是 mp4、webm、mp3、wav、ogg、gltf、glb 或 html 時會產生警告；沒有副檔名的 URI（例如 ipfs://<CID>）可以通過"],
  ["background_color", "5", "必須是不含 # 的六位十六進位數字"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "NFT 中繼資料驗證器",
  features: [
    "驗證貼上的 JSON，或從 ipfs://、https:// 或 http:// URI 擷取 metadata",
    "檢查 name、description、image 或 image_data、attributes、external_url、animation_url 與 background_color",
    "0 到 100% 的合規分數",
    "錯誤與警告分開列出",
    "依 OpenSea 的值檢查屬性的 display_type",
    "預覽名稱、描述、圖片 URI 與特徵",
  ],
  body: (
    <>
      <Section title="驗證 NFT metadata">
        <P>
          選擇 <strong>JSON 輸入</strong> 並貼上 metadata，或選擇 <strong>URI 輸入</strong>{" "}
          並輸入你合約的 <C>tokenURI</C> 所回傳的 URL。按下 <strong>驗證中繼資料</strong>
          。結果會顯示 <strong>合規分數</strong>、附帶數量的 <strong>錯誤</strong> 與{" "}
          <strong>警告</strong> 清單，以及 <strong>OpenSea 預覽</strong>
          ，其中包含名稱、描述、圖片 URI（或 <C>image_data</C> SVG）的前 50 個字元與每個特徵。沒有錯誤時，還會顯示「中繼資料有效且符合 OpenSea/ERC-721/ERC-1155 標準！」。警告並不會讓 metadata 變成無效。
        </P>
        <P>這份 metadata 得到 100%，沒有任何錯誤或警告：</P>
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

      <Section title="Metadata 標準">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext>{" "}
          定義了一個選用的 metadata 擴充：<C>tokenURI(tokenId)</C> 會回傳一個 URI，指向含有{" "}
          <C>name</C>、<C>description</C> 與 <C>image</C>{" "}
          的 JSON 檔案。它的 schema 列出了這三個欄位，但沒有把任何一個標為必填；驗證器把三者都視為必填，因為錢包與市集都預期它們存在。
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>{" "}
          使用同樣的三個欄位，另外加入 <C>decimals</C>、<C>properties</C> 與 <C>localization</C>
          ，並允許 URI 包含 <C>{"{id}"}</C>，用戶端會把它替換成以 64 位小寫十六進位數字表示的 token ID。
        </P>
        <P>
          其餘部分來自大多數市集都遵循的{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">OpenSea metadata 標準</Ext>
          ：包含 <C>trait_type</C>、<C>value</C> 以及選用 <C>display_type</C>（<C>number</C>、
          <C>boost_number</C>、<C>boost_percentage</C> 或 <C>date</C>）的 <C>attributes</C>，還有{" "}
          <C>external_url</C>、<C>animation_url</C>、<C>background_color</C>、<C>youtube_url</C>{" "}
          以及 <C>image_data</C>。<C>image_data</C> 是供鏈上產生圖片使用的原始 SVG 標記，市集只會在沒有{" "}
          <C>image</C> 時才使用它。
        </P>
      </Section>

      <Section title="分數的計算方式">
        <P>
          每個欄位只有在存在且通過檢查時才會加上它的分數，最高 100。未通過的欄位不會加分，而是會新增一則錯誤或警告：
        </P>
        <Table caption="欄位、分數與檢查項目" head={["欄位", "分數", "檢查項目"]} rows={scoreRows} />
        <P>
          協定錯誤的 <C>image</C>、開頭帶 # 的 <C>background_color</C>，或缺少 <C>trait_type</C>{" "}
          的屬性，該欄位都拿不到分數。建議性質的警告，例如名稱超過 50 個字元或 <C>http://</C>{" "}
          圖片，則會保留分數。只有 name、description 與 image 時得分為 60%，並有一則警告：「沒有
          &apos;attributes&apos; 欄位（建議用於以特徵為基礎的 NFT）」。具備 name、description、
          <C>image_data</C> 與空的 <C>attributes</C> 陣列、完全上鏈的 metadata 得分為 75%，沒有任何問題。除了{" "}
          <C>properties</C> 與 <C>youtube_url</C>{" "}
          之外的任何其他頂層鍵，都會新增一則指出該鍵名稱的「未知欄位」警告。
        </P>
      </Section>

      <Section title="常見錯誤">
        <P>這份 metadata 有六個典型問題，只靠名稱得到 20%：</P>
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
          caption="驗證器回報的內容與修正方式"
          head={["訊息", "修正方式"]}
          rows={[
            [<C key="m">{"缺少必要欄位：'description'"}</C>, "加上 description 字串"],
            [<C key="m">{"'image' 應使用 ipfs://、https://、ar:// 或 data: URI"}</C>, <>單獨的 CID 不是 URI；請寫成 <C>ipfs://Qm...</C></>],
            [<C key="m">{"屬性 0 缺少 'trait_type'"}</C>, "為特徵命名（屬性從 0 開始計數）"],
            [<C key="m">{"屬性 1 的 'display_type' 無效：integer"}</C>, <>數值特徵請使用 <C>number</C></>],
            [<C key="m">{"'background_color' 應為 6 個字元的十六進位色碼（不含 #）"}</C>, <>請寫成 <C>0F172A</C></>],
            [<C key="m">{"未知欄位：'edition'（可能無法在所有平台上顯示）"}</C>, "把自訂資料移到 attributes 中，若是刻意為之則可忽略"],
          ]}
        />
        <P>請留意本工具不會進行的檢查：</P>
        <List>
          <Item>
            <C>decimals</C> 與 <C>localization</C> 等 ERC-1155 欄位會被回報為未知欄位。
          </Item>
          <Item>本工具不會開啟圖片或動畫的 URL，所以失效的連結也會通過。</Item>
        </List>
      </Section>

      <Section title="從 URI 擷取與隱私">
        <P>
          在 URI 模式下，<C>ipfs://</C> URI 會被改寫為 <C>https://ipfs.io/ipfs/</C>{" "}
          加上其餘的路徑；其他任何值都會照輸入的樣子擷取。<C>ar://</C> 不會被改寫，所以請改用{" "}
          <C>https://arweave.net/</C> URL。伺服器錯誤會以例如 <C>HTTP 404: Not Found</C>{" "}
          的形式回報。請求是從你的瀏覽器發出的，所以伺服器必須允許跨來源請求，而該伺服器（或 ipfs.io）會看到你的 IP 位址與 URL。若是{" "}
          <C>data:application/json;base64,...</C> URI，請用{" "}
          <ToolLink id="base64-text" locale="zh-Hant">
            Base64 解碼器
          </ToolLink>{" "}
          解碼後再貼上 JSON。
        </P>
        <P>
          在 JSON 模式下，任何資料都不會離開你的瀏覽器。要先整理 JSON，請使用{" "}
          <ToolLink id="json-formatter" locale="zh-Hant">
            JSON 格式化工具
          </ToolLink>
          ；要為完成的 metadata 產生 URI 與 data URI，請參考{" "}
          <ToolLink id="token-uri-generator" locale="zh-Hant">
            Token URI 產生器
          </ToolLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "NFT metadata 需要哪些欄位？",
      answer:
        "ERC-721 與 ERC-1155 描述了 name、description 與 image。市集還會依 OpenSea metadata 標準讀取 attributes（由 trait_type 與 value 組成的陣列）、external_url、animation_url 與 background_color。驗證器要求 name、description 與 image（沒有 image 時則為原始 SVG 的 image_data），其餘欄位則計入分數。",
    },
    {
      question: "為甚麼沒有錯誤，分數卻低於 100%？",
      answer:
        "分數是為每個存在且通過檢查的欄位加分：name、description 與 image 各 20 分，attributes 15 分，external_url 與 animation_url 各 10 分，background_color 5 分。缺少選用欄位會降低分數但不會造成錯誤，而未通過檢查的欄位拿不到分數。",
    },
    {
      question: "image 應該使用 ipfs:// 還是 https://？",
      answer:
        "兩者都能接受。ipfs:// 會把圖片綁定到它的內容雜湊，並能搭配任何 IPFS gateway 使用，這也是大多數收藏系列採用它的原因。https:// URL 則取決於該伺服器是否持續上線。沒有 ipfs:// 的單獨 CID 會被拒絕。",
    },
    {
      question: "為甚麼帶 # 的 background_color 會產生警告？",
      answer:
        "OpenSea 的標準把 background_color 定義為開頭不含 # 的六個十六進位字元，例如 0F172A。",
    },
    {
      question: "它能直接從我的合約驗證 metadata 嗎？",
      answer:
        "無法直接驗證：它不會呼叫合約。請用區塊瀏覽器或 cast call 讀取 tokenURI(tokenId)，再以「URI 輸入」模式貼上該 URI。若鏈上 metadata 回傳的是 data: URI，請解碼其中的 base64 部分並貼上 JSON。",
    },
  ],
};
