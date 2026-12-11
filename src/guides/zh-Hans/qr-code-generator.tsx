import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "二维码生成器：将文本和 URL 生成为 PNG",
  features: [
    "可用任意文本、URL 或结构化内容生成二维码",
    "图片尺寸 128 到 1024 像素，默认 256",
    "下载为与所选尺寸完全一致的 PNG 文件",
    "标准的 4 模块静区（ISO/IEC 18004）",
    "自动选择最小的二维码版本，纠错级别为 M",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="创建二维码">
        <P>
          在 <strong>文本或 URL</strong> 中输入或粘贴内容，以像素为单位设置{" "}
          <strong>二维码尺寸（128-1024）</strong>，然后点击{" "}
          <strong>生成二维码</strong>。二维码会以白底黑码的图片显示在下方，点击{" "}
          <strong>下载二维码</strong> 可将其保存为 <C>qrcode.png</C>。
        </P>
        <P>
          尺寸默认为 256，可接受 128 到 1024 之间的整数。其他任何值，包括 0 或空输入框，都会在输入框下方显示{" "}
          <strong>尺寸必须是 128 到 1024 之间的整数像素值。</strong>，并且不会生成任何内容。输入为空或只有空格时会显示{" "}
          <strong>请输入文本或 URL</strong>。输入内容大到任何二维码都放不下时会显示{" "}
          <strong>生成二维码失败</strong>。除了这项检查之外，文本会完全按输入的原样编码，所以末尾的空格或换行也会成为数据的一部分。
        </P>
      </Section>

      <Section title="二维码里存了什么">
        <P>
          本工具使用{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext> 库，它遵循二维码标准 ISO/IEC 18004。它会从 40 个二维码版本中选出能容纳你的数据的最小版本，从 21 × 21 模块（版本 1）到 177 × 177（版本 40），并把文本拆分为数字、字母数字和字节分段，以尽量缩小二维码。纠错级别固定为 M，大约可以恢复 15% 损坏或被遮挡的模块。
        </P>
        <Table
          caption="示例输入及其所需的二维码版本"
          head={["输入", "版本", "模块数"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          字符越少，模块就越少、越大，远距离扫描或小尺寸打印时也就越容易识别，所以请尽可能缩短长 URL。
        </P>
      </Section>

      <Section title="一个二维码能放多少内容">
        <Table
          caption="纠错级别 M 下的最大数据量（版本 40）"
          head={["内容", "最大值"]}
          rows={[
            ["纯数字", "5,596 个数字"],
            ["大写 A-Z、数字、空格和 $%*+-./:", "3,391 个字符"],
            ["其他任何文本（UTF-8 字节）", "2,331 个字节"],
          ]}
        />
        <P>
          字母数字字符集之外的任何字符，包括小写字母，都使用字节模式，而非 ASCII 字符在 UTF-8 中每个都占不止一个字节：<C>é</C>{" "}
          占 2 个字节，所以最多只能放 1,165 个。接近这些上限的二维码非常密集，很难用手机扫描；需要别人扫描的二维码，内容请控制在几百个字符以内。
        </P>
      </Section>

      <Section title="Wi-Fi、联系人等内容的格式">
        <P>
          二维码只存储文本。当文本符合某种已知格式时，手机才会对其执行相应操作，而本工具会原样编码你输入的任何内容，所以格式需要你自己来写。{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing barcode contents
          </Ext>{" "}
          页面记录了大多数扫码应用能识别的格式：
        </P>
        <Pre label="常见内容格式">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          在 <C>WIFI:</C> 内容中，值里的 <C>\</C>、<C>;</C>、<C>,</C>、<C>:</C> 和{" "}
          <C>&quot;</C> 字符必须用反斜杠转义，否则包含这些字符的网络名称或密码会被截断。URL 中的查询参数应使用{" "}
          <ToolLink id="url-encoder" locale="zh-Hans">URL 编码器/解码器</ToolLink> 进行百分号编码，国际化域名可以用{" "}
          <ToolLink id="punycode" locale="zh-Hans">Punycode 编码器/解码器</ToolLink> 写成 ASCII 形式。
        </P>
      </Section>

      <Section title="尺寸、边距与打印">
        <List>
          <Item>
            <strong>像素尺寸。</strong>下载的 PNG 与你设置的尺寸完全一致。每个模块占用相同的整数个像素，所以不会有模块模糊或比相邻模块更宽，剩余的像素会加宽白色边框。例如，256 像素的{" "}
            <C>https://example.com</C> 模块为 7 像素，上边和左边的边框为 40 像素，下边和右边为 41 像素。1024 像素下的 5,596 个数字，模块为 5 像素。
          </Item>
          <Item>
            <strong>数据对该尺寸来说过于密集。</strong>二维码要求每个模块至少一个像素，再加上边框。如果放不下，本工具不会生成更大的文件，而是显示类似{" "}
            <strong>
              此文本需要至少 185 像素的尺寸，才能让每个模块占满一个像素。请增大尺寸或缩短文本。
            </strong>{" "}
            的消息（128 像素下的 5,596 个数字）。
          </Item>
          <Item>
            <strong>静区。</strong>按照 ISO/IEC 18004 的要求，本工具会在每一边添加至少 4 个模块宽的白色边框。把二维码放到深色或杂乱的背景上时，请保持这圈边框为白色。
          </Item>
          <Item>
            <strong>对比度。</strong>请保持浅底深码。反色或低对比度的配色在某些扫码器上会识别失败。
          </Item>
          <Item>
            <strong>静态内容。</strong>数据就存在图片本身里。没有跳转、扫描计数或过期时间，打印出来的二维码之后也无法修改，所以打印前请先用手机测试一下。
          </Item>
        </List>
      </Section>

      <Section title="默认保护隐私">
        <P>
          二维码在你的浏览器中绘制，PNG 也在浏览器中以 data URL 的形式生成。你的文本不会被发送到服务器，也不会被存储，所以你可以编码 Wi-Fi 密码，而不必让它经过第三方服务。要把图片嵌入 HTML 或 CSS，{" "}
          <ToolLink id="image-base64" locale="zh-Hans">图片转 Base64</ToolLink> 可以把下载的 PNG 转换为 data URI。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何为 URL 生成二维码？",
      answer:
        "把完整的 URL（包括 https://）粘贴到“文本或 URL”中，选择尺寸并点击“生成二维码”。然后点击“下载二维码”将其保存为 PNG。",
    },
    {
      question: "如何生成 Wi-Fi 二维码？",
      answer:
        "输入类似 WIFI:T:WPA;S:YourNetwork;P:YourPassword;; 的内容并生成二维码。网络名称或密码中的反斜杠、分号、逗号、冒号或双引号都要用反斜杠转义。",
    },
    {
      question: "二维码会过期吗？",
      answer:
        "不会。内容存储在图片本身中，没有任何跳转或跟踪服务，所以只要内容有效，二维码就一直可用。打印之后也无法再编辑。",
    },
    {
      question: "一个二维码能容纳多少文本？",
      answer:
        "在本工具使用的纠错级别（M）下，最多可容纳 5,596 个数字、3,391 个大写字母数字字符，或 2,331 个字节的其他文本。更长的输入会显示“生成二维码失败”。",
    },
    {
      question: "我的数据会被发送到别处吗？",
      answer:
        "不会。二维码在你的浏览器中生成，文本不会被上传或存储。",
    },
  ],
};
