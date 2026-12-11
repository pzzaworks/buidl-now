import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "ROT13 解码与编码工具",
  features: [
    "解码 ROT13 文本",
    "用 ROT13 编码文本",
    "保留大小写",
    "数字、标点、空格和换行保持不变",
    "一键复制结果",
  ],
  body: (
    <>
      <Section title="解码或编码 ROT13">
        <P>
          粘贴文本，然后点击 <strong>转换（ROT13）</strong>。同一个按钮既能解码也能编码，因为对文本应用两次 ROT13 就会得到原文：<C>Uryyb</C> 会变成 <C>Hello</C>，而 <C>Hello</C> 会变成 <C>Uryyb</C>。
        </P>
        <P>
          只有 26 个拉丁字母 A-Z 和 a-z 会移动。每个字母移动 13 位并保持大小写。数字、标点、空格和换行都原样保留，带重音的字母和其他文字也一样：<C>café</C> 会变成 <C>pnsé</C>。转换在你的浏览器中进行；工具不会发送或存储你的文本。
        </P>
      </Section>

      <Section title="ROT13 的工作原理">
        <P>
          ROT13 的意思是“旋转 13 位”。把字母表写成一个圆圈，然后把每个字母替换为往后数第 13 个字母。由于字母表有 26 个字母，13 正好是半圈，所以 A 和 N 互换，B 和 O 互换，依此类推：
        </P>
        <Table
          caption="ROT13 替换表"
          head={["字母", "变为", "字母", "变为"]}
          rows={alphabetRows}
        />
        <P>
          小写字母遵循同一张表。举个例子：<C>Hello, World!</C> 会变成{" "}
          <C>Uryyb, Jbeyq!</C>。H 变成 U，e 变成 r，两个 l 都变成 y，o 变成 b，而逗号、空格和感叹号原样保留。
        </P>
      </Section>

      <Section title="如何识别 ROT13 文本">
        <P>ROT13 保留了单词长度、空格和标点，所以英文文本看起来仍然像句子，只是拼写很奇怪。留意以下线索：</P>
        <List>
          <Item>
            反复出现的短词：<C>gur</C>（the）、<C>naq</C>（and）、<C>vf</C>（is）、
            <C>bs</C>（of）、<C>gb</C>（to）。像 <C>Gur dhvpx oebja sbk</C> 这样的一行会解码为{" "}
            <C>The quick brown fox</C>。
          </Item>
          <Item>名称本身被编码：<C>EBG13</C> 就是 ROT13。</Item>
          <Item>
            数字和符号说得通而字母说不通，例如难以辨认的单词周围出现日期、价格或 URL 结构。
          </Item>
          <Item>
            在奇怪的位置出现双写字母：英文的“ll”会变成 <C>yy</C>，“ee”会变成 <C>rr</C>。
          </Item>
        </List>
        <P>
          如果不确定，就转换一次。真正的 ROT13 会立刻变成可读的文本；其他内容则仍然是一团乱码。
        </P>
      </Section>

      <Section title="ROT13、凯撒密码与 ROT47 的区别">
        <P>
          ROT13 是一种固定移位 13 的凯撒密码。一般的{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">凯撒密码</Ext>可以使用 1 到 25 之间的任意移位，解码时需要反向移位。只有 13 是自身的逆运算，所以这里一个按钮就够了。
        </P>
        <P>
          ROT47 把从 <C>!</C>（33）到 <C>~</C>（126）的 94 个可打印 ASCII 字符旋转 47 位，因此数字和标点也会改变。ROT5 只把数字 0-9 旋转 5 位，ROT18 则把用于字母的 ROT13 与用于数字的 ROT5 结合起来。本工具只做 ROT13：数字和符号保持原样。
        </P>
      </Section>

      <Section title="ROT13 是加密吗？">
        <P>
          不是。它没有密钥，任何人一步就能还原，所以 ROT13 完全不提供保密性。它只能让文本不被一眼看穿，这正是它的用途：Usenet 上的剧透和笑点、谜题和地理寻宝的提示，以及 CTF 比赛中的热身题。
        </P>
        <P>
          要保护数据，请使用经过审查的库提供的真正加密。要在不存储数据的情况下为数据生成指纹或进行比较，请使用哈希，例如用{" "}
          <ToolLink id="hash-generator" locale="zh-Hans">哈希生成器</ToolLink>。想试试其他好玩的编码，可以使用 <ToolLink id="morse-code" locale="zh-Hans">Morse 电码翻译器</ToolLink>或{" "}
          <ToolLink id="binary-text" locale="zh-Hans">二进制解码器</ToolLink>。
        </P>
      </Section>

      <Section title="示例">
        <Table
          caption="ROT13 示例"
          head={["场景", "输入", "输出"]}
          rows={[
            ["简单文本", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["包含数字和符号", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["两次转换还原原文", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何解码 ROT13？",
      answer:
        "粘贴 ROT13 文本，然后点击“转换（ROT13）”。解码和编码是同一个操作，所以输出就是原文，例如 Uryyb, Jbeyq! 会变成 Hello, World!。",
    },
    {
      question: "为什么两次 ROT13 加密会相互抵消？",
      answer:
        "字母表有 26 个字母，ROT13 移动 13 位，所以两次移位加起来是 26，正好转一整圈回到起始字母。因此 ROT13 是它自身的逆运算。",
    },
    {
      question: "ROT13 和凯撒密码有什么区别？",
      answer:
        "ROT13 是移位固定为 13 的凯撒密码。凯撒密码可以使用任意移位，只有移位 13 时才能用与编码相同的步骤进行解码。",
    },
    {
      question: "如何识别 ROT13 文本？",
      answer:
        "留意单词长度和标点正常但拼写奇怪的文本，以及 gur（the）、naq（and）和 vf（is）这样的常见词。转换一次就能确定：真正的 ROT13 会变成可读的文本。",
    },
    {
      question: "ROT13 安全吗？",
      answer:
        "不安全。它没有密钥，任何人都能立即还原。可以用它来隐藏剧透或谜题答案，但绝不能用来保护密码或私密数据。",
    },
    {
      question: "什么是 ROT47？",
      answer:
        "ROT47 把从 ! 到 ~ 的全部 94 个可打印 ASCII 字符旋转 47 位，所以除了字母之外，数字和符号也会改变。本工具只应用 ROT13，数字和符号保持不变。",
    },
  ],
};
