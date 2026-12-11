import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "支持多层阴影的 CSS box-shadow 生成器",
  features: [
    "最多叠加 5 层阴影",
    "每层阴影可单独设置水平和垂直偏移、模糊、扩散、颜色和不透明度",
    "内阴影",
    "六个预设：轻微、中等、较大、XL、内阴影和描边",
    "在你选择的背景色上实时预览",
    "复制为 CSS 或 Tailwind 任意值",
  ],
  body: (
    <>
      <Section title="设计盒子阴影">
        <P>
          从某个预设或默认的两层阴影开始，然后在 <strong>阴影</strong> 下调整每一层。每层阴影都有{" "}
          <strong>水平</strong> 和 <strong>垂直</strong> 偏移滑块（-50 到 50px）、<strong>模糊</strong>（0 到 100px）和{" "}
          <strong>扩散</strong>（-50 到 50px）滑块，一个带文本框的 <strong>颜色</strong> 选择器、一个{" "}
          <strong>不透明度</strong> 滑块，以及一个 <strong>内阴影</strong> 复选框。
          <strong>添加阴影</strong> 会再加一层，最多五层；只要剩下不止一层，<strong>移除</strong>{" "}
          就可以删掉其中一层。
        </P>
        <P>
          <strong>预览</strong> 在 <strong>预览背景</strong>{" "}
          设置的颜色上显示一个白色圆角方块，方便你检查阴影在页面底色上的效果。下方的{" "}
          <strong>CSS 代码</strong> 是对应的声明，<strong>Tailwind 任意值</strong>{" "}
          则是写成 Tailwind 类名的同一个阴影：
        </P>
        <Pre label="默认阴影">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="预设">
        <P>
          点击预设会替换当前所有阴影。表示层级高度的预设叠加了两层柔和的黑色阴影，一层模糊范围更大，一层更紧凑，看起来比单层阴影更自然。
        </P>
        <Table
          caption="box-shadow 预设及其 CSS"
          head={["预设", "box-shadow 值"]}
          rows={[
            ["轻微", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["中等", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["较大", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["内阴影", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["描边", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          描边预设没有偏移也没有模糊，只有扩散，因此会画出一个贴合元素圆角的实心圆环，常被用作焦点指示。与{" "}
          <C>border</C> 不同，阴影不占布局空间，所以加上它永远不会挤动相邻元素。
        </P>
      </Section>

      <Section title="box-shadow 值的工作原理">
        <P>
          语法定义在{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>{" "}
          中。每个阴影写作{" "}
          <C>[inset] offset-x offset-y blur spread color</C>，多个阴影之间用逗号分隔。
        </P>
        <List>
          <Item>
            <strong>偏移</strong> 让阴影向右和向下移动；负值则向左和向上移动。
          </Item>
          <Item>
            <strong>模糊</strong> 让边缘变柔和。它不能为负数，所以滑块最小到 0。
          </Item>
          <Item>
            <strong>扩散</strong> 在模糊之前放大阴影；负的扩散会让阴影缩小，从而避免柔和的阴影露出在元素两侧。
          </Item>
          <Item>
            <strong>内阴影</strong> 把阴影画在边框内侧，看起来像元素被按了下去。
          </Item>
          <Item>
            <strong>顺序</strong> 很重要：列表中的第一个阴影绘制在最上层。工具中的阴影 1 就是 CSS 中的第一个阴影。
          </Item>
        </List>
        <P>
          颜色和不透明度会合并成一个 <C>rgba()</C> 值，所以不透明度为 10% 的黑色阴影会变成{" "}
          <C>rgba(0, 0, 0, 0.1)</C>。通过“添加阴影”新建的阴影初始值为{" "}
          <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>。
        </P>
      </Section>

      <Section title="颜色格式">
        <P>
          颜色框接受四种 CSS HEX 写法，开头的 <C>#</C> 可写可不写：<C>#rgb</C>、<C>#rgba</C>、
          <C>#rrggbb</C> 和 <C>#rrggbbaa</C>。简写会被展开，所以在描边预设上使用 <C>#f00</C> 会得到{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C>，与 <C>#ff0000</C> 相同。代码中的 alpha 会与不透明度滑块相乘：
          <C>#ff000080</C>（约 50% alpha）在 50% 不透明度下得到 <C>rgba(255, 0, 0, 0.251)</C>。
        </P>
        <P>
          其他写法，例如 <C>red</C> 这样的颜色名或 <C>rgb()</C> 值，会在输入框下方显示错误，并让 CSS 代码和 Tailwind 两个字段保持为空，直到颜色修正为止，这样你就不会复制到颜色错误的阴影。其他格式可以用{" "}
          <ToolLink id="color-converter" locale="zh-Hans">颜色转换器</ToolLink> 转成 HEX。预览背景字段接受同样的写法。
        </P>
      </Section>

      <Section title="使用 Tailwind 值">
        <P>
          Tailwind 类名不能包含空格，所以工具会把每个空格替换成下划线，Tailwind 在生成 CSS 时再把下划线还原成空格。这就是{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            任意值
          </Ext>{" "}
          语法，因此无需在 Tailwind 主题中添加阴影，类名就能直接生效。请原样粘贴类名：如果把下划线改回空格，它会被拆成好几个无效的类名。
        </P>
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>阴影看起来发脏。</strong>高不透明度加上大模糊会变成一片灰雾。像预设那样用两层低不透明度的阴影，通常比一层浓重的阴影更干净。
          </Item>
          <Item>
            <strong>阴影被裁切。</strong>设置了 <C>overflow: hidden</C> 的父元素会切掉阴影超出它的部分。给父元素加内边距，或者把阴影移到父元素上。
          </Item>
          <Item>
            <strong>给文字加阴影。</strong><C>box-shadow</C> 跟随的是元素的盒子，而不是字形。文字需要用{" "}
            <C>text-shadow</C>。
          </Item>
        </List>
      </Section>

      <Section title="相关工具">
        <P>
          阴影会跟随 <C>border-radius</C>，所以先用{" "}
          <ToolLink id="border-radius-generator" locale="zh-Hans">Border Radius 生成器</ToolLink>{" "}
          调好圆角。再用 <ToolLink id="gradient-generator" locale="zh-Hans">渐变生成器</ToolLink>{" "}
          给卡片搭配背景，用 <ToolLink id="color-palette-generator" locale="zh-Hans">调色板生成器</ToolLink>{" "}
          为彩色圆环挑一个品牌色，最后用 <ToolLink id="css-formatter" locale="zh-Hans">CSS 格式化/压缩工具</ToolLink>{" "}
          整理样式表。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          阴影字符串在你的浏览器中生成和预览。工具不发出任何网络请求，也不保存任何内容；重新加载页面会恢复默认阴影。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何添加多个盒子阴影？",
      answer:
        "点击“添加阴影”即可再加一层，最多五层。工具会把它们写成一个用逗号分隔的 box-shadow 值，列表中的第一个阴影绘制在最上层。",
    },
    {
      question: "box-shadow 中的扩散（spread）有什么作用？",
      answer:
        "扩散会在模糊之前把阴影向四周放大，负的扩散则会让阴影缩小。没有偏移和模糊时，仅靠扩散就能画出一个实心圆环，就像描边预设那样。",
    },
    {
      question: "如何在 Tailwind CSS 中使用这个阴影？",
      answer:
        "复制“Tailwind 任意值”字段，例如描边预设对应的 shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)]。下划线代表空格，Tailwind 生成 CSS 时会把它们还原。",
    },
    {
      question: "阴影颜色可以输入哪些格式？",
      answer:
        "任意 CSS HEX 写法：#rgb、#rgba、#rrggbb 或 #rrggbbaa，# 可写可不写。代码中的 alpha 会与不透明度滑块相乘。颜色名和 rgb() 值会显示错误，CSS 字段会保持为空，直到你输入 HEX 代码为止。",
    },
  ],
};
