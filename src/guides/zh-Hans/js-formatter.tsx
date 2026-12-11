import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JavaScript 格式化与压缩工具",
  features: [
    "按 Prettier 默认风格格式化 JavaScript、TypeScript 和 JSX",
    "用 Terser 压缩 JavaScript：移除注释和空白，缩短局部变量名",
    "正确处理字符串、模板字面量、注释和不带分号的代码",
    "报告语法错误并给出行号和列号",
    "一键复制结果",
    "在你的浏览器中运行",
  ],
  body: (
    <>
      <Section title="格式化或压缩 JavaScript">
        <P>
          选择<strong>格式化</strong>或<strong>压缩</strong>，把代码粘贴到 <strong>JavaScript / TypeScript 输入</strong>中，然后点击<strong>格式化代码</strong>或<strong>压缩代码</strong>。结果会显示在<strong>格式化后的代码</strong>或<strong>压缩后的代码</strong>中，并带有复制按钮。切换模式会清空结果，<strong>重置</strong>会清空两个框。
        </P>
        <Pre label="输入">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="格式化后的代码">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="压缩后的代码">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="格式化的工作原理">
        <P>
          格式化会用 <Ext href="https://prettier.io/">Prettier</Ext> 解析代码，再按 Prettier 的默认风格重新输出：2 个空格缩进、双引号、语句末尾加分号、在允许的位置加尾随逗号，并在 80 个字符处换行。能放进一行的代码保持一行，较长的链式调用会被拆开：
        </P>
        <Pre label="格式化后的代码">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="格式化后的代码">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          由于代码会被解析，字符串、模板字面量和正则表达式中的文本除了引号风格之外绝不会被改动，注释也会留在你写的位置。省略分号的代码会按照 JavaScript 引擎的方式来理解，所以格式化后的版本会在正确的位置补上分号：
        </P>
        <Pre label="输入">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="格式化后的代码">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          TypeScript 和 JSX 同样可以格式化。TypeScript 解析器也能读取普通的 JavaScript，遇到只有 Babel 认识的语法时，例如 Flow 类型或管道运算符这类提案，则由 Babel 接手。
        </P>
        <Pre label="格式化后的代码">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="压缩的工作原理">
        <P>
          压缩会以默认设置运行 <Ext href="https://terser.org/">Terser</Ext>。它会移除注释和空白，把局部变量和参数重命名为短名称，并把简单的代码改写成更短的等价形式，例如合并声明，或者把只使用一次的常量内联。顶层声明的名称会被保留，所以其他脚本仍然可以调用它们。以 <C>{"/*!"}</C> 开头、或包含 <C>@license</C>、<C>@preserve</C> 或 <C>@copyright</C> 的块注释会被保留。
        </P>
        <Pre label="压缩后的代码">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          字符串和分号规则都会得到遵守，所以上面那个包含 URL 且缺少分号的例子会被压缩成可以正常运行的代码：
        </P>
        <Pre label="压缩后的代码">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          压缩只接受 JavaScript。TypeScript 类型在这里会被视为语法错误，所以请先格式化 TypeScript，或者先把它编译成 JavaScript，再压缩编译结果。
        </P>
      </Section>

      <Section title="语法错误">
        <P>
          代码无法解析时不会显示结果，而是显示一条错误，指出问题及其所在的行和列。例如对于 <C>const x = ;</C>，格式化会报 <C>Expression expected. (1:11)</C>，压缩会报 <C>Unexpected token: punc (;) (1:11)</C>。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          Prettier 和 Terser 都在你的浏览器中运行。代码不会发送到服务器，不会被执行，也不会被存储。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>，用于解析和校验 JSON。
          </Item>
          <Item>
            <ToolLink id="css-formatter" locale="zh-Hans">CSS 格式化工具</ToolLink>和 <ToolLink id="html-formatter" locale="zh-Hans">HTML 格式化工具</ToolLink>，用于页面的其余部分。
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="zh-Hans">差异查看器</ToolLink>，用于把输出与原始代码进行比较。
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="zh-Hans">正则表达式测试器</ToolLink>，用于测试代码中的正则表达式。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何格式化压缩过的 JavaScript？",
      answer:
        "选择「格式化」，粘贴代码，然后点击「格式化代码」。Prettier 会解析代码，并以 2 个空格缩进、双引号和分号的风格输出，在 80 个字符处换行。语法错误会连同行号和列号一起报告。",
    },
    {
      question: "如何压缩 JavaScript？",
      answer:
        "选择「压缩」，粘贴代码，然后点击「压缩代码」。Terser 会移除注释和空白，缩短局部变量名，并压缩简单的表达式。字符串和不带分号的代码都能得到正确处理。",
    },
    {
      question: "格式化工具支持 TypeScript 吗？",
      answer:
        "格式化支持：它使用 Prettier 的 TypeScript 解析器，该解析器也能读取 JavaScript 和 JSX。压缩只接受 JavaScript，所以请先把 TypeScript 编译成 JavaScript 再压缩。",
    },
    {
      question: "压缩会重命名变量吗？",
      answer:
        "会，局部变量和参数会改成短名称。顶层名称会被保留，所以其他脚本使用的函数和变量仍能正常工作。",
    },
  ],
};
