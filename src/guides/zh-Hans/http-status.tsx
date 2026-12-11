import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below are asserted against the tool in
// src/tools/__tests__/http-status-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTTP 状态码：可搜索的参考手册",
  features: [
    "从 100 到 511 共 62 个 HTTP 状态码及其原因短语",
    "按代码、名称或描述搜索",
    "按类别筛选：1xx、2xx、3xx、4xx 和 5xx",
    "点击即可查看每个状态码的简短描述",
  ],
  body: (
    <>
      <Section title="查询 HTTP 状态码">
        <P>
          在 <strong>搜索状态码</strong> 中输入内容来缩小列表范围，或者使用 <strong>按类别筛选</strong>{" "}
          按钮只显示某一类。计数器会显示匹配的状态码数量，例如 <strong>显示 62 个状态码中的 10 个</strong>。点击某个状态码会展开它的描述，再次点击则会折叠。<strong>重置筛选</strong>{" "}
          会清除搜索内容和类别。
        </P>
        <P>搜索会匹配状态码、原因短语（与服务器发送的一样保持英文）或描述中的任意部分：</P>
        <Table
          caption="搜索示例及其返回的状态码"
          head={["搜索", "匹配结果"]}
          rows={[
            [<C key="q">40</C>, "400 到 409（10 个状态码）"],
            [<C key="q">5</C>, "所有包含 5 的状态码：205、305、405、415、425、451，以及 500 到 511 的全部 11 个状态码"],
            [<C key="q">auth</C>, "203、401、407 和 511"],
            [<C key="q">redirect</C>, "307 和 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          由于描述是作为纯文本搜索的，一个短词可能会匹配到更长词语中的一部分：<C>代理</C> 会找到 305 Use Proxy 和 407 Proxy Authentication Required，也会找到 300，因为它的描述中包含“用户代理”。查询内容前后的空格会被忽略，所以粘贴的 <C> 404 </C> 仍然能找到 404。
        </P>
      </Section>

      <Section title="五种状态类别">
        <P>
          状态码的第一位数字就是它的类别。
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, section 15</Ext>{" "}
          定义了这五种类别以及大部分状态码。客户端收到它不认识的状态码时，必须把它当作同一类别中的 x00 状态码来处理，因此未知的 4xx 会按 400 处理。
        </P>
        <Table
          caption="HTTP 状态类别"
          head={["类别", "含义", "工具中的状态码数量"]}
          rows={[
            ["1xx 信息", "临时响应；最终响应随后到来", "4"],
            ["2xx 成功", "请求已被接收、理解并接受", "10"],
            ["3xx 重定向", "客户端必须再执行一步，通常是跟随 Location", "8"],
            ["4xx 客户端错误", "请求有误或不被允许", "29"],
            ["5xx 服务器错误", "服务器在处理一个看似有效的请求时失败了", "11"],
          ]}
        />
        <P>
          有几个状态码来自其他 RFC：102、207、208、423、424、507 和 508 来自 WebDAV 及其扩展，103 来自 RFC 8297，425 来自 RFC 8470，428、429、431 和 511 来自 RFC 6585。
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            IANA 状态码注册表
          </Ext>{" "}
          列出了所有已注册的状态码及定义它们的文档。
        </P>
      </Section>

      <Section title="容易混淆的状态码">
        <List>
          <Item>
            <strong>401 与 403。</strong>401 表示请求没有有效的凭据，并会附带 <C>WWW-Authenticate</C>{" "}
            头；登录可能会解决问题。403 表示服务器知道你是谁（或者并不在意），但仍然拒绝。
          </Item>
          <Item>
            <strong>301 和 302 与 308 和 307。</strong>这四个都是重定向。对于 301 和 302，客户端在跟随重定向时可以把 POST 改为 GET；308（永久）和 307（临时）则要求使用相同的方法和请求体。303 的含义始终是“用 GET 获取结果”。
          </Item>
          <Item>
            <strong>400 与 422。</strong>400 用于服务器无法解析的请求。422 用于格式正确、但内容未通过校验的请求，例如缺少必填字段的 JSON 请求体。
          </Item>
          <Item>
            <strong>404 与 410。</strong>404 表示目前那里什么也没有。410 表示它是被有意删除的，并且不会再回来，这样缓存和爬虫就可以把它移除。
          </Item>
          <Item>
            <strong>502、503 和 504。</strong>502 和 504 来自网关或代理：上游返回了无效的响应（502），或者没有及时响应（504）。503 表示服务本身过载或正在维护，通常会附带 <C>Retry-After</C>{" "}
            头。
          </Item>
          <Item>
            <strong>304 Not Modified</strong> 并不是错误。它是对条件请求（<C>If-None-Match</C> 或{" "}
            <C>If-Modified-Since</C>）的应答，告诉客户端使用它缓存的副本。
          </Item>
        </List>
      </Section>

      <Section title="RFC 9110 中的名称">
        <P>
          原因短语遵循 RFC 9110。其中有两个与许多服务器和框架仍在发送的短语不同，已被重新命名，工具会在新名称旁边显示旧名称。两个名称都可以搜索，所以 <C>payload</C> 和 <C>Content Too Large</C> 都能找到 413：
        </P>
        <Table
          caption="RFC 9110 中重新命名的原因短语"
          head={["状态码", "RFC 9110 中的名称", "旧名称"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          工具把 418 列为 I&apos;m a Teapot，它出自愚人节 RFC 2324；RFC 9110 把 418 标记为 (Unused) 并保留。无论如何，原因短语只是提示性的：客户端依据的是数字，而 HTTP/2 和 HTTP/3 根本不发送原因短语。列表中没有 306（未使用），也没有 nginx 499 或 Cloudflare 52x 系列这样的厂商自定义状态码，它们不在 IANA 注册表中。
        </P>
      </Section>

      <Section title="检查某个 URL 的状态码">
        <P>本参考手册不会发起请求。要查看服务器实际返回的内容，请使用 curl 或你自己的代码：</P>
        <Pre label="Shell（curl）">{`
# Print only the status code
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com

# Show the status line and response headers
curl -sI https://example.com
`}</Pre>
        <Pre label="JavaScript（fetch）">{`
const res = await fetch("https://example.com/api/items");
console.log(res.status, res.ok); // ok is true for 200-299
`}</Pre>
        <P>
          注意，<C>fetch</C> 在遇到 4xx 或 5xx 响应时不会抛出异常；它只会在网络错误时 reject，所以请自己检查{" "}
          <C>res.ok</C> 或 <C>res.status</C>。
        </P>
      </Section>

      <Section title="隐私与相关工具">
        <P>
          列表随页面一起提供，搜索和筛选都在你的浏览器中运行。你输入的任何内容都不会被发送到任何地方。调试 API 响应时，
          <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink> 能让响应体易于阅读，
          <ToolLink id="jwt-decoder" locale="zh-Hans">JWT 解码器</ToolLink> 可以帮你排查由令牌过期导致的 401，而{" "}
          <ToolLink id="url-encoder" locale="zh-Hans">URL 编码器/解码器</ToolLink> 可以修复由查询字符串中未转义字符导致的 400 错误。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "401 和 403 有什么区别？",
      answer:
        "401 Unauthorized 表示请求没有有效的凭据，服务器会发送 WWW-Authenticate 头，以便客户端进行身份验证。403 Forbidden 表示服务器理解了请求但拒绝执行，再次发送凭据也不会改变结果。",
    },
    {
      question: "永久重定向应该用 301 还是 308？",
      answer:
        "两者都是永久重定向。使用 301 时，客户端在跟随重定向时可能把 POST 改为 GET。308 要求客户端重复相同的方法和请求体，所以接收 POST、PUT 或 DELETE 的 API 端点应使用 308，普通页面迁移则使用 301。",
    },
    {
      question: "API 什么时候应该返回 422 而不是 400？",
      answer:
        "当请求无法解析时返回 400，例如 JSON 损坏或请求头格式错误。当请求格式正确但内容无效时返回 422，例如缺少必填字段或某个值超出范围。",
    },
    {
      question: "502、503 和 504 有什么区别？",
      answer:
        "502 Bad Gateway 和 504 Gateway Timeout 来自代理或负载均衡器：上游服务器返回了无效的响应（502），或者没有及时响应（504）。503 Service Unavailable 表示服务本身暂时无法处理请求，例如正在维护或过载。",
    },
    {
      question: "为什么我在列表中找不到某个状态码？",
      answer:
        "列表包含从 100 到 511 的 62 个状态码，全部取自 IANA 注册表。nginx 499 或 Cloudflare 520 到 527 这样的厂商自定义状态码没有注册，因此不包括在内。在 RFC 9110 中重新命名的状态码用任一名称都能找到：Payload Too Large 和 Content Too Large 都能找到 413。",
    },
  ],
};
