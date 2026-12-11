import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "XML 포매터: 온라인에서 XML 정리 및 검사",
  features: [
    "레벨당 공백 2칸으로 XML 들여쓰기",
    "브라우저의 XML 파서로 형식 적합성(well-formedness) 검사",
    "형식이 잘못된 XML에는 출력 대신 파서 오류 메시지 표시",
    "텍스트, CDATA 섹션, 주석, 혼합 콘텐츠를 작성된 그대로 유지",
    "클릭 한 번으로 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="온라인에서 XML 포맷하기">
        <P>
          <strong>XML 입력</strong>에 XML을 붙여 넣고 <strong>XML 포맷</strong>을 누르세요.
          문서가 형식에 맞으면 <strong>포맷된 XML</strong> 상자에 레벨당 공백 2칸으로 들여쓴
          결과가 복사할 수 있게 표시됩니다. 형식에 맞지 않으면 출력 대신 브라우저 XML 파서의 오류
          메시지가 표시되므로, 깨진 문서가 몰래 &quot;고쳐지는&quot; 일은 없습니다.
        </P>
        <P>
          포매터는 태그 사이의 공백만 바꿉니다. 자식 요소만 담고 있는 요소는 들여쓴 여러 줄로
          나뉩니다. 텍스트나 CDATA 섹션을 담고 있거나 비어 있는 요소는 작성된 그대로 한 줄에
          복사되므로 <C>{"<p>Hello <b>world</b>, again.</p>"}</C> 같은 혼합 콘텐츠도 그대로
          유지됩니다. 주석, 처리 명령, XML 선언, DOCTYPE은 그대로 복사되고, 속성은 순서와 따옴표를
          유지하며, <C>&amp;amp;</C> 같은 엔티티는 디코딩되지 않습니다.
        </P>
      </Section>

      <Section title="XML을 포맷하는 방법">
        <List ordered>
          <Item>압축되었거나 들여쓰기가 엉망인 XML을 XML 입력에 붙여 넣으세요.</Item>
          <Item><strong>XML 포맷</strong>을 누르세요.</Item>
          <Item>
            포맷된 XML에서 결과를 복사하거나, 오류를 읽고 오류가 가리키는 곳을 고치세요.{" "}
            <strong>초기화</strong>는 두 상자를 모두 지웁니다.
          </Item>
        </List>
        <P>한 줄짜리 SOAP 요청의 변환 전과 후입니다.</P>
        <Pre label="입력">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="포맷된 XML">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="형식에 맞는 XML과 유효한 XML">
        <P>
          이 두 용어는 <Ext href="https://www.w3.org/TR/xml/">XML 명세</Ext>에서 서로 다른 의미를
          가지며, 이 도구는 첫 번째만 검사합니다.
        </P>
        <SubSection title="'형식에 맞음(well-formed)'의 의미">
          <P>
            형식에 맞는 문서는 XML 문법 규칙을 따릅니다. 루트 요소가 정확히 하나이고, 모든 시작
            태그가 올바른 순서로 짝이 맞는 종료 태그로 닫히며(또는 <C>{"<item/>"}</C>처럼 빈
            태그로 작성되며), 속성 값은 따옴표로 감싸고, 한 태그에 같은 속성을 반복하지 않으며,
            텍스트 안의 <C>&amp;</C>와 <C>&lt;</C>는 이스케이프되어 있어야 합니다. 도구는 포맷하기
            전에 브라우저에 내장된 <C>DOMParser</C>로 이를 검사합니다.
          </P>
        </SubSection>
        <SubSection title="스키마 검증(XSD/DTD)이 더하는 것">
          <P>
            유효한 문서는 형식에 맞으면서, 어떤 요소와 속성이 어떤 순서와 데이터 타입으로 나올 수
            있는지 정의하는 스키마(XSD 또는 DTD)와도 일치합니다. 이 도구는 XSD나 DTD로 검증하지
            않습니다. 스키마가 소수를 요구하더라도 형식에 맞는 <C>{"<price>cheap</price>"}</C>는
            통과합니다. 이 단계에는 <C>xmllint --schema</C>나 IDE 같은 스키마를 인식하는 검증기를
            사용하세요.
          </P>
        </SubSection>
      </Section>

      <Section title="흔한 XML 오류와 해결 방법">
        <P>
          오류 텍스트는 브라우저의 XML 파서에서 나오므로 브라우저마다 표현이 다릅니다. 예를 들어
          짝이 맞지 않는 태그는 어떤 브라우저에서는 &quot;mismatched tag&quot;로, 다른
          브라우저에서는 &quot;opening and ending tag mismatch&quot;로 보고되며, &quot;not
          well-formed&quot;는 파서가 그 위치에서 받아들일 수 없는 문자에 대한 일반 메시지로, 대개
          이스케이프되지 않은 <C>&amp;</C>나 <C>&lt;</C>가 원인입니다. 대부분의 메시지에는 줄과
          열 번호가 있으니 그 위치와 바로 앞부분을 살펴보세요.
        </P>
        <Table
          caption="흔한 XML 오류, 원인, 해결 방법"
          head={["오류", "예시", "해결 방법"]}
          rows={[
            [
              "짝이 맞지 않거나 닫히지 않은 태그",
              <C key="e">{"<a><b></a>"}</C>,
              "연 순서의 반대로, 안쪽 요소를 바깥쪽 요소보다 먼저 닫기",
            ],
            [
              "이스케이프되지 않은 앰퍼샌드",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                <C>&amp;amp;</C>로 쓰기
              </>,
            ],
            [
              "이스케이프되지 않은 미만 기호",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                <C>&amp;lt;</C>로 쓰거나 텍스트를 CDATA 섹션으로 감싸기
              </>,
            ],
            [
              "HTML 엔티티",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML은 엔티티 5개만 미리 정의하므로 <C>&amp;#160;</C> 같은 숫자 참조 사용
              </>,
            ],
            [
              "단일 루트 없음",
              <C key="e">{"<a/><b/>"}</C>,
              "전체를 하나의 루트 요소로 감싸기",
            ],
            [
              "따옴표 없는 속성",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                모든 값을 따옴표로 감싸기: <C>{'x="1"'}</C>
              </>,
            ],
            [
              "중복 속성",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "하나만 남기기",
            ],
            [
              "XML 선언 앞의 텍스트",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "선언은 맨 처음에 와야 하므로 그 앞의 공백이나 줄을 모두 삭제",
            ],
          ]}
        />
      </Section>

      <Section title="예시">
        <P>아래의 각 입력은 한 줄이며, 출력은 XML 포맷이 반환하는 결과 그대로입니다.</P>
        <Pre label="간단한 XML 문서">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="속성이 있는 XML">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="중첩 구조">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>RSS 항목입니다. CDATA 섹션 안의 HTML은 건드리지 않습니다.</P>
        <Pre label="RSS 항목">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>Maven 스타일의 빌드 파일입니다. 주석은 들여쓴 별도의 줄에 놓입니다.</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="XML을 JSON이나 YAML로 변환하기">
        <P>
          XML이 형식에 맞으면{" "}
          <ToolLink id="xml-json" locale="ko">XML을 JSON으로 변환</ToolLink>한 다음, 그 JSON을{" "}
          <ToolLink id="json-yaml" locale="ko">JSON을 YAML로 변환</ToolLink>으로 YAML로 바꿀 수
          있습니다. JSON을 직접 다룬다면{" "}
          <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>가 같은 방식으로 포맷하고
          검증합니다. 파일의 두 버전 사이에 무엇이 바뀌었는지 보려면 둘 다 포맷한 뒤{" "}
          <ToolLink id="diff-viewer" locale="ko">두 XML 파일을 줄 단위로 비교</ToolLink>하세요.
          양쪽의 들여쓰기가 같으면 실제 변경 사항만 드러납니다.
        </P>
      </Section>

      <Section title="개인정보 보호">
        <P>
          파싱과 포맷은 내장 <C>DOMParser</C>와 일반 JavaScript로 브라우저에서 실행됩니다. 도구는
          XML을 담아 네트워크 요청을 보내지 않고 저장하지도 않으므로, 사용하는 기기를 신뢰할 수
          있다면 내부 호스트 이름이 들어 있는 설정 파일, SOAP 페이로드, 빌드 파일에도 써도
          괜찮습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "온라인에서 XML을 어떻게 포맷하나요?",
      answer:
        "XML을 XML 입력에 붙여 넣고 XML 포맷을 누르세요. 형식에 맞으면 포맷된 XML 상자에 공백 2칸 들여쓰기와 복사 버튼이 함께 표시되고, 그렇지 않으면 파서의 오류 메시지가 표시됩니다.",
    },
    {
      question: "이 XML 포매터는 XSD로 검증하나요?",
      answer:
        "아니요. 브라우저의 XML 파서로 XML이 형식에 맞는지 검사하지만, XSD나 DTD 스키마로 검증하지는 않습니다. 그런 검증에는 xmllint나 IDE 같은 스키마를 인식하는 검증기를 사용하세요.",
    },
    {
      question: "형식에 맞는 XML과 유효한 XML의 차이는 무엇인가요?",
      answer:
        "형식에 맞는 XML은 문법 규칙을 따릅니다. 루트가 하나이고, 태그가 짝이 맞고 올바르게 중첩되며, 속성은 따옴표로 감싸고, 특수 문자는 이스케이프됩니다. 유효한 XML은 형식에 맞으면서, 허용되는 요소, 속성, 타입을 정의하는 스키마(XSD 또는 DTD)와도 일치합니다.",
    },
    {
      question: "'mismatched tag'나 'not well-formed' 오류가 나는 이유는 무엇인가요?",
      answer:
        "mismatched tag는 종료 태그가 가장 최근에 연 요소와 맞지 않는다는 뜻으로, 대개 태그를 잘못된 순서로 닫았거나 하나가 빠졌기 때문입니다. not well-formed는 보통 파서가 그 위치에서 받아들일 수 없는 문자를 가리키며, 대부분 텍스트 안의 이스케이프되지 않은 &나 <입니다. 대신 &amp;와 &lt;로 쓰세요.",
    },
    {
      question: "XML이 어딘가에 업로드되나요?",
      answer:
        "아니요. XML은 브라우저가 파싱하고 포맷합니다. 도구는 이를 서버로 보내거나 저장하지 않습니다.",
    },
    {
      question: "XML을 JSON으로 어떻게 변환하나요?",
      answer:
        "먼저 여기서 XML을 포맷하고 검사한 다음 XML을 JSON으로 변환 도구에 붙여 넣으세요. JSON에서는 JSON을 YAML로 변환 도구로 YAML까지 이어서 변환할 수 있습니다.",
    },
  ],
};
