import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "TOML을 JSON으로, JSON을 다시 TOML로 변환",
  features: [
    "입력하는 즉시 TOML을 2칸 들여쓰기 JSON으로 변환",
    "입력하는 즉시 JSON을 테이블과 테이블 배열을 갖춘 TOML로 변환",
    "타입이 섞인 배열, 로컬 시간, 64비트 정수를 포함한 TOML 1.0 파싱",
    "문제가 된 줄을 인용하고 문제 위치 아래에 캐럿을 표시하는 파서 오류",
    "두 입력란의 내용을 맞바꾸는 교체 버튼",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="TOML과 JSON 양방향 변환">
        <P>
          <strong>TOML</strong> 입력란에 TOML을 붙여넣으면 입력하는 즉시 아래의{" "}
          <strong>JSON</strong> 입력란이 2칸 들여쓰기로 채워집니다. 반대 방향도 동작합니다. JSON을
          편집하면 TOML이 다시 쓰입니다. 둥근 <strong>교체</strong> 버튼은 두 텍스트를 변환하지 않고
          맞바꿉니다. 입력 중인 텍스트가 파싱되지 않으면 두 입력란 사이에 오류가 표시되고, 반대쪽은
          마지막으로 성공한 결과를 유지합니다.
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          각 <C>[table]</C> 헤더는 중첩된 JSON 객체가 되고, <C>{"{ version = \"1.0\" }"}</C> 같은
          인라인 테이블도 객체가 됩니다. <C>[[servers]]</C> 헤더를 반복해 쓰는 테이블 배열은 JSON
          객체 배열이 됩니다.
        </P>
      </Section>

      <Section title="JSON을 TOML로">
        <P>
          단순한 값이 먼저 오고, 그다음 중첩된 객체마다 <C>[section]</C>이 하나씩 오며, 객체 배열은{" "}
          <C>[[array]]</C> 블록이 됩니다.
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          숫자는 일반 숫자로 쓰이므로 <C>8080</C>은 <C>8080</C> 그대로입니다. TOML에는 null이
          없으므로, JSON 어디에든 <C>null</C>이 있으면 그 위치를 알려주는 메시지와 함께 변환이
          멈춥니다. 예를 들면{" "}
          <C>TOML에는 null 값이 없습니다. servers[0].ip을(를) 제거하거나 값을 지정하세요.</C>
          입니다. 해당 키를 지우거나 빈 문자열 같은 값을 지정하세요.
        </P>
      </Section>

      <Section title="TOML 타입이 JSON에 대응하는 방식">
        <P>
          TOML에는 JSON보다 타입이 많으므로 일부 값은 변환 과정에서 형태가 바뀝니다. 파서는{" "}
          <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>로,{" "}
          <C>{`a = [1, "x"]`}</C>처럼 타입이 섞인 배열을 포함해{" "}
          <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>을 구현합니다.
        </P>
        <Table
          caption="TOML 값과 이 도구가 만드는 JSON"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          날짜와 시간은 원래 형태를 유지한 문자열이 됩니다. 오프셋이 있는 날짜-시간은 오프셋을
          유지하고, 로컬 날짜-시간, 날짜, 시간은 로컬 그대로 남으며 밀리초가 추가됩니다.{" "}
          <C>inf</C>와 <C>nan</C>은 JSON 형태가 없으므로 <C>null</C>로 나옵니다.
        </P>
        <P>
          TOML 정수는 64비트이므로 <C>-9223372036854775808</C> 같은 값도 모든 자릿수가 JSON에
          쓰입니다. JavaScript의 <C>JSON.parse</C>를 포함해 많은 JSON 리더는 2^53을 넘는 정수를
          반올림하므로, 이런 값은 큰 정수를 유지하는 파서로 읽거나 텍스트로 취급하세요.
        </P>
      </Section>

      <Section title="오류와 예외적인 경우">
        <P>
          TOML 오류는 먼저 문제를 알려주고, 그다음 주변 줄을 줄 번호와 함께 인용하며 해당 열 아래에
          캐럿을 표시합니다.
        </P>
        <Pre label="TOML 오류">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          <C>a = 1</C> 다음에 <C>a = 2</C>를 쓰는 것처럼 같은 키를 두 번 정의하면{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>가
          표시됩니다.
        </P>
        <List>
          <Item>
            <strong>최상위 수준.</strong> TOML 문서는 항상 테이블이므로 JSON은 객체여야 합니다.{" "}
            <C>[1,2]</C>는 <C>TOML 문서는 테이블이므로 JSON은 객체여야 합니다.</C>를 표시합니다.
          </Item>
          <Item>
            <strong>정수처럼 보이는 실수.</strong> JSON은 1.0과 1의 차이를 유지하지 않으므로{" "}
            <C>{`{"n":1.0}`}</C>은 정수인 <C>n = 1</C>이 됩니다.
          </Item>
          <Item>
            <strong>점으로 구분된 키.</strong> <C>a.b.c = 1</C>은 중첩된 객체로 펼쳐집니다:{" "}
            <C>{`{"a": {"b": {"c": 1}}}`}</C>.
          </Item>
        </List>
        <P>
          잘못된 JSON에는 브라우저 자체 파서의 메시지가 표시됩니다. 예를 들면{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>입니다.{" "}
          <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>를 쓰면 문제 위치를 찾기
          쉽습니다.
        </P>
      </Section>

      <Section title="TOML을 쓰는 곳">
        <P>
          Rust의 <C>Cargo.toml</C>, Python의 <C>pyproject.toml</C>, Foundry의{" "}
          <C>foundry.toml</C>, Hugo와 Netlify 설정 파일은 모두 TOML입니다. JSON으로 변환하면 실제
          구조를 빠르게 확인하거나, <C>a.b.c = 1</C> 같은 점으로 구분된 키가 어떻게 펼쳐지는지
          보거나, JSON만 읽는 스크립트에 값을 넘길 수 있습니다. YAML 설정 파일에는{" "}
          <ToolLink id="json-yaml" locale="ko">JSON을 YAML로</ToolLink> 변환하는 도구를 쓰거나{" "}
          <ToolLink id="yaml-validator" locale="ko">YAML 검증기</ToolLink>로 문법을 확인하세요.
        </P>
      </Section>

      <Section title="개인정보 보호">
        <P>
          파싱과 변환은 브라우저에서 실행됩니다. 도구는 네트워크로 아무것도 보내지 않고 아무것도
          보관하지 않으므로, 호스트 이름이나 키가 담긴 설정 파일도 기기 밖으로 나가지 않습니다.
          직접 관리하지 않는 곳에 설정 파일을 붙여넣기 전에는 실제 비밀 값을 지우세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "TOML을 JSON으로 어떻게 변환하나요?",
      answer:
        "TOML 입력란에 TOML을 붙여넣으세요. 입력하는 즉시 아래에 JSON이 나타나며, 테이블은 중첩된 객체로, 테이블 배열은 객체 배열로 바뀝니다.",
    },
    {
      question: "변환기는 어떤 TOML 버전을 지원하나요?",
      answer:
        "TOML 1.0입니다. [1, \"x\"]처럼 타입이 섞인 배열, 07:32:00 같은 로컬 시간, 64비트 정수를 모두 읽으며, 2^53을 넘는 정수도 JSON에서 모든 자릿수를 유지합니다.",
    },
    {
      question: "JSON을 TOML로 변환할 때 null 값은 어떻게 되나요?",
      answer:
        "TOML에는 null이 없으므로, servers[0].ip처럼 첫 번째 null의 위치를 알려주는 메시지와 함께 변환이 멈춥니다. 해당 키를 지우거나 값을 지정하면 TOML이 나타납니다.",
    },
    {
      question: "TOML 날짜는 JSON으로 어떻게 변환되나요?",
      answer:
        "원래 형태를 유지한 문자열이 됩니다. 1979-05-27T00:32:00-07:00 같은 오프셋 날짜-시간은 1979-05-27T00:32:00.000-07:00이 되고, 일반 날짜는 1979-05-27 그대로 남습니다.",
    },
    {
      question: "내 설정 파일이 서버로 전송되나요?",
      answer: "아니요. 변환은 브라우저에서 실행되며, 도구는 입력을 업로드하거나 저장하지 않습니다.",
    },
  ],
};
