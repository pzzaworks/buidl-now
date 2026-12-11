import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "줄 정렬기: 줄을 알파벳순으로 정렬하고 중복 제거",
  features: [
    "오름차순(A에서 Z) 또는 내림차순(Z에서 A)으로 줄 정렬",
    "대소문자를 구분하지 않거나 구분하는 비교",
    "첫 번째로 나온 줄을 남기고 중복 줄 제거",
    "빈 줄과 공백만 있는 줄 제거",
    "클릭 한 번으로 정렬 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="줄 목록 정렬하기">
        <P>
          <strong>입력 텍스트 (한 줄에 한 항목)</strong>에 목록을 붙여넣고,{" "}
          <strong>정렬 순서</strong>를 고르고, 세 가지 옵션을 설정한 뒤 <strong>줄 정렬</strong>을
          누릅니다. 결과는 <strong>정렬된 결과</strong>에 복사 버튼과 함께 나타납니다. 버튼을
          누르기 전에는 아무 일도 일어나지 않으므로, 옵션을 바꿔 가며 원하는 만큼 다시 정렬할 수
          있습니다. <strong>초기화</strong>는 입력과 출력을 모두 지웁니다.
        </P>
        <List>
          <Item>
            <strong>오름차순 (A → Z)</strong> 또는 <strong>내림차순 (Z → A)</strong>이 방향을
            정합니다. 페이지를 열면 오름차순이 선택되어 있습니다.
          </Item>
          <Item>
            <strong>대소문자 구분</strong>(기본값은 꺼짐)은 정렬과 중복 제거 모두에서 <C>Apple</C>과{" "}
            <C>apple</C>을 같은 텍스트로 볼지 정합니다.
          </Item>
          <Item>
            <strong>중복 제거</strong>(기본값은 꺼짐)는 각 줄이 처음 나온 것만 남깁니다.
          </Item>
          <Item>
            <strong>빈 줄 제거</strong>(기본값은 켜짐)는 빈 줄과 공백이나 탭만 있는 줄을
            없앱니다.
          </Item>
        </List>
        <P>
          단계는 항상 같은 순서로 실행됩니다. 먼저 빈 줄을 제거하고, 그다음 중복을 제거하며, 그
          뒤에야 남은 줄을 정렬합니다.
        </P>
      </Section>

      <Section title="옵션에 따라 결과가 달라지는 방식">
        <P>아래 네 가지 결과는 모두 하나가 비어 있는 같은 여섯 줄에서 시작합니다.</P>
        <Pre label="입력">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="옵션 조합별 정렬된 결과"
          head={["옵션", "정렬된 결과"]}
          rows={[
            ["기본값 (오름차순, 대소문자 구분 안 함)", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["중복 제거", <C key="o">Apple, banana, cherry</C>],
            ["중복 제거 + 대소문자 구분", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["중복 제거 + 내림차순 (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          출력은 항목마다 한 줄이며, 표에서는 공간을 아끼려고 쉼표로 이었을 뿐입니다. 알아 두면
          좋은 세부 사항은 다음과 같습니다.
        </P>
        <List>
          <Item>
            대소문자 구분이 꺼져 있으면 대소문자만 다른 줄은 같은 것으로 취급되어 입력에서의 순서를
            유지합니다. <C>Apple</C>이 <C>apple</C>보다 먼저 왔고, <C>banana</C>가{" "}
            <C>Banana</C>보다 먼저 왔습니다.
          </Item>
          <Item>
            중복 제거는 처음 본 표기를 남깁니다. 입력에서 <C>banana</C>가 <C>Banana</C>보다 먼저
            나오므로 소문자 쪽이 남습니다.
          </Item>
          <Item>
            대소문자 구분이 켜져 있으면, 나머지가 같은 경우 소문자 줄이 대문자로 시작하는 줄보다
            먼저 옵니다. 이것은 사전 순서이며, 모든 대문자가 모든 소문자보다 앞에 오는 일반{" "}
            <C>sort</C> 명령의 ASCII 순서와는 다릅니다.
          </Item>
        </List>
      </Section>

      <Section title="정렬 순서와 콜레이션">
        <P>
          줄은 JavaScript의{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>
          로 비교하며, 이 함수는 브라우저 언어의 콜레이션 규칙을 따릅니다. 이 규칙은{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>에서
          오므로, 악센트가 붙은 문자는 <C>z</C> 뒤가 아니라 기본 문자 옆(<C>é</C>는 <C>e</C> 근처)에
          정렬됩니다. 스웨덴어가 <C>å</C>를 <C>z</C> 뒤에 두는 것처럼 일부 언어에는 고유한 규칙이
          있으므로, 영어가 아닌 텍스트의 정확한 순서는 브라우저의 언어 설정에 따라 달라질 수
          있습니다.
        </P>
      </Section>

      <Section title="흔히 당황하는 경우">
        <List>
          <Item>
            <strong>숫자는 텍스트로 정렬됩니다.</strong> 비교는 문자 단위로 이루어지므로{" "}
            <C>10</C>, <C>9</C>, <C>100</C>, <C>2</C>는 <C>10</C>, <C>100</C>, <C>2</C>,{" "}
            <C>9</C>가 됩니다. 숫자 순서가 필요하다면 앞에 0을 채우세요(<C>002</C>, <C>009</C>,{" "}
            <C>010</C>).
          </Item>
          <Item>
            <strong>앞쪽 공백도 비교에 포함됩니다.</strong> 줄은 트리밍되지 않고 공백은 문자보다
            앞에 정렬되므로, <C>{"  zebra"}</C>가 <C>apple</C>보다 위에 옵니다. 들여쓰기에 의미가
            없다면 먼저 제거하세요.
          </Item>
          <Item>
            <strong>끝쪽 공백은 중복 제거를 방해합니다.</strong> <C>apple</C>과{" "}
            <C>{"apple "}</C>(끝에 공백이 있음)은 다른 줄이므로 둘 다 남습니다.
          </Item>
          <Item>
            <strong>빈 줄은 맨 위로 갑니다.</strong> 빈 줄 제거를 끄면, 오름차순에서 빈 줄이 다른
            모든 것보다 앞에 정렬됩니다. <C>b</C>, 빈 줄, <C>a</C>는 첫 줄이 비어 있고 그 뒤에{" "}
            <C>a</C>와 <C>b</C>가 오는 결과가 됩니다.
          </Item>
          <Item>
            <strong>입력이 비어 있으면 결과도 없습니다.</strong> 빈 상자를 정렬하면 출력이 없으며,
            빈 줄을 제거한 뒤 비게 되는 입력도 마찬가지입니다.
          </Item>
        </List>
      </Section>

      <Section title="관련 텍스트 도구">
        <List>
          <Item>
            한 목록에는 있고 다른 목록에는 없는 줄을 찾으려면{" "}
            <ToolLink id="list-comparer" locale="ko">목록 비교기</ToolLink>를 사용하세요.
          </Item>
          <Item>
            파일의 두 버전 사이에서 무엇이 바뀌었는지 보려면{" "}
            <ToolLink id="text-comparer" locale="ko">텍스트 비교기</ToolLink>나{" "}
            <ToolLink id="diff-viewer" locale="ko">Diff 뷰어</ToolLink>를 사용하세요. 양쪽을 먼저
            정렬하면 순서만 바뀐 변경은 드러나지 않습니다.
          </Item>
          <Item>
            텍스트에서 각 단어가 몇 번 나오는지 세려면{" "}
            <ToolLink id="word-frequency" locale="ko">단어 빈도 계산기</ToolLink>를 사용하세요.
          </Item>
          <Item>
            정렬하기 전에 대소문자를 통일하려면 줄을{" "}
            <ToolLink id="case-converter" locale="ko">대소문자 변환기</ToolLink>에 먼저 통과시키세요.
          </Item>
        </List>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          정렬, 중복 제거, 빈 줄 제거는 모두 브라우저에서 이루어집니다. 도구는 목록을 어디로도
          보내지 않고 저장하지도 않으므로, 사용 중인 기기를 신뢰할 수 있다면 이메일 주소, 호스트
          이름, 지갑 주소 목록에도 써도 괜찮습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "줄을 알파벳순으로 어떻게 정렬하나요?",
      answer:
        "한 줄에 한 항목씩 텍스트를 붙여넣고, 오름차순 (A → Z)을 선택한 상태로 줄 정렬을 누르세요. 역순이 필요하면 내림차순 (Z → A)을 고르세요. 결과는 정렬된 결과에 복사 버튼과 함께 나타납니다.",
    },
    {
      question: "중복 줄은 어떻게 제거하나요?",
      answer:
        "줄 정렬을 누르기 전에 중복 제거를 체크하세요. 각 줄이 처음 나온 것이 남습니다. 대소문자 구분이 꺼져 있으면 대문자와 소문자만 다른 줄도 중복으로 칩니다.",
    },
    {
      question: "왜 10이 2보다 먼저 오나요?",
      answer:
        "정렬기는 줄을 텍스트로, 문자 단위로 비교하며, 문자 1은 2보다 앞에 옵니다. 이 도구로 숫자를 값 순서로 정렬하려면 앞에 0을 채워 모두 같은 길이로 만드세요.",
    },
    {
      question: "똑같아 보이는 두 줄이 왜 둘 다 남았나요?",
      answer:
        "줄은 쓰인 그대로 비교되므로 끝의 공백, 탭, 다른 종류의 공백이 있으면 서로 다른 줄이 됩니다. 대소문자 구분이 켜져 있으면 대소문자 차이만으로도 두 줄이 모두 남습니다.",
    },
  ],
};
