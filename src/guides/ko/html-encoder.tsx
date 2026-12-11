import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML 엔티티 인코더 및 디코더",
  features: [
    "& < > \" ' /를 HTML 엔티티로 이스케이프",
    "같은 엔티티와 &apos;를 한 번에 한 겹씩 문자로 디코딩",
    "편집 가능한 상자 두 개로 양방향 인코딩 및 디코딩",
    "비ASCII 텍스트는 그대로 유지",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="HTML 엔티티 인코딩 또는 디코딩하기">
        <P>
          이 도구에는 상자가 두 개 있습니다. <strong>일반 텍스트</strong>에 입력하거나 붙여 넣고{" "}
          <strong>인코딩</strong>을 누르면 <strong>HTML 인코딩된 텍스트</strong>에 이스케이프된
          버전이 채워집니다. 이스케이프된 텍스트를 아래 상자에 붙여 넣고{" "}
          <strong>디코딩</strong>을 누르면 위 상자에 원래 문자가 돌아옵니다. 두 상자 모두 계속
          편집할 수 있어 왔다 갔다 할 수 있으며, <strong>초기화</strong>는 두 상자를 모두
          지웁니다.
        </P>
        <Pre label="일반 텍스트">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="HTML 인코딩된 텍스트">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          인코딩된 버전을 페이지에 붙여 넣으면 링크가 만들어지는 대신 마크업이 텍스트로
          표시됩니다. 문서가 HTML 소스를 보여 주는 방법이자, 템플릿이 사용자 입력이 태그로
          바뀌지 않게 막는 방법입니다.
        </P>
      </Section>

      <Section title="인코딩되는 문자">
        <Table
          caption="인코더가 치환하는 문자"
          head={["문자", "엔티티", "중요한 이유"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "모든 엔티티의 시작 문자이므로 문자 그대로의 &는 가장 먼저 이스케이프해야 함"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "태그를 시작함"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "태그를 끝냄"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "큰따옴표로 감싼 속성 값을 끝냄"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "작은따옴표로 감싼 속성 값을 끝냄"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "HTML에서 필수는 아니며, 추가 예방 차원에서 이스케이프함 (무해함)"],
          ]}
        />
        <P>
          그 밖의 모든 문자는 악센트가 붙은 글자, 기호, 이모지를 포함해 그대로 통과합니다.{" "}
          <C>café © 2024 →</C>는 정확히 그대로 남습니다. 오늘날 거의 모든 페이지가 그렇듯
          UTF-8로 제공되는 페이지라면 이것이 올바른 동작입니다. 이 도구는 문자를{" "}
          <C>{"&copy;"}</C>나 <C>{"&eacute;"}</C> 같은 이름 있는 엔티티로 바꾸지 않습니다.
        </P>
        <P>
          문자 참조라고도 하는 엔티티의 규칙은{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          에 있습니다.
        </P>
      </Section>

      <Section title="디코딩이 이해하는 것">
        <P>
          디코딩은 인코더가 만드는 엔티티와 <C>{"&apos;"}</C>를 정확히 되돌립니다.{" "}
          <C>{"&amp;"}</C>, <C>{"&lt;"}</C>, <C>{"&gt;"}</C>, <C>{"&quot;"}</C>, <C>{"&#39;"}</C>,{" "}
          <C>{"&#x2F;"}</C>, <C>{"&apos;"}</C>입니다. 그래서{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C>는{" "}
          <C>{"<p>Fish & Chips</p>"}</C>가 됩니다.
        </P>
        <P>완전한 HTML 엔티티 디코더는 아닙니다. 다음은 그대로 남습니다.</P>
        <List>
          <Item>
            <C>{"&copy;"}</C>, <C>{"&nbsp;"}</C>, <C>{"&eacute;"}</C> 같은 그 밖의 이름 있는
            엔티티.
          </Item>
          <Item>
            <C>{"&#60;"}</C>, <C>{"&#x27;"}</C>, 소문자 <C>{"&#x2f;"}</C>처럼 다른 표기의 숫자
            참조.
          </Item>
          <Item>
            <C>{"&QUOT;"}</C>처럼 대소문자가 다른 엔티티.
          </Item>
        </List>
        <P>
          디코딩은 이스케이프를 정확히 한 겹만 제거하므로 인코딩의 역연산입니다. 두 번
          이스케이프된 텍스트 <C>{"&amp;lt;b&amp;gt;"}</C>는 <C>{"&lt;b&gt;"}</C>가 되고, 그
          결과를 다시 디코딩하면 <C>{"<b>"}</C>가 됩니다. 덕분에 값이 몇 번 이스케이프되었는지
          쉽게 알 수 있습니다. 모든 문자의 숫자 참조는{" "}
          <ToolLink id="unicode-escape" locale="ko">Unicode 이스케이프 인코더</ToolLink>의 HTML
          모드가 <C>{"&#x...;"}</C>와 <C>{"&#...;"}</C> 형식을 디코딩합니다.
        </P>
      </Section>

      <Section title="이스케이프와 XSS">
        <P>
          크로스 사이트 스크립팅(XSS)은 사용자 입력이 마크업으로 페이지에 들어갈 때 발생합니다.
          입력을 인코딩하면 <C>{"<script>alert(1)</script>"}</C>가{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>로 바뀌고, 브라우저는 이를
          텍스트로 표시할 뿐 실행하지 않습니다.
        </P>
        <P>
          이런 이스케이프는 두 곳을 보호합니다. 태그 사이의 텍스트, 그리고 따옴표 안의 속성
          값입니다. <C>{"<script>"}</C> 블록, <C>onclick</C> 같은 이벤트 핸들러, URL
          (<C>javascript:</C> 링크에는 특수 문자가 전혀 필요 없습니다), CSS, 따옴표 없는 속성
          안에서는 입력을 안전하게 만들어 주지 않습니다.{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>
          가 맥락별 규칙을 다룹니다.
        </P>
        <P>
          애플리케이션 코드에서는 프레임워크가 해 주는 이스케이프를 우선 사용하세요. React,
          Vue, Angular, Svelte와 대부분의 서버 템플릿 엔진은 보간된 값을 기본적으로
          이스케이프합니다. 이 도구는 문서에 HTML 예시를 쓰거나, CMS 필드에 넣을 코드 조각을
          준비하거나, 값이 이스케이프되면 어떻게 보이는지 확인하는 등 일회성 작업에 사용하세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          인코딩과 디코딩은 브라우저에서 이루어지는 단순한 텍스트 치환입니다. 이 도구는
          네트워크로 아무것도 보내지 않고 아무것도 저장하지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="ko">URL 인코더/디코더</ToolLink>: URL이나 쿼리
            문자열에 넣는 값용.
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="ko">이스케이프 / 이스케이프 해제</ToolLink>: 문자열
            리터럴처럼 <C>{"\\n"}</C>, <C>{'\\"'}</C> 같은 백슬래시 시퀀스로 문자열을
            이스케이프하고 해제.
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="ko">HTML 포매터</ToolLink>: 이스케이프하기 전에
            마크업 들여쓰기.
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="ko">Markdown을 HTML로 변환</ToolLink>: 처음부터
            마크업 만들기.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "HTML 특수 문자는 어떻게 이스케이프하나요?",
      answer:
        "텍스트를 일반 텍스트에 붙여 넣고 인코딩을 누르세요. & < > \" ' / 문자가 &amp; &lt; &gt; &quot; &#39; &#x2F;로 치환되고, 나머지는 모두 그대로 남습니다.",
    },
    {
      question: "HTML 엔티티는 어떻게 디코딩하나요?",
      answer:
        "인코딩된 텍스트를 HTML 인코딩된 텍스트에 붙여 넣고 디코딩을 누르세요. &amp; &lt; &gt; &quot; &#39; &#x2F; &apos;를 디코딩합니다. &copy;나 &#60; 같은 그 밖의 이름 있는 엔티티와 숫자 엔티티는 그대로 남습니다.",
    },
    {
      question: "HTML 인코딩으로 XSS를 막을 수 있나요?",
      answer:
        "태그 사이의 텍스트와 따옴표로 감싼 속성 값에서는 XSS를 막습니다. 스크립트 블록, 이벤트 핸들러 속성, URL, CSS, 따옴표 없는 속성 안에서는 충분하지 않으며, 각각 고유한 인코딩이나 검증이 필요합니다.",
    },
    {
      question: "악센트가 붙은 글자와 이모지는 왜 인코딩되지 않나요?",
      answer:
        "HTML에서 특별한 의미가 없기 때문입니다. UTF-8로 제공되는 페이지에서는 그대로 나타날 수 있으므로, 이 도구는 마크업을 바꿀 수 있는 문자만 이스케이프합니다.",
    },
  ],
};
