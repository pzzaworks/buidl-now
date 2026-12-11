import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every color value below is asserted in
// src/tools/__tests__/color-palette-generator-guide.test.tsx, with Math.random
// fixed so the base color is #3B82F6.

export const guide: ToolGuide = {
  heading: "调色板生成器：随机、互补色、邻近色和单色配色",
  features: [
    "生成 2 到 10 种颜色的随机配色",
    "从随机基础色生成互补色、邻近色和单色配色",
    "每种颜色都以 HEX、RGB 和 HSL 显示",
    "可复制单个 HEX 代码，也可一次复制全部（每行一个）",
    "在你的浏览器中运行",
  ],
  body: (
    <>
      <Section title="生成调色板">
        <P>
          选择一种<strong>配色类型</strong>，然后点击<strong>生成配色</strong>。每种颜色都会显示为一个色块，并附上它的 HEX 代码（大写）、一个 <C>rgb()</C> 值和一个 <C>hsl()</C> 值。HEX 代码旁边的圆形按钮会复制这一种颜色，<strong>复制所有 hex 代码</strong>则会复制配色中的全部 HEX 代码，每行一个，可以直接放进设计 token 文件或 CSS 自定义属性列表。两者都会确认复制成功：圆形按钮会显示一个对勾，「复制所有 hex 代码」会显示<strong>已复制！</strong>，持续两秒。
        </P>
        <P>
          每次点击都从一个新的随机颜色开始，所以无法锁定你喜欢的某个颜色、只重新生成其余颜色。再次生成之前，请先复制你想保留的代码。
        </P>
        <Table
          caption="配色类型及各自生成的颜色数量"
          head={["配色类型", "颜色数", "生成方式"]}
          rows={[
            ["随机", "2 到 10", "每种颜色都是独立的随机 RGB 值"],
            ["互补色", "2", "一个随机基础色，加上与它相对的色相（相差 180 度）"],
            ["邻近色", "3", "一个随机基础色，加上两侧各相差 30 度的色相"],
            ["单色", "5", "基础色，加上同一色相的另外四个亮度级别"],
          ]}
        />
        <P>
          <strong>颜色数量（2-10）</strong>只在「随机」模式下出现，接受 2 到 10 之间的整数。其他任何值，例如 0、1、25、2.5 或空字段，都会在字段下方显示<strong>请输入 2 到 10 之间的整数。</strong>，并在修正之前禁用「生成配色」，所以你得到的颜色数量绝不会与你要求的不同。
        </P>
      </Section>

      <Section title="各种配色类型的原理">
        <P>
          这些配色方案都是在 HSL 色轮上做旋转，其中色相是 0 到 360 度之间的角度，饱和度和亮度是百分比。HSL 定义在 <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext> 中。对于同一个基础色 <C>#3B82F6</C>（<C>hsl(217, 91%, 60%)</C>），工具会生成：
        </P>
        <Pre label="互补色">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="邻近色">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="单色">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          互补色保持饱和度和亮度不变，把色相旋转 180 度，从 217 变为 37，所以浅蓝色会得到一个同样浅的橙色。邻近色保持饱和度和亮度不变，把色相分别移动 +30 度和 -30 度。
        </P>
        <P>
          单色保持色相和饱和度不变，从固定的亮度级别 20%、35%、50%、65% 和 80% 开始。基础色总会替换与其自身亮度最接近的那一级，因此它一定出现在自己的配色中，并且各个色阶保持从暗到亮的顺序。这里亮度为 60% 的基础色替换了 65% 那一级。
        </P>
        <P>
          生成的颜色基于基础色取整后的 HSL 值。因此转换回 RGB 时，结果可能与数学上精确的旋转相差一个单位，这在视觉上没有影响，但可以解释与其他工具之间的细微差异。要以其他格式查看任意 HEX 代码，请使用<ToolLink id="color-converter" locale="zh-Hans">颜色转换器</ToolLink>。
        </P>
      </Section>

      <Section title="常见误区">
        <List>
          <Item>
            <strong>随机就是随机。</strong>随机模式用 <C>Math.random()</C> 生成每个通道，不遵循任何和谐规则，所以它适合快速找灵感，而不是现成的配色方案。当颜色之间需要彼此协调时，请使用其他模式。
          </Item>
          <Item>
            <strong>不检查对比度。</strong>邻近色配色中相邻的颜色可能过于接近，不适合做背景上的文字。使用之前，请对照 <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">WCAG 最低对比度要求</Ext>（普通文字为 4.5:1）检查文字与背景的组合。
          </Item>
          <Item>
            <strong>非常暗或偏灰的基础色。</strong>当基础色的饱和度较低时，所有邻近色和单色配色也都会接近灰色，因为饱和度是原样照搬的。
          </Item>
          <Item>
            <strong>颜色数量只对「随机」有效。</strong>无论切换前字段里填的是多少，其他模式始终返回 2、3 或 5 种颜色。
          </Item>
        </List>
      </Section>

      <Section title="使用这些颜色">
        <P>
          「复制所有 hex 代码」给出的是像 <C>#3B82F6</C> 这样的纯文本行，可以直接放进 CSS 自定义属性列表或主题文件。接下来，你可以用 <ToolLink id="gradient-generator" locale="zh-Hans">CSS 渐变生成器</ToolLink>制作背景，用 <ToolLink id="box-shadow-generator" locale="zh-Hans">box-shadow 生成器</ToolLink>制作彩色焦点环，或者用<ToolLink id="favicon-generator" locale="zh-Hans">网站图标生成器</ToolLink>制作采用配色颜色的网站图标。如果想从截图或 logo 中已有的颜色开始，可以用<ToolLink id="image-color-picker" locale="zh-Hans">图片取色器</ToolLink>取样。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          配色由你浏览器中的 JavaScript 生成。工具不发出任何网络请求，不存储任何内容，也没有分享链接，所以你生成的颜色的任何信息都不会离开你的设备。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何生成调色板？",
      answer:
        "在「配色类型」下选择「随机」「互补色」「邻近色」或「单色」，然后点击「生成配色」。每种颜色都会以 HEX、RGB 和 HSL 显示，「复制所有 hex 代码」会复制整个配色，每行一个代码。",
    },
    {
      question: "一个调色板可以有多少种颜色？",
      answer:
        "随机配色有 2 到 10 种颜色，在「颜色数量」中设置。互补色始终为 2 种颜色，邻近色为 3 种，单色为 5 种。",
    },
    {
      question: "邻近色和单色有什么区别？",
      answer:
        "邻近色的色相彼此相邻，这里是基础色两侧各 30 度，饱和度和亮度相同。单色共享同一色相和饱和度，只在亮度上不同：基础色加上 20%、35%、50%、65% 和 80% 这几个级别中的四个，基础色替换与其自身亮度最接近的那一级。",
    },
    {
      question: "互补色是怎么计算的？",
      answer:
        "在 HSL 色轮上把色相旋转 180 度，饱和度和亮度保持不变，所以 #3B82F6，即 hsl(217, 91%, 60%)，会得到 #F6AF3C，即 hsl(37, 91%, 60%)。每个色块都会显示自己的 HEX、RGB 和 HSL 值。",
    },
    {
      question: "调色板生成器会检查颜色对比度吗？",
      answer:
        "不会。它不测量颜色之间的对比度，所以使用之前，请对照 WCAG 对普通文字 4.5:1 的最低要求检查文字与背景的组合。",
    },
  ],
};
