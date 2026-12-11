import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

// The example token, its decoded parts and every error message below are asserted in
// src/tools/__tests__/jwt-decoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JWT 解码器：读取 JSON Web Token 的 header 和 payload",
  features: [
    "粘贴 JWT 后立即解码",
    "header 和 payload 以格式化的 JSON 显示，并带有复制按钮",
    "iat、exp 和 nbf 时间戳以本地时间的日期显示",
    "显示原始的 Base64url 片段和签名",
    "对格式错误的 token 给出清晰的错误提示",
    "在浏览器中运行，token 绝不会被发送到任何地方",
  ],
  body: (
    <>
      <Section title="解码 JWT">
        <P>
          把 token 粘贴到 <strong>JWT 令牌</strong> 中。无需点击任何按钮，它会立即被解码，并显示在三个面板中：
        </P>
        <List>
          <Item>
            <strong>头部</strong>：编码后的片段和解码后的 JSON，通常包含签名算法（<C>alg</C>）和类型（
            <C>typ</C>）。
          </Item>
          <Item>
            <strong>载荷</strong>：编码后的片段、以 JSON 显示的解码后声明，以及一个{" "}
            <strong>时间戳声明</strong> 列表，它会把 <C>iat</C>、<C>exp</C> 和 <C>nbf</C>{" "}
            转换为可读的日期，使用浏览器的本地时区和格式。
          </Item>
          <Item>
            <strong>签名</strong>：第三个片段，与它在 token 中的样子一致。
          </Item>
        </List>
        <Pre label="JWT 令牌">{exampleJwt}</Pre>
        <Pre label="头部，解码后">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="载荷，解码后">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          这里的 <C>iat</C> 是 1516239022，即 2018-01-18 01:30:22 UTC；时间戳声明列表会以你自己的时区把它显示为{" "}
          <strong>签发时间（iat）</strong>。
        </P>
      </Section>

      <Section title="JWT 的结构">
        <P>
          JSON Web Token 由 <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>{" "}
          定义，是用点分隔的三个 Base64url 片段：<C>header.payload.signature</C>。header 和 payload 都是 JSON 对象。签名按照{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature（RFC 7515）</Ext>
          ，使用 header 中指定的算法，对前两个片段计算得出。Base64url 就是用 <C>-</C> 和 <C>_</C> 代替{" "}
          <C>+</C> 和 <C>/</C>、并去掉 <C>=</C> 填充的 Base64；解码器在解码前会先补回填充。
        </P>
        <Table
          caption="已注册的 JWT 声明"
          head={["声明", "名称", "含义"]}
          rows={[
            [<C key="c">iss</C>, "签发者（Issuer）", "创建并签名该 token 的一方"],
            [<C key="c">sub</C>, "主题（Subject）", "token 所描述的对象，通常是用户 ID"],
            [<C key="c">aud</C>, "受众（Audience）", "token 面向的服务"],
            [<C key="c">exp</C>, "过期时间（Expiration time）", "以 Unix 秒表示，超过此时间后必须拒绝该 token"],
            [<C key="c">nbf</C>, "生效时间（Not before）", "以 Unix 秒表示，早于此时间时必须拒绝该 token"],
            [<C key="c">iat</C>, "签发时间（Issued at）", "以 Unix 秒表示的 token 创建时间"],
            [<C key="c">jti</C>, "JWT ID", "唯一 ID，用于检测重放"],
          ]}
        />
        <P>
          这三个时间声明的单位是秒，而不是毫秒。要手动检查某个值，可以把它粘贴到{" "}
          <ToolLink id="epoch-converter" locale="zh-Hans">Epoch 时间戳转换器</ToolLink> 中。
        </P>
      </Section>

      <Section title="解码不等于验证">
        <P>
          本工具只做解码。它不检查签名，也不会把 <C>exp</C> 或 <C>nbf</C>{" "}
          与当前时间比较，所以伪造或过期的 token 解码起来和有效的 token 一样顺利。任何持有 token 的人都可以用同样的方式读取它的 payload，这意味着：
        </P>
        <List>
          <Item>
            除非 token 同时经过加密（JWE），否则绝不要在 JWT payload 中放入机密、密码或敏感的个人数据。
          </Item>
          <Item>
            在服务器上，未经由持续维护的库验证签名之前，绝不要信任其中的声明，并且要固定你接受的算法。带有{" "}
            <C>{`"alg": "none"`}</C> 或意外算法的 token 必须被拒绝。
          </Item>
          <Item>
            每次请求都要检查 <C>exp</C>、<C>nbf</C>、<C>iss</C> 和 <C>aud</C>。JWT 当前最佳实践{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext> 列出了常见的攻击方式。
          </Item>
        </List>
      </Section>

      <Section title="错误信息和常见陷阱">
        <Table
          caption="解码器错误及其常见原因"
          head={["信息", "常见原因"]}
          rows={[
            [
              <C key="m">无效的 JWT 格式。JWT 必须由点分隔的 3 个部分组成。</C>,
              "只复制了 token 的一部分，或者它是加密的 JWE token（有 5 个部分）",
            ],
            [
              <C key="m">无效的 base64 编码</C>,
              "token 仍带有 Authorization header 中的 Bearer 前缀，或者某个片段被截断了",
            ],
            [<C key="m">头部中的 JSON 无效</C>, "第一个片段能够解码，但结果不是 JSON"],
            [<C key="m">载荷中的 JSON 无效</C>, "第二个片段能够解码，但结果不是 JSON"],
          ]}
        />
        <P>
          只粘贴 token 本身：复制 header 中 <C>Bearer </C> 后面的部分，而不是整个 header 值。空签名（例如以点结尾的不安全 token）也会被接受，并显示为空。
        </P>
        <P>
          header 和 payload 按照{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>{" "}
          的要求以 UTF-8 读取，所以带重音字母、其他文字或 emoji 的声明会按原样显示：包含{" "}
          <C>{`"name": "José Müller"`}</C> 的 payload 会显示为 <C>José Müller</C>。
        </P>
      </Section>

      <Section title="默认保护隐私">
        <P>
          JWT 通常是一个有效的凭证：持有它的人在它过期之前都可以以该用户的身份行事。本解码器完全在你的浏览器中运行。token 不会被发送到服务器，不会被记录，也不会被存储，而且没有分享链接。尽管如此，仍请尽量使用测试 token 或已过期的 token，并像对待密码一样对待粘贴进来的生产环境 token。
        </P>
      </Section>

      <Section title="相关工具">
        <List>
          <Item>
            <ToolLink id="base64-text" locale="zh-Hans">Base64 文本</ToolLink>，用于处理单个片段。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>，用于查看较大的 payload。
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="zh-Hans">Epoch 时间戳转换器</ToolLink>，用于{" "}
            <C>exp</C>、<C>iat</C> 和 <C>nbf</C> 的值。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何解码 JWT？",
      answer:
        "把 token 粘贴到“JWT 令牌”字段中。header 和 payload 会立即以格式化的 JSON 显示，iat、exp 和 nbf 也会以本地时间的日期显示。",
    },
    {
      question: "这个工具会验证 JWT 签名吗？",
      answer:
        "不会。它只解码 header 和 payload，并显示签名片段。在信任任何声明之前，请在服务器上用 JWT 库和正确的密钥验证 token。",
    },
    {
      question: "把 JWT 粘贴到这里安全吗？",
      answer:
        "token 在你的浏览器中解码，不会被发送到服务器，也不会被存储。但 JWT 仍然是凭证，所以请尽量使用测试 token 或已过期的 token，绝不要分享有效的 token。",
    },
    {
      question: "为什么我看到“无效的 base64 编码”？",
      answer:
        "通常是输入中仍带有 Authorization header 中的 Bearer 前缀，或者复制时 token 被截断了。只粘贴用点分隔的三个片段即可。",
    },
    {
      question: "exp、iat 和 nbf 是什么意思？",
      answer:
        "它们都是以秒为单位的 Unix 时间戳：exp 是 token 的过期时间，iat 是签发时间，nbf 是生效时间，早于这个时间 token 无效。",
    },
  ],
};
