import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "GraphQL 포매터: 쿼리와 스키마 들여쓰기",
  features: [
    "Prettier로 GraphQL 쿼리, 뮤테이션, 프래그먼트, 스키마 정의 포맷",
    "필드는 한 줄에 하나씩, 단계마다 공백 2칸 들여쓰기",
    "문자열과 # 주석은 작성한 그대로 유지",
    "구문 오류를 줄과 열 번호와 함께 표시",
    "클릭 한 번으로 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="GraphQL 쿼리 포맷하기">
        <P>
          쿼리, 뮤테이션, 구독, 프래그먼트, 스키마를 <strong>GraphQL 쿼리 / 스키마</strong>에
          붙여 넣고 <strong>GraphQL 포맷</strong>을 누르세요. 결과는 복사 버튼이 있는{" "}
          <strong>포맷된 GraphQL</strong>에 나타나며, <strong>초기화</strong>를 누르면 두 필드가
          모두 지워집니다. 네트워크 로그, cURL 명령, JSON 요청 본문에서 복사한 한 줄짜리 쿼리에
          특히 유용합니다.
        </P>
        <Pre label="입력">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="GraphQL 포맷">{`
query GetUser($id: ID!) {
  user(id: $id) {
    name
    email
    posts(first: 5) {
      title
    }
  }
}
`}</Pre>
      </Section>

      <Section title="포매터가 바꾸는 것">
        <P>
          도구는 문서를 파싱한 뒤 <Ext href="https://prettier.io/docs/">Prettier</Ext>의 GraphQL
          프린터로 다시 출력합니다. 따라서 레이아웃은 쿼리를 어떻게 입력했는지가 아니라 쿼리의
          구조에 따라 결정됩니다.
        </P>
        <List>
          <Item>
            선택 집합의 모든 필드는 입력에서 공백, 줄바꿈,{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              의미 없는 쉼표
            </Ext>{" "}
            중 무엇으로 구분했든 각자 한 줄을 차지합니다.
          </Item>
          <Item>중괄호 단계마다 공백 2칸씩 들여씁니다.</Item>
          <Item>
            인자와 변수 정의는 80자 안에 들어가면 사이에 <C>, </C>를 넣어 한 줄에 두고, 들어가지
            않으면 하나씩 한 줄에 씁니다.
          </Item>
          <Item>콜론 뒤에는 공백 하나, 여는 중괄호 앞에도 공백 하나를 둡니다.</Item>
        </List>
        <Pre label="입력">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="GraphQL 포맷">{`
query Search(
  $term: String!
  $first: Int = 10
  $after: String
  $orderBy: SearchOrder
) {
  search(term: $term, first: $first, after: $after, orderBy: $orderBy) {
    id
  }
}
`}</Pre>
        <P>
          문자열 값과 주석은 작성한 그대로 유지됩니다. 문자열 안의 콜론이나 쉼표는 값의
          일부이며, <C>#</C> 주석은 독립된 줄에 남거나 원래 작성된 줄의 끝에 남습니다.
        </P>
        <Pre label="입력">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="GraphQL 포맷">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="GraphQL 포맷">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="구문 오류">
        <P>
          유효한 GraphQL 구문이 아닌 문서는 포맷되지 않습니다. 대신 오류가 문제를 줄과 열 번호와
          함께 알려 줍니다. 예를 들어 끝나지 않은 <C>{"query { user {"}</C>에는{" "}
          <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C>가, 닫는 중괄호가 하나 더
          있으면 <C>{'Syntax Error: Unexpected "}". (1:32)'}</C>가 표시됩니다.{" "}
          <C>{"posts(first: 5) { title }"}</C>처럼 필드 선택만 있는 것도 문서가 아니므로, 먼저{" "}
          <C>{"query { ... }"}</C>로 감싸세요.
        </P>
        <P>
          이 도구는 구문만 검사합니다. 스키마를 모르기 때문에 철자가 틀린 필드나 빠진 인자가
          있어도 경고 없이 포맷합니다. 스키마에 대한 쿼리 검사는 서버나 GraphQL IDE가 합니다.
        </P>
      </Section>

      <Section title="GraphQL 문서 간단히 알아보기">
        <P>
          <Ext href="https://spec.graphql.org/October2021/">GraphQL 명세</Ext>는 이 도구가 포맷할
          수 있는 두 종류의 문서를 정의합니다. 실행 가능한 문서에는 오퍼레이션과 프래그먼트가
          들어갑니다. 스키마 정의 언어(SDL)는 서버가 노출하는 타입을 기술합니다.
        </P>
        <Table
          caption="자주 쓰는 GraphQL 키워드"
          head={["키워드", "종류", "용도"]}
          rows={[
            [<C key="k">query</C>, "오퍼레이션", "데이터 읽기. 익명 쿼리에서는 키워드를 생략할 수 있음"],
            [<C key="k">mutation</C>, "오퍼레이션", "데이터를 변경하고 결과를 반환"],
            [<C key="k">subscription</C>, "오퍼레이션", "이벤트가 발생할 때마다 결과 스트림을 받음"],
            [<C key="k">fragment</C>, "실행 가능", "...Name으로 펼쳐 쓰는 재사용 가능한 선택 집합"],
            [<C key="k">type</C>, "스키마", "필드를 가진 객체 타입"],
            [<C key="k">input</C>, "스키마", "인자로 쓰이는 객체 타입"],
            [<C key="k">enum</C>, "스키마", "허용되는 값의 고정된 집합"],
            [<C key="k">interface</C>, "스키마", "여러 객체 타입이 공유하는 필드"],
          ]}
        />
        <P>스키마 정의도 선택 집합처럼 필드를 한 줄에 하나씩 씁니다.</P>
        <Pre label="GraphQL 포맷">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          포맷은 브라우저에서 실행됩니다. 도구는 쿼리를 어떤 GraphQL 엔드포인트나 다른 곳으로도
          보내지 않고 저장하지도 않으므로, ID, 인자 속 토큰, 내부 필드 이름이 들어 있는 쿼리도
          기기 밖으로 나가지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <P>
          GraphQL 응답은 JSON이므로{" "}
          <ToolLink id="json-formatter" locale="ko">
            JSON 포매터
          </ToolLink>
          로 포맷하고{" "}
          <ToolLink id="json-path" locale="ko">
            JSON Path 찾기
          </ToolLink>
          로 중첩된 필드를 꺼내세요. 데이터베이스 쿼리에는{" "}
          <ToolLink id="sql-formatter" locale="ko">
            SQL 포매터
          </ToolLink>
          를, 리졸버 코드에는{" "}
          <ToolLink id="js-formatter" locale="ko">
            JavaScript 포매터
          </ToolLink>
          를 사용하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "GraphQL 쿼리를 온라인에서 포맷하려면 어떻게 하나요?",
      answer:
        "입력란에 쿼리를 붙여 넣고 GraphQL 포맷을 누르세요. 도구가 쿼리를 파싱해 필드를 한 줄에 하나씩, 단계마다 공백 두 칸씩 들여써서 출력하며, 결과를 복사할 수 있습니다.",
    },
    {
      question: "인자가 한 줄에 표시되는 이유는 무엇인가요?",
      answer:
        "인자와 변수 정의는 줄이 80자 안에 들어가는 동안 한 줄에 유지됩니다. 더 긴 목록은 인자 하나당 한 줄로 나뉩니다.",
    },
    {
      question: "GraphQL 포매터가 쿼리를 검증하나요?",
      answer:
        "구문은 검사합니다. 유효하지 않은 문서는 결과 대신 줄과 열 번호가 담긴 오류를 표시합니다. 스키마에 대해 필드나 인자를 검사하지는 않으므로, 그 용도로는 GraphQL 서버나 IDE를 사용하세요.",
    },
    {
      question: "포매터가 쿼리 내용을 바꿀 수 있나요?",
      answer:
        "레이아웃만 바꿉니다. 문자열, 주석, 이름, 값은 작성한 그대로 유지되므로 포맷된 쿼리는 원본과 의미가 완전히 같습니다.",
    },
    {
      question: "내 GraphQL 쿼리가 어딘가로 전송되나요?",
      answer:
        "아니요. 쿼리는 브라우저에서 포맷되며 GraphQL 서버로 전송되거나 저장되지 않습니다.",
    },
  ],
};
