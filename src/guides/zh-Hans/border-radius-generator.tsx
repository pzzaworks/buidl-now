import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS border-radius 圆角生成器",
  features: [
    "每个圆角一个滑块，也可以四角联动",
    "支持 px、% 和 rem 单位，切换时自动换算",
    "12 个预设，从直角到 blob 和叶子形状",
    "最短的 border-radius 简写，一到四个值",
    "各圆角的单独属性和 Tailwind 类",
    "实时预览，颜色和尺寸可调",
  ],
  body: (
    <>
      <Section title="给元素加圆角">
        <P>
          选择 <strong>单位</strong>（px、% 或 rem），然后拖动 <strong>左上</strong>、
          <strong>右上</strong>、<strong>左下</strong> 和{" "}
          <strong>右下</strong> 滑块。勾选 <strong>关联所有圆角</strong> 时，移动任意一个滑块都会把四个角设为同一个值；取消勾选即可单独调整每个角。px 和 % 的滑块最大到 100，取整数；rem 最大到 10，步长为 0.125rem，所以 <C>0.375rem</C> 和 <C>0.5rem</C> 这样的值都能在滑块上选到。
        </P>
        <P>
          <strong>预览</strong> 区域显示一个使用 <strong>预览颜色</strong> 的正方形，宽度根据 <strong>预览尺寸</strong> 在 50 到 250px 之间。结果以三种形式给出。以每个角都是初始值 12px 为例：
        </P>
        <Pre label="CSS 代码 / 各圆角属性 / Tailwind 类">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="简写是怎么写出来的">
        <P>
          <C>border-radius</C> 接受一到四个值，定义见{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          。缺少的值会从对角复制，工具总是写出能得到同样形状的最短形式：
        </P>
        <Table
          caption="border-radius 简写形式"
          head={["值的个数", "对应的角", "工具生成的示例"]}
          rows={[
            ["1", "全部四个角", <C key="e">12px</C>],
            ["2", "先是左上和右下，然后是右上和左下", <C key="e">30px 70px</C>],
            ["3", "先是左上，然后是右上和左下，最后是右下", <C key="e">20px 12px 4px</C>],
            ["4", "左上、右上、右下、左下（顺时针）", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          注意顺序。四值形式从左上角开始按顺时针排列，但屏幕上的滑块是按网格排布的，左下排在右下之前。拿它们和 CSS 对照时，请看角的名称，而不是滑块的位置。
        </P>
        <P>
          当各个角不同时，Tailwind 字段会为每个角列出一个类，例如{" "}
          <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>。
        </P>
      </Section>

      <Section title="预设">
        <Table
          caption="预设及其生成的 CSS"
          head={["预设", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          每个预设除了设置数值，也会设置自己的单位，不管之前选的是什么单位，所以 ticket 总是得到 <C>8px 8px 0px 0px</C>。blob 和 leaf 形状使用 %，因此在任何元素尺寸下都能保持比例；其他预设使用 px。full 和 pill 生成的 CSS 相同：full 对应 Tailwind 的 <C>rounded-full</C> 这个名字，pill 则是以它在宽元素上形成的形状（胶囊）命名的。
        </P>
        <P>
          四个角相等的预设不会改动 <strong>关联所有圆角</strong> 的设置。blob-1、blob-2、ticket 和 leaf 的各个角不相等，所以会取消勾选它：这样下一次移动滑块只会改变那一个角，而不会把形状压平成单一值。应用 ticket 之后，把左上移到 16 会得到 <C>16px 8px 0px 0px</C>。
        </P>
      </Section>

      <Section title="胶囊、圆形和百分比">
        <P>
          百分比半径是相对元素自身的尺寸计算的：水平方向相对宽度，垂直方向相对高度。在正方形预览上，<C>50%</C> 会得到圆形，但在较宽的按钮上得到的是椭圆，而不是胶囊。要得到两侧笔直、两端圆润的真正胶囊形状，pill 预设使用了一个非常大的长度{" "}
          <C>9999px</C>。当相邻角的曲线会重叠时，浏览器会按规范中的{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">corner overlap</Ext>{" "}
          规则把所有半径等比缩小直到放得下，于是每一端都变成半圆。
        </P>
      </Section>

      <Section title="切换单位">
        <P>
          更改单位时会换算半径，让圆角保持原来的大小。px 和 rem 按默认的 16px 根字号换算：初始的 <C>12px</C> 变成{" "}
          <C>0.75rem</C>，换回来也一样。百分比取决于元素的尺寸，而工具无从得知，所以 % 是相对预览正方形换算的：
          <C>12px</C> 是默认 150px 预览的 <C>8%</C>，当{" "}
          <strong>预览尺寸</strong> 为 200px 时则是 <C>6%</C>。如果需要精确对应，请在切换到 % 或从 % 切换回来之前，先把预览尺寸设为你的元素尺寸。
        </P>
        <P>
          百分比上限为滑块最大值 100%，所以 pill 预设的{" "}
          <C>9999px</C> 会变成 <C>100%</C>，画出来的是圆形或椭圆，而不是胶囊。胶囊形状请保持使用 px 或 rem。
        </P>
      </Section>

      <Section title="常见错误">
        <List>
          <Item>
            <strong>rem 与自定义根字号。</strong>px 和 rem 的换算假定根字号为 16px。如果你的网站在 <C>html</C> 上设置了不同的 <C>font-size</C>，rem 半径会比原来的 px 值更大或更小。
          </Item>
          <Item>
            <strong>椭圆角。</strong>斜杠语法（如{" "}
            <C>50% / 30%</C>）可以分别设置水平和垂直半径。这是合法的 CSS，但本工具不会生成它。
          </Item>
          <Item>
            <strong>内容溢出。</strong>圆角不会裁剪图片等子元素。请给圆角元素加上 <C>overflow: hidden</C>，或者同时给子元素加圆角。
          </Item>
        </List>
      </Section>

      <Section title="相关工具">
        <P>
          <C>box-shadow</C> 会跟随圆角，所以接下来可以用{" "}
          <ToolLink id="box-shadow-generator" locale="zh-Hans">Box Shadow 生成器</ToolLink>添加立体感。用{" "}
          <ToolLink id="gradient-generator" locale="zh-Hans">渐变生成器</ToolLink>填充形状，或者用{" "}
          <ToolLink id="favicon-generator" locale="zh-Hans">favicon 生成器</ToolLink>制作圆角网站图标，它有自己的圆角半径滑块。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          CSS 在你的浏览器中生成和预览。工具不发起任何网络请求，也不存储任何内容；刷新页面会把它重置为 12px。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何只给部分角加圆角？",
      answer:
        "取消勾选“关联所有圆角”，然后移动每个需要圆角的角对应的滑块。此时“CSS 代码”字段会显示最短的 border-radius 简写，例如只圆顶部两个角时为 8px 8px 0px 0px。",
    },
    {
      question: "border-radius 的四个值按什么顺序排列？",
      answer:
        "从左上开始按顺时针：左上、右上、右下、左下。使用两个值时，第一个对应左上和右下，第二个对应右上和左下。",
    },
    {
      question: "如何用 border-radius 做出胶囊形按钮？",
      answer:
        "使用一个非常大的长度，例如 9999px，这正是 pill 预设给出的值。浏览器会缩小会重叠的半径，所以两端会变成半圆。在宽元素上，50% 得到的是椭圆，而不是胶囊。",
    },
    {
      question: "可以把圆角复制为 Tailwind 类吗？",
      answer:
        "可以。当所有角相同时，“Tailwind 类”字段会显示 rounded-[12px] 这样的任意值类；当各个角不同时，会为每个角分别给出 rounded-tl、rounded-tr、rounded-br 和 rounded-bl 类。",
    },
  ],
};
