import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "NFT Token URI 生成器",
  features: [
    "根据元数据的 SHA-256 计算 IPFS CIDv1，并给出网关 URL",
    "Arweave 格式的 ar:// 占位值，以及 Base64 Data URI（data:application/json;base64）",
    "用存储类型按钮在 IPFS、Arweave 和 Data URI 输出之间切换",
    "采用 UTF-8 编码，带重音的字母和 emoji 都能完整保留",
    "检查 JSON 能否解析，以及是否包含 name、description 和 image",
    "每个输出都带有复制按钮",
  ],
  body: (
    <>
      <Section title="生成器会输出什么">
        <P>
          把元数据粘贴到 <strong>NFT 元数据 JSON</strong> 中，然后点击<strong>生成 URI</strong>。JSON 必须能够解析，并包含 <C>name</C>、<C>description</C> 和 <C>image</C>，否则你会看到“无效的 JSON 格式”或“元数据至少必须包含：name、description 和 image”。工具会以 2 个空格缩进格式化 JSON，将其显示为<strong>元数据预览</strong>，并根据这些确切的字节（UTF-8，末尾无换行）计算所有输出。<strong>存储类型</strong>按钮决定显示哪种输出：
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>：<C>ipfs://</C> URI、CID，以及 ipfs.io、dweb.link、Pinata 和 4EVERLAND 上的网关 URL。
          </Item>
          <Item>
            <strong>Arweave</strong>：一个 <C>ar://</C> URI 及其 <C>https://arweave.net/</C> URL。
          </Item>
          <Item>
            <strong>Data URI</strong>：以 <strong>Base64 Data URI</strong> 形式呈现的元数据本身。
          </Item>
        </List>
        <P>
          生成之后切换类型无需重新运行。所有内容都在你的浏览器中计算，工具也会明确说明这一点：“在你的浏览器中本地计算：不会上传或固定任何内容。”对于下面这份元数据：
        </P>
        <Pre label="输入">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="输出">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 Data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="标识符是如何计算的">
        <P>
          CID 是一个使用 <C>raw</C> 编解码器和 SHA-256 multihash 的 CIDv1，以 base32 书写（以 <C>bafkrei</C> 开头）。这正是 <C>ipfs add --cid-version=1</C> 对不超过 256 KiB 的文件返回的结果，几乎涵盖所有元数据文件：对于空文件，工具给出 <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C>，与 IPFS 给出的值相同。但如果 pinning 服务使用 CIDv0（<C>Qm...</C>）、把文件包装在 UnixFS 节点中，或者采用不同的分块方式，它仍可能为同一个文件返回不同的 CID，所以请把你的服务返回的 CID 写进合约。只有在文件被固定到某处之后，网关 URL 才能访问。
        </P>
        <P>
          Arweave 值只是一个格式正确的占位值：元数据 SHA-256 的 43 个 base64url 字符。真正的 Arweave 交易 ID 是已签名上传交易的哈希，所以只有在你上传之后才会存在；请用它替换占位值。由于这两个值都来自真实的哈希，对 JSON 的任何改动，哪怕只是调整字符顺序，都会得到不同的标识符。
        </P>
      </Section>

      <Section title="Token URI 格式">
        <P>
          token URI 是 <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> 中 <C>tokenURI(tokenId)</C> 返回的字符串（在 <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> 中是 <C>uri(id)</C>）。它指向元数据 JSON，钱包和交易市场会从那里获取元数据。
        </P>
        <Table
          caption="Token URI 方案"
          head={["方案", "形式", "标识符的来源"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>内容的哈希：CIDv0 以 <C>Qm</C> 开头（46 个 base58 字符），CIDv1 对 UnixFS 文件或目录以 <C>bafy</C> 开头，对 raw 块以 <C>bafkrei</C> 开头</>,
            ],
            ["IPFS 网关", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "任何提供同一 CID 的 HTTP 网关"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "上传交易的 43 个字符 ID；通过 https://arweave.net/<ID> 提供访问"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "元数据本身，编码在 URI 中"],
          ]}
        />
        <P>
          CID 根据文件的字节计算，所以改动 JSON 的一个字节就会改变 CID；请参阅 <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">IPFS 文档中关于内容寻址的说明</Ext>。只有在你用 <C>ipfs add</C>、本地 IPFS 节点或 pinning 服务添加内容之后，它才能被访问。Arweave ID 来自 <Ext href="https://docs.arweave.org/developers">Arweave</Ext> 上传。Data URI 遵循 <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>。
        </P>
      </Section>

      <Section title="在链上使用 Data URI">
        <P>
          Data URI 是预览中所示 JSON（2 个空格缩进）的 base64。合约可以直接返回它，这样元数据就保存在链上，代价是存储所需的 gas。大多数链上收藏品会在 <C>tokenURI</C> 中拼出这个字符串，而不是把它存储下来：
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
          美化格式会增加字节，而这些字节在链上都要付费；如果要存储 JSON，请用 <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>压缩它。对于托管在 IPFS 上的文件，常见做法是使用 <C>ipfs://&lt;CID&gt;/</C> 这样的基础 URI 再加上 token ID，这也是你重写 <C>_baseURI()</C> 时 OpenZeppelin 的 <C>ERC721</C> 所采用的方式。
        </P>
      </Section>

      <Section title="边界情况">
        <List>
          <Item>
            <strong>非 ASCII 文本。</strong>Data URI 会先把 JSON 编码为 UTF-8，再进行 base64 编码，所以像 <C>Café 🚀</C> 这样的名称解码后保持不变。CID 和 Arweave 占位值也根据同样的 UTF-8 字节计算。
          </Item>
          <Item>
            <strong>网关速率限制。</strong>ipfs.io 和 dweb.link 等公共网关会限制高频使用，并返回 HTTP 429。pinning 服务商会提供各自的专用网关。
          </Item>
          <Item>
            <strong>合约中的网关。</strong>请存储 <C>ipfs://</C> URI，而不是网关 URL。网关可能会消失，而任何客户端都可以通过自己信任的网关解析 <C>ipfs://</C> URI。
          </Item>
          <Item>
            <strong>固定（pinning）。</strong>只有在某个节点保存着 IPFS 内容时，它才能被访问。请通过服务或你自己的节点固定元数据和图片。
          </Item>
        </List>
      </Section>

      <Section title="隐私">
        <P>
          所有操作都在你的浏览器中运行：工具在本地编码 JSON，不发出任何网络请求，也不会向 IPFS 或 Arweave 上传任何内容。上传真实文件之前，请用 <ToolLink id="nft-metadata-validator" locale="zh-Hans">NFT 元数据校验器</ToolLink>检查 JSON。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "这个工具给出的 CID 是真实的 IPFS 哈希吗？",
      answer:
        "它是对预览中所示元数据计算出的真实 CIDv1（raw 编解码器，SHA-256），在你的浏览器中计算，与 ipfs add --cid-version=1 对不超过 256 KiB 的文件返回的结果一致。不会上传或固定任何内容，而且使用 CIDv0 或其他设置的 pinning 服务会为同一个文件返回不同的 CID，所以请使用你的服务给出的 CID。在你上传之前，Arweave 值只是一个格式正确的占位值。",
    },
    {
      question: "NFT token URI 是什么格式？",
      answer:
        "通常是 ipfs://<CID>/<file>、https:// URL、Arweave 的 ar://<transaction ID>，或者链上存储元数据时使用的 data:application/json;base64,<base64 JSON>。合约的 tokenURI(tokenId) 返回这个字符串，客户端再从中获取 JSON。",
    },
    {
      question: "如何把 NFT 元数据完全存储在链上？",
      answer:
        "让 tokenURI 返回一个 Data URI：对元数据 JSON 进行 base64 编码，并加上 data:application/json;base64, 前缀。合约通常在 tokenURI 中拼出 JSON，再用 OpenZeppelin 等提供的 Base64 库编码，而不是存储一个固定的字符串。",
    },
    {
      question: "Data URI 支持带重音的字母和 emoji 吗？",
      answer:
        "支持。工具会先把 JSON 编码为 UTF-8 字节，再进行 base64 编码，所以任何 Unicode 文本解码后都保持不变。按照定义，JSON 文本就是 UTF-8（RFC 8259），这也正是解码该 URI 的客户端所期望的。",
    },
  ],
};
