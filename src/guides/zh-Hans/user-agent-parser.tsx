import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Windows 上的 Chrome 120", "Chrome 120.0.0.0", "Windows 10/11", "桌面设备", "Blink 120.0.0.0"],
  ["Windows 上的 Edge 120", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "桌面设备", "Blink 120.0.0.0"],
  ["Windows 上的 Opera 106", "Opera 106.0.0.0", "Windows 10/11", "桌面设备", "Blink 120.0.0.0"],
  ["Mac 上的 Safari 17", "Safari 17.2", "macOS 10.15.7", "桌面设备", "WebKit 605.1"],
  ["Ubuntu 上的 Firefox 121", "Firefox 121.0", "Ubuntu", "桌面设备", "Gecko 121.0"],
  ["iPhone 上的 Safari", "Safari 17.0", "iOS 17.0", "手机、Apple、iPhone", "WebKit 605.1"],
  ["iPad 上的 Safari", "Safari 17.2", "iOS 17.2", "平板、Apple、iPad", "WebKit 605.1"],
  ["iPhone 上的 Chrome", "Chrome 120.0.6099.119", "iOS 17.2", "手机、Apple、iPhone", "WebKit 605.1"],
  ["Samsung Galaxy S9 上的 Chrome", "Chrome 74.0.3729.157", "Android 9", "手机、Samsung、SM-G960F", "Blink 74.0.3729.157"],
  ["Android 平板上的 Chrome", "Chrome 120.0.0.0", "Android 13", "平板", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "桌面设备", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "未知", "未知", "桌面设备", "未知"],
];

