import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "图片转 Base64：把图片转换为 data URL",
  features: [
    "把 PNG、JPG、GIF、SVG、WebP 等图片文件转换为 Base64 data URL",
    "图片预览",
    "并排显示原始大小和编码后大小",
    "一键复制 data URL",
    "支持最大 5MB 的文件",
    "文件在你的浏览器中读取，永不上传",
  ],
  body: (
    <>
      <Section title="把图片转换为 Base64">
        <P>
          在 <strong>选择图像</strong> 下从设备中选择一个文件。工具会立即读取它，并显示{" "}
          <strong>图像预览</strong>、文件的 <strong>原始大小</strong>、结果的{" "}
          <strong>编码后大小</strong>，以及带复制按钮的完整 <strong>Base64 Data URL</strong>。
          <strong>重置</strong> 会清空所有内容，方便你选择另一个文件。
        </P>
        <P>
          文件选择器接受浏览器能识别的任何图片类型，包括 PNG、JPEG、GIF、SVG 和 WebP，最大 5MB。不是图片的文件会显示{" "}
          <strong>请选择有效的图像文件</strong>，超过大小限制的文件会显示{" "}
          <strong>图像大小必须小于 5MB</strong>。
        </P>
        <P>一个 70 字节、1×1 像素的 PNG 会得到下面这个长 118 个字符的 data URL：</P>
        <Pre label="Base64 Data URL">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="什么是 data URL">
        <P>
          data URL 把文件直接装在 URL 里，而不是指向该文件。其格式定义在{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext> 中：
        </P>
        <Pre label="data URL 结构">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          媒体类型来自浏览器读取的文件，例如 <C>image/png</C>、<C>image/jpeg</C> 或{" "}
          <C>image/svg+xml</C>。数据部分是文件字节的标准 Base64 编码，遵循{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>：每 3 个字节变成 4 个字符，字符取自{" "}
          <C>A-Z</C>、<C>a-z</C>、<C>0-9</C>、<C>+</C> 和 <C>/</C>，末尾用 <C>=</C>{" "}
          填充。输出来自浏览器的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>
          ，因此字节会原样编码；图片不会被缩放或重新压缩。
        </P>
      </Section>

      <Section title="编码后的图片会变大多少">
        <P>
          Base64 会让数据增大约三分之一，因为 3 个字节变成了 4 个字符。
          <strong>编码后大小</strong> 统计的是整个 data URL 的字符数，包括{" "}
          <C>data:image/png;base64,</C> 前缀。大小按每 KB 1024 字节计算。
        </P>
        <Table
          caption="原始大小和编码后大小"
          head={["文件", "原始大小", "编码后大小", "提示中的增幅"]}
          rows={[
            ["1×1 PNG", "70 字节", "118 字节", "69%"],
            ["小型 SVG 图标", "110 字节", "174 字节", "58%"],
            ["30,000 字节的 PNG", "29.3 KB", "39.08 KB", "33%"],
          ]}
        />
        <P>
          data URL 下方会有一条提示，给出你的文件的增幅，例如{" "}
          <strong>
            注意：数据 URL 比原始文件大 33%。Base64 会让任何文件增大约 33%，因此大图片建议直接引用文件。
          </strong>{" "}
          对于非常小的文件，这个数字会更高，因为 <C>data:image/png;base64,</C>{" "}
          前缀和填充在结果中占了很大比例。
        </P>
      </Section>

      <Section title="什么时候适合内联图片">
        <P>内联可以省掉一次 HTTP 请求，并让文件自成一体。在任何需要 URL 的地方粘贴它即可：</P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>适合的场景：</strong>小图标和占位图、HTML 邮件或单文件报告中的图片、测试数据，以及链上 NFT 元数据，其中的{" "}
            <C>image</C> 字段通常存放的就是 <C>data:image/svg+xml;base64,</C> URL。
          </Item>
          <Item>
            <strong>不适合的场景：</strong>大尺寸照片和在多个页面中使用的图片。内联的图片无法被单独缓存，每次加载包含它的页面或样式表时都要重新下载，还会让 HTML 或 CSS 变大、解析变慢。
          </Item>
          <Item>
            <strong>SVG：</strong>工具会像处理其他文件一样对 SVG 做 Base64 编码。SVG 本身是文本，所以在 CSS 中也可以改用 URL 编码，结果通常更小。
          </Item>
        </List>
      </Section>

      <Section title="默认保护隐私">
        <P>
          文件通过浏览器的 FileReader API 读取，永远不会离开你的设备：工具不发起任何上传或网络请求，也不保存任何内容。因此只要你信任当前使用的设备，用它处理截图和未发布的设计稿也没问题。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            用 <ToolLink id="base64-text" locale="zh-Hans">Base64 文本</ToolLink> 编码或解码 Base64 文本。
          </Item>
          <Item>
            用 <ToolLink id="svg-viewer" locale="zh-Hans">SVG 查看器</ToolLink> 预览和检查 SVG 标记，或用{" "}
            <ToolLink id="favicon-generator" locale="zh-Hans">favicon 生成器</ToolLink> 生成各种尺寸的图标。
          </Item>
          <Item>
            把 data URL 放进 NFT 元数据的 <C>image</C> 字段，用{" "}
            <ToolLink id="token-uri-generator" locale="zh-Hans">Token URI 生成器</ToolLink>{" "}
            把元数据转成 token URI，再用{" "}
            <ToolLink id="nft-metadata-validator" locale="zh-Hans">NFT 元数据验证器</ToolLink>{" "}
            检查，它接受 <C>data:</C> 图片 URL。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把图片转换为 Base64？",
      answer:
        "在“选择图像”下选择文件。工具会在你的浏览器中读取它，显示可直接复制的 Base64 Data URL，同时给出预览以及原始大小和编码后大小。",
    },
    {
      question: "我的图片会被上传到服务器吗？",
      answer:
        "不会。图片通过浏览器的 FileReader API 读取，并在你的设备上完成编码。工具不发起任何网络请求，也不保存文件。",
    },
    {
      question: "为什么 Base64 版本比图片本身大？",
      answer:
        "Base64 把每 3 个字节变成 4 个文本字符，所以数据会增大约三分之一，再加上 data:image/...;base64, 前缀。一个 30,000 字节的文件会变成 40,022 个字符的 data URL。",
    },
    {
      question: "如何在 HTML 或 CSS 中使用 Base64 图片？",
      answer:
        "在任何需要 URL 的地方使用完整的 data URL：作为 img 标签的 src，或放在 CSS background-image 的 url(\"...\") 中。只建议用于小图片，因为内联的图片无法被单独缓存。",
    },
  ],
};
