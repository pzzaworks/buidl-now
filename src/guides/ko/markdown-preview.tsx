import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown 미리보기: 입력하는 대로 렌더링된 Markdown 보기",
  features: [
    "키를 누를 때마다 갱신되는 실시간 미리보기",
    "CommonMark 문법과 표, 취소선, 작업 목록 지원",
    "URL만 적어도 링크로 변환",
    "줄바꿈 하나도 줄바꿈으로 유지",
    "원시 HTML을 허용하되 렌더링 전에 정화(sanitize)",
    "복사 버튼이 딸린 생성된 HTML 출력",
    "브라우저 안에서 실행",
  ],
  body: (
    <>
      <Section title="Markdown 실시간 미리보기">
        <P>
          <strong>Markdown 입력</strong>에 Markdown을 입력하거나 붙여 넣으세요.{" "}
          <strong>실시간 미리보기</strong> 패널이 누를 버튼 없이 입력하는 대로 렌더링하며, 아래의{" "}
          <strong>생성된 HTML</strong> 필드에는 미리보기 뒤에 있는 HTML이 표시되어 페이지, CMS,
          이메일 템플릿에 바로 복사할 수 있습니다. 입력이 비어 있으면 미리보기에는 대신 짧은 안내
          메시지가 표시됩니다.
        </P>
        <Pre label="Markdown 입력">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="생성된 HTML">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          기본 문법 외에 세 가지가 일어났습니다. 줄바꿈 하나가 <C>{"<br>"}</C>이 되었고, URL만 적은
          부분이 링크가 되었으며, <C>~~one~~</C>이 취소선 텍스트가 되었습니다.
        </P>
      </Section>

      <Section title="지원하는 Markdown">
        <P>
          도구는 <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>으로
          렌더링합니다. markdown-it은{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark 명세</Ext>를 따르며,{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>의 표와 취소선을
          추가합니다. 도구는 여기에 GFM 작업 목록을 더합니다. 켜져 있는 markdown-it 옵션은 네
          가지입니다.
        </P>
        <Table
          caption="렌더링 옵션과 그 효과"
          head={["옵션", "효과", "예시"]}
          rows={[
            ["줄바꿈(Line breaks)", "문단 안의 줄바꿈 하나가 <br>이 됨", "두 줄이 두 줄로 유지됨"],
            ["Linkify", "URL만 적은 부분이 링크가 됨", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "곧은 따옴표는 둥근 따옴표로, (c)는 ©로, ...는 …로 바뀜",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            ["HTML", "입력의 원시 HTML 태그가 정화 후 렌더링됨", <C key="e">{"<kbd>Ctrl</kbd>"}</C>],
          ]}
        />
        <P>
          제목, 강조, 링크, 이미지, 인용문, 번호 있는 목록과 번호 없는 목록, 인라인 코드, 펜스 코드
          블록, 가로줄, 파이프 표가 모두 렌더링됩니다. <C>```js</C>처럼 언어가 지정된 펜스 블록은{" "}
          <C>code</C> 요소에 <C>class=&quot;language-js&quot;</C>가 붙으므로 사용자 사이트의 구문
          강조기가 이를 인식할 수 있습니다. 미리보기 자체는 코드에 색을 입히지 않습니다.
        </P>
      </Section>

      <Section title="작업 목록">
        <P>
          <C>[ ]</C>나 <C>[x]</C>(또는 <C>[X]</C>) 뒤에 공백이 오는 것으로 시작하는 목록 항목은
          GitHub처럼 체크박스가 됩니다. 체크박스는 비활성화되어 있어서 Markdown에 적힌 상태를
          보여 줄 뿐, 미리보기에서 체크할 수는 없습니다. 같은 목록에서 표시가 없는 항목은 글머리
          기호를 유지합니다.
        </P>
        <Pre label="Markdown 입력">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="생성된 HTML">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          클래스 이름은 GitHub가 쓰는 것과 같으므로, GitHub 스타일 작업 목록용으로 작성한
          스타일시트가 복사한 HTML에도 적용됩니다. 표시는 항목 맨 앞에 와야 하고 뒤에 공백이 있어야
          합니다. <C>- [ ]x</C>는 텍스트가 <C>[ ]x</C>인 일반 목록 항목으로 남습니다. 작업 목록은
          번호 있는 목록, 중첩 목록, 느슨한(loose) 목록에서도 작동합니다.
        </P>
      </Section>

      <Section title="GitHub와의 차이">
        <P>
          미리보기는 GitHub와 비슷하지만 똑같지는 않습니다. README를 푸시하기 전에 확인할 때
          중요한 부분입니다.
        </P>
        <Table
          caption="미리보기가 GitHub와 다른 부분"
          head={["입력", "이 미리보기", "GitHub README"]}
          rows={[
            [<C key="i">Text[^1]</C>, "각주 없음. 정의가 있는 [^1]은 링크로 렌더링됨", "번호가 붙은 각주"],
            ["줄바꿈 하나", "<br> 줄바꿈", "공백이 되어 줄이 이어짐"],
            [<C key="i">{'"quotes"'}</C>, "둥근 따옴표", "곧은 따옴표"],
          ]}
        />
        <P>
          GitHub도 이슈와 풀 리퀘스트 댓글에서는 줄바꿈 하나를 <C>{"<br>"}</C>로 바꾸므로, 그
          경우에는 미리보기와 일치합니다. README 파일에서 GitHub에서도 보이는 강제 줄바꿈이
          필요하다면 줄 끝에 공백 두 개나 백슬래시를 넣으세요.
        </P>
      </Section>

      <Section title="원시 HTML과 안전성">
        <P>
          Markdown은 원시 HTML을 허용하므로, 붙여 넣은 README에 태그가 들어 있을 수 있습니다. 무엇이든
          표시하기 전에 렌더링된 HTML은{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>를 거치며, 여기서
          스크립트와 이벤트 핸들러 속성이 제거됩니다. markdown-it도 <C>javascript:</C> URL은 링크로
          만들지 않고 일반 텍스트로 남깁니다.
        </P>
        <Pre label="Markdown 입력">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="생성된 HTML">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          생성된 HTML은 이렇게 정화된 버전입니다. 다른 사이트에 붙여 넣는다면, 그 사이트도 직접
          작성하지 않은 콘텐츠는 여전히 정화해야 합니다.
        </P>
      </Section>

      <Section title="개인정보 보호">
        <P>
          렌더링은 브라우저 안에서 이루어지며, Markdown은 업로드되거나 저장되지 않습니다. 단, 콘텐츠
          자체에서 비롯되는 예외가 하나 있습니다. <C>![logo](https://example.com/logo.png)</C> 같은
          이미지는 웹 페이지의 다른 이미지처럼 미리보기에 표시하기 위해 브라우저가 해당 주소에서
          불러옵니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <P>
          실시간 미리보기 없이 Markdown을 HTML로 변환하려면{" "}
          <ToolLink id="markdown-html" locale="ko">Markdown을 HTML로 변환</ToolLink>을 사용하세요.{" "}
          <ToolLink id="readme-generator" locale="ko">README 생성기</ToolLink>로 프로젝트 README를
          시작하고 여기서 미리 볼 수 있습니다. 생성된 마크업은{" "}
          <ToolLink id="html-formatter" locale="ko">HTML 포매터</ToolLink>로 정리하고, 데이터로
          Markdown 표를 만들려면{" "}
          <ToolLink id="ascii-table" locale="ko">ASCII 표 생성기</ToolLink>를 사용하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Markdown을 온라인으로 어떻게 미리 보나요?",
      answer:
        "입력란에 Markdown을 입력하거나 붙여 넣으세요. 실시간 미리보기가 입력하는 대로 갱신되고, 아래의 생성된 HTML 필드에 복사할 수 있는 HTML이 표시됩니다.",
    },
    {
      question: "미리보기가 GitHub Flavored Markdown을 지원하나요?",
      answer:
        "대부분 지원합니다. 표, 취소선, 작업 목록 체크박스, 자동 링크가 렌더링됩니다. 각주는 지원하지 않으며, 줄바꿈 하나가 줄바꿈이 되는데 GitHub는 댓글에서는 이렇게 하지만 README 파일에서는 하지 않습니다.",
    },
    {
      question: "Markdown 안에서 HTML을 쓸 수 있나요?",
      answer:
        "네. 원시 HTML 태그가 렌더링되지만 출력은 먼저 정화되므로, 스크립트, 이벤트 핸들러 속성, javascript: 링크는 제거되거나 텍스트로 남습니다.",
    },
    {
      question: "HTML에서 따옴표가 왜 다르게 보이나요?",
      answer:
        "Typographer 옵션이 켜져 있어서 곧은 따옴표는 둥근 따옴표가 되고, (c)와 ... 같은 문자열은 ©와 …가 됩니다. GitHub는 이렇게 하지 않습니다.",
    },
    {
      question: "Markdown이 서버로 전송되나요?",
      answer:
        "아니요. 브라우저 안에서 렌더링되며 저장되지 않습니다. Markdown에서 참조한 이미지는 미리보기에 표시하기 위해 해당 URL에서 불러옵니다.",
    },
  ],
};
