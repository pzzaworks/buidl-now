import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Unicode escape와 unescape: \\u, \\U, CSS, HTML",
  features: [
    "텍스트를 JavaScript \\uXXXX, Python \\u / \\U, CSS \\XXXX, HTML &#x...; 시퀀스로 escape",
    "같은 네 가지 형식을 다시 텍스트로 디코딩",
    "이모지 등 U+FFFF를 넘는 문자 처리 (JavaScript에서는 서로게이트 쌍으로)",
    "ASCII를 포함한 모든 문자를 escape하는 옵션",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="Unicode 텍스트 escape 또는 unescape">
        <P>
          <strong>인코딩</strong> 또는 <strong>디코딩</strong>을 고르고, <strong>이스케이프 형식</strong>(
          <strong>JavaScript</strong>, <strong>Python</strong>, <strong>CSS</strong>,{" "}
          <strong>HTML</strong>)을 선택한 뒤, 텍스트를 붙여 넣고 입력란 아래의{" "}
          <strong>인코딩</strong> 또는 <strong>디코딩</strong> 버튼을 누르세요. 형식 버튼 아래 줄에는
          선택한 형식의 문법이 표시됩니다. 결과는 복사 버튼과 함께 <strong>이스케이프된 출력</strong> 또는{" "}
          <strong>디코딩된 텍스트</strong>에 나타납니다.
        </P>
        <P>
          인코딩할 때 출력 가능한 ASCII 문자(공백부터 <C>~</C>까지, U+0020부터 U+007E)는 그대로 두고,
          줄 바꿈과 탭을 포함한 나머지는 모두 escape합니다. 모든 문자를 escape하려면{" "}
          <strong>모든 문자 인코딩 (ASCII 포함)</strong>을 체크하세요.
        </P>
        <Table
          caption="텍스트 café 😀 뒤에 줄 바꿈을 붙여 각 형식으로 escape한 결과"
          head={["형식", "이스케이프된 출력"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          모든 문자 인코딩을 체크하면 <C>Hi!</C>는 JavaScript에서{" "}
          <C>{"\\u0048\\u0069\\u0021"}</C>, CSS에서 <C>{"\\48 \\69 \\21 "}</C>, HTML에서{" "}
          <C>{"&#x48;&#x69;&#x21;"}</C>가 됩니다.
        </P>
      </Section>

      <Section title="네 가지 형식">
        <List>
          <Item>
            <strong>JavaScript</strong>: <C>{"\\u"}</C>와 정확히 네 자리 hex 숫자로,{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              ECMAScript 문자열 리터럴
            </Ext>
            과 JSON 문자열(
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>)의
            문법입니다. U+FFFF를 넘는 문자는 네 자리에 들어가지 않으므로 UTF-16 서로게이트 쌍으로
            씁니다. 😀(U+1F600)는 <C>{"\\ud83d\\ude00"}</C>이 됩니다.
          </Item>
          <Item>
            <strong>Python</strong>:{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              Python의 escape 시퀀스
            </Ext>
            에 설명된 대로, 기본 다국어 평면(BMP)에는 <C>{"\\u"}</C>와 네 자리를, 그 위에는{" "}
            <C>{"\\U"}</C>와 여덟 자리를 씁니다. 😀는 <C>{"\\U0001f600"}</C>이 됩니다.
          </Item>
          <Item>
            <strong>CSS</strong>:{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>에 따라
            백슬래시와 1~6자리 hex 숫자를 쓰고, 그 뒤에 escape를 끝내는 공백을 붙입니다. 이 공백은
            escape의 일부이며 표시되지 않습니다. 그래서 <C>café 😀</C>에서 도구의 출력은{" "}
            <C>{"\\e9"}</C> escape 뒤에 공백이 두 개 옵니다. 하나는 escape를 끝내는 공백이고, 다른
            하나는 텍스트에 있던 공백입니다.
          </Item>
          <Item>
            <strong>HTML</strong>:{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              HTML 표준
            </Ext>
            에 정의된 16진수 숫자 문자 참조로, <C>{"&#x"}</C>, 코드 포인트, <C>;</C>로
            이루어집니다.
          </Item>
        </List>
        <P>네 형식 모두 인코딩할 때는 hex 숫자를 소문자로 쓰고, 디코딩할 때는 대소문자를 모두 받아들입니다.</P>
      </Section>

      <Section title="디코딩이 받아들이는 입력">
        <Table
          caption="디코딩 예시"
          head={["형식", "이스케이프된 입력", "디코딩된 텍스트"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          JavaScript 입력의 서로게이트 쌍은 다시 하나의 문자로 합쳐집니다. HTML 모드는 16진수(
          <C>{"&#x48;"}</C>)와 10진수(<C>{"&#105;"}</C>) 참조를 모두 읽습니다. 선택한 형식이 인식하지
          못하는 것은 그대로 남습니다.
        </P>
        <List>
          <Item>
            JavaScript의 <C>{"\\u{1F600}"}</C>, <C>{"\\x41"}</C> 형식과 <C>{"\\n"}</C> 같은
            escape.
          </Item>
          <Item>
            <C>{"\\N{BULLET}"}</C> 같은 Python의 이름 escape.
          </Item>
          <Item>
            <C>{"&amp;"}</C>나 <C>{"&eacute;"}</C> 같은 이름 있는 HTML 엔티티. 흔히 쓰이는 엔티티에는{" "}
            <ToolLink id="html-encoder" locale="ko">HTML 인코더/디코더</ToolLink>를 사용하세요.
          </Item>
        </List>
        <P>
          CSS escape <C>{"\\110000"}</C>처럼 U+10FFFF를 넘는 코드 포인트를 가리키는 시퀀스는 디코딩할
          수 없으며, 출력에 <C>오류: 잘못된 입력</C>이 표시됩니다.
        </P>
      </Section>

      <Section title="주요 용도">
        <List>
          <Item>
            <strong>보이지 않는 문자 찾기.</strong> 일치하지 않는 문자열을 인코딩하면 폭 없는 공백은{" "}
            <C>{"\\u200b"}</C>로, 줄 바꿈 없는 공백은 <C>{"\\u00a0"}</C>으로 드러납니다.
          </Item>
          <Item>
            <strong>ASCII만 쓰는 소스 파일.</strong> 일부 빌드 도구, Java properties 파일, 오래된
            시스템은 ASCII가 아닌 텍스트를 <C>{"\\uXXXX"}</C> escape로 써야 합니다.
          </Item>
          <Item>
            <strong>CSS 아이콘과 콘텐츠.</strong> 아이콘 폰트와 <C>content</C> 속성은 →를 뜻하는{" "}
            <C>{'content: "\\2192"'}</C>처럼 코드 포인트로 문자를 가리키는 경우가 많습니다.
          </Item>
          <Item>
            <strong>로그와 JSON 읽기.</strong> 직렬화 도구는 ASCII가 아닌 텍스트를 escape하는 경우가
            많으므로, 디코딩해서 원문을 읽으세요.
          </Item>
        </List>
        <P>
          인코딩은 출력 가능한 ASCII 밖의 문자만 escape합니다. 따옴표나 백슬래시는 escape하지 않으므로
          출력 자체가 완전한 문자열 리터럴은 아닙니다. 그렇게 하려면{" "}
          <ToolLink id="escape-unescape" locale="ko">이스케이프 / 이스케이프 해제</ToolLink> 도구도 함께
          사용하세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          escape와 unescape는 브라우저에서 실행됩니다. 도구는 네트워크로 아무것도 보내지 않고 아무것도
          저장하지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            퍼센트 인코딩된 UTF-8 바이트를 위한{" "}
            <ToolLink id="url-encoder" locale="ko">URL 인코더/디코더</ToolLink>.
          </Item>
          <Item>
            국제화 도메인 이름을 위한{" "}
            <ToolLink id="punycode" locale="ko">Punycode 인코더/디코더</ToolLink>.
          </Item>
          <Item>
            바이트 수준으로 보기 위한 <ToolLink id="hex-text" locale="ko">Hex 인코더/디코더</ToolLink>와{" "}
            <ToolLink id="binary-text" locale="ko">이진수 인코더/디코더</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "텍스트를 \\u escape 시퀀스로 변환하려면 어떻게 하나요?",
      answer:
        "인코딩과 JavaScript 형식을 고르고, 텍스트를 붙여 넣은 뒤 인코딩을 누르세요. 출력 가능한 ASCII 밖의 문자는 \\uXXXX가 되며, 예를 들어 é는 \\u00e9가 됩니다.",
    },
    {
      question: "JavaScript에서 이모지는 어떻게 escape되나요?",
      answer:
        "\\u는 정확히 네 자리 hex 숫자만 받으므로, \\u escape 두 개로 된 UTF-16 서로게이트 쌍으로 escape됩니다. 😀(U+1F600)는 \\ud83d\\ude00이 됩니다. Python에서는 \\U0001f600입니다.",
    },
    {
      question: "\\u0048\\u0069를 디코딩하려면 어떻게 하나요?",
      answer:
        "디코딩과 JavaScript 또는 Python 형식을 고르고, escape된 텍스트를 붙여 넣은 뒤 디코딩을 누르세요. \\u0048\\u0069는 Hi로 디코딩됩니다.",
    },
    {
      question: "CSS 출력에서 각 escape 뒤에 공백이 있는 이유는 무엇인가요?",
      answer:
        "CSS에서 hex escape는 최대 여섯 자리까지 될 수 있으며, 그 뒤의 공백 하나가 escape를 끝냅니다. 이 공백은 escape의 일부이며 페이지에는 표시되지 않습니다.",
    },
  ],
};
