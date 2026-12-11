import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "图片取色器：从图片中获取 HEX 和 RGB",
  features: [
    "点击图片的任意位置读取颜色",
    "以 HEX、RGB 和 HSL 显示拾取的颜色",
    "提取最多 5 种主色调，相近色调会合并，透明区域会被跳过",
    "每个值一键复制",
    "支持最大 5MB 的图片，在浏览器中读取，从不上传",
  ],
  body: (
    <>
      <Section title="从图片中拾取颜色">
        <List ordered>
          <Item>
            在 <strong>选择图像</strong>{" "}
            下，从你的设备中选择一张截图、logo、照片或设计稿。浏览器能显示的任何图片类型都可以，最大 5MB。
          </Item>
          <Item>
            图片会显示在 <strong>点击图像以拾取颜色</strong>{" "}
            下方，鼠标变为十字光标。点击你想要的位置。
          </Item>
          <Item>
            <strong>拾取的颜色</strong> 会显示一个色块，以及以 <strong>HEX</strong>、
            <strong>RGB</strong> 和 <strong>HSL</strong>{" "}
            表示的颜色，每个都带有复制按钮。在任意位置再次点击即可替换。
          </Item>
        </List>
        <P>
          红 98、绿 126、蓝 234 的像素读取结果为：
        </P>
        <Pre label="拾取的颜色">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          不是图片的文件会显示 <strong>请选择有效的图像文件</strong>，超出大小限制的文件会显示{" "}
          <strong>图像大小必须小于 5MB</strong>。<strong>重置</strong> 会移除图片和所有结果。
        </P>
      </Section>

      <Section title="取色器是如何读取像素的">
        <P>
          图片会以完整分辨率绘制到一个隐藏的 canvas 上，工具通过 canvas 的{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          API 读取一个像素。你的点击位置会从显示尺寸换算到图片的真实尺寸，所以即使大图在屏幕上被缩小显示，得到的仍然是光标下的那个像素。
        </P>
        <P>
          它只读取一个像素，不做平均。对于 logo、UI 截图和图标中的纯色，这样很精确；但在照片和 JPEG 文件中，由于噪点和压缩，相邻像素之间常常相差几个色阶。可以在该区域点击几个点进行比较，或者使用下面的主色调获得更整体的结果。
        </P>
      </Section>

      <Section title="提取主色调">
        <P>
          点击 <strong>提取主色调</strong>，会在 <strong>主色调</strong>{" "}
          下列出整张图片中出现最频繁的最多五种颜色，按频率从高到低排列。每一项都显示一个色块、它的 HEX 和 RGB 值，以及一个复制 HEX 代码的复制按钮。
        </P>
        <P>了解这个列表是如何生成的，有助于你解读它：</P>
        <Table
          caption="主色调是如何计算的"
          head={["步骤", "对结果的影响"]}
          rows={[
            [
              "不超过 250,000 像素的图片会读取每一个像素",
              "更大的图片按均匀网格读取，例如 1000×1000 的图片在两个方向上每隔一个像素读取一次，从而保持速度",
            ],
            [
              "大部分透明的像素会被跳过",
              <span key="t">
                alpha 低于 128（满值 255）的像素不计入，所以 logo 的透明背景不会显示为黑色。没有可见像素的图片会显示{" "}
                <strong>
                  图片没有可见像素：它完全或几乎完全透明。
                </strong>
              </span>,
            ],
            [
              "相近的色调会被合并",
              <span key="e">
                RGB 距离在 24 以内的颜色算作同一种颜色，显示为它们的平均值。因此噪点、抗锯齿和 JPEG 压缩痕迹不会把一种颜色拆成几种几乎相同的颜色
              </span>,
            ],
          ]}
        />
        <P>
          例如，一个 10×10 的 logo 有 50 个透明像素、30 个 <C>#627EEA</C>、10 个抗锯齿色调{" "}
          <C>#637EEA</C>、6 个 <C>#FF5733</C> 和 4 个白色像素，结果会依次列出 <C>#627EEA</C>、
          <C>#FF5733</C> 和 <C>#FFFFFF</C>。两种蓝色被合并为一项，透明区域被排除在外。
        </P>
        <P>
          由于合并后的颜色是平均值，某一项可能与任何单个像素相差一两个色阶。如果需要精确的品牌色，请先用主色调列表找到主要候选颜色，再点击该区域读取精确值。如果浏览器无法读取图片像素，工具会显示{" "}
          <strong>
            浏览器无法读取图片像素。请重试，或换用其他浏览器。
          </strong>
        </P>
      </Section>

      <Section title="HEX、RGB 和 HSL">
        <P>
          这三种输出描述的是同一个 sRGB 颜色。HEX 把红、绿、蓝各写成两位十六进制数，RGB 把它们写成 0 到 255 的数值，HSL 则给出色相角、饱和度和亮度，并取整为整数。三者都可以直接用于 CSS；它们定义在{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>{" "}
          中。拾取像素的 alpha 值不会显示。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          图片通过浏览器的 FileReader 载入，并在页面中的 canvas 上分析。不会上传任何内容，也不会存储任何内容，所以未发布的设计稿和包含隐私数据的截图都会留在你的设备上。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            用 <ToolLink id="color-converter" locale="zh-Hans">颜色转换器</ToolLink>{" "}
            把拾取的 HEX 转换成 HSV，或查看其他格式。
          </Item>
          <Item>
            用 <ToolLink id="color-palette-generator" locale="zh-Hans">调色板生成器</ToolLink>{" "}
            以拾取的颜色为基础生成完整的调色板，或用{" "}
            <ToolLink id="gradient-generator" locale="zh-Hans">渐变生成器</ToolLink> 生成 CSS 背景。
          </Item>
          <Item>
            用 <ToolLink id="image-base64" locale="zh-Hans">图片转 Base64</ToolLink>{" "}
            把图片本身嵌入 HTML 或 CSS。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何获取图片中某个颜色的 HEX 代码？",
      answer:
        "在“选择图像”下选择图片，然后点击你想要的位置。“拾取的颜色”面板会显示它的 HEX、RGB 和 HSL 值，每个都带有复制按钮。",
    },
    {
      question: "我的图片会被上传吗？",
      answer:
        "不会。图片通过浏览器的 FileReader 读取，并在页面中的 canvas 上分析。本工具不会发起网络请求，也不会存储任何内容。",
    },
    {
      question: "为什么点击相邻的点得到的颜色略有不同？",
      answer:
        "取色器只读取一个像素，不做平均。照片和 JPEG 文件存在噪点和压缩痕迹，所以相邻像素可能相差几个色阶。logo 和 UI 截图这类纯色图形会给出一致的值。",
    },
    {
      question: "透明背景会被算作主色调吗？",
      answer:
        "不会。alpha 低于 128（满值 255）的像素会被跳过，所以 logo 周围的透明区域不会被列为黑色或白色。只有可见的颜色才会被计入。",
    },
  ],
};
