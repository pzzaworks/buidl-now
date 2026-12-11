import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "必填。必须是字符串；超过 50 个字符会给出警告"],
  ["description", "20", "必填。必须是字符串；超过 1000 个字符会给出警告"],
  ["image", "20", "必填。必须以 ipfs://、https://、http://、ar:// 或 data: 开头（http:// 会给出警告，但仍得分）。没有 image 时，改为计算 image_data 中的原始 SVG 字符串"],
  ["attributes", "15", "必须是数组；只有当每一项都有 trait_type 和 value，且所有 display_type 都有效时才得分"],
  ["external_url", "10", "必须以 http 开头"],
  ["animation_url", "10", "文件扩展名不是 mp4、webm、mp3、wav、ogg、gltf、glb 或 html 时会给出警告；没有扩展名的 URI（例如 ipfs://<CID>）可以通过"],
  ["background_color", "5", "必须是不带 # 的六位十六进制数字"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "NFT 元数据验证器",
  features: [
    "验证粘贴的 JSON，或从 ipfs://、https:// 或 http:// URI 获取元数据",
    "检查 name、description、image 或 image_data、attributes、external_url、animation_url 和 background_color",
    "0 到 100% 的合规评分",
    "错误和警告分别列出",
    "按照 OpenSea 的取值检查属性的 display_type",
    "预览 name、description、图片 URI 和各项特征",
  ],
  body: (
    <>
      <Section title="验证 NFT 元数据">
        <P>
          选择 <strong>JSON 输入</strong> 并粘贴元数据，或者选择 <strong>URI 输入</strong> 并输入你的合约的 <C>tokenURI</C> 返回的 URL。点击{" "}
          <strong>验证元数据</strong>。结果会显示 <strong>合规评分</strong>、带数量的 <strong>错误</strong> 和 <strong>警告</strong> 列表，以及一个{" "}
          <strong>OpenSea 预览</strong>，其中包含名称、描述、图片 URI（或 <C>image_data</C> SVG）的前 50 个字符以及每项特征。没有错误时，还会显示“元数据有效，符合 OpenSea/ERC-721/ERC-1155 标准！”。警告不会让元数据变为无效。
        </P>
        <P>下面这份元数据得分 100%，没有错误也没有警告：</P>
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

      <Section title="元数据标准">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> 定义了一个可选的元数据扩展：<C>tokenURI(tokenId)</C> 返回一个指向 JSON 文件的 URI，其中包含 <C>name</C>、
          <C>description</C> 和 <C>image</C>。它的 schema 列出了这三个字段，但没有把其中任何一个标记为必填；验证器把三者都视为必填，因为钱包和交易市场都需要它们。<Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> 使用同样的三个字段，另外加入了 <C>decimals</C>、<C>properties</C> 和 <C>localization</C>，并允许 URI 包含 <C>{"{id}"}</C>，客户端会把它替换为 64 位小写十六进制形式的 token ID。
        </P>
        <P>
          其余部分来自大多数交易市场都遵循的{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">OpenSea 元数据标准</Ext>
          ：包含 <C>trait_type</C>、<C>value</C> 和可选 <C>display_type</C>（<C>number</C>、<C>boost_number</C>、<C>boost_percentage</C> 或{" "}
          <C>date</C>）的 <C>attributes</C>，以及 <C>external_url</C>、<C>animation_url</C>、<C>background_color</C>、
          <C>youtube_url</C> 和 <C>image_data</C>；其中 <C>image_data</C> 是为链上生成的图片准备的原始 SVG 标记，交易市场只在没有 <C>image</C> 时才会使用它。
        </P>
      </Section>

      <Section title="评分的计算方式">
        <P>
          每个字段只有在存在并通过检查时才会加分，最高 100 分。未通过检查的字段不会加分，而是增加一条错误或警告：
        </P>
        <Table caption="字段、分值和检查项" head={["字段", "分值", "检查"]} rows={scoreRows} />
        <P>
          协议不正确的 <C>image</C>、带前导 # 的 <C>background_color</C>，或缺少 <C>trait_type</C> 的属性，都无法为对应字段得分。建议性的警告，例如名称超过 50 个字符或 <C>http://</C> 图片，仍会保留分数。只有 name、description 和 image 时得分 60%，并有一条警告：“无 &apos;attributes&apos; 字段（推荐用于基于特征的 NFT）”。包含 name、description、<C>image_data</C>{" "}
          和空 <C>attributes</C> 数组的完全链上元数据得分 75%，没有任何问题。除了 <C>properties</C> 和 <C>youtube_url</C> 之外，任何其他顶层键都会增加一条注明该键名的“未知字段”警告。
        </P>
      </Section>

      <Section title="常见错误">
        <P>下面这份元数据有六个典型问题，只靠 name 得到 20%：</P>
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
          caption="验证器报告的内容及修复方法"
          head={["信息", "修复方法"]}
          rows={[
            [<C key="m">缺少必填字段：&apos;description&apos;</C>, "添加一个 description 字符串"],
            [<C key="m">&apos;image&apos; 应使用 ipfs://、https://、ar:// 或 data: URI</C>, <>单独的 CID 不是 URI；请写成 <C>ipfs://Qm...</C></>],
            [<C key="m">属性 0 缺少 &apos;trait_type&apos;</C>, "为特征命名（属性从 0 开始计数）"],
            [<C key="m">属性 1 的 &apos;display_type&apos; 无效：integer</C>, <>数值类特征请使用 <C>number</C></>],
            [<C key="m">&apos;background_color&apos; 应为 6 位十六进制颜色（不含 #）</C>, <>写成 <C>0F172A</C></>],
            [<C key="m">未知字段：&apos;edition&apos;（可能无法在所有平台上显示）</C>, "把自定义数据移到 attributes 中；如果是有意为之，可以忽略"],
          ]}
        />
        <P>请了解工具不会进行的检查：</P>
        <List>
          <Item>
            <C>decimals</C> 和 <C>localization</C> 等 ERC-1155 字段会被报告为未知字段。
          </Item>
          <Item>
            工具不会打开图片或动画 URL，所以失效的链接也能通过。
          </Item>
        </List>
      </Section>

      <Section title="从 URI 获取与隐私">
        <P>
          在 URI 模式下，<C>ipfs://</C> URI 会被改写为 <C>https://ipfs.io/ipfs/</C> 加上路径的其余部分；其他任何值都按输入原样获取。<C>ar://</C> 不会被改写，所以请改用{" "}
          <C>https://arweave.net/</C> URL。服务器错误会以类似{" "}
          <C>HTTP 404: Not Found</C> 的形式报告。请求由你的浏览器发出，所以服务器必须允许跨域请求，并且该服务器（或 ipfs.io）能看到你的 IP 地址和 URL。对于{" "}
          <C>data:application/json;base64,...</C> URI，请用{" "}
          <ToolLink id="base64-text" locale="zh-Hans">Base64 解码器</ToolLink>解码后粘贴 JSON。
        </P>
        <P>
          在 JSON 模式下，任何内容都不会离开你的浏览器。要先整理 JSON，请使用{" "}
          <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>；要为完成的元数据生成 URI 和 data URI，请参阅 <ToolLink id="token-uri-generator" locale="zh-Hans">Token URI 生成器</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "NFT 元数据需要哪些字段？",
      answer:
        "ERC-721 和 ERC-1155 描述了 name、description 和 image。交易市场还会按照 OpenSea 元数据标准读取 attributes（由 trait_type 和 value 组成的数组）、external_url、animation_url 和 background_color。验证器要求 name、description 和 image（没有 image 时可用原始 SVG 形式的 image_data），其余字段计入评分。",
    },
    {
      question: "为什么没有错误，得分却低于 100%？",
      answer:
        "评分会为每个存在并通过检查的字段加分：name、description 和 image 各 20 分，attributes 15 分，external_url 和 animation_url 各 10 分，background_color 5 分。缺少可选字段会降低分数但不会产生错误，而未通过检查的字段不得分。",
    },
    {
      question: "image 应该使用 ipfs:// 还是 https://？",
      answer:
        "两者都可以接受。ipfs:// 把图片与其内容哈希绑定，可以通过任意 IPFS 网关访问，这也是大多数系列使用它的原因。https:// URL 则依赖该服务器保持在线。不带 ipfs:// 的单独 CID 会被拒绝。",
    },
    {
      question: "为什么带 # 的 background_color 会给出警告？",
      answer:
        "OpenSea 的标准把 background_color 定义为不带前导 # 的六个十六进制字符，例如 0F172A。",
    },
    {
      question: "可以直接从我的合约验证元数据吗？",
      answer:
        "不能直接验证：工具不会调用合约。请用区块浏览器或 cast call 读取 tokenURI(tokenId)，然后在“URI 输入”模式下粘贴该 URI。对于链上元数据返回的 data: URI，请解码其中的 base64 部分并粘贴 JSON。",
    },
  ],
};
