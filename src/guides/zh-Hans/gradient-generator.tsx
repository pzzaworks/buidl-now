import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS 渐变生成器：线性渐变与径向渐变",
  features: [
    "角度可在 0 到 360 度之间调节的线性渐变",
    "居中的圆形径向渐变",
    "2 到 5 个色标，每个都有取色器、文本框和位置滑块",
    "随机生成角度随机的双色渐变",
    "实时预览",
    "可复制为 background 声明、纯值或 background-image 声明",
  ],
  body: (
    <>
      <Section title="生成 CSS 渐变">
        <P>
          在 <strong>渐变类型</strong> 下选择 <strong>线性</strong> 或 <strong>径向</strong>
          。对于线性渐变，拖动 <strong>角度</strong> 滑块来设置方向。在 <strong>色标</strong>{" "}
          下，每个色标都有一个取色器、一个用于输入颜色的文本框，以及一个把位置设在 0% 到 100% 之间的滑块。
          <strong>渐变预览</strong> 会随你的任何改动实时更新。
        </P>
        <P>
          <strong>添加色标</strong> 会在 50% 处添加一个随机颜色，最多五个色标；色标多于两个时，每个色标上都会出现{" "}
          <strong>移除</strong>。<strong>生成随机渐变</strong> 会把所有色标替换为位于 0% 和 100%
          的两个随机颜色，并随机选择一个角度；它不会改变渐变类型。
        </P>
        <P>工具的初始渐变如下，以三种可直接复制的形式显示：</P>
        <Pre label="CSS 代码 / CSS 属性值 / 背景图像">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="该复制哪种输出">
        <Table
          caption="三个输出字段"
          head={["字段", "适用场景"]}
          rows={[
            [
              "CSS 代码",
              <>
                你想要一段完整的规则内容。<C>background</C> 是简写属性，所以它还会重置之前在该元素上设置的{" "}
                <C>background-color</C>、<C>background-size</C> 以及其他 background 属性。
              </>,
            ],
            [
              "CSS 属性值",
              "你只需要纯值：用于自定义属性、JavaScript 中的样式对象，或者 mask、border-image。",
            ],
            [
              "背景图像",
              <>
                你想在同一个元素上保留后备的 <C>background-color</C> 或其他背景设置。
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="角度、色标与径向形状">
        <P>
          渐变定义在{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>{" "}
          中。对于 <C>linear-gradient</C>，<C>0deg</C> 指向上方，角度按顺时针方向旋转，所以 <C>90deg</C>{" "}
          从左到右，<C>180deg</C> 从上到下，<C>270deg</C> 从右到左。<C>360deg</C> 与 <C>0deg</C> 方向相同。
        </P>
        <P>
          无论色标在列表中的顺序如何，它们都会按位置顺序写出。添加一个色标，再把第一个色标移到 80%，会得到：
        </P>
        <Pre label="按位置排序的色标">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          在两个色标之间，浏览器会混合颜色。当两个色标位置相同时，颜色会在那里直接切换而不混合，条纹和硬边缘就是这样做出来的。
        </P>
        <P>
          径向类型总是写出 <C>radial-gradient(circle, ...)</C>：一个以元素为中心、一直延伸到最远角的圆，这是 CSS
          的默认大小。使用默认色标时为 <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>
          。如果需要椭圆、偏离中心的原点或不同的大小，请编辑复制出的值，例如{" "}
          <C>radial-gradient(ellipse at top left, ...)</C>。
        </P>
      </Section>

      <Section title="输入颜色">
        <P>
          每个色标的文本框接受 CSS HEX 的四种形式：<C>#rgb</C>、<C>#rgba</C>、<C>#rrggbb</C> 和{" "}
          <C>#rrggbbaa</C>。代码会按输入原样写入 CSS，所以 <C>#f00</C> 得到{" "}
          <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>，缺少的 <C>#</C>{" "}
          会自动补上。带 alpha 的形式可以生成透明色标：<C>#667eea00</C>{" "}
          就是完全透明的第一个默认颜色，很适合让图片渐隐到页面中。
        </P>
        <P>
          其他任何值，例如 <C>#66eea</C> 这样的五位代码、<C>tomato</C> 这样的颜色名称或 <C>rgb()</C>{" "}
          值，都会在该色标下方显示错误，并让三个输出字段保持为空，直到修正为止。只要有一个无效颜色，浏览器就会丢弃整条声明，所以工具绝不会提供这样的
          CSS 供复制。其他格式可以用 <ToolLink id="color-converter" locale="zh-Hans">颜色转换器</ToolLink>{" "}
          转换为 HEX。取色器只显示代码中的 RGB 部分，会忽略其 alpha。
        </P>
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>把渐变用在 <C>background-color</C> 上。</strong>渐变是一种图像，所以它只能用在{" "}
            <C>background</C> 或 <C>background-image</C>（以及其他图像属性）中，绝不能用在{" "}
            <C>background-color</C> 中。
          </Item>
          <Item>
            <strong>渐变上的文字。</strong>对比度会沿着渐变变化。请确认文字在两端颜色上都清晰可读，而不仅仅是中间部分。
          </Item>
          <Item>
            <strong>期望更多控制。</strong>这里没有重复渐变或锥形渐变选项，径向渐变也没有角度设置。这些都是有效的 CSS，但你需要手动编辑复制出的值。
          </Item>
        </List>
      </Section>

      <Section title="相关工具">
        <P>
          需要搭配和谐的颜色？先用{" "}
          <ToolLink id="color-palette-generator" locale="zh-Hans">调色板生成器</ToolLink>，或者用{" "}
          <ToolLink id="color-converter" locale="zh-Hans">颜色转换器</ToolLink> 在 HEX、RGB 和 HSL
          之间转换颜色。要完善一张卡片或一个按钮，可以用{" "}
          <ToolLink id="box-shadow-generator" locale="zh-Hans">Box Shadow 生成器</ToolLink>{" "}
          增加层次感，再用 <ToolLink id="border-radius-generator" locale="zh-Hans">Border Radius 生成器</ToolLink>{" "}
          为它设置圆角。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          渐变以字符串的形式组装，并由你的浏览器预览。工具不会发起网络请求，也不会存储任何内容；重新加载页面会恢复默认渐变。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何创建 CSS 渐变？",
      answer:
        "选择“线性”或“径向”，为线性渐变设置角度，然后选择各个色标的颜色和位置。从“CSS 代码”、“CSS 属性值”或“背景图像”中复制结果。",
    },
    {
      question: "这里的渐变最多可以有几个色标？",
      answer:
        "2 到 5 个。“添加色标”会在 50% 处添加一个随机颜色；色标多于两个时，每个色标都可以移除。",
    },
    {
      question: "CSS 渐变的角度指向哪个方向？",
      answer:
        "0deg 指向上方，角度按顺时针方向旋转，所以 90deg 从左到右，180deg 从上到下。",
    },
    {
      question: "渐变应该用 background 还是 background-image？",
      answer:
        "两者都可以。background 是简写属性，还会重置其他 background 属性，例如 background-color。如果想在元素上保留后备颜色或其他背景设置，请使用 background-image。",
    },
    {
      question: "色标中可以输入哪些颜色格式？",
      answer:
        "CSS 四种形式中任意一种的 HEX 代码：#rgb、#rgba、#rrggbb 或 #rrggbbaa。其他值，例如颜色名称或五位的 HEX 代码，会显示错误，输出字段在颜色修正前保持为空，所以你永远不会复制到浏览器会丢弃的渐变。",
    },
  ],
};
