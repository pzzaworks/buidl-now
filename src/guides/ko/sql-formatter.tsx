import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SQL 포매터: 절마다 한 줄씩 정리하기",
  features: [
    "표준 SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake 등의 쿼리 포맷",
    "각 절을 새 줄에서 시작하고 내용은 2칸 들여쓰기",
    "SQL 키워드를 대문자로 바꾸고 LEFT JOIN 같은 여러 단어 키워드는 한데 유지",
    "문자열 리터럴, 따옴표로 감싼 식별자, 주석은 작성한 그대로 유지",
    "선택한 방언으로 읽을 수 없는 쿼리 알림",
    "클릭 한 번으로 결과 복사",
    "브라우저 안에서 실행",
  ],
  body: (
    <>
      <Section title="SQL 쿼리 포맷하기">
        <P>
          <strong>SQL 방언</strong>에서 데이터베이스를 고르고, <strong>SQL 입력</strong>에 쿼리를
          붙여 넣은 뒤 <strong>SQL 포맷</strong>을 누르세요. 결과는 <strong>포맷된 SQL</strong>에
          복사 버튼과 함께 표시되며, <strong>초기화</strong>는 두 상자를 모두 비웁니다. 로그나
          ORM에서 나온 한 줄짜리 쿼리도 한눈에 읽을 수 있게 됩니다.
        </P>
        <Pre label="SQL 입력">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="포맷된 SQL">{`
SELECT
  status,
  count(*) AS total
FROM
  orders
GROUP BY
  status
HAVING
  count(*) > 5
ORDER BY
  total DESC
`}</Pre>
      </Section>

      <Section title="포매터가 하는 일">
        <P>
          포맷은 오픈 소스 라이브러리인{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>가
          담당합니다. 이 라이브러리는 공백을 바꾸기 전에 선택한 방언의 규칙에 따라 쿼리를 토큰으로
          나눕니다.
        </P>
        <List>
          <Item>
            각 절 키워드(<C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>, <C>GROUP BY</C>,{" "}
            <C>ORDER BY</C> 등)가 줄을 시작하고, 절의 내용은 2칸 들여쓰기되어 한 줄에 열이나 조건
            하나씩 놓입니다.
          </Item>
          <Item>
            <C>AS</C>, <C>DESC</C>, <C>TRUE</C> 같은 키워드는 대문자로 바뀝니다. <C>count</C> 같은
            함수 이름과 테이블 이름, 열 이름은 원래 대소문자를 유지합니다.
          </Item>
          <Item>
            조인은 조건과 함께 한 줄에 남고, 짧은 목록은 인라인으로 유지되며, 서브쿼리는 괄호 안에서
            들여쓰기됩니다.
          </Item>
        </List>
        <Pre label="포맷된 SQL">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="포맷된 SQL">{`
SELECT
  name,
  (
    SELECT
      count(*)
    FROM
      orders o
    WHERE
      o.user_id = u.id
  ) AS orders
FROM
  users u
`}</Pre>
        <P>
          <C>;</C>로 구분된 여러 문은 차례로 포맷되며 사이에 빈 줄이 들어갑니다. SQL 키워드는
          대소문자를 구분하지 않으므로 대문자로 바꿔도 데이터베이스에는 아무 차이가 없습니다. 예를
          들어{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            PostgreSQL 어휘 구조
          </Ext>{" "}
          문서를 참고하세요.
        </P>
      </Section>

      <Section title="문자열과 주석은 그대로 둡니다">
        <P>
          문자열 리터럴, 따옴표로 감싼 식별자, 주석은 하나의 토큰이므로, 그 안의 단어와 쉼표는
          절대 대문자로 바뀌거나 나뉘지 않습니다. <C>{`'where are you, and why'`}</C>와 비교하는
          쿼리는 그 값을 그대로 유지합니다.
        </P>
        <Pre label="포맷된 SQL">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          <C>--</C> 줄 주석은 줄바꿈을 유지하므로, 그 뒤의 코드는 다음 줄에서 계속 유효합니다.
        </P>
        <Pre label="SQL 입력">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="포맷된 SQL">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="방언 고르기">
        <P>
          데이터베이스마다 식별자를 감싸는 방식과 플레이스홀더를 쓰는 방식이 다르므로, 쿼리를
          작성한 대상 방언을 고르세요. <strong>표준 SQL</strong>은 <C>?</C> 플레이스홀더는 받지만
          PostgreSQL의 번호 붙은 <C>$1</C>은 받지 않습니다. <strong>PostgreSQL</strong>을 선택하면{" "}
          <C>select * from t where id = $1 and x = ?</C>는 다음과 같이 포맷됩니다.
        </P>
        <Pre label="포맷된 SQL">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          <C>`name`</C> 같은 MySQL 백틱 식별자와 <C>[name]</C> 같은 SQL Server 대괄호 식별자는 각자의
          방언에서 작동합니다. 플레이스홀더는 그대로 유지되므로, ORM 쿼리를 먼저 포맷한 뒤 나중에
          값을 대입할 수 있습니다.
        </P>
      </Section>

      <Section title="오류">
        <P>
          선택한 방언이 쿼리를 읽을 수 없으면, 도구는 결과 대신 줄과 열이 포함된 오류를 보여
          줍니다. <strong>표준 SQL</strong>에서 위의 <C>$1</C> 쿼리는 다음 오류를 냅니다.
        </P>
        <Pre label="오류">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          닫히지 않은 문자열이나 괄호도 같은 방식으로 보고됩니다. 다만 포매터는 검증기가 아닙니다.
          쿼리를 배치하는 데 필요한 것만 확인하므로, 테이블 이름이 빠졌거나 알 수 없는 열이 있는
          쿼리도 포맷될 수 있습니다. 쿼리를 검증하려면 데이터베이스에서 실행해 보세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          포맷은 브라우저 안에서 실행됩니다. 쿼리는 서버로 전송되지 않고, 실행되지 않으며, 저장되지
          않으므로 그 안의 테이블 이름, 열 이름, 값은 사용자의 기기에만 남습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>는 JSON으로 반환된 쿼리
            결과에 씁니다.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="ko">CSV를 JSON으로 변환</ToolLink>은 내보낸 결과
            집합에 씁니다.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="ko">텍스트 비교기</ToolLink>로 포맷된 쿼리를
            원본과 대조할 수 있습니다.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="ko">Epoch 타임스탬프 변환기</ToolLink>는
            타임스탬프 열에 씁니다.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "SQL 쿼리는 어떻게 포맷하나요?",
      answer:
        "SQL 방언을 고르고 쿼리를 붙여 넣은 뒤 SQL 포맷을 누르세요. SELECT, FROM, WHERE, GROUP BY, ORDER BY 같은 각 절이 줄을 시작하고, 그 내용은 2칸 들여쓰기되며, 키워드는 대문자로 바뀝니다.",
    },
    {
      question: "SQL 포매터가 쿼리를 검증하나요?",
      answer:
        "일부만 검증합니다. 닫히지 않은 문자열이나 괄호, 다른 데이터베이스의 문법처럼 선택한 방언이 읽을 수 없는 쿼리는 줄과 열 번호와 함께 보고됩니다. 없는 테이블, 알 수 없는 열 등 데이터베이스가 잡아낼 다른 실수는 확인하지 않습니다.",
    },
    {
      question: "포맷하면 쿼리의 동작이 바뀔 수 있나요?",
      answer:
        "아니요. 공백과 키워드의 대소문자만 바뀝니다. 문자열 리터럴, 따옴표로 감싼 식별자, 주석은 작성한 그대로 유지되고, -- 줄 주석은 줄바꿈을 유지하므로 그 뒤의 코드가 주석 처리되지 않습니다.",
    },
    {
      question: "어떤 SQL 방언을 지원하나요?",
      answer:
        "표준 SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Amazon Redshift, DuckDB, Spark SQL, Trino / Presto, Hive, Db2입니다. 식별자, 플레이스홀더, 키워드가 인식되도록 쿼리를 작성한 대상 방언을 고르세요.",
    },
  ],
};
