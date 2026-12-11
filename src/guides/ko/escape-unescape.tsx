import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JSON과 JavaScript용 문자열 이스케이프와 언이스케이프",
  features: [
    "JSON 문자열 모드: JSON.parse가 받아들이는 출력, 작은따옴표는 그대로 유지",
    "JavaScript 문자열 모드: '...' 또는 \"...\" 리터럴 안에서 동작하는 출력",
    "이스케이프 해제는 이스케이프의 정확한 역연산이므로 모든 문자열이 왕복 변환됨",
    "두 모드 모두 \\uXXXX를 언이스케이프하고, JavaScript 모드는 \\xHH, \\u{...}, \\0도 처리",
    "잘못된 이스케이프 시퀀스의 위치를 알려주는 명확한 오류",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="문자열 이스케이프 또는 언이스케이프하기">
        <P>
          위쪽에서 <strong>JSON 문자열</strong> 또는 <strong>JavaScript 문자열</strong>을 고르고{" "}
          <strong>입력 텍스트</strong>에 텍스트를 붙여넣은 뒤, 특수 문자를 백슬래시 시퀀스로
          바꾸려면 <strong>이스케이프</strong>를, 그 시퀀스를 다시 실제 문자로 바꾸려면{" "}
          <strong>이스케이프 해제</strong>를 누릅니다. 결과는 <strong>출력</strong>에 복사 버튼과 함께
          표시됩니다. 모드를 바꾸면 결과가 지워지고, <strong>초기화</strong>를 누르면 두 입력란이
          모두 지워집니다.
        </P>
        <P>
          이스케이프는 텍스트를 따옴표로 감싼 문자열 안에 넣기 전에 필요합니다. JSON 픽스처 안의
          로그 한 줄, JavaScript 상수 안의 여러 줄 메시지, 설정 값 안의 Windows 경로 같은
          경우입니다. 언이스케이프는 그 반대로, JSON 파일이나 소스 코드, 로그에서 문자열을 복사해
          실제 줄바꿈이 적용된 상태로 읽고 싶을 때 씁니다.
        </P>
        <Pre label="입력 텍스트">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="출력 (JSON 문자열, 이스케이프)">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="출력 (JavaScript 문자열, 이스케이프)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          줄바꿈은 <C>\n</C>, 탭은 <C>\t</C>가 되었고, 큰따옴표 앞에는 백슬래시가 붙었으며 경로의
          백슬래시 하나는 두 개가 되었습니다. 작은따옴표는 JavaScript 모드에서만 이스케이프됩니다.
          JSON에는 <C>\&apos;</C> 이스케이프가 없으며, JSON 파서는 이를 거부합니다.
        </P>
      </Section>

      <Section title="두 가지 모드">
        <Table
          caption="각 모드가 이스케이프하는 문자"
          head={["문자", "JSON 문자열", "JavaScript 문자열"]}
          rows={[
            ["백슬래시", <C key="j">\\</C>, <C key="s">\\</C>],
            ["큰따옴표", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["작은따옴표", "변경 없음", <C key="s">\&apos;</C>],
            ["라인 피드, 캐리지 리턴, 탭", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["백스페이스, 폼 피드", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["수직 탭", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["U+0001 같은 그 밖의 제어 문자", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["줄 구분자와 문단 구분자 (U+2028, U+2029)", "변경 없음", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          JSON 모드는{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>를 따르며,
          바깥 따옴표를 뺀 <C>JSON.stringify</C>와 같은 결과를 냅니다. JavaScript 모드는{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>의
          문자열 리터럴 규칙을 따르며, 그 출력은 작은따옴표와 큰따옴표 안 어디서든 동작합니다. 두
          모드 모두 그 밖의 문자는 바꾸지 않고 그대로 통과시킵니다. <C>café 🚀 `tick`</C>은
          이스케이프해도 정확히 같은 텍스트가 됩니다. 템플릿 리터럴용 백틱과 <C>{"${"}</C>는
          이스케이프하지 않습니다.
        </P>
      </Section>

      <Section title="언이스케이프">
        <P>
          이스케이프 해제는 텍스트를 왼쪽에서 오른쪽으로 한 번만 읽으므로, 이스케이프된 백슬래시는 항상
          하나의 단위로 처리됩니다. 그래서 이스케이프의 정확한 역연산이 됩니다. <C>C:\new</C>는{" "}
          <C>C:\\new</C>로 이스케이프되고, <C>C:\\new</C>를 언이스케이프하면 줄바꿈이 아니라{" "}
          <C>C:\new</C>가 돌아옵니다. 입력에 있는 실제 줄바꿈과 이스케이프되지 않은 다른 문자는
          유지됩니다.
        </P>
        <Pre label="입력 텍스트 (이스케이프 해제)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="출력">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          두 모드 모두 <C>\uXXXX</C>를 디코딩하므로 <C>caf\u00e9</C>는 <C>café</C>가 되고,
          서로게이트 쌍 <C>\ud83d\ude80</C>은 <C>🚀</C>이 됩니다. JavaScript 모드는{" "}
          <C>\xHH</C>, <C>{"\\u{...}"}</C>, <C>\v</C>, <C>\0</C>, <C>\&apos;</C>도 받습니다.{" "}
          <C>{"\\x41 \\u00e9 \\u{1F680}"}</C>은 <C>A é 🚀</C>이 됩니다.
        </P>
        <P>
          선택한 문법에 정의되지 않은 시퀀스는 추측하지 않고 위치와 함께 오류로 알려줍니다. JSON
          모드에서 <C>\x41</C>은{" "}
          <C>1번째 위치의 이스케이프 시퀀스가 잘못되었습니다: \x</C>를, <C>{"it\\'s"}</C>는{" "}
          <C>3번째 위치의 이스케이프 시퀀스가 잘못되었습니다: \&apos;</C>를 표시합니다. 불완전한{" "}
          <C>\u00e</C>, 끝에 홀로 남은 백슬래시, JavaScript 모드의 <C>\1</C> 같은 레거시 8진수
          이스케이프도 마찬가지입니다.
        </P>
      </Section>

      <Section title="한계">
        <List>
          <Item>
            <strong>비 ASCII 텍스트는 이스케이프하지 않습니다.</strong> 두 모드 모두 악센트 문자와
            이모지를 그대로 두며, 이는 UTF-8 JSON과 JavaScript에서 유효합니다. 이를{" "}
            <C>\uXXXX</C> 시퀀스로 바꾸려면{" "}
            <ToolLink id="unicode-escape" locale="ko">Unicode 이스케이프 인코더</ToolLink>를 사용하세요.
          </Item>
          <Item>
            <strong>HTML이나 URL용이 아닙니다.</strong> 백슬래시 이스케이프는 브라우저에게 아무
            의미가 없습니다. 마크업에는{" "}
            <ToolLink id="html-encoder" locale="ko">HTML 인코더</ToolLink>를, 쿼리 문자열에는{" "}
            <ToolLink id="url-encoder" locale="ko">URL 인코더</ToolLink>를 사용하세요.
          </Item>
        </List>
      </Section>

      <Section title="관련 도구">
        <P>
          이스케이프된 문자열이 들어 있는 JSON 문서가 유효한지 확인하려면{" "}
          <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>에 붙여넣으세요.
          보이지 않는 문자를 포함해 문자열의 원시 바이트를 보려면{" "}
          <ToolLink id="hex-text" locale="ko">hex와 텍스트 변환기</ToolLink>로 변환하고, 전송을
          위해 문자열 전체를 인코딩하려면{" "}
          <ToolLink id="base64-text" locale="ko">Base64 텍스트</ToolLink>를 사용하세요.
        </P>
      </Section>

      <Section title="개인정보 보호">
        <P>
          이스케이프와 언이스케이프는 브라우저에서 실행됩니다. 도구는 텍스트를 전송하거나 저장하지
          않으므로, 내부 정보가 담긴 로그 줄과 설정 값도 기기 밖으로 나가지 않습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSON용으로 문자열을 어떻게 이스케이프하나요?",
      answer:
        "JSON 문자열을 고르고, 입력 텍스트에 텍스트를 붙여넣은 뒤 이스케이프를 누르세요. 백슬래시는 두 개가 되고, 큰따옴표 앞에는 백슬래시가 붙으며, 줄바꿈 같은 제어 문자는 \\n이나 \\uXXXX가 됩니다. 작은따옴표는 그대로 남으므로 결과는 JSON 문자열 안에서 유효합니다.",
    },
    {
      question: "JavaScript용으로 문자열을 어떻게 이스케이프하나요?",
      answer:
        "JavaScript 문자열을 고르고 이스케이프를 누르세요. 백슬래시, 두 종류의 따옴표, 제어 문자가 이스케이프되므로 결과는 작은따옴표나 큰따옴표로 감싼 문자열 리터럴 안에서 동작합니다.",
    },
    {
      question: "\\n을 실제 줄바꿈으로 어떻게 바꾸나요?",
      answer:
        "이스케이프된 텍스트를 붙여넣고 이스케이프 해제를 누르세요. 모든 이스케이프 시퀀스가 그것이 나타내는 문자로 바뀌며, 이스케이프된 백슬래시 뒤에 n이 오면 백슬래시와 문자 n으로 남습니다.",
    },
    {
      question: "이스케이프 해제가 왜 잘못된 이스케이프 시퀀스라고 알려주나요?",
      answer:
        "텍스트에 선택한 모드가 정의하지 않은 백슬래시 시퀀스가 들어 있기 때문입니다. 예를 들어 JSON 모드의 \\x41이나 \\'입니다. 텍스트가 JavaScript 소스 코드에서 왔다면 JavaScript 문자열로 전환하거나, 알려준 위치의 시퀀스를 고치세요.",
    },
  ],
};
