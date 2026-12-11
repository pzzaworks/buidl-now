import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "XML을 JSON으로, JSON을 다시 XML로 변환하는 도구",
  features: [
    "브라우저의 XML 파서로 입력하는 즉시 XML을 JSON으로 변환",
    "속성은 @attributes 객체로, 속성이나 자식 요소 옆의 텍스트는 #text로 매핑",
    "반복되는 자식 요소는 배열로 묶음",
    "JSON을 들여쓰기와 이스케이프가 적용된 XML로 다시 변환",
    "잘못된 형식의 XML에는 파서의 보고 내용 표시",
    "방향을 뒤집는 교체 버튼",
  ],
  body: (
    <>
      <Section title="XML을 JSON으로 변환하기">
        <P>
          <strong>XML</strong> 필드에 XML을 붙여 넣으면 입력하는 대로 아래의 <strong>JSON</strong>{" "}
          필드가 2칸 들여쓰기로 보기 좋게 채워집니다. 반대 방향도 됩니다. JSON을 수정하면 XML이 다시
          만들어집니다. 두 필드 사이의 둥근 <strong>교체</strong> 버튼은 방향을 뒤집습니다. 아래에
          있던 필드가 원본이 되어 위로 올라가고 다시 변환되므로, 아래 필드는 항상 위 필드와
          일치합니다.
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="XML이 JSON에 매핑되는 방식">
        <P>
          XML과 JSON은 데이터 모델이 다릅니다. XML에는 속성, 혼합 텍스트, 이름이 반복될 수 있는
          순서 있는 요소가 있고, JSON에는 객체, 배열, 타입이 있는 값이 있습니다. 둘 사이에 단일한
          표준 매핑은 없습니다. 이 도구는 다음 규칙을 사용합니다.
        </P>
        <Table
          caption="XML에서 JSON으로의 매핑 규칙"
          head={["XML", "JSON"]}
          rows={[
            ["루트 요소", "루트 이름을 키로 하는, 키가 하나인 객체"],
            ["텍스트만 있는 요소", <span key="t">문자열: <C>{`"title": "Dune"`}</C></span>],
            ["빈 요소", <span key="e">빈 문자열: <C>{`<b/>`}</C>는 <C>{`"b": ""`}</C>가 됨</span>],
            ["속성", <span key="a">문자열로 된 <C>@attributes</C> 객체</span>],
            ["속성이나 자식 요소가 있는 요소 안의 텍스트", <span key="x"><C>#text</C> 키</span>],
            ["한 번 나오는 자식 요소", "그 값을 담은 키"],
            ["반복되는 자식 요소", "값의 배열을 담은 키"],
          ]}
        />
        <Pre label="속성 옆의 텍스트">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          XML에는 숫자 타입이 없으므로 <C>&quot;9.99&quot;</C>나 <C>&quot;42&quot;</C> 같은 숫자를
          포함해 모든 값이 문자열입니다. 숫자가 필요하면 직접 코드에서 변환하세요.
        </P>
      </Section>

      <Section title="주의할 예외 상황">
        <List>
          <Item>
            <strong>하나 또는 여러 개.</strong> 한 번 나오는 자식은 값이 되고, 같은 자식이 두 번
            나오면 배열이 됩니다. JSON을 읽는 코드는 두 형태를 모두 받아들여야 합니다. 그렇지 않으면{" "}
            <C>&lt;tag&gt;</C>가 하나뿐인 피드에서 코드가 깨집니다.
          </Item>
          <Item>
            <strong>혼합 콘텐츠.</strong> 자식 요소 사이의 텍스트는 <C>#text</C> 아래에 들어가며, 각
            조각의 앞뒤 공백을 잘라 낸 뒤 공백 하나로 이어 붙입니다.{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C>는{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>가 됩니다. 자식 요소에 대한 텍스트의
            위치는 유지되지 않으므로, 이 매핑은 XHTML 같은 문서보다 데이터용 XML에 더 알맞습니다.
          </Item>
          <Item>
            <strong>주석과 CDATA.</strong> 주석은 무시됩니다. CDATA 내용은 일반 텍스트로 유지됩니다.{" "}
            <C>{`<a><![CDATA[x < y]]></a>`}</C>는 <C>{`"a": "x < y"`}</C>가 됩니다.
          </Item>
          <Item>
            <strong>공백.</strong> 텍스트는 양 끝의 공백이 잘립니다.
          </Item>
          <Item>
            <strong>네임스페이스.</strong> <C>soap:Body</C> 같은 접두사 붙은 이름은 작성한 그대로
            유지되고, <C>xmlns</C> 선언은 일반 속성으로 나타납니다.
          </Item>
          <Item>
            <strong>잘못된 형식의 XML.</strong> 메시지는 <C>잘못된 XML:</C>로 시작하고 그 뒤에
            브라우저 자체의 보고 내용이 이어지며, 닫히지 않은 태그처럼 문제를 짚어 줍니다. 문구는
            Chrome, Firefox, Safari마다 다릅니다.
          </Item>
        </List>
        <P>
          파서는 XML 모드의 브라우저{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>로,{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>에 정의된 정형성(well-formedness)을
          강제합니다. 구문 오류의 정확한 줄을 찾으려면 문서를{" "}
          <ToolLink id="xml-formatter" locale="ko">XML 포매터</ToolLink>로 확인해 보세요.
        </P>
      </Section>

      <Section title="JSON을 XML로 변환하기">
        <P>
          JSON 필드에 입력하면 같은 규칙을 거꾸로 적용해 2칸 들여쓰기로 XML을 다시 만듭니다.{" "}
          <C>@attributes</C>는 속성이, <C>#text</C>는 텍스트가, 배열은 반복되는 요소가,{" "}
          <C>null</C>은 자체 닫힘 태그가 됩니다. 텍스트 안의 <C>&amp;</C>, <C>&lt;</C>,{" "}
          <C>&gt;</C>는 <C>&amp;amp;</C>, <C>&amp;lt;</C>, <C>&amp;gt;</C>로 쓰고, 속성 값에서는{" "}
          <C>&quot;</C>도 <C>&amp;quot;</C>로 이스케이프하므로 결과는 항상 정형 XML입니다.
        </P>
        <Pre label="JSON을 XML로">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="이스케이프된 텍스트와 속성">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML에는 루트 요소가 하나뿐입니다. 최상위 키가 하나인 JSON 객체는 그 키를 루트로
            사용합니다. 최상위 키가 여러 개이거나 키 하나가 배열을 담고 있으면 요소들을{" "}
            <C>&lt;root&gt;</C>로 감쌉니다. <C>{`{"a":1,"b":2}`}</C>는 <C>{`<a>1</a>`}</C>와{" "}
            <C>{`<b>2</b>`}</C>를 담은 <C>{`<root>`}</C>가 됩니다. 최상위 배열도 같은 방식으로
            감싸며, 항목마다 <C>&lt;item&gt;</C>이 하나씩 생깁니다.
          </Item>
          <Item>
            자식 요소 옆의 <C>#text</C>는 자식 요소 앞에 별도 줄로 쓰입니다.{" "}
            <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C>는 <C>Hello !</C> 줄 뒤에{" "}
            <C>{`<b>world</b>`}</C>가 오는 <C>{`<p>`}</C>가 됩니다.
          </Item>
          <Item>키는 유효한 XML 이름이어야 합니다. 공백이 들어간 키는 잘못된 태그를 만듭니다.</Item>
        </List>
      </Section>

      <Section title="브라우저 안에서 실행">
        <P>
          두 방향 모두 브라우저 안에서 실행됩니다. XML은 브라우저에 내장된 파서가 파싱하며, 서버로
          아무것도 전송되거나 저장되지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="xml-formatter" locale="ko">XML 포매터</ToolLink>는 XML을 들여쓰기하고
            정형 XML인지 확인합니다.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>는 JSON 쪽을 검증하고,{" "}
            <ToolLink id="json-path" locale="ko">JSON Path</ToolLink>는 결과에서 값 하나를
            꺼냅니다.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="ko">JSON을 YAML로 변환</ToolLink>과{" "}
            <ToolLink id="csv-json" locale="ko">CSV를 JSON으로 변환</ToolLink>은 다른 데이터 형식을
            다룹니다.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "XML을 JSON으로 어떻게 변환하나요?",
      answer:
        "XML 필드에 XML을 붙여 넣으면 입력하는 대로 아래에 JSON이 나타납니다. 속성은 @attributes 객체에 들어가고, 반복되는 요소는 배열이 되며, 텍스트만 있는 요소는 문자열이 됩니다.",
    },
    {
      question: "XML 속성은 JSON에서 어떻게 표현되나요?",
      answer:
        "요소 객체의 @attributes 키 아래에 문자열로 들어갑니다. 요소에 텍스트도 있으면 텍스트는 그 옆의 #text 키에 들어갑니다.",
    },
    {
      question: "JSON 출력에서 숫자가 왜 문자열인가요?",
      answer:
        "XML에는 요소 내용이나 속성에 대한 데이터 타입이 없으므로 모든 값이 텍스트입니다. 변환기는 어떤 값이 숫자인지 추측하지 않고 문자열로 유지합니다.",
    },
    {
      question: "어떤 필드는 배열이고 어떤 필드는 왜 배열이 아닌가요?",
      answer:
        "한 번 나오는 자식 요소는 단일 값이 되고, 두 번 이상 나오는 자식 요소는 배열이 됩니다. JSON을 읽는 코드는 두 형태를 모두 처리해야 합니다.",
    },
    {
      question: "JSON을 다시 XML로 변환할 수 있나요?",
      answer:
        "네. JSON 필드에 JSON을 입력하거나 붙여 넣거나, 교체를 눌러 JSON을 위로 올리세요. 최상위 키가 하나면 루트 요소가 되고, 키가 여러 개면 <root> 요소로 감싸며, 값 안의 &, <, >는 이스케이프되어 XML이 정형 상태를 유지합니다.",
    },
  ],
};
