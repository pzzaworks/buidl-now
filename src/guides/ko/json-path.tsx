import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON Path 찾기: JSONPath로 값 추출하기",
  features: [
    "속성에 점 표기법과 대괄호 표기법 사용",
    "끝에서부터 세는 음수 인덱스를 포함한 배열 인덱스",
    "모든 요소나 속성을 가리키는 와일드카드",
    "..를 사용한 재귀 하강",
    "[start:end:step] 배열 슬라이스와 [0,2] 같은 합집합",
    "[?@.price < 10] 같은 RFC 9535 필터 표현식과 함수",
    "잘못된 경로에 빈 결과 대신 명확한 오류 표시",
    "일치 개수와 형식이 지정된 JSON 결과",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="JSON에서 값 추출하기">
        <P>
          <strong>JSON 데이터</strong>에 문서를 붙여 넣고 <strong>경로 표현식</strong>에 식을
          입력한 뒤 <strong>값 추출</strong>을 누르세요. 도구는 일치한 값의 개수를{" "}
          <strong>3개 일치 발견</strong>처럼 알려 주고, <strong>추출된 값</strong> 아래에 복사
          버튼과 함께 보여 줍니다. 일치 항목이 하나면 값 자체가 출력되고, 여러 개면 JSON
          배열로 출력됩니다. <strong>초기화</strong>는 모든 것을 지웁니다.
        </P>
        <P>이 페이지의 예시는 모두 다음 문서를 사용합니다.</P>
        <Pre label="JSON 데이터">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="지원하는 경로 문법">
        <P>
          JSONPath는 Stefan Goessner의 비공식 제안으로 시작해{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext>로 표준화되었습니다.
          이 도구는 합집합, 간격이 있는 슬라이스, 필터, 표준 필터 함수를 포함한 전체 표준의
          구현체인 <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext>로 경로를
          평가합니다.
        </P>
        <Table
          caption="JSONPath 문법과 예시 문서에 대한 결과"
          head={["문법", "의미", "예시", "결과"]}
          rows={[
            [<C key="s">$</C>, "루트. 맨 앞에서는 생략 가능", <C key="e">$</C>, "문서 전체"],
            [<C key="s">.name</C>, "속성", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "대괄호 표기법으로 쓴 속성", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "0부터 세는 배열 요소", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "끝에서부터 세는 요소", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "모든 요소 또는 속성 값", <C key="e">$.store.books[*].title</C>, "3개 일치"],
            [<C key="s">[start:end]</C>, "슬라이스. end는 제외", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "끝까지의 슬라이스", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "step번째마다 요소를 가져오는 슬라이스", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "음수 step은 거꾸로 진행", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "여러 셀렉터의 합집합", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "속성의 합집합", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "모든 깊이에 있는 해당 속성", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "필터가 참인 요소", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          점, 공백, 또는 이름을 끝내 버리는 다른 문자가 들어 있는 키에는{" "}
          <C>$[&apos;content-type&apos;]</C>처럼 대괄호 표기법을 사용하세요. 재귀 하강은{" "}
          <C>$..price</C>를 책 가격 세 개, 그다음 자전거 가격 순으로 나열합니다.
        </P>
      </Section>

      <Section title="필터 표현식">
        <P>
          필터는 조건이 참인 배열 요소나 객체 멤버 값을 남깁니다. 필터 안에서 <C>@</C>는
          검사 중인 요소입니다. 조건은 <C>==</C>, <C>!=</C>, <C>&lt;</C>, <C>&lt;=</C>,{" "}
          <C>&gt;</C>, <C>&gt;=</C>로 비교하고, <C>&amp;&amp;</C>, <C>||</C>, <C>!</C>로
          조합하며, 괄호로 감쌀 수도 있으므로 예전 형식인 <C>[?(@.price &lt; 10)]</C>도
          작동합니다.
        </P>
        <Table
          caption="예시 문서에 대한 필터 예시"
          head={["경로", "결과"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          표준 함수는 <C>length()</C>, <C>count()</C>, <C>match()</C>(문자열 전체가 정규
          표현식과 일치해야 함), <C>search()</C>(일부만 일치해도 됨), <C>value()</C>입니다.
          JavaScript 표현식은 평가하지 않으므로 경로가 페이지에서 코드를 실행할 수 없습니다.
        </P>
      </Section>

      <Section title="오류와 빈 결과">
        <P>
          RFC 9535를 따르지 않는 경로는 조용히 빈 결과를 돌려주는 대신{" "}
          <strong>잘못된 경로 표현식:</strong>과 그 이유를 표시하며 거부됩니다. 배열 인덱스에
          점 표기법을 쓰는 것이 한 예입니다. <C>$.store.books.0</C> 대신{" "}
          <C>$.store.books[0]</C>으로 쓰세요. 앞의 형식은 다음과 같이 표시됩니다.
        </P>
        <Pre label="오류">{`잘못된 경로 표현식: expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          <C>first()</C> 같은 알 수 없는 함수는 &quot;unknown function &apos;first&apos;&quot;를,{" "}
          <C>[?count(@.price)]</C>처럼 참 또는 거짓이 필요한 자리에 쓴 함수는 &quot;result of
          count() must be compared&quot;를 표시합니다.
        </P>
        <P>
          JSON은 브라우저의 <C>JSON.parse</C>로 파싱되므로 잘못된 입력에는 파서 자체의
          메시지가 표시됩니다. 예를 들어 작은따옴표를 쓰면 Chromium 기반 브라우저에서는 다음이
          표시됩니다.
        </P>
        <Pre label="오류">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          JSON이 파싱되지 않으면 먼저{" "}
          <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>로 고치세요. JSON
          필드가 비어 있으면 <strong>JSON 데이터를 입력하세요</strong>가, 경로가 비어 있으면{" "}
          <strong>경로 표현식을 입력하세요</strong>가 표시됩니다. <C>$.missing</C>처럼 아무것도
          가리키지 않는 유효한 경로는 오류가 아니며 <strong>0개 일치 발견</strong>을
          표시합니다. 속성 이름은 대소문자를 구분하므로 예시에서 <C>$.Store</C>는 아무것도 찾지
          못합니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          파싱과 경로 평가는 브라우저에서 실행됩니다. 도구는 JSON을 담아 네트워크 요청을 보내지
          않고 저장하지도 않으므로, 토큰, 사용자 레코드, 내부 식별자가 담긴 API 응답도 기기에
          그대로 남습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <P>
          객체 배열을 행과 열로 보려면{" "}
          <ToolLink id="json-to-table" locale="ko">JSON을 표/CSV로 변환</ToolLink>을
          사용하세요. 추출한 데이터는{" "}
          <ToolLink id="json-yaml" locale="ko">JSON을 YAML로 변환</ToolLink>이나{" "}
          <ToolLink id="csv-json" locale="ko">CSV를 JSON으로 변환</ToolLink>으로 변환하고, 두
          응답은 <ToolLink id="text-comparer" locale="ko">텍스트 비교기</ToolLink>로 비교하세요.
          컨트랙트 메타데이터에는{" "}
          <ToolLink id="nft-metadata-validator" locale="ko">NFT 메타데이터 검증기</ToolLink>가
          마켓플레이스가 읽는 필드를 검사합니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSONPath로 JSON에서 값을 가져오려면 어떻게 하나요?",
      answer:
        "JSON을 붙여 넣고 $.store.books[0].title 같은 경로를 입력한 뒤 값 추출을 누르세요. 도구가 일치 개수와 일치한 값을 형식이 지정된 JSON으로 보여 줍니다.",
    },
    {
      question: "JSONPath에서 $..는 무슨 뜻인가요?",
      answer:
        "점 두 개는 재귀 하강입니다. $..price는 문서의 모든 깊이에서 price 속성을 찾습니다. 예시 문서에서는 책 가격 세 개, 그다음 자전거 가격을 나열합니다.",
    },
    {
      question: "이 도구는 JSONPath 필터 표현식을 지원하나요?",
      answer:
        "네. 필터는 RFC 9535를 따릅니다. $.store.books[?@.price < 10].title은 Dune과 Neuromancer를 반환하며, 괄호를 쓰는 예전 형식 [?(@.price < 10)]도 작동합니다. 표준 함수 length, count, match, search, value를 사용할 수 있습니다. 잘못된 필터는 빈 결과 대신 오류를 표시합니다.",
    },
    {
      question: "경로를 $로 시작해야 하나요?",
      answer:
        "아니요. 맨 앞의 $는 생략할 수 있으므로 store.bicycle.color와 $.store.bicycle.color는 같은 결과를 냅니다.",
    },
    {
      question: "JSON이 서버로 전송되나요?",
      answer: "아니요. JSON은 브라우저에서 파싱되고 조회되며, 업로드되거나 저장되지 않습니다.",
    },
  ],
};