export const guide: ToolGuide = {
  heading: "User-Agent 字符串解析器",
  features: [
    "浏览器名称和版本：Chrome、Edge、Firefox、Safari、Opera 和 Internet Explorer",
    "操作系统及版本：Windows、macOS、Android、iOS、各种 Linux 发行版和 Chrome OS",
    "设备类型（桌面设备、手机、平板、智能电视），字符串中带有厂商和型号时一并显示",
    "渲染引擎及版本：Blink、WebKit、Gecko、Trident 和 Presto",
    "一键解析你自己浏览器的 User-Agent",
    "提供可直接试用的示例字符串",
  ],
  body: (
    <>
      <Section title="解析 User-Agent 字符串">
        <P>
          把字符串粘贴到 <strong>User-Agent 字符串</strong> 中并点击{" "}
          <strong>解析 User-Agent</strong>，或者点击 <strong>解析我的 User-Agent</strong>{" "}
          来填入并解析你自己浏览器上报的字符串，它显示在工具顶部。<strong>示例 User-Agent</strong>{" "}
          下的三个按钮（<strong>Windows 上的 Chrome</strong>、<strong>iPhone 上的 Safari</strong>、
          <strong>macOS 上的 Chrome</strong>）会载入并解析一个示例字符串。结果分为四个框：
        </P>
        <List>
          <Item>
            <strong>浏览器</strong>：名称和版本。
          </Item>
          <Item>
            <strong>操作系统</strong>：名称和版本。
          </Item>
          <Item>
            <strong>设备</strong>：类型、厂商和型号。
          </Item>
          <Item>
            <strong>渲染引擎</strong>：名称和版本。
          </Item>
        </List>
        <P>
          解析器找不到的字段，名称显示为 <strong>未知</strong>，版本、厂商和型号显示为{" "}
          <strong>N/A</strong>。解析通过一组字符串检查在你的浏览器中完成；你粘贴的文本不会被发送到任何地方。
        </P>
      </Section>

      <Section title="User-Agent 字符串包含什么">
        <P>
          浏览器在 <C>User-Agent</C> 请求头中发送这个字符串，它在{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext>{" "}
          中被定义为一串产品标记，可附带括号内的注释。实际上，出于历史兼容性的原因，几乎所有浏览器都以{" "}
          <C>Mozilla/5.0</C> 开头，然后列出平台以及它希望被当作的引擎：
        </P>
        <Pre label="Windows 上的 Chrome 120">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          Chrome 在这里提到了 WebKit、KHTML、Gecko 和 Safari，但只有 <C>Chrome/120.0.0.0</C>{" "}
          指明了真正的浏览器。这就是解析器要按固定顺序检查标记的原因：Edge 和 Opera 的字符串中也包含 Chrome 标记，Chrome 的字符串中也包含 Safari 标记，所以要先检查 Edge 和 Opera，再检查 Chrome，然后才是 Safari。
        </P>
        <Table
          caption="常见 User-Agent 字符串的解析结果"
          head={["字符串", "浏览器", "操作系统", "设备", "引擎"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="解析器如何判断">
        <List>
          <Item>
            <strong>浏览器</strong>：按以下顺序检查：<C>Firefox/</C> 或 <C>FxiOS/</C>、
            <C>Edg/</C>（以及 <C>EdgA/</C> 和 <C>EdgiOS/</C>）、<C>OPR/</C> 或 <C>Opera/</C>、
            <C>CriOS/</C> 或 <C>Chrome/</C>、<C>Safari/</C>（版本取自{" "}
            <C>Version/</C>），最后是 <C>MSIE</C> 或 <C>Trident/</C>。第一个匹配的结果胜出，所以 Opera 会被识别为 Opera，并带上它的 <C>OPR/</C> 版本，而不是被识别为 Chrome。
          </Item>
          <Item>
            <strong>Windows</strong>：NT 版本会映射到对应的发行版本。<C>Windows NT 10.0</C>{" "}
            显示为 <C>10/11</C>，因为 Windows 11 仍然发送 10.0；6.3 是 8.1，6.2 是 8，6.1 是 7。
          </Item>
          <Item>
            <strong>Apple 移动设备</strong>：包含 <C>iPhone</C>、<C>iPad</C> 或{" "}
            <C>iPod</C> 的字符串是 iOS，版本从 <C>OS 17_2</C> 中读取为 17.2。这些字符串还包含{" "}
            <C>like Mac OS X</C>，所以要在 macOS 之前检查。
          </Item>
          <Item>
            <strong>其他系统</strong>：<C>Mac OS X 10_15_7</C> 会变成 macOS 10.15.7，Android 版本从{" "}
            <C>Android</C> 之后读取，提到 Ubuntu、Fedora 或 Debian 的 Linux 字符串会显示对应的发行版。
            <C>CrOS</C> 是 Chrome OS。
          </Item>
          <Item>
            <strong>设备</strong>：<C>iPad</C> 是平板，<C>iPhone</C> 和 <C>iPod</C>{" "}
            是手机，厂商都是 Apple。<C>TV</C> 是智能电视。<C>Android</C> 字符串包含{" "}
            <C>Mobile</C> 时是手机，不包含时是平板，Android 浏览器正是这样区分两者的。其他字符串包含{" "}
            <C>Mobile</C> 时是手机，包含 <C>Tablet</C> 时是平板，其余一律是桌面设备。对于 Android，型号是{" "}
            <C>Build/</C> 之前的文本；以 <C>SM-</C> 开头或包含 Pixel、Xiaomi 或 Redmi 的型号，厂商分别为 Samsung、Google 或 Xiaomi。
          </Item>
          <Item>
            <strong>引擎</strong>：iPhone、iPad 和 iPod 上的所有浏览器都是 WebKit，因为 Apple 要求如此。在其他平台上，
            <C>Gecko/</C> 是 Gecko，版本取自 <C>rv:</C>；<C>Chrome/</C> 标记表示 Blink（Chrome、Edge、Opera 及其他 Chromium 浏览器），版本为 Chromium 版本；其他任何 <C>AppleWebKit/</C>{" "}
            字符串，例如 Mac 上的 Safari，都是 WebKit。Trident 和 Presto 对应旧版的 Internet Explorer 和 Opera。
          </Item>
        </List>
      </Section>

      <Section title="User-Agent 解析的局限">
        <P>
          User-Agent 字符串是自行上报的，很容易修改，而且充斥着兼容性标记，所以任何只依赖字符串本身的解析器都会在某些情况下出错。了解这些情况有助于你理解本工具的结果：
        </P>
        <List>
          <Item>
            iPadOS 上的 Safari 默认发送桌面 Mac 的字符串，任何解析器都无法把它与 Mac 区分开，所以它会显示为 macOS 和桌面设备。只有写明 <C>iPad</C> 的字符串才会被识别为 iPad。
          </Item>
          <Item>
            Android 平板是通过缺少 <C>Mobile</C> 标记来识别的，所以在手机上省略了这个标记的 Android 应用或浏览器会被识别为平板。
          </Item>
          <Item>
            除 Edge 和 Opera 之外的 Chromium 浏览器都会被识别为 Chrome：Samsung Internet 显示为带 Chromium 版本的 Chrome，而 Brave 和 Vivaldi 则有意发送普通的 Chrome 字符串。
          </Item>
          <Item>
            爬虫和命令行客户端，例如 <C>curl/8.4.0</C> 或 Googlebot，无法被识别：所有字段都是未知，设备类型回退为桌面设备。
          </Item>
        </List>
        <P>
          Chromium 浏览器还会{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">精简这个字符串</Ext>：次版本号始终为{" "}
          <C>0.0.0</C>，macOS 固定为 <C>10_15_7</C>，Windows 固定为 <C>NT 10.0</C>，Android 固定为版本 10、型号为{" "}
          <C>K</C>。因此像 <C>Linux; Android 10; K</C> 这样精简后的 Android 字符串，无论实际是什么手机，都会被解析为 Android 10，没有厂商和型号。要获取准确的平台和型号数据，Chromium 提供了{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>{" "}
          （<C>Sec-CH-UA-*</C> 请求头和 <C>navigator.userAgentData</C>）；Firefox 和 Safari 不支持它们。
        </P>
        <P>
          要判断功能是否受支持，请直接检测该功能本身，而不是浏览器名称，正如{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            MDN 所建议的
          </Ext>
          。User-Agent 解析请留给数据分析、日志和调试使用。
        </P>
      </Section>

      <Section title="相关工具">
        <P>
          要查询服务器随响应返回的状态码，请使用{" "}
          <ToolLink id="http-status" locale="zh-Hans">HTTP 状态码参考</ToolLink>。要解码访问日志中经过百分号编码的字符串，请使用{" "}
          <ToolLink id="url-encoder" locale="zh-Hans">URL 编码器/解码器</ToolLink>；要用正则表达式匹配一组 User-Agent 字符串，请使用{" "}
          <ToolLink id="regex-tester" locale="zh-Hans">正则表达式测试器</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "什么是 User-Agent 字符串？",
      answer:
        "它是 User-Agent HTTP 请求头的值，浏览器和其他客户端在每个请求中都会发送它，用来标识软件、版本及其运行的平台。服务器用它来做数据分析、记录日志，有时也用来提供不同的内容。",
    },
    {
      question: "如何查看我浏览器的 User-Agent？",
      answer:
        "打开解析器：你浏览器的字符串显示在工具顶部，点击“解析我的 User-Agent”会把它拆分为浏览器、操作系统、设备和引擎。在代码中，navigator.userAgent 返回的也是同一个字符串。",
    },
    {
      question: "为什么我的 Windows 11 电脑显示为 Windows 10/11？",
      answer:
        "Windows 11 上的浏览器在 User-Agent 字符串中仍然发送 Windows NT 10.0，与 Windows 10 相同，所以无法通过字符串区分两者。Chromium 浏览器会通过 Sec-CH-UA-Platform-Version 客户端提示提供真实版本。",
    },
    {
      question: "为什么 Chrome 的字符串写着 AppleWebKit，引擎却显示为 Blink？",
      answer:
        "Chrome 的引擎是 Blink，它是 WebKit 的一个分支，但出于兼容性考虑，它的 User-Agent 字符串中仍然包含 AppleWebKit/537.36。解析器把 Chrome/ 标记视为 Blink，所以 Chrome、Edge 和 Opera 都显示为 Blink 和 Chromium 版本。在 iPhone 或 iPad 上，包括 Chrome 在内的所有浏览器都必须使用 WebKit，所以它们显示为 WebKit。",
    },
    {
      question: "我粘贴的 User-Agent 会被发送到服务器吗？",
      answer:
        "不会。字符串在你的浏览器中解析，永远不会离开当前页面。",
    },
  ],
};
