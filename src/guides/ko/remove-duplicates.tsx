import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "목록에서 중복된 줄 제거하기",
  features: [
    "반복되는 줄을 제거하고 처음 나온 줄을 유지",
    "원래 줄 순서 유지",
    "기본적으로 대소문자를 구분하지 않으며, 대소문자 구분 옵션 제공",
    "원본 줄 수, 고유 줄 수, 제거된 중복 수 표시",
    "클릭 한 번으로 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="중복된 줄 제거하기">
        <P>
          목록을 <strong>입력 텍스트 (한 줄에 한 항목)</strong>에 붙여 넣고{" "}
          <strong>중복 제거</strong>를 누르세요. 각 줄이 하나의 항목입니다. 도구는 줄을 위에서
          아래로 훑으면서 처음 본 줄은 남기고 그 뒤에 나오는 복사본은 모두 버립니다. 정렬은 하지
          않으므로 결과는 원래 목록의 순서를 유지합니다.
        </P>
        <P>
          결과 위에는 <strong>원본 줄</strong>, <strong>고유 줄</strong>,{" "}
          <strong>제거된 중복</strong>의 세 가지 개수가 표시됩니다. 정리된 목록은 복사 버튼이
          있는 <strong>출력 (중복 제거됨)</strong>에 나타납니다. <strong>초기화</strong>를 누르면
          두 필드가 모두 지워집니다.
        </P>
        <Pre label="입력">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="출력 (기본값, 대소문자 구분 안 함)">{`
apple
banana
cherry
`}</Pre>
        <P>
          이 경우 개수는 원본 줄 6, 고유 줄 3, 제거된 중복 3으로 표시됩니다. 3번째 줄의{" "}
          <C>Apple</C>은 <C>apple</C>이 먼저 나왔기 때문에 제거된다는 점에 주의하세요. 두 줄이
          대소문자만 다르면 먼저 나온 줄의 표기가 남습니다.
        </P>
      </Section>

      <Section title="대소문자 구분 여부">
        <P>
          기본적으로 비교할 때 대소문자를 무시하므로 <C>Apple</C>, <C>apple</C>, <C>APPLE</C>은
          같은 항목으로 취급됩니다. 이들을 서로 다른 줄로 취급하려면{" "}
          <strong>대소문자 구분</strong>을 체크하세요. 옵션을 바꾸면 현재 결과가 지워지므로, 그
          후에 버튼을 다시 누르세요.
        </P>
        <Table
          caption="대소문자 구분 여부에 따른 같은 입력의 결과"
          head={["모드", "출력", "원본", "고유", "제거됨"]}
          rows={[
            ["기본값", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["대소문자 구분", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          대소문자를 무시할 때는 비교 전에 각 줄에 JavaScript의{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>
          를 적용합니다. 이는 완전한 Unicode 케이스 폴딩이 아니라 단순한 소문자 매핑이므로,
          사람이 보기에는 같은 몇몇 쌍이 별개로 남습니다. <C>Straße</C>와 <C>STRASSE</C>는 서로
          다른 줄이며, 터키어의 <C>İstanbul</C>과 <C>istanbul</C>도 마찬가지입니다.
        </P>
      </Section>

      <Section title="무엇이 중복으로 취급될까">
        <P>
          대소문자 옵션을 제외하면 두 줄은 한 글자도 빠짐없이 일치해야 합니다. 가장 흔히 놀라는
          부분은 공백입니다.
        </P>
        <List>
          <Item>
            <strong>앞뒤 공백도 셉니다.</strong> <C>apple</C>, <C>{"apple "}</C>(끝에 공백),{" "}
            <C>{" apple"}</C>(앞에 공백)은 서로 다른 세 줄이므로 아무것도 제거되지 않습니다. 먼저{" "}
            <ToolLink id="whitespace-remover" locale="ko">
              공백 제거기
            </ToolLink>
            에서 줄 트림을 눌러 목록을 정리한 다음 중복을 제거하세요.
          </Item>
          <Item>
            <strong>빈 줄도 줄입니다.</strong> 첫 번째 빈 줄은 남고, 그 뒤의 빈 줄은 다른 반복과
            마찬가지로 제거됩니다. <C>a</C>, 빈 줄, <C>b</C>, 빈 줄, <C>c</C>를 입력하면{" "}
            <C>a</C>, 빈 줄, <C>b</C>, <C>c</C>가 나옵니다. 원본 줄 5, 고유 줄 4, 제거 1입니다.
          </Item>
          <Item>
            <strong>줄 전체만 비교합니다.</strong> 줄 안의 쉼표, 탭 등 구분자는 줄의 일부입니다.
            쉼표로 구분된 목록의 중복을 없애려면 먼저 항목을 한 줄에 하나씩 놓으세요.
          </Item>
        </List>
      </Section>

      <Section title="코드로 같은 작업 하기">
        <P>
          목록이 파일이나 스크립트에 있다면, 다음 방법들이 이 도구처럼 처음 나온 줄과 원래 순서를
          유지합니다.
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C>도 중복을 제거하지만 줄을 정렬하기까지 하며, <C>uniq</C>만 쓰면 서로
          붙어 있는 반복만 제거됩니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          줄 비교는 브라우저에서 이루어집니다. 도구는 텍스트로 네트워크 요청을 보내지 않고
          저장하지도 않으므로, 업로드하고 싶지 않은 이메일 목록, 지갑 주소 목록, 로그 줄에 써도
          괜찮습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            목록에서 중복을 없앤 뒤에는{" "}
            <ToolLink id="line-sorter" locale="ko">
              줄 정렬기
            </ToolLink>
            로 A부터 Z, 또는 Z부터 A 순으로 정렬하세요.
          </Item>
          <Item>
            한 목록에는 있고 다른 목록에는 없는 항목을 찾으려면{" "}
            <ToolLink id="list-comparer" locale="ko">
              목록 비교기
            </ToolLink>
            로 두 목록을 비교하세요.
          </Item>
          <Item>
            반복을 제거하는 것만이 아니라 각 항목이 몇 번 반복되는지 알고 싶다면{" "}
            <ToolLink id="word-frequency" locale="ko">
              단어 빈도 계산기
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            무엇이 바뀌었는지 보려면{" "}
            <ToolLink id="text-comparer" locale="ko">
              텍스트 비교기
            </ToolLink>
            로 두 텍스트를 줄 단위로 비교하세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "목록에서 중복된 줄을 제거하려면 어떻게 하나요?",
      answer:
        "항목을 한 줄에 하나씩 쓴 목록을 붙여 넣고 중복 제거를 누르세요. 도구는 각 줄의 첫 번째 항목을 남기고 이후의 복사본을 제거하며, 원래 순서를 유지합니다.",
    },
    {
      question: "비교할 때 대소문자를 구분하나요?",
      answer:
        "기본적으로는 구분하지 않습니다. Apple과 apple은 같은 줄로 취급되고 먼저 나온 표기가 남습니다. 대소문자만 다른 줄을 서로 다른 항목으로 취급하려면 대소문자 구분을 체크하세요.",
    },
    {
      question: "일부 중복이 제거되지 않는 이유는 무엇인가요?",
      answer:
        "줄은 한 글자도 빠짐없이 일치해야 하므로, 앞이나 뒤에 공백이 있으면 두 줄은 서로 다릅니다. 먼저 공백 제거기로 줄을 트림한 다음 다시 중복을 제거하세요.",
    },
    {
      question: "중복을 제거하면 줄 순서가 바뀌나요?",
      answer:
        "아니요. 줄은 원래 순서를 유지하며, 나중에 나온 반복만 제거됩니다. 정렬이 필요하면 결과를 따로 정렬하세요.",
    },
  ],
};
