import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Diff 뷰어: 두 텍스트를 줄 단위로 비교",
  features: [
    "양쪽 버전의 줄 번호가 표시되는 줄 단위 diff",
    "인라인 하이라이트가 적용되는 단어 단위 diff",
    "추가, 삭제, 변경 없음 카운터",
    "클릭 한 번으로 원본과 수정된 텍스트 교체",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="텍스트의 두 버전 비교하기">
        <P>
          이전 버전은 <strong>원본 텍스트</strong>에, 새 버전은 <strong>수정된 텍스트</strong>에
          붙여 넣으세요. <strong>Diff 모드</strong>에서 기본값인 <strong>줄 단위</strong>를 그대로
          두거나 <strong>단어 단위</strong>를 고른 뒤 <strong>비교</strong>를 누르세요.{" "}
          <strong>교체</strong>는 두 입력을 맞바꾸고 <strong>초기화</strong>는 모든 내용을 지웁니다.
          결과가 화면에 표시된 뒤에는 <strong>교체</strong>와 모드 버튼이 즉시 결과를 다시 계산하므로,
          결과는 항상 입력과 선택한 모드에 맞습니다.
        </P>
        <P>
          결과는 두 부분으로 이루어집니다. <strong>통계</strong>는 추가, 삭제, 변경 없는 항목(줄 모드에서는
          줄, 단어 모드에서는 단어)의 수를 셉니다. <strong>차이</strong>는 합쳐진 보기를 보여 줍니다.
          추가된 내용은 초록색, 삭제된 내용은 빨간색이며, 나머지는 그대로 표시됩니다.
        </P>
        <P>
          줄 모드에서는 모든 행에 네 개의 열이 있습니다. 원본의 줄 번호, 수정된 텍스트의 줄 번호,{" "}
          <C>+</C> 또는 <C>-</C> 표시, 그리고 줄 자체입니다. 다음은 값 하나가 바뀌고 줄 하나가 뒤에
          추가된 작은 설정 파일입니다.
        </P>
        <Table
          caption="두 설정 파일의 줄 diff"
          head={["원본", "수정본", "", "줄"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          이 쌍의 통계는 <strong>추가: 2</strong>, <strong>삭제: 1</strong>,{" "}
          <strong>변경 없음: 2</strong>입니다.
        </P>
      </Section>

      <Section title="diff를 계산하는 방법">
        <P>
          도구는 두 입력의{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            최장 공통 부분 수열
          </Ext>{" "}
          (LCS)을 찾습니다. 양쪽에 같은 순서로 나타나는 줄(또는 토큰)의 가장 큰 집합입니다. 원본에서 이
          집합에 속하지 않는 것은 모두 삭제이고, 수정된 텍스트에서 이 집합에 속하지 않는 것은 모두
          추가입니다. 이는 고전적인 Unix{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext>와 같은
          발상입니다.
        </P>
        <P>출력을 읽을 때 알아 두면 좋은 몇 가지 결과가 있습니다.</P>
        <List>
          <Item>
            &quot;수정된 줄&quot;이라는 유형은 없습니다. 바뀐 줄은 위의 <C>port=8080</C>과{" "}
            <C>port=9090</C>처럼 삭제된 줄 다음에 추가된 줄로 나타납니다.
          </Item>
          <Item>
            줄은 정확한 문자열로 비교됩니다. 대소문자, 들여쓰기, 줄 끝 공백이 모두 차이로 계산되므로{" "}
            <C>x</C>와 뒤에 공백 두 개가 붙은 <C>x</C>는 삭제 하나와 추가 하나가 됩니다.
          </Item>
          <Item>
            LCS 표는 줄 쌍마다 셀이 하나씩 있으므로, 작업량은 두 줄 수의 곱에 비례해 늘어납니다. 수천
            줄 정도의 파일은 문제없지만, 아주 큰 파일은 페이지를 느리게 만듭니다.
          </Item>
        </List>
      </Section>

      <Section title="줄 단위와 단어 단위">
        <P>
          <strong>줄 단위</strong>는 코드, 설정 파일, CSV처럼 줄이 변경의 단위인 경우에 적합합니다.
          양쪽의 줄 번호가 표시되므로 에디터에서 변경 위치를 찾기 쉽습니다.
        </P>
        <P>
          <strong>단어 단위</strong>는 두 텍스트를 연속된 공백 문자로 나누어 생긴 토큰을 비교하므로,
          산문, 커밋 메시지, 긴 한 줄에 적합합니다. 결과는 하나의 텍스트 블록입니다. 삭제된 단어는
          취소선이 그어진 빨간색, 추가된 단어는 초록색으로 표시됩니다. <C>the quick brown fox</C>와{" "}
          <C>the quick red fox</C>를 비교하면 <C>brown</C>은 삭제로, <C>red</C>는 추가로 표시됩니다.
        </P>
        <P>
          통계는 단어만 셉니다. 이 예시는 <strong>추가: 1</strong>, <strong>삭제: 1</strong>,{" "}
          <strong>변경 없음: 3</strong>(<C>the</C>, <C>quick</C>, <C>fox</C>)을 보고합니다. 단어 사이의
          공백도 비교되고 출력에 유지되므로, 공백만 바뀐 경우에는 하이라이트는 되지만 카운터에는
          반영되지 않습니다. 공백 하나로 구분된 <C>a</C>와 <C>b</C>를 공백 두 개로 구분된 같은 단어와
          비교하면 추가 0, 삭제 0, 변경 없음 2가 됩니다. 단어 모드에서는 줄 번호가 표시되지 않습니다.
          해시나 ID에서 글자 하나가 틀린 경우처럼 문자 단위의 차이를 보려면{" "}
          <ToolLink id="text-comparer" locale="ko">텍스트 비교기</ToolLink>의 문자 모드를 사용하세요.
        </P>
      </Section>

      <Section title="예외 상황과 의외의 동작">
        <List>
          <Item>
            <strong>마지막 줄 바꿈.</strong> 입력은 줄 바꿈 기준으로 나뉘므로, 줄 바꿈으로 끝나는
            텍스트에는 비어 있는 마지막 줄이 하나 더 생깁니다. <C>a</C>, <C>b</C>에 마지막 줄 바꿈이
            있는 텍스트를 줄 바꿈이 없는 같은 두 줄과 비교하면 삭제 하나, 즉 비어 있는 3번째 줄이
            보고됩니다.
          </Item>
          <Item>
            <strong>한쪽이 비어 있는 경우.</strong> 빈 입력란에는 줄이 없습니다. 원본이 비어 있고
            수정된 텍스트가 <C>hello</C>이면 추가 하나만 나오고 그 밖에는 아무것도 없습니다.
          </Item>
          <Item>
            <strong>줄 끝 문자.</strong> 브라우저는 텍스트 상자의 줄 바꿈을 LF로 정규화하므로, Windows
            CRLF 줄 끝을 가진 파일과 Unix LF 줄 끝을 가진 같은 파일은 동일하게 비교됩니다. 줄 끝을
            확인하려면 명령줄에서 <C>git diff</C>나 <C>file</C>을 사용하세요.
          </Item>
          <Item>
            <strong>비교 후 편집.</strong> 어느 쪽 입력란에 입력해도 결과는 갱신되지 않으므로{" "}
            <strong>비교</strong>를 다시 누르세요. <strong>교체</strong>와 모드 버튼은 결과를
            갱신합니다. <C>a</C>와 <C>a</C>, <C>b</C>를 교체하면 추가 하나가 삭제 하나로 바뀝니다.
          </Item>
          <Item>
            <strong>서식으로 인한 잡음.</strong> 서식이 바뀐 JSON이나 순서가 바뀐 줄은 큰 변경으로
            나타납니다. 먼저 <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>로 양쪽을
            같은 방식으로 포맷하거나, <ToolLink id="whitespace-remover" locale="ko">공백 제거기</ToolLink>로
            불필요한 공백을 없애거나, 순서가 중요하지 않다면{" "}
            <ToolLink id="line-sorter" locale="ko">줄 정렬기</ToolLink>로 두 목록을 정렬하세요.
          </Item>
        </List>
      </Section>

      <Section title="명령줄에서 같은 diff 보기">
        <P>
          줄 보기는{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            unified diff
          </Ext>
          와 같은 정보를 담고 있습니다. 위의 설정 파일 예시에 대해 <C>diff -u a.conf b.conf</C>는 두
          줄의 파일 헤더 뒤에 다음 hunk를 출력합니다.
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git은 <C>--no-index</C>로 추적 여부와 관계없이 어떤 두 파일이든 비교할 수 있고,{" "}
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext>는 터미널에서 단어 보기를
          제공합니다.
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="개인정보 보호와 관련 도구">
        <P>
          비교는 전적으로 브라우저에서 실행됩니다. 붙여 넣은 텍스트는 업로드되거나 저장되지 않으므로,
          비공개 설정 파일이나 공개 전 초안도 비교할 수 있습니다.
        </P>
        <P>
          두 목록을 집합으로 비교하려면(A에만 있는 항목, B에만 있는 항목, 양쪽에 있는 항목){" "}
          <ToolLink id="list-comparer" locale="ko">목록 비교기</ToolLink>를 사용하세요. 배포된 스마트
          컨트랙트의 경우 <ToolLink id="bytecode-differ" locale="ko">바이트코드 비교기</ToolLink>가
          컴파일된 코드를 비교합니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "두 텍스트를 비교해 무엇이 바뀌었는지 보려면 어떻게 하나요?",
      answer:
        "이전 버전은 원본 텍스트에, 새 버전은 수정된 텍스트에 붙여 넣고, 줄 단위 또는 단어 단위를 고른 뒤 비교를 누르세요. 삭제된 줄이나 단어는 빨간색, 추가된 것은 초록색으로 표시되며, 통계 상자가 추가, 삭제, 변경 없는 항목의 수를 셉니다.",
    },
    {
      question: "바뀐 줄이 삭제 하나와 추가 하나로 나타나는 이유는 무엇인가요?",
      answer:
        "diff는 두 텍스트의 최장 공통 부분 수열로 만들어지며, 두 줄은 정확히 일치하거나 일치하지 않거나 둘 중 하나입니다. 바뀐 줄은 양쪽 텍스트에 모두 있지 않으므로, 원본에서 삭제되고 수정된 텍스트에 추가된 것으로 나열됩니다.",
    },
    {
      question: "줄 모드와 단어 모드 중 무엇을 써야 하나요?",
      answer:
        "양쪽 버전의 줄 번호가 필요한 코드, 설정 파일, 데이터에는 줄 단위를 사용하세요. 단어 하나만 바뀌어도 줄 전체가 다르게 표시될 산문이나 긴 한 줄에는 단어 단위를 사용하세요.",
    },
    {
      question: "diff에 빈 줄이 삭제된 것으로 표시되는 이유는 무엇인가요?",
      answer:
        "텍스트는 줄 바꿈 기준으로 나뉘므로, 줄 바꿈으로 끝나는 텍스트에는 다른 버전에 없을 수 있는 비어 있는 마지막 줄이 생깁니다. 한쪽에서 마지막 줄 바꿈을 지우거나 그 행을 무시하세요.",
    },
    {
      question: "텍스트가 서버로 전송되나요?",
      answer: "아니요. diff는 브라우저에서 계산되며 텍스트는 업로드되거나 저장되지 않습니다.",
    },
  ],
};
