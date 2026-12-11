import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "목록 비교: 두 목록의 차이 찾기",
  features: [
    "목록 1에만 있는 항목, 목록 2에만 있는 항목, 두 목록에 모두 있는 항목",
    "한 줄에 한 항목, 앞뒤 공백은 잘라 내고 빈 줄은 무시",
    "모든 결과에서 중복 항목은 한 번만 표시",
    "결과마다 항목 개수 표시",
    "클릭 한 번으로 각 결과 복사",
    "브라우저 안에서 실행",
  ],
  body: (
    <>
      <Section title="두 목록 비교하기">
        <P>
          한 목록을 <strong>목록 1</strong>에, 다른 목록을 <strong>목록 2</strong>에 한 줄에 한
          항목씩 붙여 넣고 <strong>목록 비교</strong>를 누르세요. 항목 개수와 복사 버튼이 딸린 세
          가지 결과가 나옵니다: <strong>목록 1에만 있음</strong>, <strong>목록 2에만 있음</strong>,{" "}
          <strong>두 목록에 모두 있음</strong>.
        </P>
        <P>규칙은 단순하고 정확합니다.</P>
        <List>
          <Item>각 줄이 한 항목입니다. 줄 앞뒤의 공백과 탭은 잘라 냅니다.</Item>
          <Item>빈 줄은 무시합니다.</Item>
          <Item>
            일치 여부는 정확히, 대소문자를 구분해 판단합니다. <C>Bob@example.com</C>과{" "}
            <C>bob@example.com</C>은 서로 다른 항목입니다.
          </Item>
          <Item>
            결과에서 중복은 제거됩니다. 각 결과는 항목을 한 번만, 해당 목록에 처음 나타난 순서대로
            나열합니다(두 목록에 모두 있음은 목록 1의 순서를 따릅니다).
          </Item>
        </List>
        <P>
          비교는 브라우저 안에서 실행되며, 도구는 목록을 전송하거나 저장하지 않습니다.
        </P>
      </Section>

      <Section title="3단계로 두 목록 비교하기">
        <List ordered>
          <Item>첫 번째 목록을 목록 1에 한 줄에 한 항목씩 붙여 넣습니다.</Item>
          <Item>두 번째 목록을 목록 2에 붙여 넣습니다.</Item>
          <Item>
            <strong>목록 비교</strong>를 누른 다음, 필요한 결과를 제목 옆의 복사 아이콘으로
            복사합니다. <strong>초기화</strong>는 두 목록을 모두 비웁니다.
          </Item>
        </List>
      </Section>

      <Section title="목록 1에만, 목록 2에만, 두 목록 모두에">
        <P>
          세 가지 결과는 기본적인 집합 연산입니다. A가 목록 1이고 B가 목록 2라면,{" "}
          <strong>목록 1에만 있음</strong>은 차집합 A - B, <strong>목록 2에만 있음</strong>은 B - A,{" "}
          <strong>두 목록에 모두 있음</strong>은 A와 B의 교집합입니다. 두 &quot;~에만 있음&quot;
          결과를 합치면 대칭 차집합, 즉 두 목록 중 정확히 한쪽에만 있는 모든 항목이 됩니다.
        </P>
        <Pre label="예시">{`
목록 1: apple, banana, orange   (한 줄에 하나씩)
목록 2: banana, grape, orange

목록 1에만 있음 (1): apple
목록 2에만 있음 (1): grape
두 목록에 모두 있음 (2):  banana, orange
`}</Pre>
        <P>
          벤 다이어그램으로 보면 <C>apple</C>은 왼쪽 원에만, <C>grape</C>는 오른쪽 원에만 있고,{" "}
          <C>banana</C>와 <C>orange</C>는 겹치는 부분에 있습니다.
        </P>
      </Section>

      <Section title="주요 활용 사례">
        <P>
          대표적인 작업은 다음과 같습니다. 뉴스레터 구독자 중 CRM 내보내기에 빠진 사람 찾기, 창고
          보고서에는 있지만 쇼핑몰에는 없는 SKU 찾기, 두 번의 내보내기 사이에 그룹에 들어오거나
          나간 사용자 이름 찾기. 아래는 흔히 보는 지저분한 이메일 목록으로, 불필요한 공백, 중복,
          대소문자 차이가 섞여 있습니다.
        </P>
        <Pre label="이메일 목록">{`
목록 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

목록 2:
bob@example.com
carol@example.com
dave@example.com

목록 1에만 있음 (2): alice@example.com, Bob@example.com
목록 2에만 있음 (2): bob@example.com, dave@example.com
두 목록에 모두 있음 (1):  carol@example.com
`}</Pre>
        <P>
          들여쓰기된 <C>alice@example.com</C> 중복은 공백이 잘린 뒤 한 번만 표시되지만,{" "}
          <C>Bob@example.com</C>과 <C>bob@example.com</C>은 대소문자가 달라서 일치하지 않습니다.
          해결 방법은 아래 팁을 참고하세요.
        </P>
        <SubSection title="Excel 또는 Google Sheets 열 비교하기">
          <P>
            스프레드시트에서 한 열을 선택해 복사한 뒤 목록 1에 붙여 넣고, 다른 열도 같은 방법으로
            목록 2에 붙여 넣으세요. 각 셀이 한 줄씩 들어가며, 모든 줄의 앞뒤를 잘라 내므로 Windows
            줄 끝 문자도 처리됩니다. 한 번에 한 열씩 복사하세요. 여러 열을 복사하면 각 행이 셀
            사이에 탭이 들어간 한 줄로 붙여 넣어져 행 전체가 하나의 항목이 됩니다.
          </P>
        </SubSection>
        <SubSection title="지갑 주소 목록 비교하기">
          <P>
            허용 목록(allowlist)을 토큰 보유자나 에어드롭 수령자와 비교하는 것도 같은 방식이지만,
            한 가지 주의할 점이 있습니다. 이더리움 주소는 대소문자가 섞인{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55 체크섬</Ext> 형식으로 쓰이는
            경우가 많은 반면, 많은 내보내기 파일은 소문자를 씁니다.{" "}
            <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>와 그 소문자 형태는 같은 주소지만
            텍스트가 다르므로 일치하지 않습니다. 먼저{" "}
            <ToolLink id="case-converter" locale="ko">대소문자 변환기</ToolLink>로 두 목록을 모두
            소문자로 바꾸세요. 주소 하나의 체크섬 형태를 확인하거나 만들려면{" "}
            <ToolLink id="address-checksum" locale="ko">주소 체크섬 도구</ToolLink>를 사용하세요.
          </P>
        </SubSection>
      </Section>

      <Section title="깔끔한 결과를 위한 팁">
        <Table
          caption="흔한 문제와 해결 방법"
          head={["문제", "해결 방법"]}
          rows={[
            [
              "같은 항목인데 대소문자가 다름",
              <>
                먼저 두 목록의{" "}
                <ToolLink id="case-converter" locale="ko">대소문자를 통일</ToolLink>하세요
              </>,
            ],
            [
              "한 줄에 쉼표로 구분된 목록",
              "먼저 편집기에서 각 쉼표를 줄바꿈으로 바꾸세요. 한 줄 전체가 하나의 항목으로 취급됩니다",
            ],
            [
              "결과를 알파벳순으로 정렬해야 함",
              <>
                결과를 <ToolLink id="line-sorter" locale="ko">줄 정렬기</ToolLink>에 붙여 넣으세요
              </>,
            ],
            [
              "한 목록 안의 중복",
              <>
                결과는 이미 중복이 제거되어 있습니다. 목록 하나를 정리하려면{" "}
                <ToolLink id="remove-duplicates" locale="ko">중복 제거</ToolLink>를 사용하세요
              </>,
            ],
          ]}
        />
        <P>
          줄 양 끝의 공백만 잘라 냅니다. 항목 안의 공백은 그대로 유효하므로, 공백이 두 개인{" "}
          <C>New  York</C>은 <C>New York</C>과 일치하지 않습니다.
        </P>
      </Section>

      <Section title="목록 비교와 텍스트 비교의 차이">
        <P>
          목록 비교는 순서와 위치를 무시하고, 항목이 다른 목록에 있는지만 확인합니다. 이메일, ID,
          주소처럼 집합으로 다루는 데이터에 알맞습니다. 문서, 계약서, 설정 파일의 두 버전처럼
          순서가 중요하다면{" "}
          <ToolLink id="text-comparer" locale="ko">순서가 중요한 텍스트를 비교하는 도구</ToolLink>
          를 사용하세요. 추가되거나 삭제된 단어나 문자를 제자리에서 강조해 줍니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "두 목록을 비교해 차이를 어떻게 찾나요?",
      answer:
        "각 목록을 해당 상자에 한 줄에 한 항목씩 붙여 넣고 목록 비교를 누르세요. 목록 1에만 있음과 목록 2에만 있음이 다른 목록에 없는 항목을 개수, 복사 버튼과 함께 보여 줍니다.",
    },
    {
      question: "두 목록에 모두 있는 항목은 어떻게 찾나요?",
      answer:
        "목록 비교를 누르면 두 목록에 모두 있음 결과가 두 목록 모두에 나타나는 모든 항목을 각각 한 번씩, 목록 1의 순서대로 보여 줍니다. 이것이 두 목록의 교집합입니다.",
    },
    {
      question: "비교할 때 대소문자를 구분하나요?",
      answer:
        "네. 항목이 정확히 일치해야 하므로 Apple과 apple은 서로 다릅니다. 대소문자를 무시해야 한다면 먼저 대소문자 변환기로 두 목록을 같은 대소문자로 바꾸세요.",
    },
    {
      question: "쉼표로 구분된 목록도 비교할 수 있나요?",
      answer:
        "직접은 안 됩니다. 각 줄이 한 항목이므로 쉼표로 구분된 줄은 하나의 항목으로 취급됩니다. 먼저 편집기의 찾기 및 바꾸기 등으로 쉼표를 줄바꿈으로 바꾸세요.",
    },
    {
      question: "Excel 열 두 개를 온라인으로 어떻게 비교하나요?",
      answer:
        "Excel이나 Google Sheets에서 한 열을 복사해 목록 1에 붙여 넣고, 다른 열을 목록 2에 붙여 넣은 뒤 목록 비교를 누르세요. 각 셀이 한 줄이 됩니다. 여러 열로 된 행은 하나의 항목으로 취급되므로 한 번에 한 열씩 복사하세요.",
    },
    {
      question: "중복은 제거되나요?",
      answer:
        "네, 결과에서 제거됩니다. 한 목록에 어떤 항목이 여러 번 나타나면 해당 결과에 한 번만 표시됩니다. 입력은 바뀌지 않습니다.",
    },
  ],
};
