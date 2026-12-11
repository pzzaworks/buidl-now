import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SVG 查看器：在线预览 SVG 代码",
  features: [
    "实时预览粘贴的 SVG 标记",
    "可调整预览宽度和高度",
    "带行号的语法高亮代码视图",
    "以字符计的代码长度和以 KB 计的文件大小",
    "安全预览：SVG 以图片形式显示，因此脚本不会运行",
    "提供示例 SVG 作为起点",
  ],
  body: (
    <>
      <Section title="预览 SVG 代码">
        <P>
          把 SVG 标记粘贴到 <strong>SVG 代码</strong> 中。只要文本包含 <C>{"<svg"}</C>{" "}
          标签，工具就会显示：
        </P>
        <List>
          <Item>
            <strong>SVG 预览</strong>：图形会在保持宽高比的前提下缩放，以适应由{" "}
            <strong>预览宽度（px）</strong> 和 <strong>预览高度（px）</strong>{" "}
            设定的方框（默认 300 × 300）；
          </Item>
          <Item>
            一份带行号和复制按钮的语法高亮代码；
          </Item>
          <Item>
            以字符计的 <strong>代码长度</strong>，以及以 KB 计的 <strong>文件大小</strong>（按 UTF-8 字节计算）。
          </Item>
        </List>
        <P>
          <strong>加载示例 SVG</strong> 会填入一个小笑脸供你试用：351 个字符，显示为 0.34 KB。
          <strong>重置</strong> 会清空代码，并把预览尺寸恢复为 300 × 300。
        </P>
        <P>
          如果字段中只有空格，工具会提示你输入 SVG 代码。没有 <C>{"<svg>"}</C>{" "}
          标签时，它会显示 <strong>无效的 SVG：必须包含 &lt;svg&gt; 标签</strong>{" "}
          而不是预览。SVG 是 XML，标签名区分大小写，所以大写的 <C>{"<SVG>"}</C> 或{" "}
          <C>{"<Svg>"}</C> 无法绘制：对于这些情况，工具会提示{" "}
          <strong>无效的 SVG：标签名区分大小写，请用小写书写 &lt;svg&gt;</strong>。
        </P>
      </Section>

      <Section title="为什么预览是一张图片">
        <P>
          预览的绘制方式与 <C>{"<img>"}</C>{" "}
          标签绘制 SVG 文件相同，而不是把标记插入页面中。浏览器对用作图片的 SVG 有严格的规则：
        </P>
        <List>
          <Item>
            <C>{"<script>"}</C> 元素和 <C>onload</C>{" "}
            之类的事件处理器不会运行，所以粘贴的文件无法在本站内执行任何操作。
          </Item>
          <Item>
            外部资源不会被加载：通过 URL 引用的图片、字体和样式表会保持空白。如果必须显示它们，请以 data URL 的形式嵌入。
          </Item>
          <Item>
            文件中用 SMIL 或 CSS 编写的动画仍然会播放。
          </Item>
        </List>
        <P>
          因此在这里打开来源不明的 SVG 文件是安全的。这也意味着预览效果与该文件在网页上通过{" "}
          <C>{"<img>"}</C> 或 CSS <C>background-image</C> 显示的效果一致。如果 SVG 没有{" "}
          <C>xmlns</C> 属性（HTML 中的内联 SVG 不需要它），工具会为预览加上{" "}
          <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C>，让浏览器仍然能把它当作 SVG 读取。你的代码不会被修改。
        </P>
      </Section>

      <Section title="预览为空或显示不正确时">
        <List>
          <Item>
            <strong>XML 有错误。</strong>工具只检查 <C>{"<svg"}</C>{" "}
            标签，不会解析标记。一个未闭合的标签、一个未转义的 <C>&amp;</C>{" "}
            或一个多余的引号都会让整张图片无法绘制。
          </Item>
          <Item>
            <strong>没有 viewBox。</strong>没有 <C>viewBox</C>{" "}
            时，SVG 无法把内容缩放到预览框中，所以图形会以其自身尺寸显示或被裁切。请添加一个与坐标系匹配的{" "}
            <C>viewBox</C>，例如 24 像素图标使用 <C>viewBox=&quot;0 0 24 24&quot;</C>。
          </Item>
          <Item>
            <strong>图形超出 viewBox。</strong>坐标落在 <C>viewBox</C> 之外的形状会被裁切。
          </Item>
          <Item>
            <strong>currentColor 填充。</strong>使用 <C>fill=&quot;currentColor&quot;</C>{" "}
            的图标从周围文本获取颜色，而图片没有周围文本，所以它们会渲染成黑色。
          </Item>
        </List>
        <Pre label="一个最小的有效 SVG">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          元素和属性定义在 <Ext href="https://www.w3.org/TR/SVG2/">SVG 2 规范</Ext> 中；{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            MDN 上的 viewBox 参考
          </Ext>{" "}
          解释了坐标系。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          预览是在你的浏览器中由 data URL 构建的。SVG 不会被上传，不会被存储，也没有分享链接，所以内部图标和未发布的图稿都会留在你的电脑上。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="image-base64" locale="zh-Hans">图片转 Base64</ToolLink>：把图片文件转换为 data URL。
          </Item>
          <Item>
            <ToolLink id="favicon-generator" locale="zh-Hans">favicon 生成器</ToolLink>：创建网站图标。
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="zh-Hans">XML 格式化工具</ToolLink>：缩进 SVG 标记并检查它是否格式良好。
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="zh-Hans">颜色转换器</ToolLink>：处理填充色和描边色。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何预览 SVG 代码？",
      answer:
        "把 SVG 标记粘贴到“SVG 代码”字段中。只要文本包含 <svg> 标签，预览就会出现，同时显示一份高亮的代码及其大小。",
    },
    {
      question: "在这里打开来源不明的 SVG 安全吗？",
      answer:
        "安全。预览以图片形式渲染，浏览器不会在 SVG 图片中运行脚本或事件处理器，也不会加载外部资源。文件也不会被上传到任何地方。",
    },
    {
      question: "为什么我的 SVG 不显示？",
      answer:
        "常见原因有：XML 格式错误（例如未闭合的标签或未转义的 & 符号）、缺少 <svg> 标签，或者缺少 viewBox，导致图形无法缩放到预览框中。",
    },
    {
      question: "为什么我的图标渲染成黑色？",
      answer:
        "它可能使用了 fill=\"currentColor\"，从周围文本获取颜色。作为图片显示的 SVG 没有周围文本的颜色，所以会回退为黑色。",
    },
  ],
};
