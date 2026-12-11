import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JavaScript 포매터 및 압축기",
  features: [
    "Prettier 기본 스타일로 JavaScript, TypeScript, JSX 포맷",
    "Terser로 JavaScript 압축: 주석과 공백 제거, 지역 이름 단축",
    "문자열, 템플릿 리터럴, 주석, 세미콜론 없는 코드를 올바르게 처리",
    "구문 오류를 줄과 열 번호와 함께 표시",
    "클릭 한 번으로 결과 복사",
    "브라우저 안에서 실행",
  ],
  body: (
    <>
      <Section title="JavaScript 포맷 또는 압축하기">
        <P>
          <strong>포맷</strong> 또는 <strong>압축</strong>을 고르고,{" "}
          <strong>JavaScript / TypeScript 입력</strong>에 코드를 붙여 넣은 뒤{" "}
          <strong>코드 포맷</strong> 또는 <strong>코드 압축</strong>을 누르세요. 결과는{" "}
          <strong>포맷된 코드</strong> 또는 <strong>압축된 코드</strong>에 복사 버튼과 함께
          표시됩니다. 모드를 바꾸면 결과가 지워지고, <strong>초기화</strong>는 두 상자를 모두
          비웁니다.
        </P>
        <Pre label="입력">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="포맷된 코드">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="압축된 코드">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="포맷의 작동 방식">
        <P>
          포맷은 <Ext href="https://prettier.io/">Prettier</Ext>로 코드를 파싱한 뒤 Prettier 기본
          스타일로 다시 출력합니다. 2칸 들여쓰기, 큰따옴표, 문장 끝 세미콜론, 허용되는 곳의 후행
          쉼표, 80자 줄바꿈이 적용됩니다. 한 줄에 들어가는 코드는 한 줄로 유지되고, 더 긴 체인은
          여러 줄로 나뉩니다.
        </P>
        <Pre label="포맷된 코드">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="포맷된 코드">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          코드를 파싱하기 때문에 문자열, 템플릿 리터럴, 정규 표현식 안의 텍스트는 따옴표 스타일을
          제외하면 절대 바뀌지 않으며, 주석도 작성한 위치에 그대로 남습니다. 세미콜론을 생략한
          코드는 JavaScript 엔진이 읽는 방식대로 읽히므로, 포맷된 버전에는 올바른 위치에
          세미콜론이 추가됩니다.
        </P>
        <Pre label="입력">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="포맷된 코드">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          TypeScript와 JSX도 포맷됩니다. TypeScript 파서는 일반 JavaScript도 읽으며, Flow 타입이나
          파이프라인 연산자 같은 제안 문법처럼 Babel만 아는 구문은 Babel이 이어받아 처리합니다.
        </P>
        <Pre label="포맷된 코드">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="압축의 작동 방식">
        <P>
          압축은 <Ext href="https://terser.org/">Terser</Ext>를 기본 설정으로 실행합니다. 주석과
          공백을 제거하고, 지역 변수와 파라미터의 이름을 짧게 바꾸며, 선언을 합치거나 한 번만 쓰이는
          상수를 인라인하는 식으로 단순한 코드를 더 짧은 동등한 코드로 다시 씁니다. 최상위에 선언된
          이름은 유지되므로 다른 스크립트에서 여전히 호출할 수 있습니다. <C>{"/*!"}</C>로
          시작하거나 <C>@license</C>, <C>@preserve</C>, <C>@copyright</C>를 포함하는 블록 주석은
          유지됩니다.
        </P>
        <Pre label="압축된 코드">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          문자열과 세미콜론 규칙을 지키므로, 위의 URL과 세미콜론이 빠진 예시도 작동하는 코드로
          압축됩니다.
        </P>
        <Pre label="압축된 코드">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          압축은 JavaScript만 받습니다. TypeScript 타입은 구문 오류가 되므로, TypeScript는
          포맷하거나 먼저 JavaScript로 컴파일한 뒤 그 결과를 압축하세요.
        </P>
      </Section>

      <Section title="구문 오류">
        <P>
          코드를 파싱할 수 없으면 결과가 표시되지 않습니다. 대신 문제와 그 줄과 열을 알려 주는
          오류가 표시됩니다. 예를 들어 <C>const x = ;</C>에 대해 포맷은{" "}
          <C>Expression expected. (1:11)</C>을, 압축은 <C>Unexpected token: punc (;) (1:11)</C>을
          보여 줍니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          Prettier와 Terser는 브라우저 안에서 실행됩니다. 코드는 서버로 전송되지 않고, 실행되지
          않으며, 저장되지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>는 JSON을 파싱하고
            검증합니다.
          </Item>
          <Item>
            페이지의 나머지 부분에는 <ToolLink id="css-formatter" locale="ko">CSS 포매터</ToolLink>와{" "}
            <ToolLink id="html-formatter" locale="ko">HTML 포매터</ToolLink>를 사용하세요.
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="ko">Diff 뷰어</ToolLink>로 출력을 원래 코드와
            비교할 수 있습니다.
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="ko">정규 표현식 테스터</ToolLink>로 코드 속 정규
            표현식을 테스트할 수 있습니다.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "압축된 JavaScript를 어떻게 포맷하나요?",
      answer:
        "포맷을 고르고 코드를 붙여 넣은 뒤 코드 포맷을 누르세요. Prettier가 코드를 파싱해 2칸 들여쓰기, 큰따옴표, 세미콜론을 적용하고 80자에서 줄을 바꿔 출력합니다. 구문 오류는 줄과 열 번호와 함께 표시됩니다.",
    },
    {
      question: "JavaScript를 어떻게 압축하나요?",
      answer:
        "압축을 고르고 코드를 붙여 넣은 뒤 코드 압축을 누르세요. Terser가 주석과 공백을 제거하고, 지역 이름을 줄이며, 단순한 표현식을 압축합니다. 문자열과 세미콜론 없는 코드도 올바르게 처리됩니다.",
    },
    {
      question: "포매터가 TypeScript를 지원하나요?",
      answer:
        "포맷은 지원합니다. Prettier의 TypeScript 파서를 사용하며, 이 파서는 JavaScript와 JSX도 읽습니다. 압축은 JavaScript만 받으므로, TypeScript는 압축하기 전에 JavaScript로 컴파일하세요.",
    },
    {
      question: "압축하면 변수 이름이 바뀌나요?",
      answer:
        "네, 지역 변수와 파라미터는 짧은 이름을 받습니다. 최상위 이름은 유지되므로 다른 스크립트가 사용하는 함수와 변수는 계속 작동합니다.",
    },
  ],
};
