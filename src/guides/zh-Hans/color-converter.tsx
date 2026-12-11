import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "颜色转换器：HEX、RGB、HSL 和 HSV",
  features: [
    "把 HEX、RGB、HSL 或 CSS 颜色名称转换为全部四种格式",
    "支持 3、4、6 和 8 位 HEX，以及带透明度的 rgba() 和 hsla()",
    "支持逗号分隔和空格分隔的 CSS 语法以及小数值",
    "为设计工具输出 HSV",
    "实时颜色预览色块",
    "每种格式一键复制",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="在不同格式之间转换颜色">
        <P>
          在 <strong>颜色输入</strong> 中输入或粘贴一个颜色，然后点击 <strong>转换</strong>。工具会显示一个{" "}
          <strong>颜色预览</strong> 色块，并把同一颜色表示为 <strong>HEX</strong>、
          <strong>RGB</strong>、<strong>HSL</strong> 和 <strong>HSV</strong>，每种都有自己的复制按钮。
          <strong>重置</strong> 会清空输入框和结果。
        </P>
        <P>输入可以是以下任意一种 CSS 颜色形式：</P>
        <List>
          <Item>
            <strong>HEX</strong>：3、4、6 或 8 位，带不带 <C>#</C> 均可，大小写均可。简写形式会重复每一位，所以{" "}
            <C>#F53</C> 就是 <C>#FF5533</C>；第四位或最后两位是 alpha 通道。
          </Item>
          <Item>
            <strong>RGB</strong>：写作 <C>rgb()</C> 或 <C>rgba()</C>，通道取值 0 到 255 或使用百分比。逗号语法{" "}
            <C>rgb(255, 87, 51)</C> 和现代空格语法 <C>rgb(255 87 51 / 50%)</C>{" "}
            都可以使用，大小写不敏感，也允许 <C>rgb(127.5, 0, 0)</C> 这样的小数。
          </Item>
          <Item>
            <strong>HSL</strong>：写作 <C>hsl()</C> 或 <C>hsla()</C>，色相以度为单位（或带{" "}
            <C>deg</C>、<C>rad</C>、<C>grad</C>、<C>turn</C> 单位），饱和度和亮度取值 0 到 100。百分号可省略，也允许小数。
          </Item>
          <Item>
            <strong>颜色名称</strong>：CSS 的 148 个命名颜色，例如 <C>red</C>、
            <C>tomato</C> 或 <C>RebeccaPurple</C>，另外还有 <C>transparent</C>。
          </Item>
        </List>
        <Pre label="输入 #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>rgb()</C> 和 <C>hsl()</C> 函数在文本中的任何位置都能被找到，所以你可以粘贴整条 CSS 声明：
          <C>color: rgb(1, 2, 3);</C> 会转换为 <C>#010203</C>。HEX 输出总是大写并带前导{" "}
          <C>#</C>，<C>red</C> 会得到 <C>#FF0000</C>。
        </P>
      </Section>

      <Section title="HEX、RGB、HSL 和 HSV 详解">
        <P>
          四种格式描述的都是同样的 sRGB 颜色，也就是 Web 默认使用的色彩空间。它们的区别在于如何把一个颜色拆成数字：
        </P>
        <Table
          caption="颜色格式及其数字的含义"
          head={["格式", "示例", "数字", "典型用途"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "红、绿、蓝，各用两位十六进制数表示（00 到 FF）", "CSS、设计交付、品牌规范"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "红、绿、蓝，取值 0 到 255", "CSS、canvas、图像库"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "色相角、饱和度、亮度", "CSS 主题、更亮或更暗的变体"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "色相角、饱和度、明度（亮度）", "设计和绘图应用中的取色器"],
          ]}
        />
        <P>
          HEX 和 RGB 是同一组数字的不同进制表示：十六进制的 <C>62</C> 是 98，<C>7E</C> 是 126，
          <C>EA</C> 是 234。HSL 和 HSV 共用色相，即色轮上的一个角度，0 是红色，120 是绿色，240 是蓝色，但它们对另外两个轴的度量方式不同。在 HSL 中，亮度 50% 是纯色，100% 是白色。在 HSV 中，明度 100% 是该色相最亮的版本，而白色需要饱和度为 0%。这就是为什么{" "}
          <C>#627EEA</C> 在 HSL 中的饱和度是 76%，在 HSV 中却是 58%。
        </P>
        <P>
          CSS 直接支持 HEX、<C>rgb()</C> 和 <C>hsl()</C>；HSV 不是 CSS 函数，所以只在要求使用它的工具中使用。这些格式定义在{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext> 中。
        </P>
      </Section>

      <Section title="取整与往返转换">
        <P>
          RGB、HSL 和 HSV 以整数显示，这也是它们在 CSS 中通常的写法，所以 <C>rgb(127.5, 0, 0)</C>{" "}
          会得到 <C>rgb(128, 0, 0)</C> 和 <C>#800000</C>。取整的误差很小，但并非无损。<C>#FF5733</C>{" "}
          会变成 <C>hsl(11, 100%, 60%)</C>，而把 <C>hsl(11, 100%, 60%)</C> 转换回来会得到{" "}
          <C>#FF5833</C>，绿色通道差了一级。当你需要精确的品牌色时，请以 HEX 或 RGB 值为准，把 HSL 当作派生值。
        </P>
        <P>
          当你输入 HSL 时，HSL 字段会保留你的数字（包括小数），HEX、RGB 和 HSV 则由它们计算得出：
          <C>hsl(9.5, 100%, 60%)</C> 会得到 <C>#FF5333</C>。色相是一个角度，所以会在色轮上循环：
          <C>hsl(360, 100%, 50%)</C> 显示为 <C>hsl(0, 100%, 50%)</C> 并得到 <C>#FF0000</C>，
          <C>hsl(0.5turn 100% 50%)</C> 则是 <C>hsl(180, 100%, 50%)</C>。灰色没有色相，所以{" "}
          <C>#808080</C> 报告的色相为 0，饱和度为 0%。
        </P>
      </Section>

      <Section title="透明度">
        <P>
          当一个颜色的 alpha 通道小于 1 时，每种 CSS 输出都会保留它：HEX 多出两位，RGB 变成{" "}
          <C>rgba()</C>，HSL 变成 <C>hsla()</C>。HSV 没有 alpha，所以显示的是不透明的颜色。预览会带透明度绘制。
        </P>
        <Pre label="输入 rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> 和 <C>rgba(255, 87, 51, 0.5)</C> 的效果相同。alpha 写作 0 到 1 之间的数字或百分比，
          <C>transparent</C> 会变成 <C>rgba(0, 0, 0, 0)</C>。
        </P>
      </Section>

      <Section title="转换器会拒绝的输入">
        <P>
          无法识别的输入会显示{" "}
          <strong>
            颜色无效。请使用 HEX（#RGB、#RRGGBB，可带透明度）、rgb()、rgba()、hsl()、hsla() 或 CSS 颜色名称。
          </strong>{" "}
          输入框为空时显示 <strong>请输入颜色值</strong>。超出范围的值会被报错而不是被截断到范围内，这样打错字时颜色不会被悄悄改变：
        </P>
        <Table
          caption="被拒绝的颜色输入"
          head={["输入", "失败原因"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "通道值超过 255"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "alpha 大于 1"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "饱和度超过 100%"],
            [<C key="i">#12345</C>, "五位十六进制数"],
            [<C key="i">rgb(1, 2)</C>, "缺少通道"],
          ]}
        />
        <P>
          HSV 可以从结果中读取，但不能作为输入，因为它不是 CSS 颜色函数。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          转换只是在你的浏览器中用 JavaScript 进行的普通算术运算。本工具不会携带你的输入发起任何网络请求，也不会存储它。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            用 <ToolLink id="image-color-picker" locale="zh-Hans">图片取色器</ToolLink>{" "}
            直接从截图或 logo 中取色。
          </Item>
          <Item>
            用 <ToolLink id="color-palette-generator" locale="zh-Hans">调色板生成器</ToolLink>{" "}
            生成一组搭配的颜色，或在 <ToolLink id="gradient-generator" locale="zh-Hans">渐变生成器</ToolLink>{" "}
            中混合其中两种颜色。
          </Item>
          <Item>
            用 <ToolLink id="number-base" locale="zh-Hans">数字进制转换器</ToolLink>{" "}
            在十六进制和十进制之间转换 <C>EA</C> 这样的单个通道值。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 HEX 转换为 RGB？",
      answer:
        "粘贴 HEX 代码（带不带 # 均可），然后点击“转换”。每两位十六进制数是一个 0 到 255 的通道，所以 #FF5733 会变成 rgb(255, 87, 51)。简写形式 #F53 会被读作 #FF5533。",
    },
    {
      question: "HSL 和 HSV 有什么区别？",
      answer:
        "两者使用相同的色相角。HSL 度量亮度，50% 是纯色，100% 是白色。HSV 度量明度，100% 是该色相最亮的形式。因此同一个颜色的饱和度数值不同：#627EEA 是 hsl(228, 76%, 65%)，也是 hsv(228, 58%, 92%)。",
    },
    {
      question: "为什么把 HSL 转换回 HEX 会得到略有不同的颜色？",
      answer:
        "HSL 被取整为整数，所以会损失一点精度。#FF5733 转换为 hsl(11, 100%, 60%)，而这个 HSL 值转换回来是 #FF5833。请以 HEX 或 RGB 作为精确值。",
    },
    {
      question: "颜色转换器支持 alpha、3 位 HEX 和颜色名称吗？",
      answer:
        "支持。它可以读取 3、4、6 和 8 位 HEX，逗号或空格语法（可带小数）的 rgb()、rgba()、hsl() 和 hsla()，以及 148 个 CSS 颜色名称。带 alpha 的颜色会显示为 8 位 HEX、rgba() 和 hsla()，所以 #FF573380 会变成 rgba(255, 87, 51, 0.5)。",
    },
  ],
};
