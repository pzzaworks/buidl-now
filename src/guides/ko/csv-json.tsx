import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSV를 JSON으로, JSON을 다시 CSV로 변환",
  features: [
    "입력하는 즉시 CSV를 JSON 객체 배열로 변환",
    "JSON 객체 배열을 다시 CSV로 변환",
    "쉼표, 세미콜론, 탭 구분자",
    "첫 번째 행을 헤더로 쓰거나 column1, column2 이름을 자동 생성",
    "구분자, 두 번 쓴 따옴표, 줄바꿈이 들어간 따옴표 필드 지원",
    "변환 방향을 뒤집는 교체 버튼",
  ],
  body: (
    <>
      <Section title="CSV를 JSON으로 변환하기">
        <P>
          <strong>CSV</strong> 입력란에 CSV를 붙여넣으면 입력하는 즉시 <strong>JSON</strong>{" "}
          입력란에 JSON 배열이 나타납니다. 행마다 객체 하나이며, 2칸 들여쓰기로 보기 좋게
          출력됩니다. JSON 입력란을 편집하면 반대 방향으로 변환됩니다. 입력란 위에는 두 가지 옵션
          그룹이 있습니다.
        </P>
        <List>
          <Item>
            <strong>구분자</strong>: <strong>쉼표 (,)</strong>, <strong>세미콜론 (;)</strong>{" "}
            또는 <strong>탭</strong>. 양방향 모두에 적용됩니다.
          </Item>
          <Item>
            <strong>첫 번째 행</strong>: <strong>헤더 포함</strong>은 첫 줄을 속성 이름으로
            사용하고, <strong>헤더 없음</strong>은 첫 줄을 데이터로 취급하며 열 이름을{" "}
            <C>column1</C>, <C>column2</C> 같은 식으로 붙입니다.
          </Item>
        </List>
        <P>
          옵션을 바꾸면 마지막으로 편집한 입력란을 기준으로 다시 변환합니다. 둥근{" "}
          <strong>교체</strong> 버튼은 방향을 뒤집습니다. 아래에 있던 입력란이 원본이 되어 위로
          올라가고 다시 변환되므로, 아래 입력란은 항상 위 입력란과 일치합니다.{" "}
          <C>{`name,note`}</C>와 <C>{`Ada," hi, there "`}</C>를 교체하면 JSON 배열이 위로 가고,
          아래에는 같은 두 줄의 CSV가 다시 쓰입니다.
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="CSV 따옴표 규칙">
        <P>
          CSV에는 엄격한 표준이 없지만 대부분의 도구는{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>을 따릅니다. 구분자나
          큰따옴표가 들어간 필드는 큰따옴표로 감싸고, 그 안의 따옴표는 두 번 씁니다. 변환기는 위
          예시처럼 이 방식으로 필드를 읽고 씁니다. <C>&quot;Turing, Alan&quot;</C>은 하나의 값으로
          유지되고, <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C>는{" "}
          <C>says &quot;hi&quot;</C>가 됩니다.
        </P>
        <P>
          세미콜론 옵션은 쉼표를 소수점 구분 기호로 쓰는 로케일의 스프레드시트에서 나온 파일을
          위한 것입니다. <strong>세미콜론 (;)</strong>을 선택하면 소수점 쉼표가 값 안에 그대로
          남습니다.
        </P>
        <Pre label="세미콜론 (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="예외적인 경우">
        <Table
          caption="변환기가 특이한 CSV를 처리하는 방식"
          head={["입력", "결과"]}
          rows={[
            ["모든 값", <span key="s">숫자를 포함해 모두 문자열: <C>&quot;1815&quot;</C></span>],
            ["따옴표 없는 값 앞뒤의 공백", "제거됨"],
            ["따옴표 안 값의 공백", <span key="q">유지됨: <C>&quot; Ada &quot;</C>는 <C>&quot; Ada &quot;</C> 그대로</span>],
            ["헤더보다 셀이 적은 행", <span key="f">빠진 셀은 <C>&quot;&quot;</C>이 됨</span>],
            ["헤더보다 셀이 많은 행", <span key="m">위치에 따라 <C>column3</C>, <C>column4</C> 같은 이름으로 유지됨</span>],
            ["따옴표 필드 안의 줄바꿈", "값 안에 유지됨"],
            ["빈 줄과 Windows(CRLF) 줄 끝", "빈 줄은 건너뛰고, CRLF는 LF와 똑같이 동작"],
            ["끝내 닫히지 않는 따옴표", <C key="u">닫히지 않은 따옴표: 2번째 줄에서 시작하는 따옴표 필드가 끝나지 않습니다</C>],
            ["비어 있거나 공백뿐인 입력", <C key="e">CSV 입력이 비어 있습니다</C>],
          ]}
        />
        <P>
          줄바꿈은 댓글이나 주소처럼 자유 텍스트 열이 있는 내보내기 파일에서 중요합니다. 따옴표
          필드는 여러 줄에 걸쳐 있어도 하나의 값이 됩니다.
        </P>
        <Pre label="따옴표 안의 줄바꿈">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          헤더를 넘는 셀은 버려지지 않습니다. 헤더 <C>a,b</C> 아래의 행 <C>1,2,3</C>은{" "}
          <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>이 되므로, 따옴표 없는 구분자가 있는 행은
          데이터를 조용히 잃는 대신 눈에 띄게 됩니다. 따옴표로 필드를 열고 닫지 않으면, 변환기는
          파일의 나머지를 하나의 값으로 읽는 대신 따옴표가 시작된 줄을 알려주며 멈춥니다.
        </P>
      </Section>

      <Section title="JSON을 CSV로 변환하기">
        <P>
          JSON 입력란에 JSON 객체 배열을 붙여넣으세요. 헤더 행에는 어느 객체에서든 발견된 모든
          키가 처음 나타난 순서대로 나열되고, 키가 없는 객체는 빈 셀을 받습니다. 구분자, 큰따옴표,
          줄바꿈이 들어 있거나 앞뒤에 공백이 있는 값은 따옴표로 감싸므로, CSV를 다시 읽으면 같은
          문자열을 얻습니다.
        </P>
        <Pre label="JSON을 CSV로">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          중첩된 배열과 객체는 한 셀 안에 압축된 JSON 텍스트로 쓰이므로 데이터가 사라지지
          않습니다. 그 CSV를 다시 읽으면 JSON 텍스트가 문자열로 돌아옵니다.{" "}
          <C>[1,&quot;two&quot;,null]</C>처럼 객체가 아닌 배열 항목은 각각 한 행씩{" "}
          <C>value</C> 열에 들어가며, 열이 하나뿐인 파일의 빈 값은 빈 줄로 오인되지 않도록{" "}
          <C>&quot;&quot;</C>로 쓰입니다. <strong>탭</strong>을 선택하면{" "}
          <C>{`[{"name":"Ada","born":1815}]`}</C>은 탭으로 구분된 헤더 <C>name</C>, <C>born</C>과
          행 <C>Ada</C>, <C>1815</C>가 되어 스프레드시트 셀에 바로 붙여넣을 수 있습니다.
        </P>
        <P>
          배열이 아닌 JSON 값은 <C>JSON은 객체 배열이어야 합니다</C>를, 빈 배열은{" "}
          <C>JSON 배열이 비어 있습니다</C>를 표시하고, 잘못된 JSON은 브라우저 파서의 메시지를
          표시합니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          파싱과 변환은 브라우저에서 실행됩니다. 도구는 데이터를 업로드하거나 저장하지 않으므로,
          신뢰할 수 있는 기기라면 고객 기록이나 내부 수치가 담긴 내보내기 파일에도 적합합니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="ko">JSON을 CSV로</ToolLink>는 변환 버튼이 있고
            쉼표로 출력하는 단방향 변환기입니다.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>는 변환하기 전에 JSON을
            검증하고, <ToolLink id="json-path" locale="ko">JSON Path</ToolLink>는 더 큰 응답에서
            배열을 추출합니다.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="ko">JSON을 YAML로</ToolLink>와{" "}
            <ToolLink id="json-toon" locale="ko">JSON을 TOON으로</ToolLink> 변환하는 도구는 같은
            레코드를 다른 형식으로 씁니다.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="ko">중복 제거</ToolLink>와{" "}
            <ToolLink id="line-sorter" locale="ko">줄 정렬기</ToolLink>는 값으로 이루어진 열을
            정리합니다.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CSV를 JSON으로 어떻게 변환하나요?",
      answer:
        "CSV 입력란에 CSV를 붙여넣으세요. 헤더 포함을 선택하면 첫 번째 행이 속성 이름이 되고, 그다음 행들은 각각 JSON 배열의 객체 하나가 됩니다. 파일이 다른 구분자를 쓴다면 세미콜론 (;) 또는 탭을 고르세요.",
    },
    {
      question: "JSON 출력에서 숫자가 왜 문자열인가요?",
      answer:
        "CSV에는 데이터 타입이 없으므로 변환기는 모든 값을 \"1815\"처럼 문자열로 유지합니다. 숫자가 필요한 필드는 직접 작성한 코드에서 변환하세요.",
    },
    {
      question: "CSV에 헤더 행이 없으면 어떻게 하나요?",
      answer:
        "헤더 없음을 선택하세요. 그러면 첫 번째 행이 데이터로 취급되고, 속성 이름은 가장 긴 행에 맞춰 column1, column2 같은 식으로 붙습니다.",
    },
    {
      question: "값 안에 쉼표와 따옴표가 있어도 처리하나요?",
      answer:
        "네. 큰따옴표로 감싼 값에는 구분자가 들어갈 수 있으며, 그 안에서 큰따옴표 두 개는 하나를 뜻합니다. 따옴표로 감싼 값은 여러 줄에 걸쳐 있어도 하나의 값으로 유지됩니다.",
    },
    {
      question: "여기서 JSON을 CSV로도 변환할 수 있나요?",
      answer:
        "네. JSON 입력란에 JSON 객체 배열을 붙여넣으세요. 헤더에는 어느 객체에서든 나온 모든 키가 나열되고, 빠진 값은 비워 두며, 중첩된 배열과 객체는 JSON 텍스트로 쓰이고, 선택한 구분자가 사용됩니다. 교체를 누르면 JSON 입력란이 위로 갑니다.",
    },
  ],
};
