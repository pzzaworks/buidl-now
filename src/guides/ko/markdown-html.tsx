import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown을 HTML로, HTML을 다시 Markdown으로 변환",
  features: [
    "입력하는 즉시 Markdown을 HTML로 변환, GitHub Flavored Markdown 표와 취소선 지원",
    "입력하는 즉시 HTML을 Markdown으로 변환, ATX 제목과 펜스 코드 블록 사용",
    "Markdown에서 생성된 HTML은 정제되어 스크립트, 이벤트 핸들러, javascript: 링크가 제거됨",
    "두 필드의 내용을 맞바꾸는 교체 버튼",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="Markdown과 HTML을 양방향으로 변환하기">
        <P>
          페이지에는 위쪽의 <strong>Markdown</strong>과 아래쪽의 <strong>HTML</strong>, 두
          필드가 있습니다. 어느 쪽에든 입력하거나 붙여넣으면 키를 누를 때마다 다른 쪽이 다시
          작성되므로 변환 버튼이 없습니다. 두 필드 사이의 둥근 <strong>교체</strong> 버튼은 두
          텍스트를 다시 변환하지 않고 그대로 맞바꿉니다. 결과를 다른 필드로 옮겨서 그곳에서 계속
          편집하고 싶을 때 편리합니다.
        </P>
        <P>
          한 필드를 지우면 다른 필드도 함께 지워지므로, 더 이상 맞지 않는 결과가 표시되는 일은
          없습니다. 파서가 예외를 던지면 다른 필드가 비워지고, 두 필드 사이의 빨간 상자에 메시지가
          표시됩니다.
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="어떤 Markdown 방언을 읽는가">
        <P>
          Markdown에서 HTML로의 변환은 <Ext href="https://marked.js.org/">marked</Ext> 파서를
          기본 설정으로 사용하며, 이는{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext>에{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext> 확장을 더한
          규칙을 따릅니다. 실제로는 다음과 같습니다.
        </P>
        <List>
          <Item>
            파이프 표는 <C>{"<thead>"}</C>와 <C>{"<tbody>"}</C>가 있는 <C>{"<table>"}</C>이
            됩니다.
          </Item>
          <Item>
            <C>~~old~~ new</C>는 <C>{"<p><del>old</del> new</p>"}</C>가 됩니다.
          </Item>
          <Item>
            <C>```js</C>처럼 언어를 지정한 펜스는 <C>{"<code>"}</C> 요소에{" "}
            <C>class=&quot;language-js&quot;</C>를 추가하므로, 바로 구문 강조기에 쓸 수 있습니다.
          </Item>
          <Item>
            문단 안의 단일 줄바꿈은 <C>{"<br>"}</C>로 바뀌지 않고 HTML에서도 개행 문자로
            유지됩니다. 두 줄에 걸친 <C>line one</C>과 <C>line two</C>는 하나의{" "}
            <C>{"<p>"}</C> 안에 남습니다. 줄을 나누려면 줄 끝에 공백 두 칸이나 백슬래시를 넣거나
            빈 줄을 두세요.
          </Item>
        </List>
      </Section>

      <Section title="HTML을 Markdown으로">
        <P>
          반대 방향은 <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>을
          사용하며, <C>#</C> 스타일 제목, 펜스 코드 블록, 강조용 <C>*</C>를 쓰도록 설정되어
          있습니다. 목록은 <C>*</C> 뒤에 공백 세 칸을 쓰며, 모든 Markdown 렌더러가 이를
          받아들입니다.
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          Markdown에서 의미를 갖는 문자가 일반 텍스트에 나오면 이스케이프됩니다.{" "}
          <C>{"<p>Use * and _ literally</p>"}</C>는 <C>Use \* and \_ literally</C>가 됩니다.
        </P>
      </Section>

      <Section title="왕복 변환에서 살아남지 못하는 것">
        <P>
          Markdown은 HTML보다 기능이 적으므로, HTML을 Markdown으로 변환하면 Markdown에 대응하는
          표현이 없는 부분은 사라집니다. 다음 사례는 변환기에서 그대로 가져온 것입니다.
        </P>
        <Table
          caption="Markdown으로 변환할 때 바뀌는 HTML"
          head={["HTML 입력", "Markdown 출력", "이유"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "각 셀이 별도의 문단이 됨",
              "여기서 쓰는 HTML에서 Markdown으로의 변환 규칙에는 표가 포함되지 않음",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "굵게와 기울임은 유지되고 취소선은 제거됨",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "Markdown 형식이 없는 태그는 텍스트만 남음",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "script와 style 블록은 코드이므로 통째로 빠짐",
            ],
          ]}
        />
      </Section>

      <Section title="Markdown 안의 원시 HTML은 정제됩니다">
        <P>
          Markdown은 원시 HTML을 허용하며, 파서는 CommonMark의 요구대로 이를 그대로 통과시킵니다.
          HTML 필드의 내용은 페이지에 붙여넣기 위한 것이므로, 생성된 HTML은 필드 아래의 안내문에
          적힌 대로 표시되기 전에{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>를 거칩니다. 스크립트,{" "}
          <C>iframe</C> 요소, <C>onerror</C> 같은 이벤트 핸들러 속성, <C>javascript:</C> 링크
          대상은 제거되고, <C>{"<kbd>"}</C>, <C>{"<details>"}</C>, <C>{"<img>"}</C> 같은 무해한
          태그는 남습니다.
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          Markdown 필드에 <C>{"<script>alert(1)</script>"}</C>만 있으면 HTML 필드는 비어
          있게 됩니다. 정제 과정은 마크업도 정규화합니다. 속성 값은 항상 따옴표로 감싸지고, 파서가
          이스케이프한 <C>&quot;</C> 같은 문자는 HTML이 허용하는 곳에서 일반 문자로 쓰입니다. HTML
          필드에 직접 입력하거나 붙여넣은 내용은 Markdown으로 변환되기만 하므로 정제되지 않습니다.
        </P>
      </Section>

      <Section title="주요 활용 사례">
        <List>
          <Item>README나 변경 로그 항목을 웹사이트, 뉴스레터, CMS 필드용 HTML로 바꾸기.</Item>
          <Item>
            CMS나 리치 텍스트 편집기의 페이지를 문서 저장소용 Markdown으로 옮기기.
          </Item>
          <Item>
            목록이나 코드 펜스가 인식되는지 등, Markdown 조각이 어떻게 파싱되는지 확인하기.
          </Item>
        </List>
        <P>
          HTML 소스 대신 렌더링된 결과를 보려면{" "}
          <ToolLink id="markdown-preview" locale="ko">Markdown 미리보기</ToolLink>를 사용하세요.
          생성된 HTML을 들여쓰려면{" "}
          <ToolLink id="html-formatter" locale="ko">HTML 포매터</ToolLink>에 붙여넣고, 페이지에
          HTML을 문자 그대로 보여 주려면{" "}
          <ToolLink id="html-encoder" locale="ko">HTML 인코더</ToolLink>로 이스케이프하세요.
          README를 처음부터 작성하나요?{" "}
          <ToolLink id="readme-generator" locale="ko">README 생성기</ToolLink>가 Markdown을 만들어
          줍니다.
        </P>
      </Section>

      <Section title="개인정보 보호">
        <P>
          두 변환기 모두 브라우저에서 실행되는 JavaScript 라이브러리입니다. 도구는 텍스트를 담아
          네트워크 요청을 보내지 않고 저장하지도 않으므로, 초안, 내부 문서, 공개 전 게시물이 기기
          밖으로 나가지 않습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Markdown을 HTML로 어떻게 변환하나요?",
      answer:
        "Markdown 필드에 Markdown을 붙여넣으세요. 입력하는 즉시 HTML 필드에 HTML이 나타나며, CommonMark 규칙에 GitHub Flavored Markdown의 표와 취소선이 더해진 규칙을 사용합니다.",
    },
    {
      question: "HTML을 다시 Markdown으로 변환할 수 있나요?",
      answer:
        "네. HTML 필드에 HTML을 붙여넣으면 입력하는 즉시 Markdown 필드가 다시 작성되며, # 제목, 펜스 코드 블록, 강조와 목록 항목용 *를 사용합니다.",
    },
    {
      question: "Markdown으로 변환할 때 HTML 표가 사라진 이유는 무엇인가요?",
      answer:
        "여기서 쓰는 HTML에서 Markdown으로의 변환 규칙은 표를 지원하지 않으므로, 각 셀의 텍스트가 별도의 문단으로 나옵니다. 취소선과 span 같은 스타일 태그도 제거되고 텍스트만 남습니다.",
    },
    {
      question: "변환기가 Markdown에서 script 태그를 제거하나요?",
      answer:
        "네. Markdown에서 생성된 HTML은 DOMPurify로 정제되므로 script 태그, iframe, onerror 같은 이벤트 핸들러 속성, javascript: 링크가 제거됩니다. kbd, details, img 같은 무해한 HTML은 유지됩니다.",
    },
    {
      question: "제 텍스트가 어딘가에 업로드되나요?",
      answer:
        "아닙니다. 두 변환 모두 브라우저에서 실행되며, 도구는 입력을 전송하거나 저장하지 않습니다.",
    },
  ],
};
