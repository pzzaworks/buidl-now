import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "文本转 ASCII 艺术字生成器",
  features: [
    "边输入边把文本转换成 ASCII 艺术字横幅",
    "10 种 FIGlet 字体：Standard、Banner、Doom、Big、Slant、Small、Script、Mini、Block 和 Lean",
    "纯文本输出，可复制到代码、README 和终端中",
    "深色预览面板",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="把文本做成 ASCII 艺术字">
        <P>
          在 <strong>文本输入</strong> 中输入一个单词或一小行文字，然后在 <strong>字体样式</strong>{" "}
          下选择一种字体。艺术字会随着输入出现在带复制按钮的 <strong>ASCII 艺术字输出</strong>{" "}
          中，同时还会显示在 <strong>预览</strong> 面板里：深色背景、浅色文字，大致就是它在终端中的样子。
          <strong>重置</strong> 会清空文本并切换回 Standard 字体。
        </P>
        <P>
          输出是由 <C>_</C>、<C>|</C>、<C>/</C> 和 <C>#</C> 等普通键盘字符组成的纯文本，所以可以粘贴到任何使用等宽字体显示的地方。下面是用
          Standard 字体生成的 <C>Hi</C>，粘贴在一段 JavaScript 注释中：
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>同一个单词用 Small 和 Mini 字体生成，并作为 shell 注释：</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="字体">
        <P>
          艺术字由 <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext> 绘制，它是{" "}
          <Ext href="http://www.figlet.org/">FIGlet</Ext> 的 JavaScript 移植版；FIGlet 是一个自 1991
          年起就用来制作文字横幅的程序。每种字体都是一个 FIGlet 字体文件，它把每个字符定义为由若干行组成的小块，并规定相邻字母可以如何重叠。工具使用每种字体自带的默认间距。
        </P>
        <Table
          caption="十种字体及其输出高度"
          head={["字体", "外观", "Hi 的行数"]}
          rows={[
            ["Standard", "经典的 FIGlet 外观，用 | 和 _ 绘制", "6"],
            ["Small", "Standard 的紧凑版本", "5"],
            ["Mini", "两行笔画，是这里最小的字体", "4"],
            ["Big", "Standard 的加高版本", "8"],
            ["Doom", "和 Big 一样高的字母，带斜切的转角", "8"],
            ["Slant", "向右倾斜的斜体字母，用 / 和 _ 绘制", "6"],
            ["Banner", "用 # 字符绘制的字母", "8"],
            ["Block", "用 _| 笔画绘制的字母", "8"],
            ["Lean", "用 _/ 笔画绘制的倾斜字母", "8"],
            ["Script", "纤细的手写风格字母", "7"],
          ]}
        />
        <P>
          行数包含某些字体在字母上方或下方添加的空白填充行。每种字体都比普通文本宽，所以在把较长的文本粘贴到按 80
          列换行的终端之前，请先检查宽度。
        </P>
      </Section>

      <Section title="无法渲染的字符">
        <P>
          FIGlet 字体覆盖可打印的 ASCII 字符，有些字体还额外包含少量带重音的字母。字体未定义的字符会被跳过，而且不会报错：
        </P>
        <List>
          <Item>
            Emoji 会消失：在 <C>Hello 😀 World</C> 中，只会绘制两个单词以及 emoji 两侧的空格。
          </Item>
          <Item>
            ASCII 之外的符号，例如 Standard 字体中的 <C>€</C>，在作为唯一输入时完全没有输出。
          </Item>
          <Item>西里尔字母、希腊字母或中文等非拉丁文字不会被绘制。</Item>
        </List>
        <P>
          每一行艺术字还需要等宽字体才能对齐。在比例字体中（例如大多数聊天应用和文字处理软件），字母会散架。把它粘贴到
          README、issue 或聊天中时，请用代码块（Markdown 中的三个反引号）把艺术字包起来。
        </P>
      </Section>

      <Section title="ASCII 横幅的用途">
        <List>
          <Item>
            <strong>CLI 工具和服务器</strong> 会在启动时打印一个横幅，带上名称和版本号。
          </Item>
          <Item>
            <strong>源文件</strong> 用它作为长配置文件中的分节标题，或者作为合约、脚本顶部的签名。
          </Item>
          <Item>
            <strong>README</strong> 用它作为无需图片的文字标志。
          </Item>
          <Item>
            <strong>日志</strong> 用它标记一次部署或一次测试运行的开始，这样滚动查看时很容易找到。
          </Item>
        </List>
        <P>
          渲染在你的浏览器中完成，使用的字体已打包在页面里；文本不会被发送到任何地方。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="ascii-table" locale="zh-Hans">ASCII 表参考</ToolLink>，用于查询字符编码。
          </Item>
          <Item>
            <ToolLink id="readme-generator" locale="zh-Hans">README 生成器</ToolLink>，用于围绕你的横幅写好
            README 的其余部分。
          </Item>
          <Item>
            <ToolLink id="morse-code" locale="zh-Hans">Morse 电码翻译器</ToolLink> 和{" "}
            <ToolLink id="binary-text" locale="zh-Hans">二进制编码器/解码器</ToolLink>，提供书写文本的其他方式。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把文本做成 ASCII 艺术字？",
      answer:
        "输入你的文本，从 10 种字体中选择一种，然后从“ASCII 艺术字输出”中复制结果。艺术字会随着输入实时更新。",
    },
    {
      question: "什么是 FIGlet？",
      answer:
        "FIGlet 是 1991 年推出的一个程序，它借助字体文件，用普通字符画出大号字母。本工具使用它的 JavaScript 移植版 figlet.js，并内置了 10 种 FIGlet 字体。",
    },
    {
      question: "为什么有些字符显示不出来？",
      answer:
        "FIGlet 字体只定义了可打印的 ASCII 字符和少量额外字母。Emoji、大多数 ASCII 之外的符号以及非拉丁文字都会被跳过，而且不会报错。",
    },
    {
      question: "为什么我的 ASCII 艺术字粘贴后看起来乱了？",
      answer:
        "ASCII 艺术字需要等宽字体。请把它粘贴到代码块或终端中；在比例字体中，各列就无法再对齐了。",
    },
  ],
};
