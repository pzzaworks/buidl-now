import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML 포매터: 온라인으로 HTML 정리 및 압축",
  features: [
    "Prettier로 HTML을 포맷하며 중첩 단계마다 공백 2칸 들여쓰기",
    "인라인 요소, pre 블록, 인라인 스크립트와 스타일을 올바르게 처리",
    "주석과 브라우저가 렌더링하지 않는 공백을 제거해 HTML 압축",
    "포맷할 때 잘못된 마크업을 줄과 열 번호와 함께 보고",
    "클릭 한 번으로 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="HTML 포맷 또는 압축하기">
        <P>
          상단에서 <strong>포맷</strong> 또는 <strong>압축</strong> 모드를 고르고, 마크업을{" "}
          <strong>HTML 입력</strong>에 붙여넣은 뒤 <strong>HTML 포맷</strong> 또는{" "}
          <strong>HTML 압축</strong>을 누르세요. 결과는 아래에{" "}
          <strong>포맷된 HTML</strong> 또는 <strong>압축된 HTML</strong>로 복사 버튼과 함께
          표시됩니다. 모드를 바꾸면 이전 결과가 지워지고, <strong>초기화</strong>를 누르면 두
          필드가 모두 비워집니다.
        </P>
        <P>
          포맷은 <Ext href="https://prettier.io/">Prettier</Ext>로 마크업을 파싱하고 자식 요소를
          공백 두 칸씩 들여씁니다. 제목이나 목록 항목처럼 짧은 요소는 한 줄에 그대로 남습니다.{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            HTML 표준
          </Ext>
          이 닫는 태그 없이 정의하는 void 요소(<C>meta</C>, <C>img</C>, <C>br</C>,{" "}
          <C>input</C>, <C>link</C> 등)는 <C>{" />"}</C>로 끝나게 되며, 주석은 유지됩니다.
        </P>
        <Pre label="입력">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="HTML 포맷">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          같은 입력을 압축하면 주석과 태그 사이의 공백이 제거되고 나머지는 모두 유지됩니다.
        </P>
        <Pre label="HTML 압축">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="포맷이 마크업을 읽는 방식">
        <P>
          마크업을 파싱하기 때문에 포매터는 어떤 요소가 인라인인지 압니다. 링크와 강조가 섞인
          텍스트는 하나의 문단으로 묶여 80자에서 줄바꿈되며, 브라우저가 공백을 표시하는 위치는
          바뀌지 않습니다.
        </P>
        <Pre label="HTML 포맷">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          두 인라인 요소가 사이에 공백 없이 붙어 있을 때 줄바꿈을 넣으면 눈에 보이는 공백이
          생깁니다. 그래서 Prettier는 대신 태그 안에서 줄을 바꾸고, <C>{">"}</C>가 다음 줄로
          넘어갑니다. 낯설어 보이지만 페이지는 이전과 똑같이 렌더링됩니다.
        </P>
        <Pre label="HTML 포맷">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          <C>{"<script>"}</C>와 <C>{"<style>"}</C>의 내용은 JavaScript와 CSS로 포맷되므로,
          스크립트 안의 <C>{"<"}</C>는 태그가 아니라 비교 연산자로 처리됩니다.{" "}
          <C>{"<pre>"}</C>의 내용은 공백이 그대로 유지되며, 포매터는 <C>{"<pre>"}</C> 바로 뒤에
          브라우저가 무시하는 줄바꿈 하나만 추가합니다.
        </P>
        <Pre label="HTML 포맷">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="HTML 포맷">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          파서가 읽을 수 없는 마크업은 포맷하지 않고 오류로 보고합니다.{" "}
          <C>{"<div><span>x</div>"}</C>의 경우 오류는{" "}
          <C>{'Unexpected closing tag "div".'}</C>로 시작해 위치 <C>(1:13)</C>로 끝납니다. 다만
          포매터는 검증기가 아니므로, 전체 검사에는{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext>를 사용하세요.
        </P>
      </Section>

      <Section title="압축이 제거하는 것">
        <P>
          압축은 마크업을 태그, 텍스트, 원시 텍스트로 읽습니다. 주석을 제거하고, 텍스트 안의
          연속된 공백을 공백 하나로 줄이며, <C>p</C>, <C>div</C>, <C>li</C>, <C>body</C> 같은
          블록 수준 태그에 붙은 공백이나 <C>head</C>의 요소들 사이에 있는 공백을 지웁니다.
          브라우저가 그 위치의 공백은 렌더링하지 않기 때문입니다. 인라인 요소 사이에는 공백 하나가
          남으므로 단어가 서로 붙지 않습니다.
        </P>
        <Pre label="입력">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="HTML 압축">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          태그 안에서는 속성 사이의 공백이 공백 하나가 되고, 속성 값은 입력한 그대로 유지됩니다.{" "}
          <C>pre</C>, <C>textarea</C>, <C>script</C>, <C>style</C>, <C>title</C>의 내용은
          바뀌지 않고 그대로 복사되므로, <C>a</C>, 줄바꿈, 들여쓴 <C>b</C>를 담은 <C>pre</C>{" "}
          블록은 원래 모습 그대로 남습니다. 인라인 스크립트와 스타일은 압축되지 않습니다. 필요하다면
          먼저 <ToolLink id="js-formatter" locale="ko">JavaScript</ToolLink> 또는{" "}
          <ToolLink id="css-formatter" locale="ko">CSS</ToolLink> 압축기로 처리하세요.
        </P>
        <P>
          압축은 마크업을 검사하지 않으며, 무엇이 인라인인지는 태그 이름으로 판단합니다. CSS로
          인라인 요소를 블록으로 바꾸거나 그 반대로 바꾸는 경우, 또는 <C>pre</C>가 아닌 요소에{" "}
          <C>white-space: pre</C>를 설정한 경우에는 출력의 해당 부분을 확인하세요.
        </P>
      </Section>

      <Section title="언제 포맷하고 언제 압축할까">
        <P>
          직접 작성하지 않은 마크업을 읽을 때는 포맷하세요. 페이지 소스, 프레임워크가 렌더링한
          템플릿, 이메일 템플릿, 브라우저 개발자 도구에서 복사한 HTML 등이 그렇습니다. 손으로
          편집하기 전에 어떤 요소가 어디서 닫히는지 빠르게 확인하는 방법이기도 합니다.
        </P>
        <P>
          JSON 문자열이나 환경 변수에 저장하는 HTML 조각처럼 가독성보다 크기가 중요할 때는
          압축하세요. 프로덕션 페이지라면 보통 서버의 gzip이나 Brotli 압축이 공백 제거보다 더 많이
          줄여 주며, 빌드 도구는 인라인 스크립트와 스타일까지 함께 압축할 수 있습니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          포맷과 압축은 브라우저에서 실행됩니다. 도구는 마크업을 어디에도 보내지 않고, 저장하지도
          않으며, 공유 링크도 없습니다. 따라서 내부 URL이나 고객 데이터가 들어 있는 템플릿을
          붙여넣어도 공개되지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <P>
          페이지 안에서 HTML을 텍스트로 보여 주려면{" "}
          <ToolLink id="html-encoder" locale="ko">HTML 인코더</ToolLink>로 이스케이프하세요.
          Markdown을 HTML로 바꾸려면{" "}
          <ToolLink id="markdown-html" locale="ko">Markdown을 HTML로 변환</ToolLink>을 사용하거나{" "}
          <ToolLink id="markdown-preview" locale="ko">Markdown 미리보기</ToolLink>에서 실시간으로
          렌더링된 모습을 확인하세요. XML 문서와 피드라면{" "}
          <ToolLink id="xml-formatter" locale="ko">XML 포매터</ToolLink>가 입력이 올바른 형식인지도
          확인해 줍니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "온라인에서 HTML을 보기 좋게 정리하려면 어떻게 하나요?",
      answer:
        "포맷을 고르고 HTML을 입력란에 붙여넣은 뒤 HTML 포맷을 누르세요. Prettier가 중첩 단계마다 공백 두 칸씩 들여쓰고, 인라인 요소를 텍스트와 함께 유지하며, 인라인 스크립트와 스타일도 포맷합니다. 결과는 복사할 수 있습니다.",
    },
    {
      question: "HTML 포매터가 HTML을 검증하나요?",
      answer:
        "포맷은 짝이 맞지 않는 닫는 태그처럼 파싱할 수 없는 마크업을 줄과 열 번호와 함께 보고합니다. 완전한 검증기는 아니므로, 전체 검증에는 W3C Nu HTML Checker를 사용하세요. 압축은 마크업을 검사하지 않습니다.",
    },
    {
      question: "HTML 압축은 무엇을 제거하나요?",
      answer:
        "주석, 블록 수준 태그 옆과 head 요소들 사이의 공백, 태그 안의 불필요한 공백, 그리고 텍스트 안의 연속된 공백(공백 하나로 바뀜)을 제거합니다. 속성 값과 pre, textarea, script, style의 내용은 유지됩니다.",
    },
    {
      question: "HTML을 압축하면 페이지가 깨질 수 있나요?",
      answer:
        "브라우저가 기본적으로 렌더링하는 공백, 즉 인라인 요소 사이의 공백 하나와 pre, textarea 안의 모든 내용은 유지됩니다. 요소의 display나 white-space를 바꾸는 CSS가 있을 때만 제거된 공백이 문제가 될 수 있습니다.",
    },
    {
      question: "제 HTML이 서버로 전송되나요?",
      answer:
        "아닙니다. 포맷과 압축은 브라우저에서 이루어지며, 도구는 마크업을 업로드하거나 저장하지 않습니다.",
    },
  ],
};
