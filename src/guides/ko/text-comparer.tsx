import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "텍스트 비교: 두 텍스트의 차이 찾기",
  features: [
    "글, 이메일, 계약서에 맞는 단어 단위 비교",
    "ID, 해시, 한 글자 오타에 맞는 문자 단위 비교",
    "추가된 텍스트는 초록색, 삭제된 텍스트는 빨간색 취소선으로 강조",
    "추가, 삭제, 변경 없음 개수 표시",
    "계정 없이 브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="온라인으로 두 텍스트 비교하기">
        <P>
          첫 번째 상자(<strong>원본 텍스트</strong>)에 원본을, 두 번째 상자(
          <strong>수정된 텍스트</strong>)에 바뀐 버전을 붙여넣고, <strong>단어 단위</strong> 또는{" "}
          <strong>문자 단위</strong>를 고른 뒤 <strong>텍스트 비교</strong>를 누르세요. 결과에는
          두 버전이 하나로 합쳐져 표시됩니다. 추가된 텍스트는 초록색, 삭제된 텍스트는 빨간색
          취소선, 나머지는 그대로입니다. 그 위의 세 카운터는 추가, 삭제, 변경 없는 부분의 개수를
          알려 줍니다.
        </P>
        <P>
          무료이고 계정이 필요 없으며, 비교는 브라우저에서 실행됩니다. 도구는 붙여넣은 텍스트를
          전송하거나 저장하지 않습니다.
        </P>
      </Section>

      <Section title="두 텍스트를 비교하는 방법">
        <List ordered>
          <Item><strong>원본 텍스트</strong>에 원본 텍스트를 붙여넣습니다.</Item>
          <Item><strong>수정된 텍스트</strong>에 바뀐 텍스트를 붙여넣습니다.</Item>
          <Item>
            <strong>단어 단위</strong>(기본값) 또는 <strong>문자 단위</strong>를 고릅니다.
          </Item>
          <Item>
            <strong>텍스트 비교</strong>를 누릅니다. 이후 모드를 바꿨다면 다시 눌러야 결과가 새로
            계산됩니다.
          </Item>
          <Item>
            <strong>차이점</strong> 상자(추가는 초록색, 삭제는 빨간색 취소선)와{" "}
            <strong>추가</strong>, <strong>삭제</strong>, <strong>변경 없음</strong> 카운터를
            확인합니다.
          </Item>
        </List>
      </Section>

      <Section title="단어, 문자, 줄 단위 비교: 무엇을 써야 할까">
        <P>
          모드는 무엇을 변경의 한 단위로 볼지 정합니다. 텍스트의 구조에 맞는 모드를 고르세요.
        </P>
        <Table
          caption="비교 모드와 각 모드에 가장 잘 맞는 용도"
          head={["모드", "적합한 용도", "예시"]}
          rows={[
            ["단어 (이 도구)", "글, 이메일, 계약서, 릴리스 노트", <C key="w">brown fox</C>],
            ["문자 (이 도구)", "ID, 해시, 한 글자 오타, 철자", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="ko">줄 (Diff 뷰어)</ToolLink>,
              "소스 코드, 설정 파일, CSV, 포맷된 JSON",
              <C key="l2">one changed line</C>,
            ],
          ]}
        />
        <SubSection title="단어 모드">
          <P>
            단어 모드는 텍스트를 단어와 연속된 공백으로 나누고 그 토큰들을 비교합니다. 바뀐
            단어는 이전 단어가 삭제되고 새 단어가 추가된 것으로 표시되는데, 사람들이 문장의 수정
            사항을 읽는 방식과 같습니다. 문장 부호는 단어에 붙어 있으므로 <C>grey.</C>와{" "}
            <C>gray.</C>는 서로 다른 두 단어입니다.
          </P>
        </SubSection>
        <SubSection title="문자 모드">
          <P>
            문자 모드는 한 번에 한 글자씩 비교합니다. 오타, 송장 번호의 숫자, 해시나 주소의 글자처럼
            단어 안에서 바뀐 부분을 찾을 때 사용하세요. 문장 전체에 쓰면 결과가 어수선해질 수
            있는데, 서로 다른 두 단어가 우연히 공유하는 글자까지 일치로 잡기 때문입니다.
          </P>
        </SubSection>
        <SubSection title="줄 모드 (Diff 뷰어)">
          <P>
            이 도구에는 줄 모드가 없습니다. 코드와 설정 파일에는{" "}
            <ToolLink id="diff-viewer" locale="ko">줄 번호가 있는 줄 단위 비교</ToolLink>를
            사용하세요. 각 줄을 추가(+) 또는 삭제(-)로 표시하고 두 버전의 줄에 번호를 매기므로,
            수백 줄짜리 파일에서 몇 줄만 바뀌었을 때 딱 맞습니다.
          </P>
        </SubSection>
      </Section>

      <Section title="결과 읽기">
        <P>
          초록색 텍스트는 수정된 버전에만 있는 것(추가)입니다. 빨간색 취소선 텍스트는 원본에만
          있는 것(삭제)입니다. 나머지는 모두 변경되지 않았으며 한 번만 표시됩니다. 단어가
          바뀌었을 때는 삭제된 단어가 먼저, 추가된 단어가 그다음에 표시됩니다.
        </P>
        <P>
          다음은 단어 모드의 예시입니다. 아래에서 <C>[-x-]</C>는 빨간색 취소선 텍스트를,{" "}
          <C>{"{+x+}"}</C>는 초록색 텍스트를 나타냅니다.
        </P>
        <Pre label="단어 모드">{`
Original: The quick brown fox jumps over the lazy dog.
Modified: The quick red fox jumped over the lazy dog.

Result:   The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
Counters: 추가: 2  삭제: 2  변경 없음: 15
`}</Pre>
        <P>
          카운터는 텍스트의 줄이나 글자가 아니라 부분의 개수를 셉니다. 단어 모드에서 부분이란
          단어 하나 또는 연속된 공백 하나이므로, 변경 없는 15개 부분은 단어 7개와 그 사이의 공백
          8개입니다. 문자 모드에서는 모든 글자가 하나의 부분입니다. 같은 짧은 쌍으로 두 모드의
          차이를 볼 수 있습니다.
        </P>
        <Pre label="단어 모드와 문자 모드 비교">{`
Original: The colour is grey.
Modified: The color is gray.

Word:      The [-colour-]{+color+} is [-grey.-]{+gray.+}
Character: The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          단어 모드는 바뀐 단어 두 개를 보고합니다(추가 2, 삭제 2). 문자 모드는 정확한 글자를
          짚어 냅니다. 삭제된 <C>u</C> 하나와 <C>a</C>로 바뀐 <C>e</C> 하나입니다(추가 1, 삭제
          2). <C>INV-2024-0042</C>와 <C>INV-2024-0043</C> 같은 ID를 비교하면 문자 모드는{" "}
          <C>INV-2024-004[-2-]{"{+3+}"}</C>를 보여 줍니다.
        </P>
      </Section>

      <Section title="파일, 목록, 코드, 웹 페이지 비교하기">
        <SubSection title="두 텍스트 파일">
          <P>
            도구는 파일을 열지 않습니다. 각 파일을 편집기에서 열어 내용을 복사한 뒤 두 상자에
            붙여넣으세요. .txt, .md, .csv, 로그, 자막 등 모든 일반 텍스트 형식에서 됩니다. Word나
            PDF 문서는 먼저 텍스트를 복사해 내야 합니다.
          </P>
        </SubSection>
        <SubSection title="두 목록 (순서 무관)">
          <P>
            텍스트 비교는 순서를 따집니다. 같은 항목이라도 순서가 다르면 변경으로 나타납니다. 한
            목록에서 빠진 이메일, SKU, 주소를 찾으려면 대신{" "}
            <ToolLink id="list-comparer" locale="ko">두 목록 비교</ToolLink>를 사용하세요. 목록
            1에만 있는 항목, 목록 2에만 있는 항목, 양쪽 모두에 있는 항목을 알려 줍니다.
          </P>
        </SubSection>
        <SubSection title="코드와 설정 파일">
          <P>
            코드는 줄 단위로 구성되므로 줄 단위 비교가 검토하기 더 쉽습니다.{" "}
            <ToolLink id="diff-viewer" locale="ko">Diff 뷰어</ToolLink>를 사용하세요. 컴파일된
            스마트 컨트랙트라면{" "}
            <ToolLink id="bytecode-differ" locale="ko">바이트코드 비교기</ToolLink>가 EVM 바이트코드를
            비교하고, 로직이 같아도 자주 달라지는 끝부분의 컴파일러 메타데이터를 따로 분리해 줍니다.
          </P>
        </SubSection>
        <SubSection title="두 웹 페이지">
          <P>
            도구는 URL을 가져오지 않습니다. 각 페이지의 보이는 텍스트(마크업이 중요하다면 페이지
            소스)를 복사해 두 버전을 붙여넣으세요. 두 배포본의 소스를 복사해 비교하면 바뀐 메타
            태그나 스크립트를 빠르게 찾을 수 있습니다.
          </P>
        </SubSection>
        <SubSection title="JSON과 XML">
          <P>
            같은 데이터를 담은 두 JSON 또는 XML 문서도 공백과 줄바꿈만 다를 수 있습니다. 먼저 둘
            다 <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>나{" "}
            <ToolLink id="xml-formatter" locale="ko">XML 포매터</ToolLink>로 처리해 같은 레이아웃으로
            맞춘 다음, 포맷된 출력을 비교하세요. Diff 뷰어에서 줄 단위로 비교하면 가장 좋습니다.
          </P>
        </SubSection>
      </Section>

      <Section title="설계부터 비공개: 브라우저에서 처리">
        <P>
          비교는 페이지 안에서 실행되는 순수 JavaScript입니다. 도구는 텍스트를 담아 네트워크
          요청을 보내지 않고, 저장하지 않으며, 공유 링크도 만들지 않습니다. 따라서 붙여넣은 초안,
          계약서, 고객 데이터가 도구로 전송되거나 저장되지 않습니다. 로그인도 설치도 필요
          없습니다. 탭을 닫거나 새로고침하면 두 상자가 모두 비워집니다.
        </P>
      </Section>

      <Section title="비교 동작 원리">
        <P>
          도구는 두 토큰 목록(단어 모드에서는 단어와 연속된 공백, 문자 모드에서는 글자)의{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            최장 공통 부분 수열
          </Ext>
          (LCS)을 계산합니다. 그 공통 부분 수열에 속한 토큰은 변경되지 않은 것입니다. 원본의
          토큰 중 거기에 없는 것은 삭제이고, 수정된 텍스트의 토큰 중 거기에 없는 것은 추가입니다.
          이는 고전적인 <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext> 유틸리티와 같은
          아이디어를 줄 대신 단어나 글자에 적용한 것입니다. 일치 판정은 정확하게 이루어지므로
          대소문자와 공백도 구분됩니다.
        </P>
      </Section>

      <Section title="알아 두면 좋은 제한 사항">
        <List>
          <Item>
            <strong>크기.</strong> LCS는 토큰 쌍마다 셀 하나를 갖는 표를 채우므로, 작업량은 두
            길이의 곱에 비례해 늘어납니다. 문자 모드에서 5,000자 텍스트 두 개를 비교하면 약
            2,500만 개의 셀이 필요합니다. 몇 페이지 분량의 텍스트는 문제없지만, 아주 큰 입력은
            느려지고 탭이 멈출 수 있습니다. 단어 모드는 문자 모드보다 긴 텍스트를 처리할 수
            있습니다.
          </Item>
          <Item>
            <strong>무시 옵션 없음.</strong> 대소문자 무시나 공백 무시 스위치가 없습니다.{" "}
            <C>Hello</C>와 <C>hello</C>는 다르고, 공백 한 칸과 두 칸도 다릅니다. 먼저{" "}
            <ToolLink id="case-converter" locale="ko">대소문자 변환기</ToolLink>나{" "}
            <ToolLink id="whitespace-remover" locale="ko">공백 제거기</ToolLink>로 두 텍스트를
            정규화하세요.
          </Item>
          <Item>
            <strong>병합이나 저장 없음.</strong> 도구는 차이를 보여 줄 뿐이며, 버전을 병합하거나
            기록을 남기거나 비교 결과 링크를 만들지 않습니다.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "온라인에서 두 텍스트를 어떻게 비교하나요?",
      answer:
        "원본 텍스트에 원본을, 수정된 텍스트에 바뀐 버전을 붙여넣고, 단어 단위 또는 문자 단위를 고른 뒤 텍스트 비교를 누르세요. 추가된 텍스트는 초록색, 삭제된 텍스트는 빨간색 취소선으로 표시되며, 카운터가 추가, 삭제, 변경 없는 부분의 개수를 보여 줍니다.",
    },
    {
      question: "비교할 때 제 텍스트가 업로드되거나 저장되나요?",
      answer:
        "아닙니다. 비교는 브라우저에서 JavaScript로 실행됩니다. 도구는 텍스트를 서버로 보내지 않고, 저장하지 않으며, 공유 링크도 만들지 않습니다.",
    },
    {
      question: "단어 단위 비교와 문자 단위 비교의 차이는 무엇인가요?",
      answer:
        "단어 모드는 단어 전체를 비교하므로, 바뀐 단어는 단어 하나가 삭제되고 하나가 추가된 것으로 표시됩니다. 문자 모드는 글자 하나하나를 비교해 바뀐 글자나 숫자를 정확히 짚어 내므로 ID, 해시, 오타에 적합하지만 일반 글에서는 결과가 어수선합니다.",
    },
    {
      question: "온라인에서 두 파일을 비교할 수 있나요?",
      answer:
        "네, 내용을 붙여넣으면 됩니다. 각 파일을 열어 텍스트를 복사한 뒤 두 상자에 붙여넣으세요. 도구가 직접 파일을 업로드하거나 열지는 않습니다. 코드나 설정 파일이라면 Diff 뷰어가 줄 번호와 함께 줄 단위 비교를 보여 줍니다.",
    },
    {
      question: "두 목록을 비교해 빠진 항목을 찾으려면 어떻게 하나요?",
      answer:
        "목록 비교기를 사용하세요. 순서를 무시하고 목록 1에만 있는 항목, 목록 2에만 있는 항목, 양쪽 모두에 있는 항목을 알려 줍니다. 텍스트 비교는 순서를 따지므로 순서가 바뀐 항목을 변경으로 보고합니다.",
    },
    {
      question: "두 웹 페이지를 비교할 수 있나요?",
      answer:
        "URL로는 안 됩니다. 도구는 페이지를 가져오지 않습니다. 각 페이지의 보이는 텍스트나 페이지 소스를 복사해 두 버전을 붙여넣으면 무엇이 바뀌었는지 볼 수 있습니다.",
    },
    {
      question: "크기 제한이 있나요?",
      answer:
        "고정된 제한은 없지만, 비교 과정에서 브라우저가 두 입력 길이의 곱만큼 큰 표를 만듭니다. 몇 페이지 분량의 텍스트는 빠르게 비교되지만, 아주 긴 입력은 특히 문자 모드에서 느려지고 탭이 멈출 수 있습니다.",
    },
    {
      question: "대소문자나 추가 공백을 무시하나요?",
      answer:
        "아닙니다. 일치 판정이 정확하게 이루어지므로 대소문자나 공백 개수의 변화도 차이로 셉니다. 그런 변화가 상관없다면 먼저 대소문자 변환기나 공백 제거기로 두 텍스트를 정규화하세요.",
    },
  ],
};
