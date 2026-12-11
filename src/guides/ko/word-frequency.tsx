import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "단어 빈도 카운터",
  features: [
    "입력하는 즉시 각 단어가 몇 번 나오는지 계산",
    "횟수, 비율, 막대가 포함된 순위 목록",
    "119개 일반 영어 불용어를 걸러 내는 선택형 필터",
    "기본적으로 대소문자 무시, 대소문자 구분 옵션 제공",
    "최소 단어 길이 필터",
    "악센트 문자와 모든 문자 체계 지원",
    "상위 1개부터 500개까지 단어 표시",
  ],
  body: (
    <>
      <Section title="단어 빈도 세기">
        <P>
          <strong>텍스트 입력</strong>에 텍스트를 붙여 넣으세요. 입력하는 즉시 횟수가 갱신됩니다. 두
          상자에 <strong>전체 단어</strong>와 <strong>고유 단어</strong>가 표시되고,{" "}
          <strong>단어 빈도</strong> 목록은 가장 많이 나온 단어부터 적게 나온 단어 순으로 순위를
          매기며, 각 단어마다 횟수, 전체 대비 비율, 1위 단어를 기준으로 한 막대를 보여 줍니다.
        </P>
        <P>네 가지 설정이 결과를 결정합니다.</P>
        <List>
          <Item>
            <strong>상위 N개 단어 표시</strong>: 나열할 행 수로, 기본값은 25이고 최대 500입니다. 위의
            합계는 항상 모든 단어를 포함합니다.
          </Item>
          <Item>
            <strong>최소 단어 길이</strong>: 이보다 짧은 단어는 건너뜁니다. 기본값은 1입니다.
          </Item>
          <Item>
            <strong>일반적인 단어 무시 (the, and, is 등)</strong>: 기본으로 켜져 있으며, 119개 일반
            영어 불용어를 제외합니다.
          </Item>
          <Item>
            <strong>대소문자 구분</strong>: 기본으로 꺼져 있습니다. 꺼져 있으면 <C>Cat</C>과{" "}
            <C>cat</C>을 함께 세고 소문자로 나열합니다. 켜면 따로 세고 쓰인 그대로 나열합니다.
          </Item>
        </List>
      </Section>

      <Section title="실습 예시">
        <Pre label="텍스트">{wordFrequencySample}</Pre>
        <P>기본 설정에서는 전체 단어 16개, 고유 단어 12개가 나옵니다.</P>
        <Table
          caption="기본 설정의 상위 단어"
          head={["순위", "단어", "횟수", "비율"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>이 예시에서 단어를 세는 방식에 대해 몇 가지를 알 수 있습니다.</P>
        <List>
          <Item>
            <strong>비율은 집계된 단어를 기준으로 합니다.</strong> 불용어를 먼저 제거하므로 16개 중
            2개는 12.5%입니다. 불용어 옵션을 해제하면 <C>the</C>가 26개 중 5개, 19.2%로 1위가
            됩니다.
          </Item>
          <Item>
            <strong>횟수가 같으면 처음 나온 순서를 따릅니다.</strong> <C>cat</C>, <C>hat</C>,{" "}
            <C>cats</C>, <C>42</C>는 모두 두 번 나오며, 처음 등장한 순서대로 나열됩니다.
          </Item>
          <Item>
            <strong>어간 추출은 하지 않습니다.</strong> <C>cat</C>, <C>cats</C>,{" "}
            <C>cat&apos;s</C>는 서로 다른 세 단어이며, <C>hat</C>과 <C>hats</C>도 마찬가지입니다.
          </Item>
          <Item>
            <strong>숫자도 단어로 셉니다.</strong> 그래서 <C>42</C>가 목록에 나옵니다. 최소 단어
            길이를 4로 올리면 <C>cats</C>(2), <C>cat&apos;s</C>, <C>cat-lovers</C>, <C>rule</C>,{" "}
            <C>hats</C>만 남아 6단어, 고유 단어 5개가 됩니다.
          </Item>
        </List>
      </Section>

      <Section title="단어를 나누는 방식">
        <P>
          단어는 브라우저가 더블 클릭으로 단어를 선택할 때 쓰는 것과 같은 규칙인 Unicode 단어 분할로
          찾습니다. 모든 문자 체계의 글자와 숫자는 단어에 속하고, 나머지는 구분자입니다. 그 결과는
          다음과 같습니다.
        </P>
        <List>
          <Item>
            축약형과 소유격은 하나로 유지됩니다. <C>cat&apos;s</C>, <C>don&apos;t</C>.
          </Item>
          <Item>
            하이픈으로 연결된 복합어는 하나로 유지됩니다. <C>Cat-lovers</C>는 한 단어이며{" "}
            <C>cat-lovers</C>로 나열됩니다.
          </Item>
          <Item>쉼표, 마침표, 콜론, 큰따옴표 같은 문장 부호는 단어에 붙지 않습니다.</Item>
          <Item>
            <strong>악센트 문자와 다른 문자 체계도 단어의 일부입니다.</strong>{" "}
            <C>Café naïve résumé café</C>는 <C>café</C>(2), <C>naïve</C>, <C>résumé</C>를 내고,{" "}
            <C>Привет мир, привет</C>는 <C>привет</C>(2)과 <C>мир</C>를 냅니다. 별도의 결합 부호로
            입력한 악센트도 미리 조합된 글자와 같은 단어로 셉니다.
          </Item>
        </List>
      </Section>

      <Section title="불용어와 대소문자">
        <P>
          불용어는 관사, 대명사, 전치사, 조동사처럼 짧고 자주 쓰이는 단어입니다(<C>the</C>,{" "}
          <C>and</C>, <C>is</C>, <C>of</C>, <C>you</C>, <C>would</C>). 이를 걸러 내면 텍스트의 주제
          단어가 위로 올라오며, 키워드 점검이나 콘텐츠 분석에서는 대개 이것이 원하는 결과입니다. 목록은
          영어 전용입니다.
        </P>
        <P>
          불용어는 <strong>대소문자 구분</strong>을 켜도 대소문자와 관계없이 비교하므로, 문장 첫머리의
          대문자 <C>The</C>도 <C>the</C>처럼 걸러집니다. 위 예시에서 대소문자 구분 모드도 여전히 16단어,
          고유 단어 12개를 세며, 유일한 차이는 <C>Cat-lovers</C>가 대문자를 유지한다는 점입니다. 이름이나
          약어를 일반 단어와 구별해야 할 때 대소문자 구분을 켜세요.
        </P>
      </Section>

      <Section title="활용 방법">
        <List>
          <Item>초안, README, 릴리스 노트에서 지나치게 많이 쓴 단어 찾기.</Item>
          <Item>랜딩 페이지나 글이 실제로 어떤 용어를 강조하는지 확인하기.</Item>
          <Item>상태 코드, 태그, 이벤트 이름처럼 붙여 넣은 열에서 가장 흔한 값 찾기.</Item>
        </List>
        <P>
          모든 처리는 입력하는 즉시 브라우저에서 실행되며, 텍스트는 어디로도 전송되거나 저장되지
          않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            문자, 단어, 문장, 줄 수를 세는{" "}
            <ToolLink id="text-analyzer" locale="ko">텍스트 분석기</ToolLink>.
          </Item>
          <Item>
            목록에서 서로 다른 값만 얻으려면{" "}
            <ToolLink id="remove-duplicates" locale="ko">중복 줄 제거</ToolLink>.
          </Item>
          <Item>
            A에서 Z, 또는 Z에서 A 순으로{" "}
            <ToolLink id="line-sorter" locale="ko">줄 정렬</ToolLink>.
          </Item>
          <Item>
            일관된 대소문자로 된 텍스트에서 대소문자를 구분해 세고 싶다면, 세기 전에{" "}
            <ToolLink id="case-converter" locale="ko">텍스트의 대소문자 변환</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "각 단어가 몇 번 나오는지 세려면 어떻게 하나요?",
      answer:
        "입력란에 텍스트를 붙여 넣으세요. 도구가 모든 단어를 횟수와 전체 대비 비율과 함께 가장 많이 나온 순서로 나열하며, 입력하는 즉시 갱신합니다.",
    },
    {
      question: "불용어란 무엇인가요?",
      answer:
        "불용어는 the, and, is, of처럼 아주 흔한 단어입니다. 일반적인 단어 무시를 켜면 119개 영어 불용어가 횟수와 비율에서 제외되어 의미 있는 단어가 두드러집니다.",
    },
    {
      question: "cat과 cats는 같은 단어로 세나요?",
      answer:
        "아니요. 도구는 어간 추출을 하지 않으므로 단수형과 복수형, cat's 같은 소유격, 그 밖의 변형을 따로 셉니다.",
    },
    {
      question: "단어 카운터는 악센트 문자에서도 동작하나요?",
      answer:
        "네. 단어는 Unicode 단어 분할로 찾으므로 café, naïve와 키릴 문자, 그리스 문자 등 다른 문자 체계의 단어도 온전히 셉니다. 불용어 목록은 영어 전용입니다.",
    },
  ],
};
