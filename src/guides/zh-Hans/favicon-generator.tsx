import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "favicon 生成器：用文字和 emoji 生成 PNG 网站图标",
  features: [
    "用一到两个字母或一个 emoji 生成 favicon",
    "字母、emoji 和颜色预设",
    "可自定义背景颜色、文本颜色、字体、字号和圆角半径",
    "以 64、32 和 16 像素以及浏览器标签页的形式预览",
    "下载 16、32、48、64、128、180、192 和 512 像素的 PNG",
    "提供 128px 图标的 Base64 Data URL 以及可直接粘贴的 link 标签",
    "在你的浏览器中运行",
  ],
  body: (
    <>
      <Section title="用文字或 emoji 制作 favicon">
        <P>
          在<strong>文本或表情符号</strong>中输入一到两个字符，或者从<strong>字母预设</strong>（B、A、X、N、S、D）或 <strong>表情符号预设</strong>中选择一个。<strong>颜色预设</strong>下的色块会同时设置背景颜色和文本颜色；<strong>背景颜色</strong>和<strong>文本颜色</strong>则可以用取色器或 HEX 代码分别设置。然后选择<strong>字体</strong>、<strong>字号</strong>以及控制圆角的<strong>圆角半径</strong>。
        </P>
        <P>
          <strong>预览</strong>会以 64、32 和 16 像素显示图标，旁边还有一个模拟的浏览器标签页，你可以在这里看出两个字母在 16px 下是否依然清晰可读。在<strong>下载</strong>下方，每个尺寸按钮都会保存一个以其尺寸命名的 PNG，例如 <C>favicon-32x32.png</C>。
        </P>
      </Section>

      <Section title="图标是如何绘制的">
        <P>
          工具使用浏览器的 <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext> API 绘制图标：先画一个填充背景颜色的圆角方块，再把文字居中绘制在上面。预览和 <strong>Base64 Data URL</strong> 都来自一个 128 x 128 像素的画布。每个下载按钮都会按自己的尺寸重新绘制图标，而不是缩放预览图，所以 512px 的图标依然清晰锐利。
        </P>
        <Table
          caption="favicon 设置及其缩放方式"
          head={["设置", "范围", "效果"]}
          rows={[
            [
              "字号",
              "24 到 96px",
              "以 128px 画布为基准测量，并随图标缩放：64px 在 32x32 的下载文件中变为 16px",
            ],
            [
              "圆角半径",
              "0 到 100%",
              "按图标宽度一半的比例计算：20% 在 128px 下得到 12.8px 的圆角，在 32px 下为 3.2px",
            ],
          ]}
        />
        <P>
          设为 100% 时，各个圆角会在每条边的中点相接，图标接近圆形但并非正圆，因为圆角是用曲线而不是圆弧绘制的。被切掉的角在 PNG 中是透明的。
        </P>
      </Section>

      <Section title="应该下载哪些尺寸">
        <Table
          caption="常见的 favicon 尺寸及其用途"
          head={["尺寸", "典型用途"]}
          rows={[
            ["16x16, 32x32, 48x48", "浏览器标签页、书签和地址栏，适配普通和高像素密度屏幕"],
            ["180x180", "用于 iOS 主屏幕的 Apple touch icon"],
            ["192x192, 512x512", "Web 应用清单中列出的图标，用于 Android 和已安装的 Web 应用"],
            ["64x64, 128x128", "页面内较大尺寸的使用，或作为其他工具的素材"],
          ]}
        />
        <P>
          浏览器会从页面 head 中的 <C>link</C> 元素里挑选图标。<Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">HTML 标准中的 rel=&quot;icon&quot;</Ext> 允许你列出多个尺寸，<Ext href="https://www.w3.org/TR/appmanifest/#icons-member">Web 应用清单</Ext>也有自己的图标列表。把下载的文件放到网站根目录后，典型的 head 如下所示：
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS 会自行给主屏幕图标加圆角，所以下载 180x180 文件之前请把圆角半径设为 0。工具只生成 PNG；它不生成 <C>.ico</C> 文件、SVG 图标或清单文件。
        </P>
      </Section>

      <Section title="link 标签和 Data URL 字段">
        <P>
          <strong>HTML Link 标签</strong>字段包含一个带有完整 Data URL 的标签，形式为 <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>。把它复制到页面的 head 中，图标无需任何文件即可生效。<strong>Base64 Data URL</strong> 字段则单独包含同一个 Data URL。
        </P>
        <P>
          Data URL 会把 128px 的 PNG 嵌入你的 HTML，所以图标不需要额外的请求。代价是 HTML 文件变长，而且浏览器无法单独缓存它，这对原型和内部工具来说没问题，但对公开网站通常不如使用文件。要把现有图片转换为 Data URL，请使用<ToolLink id="image-base64" locale="zh-Hans">图片转 Base64 工具</ToolLink>。
        </P>
      </Section>

      <Section title="常见误区">
        <List>
          <Item>
            <strong>emoji 在其他系统上看起来不一样。</strong>emoji 使用你操作系统的 emoji 字体绘制，所以下载的 PNG 显示的是你看到的那个 Apple、Windows 或 Google 版本的 emoji 设计。之后每个访问你网站的人看到的都是同一张图片。
          </Item>
          <Item>
            <strong>字体必须已安装。</strong>画布只能使用你设备上已有的字体。如果列表中的某个字体缺失，浏览器会在没有任何提示的情况下回退到其他字体，所以下载之前请先检查预览。
          </Item>
          <Item>
            <strong>最多两个字符。</strong>字段会保留你所看到的两个字符。由多个码点组成的 emoji，例如国旗、肤色变体或家庭 emoji，只算作一个字符，所以你可以组合两个这样的 emoji，或者一个字母加一个 emoji。输入或粘贴更多内容时，只会保留前两个字符。
          </Item>
          <Item>
            <strong>16px 下对比度不足。</strong>细体字和相近的颜色在标签页中会糊成一片。粗体字母和对比强烈的颜色在小尺寸下效果最好。
          </Item>
        </List>
      </Section>

      <Section title="相关工具">
        <P>
          可以用<ToolLink id="color-palette-generator" locale="zh-Hans">调色板生成器</ToolLink>挑选品牌颜色，或者用<ToolLink id="color-converter" locale="zh-Hans">颜色转换器</ToolLink>转换颜色代码。如果你的 logo 是 SVG，请先用 <ToolLink id="svg-viewer" locale="zh-Hans">SVG 查看器</ToolLink>检查它。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          图标在你浏览器中的画布上绘制，下载文件也是基于该画布在本地生成的。工具不发出任何网络请求，也不上传任何内容。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何用字母或 emoji 制作 favicon？",
      answer:
        "在「文本或表情符号」中输入最多两个字符，或者选择一个字母或 emoji 预设，然后选择颜色、字体、字号和圆角半径。国旗、肤色变体以及其他由多个部分组成的 emoji 都只算作一个字符。把需要的尺寸下载为 PNG 文件即可。",
    },
    {
      question: "我需要哪些 favicon 尺寸？",
      answer:
        "通常浏览器标签页需要 16x16 和 32x32，Apple touch icon 需要 180x180，Web 应用清单需要 192x192 和 512x512。工具可以把这些尺寸全部下载为 PNG 文件。",
    },
    {
      question: "可以直接复制 HTML link 标签吗？",
      answer:
        "可以。「HTML Link 标签」字段包含 128px 图标的完整 Data URL，所以你可以把这个标签原样粘贴到页面的 head 中。对于公开网站，链接下载好的 PNG 文件通常更好，因为浏览器可以缓存它们。",
    },
    {
      question: "favicon 生成器会生成 .ico 文件吗？",
      answer:
        "不会。它只生成 PNG 文件。当前所有浏览器都支持通过 link rel=\"icon\" 标签使用 PNG 格式的 favicon。",
    },
    {
      question: "我的 favicon 会被上传到任何地方吗？",
      answer:
        "不会。图标在你浏览器中的画布上绘制，PNG 文件在你的设备上生成。",
    },
  ],
};
