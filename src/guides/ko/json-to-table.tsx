import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON을 CSV로: JSON 배열을 표로 바꾸기",
  features: [
    "객체로 이루어진 JSON 배열을 쉼표로 구분된 CSV로 변환",
    "모든 객체에서 찾은 모든 키로 헤더 행 생성",
    "없는 키와 null 값은 빈 셀로 기록",
    "쉼표, 큰따옴표, 줄바꿈이 들어간 값은 따옴표로 감싸고 이스케이프",
    "중첩 배열과 객체는 JSON 텍스트로, 단순 값은 value 열로 기록",
    "잘못된 입력에는 JSON 파서의 오류 메시지 표시",
    "클릭 한 번으로 CSV 복사",
  ],
  body: (
    <>
      <Section title="JSON 배열을 CSV로 변환하기">
        <P>
          객체로 이루어진 JSON 배열을 <strong>JSON 배열</strong>에 붙여 넣고{" "}
          <strong>CSV로 변환</strong>을 누르세요. 각 객체는 한 행이 되고 각 키는 한 열이 됩니다.
          결과는 <strong>CSV 출력</strong>에 복사 버튼과 함께 표시되며, 스프레드시트, 데이터베이스
          가져오기, 티켓에 바로 붙여 넣을 수 있습니다. <strong>초기화</strong>는 두 필드를 모두
          비웁니다.
        </P>
        <P>
          헤더 행은 모든 객체의 키를 합친 것이며, 처음 나타난 순서를 따릅니다. 어떤 키가 없는
          객체는 그 열에 빈 셀을 받으므로, 모양이 다른 레코드도 열이 맞게 정렬됩니다.
        </P>
        <Pre label="JSON 배열">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="CSV 출력">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada에는 <C>field</C>가 없고 Alan에는 <C>languages</C>가 없으므로, 두 행 모두 빈 셀이 하나씩
          생깁니다. 값 <C>English, French</C>에는 쉼표가 들어 있으므로, 한 열에 머물도록 큰따옴표로
          감쌉니다.
        </P>
      </Section>

      <Section title="값을 기록하는 방식">
        <P>
          출력은 <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>에 설명된 일반적인
          CSV 관례를 따릅니다. 필드는 쉼표로 구분하고, 쉼표, 큰따옴표, 줄바꿈이 있거나 양 끝에
          공백이 있는 필드는 큰따옴표로 감싸며, 그런 필드 안의 큰따옴표는 두 번 씁니다. 헤더
          이름에도 같은 규칙이 적용됩니다. 행은 줄바꿈(line feed) 하나로 구분합니다.
        </P>
        <Table
          caption="JSON 값이 CSV 출력에 나타나는 방식"
          head={["JSON 값", "CSV 셀"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "빈 셀"],
            ["객체에 없는 키", "빈 셀"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">따옴표로 감싸며, 줄바꿈은 따옴표 안에 유지</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          숫자와 불리언은 텍스트로 기록되므로, 파일을 가져올 때 스프레드시트가 어떻게 읽을지
          결정합니다. 문자열은 필요한 경우가 아니면 따옴표 없이 기록됩니다.
        </P>
      </Section>

      <Section title="오류와 예외 상황">
        <List>
          <Item>
            <strong>배열이 아닌 경우.</strong> <C>{`{"name":"Ada"}`}</C> 같은 단일 객체는{" "}
            <C>입력은 JSON 배열이어야 합니다</C>를 표시합니다. 대괄호로 감싸면 한 행짜리 표가
            됩니다.
          </Item>
          <Item>
            <strong>빈 배열.</strong> <C>[]</C>는 헤더를 만들 행이 없으므로{" "}
            <C>배열이 비어 있습니다</C>를 표시합니다.
          </Item>
          <Item>
            <strong>잘못된 JSON.</strong> 도구는 브라우저 자체의 파서 메시지를 보여 줍니다.{" "}
            <C>{`[{"name": "Ada",}]`}</C>에 대해 Chromium 기반 브라우저는{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>을
            보고합니다. 원인이 분명하지 않다면 먼저{" "}
            <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>로 확인해 보세요.
          </Item>
          <Item>
            <strong>중첩 객체와 배열.</strong> 도구는 중첩 데이터를 추가 열로 나누지 않습니다. 각
            중첩 값은 셀 안에 간결한 JSON 텍스트로 기록되므로 잃어버리는 것이 없고, 프로그램이
            다시 파싱할 수도 있습니다. 중첩 필드를 별도 열로 얻으려면 먼저{" "}
            <ToolLink id="json-path" locale="ko">JSON Path</ToolLink>로 꺼내세요.
          </Item>
          <Item>
            <strong>값 안의 줄바꿈.</strong> 줄바꿈이 있는 문자열은 따옴표로 감싸므로, 스프레드시트나
            CSV 파서가 파일을 읽을 때 줄바꿈이 한 셀 안에 유지됩니다.
          </Item>
          <Item>
            <strong>키 안의 쉼표.</strong> 헤더 이름도 값처럼 따옴표로 감싸므로{" "}
            <C>{`[{"city, country":"London, UK"}]`}</C>는 헤더 <C>&quot;city, country&quot;</C>와 행{" "}
            <C>&quot;London, UK&quot;</C>를 만듭니다.
          </Item>
          <Item>
            <strong>단순 값의 배열.</strong> <C>[1,2,3]</C> 같은 배열은 항목마다 한 행씩 있는 단일{" "}
            <C>value</C> 열을 만듭니다. <C>{`[{"name":"Ada"},"Alan"]`}</C> 같은 혼합 배열에서는
            객체가 자기 열을 채우고 단순 값은 <C>value</C> 열에 들어갑니다. 결과는{" "}
            <C>name,value</C>, 그다음 <C>Ada,</C>와 <C>,Alan</C>입니다.
          </Item>
        </List>
        <Pre label="중첩 값, 따옴표, 줄바꿈">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="단순 값의 배열">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="스프레드시트에서 CSV 열기">
        <P>
          출력은 항상 쉼표로 구분됩니다. 유럽 대부분처럼 쉼표를 소수점 구분자로 쓰는 로케일의
          Excel은 <C>.csv</C> 파일을 직접 열 때 세미콜론을 기대합니다. 그런 경우에는 가져오기
          대화 상자(데이터, 텍스트/CSV에서)를 사용해 쉼표 구분자를 고르거나,{" "}
          <ToolLink id="csv-json" locale="ko">CSV를 JSON으로 변환</ToolLink>으로 변환하세요. 이
          도구는 같은 JSON에서 세미콜론이나 탭으로 구분된 출력을 만들 수 있습니다.
        </P>
        <P>
          Google Sheets와 LibreOffice는 텍스트를 붙여 넣거나 가져올 때 쉼표를 자동으로
          감지합니다.
        </P>
      </Section>

      <Section title="브라우저 안에서 실행">
        <P>
          파싱과 변환은 브라우저에 내장된 <C>JSON.parse</C>로 브라우저 안에서 이루어집니다. 도구는
          데이터로 네트워크 요청을 보내지 않고 저장하지도 않으므로, 신뢰할 수 있는 기기라면 고객
          레코드나 내부 필드가 담긴 내보내기 파일에도 써도 괜찮습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="ko">CSV를 JSON으로 변환</ToolLink>은 양방향으로
            변환하며 쉼표, 세미콜론, 탭 중에서 고를 수 있습니다.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>는 변환하기 전에 입력을
            검증하고 보기 좋게 출력합니다.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="ko">JSON을 YAML로 변환</ToolLink>과{" "}
            <ToolLink id="json-toon" locale="ko">JSON을 TOON으로 변환</ToolLink>은 같은 데이터를
            다른 텍스트 형식으로 변환합니다.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSON을 CSV로 어떻게 변환하나요?",
      answer:
        "객체로 이루어진 JSON 배열을 JSON 배열 필드에 붙여 넣고 CSV로 변환을 누르세요. 각 객체는 한 행이 되고, 어느 객체에서든 발견된 모든 키는 한 열이 됩니다. 결과는 CSV 출력에서 복사하세요.",
    },
    {
      question: "도구가 '입력은 JSON 배열이어야 합니다'라고 표시하는 이유는 무엇인가요?",
      answer:
        "입력이 JSON으로는 파싱되었지만 배열이 아닌 경우이며, 대개 단일 객체입니다. [{\"name\":\"Ada\"}]처럼 대괄호로 감싸거나, 더 큰 응답에서 먼저 배열을 골라내세요.",
    },
    {
      question: "중첩 객체와 배열은 어떻게 되나요?",
      answer:
        "{\"x\":1}처럼 간결한 JSON 텍스트로 한 셀에 기록되며, 따옴표로 감싸고 안쪽 따옴표는 두 번 씁니다. 잃어버리는 것은 없지만 별도 열로 나뉘지는 않습니다. 중첩 필드를 별도 열로 쓰려면 먼저 추출하세요.",
    },
    {
      question: "객체마다 키가 다르면 어떻게 되나요?",
      answer:
        "헤더에는 어느 객체에든 나타나는 모든 키가 처음 나타난 순서대로 들어갑니다. 어떤 키가 없는 행은 그 열에 빈 셀을 받으며, null 값도 빈 셀로 기록됩니다.",
    },
  ],
};
