import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "YAML 검증기: YAML을 검사하고 JSON으로 확인하기",
  features: [
    "YAML 1.2를 검사하고 파싱 결과를 JSON으로 표시",
    "매핑, 리스트, 매핑의 리스트, 플로우 컬렉션 지원",
    "리터럴 및 폴디드 블록 문자열 (|와 >)",
    "앵커, 별칭, << 병합 키",
    "---로 구분된 여러 문서를 JSON 배열로 표시",
    "중복 키와 구문 오류를 행과 열 위치와 함께 보고",
    "클릭 한 번으로 JSON 복사",
  ],
  body: (
    <>
      <Section title="YAML 검증하기">
        <P>
          <strong>YAML 입력</strong>에 YAML을 붙여넣고 <strong>YAML 검증</strong>을 누르세요.
          초록색 <strong>유효한 YAML</strong> 배너는 텍스트가 파싱되었다는 뜻이며, 결과가 아래에{" "}
          <strong>JSON으로 파싱됨</strong>으로 공백 2칸 들여쓰기된 상태로 나타나 바로 복사할 수
          있습니다. 빨간색 <strong>잘못된 YAML</strong> 배너에는 행과 열을 알려 주는 메시지와
          문제 주변의 줄이 함께 표시됩니다. <strong>초기화</strong>는 모든 것을 지웁니다.
        </P>
        <Pre label="YAML 입력">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="JSON으로 파싱됨">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          JSON을 보는 것이 YAML이 생각한 대로의 의미인지 확인하는 가장 빠른 방법입니다. 여기서{" "}
          <C>8080</C>은 숫자가, <C>true</C>는 불리언이, <C>~</C>는 null이 되었고, 들여쓰기 때문에{" "}
          <C>host</C>, <C>port</C>, <C>debug</C>가 <C>server</C>의 자식이 되었습니다.
        </P>
      </Section>

      <Section title="검증기가 이해하는 것">
        <P>
          도구는{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2 명세</Ext>를 완전하게 구현한 js-yaml로
          파싱하며, 코어 스키마에 <C>&lt;&lt;</C> 병합 키를 더해 사용합니다. Kubernetes 매니페스트,
          GitHub Actions 워크플로, Docker Compose 파일에서 쓰는 기능은 모두 포함됩니다.
        </P>
        <List>
          <Item>
            <strong>리스트</strong>: <C>hobbies:</C> 뒤에 <C>{"  - reading"}</C>과{" "}
            <C>{"  - coding"}</C>이 오면 <C>{`"hobbies": ["reading", "coding"]`}</C>가 됩니다.
            매핑의 리스트, 최상위 리스트, 키와 같은 들여쓰기로 쓴 리스트도 동작합니다.
          </Item>
          <Item>
            <strong>플로우 컬렉션</strong>: <C>tags: [a, b]</C>는 배열이 되고{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C>는 객체가 됩니다.
          </Item>
          <Item>
            <strong>주석</strong>: 공백 뒤의 <C>#</C>부터 줄 끝까지는 건너뛰므로,{" "}
            <C>port: 8080 # comment</C>는 숫자 <C>8080</C>이 됩니다.
          </Item>
          <Item>
            <strong>블록 문자열</strong>: <C>|</C>는 줄바꿈을 유지하고 <C>&gt;</C>는 줄들을 하나로
            접습니다. 따라서 <C>line one</C>과 <C>line two</C> 줄에 <C>&gt;</C>를 쓰면{" "}
            <C>&quot;line one line two\n&quot;</C>이 됩니다.
          </Item>
          <Item>
            <strong>앵커와 병합 키</strong>: <C>&lt;&lt;: *base</C>는 <C>&amp;base</C>로 앵커를
            단 매핑의 키를 복사하며, 그 옆에 직접 쓴 키가 우선합니다.
          </Item>
          <Item>
            <strong>여러 문서</strong>: <C>---</C> 줄은 새 문서를 시작합니다. 문서가 하나면 그
            JSON 값이 그대로 표시되고, <C>a: 1</C>, <C>---</C>, <C>b: 2</C>는{" "}
            <C>{`[{"a": 1}, {"b": 2}]`}</C>로 표시되며{" "}
            <C>문서 2개를 JSON 배열로 표시합니다</C>라는 안내가 붙습니다.
          </Item>
        </List>
        <P>
          어떤 YAML 값이든 유효한 문서이므로, <C>just text</C> 같은 평범한 문장도 유효하며 문자열{" "}
          <C>&quot;just text&quot;</C>로 파싱됩니다.
        </P>
      </Section>

      <Section title="오류 메시지">
        <P>
          오류는 파서에서 나오며 1부터 시작하는 행과 열 번호와 함께 표시되고, 그 뒤에 문제
          주변의 줄과 정확한 위치를 가리키는 캐럿이 이어집니다. <C>a: 1</C> 뒤에 <C>a: 2</C>가
          오는 경우는 다음과 같습니다.
        </P>
        <Pre label="잘못된 YAML">{`2행 1열: duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="흔한 오류 메시지와 원인"
          head={["입력", "메시지"]}
          rows={[
            [
              <>
                <C>a: 1</C>, 이어서 <C>a: 2</C>
              </>,
              <C key="m">2행 1열: duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">1행 5열: bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>, <C>{"  b: 1"}</C>, 이어서 <C>{" c: 2"}</C>
              </>,
              <C key="m">3행 2열: bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">2행 1열: unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                2행 1열: unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">1행 12열: unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          YAML 명세가 중복 키를 금지하므로 중복 키는 거부됩니다. 많은 파서는 대신 마지막 값을
          조용히 유지하는데, 이 때문에 긴 설정 파일의 실수가 가려집니다. 한 줄짜리 파일의 2행처럼
          입력의 끝을 넘어선 위치를 가리키는 메시지는, 무언가(보통 괄호나 따옴표)가 아직 열려 있는
          상태에서 파서가 끝에 도달했다는 뜻입니다.
        </P>
      </Section>

      <Section title="주의해야 할 타입 함정">
        <P>
          YAML은 값의 생김새로 타입을 추측하며, JSON 출력은 그 추측을 눈에 보이게 해 줍니다.
          따옴표 없이 숫자처럼 보이는 값은 숫자가 되므로, 실제로는 텍스트인 값에서 사람들이 자주
          당황합니다.
        </P>
        <Table
          caption="타입이 바뀌는 값"
          head={["YAML", "파싱 결과", "해결 방법"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          <C>yes</C>, <C>no</C>, <C>on</C>, <C>off</C> 같은 단어는 YAML 1.2에서처럼 여기서도
          문자열로 남고, <C>2024-01-01</C> 같은 날짜도 문자열로 남습니다. 일부 도구에서 아직
          흔히 쓰이는 이전 YAML 1.1 파서는 이를 불리언과 날짜로 읽으므로, 여러 도구가 함께 쓰는
          파일이라면 따옴표로 감싸세요. 따옴표는 값 전체를 감쌀 때만 제거됩니다.{" "}
          <C>title: &quot;It&apos;s fine&quot;</C>는 <C>&quot;It&apos;s fine&quot;</C>이 됩니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          파싱은 브라우저에서 실행됩니다. YAML은 업로드되거나 저장되지 않으므로, 호스트 이름,
          포트, 자격 증명이 들어 있는 설정도 내 컴퓨터 밖으로 나가지 않습니다. 그래도 설정을
          어딘가에 붙여넣기 전에는 실제 비밀 값을 제거하세요.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            입력하는 즉시 양방향으로 변환하려면{" "}
            <ToolLink id="json-yaml" locale="ko">JSON을 YAML로 변환</ToolLink>을 사용하세요.
          </Item>
          <Item>
            JSON 출력을 검증하고 포맷하려면{" "}
            <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>를 사용하세요.
          </Item>
          <Item>
            TOML 설정 파일에는{" "}
            <ToolLink id="toml-json" locale="ko">TOML을 JSON으로 변환</ToolLink>을 사용하세요.
          </Item>
          <Item>
            XML 설정에는 <ToolLink id="xml-formatter" locale="ko">XML 포매터</ToolLink>를
            사용하세요.
          </Item>
          <Item>
            설정의 두 버전을 비교하려면{" "}
            <ToolLink id="text-comparer" locale="ko">텍스트 비교기</ToolLink>를 사용하세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "온라인에서 YAML을 어떻게 검증하나요?",
      answer:
        "YAML을 붙여넣고 YAML 검증을 누르세요. 파싱에 성공하면 도구가 유효한 YAML과 함께 결과를 JSON으로 보여 주고, 실패하면 잘못된 YAML과 함께 문제의 행과 열, 주변 줄을 보여 줍니다.",
    },
    {
      question: "검증기가 YAML 리스트를 지원하나요?",
      answer:
        "네. 대시로 쓴 블록 리스트, 매핑의 리스트, 최상위 리스트, [a, b] 같은 플로우 리스트를 모두 파싱해 JSON 배열로 보여 줍니다.",
    },
    {
      question: "중복 키를 잡아내나요?",
      answer:
        "네. 같은 매핑 안에서 반복된 키는 YAML 명세가 허용하지 않으므로, 행과 열 위치와 함께 duplicated mapping key로 보고됩니다.",
    },
    {
      question: "버전 번호가 1.10에서 1.1로 바뀐 이유는 무엇인가요?",
      answer:
        "따옴표 없는 1.10은 숫자처럼 보이므로 숫자 1.1로 파싱됩니다. 버전, 우편번호, 16진수 문자열처럼 실제로는 텍스트인 값은 따옴표로 감싸세요.",
    },
    {
      question: "YAML 문서가 여러 개 들어 있는 파일도 검증할 수 있나요?",
      answer:
        "네. ---로 구분된 문서를 모두 파싱하며, 결과는 문서마다 항목 하나씩을 가진 JSON 배열로 표시됩니다.",
    },
  ],
};
