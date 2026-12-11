import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS 포매터 및 압축기",
  features: [
    "Prettier로 CSS 포맷: 선언은 한 줄에 하나씩, 중첩 블록은 들여쓰기",
    "주석과 CSS가 무시하는 공백을 제거해 CSS 압축",
    "문자열, url() 값, 의미 있는 선택자 공백은 그대로 유지",
    "포맷할 때 구문 오류를 줄과 열 번호와 함께 표시",
    "클릭 한 번으로 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="CSS 포맷 또는 압축하기">
        <P>
          맨 위에서 <strong>포맷</strong> 또는 <strong>압축</strong>을 고르고, 스타일시트를{" "}
          <strong>CSS 입력</strong>에 붙여 넣은 다음 그 아래에 있는 모드와 같은 이름의 버튼을
          누르세요. 결과는 복사 버튼이 있는 <strong>포맷된 CSS</strong> 또는{" "}
          <strong>압축된 CSS</strong>에 나타납니다. 모드를 바꾸면 결과가 지워지고,{" "}
          <strong>초기화</strong>를 누르면 두 상자가 모두 비워집니다.
        </P>
        <Pre label="CSS 입력">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="포맷된 CSS">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="포맷의 동작 방식">
        <P>
          포맷은 <Ext href="https://prettier.io/">Prettier</Ext>로 스타일시트를 파싱한 뒤 다시
          출력합니다. 선택자 목록의 각 선택자는 한 줄씩, 각 선언도 콜론 뒤에 공백 하나와 끝에
          세미콜론을 붙여 한 줄씩 쓰고, 중첩 단계마다 공백 두 칸씩 더 들여씁니다. 여기에는{" "}
          <C>@media</C>와 <C>@supports</C> 안의 규칙, 그리고 네이티브 CSS 중첩도 포함됩니다.
        </P>
        <Pre label="포맷된 CSS">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="포맷된 CSS">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          주석은 유지됩니다. 문자열과 <C>url()</C> 값은 작성한 그대로 두므로,{" "}
          <C>{`content: "a;b"`}</C> 안의 세미콜론이나 data URL은 제자리에 남습니다.
        </P>
        <Pre label="포맷된 CSS">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          스타일시트를 파싱하기 때문에 잘못된 CSS는 포맷되지 않고 오류로 표시됩니다.{" "}
          <C>{".a { color: red"}</C>를 넣으면 <C>CssSyntaxError: Unclosed block (1:1)</C>이
          표시됩니다.
        </P>
      </Section>

      <Section title="압축이 제거하는 것">
        <P>
          압축은 스타일시트를 토큰 단위로 읽습니다. <C>{"/*!"}</C>로 표시된 라이선스 주석을
          포함한 주석, 줄바꿈, 들여쓰기를 삭제하고, <C>{"{"}</C>, <C>{"}"}</C>, <C>;</C>,{" "}
          <C>,</C>, <C>{">"}</C>, <C>~</C> 주변의 공백과 <C>:</C>, <C>(</C> 뒤의 공백,{" "}
          <C>)</C>, <C>!</C> 앞의 공백을 없앱니다. 그 밖의 연속된 공백은 공백 하나로 바뀌므로{" "}
          <C>4px 8px</C> 같은 값이나 <C>calc()</C>에서 <C>+</C>, <C>-</C> 주변에 필요한 공백은
          구분자가 그대로 남습니다.
        </P>
        <Pre label="CSS 입력">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="압축된 CSS">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          문자열, <C>url()</C> 값, 이스케이프된 문자는 바뀌지 않고 그대로 복사됩니다. 콜론 앞의
          공백은 유지되는데, 선택자 안에서 이 공백은 자손 결합자이기 때문입니다.{" "}
          <C>.list :first-child</C>(<C>.list</C> 안의 모든 첫 번째 자식)는{" "}
          <C>.list:first-child</C>와 같지 않습니다.
        </P>
        <Pre label="압축된 CSS">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          압축은 구문을 검사하지 않고 값을 다시 쓰지도 않습니다. 색상, 단위, 0, 규칙의 마지막
          세미콜론은 작성한 그대로 남고, 중복된 규칙은 합쳐지지 않습니다.{" "}
          <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext>나{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> 같은 빌드 도구는 더 많은
          작업을 하므로 보통 더 많이 줄입니다. 게다가 서버는 CSS를 gzip이나 Brotli로 압축하는데,
          이 방식은 반복되는 공백을 잘 줄여 주기 때문에 압축(minify)이 가장 중요한 경우는 인라인
          스타일과 크기 제한이 있는 환경입니다.
        </P>
      </Section>

      <Section title="CSS에서 공백이 동작하는 방식">
        <P>
          문자열 밖에서 CSS는 연속된 공백, 탭, 줄바꿈을 모두 공백 하나와 똑같이 취급하며,
          중괄호, 세미콜론, 쉼표 주변의 공백은 있어도 되고 없어도 됩니다. 그래서 두 모드 모두
          의미를 바꾸지 않고 레이아웃을 자유롭게 바꿀 수 있습니다. 예외는 선택자 안의 공백 자체가
          연산자인 자손 결합자와, 주변에 공백이 필요한 <C>calc()</C>의 <C>+</C>, <C>-</C>{" "}
          연산자입니다. 이 규칙은{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>에
          정의되어 있습니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          포맷과 압축은 브라우저에서 실행됩니다. 이 도구는 네트워크로 아무것도 보내지 않고
          아무것도 저장하지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            페이지의 나머지 부분에는{" "}
            <ToolLink id="html-formatter" locale="ko">
              HTML 포매터
            </ToolLink>
            와{" "}
            <ToolLink id="js-formatter" locale="ko">
              JavaScript 포매터
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            HEX, RGB, HSL 값에는{" "}
            <ToolLink id="color-converter" locale="ko">
              색상 변환기
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            선언을 시각적으로 작성하려면{" "}
            <ToolLink id="box-shadow-generator" locale="ko">
              Box Shadow 생성기
            </ToolLink>
            ,{" "}
            <ToolLink id="gradient-generator" locale="ko">
              그라디언트 생성기
            </ToolLink>
            ,{" "}
            <ToolLink id="border-radius-generator" locale="ko">
              Border Radius 생성기
            </ToolLink>
            를 사용하세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CSS를 온라인에서 포맷하려면 어떻게 하나요?",
      answer:
        "포맷을 고르고 CSS를 붙여 넣은 다음 포맷 버튼을 누르세요. Prettier가 각 선언을 한 줄씩 배치하고 중첩 블록을 공백 2칸으로 들여쓰며, 주석, 문자열, url() 값은 작성한 그대로 유지합니다.",
    },
    {
      question: "CSS를 압축하려면 어떻게 하나요?",
      answer:
        "압축을 고르고 CSS를 붙여 넣은 다음 압축 버튼을 누르세요. 주석, 줄바꿈, CSS가 무시하는 공백은 제거되고, 문자열, url() 값, 자손 선택자의 공백은 유지됩니다.",
    },
    {
      question: "포매터가 CSS를 검증하나요?",
      answer:
        "포맷은 검증합니다. 스타일시트를 파싱해 닫히지 않은 블록 같은 구문 오류를 줄과 열 번호와 함께 표시합니다. 압축은 구문을 검사하지 않습니다.",
    },
    {
      question: "압축하면 CSS가 깨질 수 있나요?",
      answer:
        "깨지지 않도록 설계되어 있습니다. CSS가 무시하는 주석과 공백만 제거하고, 문자열, url() 값, 가상 클래스 앞의 자손 결합자, calc()에 필요한 공백은 유지합니다.",
    },
  ],
};
