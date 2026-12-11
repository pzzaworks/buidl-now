import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/morse-code-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "带音频播放的摩尔斯电码翻译器",
  features: [
    "把文本翻译成摩尔斯电码",
    "把摩尔斯电码解码为文本",
    "支持字母、数字和 18 个标点符号",
    "以 600 Hz 音调播放摩尔斯电码",
    "内置 A-Z 和 0-9 参考表",
    "在浏览器中运行",
  ],
  body: (
    <>
      <Section title="文本与摩尔斯电码互译">
        <P>
          选择 <strong>文本转摩尔斯电码</strong> 或 <strong>摩尔斯电码转文本</strong>，输入或粘贴内容，然后点击{" "}
          <strong>转换为摩尔斯电码</strong> 或 <strong>转换为文本</strong>。结果显示在下方，并带有复制按钮。
          <strong>重置</strong> 会清空输入和结果，并停止正在进行的播放。工具下方的{" "}
          <strong>摩尔斯电码参考表</strong> 列出了 A 到 Z 和 0 到 9 的电码。
        </P>
        <Pre label="文本转摩尔斯电码">{`
Hello, World!

.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--
`}</Pre>
        <P>
          输出用 <C>.</C> 表示点，用 <C>-</C> 表示划，字母之间用一个空格，单词之间用{" "}
          <C>/</C>。大写和小写得到相同的电码，因为摩尔斯电码不区分大小写。
        </P>
        <P>
          换行会被保留。每一行单独翻译，所以多行文本会得到同样行数的摩尔斯电码，而解码这些电码又会还原换行：
        </P>
        <Pre label="两行">{`
Hello
World

.... . .-.. .-.. ---
.-- --- .-. .-.. -..
`}</Pre>
      </Section>

      <Section title="解码摩尔斯电码">
        <P>
          按同样的方式书写电码：点和划，字母之间一个空格，单词之间用 <C>/</C>。连续两个空格也算作单词间隔，每行摩尔斯电码解码为一行文本。解码后的文本为大写字母。
        </P>
        <Table
          caption="解码示例"
          head={["摩尔斯电码输入", "文本输出"]}
          rows={[
            [<C key="i">... --- ...</C>, <C key="o">SOS</C>],
            [<C key="i">.... . .-.. .-.. --- / .-- --- .-. .-.. -..</C>, <C key="o">HELLO WORLD</C>],
            [<C key="i">{".-  -..."}</C>, <C key="o">A B</C>],
            [<C key="i">........ .-</C>, <C key="o">?A</C>],
          ]}
        />
        <P>
          无法对应任何字符的电码会显示为 <C>?</C>，便于找出输入错误。只有 ASCII 句点和连字符会被识别为点和划。从使用圆点 <C>•</C> 或减号 <C>−</C>{" "}
          的页面复制来的电码，或用 <C>|</C> 分隔字母的电码，都会解码成 <C>?</C>；请先替换这些字符。
        </P>
      </Section>

      <Section title="支持的字符">
        <P>
          翻译器支持 26 个字母、10 个数字和 18 个标点符号：
          <C>{`. , ? ' ! / ( ) & : ; = + - _ " $ @`}</C>。字母、数字和大部分标点遵循国际标准{" "}
          <Ext href="https://www.itu.int/rec/R-REC-M.1677-1-200910-I/">ITU-R M.1677-1</Ext>。少数符号，例如{" "}
          <C>!</C>、<C>$</C>、<C>_</C> 和 <C>;</C>，不在该建议书中，但在业余无线电爱好者中广泛使用。
        </P>
        <Table
          caption="部分标点符号的电码"
          head={["字符", "电码", "字符", "电码"]}
          rows={[
            [<C key="a">.</C>, <C key="b">.-.-.-</C>, <C key="c">?</C>, <C key="d">..--..</C>],
            [<C key="a">,</C>, <C key="b">--..--</C>, <C key="c">@</C>, <C key="d">.--.-.</C>],
            [<C key="a">/</C>, <C key="b">-..-.</C>, <C key="c">=</C>, <C key="d">-...-</C>],
          ]}
        />
        <P>编码时，不在这个集合中的字符会被直接略过，不会给出警告：</P>
        <List>
          <Item>
            带重音的字母、其他文字以及 <C>#</C> 之类的符号会被丢弃，但它们周围的空格仍会产生单词间隔：
            <C># ok</C> 会变成 <C>/ --- -.-</C>。
          </Item>
          <Item>
            不支持程序信号（prosign）。<C>SOS</C> 会被编码成三个带间隔的字母{" "}
            <C>... --- ...</C>，而无线电操作员会把它作为一个不间断的信号发送。
          </Item>
        </List>
      </Section>

      <Section title="收听电码">
        <P>
          把文本转换为摩尔斯电码后，点击 <strong>播放音频</strong> 即可收听；播放期间按钮会变成{" "}
          <strong>停止音频</strong>。声音由浏览器通过 Web Audio API 生成，是 600 Hz 的正弦波音调：
        </P>
        <List>
          <Item>一个点持续 80 ms，一个划持续 240 ms，是点的三倍；</Item>
          <Item>同一字母内点划之间的停顿为 80 ms（1 个单位）；</Item>
          <Item>
            字母之间的停顿为 240 ms（3 个单位），单词之间为 560 ms（7 个单位）。换行按单词间隔播放。
          </Item>
        </List>
        <P>
          这些都是标准时长，按常用的 PARIS 标准，80 ms 的点相当于每分钟 15 个单词的速度，所以播放功能也可以用来练习节奏。
        </P>
      </Section>

      <Section title="摩尔斯电码的结构">
        <P>
          摩尔斯电码给常用字母分配较短的电码：<C>E</C> 是一个点，<C>T</C>{" "}
          是一个划，而 <C>Q</C>（<C>--.-</C>）这类较少用的字母需要四个元素。其余的含义由时长承载：一个划等于三个点长，字母内部的间隔是一个点长，字母之间是三个点长，单词之间是七个点长。书面形式的摩尔斯电码用空格和斜杠代替这些间隔。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          翻译和音频都在你的浏览器中运行。工具不通过网络发送任何内容，也不保存任何内容。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="zh-Hans">二进制编码器/解码器</ToolLink>：另一种由两个符号组成的编码。
          </Item>
          <Item>
            <ToolLink id="rot13" locale="zh-Hans">ROT13 密码</ToolLink>：简单的字母替换。
          </Item>
          <Item>
            <ToolLink id="ascii-art" locale="zh-Hans">文本转 ASCII 艺术字</ToolLink>：生成大号文字横幅。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把文本翻译成摩尔斯电码？",
      answer:
        "选择“文本转摩尔斯电码”，输入文本并点击“转换为摩尔斯电码”。字母之间用空格分隔，单词之间用斜杠分隔，例如 SOS 会变成 ... --- ...",
    },
    {
      question: "如何解码摩尔斯电码？",
      answer:
        "选择“摩尔斯电码转文本”，输入点和划，字母之间加空格，单词之间加斜杠，然后点击“转换为文本”。未知的电码会显示为问号。",
    },
    {
      question: "翻译器会保留换行吗？",
      answer:
        "会。每一行单独翻译，所以分两行写的 Hello 和 World 会变成两行的 .... . .-.. .-.. --- 和 .-- --- .-. .-.. -..，解码后又会得到两行的 HELLO 和 WORLD。",
    },
    {
      question: "可以收听摩尔斯电码吗？",
      answer:
        "可以。把文本转换为摩尔斯电码后，点击“播放音频”。电码以 600 Hz 的音调播放，点长 80 ms，约合每分钟 15 个单词，并使用 1、3、7 个点长的标准间隔。点击“停止音频”即可结束播放。",
    },
    {
      question: "支持哪些字符？",
      answer:
        "字母 A 到 Z、数字 0 到 9 以及 18 个标点符号：. , ? ' ! / ( ) & : ; = + - _ \" $ @。其他字符（例如带重音的字母）在编码时会被跳过，而换行会被保留。",
    },
  ],
};
