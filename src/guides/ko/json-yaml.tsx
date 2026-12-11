import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON을 YAML로, YAML을 다시 JSON으로 변환",
  features: [
    "입력하는 즉시 JSON을 블록 스타일 YAML로 변환",
    "YAML을 2칸 들여쓰기 JSON으로 다시 변환",
    "양방향 편집: 어느 입력란에 입력해도 동작",
    "숫자, 불리언, null, 날짜로 읽힐 수 있는 문자열은 따옴표로 감쌈",
    "완전한 YAML 1.2 읽기: 매핑 목록, 플로우 스타일, 주석, 블록 문자열, 앵커, 병합 키",
    "줄과 열을 알려주는 오류 메시지",
    "방향을 뒤집어 변환하는 교체 버튼",
  ],
  body: (
    <>
      <Section title="JSON과 YAML 사이에서 변환하기">
        <P>
          페이지에는 위쪽의 <strong>JSON</strong>과 아래쪽의 <strong>YAML</strong>, 두 개의
          입력란이 있습니다. 어느 쪽에든 입력하거나 붙여넣으면 입력하는 즉시 다른 쪽이 갱신됩니다.
          JSON은 단계마다 2칸 들여쓰기한 YAML이 되고, YAML은 2칸 들여쓰기로 보기 좋게 출력된 JSON이
          됩니다.
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          객체는 들여쓰기된 <C>key: value</C> 블록이 되고, 배열은 <C>- </C> 항목으로 된 목록이
          됩니다. 배열 안의 객체는 대시가 있는 줄에서 시작합니다.
        </P>
        <Pre label="객체 배열">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          두 입력란 사이의 둥근 버튼인 <strong>교체</strong>는 방향을 뒤집습니다. YAML 입력란이
          위로 올라가고, 그 아래의 JSON은 그 YAML에서 다시 변환됩니다. 한 번 더 누르면 JSON이 다시
          위로 갑니다. 어느 쪽이든 두 입력란은 모두 편집할 수 있습니다.
        </P>
      </Section>

      <Section title="JSON과 YAML 간단 정리">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext>은 중괄호, 대괄호, 따옴표로
          감싼 문자열을 사용합니다. <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext>는 같은
          데이터를 들여쓰기로 표현하며 JSON의 상위 집합으로 설계되었으므로, 대부분의 YAML 파서는
          JSON도 읽습니다. 블록 스타일 YAML은 사람들이 설정 파일에 직접 손으로 쓰는 형식입니다. 다음
          표는 주요 요소가 어떻게 대응되는지 보여줍니다.
        </P>
        <Table
          caption="JSON과 이 도구가 쓰는 YAML"
          head={["JSON", "도구가 쓰는 YAML"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="문자열은 타입을 유지합니다">
        <P>
          일반 문자열은 따옴표 없이 쓰입니다. YAML 파서가 다른 것으로 읽을 수 있거나 YAML 문법이
          들어 있는 문자열은, YAML을 다시 읽을 때도 문자열로 남도록 작은따옴표로 감쌉니다.
        </P>
        <Pre label="따옴표가 필요한 문자열">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            <C>&apos;1.0&apos;</C>은 따옴표가 없으면 숫자 1이 됩니다. <C>&apos;yes&apos;</C>와{" "}
            <C>&apos;2024-01-01&apos;</C>은 아직도 많은 도구가 쓰는 YAML 1.1 파서가 이를 불리언과
            날짜로 읽기 때문에 따옴표로 감쌉니다.
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C>는 콜론 뒤에 공백이 오면 새 매핑이 시작되므로 따옴표로 감쌉니다.
          </Item>
          <Item>
            빈 문자열, 빈 배열, 빈 객체는 <C>null</C>로 바뀌지 않도록 각각 <C>&apos;&apos;</C>,{" "}
            <C>[]</C>, <C>{`{}`}</C>로 쓰입니다.
          </Item>
        </List>
        <P>줄바꿈이 있는 문자열은 리터럴 블록이 됩니다.</P>
        <Pre label="여러 줄 문자열">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          잘못된 JSON에는 브라우저 파서의 메시지가 표시됩니다. 예를 들어 Chromium 기반
          브라우저에서 <C>{`{"name": "Ada",}`}</C>은{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>을
          표시합니다.
        </P>
      </Section>

      <Section title="YAML 읽기">
        <P>
          YAML에서 JSON으로 가는 방향은 완전한 YAML 1.2 파서(core 스키마를 쓰는 js-yaml)를
          사용합니다. 매핑 목록, 플로우 컬렉션, 값 뒤의 주석이 모두 동작합니다.
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="블록 문자열, 앵커, 병합 키">
          <P>
            <C>|</C>는 줄바꿈을 유지하고 <C>&gt;</C>는 여러 줄을 하나로 접습니다. 그래서{" "}
            <C>one</C>과 <C>two</C> 두 줄에 대해 <C>folded: &gt;</C>는{" "}
            <C>&quot;one two\n&quot;</C>을, <C>literal: |</C>는 <C>&quot;one\ntwo\n&quot;</C>을
            만듭니다. Docker Compose와 CI 파일에서 흔히 쓰는 앵커, 별칭, <C>&lt;&lt;</C> 병합 키도
            해석됩니다.
          </P>
          <Pre label="병합 키">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="값의 타입이 정해지는 방식">
          <List>
            <Item>
              따옴표는 값 전체를 감쌀 때만 제거되므로{" "}
              <C>title: &quot;It&apos;s fine&quot;</C>은 <C>&quot;It&apos;s fine&quot;</C>이
              됩니다.
            </Item>
            <Item>
              따옴표 없는 숫자는 숫자입니다. <C>version: 1.10</C>은 <C>1.1</C>이 됩니다. 텍스트를
              유지하려면 <C>&quot;1.10&quot;</C>처럼 따옴표로 감싸세요.
            </Item>
            <Item>
              YAML 1.2 core 스키마를 사용하므로 <C>yes</C>, <C>no</C>, <C>on</C>, <C>off</C>는
              문자열로 남고, <C>2024-01-01</C> 같은 날짜도 타임스탬프로 변환되지 않고 문자열로
              남습니다.
            </Item>
            <Item>
              <C>.inf</C>와 <C>.nan</C>은 JSON에 대응하는 값이 없으므로 <C>null</C>이 됩니다.
            </Item>
          </List>
        </SubSection>
        <SubSection title="오류">
          <P>
            문법 오류는 줄과 열을 알려주며, 문제가 된 줄을 아래에 출력합니다. YAML 명세가 요구하는
            대로, 같은 매핑 안에서 반복된 키는 오류입니다. <C>a: 1</C> 다음에 <C>a: 2</C>가 오면{" "}
            <C>2행 1열: duplicated mapping key</C>가 표시됩니다. JSON 입력란에는 값이 하나만
            들어가므로, <C>---</C>로 구분된 여러 문서가 있는 파일은{" "}
            <C>expected a single document in the stream, but found more</C>를 표시합니다. 이런
            파일은 <ToolLink id="yaml-validator" locale="ko">YAML 검증기</ToolLink>가 배열로
            읽습니다.
          </P>
        </SubSection>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          두 방향 모두 브라우저에서 실행됩니다. 도구는 입력을 담아 네트워크 요청을 보내지 않고
          저장하지도 않으므로, 호스트 이름이나 내부 설정이 담긴 설정 파일도 기기 밖으로 나가지
          않습니다. 그래도 공용 컴퓨터에서는 어디에든 붙여넣기 전에 API 키 같은 비밀 값을 파일에서
          빼 두세요.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>는 JSON 쪽을 검증하고
            보기 좋게 출력합니다.
          </Item>
          <Item>
            <ToolLink id="yaml-validator" locale="ko">YAML 검증기</ToolLink>는 여러 문서가 들어 있는
            파일을 포함해 YAML 파일을 검사합니다.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="ko">TOML을 JSON으로</ToolLink> 변환하는 도구는 또 다른
            흔한 설정 형식을 다룹니다.
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="ko">XML을 JSON으로</ToolLink>와{" "}
            <ToolLink id="csv-json" locale="ko">CSV를 JSON으로</ToolLink> 변환하는 도구는 다른
            형식의 데이터를 변환합니다.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="ko">텍스트 비교기</ToolLink>는 설정 파일의 두
            버전 사이에서 무엇이 바뀌었는지 보여줍니다.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSON을 YAML로 어떻게 변환하나요?",
      answer:
        "JSON 입력란에 JSON을 붙여넣으세요. 입력하는 즉시 YAML 입력란이 채워지며, 2칸 들여쓰기에 객체는 key: value 블록으로, 배열은 대시 목록으로 쓰입니다. \"1.0\"이나 \"yes\"처럼 타입이 바뀔 수 있는 문자열은 따옴표로 감쌉니다.",
    },
    {
      question: "이 도구로 YAML을 JSON으로 변환할 수 있나요?",
      answer:
        "네. YAML 입력란에 YAML을 입력하거나 붙여넣거나, 교체를 눌러 YAML을 위로 올리세요. 도구는 완전한 YAML 1.2 파서를 사용하므로 매핑 목록, [a, b] 같은 플로우 스타일, 주석, |와 > 블록 문자열, 앵커, 병합 키가 모두 동작합니다. 중복 키와 문법 오류는 줄과 열과 함께 알려줍니다.",
    },
    {
      question: "YAML에서 내 문자열이 왜 따옴표로 감싸져 있나요?",
      answer:
        "따옴표가 없으면 YAML 파서가 그 문자열을 다른 타입이나 YAML 문법으로 읽기 때문입니다. \"1.0\"은 숫자로, \"yes\"는 YAML 1.1에서 불리언으로, \"2024-01-01\"은 날짜로, \"a: b\"는 중첩 매핑으로 읽힙니다. 따옴표가 있으면 YAML을 다시 읽을 때도 문자열로 남습니다.",
    },
    {
      question: "YAML은 JSON의 상위 집합인가요?",
      answer:
        "YAML 1.2는 유효한 JSON이 곧 유효한 YAML이 되도록 설계되었으므로, 대부분의 YAML 파서는 JSON을 바로 읽을 수 있습니다. 블록 스타일 YAML로 변환하는 주된 목적은 가독성입니다.",
    },
  ],
};
