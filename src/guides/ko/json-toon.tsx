import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "LLM 프롬프트를 위한 JSON-TOON 변환기",
  features: [
    "TOON 명세에 따라 입력하는 즉시 JSON을 TOON으로 변환",
    "같은 키를 가진 객체 배열을 헤더 하나와 데이터 행으로 표현",
    "길이와 행 검사를 거쳐 모든 TOON 문서를 다시 JSON으로 변환",
    "키 순서를 유지하고 \"007\" 같은 따옴표 값을 문자열로 유지",
    "교체 버튼으로 출력을 입력으로 바꿔 반대 방향으로 변환",
  ],
  body: (
    <>
      <Section title="JSON을 TOON으로 변환">
        <P>
          <strong>JSON</strong> 필드에 JSON을 붙여 넣으면 입력하는 즉시 아래의 <strong>TOON</strong>{" "}
          필드가 채워집니다. 반대 방향도 동작합니다. 아래 필드에 TOON을 입력하면 JSON이 공백 2칸으로
          보기 좋게 다시 만들어집니다. 둥근 <strong>교체</strong> 버튼은 방향을 뒤집습니다. TOON이
          입력으로 위로 올라가고, 그 아래의 JSON은 그 TOON으로부터 다시 변환됩니다. 필드 아래의{" "}
          <strong>TOON 형식 정보</strong>에는 이 형식의 핵심 아이디어가 요약되어 있습니다.
        </P>
        <P>
          가장 크게 절약되는 경우는 모든 객체가 같은 키를 공유하는 객체 배열입니다. 모든 객체마다
          모든 키를 반복하는 대신, 키를 한 번만 선언하고 그 뒤에 객체마다 값의 행을 하나씩 씁니다.
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C>는 행의 수이고 <C>{`{id,name,role}`}</C>는 필드 목록입니다. 위의 JSON은 압축해도
          84자이지만 TOON 버전은 50자입니다. 토큰은 문자와 같지 않지만, 언어 모델에게 JSON의 반복되는
          키, 따옴표, 중괄호는 행마다 토큰을 소모하며, TOON은 바로 그것을 없앱니다.
        </P>
      </Section>

      <Section title="TOON이란">
        <P>
          TOON(Token-Oriented Object Notation)은 JSON 데이터 모델을 텍스트로 인코딩하는 형식으로,
          대규모 언어 모델에 구조화된 데이터를 전달하기 위해 만들어졌습니다. 객체에는 YAML 같은
          들여쓰기를, 균일한 배열에는 CSV 같은 행을 결합합니다. 형식은{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">TOON 명세</Ext>에
          설명되어 있으며, 이 도구는 명세 버전 4.4를 따르는 참조 구현인{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>으로 변환합니다.
        </P>
        <P>
          절약되는 양은 데이터의 형태에 따라 다릅니다. 같은 키를 가진 평평한 레코드의 긴 배열이 가장
          많이 줄어듭니다. 깊게 중첩된 객체나 항목마다 키가 다른 배열은 이득이 적으며, 이런 경우에는
          그냥 압축한 JSON도 그만큼 간결할 수 있습니다.
        </P>
      </Section>

      <Section title="JSON이 TOON으로 바뀌는 방식">
        <P>
          명세가 요구하는 대로, 각 값의 형식은 그 형태에 따라 정해집니다. 키는 JSON에서의 순서를
          유지하고, 표의 열은 첫 번째 객체의 키 순서를 따릅니다.
        </P>
        <Pre label="최상위 배열">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="JSON 형태와 이 도구가 쓰는 TOON"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [
              <C key="j">{`[{"a":1},{"b":2}]`}</C>,
              <span key="t">
                <C>{`[2]:`}</C> 다음에 <C>- a: 1</C>과 <C>- b: 2</C>
              </span>,
            ],
          ]}
        />
        <P>
          중첩된 객체는 YAML처럼 공백 2칸으로 들여씁니다. 객체마다 키가 다른 배열은 요소마다{" "}
          <C>- </C> 항목이 하나씩 있는 목록이 되며, 첫 번째 필드는 대시가 있는 줄에 씁니다.
        </P>
        <Pre label="키가 서로 다른 객체">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          구조화된 레코드에서 공간을 절약하는 표 형식이 두 가지 더 있습니다. 어떤 열이 모두 같은 키를
          가진 객체를 담고 있으면, 그 키들이 헤더에 들어가고 행은 평평하게 유지됩니다. 값이 균일한
          객체인 객체는 키가 있는 표가 되며, <C>[2:]</C>의 콜론으로 표시되고 각 행의 시작에 항목의
          키가 옵니다.
        </P>
        <Pre label="중첩 필드와 키가 있는 행">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            문자열은 그대로 두면 다른 것으로 읽힐 때만 따옴표로 감쌉니다. 빈 문자열, 숫자처럼 보이는
            문자열, <C>true</C>, <C>false</C>, <C>null</C>, 쉼표, 콜론, 따옴표, 대괄호, 중괄호가 들어
            있는 문자열, 그리고 <C>-</C>나 <C>#</C>으로 시작하는 문자열입니다. 그래서{" "}
            <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C>는{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C>와 <C>&quot;008&quot;,&quot;&quot;</C> 행을 만들고,{" "}
            <C>{`{"flag":"true"}`}</C>는 <C>flag: &quot;true&quot;</C>가 됩니다.
          </Item>
          <Item>명세가 요구하는 대로, 빈 JSON 객체는 빈 TOON 문서가 됩니다.</Item>
        </List>
      </Section>

      <Section title="TOON을 다시 JSON으로 변환">
        <P>
          TOON 필드는 모든 TOON 문서를 읽습니다. <C>name: Ada</C> 같은 키-값 줄, 중첩된 객체, 인라인
          배열, 목록, 두 가지 표 형식 모두입니다. 따옴표 없는 숫자, <C>true</C>, <C>false</C>,{" "}
          <C>null</C>은 해당 JSON 타입이 되고, 나머지는 모두 문자열로 남습니다.
        </P>
        <Pre label="TOON에서 JSON으로">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            따옴표가 있는 값은 문자열로 남으며, 앞자리에 0이 있는 숫자도 마찬가지입니다.{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C>와 <C>008,</C> 행은{" "}
            <C>{`{"id": "007", "note": "a, b"}`}</C>와 <C>{`{"id": "008", "note": ""}`}</C>가 됩니다.
          </Item>
          <Item>
            명세가 기본으로 요구하는 대로 읽기는 엄격합니다. 행은 공백 2칸 들여쓰기에 의존하며, 선언된
            길이와 행의 너비가 검사됩니다.
          </Item>
        </List>
        <Table
          caption="실패하는 TOON 입력과 그 메시지"
          head={["입력", "메시지"]}
          rows={[
            [
              <span key="i">
                행이 2개인 <C>users[3]{"{id,name}"}:</C>
              </span>,
              <C key="m">TOON 파싱 실패: Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <span key="i">
                <C>users[2]{"{id,name}"}:</C> 아래의 <C>1,Ada,x</C>
              </span>,
              <C key="m">TOON 파싱 실패: Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <span key="i">
                <C>name: Ada</C> 다음에 <C>name: Bob</C>
              </span>,
              <C key="m">TOON 파싱 실패: Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          변환은 브라우저에서 실행되고 네트워크 요청을 보내지 않으므로, 프롬프트용으로 준비하는
          데이터는 직접 모델에 붙여 넣기 전까지 어디로도 전송되지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>는 TOON과 비교할 기준이
            되는 JSON을 검증하고 압축합니다.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="ko">CSV를 JSON으로 변환</ToolLink>은 스프레드시트에서
            내보낸 데이터를 TOON이 가장 잘 압축하는 객체 배열로 바꿉니다.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="ko">JSON을 YAML로 변환</ToolLink>은 중첩된 데이터를 위한
            들여쓰기 기반의 대안입니다.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="ko">텍스트 분석기</ToolLink>는 결과의 문자 수와 단어
            수를 셉니다.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "TOON이란 무엇인가요?",
      answer:
        "TOON(Token-Oriented Object Notation)은 언어 모델 프롬프트를 위해 JSON 데이터를 간결한 텍스트로 인코딩하는 형식입니다. 같은 키를 가진 객체 배열을 users[2]{id,name,role}: 처럼 필드를 나열하는 헤더 하나와, 그 뒤에 객체마다 쉼표로 구분된 행 하나로 씁니다.",
    },
    {
      question: "TOON은 JSON보다 얼마나 작나요?",
      answer:
        "데이터에 따라 다릅니다. 키가 동일한 평평한 객체의 큰 배열은 키를 한 번만 쓰므로 가장 많이 줄어듭니다. 이 페이지의 예시에서는 압축한 JSON 84자가 TOON 50자가 됩니다. 중첩되거나 불규칙한 데이터는 훨씬 적게 절약됩니다.",
    },
    {
      question: "TOON을 다시 JSON으로 변환할 수 있나요?",
      answer:
        "네. TOON 필드에 TOON을 입력하거나 붙여 넣으면 그 위에 JSON이 나타납니다. 읽기는 TOON 명세의 엄격 모드를 따르므로, 행 수가 틀리거나, 셀이 너무 많은 행이 있거나, 키가 반복되면 줄 번호와 함께 오류가 표시됩니다.",
    },
    {
      question: "출력은 다른 TOON 파서와 호환되나요?",
      answer:
        "네. 도구는 TOON 명세 버전 4.4의 참조 구현을 사용하므로, 출력은 표준 헤더 형식을 쓰고, 키 순서를 유지하며, 단순 값의 배열을 tags[2]: math,poetry 처럼 인라인으로 씁니다.",
    },
  ],
};
