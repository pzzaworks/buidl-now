import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "URL 인코더 및 디코더 (퍼센트 인코딩)",
  features: [
    "URL 구성 요소에 쓸 수 있도록 텍스트를 퍼센트 인코딩",
    "퍼센트 인코딩된 텍스트를 읽을 수 있는 문자로 디코딩",
    "악센트 문자, CJK 문자, 이모지를 위한 UTF-8 인코딩",
    "편집 가능한 두 상자로 양방향 인코딩과 디코딩",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="URL 구성 요소 인코딩 또는 디코딩">
        <P>
          <strong>디코딩된 텍스트</strong>에 입력하고 <strong>인코딩</strong>을 누르면{" "}
          <strong>URL 인코딩된 텍스트</strong>가 채워집니다. 인코딩된 값을 아래 상자에 붙여 넣고{" "}
          <strong>디코딩</strong>을 누르면 위 상자에 읽을 수 있는 텍스트가 나옵니다. 두 상자 모두
          계속 편집할 수 있으며, <strong>초기화</strong>는 두 상자를 비웁니다.
        </P>
        <Table
          caption="URL 인코딩 예시"
          head={["디코딩됨", "인코딩됨"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          도구는 JavaScript의{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>
          와{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>
          를 사용합니다. 쿼리 매개변수 값, 경로 세그먼트, 프래그먼트처럼 URL의 한 부분씩 다루도록
          만들어졌습니다.
        </P>
      </Section>

      <Section title="퍼센트 인코딩의 동작 방식">
        <P>
          URL에는 제한된 ASCII 문자 집합만 쓸 수 있으며, 그중 <C>?</C>, <C>&amp;</C>, <C>=</C>,{" "}
          <C>/</C>, <C>#</C> 같은 일부 문자는 URL의 구조를 이룹니다.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>에 정의된
          퍼센트 인코딩은 그 밖의 바이트를 <C>%</C>와 두 자리 hex 숫자로 씁니다. 텍스트는 먼저 UTF-8
          바이트로 바뀌므로 <C>é</C>(2바이트)는 <C>%C3%A9</C>가 되고, 이모지 <C>😀</C>(4바이트)는{" "}
          <C>%F0%9F%98%80</C>이 됩니다.
        </P>
        <P>
          그대로 남는 문자는 <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>{"- _ . ! ~ * ' ( )"}</C>입니다.
          구조를 이루는 문자를 포함해 나머지 모든 문자는 인코딩되며, 그것이 핵심입니다.{" "}
          <C>a+b=c&amp;d</C> 같은 값이 여러 개로 쪼개지지 않고 하나의 매개변수로 유지됩니다.
        </P>
        <P>
          RFC 3986은 <C>- _ . ~</C>만 항상 안전하다고 명시합니다. 추가된 다섯 문자{" "}
          <C>{"! * ' ( )"}</C>는 대부분의 위치에서 허용되지만 일부 스킴에서는 예약된 의미를 가집니다.
          OAuth 1.0이나 AWS Signature Version 4처럼 API가 엄격한 RFC 3986 인코딩으로 요청에 서명한다면,
          이 다섯 문자도 인코딩하세요.
        </P>
      </Section>

      <Section title="공백은 %20인가, +인가?">
        <P>
          이 도구는 공백을 <C>%20</C>으로 쓰고 <C>+</C>는 문자 그대로의 더하기 기호로 디코딩합니다.{" "}
          <C>a+b%20c</C>는 <C>a+b c</C>로 디코딩됩니다. 이는 경로와 대부분의 API에 맞는 방식입니다.
        </P>
        <P>
          HTML 폼과 <C>URLSearchParams</C>는 공백을 <C>+</C>로 쓰는 다른 형식인{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          를 사용합니다. 폼 제출에서 복사한 쿼리 문자열을 디코딩하려면 먼저 각 <C>+</C>를 공백으로
          바꾸거나, 코드에서 디코딩하세요.
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="흔한 실수">
        <List>
          <Item>
            <strong>URL 전체를 인코딩하는 경우.</strong> 도구는 <C>:</C>, <C>/</C>, <C>?</C>도
            인코딩하므로 <C>https://example.com/a b?q=1</C>은{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>이 되어 더 이상 동작하는 링크가 아닙니다.
            삽입하는 값만 인코딩한 다음 URL을 조립하세요.
          </Item>
          <Item>
            <strong>디코딩할 때 잘못된 형식의 입력.</strong> <C>100%</C>처럼 홀로 있는 <C>%</C>,{" "}
            <C>%E0%A4%A</C> 같은 잘린 시퀀스, 예전 Latin-1 형식인 <C>caf%E9</C>처럼 유효한 UTF-8이 아닌
            바이트는 디코딩할 수 없습니다. 이때 디코딩된 텍스트 상자는 오류를 표시하지 않고
            비워집니다.
          </Item>
          <Item>
            <strong>이중 인코딩.</strong> 이미 인코딩된 값을 다시 인코딩하면 <C>%20</C>이{" "}
            <C>%2520</C>이 됩니다. URL에 <C>%25</C>가 보이면 한 번 디코딩해서 두 번 인코딩되었는지
            확인하세요.
          </Item>
        </List>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          인코딩과 디코딩은 브라우저에서 내장 JavaScript 함수로 실행됩니다. 도구는 네트워크로 아무것도
          보내지 않고 아무것도 저장하지 않으며, 이는 URL에 토큰, 서명된 매개변수, 이메일 주소가 들어
          있을 때 중요합니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            URL이 아니라 HTML 안에 넣을 텍스트를 위한{" "}
            <ToolLink id="html-encoder" locale="ko">HTML 인코더/디코더</ToolLink>.
          </Item>
          <Item>
            바이너리에 안전한 텍스트를 위한{" "}
            <ToolLink id="base64-text" locale="ko">Base64 인코더</ToolLink>.
          </Item>
          <Item>
            퍼센트 인코딩 대신 자체 인코딩을 쓰는 국제화 도메인 이름을 위한{" "}
            <ToolLink id="punycode" locale="ko">Punycode 인코더/디코더</ToolLink>.
          </Item>
          <Item>
            인코딩이 전혀 필요 없는 읽기 쉬운 URL 경로를 위한{" "}
            <ToolLink id="slug-generator" locale="ko">슬러그 생성기</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "문자열을 URL 인코딩하려면 어떻게 하나요?",
      answer:
        "디코딩된 텍스트에 입력하고 인코딩을 누르세요. 글자, 숫자, - _ . ! ~ * ' ( )를 제외한 모든 문자가 %와 그 UTF-8 바이트의 hex 값으로 바뀌므로, 공백은 %20이 됩니다.",
    },
    {
      question: "디코딩할 때 +가 +로 남는 이유는 무엇인가요?",
      answer:
        "퍼센트 인코딩에서 +는 문자 그대로의 더하기 기호입니다. 공백에 +를 쓰는 것은 HTML 폼 인코딩뿐입니다. 폼 데이터를 디코딩하기 전에 +를 공백으로 바꾸거나, 코드에서 URLSearchParams를 사용하세요.",
    },
    {
      question: "이 도구로 URL 전체를 인코딩해야 하나요?",
      answer:
        "아니요. 도구는 : / ? & = #도 인코딩하므로 URL 구조가 깨집니다. 매개변수 값이나 경로 세그먼트를 하나씩 인코딩한 다음 URL을 만드세요.",
    },
    {
      question: "디코딩 결과가 비어 있는 이유는 무엇인가요?",
      answer:
        "입력이 유효한 퍼센트 인코딩이 아니기 때문입니다. 뒤에 hex 숫자 두 자리가 오지 않는 %, 잘린 시퀀스, 유효한 UTF-8이 아닌 바이트가 원인입니다. 입력을 고친 뒤 디코딩을 다시 누르세요.",
    },
  ],
};
