import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercase = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";

const toBits = (char: string) => char.charCodeAt(0).toString(2).padStart(8, "0");

const asciiRows = Array.from(uppercase, (upper, index) => {
  const lower = lowercase[index];
  const digit = digits[index];
  return [
    upper,
    <C key="upper">{toBits(upper)}</C>,
    lower,
    <C key="lower">{toBits(lower)}</C>,
    digit ?? "",
    digit ? <C key="digit">{toBits(digit)}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "二进制解码器：二进制转文本，文本转二进制",
  features: [
    "将二进制（8 位一组）解码为文本",
    "将文本编码为以空格分隔的 8 位二进制",
    "支持 UTF-8，可处理带重音的字母、中日韩字符和 emoji",
    "解码时空格和换行均可省略",
    "对无效数字、不完整的字节和无效 UTF-8 给出明确的错误提示",
  ],
  body: (
    <>
      <Section title="解码二进制或编码文本">
        <P>
          选择一种模式，粘贴输入内容，然后点击按钮。<strong>解码</strong>会把一串 0 和 1 转换成文本：<C>01001000 01101001</C> 会变成 <C>Hi</C>。<strong>编码</strong>则反过来，把文本的每个字节写成 8 位二进制数字，字节之间用单个空格分隔。
        </P>
        <P>
          解码时会忽略空格、制表符和换行，因此 <C>0100100001101001</C> 和分成多行的比特转储会得到相同的结果。文本按 UTF-8 处理，所以带重音的字母、中文、日文、韩文字符以及 emoji 都能双向转换，而不仅限于纯 ASCII。转换在你的浏览器中完成，工具不会发送或存储你的输入。
        </P>
      </Section>

      <Section title="二进制转文本的原理">
        <P>
          计算机以字节形式存储文本，一个字节等于 8 位。解码分三步：把比特按 8 位一组拆分，把每组读作 0 到 255 之间的数字，再把这串字节按 UTF-8 解码为文本。对于纯 ASCII，每个字符正好占一个字节：
        </P>
        <Table
          caption="解码 01001000 01101001"
          head={["二进制", "十进制", "十六进制", "字符"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          ASCII 之外的字符在 UTF-8 中需要两到四个字节。每个字节开头的几位表明它的归属：<C>0xxxxxxx</C> 是单字节字符，<C>110xxxxx</C>、<C>1110xxxx</C> 和 <C>11110xxx</C> 分别是两字节、三字节或四字节字符的起始字节，<C>10xxxxxx</C> 则表示后续字节。这就是编码器输出的分组数可能多于文本字符数的原因：
        </P>
        <Table
          caption="几个字符的 UTF-8 字节"
          head={["字符", "码点", "字节数", "二进制"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı（土耳其语无点 i）", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          字节布局定义在{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629 第 3 节</Ext>{" "}
          中。编码就是反向操作：先得到 UTF-8 字节，再把每个字节补足为 8 位二进制数字。
        </P>
      </Section>

      <Section title="可能遇到的错误">
        <P>当输入无法构成文本时，解码器会停下来给出提示，而不是去猜：</P>
        <List>
          <Item>
            <strong>无效的二进制字符串。只允许 0 和 1。</strong>输入中含有 0、1 或空白之外的内容，例如 <C>2</C>、误把零打成的 <C>O</C>，或者字节之间的逗号。输入为空时也会显示同样的提示。
          </Item>
          <Item>
            <strong>二进制字符串长度必须是 8 的倍数。</strong>比特数无法拆分成完整的字节。常见原因是丢了开头的零：<C>1001000 01101001</C> 只有 15 位，因为 <C>H</C> 丢掉了开头的 <C>0</C>。把每组补回 8 位即可。
          </Item>
          <Item>
            <strong>这些字节不是有效的 UTF-8 文本。</strong>比特能组成完整的字节，但无法按 UTF-8 解码，例如单独一个 <C>11101001</C>（三字节字符的起始字节，后面却什么都没有）、一个孤立的后续字节如 <C>10000000</C>，或者被截断的 emoji。请检查是否缺少或多出了字节。
          </Item>
        </List>
      </Section>

      <Section title="ASCII 二进制对照表（A-Z、a-z、0-9）">
        <P>
          大写字母以 <C>010</C> 开头，小写字母以 <C>011</C> 开头，数字则是 <C>0011</C> 后接用四位表示的该数字。大写和小写只相差一位（值为 32）。
        </P>
        <Table
          caption="A-Z、a-z 和 0-9 的二进制编码"
          head={["字符", "二进制", "字符", "二进制", "数字", "二进制"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="相关编码">
        <P>
          同样的字节还可以用其他记法表示。需要每个字节两位十六进制数字时，请使用<ToolLink id="hex-text" locale="zh-Hans">十六进制转文本工具</ToolLink>；需要紧凑且对文本安全的传输格式时，请使用 <ToolLink id="base64-text" locale="zh-Hans">Base64 编码解码器</ToolLink>。如果这些比特表示的是数字而不是文本，可以用进制转换器<ToolLink id="number-base" locale="zh-Hans">把二进制数转换为十进制或十六进制</ToolLink>。想用点和划代替比特，可以试试<ToolLink id="morse-code" locale="zh-Hans">摩尔斯电码翻译器</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把二进制转换成文本？",
      answer:
        "选择「解码」，粘贴比特，然后点击「解码」。工具会去掉空白，把比特拆成 8 位的字节并按 UTF-8 解码，所以 01001000 01101001 会变成 Hi。",
    },
    {
      question: "01001000 01101001 是什么意思？",
      answer:
        "它是单词 Hi。01001000 等于 72，是 H 的 ASCII 码；01101001 等于 105，是 i 的编码。",
    },
    {
      question: "为什么二进制必须是 8 位的倍数？",
      answer:
        "文本以字节存储，每个字节 8 位，所以解码器需要完整的字节。如果位数不对，通常是某一组丢了开头的零：把它补回 8 位即可。",
    },
    {
      question: "如何把文本转换成二进制？",
      answer:
        "选择「编码」，输入或粘贴文本，然后点击「编码」。每个 UTF-8 字节会写成 8 位二进制数字，并以空格分隔，所以 A 会变成 01000001。",
    },
    {
      question: "二进制转文本支持 UTF-8 字符吗？",
      answer:
        "支持。编码使用 UTF-8，所以 é 会变成 11000011 10101001，「中」会变成三个字节；解码时也按 UTF-8 读回。不是有效 UTF-8 的字节会报错，而不是输出乱码。",
    },
  ],
};
