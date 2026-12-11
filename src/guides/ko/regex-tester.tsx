import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "정규 표현식 테스터: JavaScript 정규 표현식을 온라인으로 테스트",
  features: [
    "브라우저 자체의 JavaScript 정규식 엔진으로 텍스트에 패턴 테스트",
    "g, i, m, s, u 및 JavaScript가 지원하는 그 밖의 플래그",
    "모든 매치를 위치와 캡처 그룹과 함께 표시",
    "잘못된 패턴이나 플래그에는 엔진의 오류 메시지 표시",
    "모든 매치를 텍스트로 복사",
    "브라우저 안에서 실행",
  ],
  body: (
    <>
      <Section title="정규 표현식 테스트하기">
        <P>
          <strong>정규 표현식 패턴</strong>에 앞뒤 슬래시 없이 패턴을 입력하고,{" "}
          <strong>플래그</strong>를 설정한 뒤(처음에는 <C>g</C>로 시작합니다){" "}
          <strong>테스트 문자열</strong>에 텍스트를 붙여 넣으세요. 세 필드 중 하나라도 바뀌면
          입력, 붙여 넣기, 삭제를 가리지 않고 결과가 바로 갱신됩니다.
        </P>
        <P>
          <strong>매치</strong> 아래에는 개수와 매치마다 하나씩 항목이 표시됩니다. 매치된 텍스트, 그{" "}
          <strong>위치</strong>(테스트 문자열에서 0부터 시작하는 문자 인덱스), 그리고 패턴에 캡처
          그룹이 있으면 <C>$1</C>, <C>$2</C> 같은 형태의 <strong>그룹</strong>이 나옵니다. 아무것도
          매치되지 않으면 <strong>매치를 찾을 수 없습니다</strong>가 표시됩니다.
        </P>
        <Pre label="패턴, 플래그, 테스트 문자열">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="매치 (2)">{`
매치 1: "alice@example.com"
위치: 0
그룹: $1="alice", $2="example"
매치 2: "bob@test.com"
위치: 19
그룹: $1="bob", $2="test"
`}</Pre>
        <P>
          개수 옆의 복사 버튼을 누르면 전체 목록이 한 줄에 매치 하나씩 클립보드에 복사됩니다.
        </P>
        <Pre label="복사된 텍스트">{`
매치 1: "alice@example.com" (위치: 0) [그룹: $1="alice", $2="example"]
매치 2: "bob@test.com" (위치: 19) [그룹: $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="플래그">
        <P>
          패턴은 JavaScript의 <C>RegExp</C>로 컴파일되므로, 문법과 플래그는{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript 명세
          </Ext>
          에 정의된{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            JavaScript 정규 표현식
          </Ext>
          의 것과 같습니다. 여기서 작동하는 패턴은 Node.js와 브라우저 코드에서도 똑같이 작동합니다.
        </P>
        <Table
          caption="정규식 플래그와 그 효과, 이 도구에서 얻은 결과"
          head={["플래그", "효과", "예시"]}
          rows={[
            [
              <C key="f">g</C>,
              "모든 매치를 찾습니다. 없으면 첫 번째 매치만 나열됩니다.",
              "위의 이메일 패턴은 g가 있으면 매치 2개, 없으면 1개를 줍니다.",
            ],
            [
              <C key="f">i</C>,
              "대소문자를 무시합니다.",
              <span key="e">
                <C>gi</C>를 쓴 <C>error</C>는 Error, error, ERROR에 매치됩니다.
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C>와 <C>$</C>가 처음과 끝뿐 아니라 모든 줄바꿈 위치에서 매치됩니다.
              </span>,
              <span key="e">
                두 줄에 대한 <C>^\w+</C>: <C>g</C>로는 매치 1개, <C>gm</C>으로는 2개.
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C>가 줄바꿈에도 매치됩니다.
              </span>,
              <span key="e">
                <C>a.c</C>는 <C>s</C>가 있을 때만 <C>a</C>, 줄바꿈, <C>c</C>를 찾습니다.
              </span>,
            ],
            [<C key="f">u</C>, "유니코드 모드: 코드 포인트, \\u{...} 이스케이프, \\p{L} 같은 속성 이스케이프.", "-"],
          ]}
        />
        <P>
          엔진은 이를 지원하는 브라우저에서 <C>y</C>(sticky), <C>d</C>(매치 인덱스), <C>v</C>(더
          새로운 유니코드 집합 모드)도 받습니다. 엔진이 모르는 문자는 오류를 냅니다.
        </P>
      </Section>

      <Section title="오류와 의외의 동작">
        <Table
          caption="잘못된 패턴과 플래그, 그리고 표시되는 메시지"
          head={["입력", "메시지 (Chromium, Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          메시지는 브라우저에서 나오므로 Firefox와 Safari는 다르게 표현합니다. 그 밖에 알아 두면
          좋은 점은 다음과 같습니다.
        </P>
        <List>
          <Item>
            <strong>이름 있는 그룹은 번호로 표시됩니다.</strong>{" "}
            <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C>를 <C>v2024-05 and 2025-11</C>에 적용하면{" "}
            <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C>가 나열되며, 이름은 표시되지 않습니다.
          </Item>
          <Item>
            <strong>매치에 참여하지 않은 그룹</strong>은 <C>(일치하지 않음)</C>으로 표시됩니다.{" "}
            <C>(a)(b)?</C>를 <C>a ab</C>에 적용하면 첫 번째 매치는{" "}
            <C>$1=&quot;a&quot;, $2 (일치하지 않음)</C>, 두 번째 매치는{" "}
            <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C>가 됩니다. 빈 문자열에 매치된 그룹은{" "}
            <C>&quot;&quot;</C>로 표시되므로 두 경우가 구분됩니다.
          </Item>
          <Item>
            <strong>이스케이프는 한 번만.</strong> 슬래시 사이에 쓰듯이 패턴을 입력하세요. 소스 코드의
            문자열 안에서 필요한 <C>\\d+</C>처럼 두 번 쓰지 말고 <C>\d+</C>로 씁니다.
          </Item>
          <Item>
            <strong>빈 매치도 나열됩니다.</strong> <C>a*</C>나 <C>^</C>처럼 아무것도 매치하지 않을 수
            있는 패턴은 문자 사이의 빈 문자열에도 매치됩니다. 도구는{" "}
            <C>String.prototype.matchAll</C>처럼 빈 매치 뒤마다 한 문자씩 앞으로 이동하므로,{" "}
            <C>baac</C>에 대한 <C>a*</C>는 매치 4개를 줍니다. 0의 <C>&quot;&quot;</C>, 1의{" "}
            <C>&quot;aa&quot;</C>, 3의 <C>&quot;&quot;</C>, 4의 <C>&quot;&quot;</C>입니다.{" "}
            <C>u</C>나 <C>v</C>가 있으면 코드 포인트 단위로 이동하므로 이모지가 쪼개지지 않습니다.
          </Item>
          <Item>
            <strong>긴 결과는 제한됩니다.</strong> 개수는 모든 매치를 세지만, 처음 1,000개만
            나열되고 복사되며 그 사실을 알리는 안내가 표시됩니다.
          </Item>
        </List>
      </Section>

      <Section title="Web3 데이터용 패턴">
        <P>
          로그, 트레이스, 익스플로러 페이지에서 hex 값을 빠르게 뽑아내려면 길이가 고정된 문자
          클래스를 쓰면 됩니다. <C>0x[0-9a-fA-F]{"{40}"}</C>는 EVM 주소를 찾습니다.
        </P>
        <Pre label="테스트 문자열">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="매치 (1)">{`
매치 1: "0x52908400098527886E0F7030069857D2E4169EE7"
위치: 3
`}</Pre>
        <P>
          트랜잭션 해시와 스토리지 슬롯에는 <C>{"0x[0-9a-fA-F]{64}"}</C>를, 함수 셀렉터에는{" "}
          <C>{"0x[0-9a-fA-F]{8}"}</C>를 쓰세요. 정규식은 형태만 확인합니다. 주소의 체크섬을
          검증하려면 <ToolLink id="address-checksum" locale="ko">주소 체크섬 도구</ToolLink>를
          사용하세요.
        </P>
      </Section>

      <Section title="관련 도구와 개인정보 보호">
        <P>
          이메일, URL, 날짜용 시작 패턴이 필요하신가요?{" "}
          <ToolLink id="regex-generator" locale="ko">정규식 생성기</ToolLink>가 자주 쓰는 패턴을
          설명과 함께 만들어 줍니다. 매치된 줄을 정리하려면{" "}
          <ToolLink id="line-sorter" locale="ko">줄 정렬기</ToolLink>로 정렬하고 중복을 제거하세요.
        </P>
        <P>
          패턴과 테스트 문자열은 브라우저의 JavaScript 엔진이 평가합니다. 도구는 이를 담아
          네트워크 요청을 보내지 않고 아무것도 저장하지 않으므로, 실제 로그 줄로 테스트해도
          됩니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "이 테스터는 어떤 정규식 방언을 사용하나요?",
      answer:
        "JavaScript입니다. 패턴은 브라우저의 RegExp로 컴파일되므로 문법, 플래그, 오류 메시지가 브라우저 JavaScript 및 Node.js와 같습니다. 최신 브라우저에서는 후방 탐색(lookbehind), 이름 있는 그룹, 유니코드 속성 이스케이프가 작동합니다.",
    },
    {
      question: "정규식이 왜 첫 번째 매치만 찾나요?",
      answer:
        "g 플래그가 빠져 있기 때문입니다. g가 없으면 첫 번째 매치만 나열됩니다. 플래그 필드는 g로 시작하니, 지워지지 않았는지 확인하세요.",
    },
    {
      question: "여러 줄에 걸쳐 매치하려면 어떻게 하나요?",
      answer:
        "^와 $가 각 줄의 시작과 끝에서 매치되도록 m을 추가하고, 점(.)이 줄바꿈에도 매치되도록 s를 추가하세요.",
    },
    {
      question: "결과의 위치는 무엇을 뜻하나요?",
      answer:
        "테스트 문자열에서 매치의 첫 문자가 있는 0부터 시작하는 인덱스입니다. 위치 0은 맨 첫 번째 문자입니다.",
    },
    {
      question: "테스트 문자열이 서버로 전송되나요?",
      answer:
        "아니요. 매칭은 브라우저 자체의 정규식 엔진으로 브라우저 안에서 실행되며, 도구는 입력한 내용을 전송하거나 저장하지 않습니다.",
    },
  ],
};
