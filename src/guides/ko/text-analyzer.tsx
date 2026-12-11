import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "텍스트 분석기: 단어 수, 문자 수, 읽는 시간",
  features: [
    "공백 포함 및 공백 제외 문자 수",
    "줄 수와 문단 수",
    "전체 단어 수와 고유 단어 수",
    "평균 단어 길이와 평균 문장 길이",
    "타입-토큰 비율 (어휘 다양성)",
    "악센트가 붙은 글자와 공백 없는 텍스트를 포함해 모든 언어의 단어 계산",
    "가장 긴 단어와 가장 짧은 단어",
    "분당 200단어 기준 읽는 시간",
    "글자와 숫자의 상위 15개 빈도",
    "입력하는 즉시 브라우저에서 갱신",
  ],
  body: (
    <>
      <Section title="텍스트 분석하기">
        <P>
          <strong>분석할 텍스트 입력</strong>에 입력하거나 붙여 넣으세요. 텍스트가 조금이라도
          있으면 상자 아래에 통계가 나타나고 키를 누를 때마다 갱신됩니다. 누를 버튼은 없습니다.
          통계는 세 블록으로 묶여 있습니다.
        </P>
        <List>
          <Item>
            <strong>기본 개수</strong>: 문자, 문자 (공백 제외), 줄, 문단.
          </Item>
          <Item>
            <strong>단어 통계</strong>: 전체 단어, 고유 단어, 평균 단어 길이, 타입-토큰 비율,
            가장 긴 단어, 가장 짧은 단어, 평균 문장 길이, 읽는 시간.
          </Item>
          <Item>
            <strong>문자 빈도 분포</strong>: 가장 흔한 글자와 숫자 15개를 각각 막대, 개수, 전체
            글자와 숫자 중 비율과 함께 표시.
          </Item>
        </List>
        <P>짧은 두 문단짜리 텍스트에 대해 도구가 보고하는 내용은 다음과 같습니다.</P>
        <Pre label="분석할 텍스트 입력">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="예시 텍스트의 통계"
          head={["지표", "값"]}
          rows={[
            ["문자", "81"],
            ["문자 (공백 제외)", "66"],
            ["줄", "3"],
            ["문단", "2"],
            ["전체 단어", "15"],
            ["고유 단어", "12"],
            ["평균 단어 길이", "4.20"],
            ["타입-토큰 비율", "80.0%"],
            ["가장 긴 단어", "paragraph (9 문자)"],
            ["가장 짧은 단어", "a (1 문자)"],
            ["평균 문장 길이", "5.0 단어"],
            ["읽는 시간", "1 분"],
            ["상위 글자", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="각 숫자를 세는 방식">
        <Table
          caption="계산 규칙"
          head={["지표", "규칙"]}
          rows={[
            ["문자", "공백과 줄바꿈을 포함해 눈에 보이는 모든 문자. 이모지는 1로 계산"],
            ["문자 (공백 제외)", "문자 수에서 공백, 탭, 줄바꿈을 뺀 값"],
            ["줄", "줄바꿈 수 더하기 1. 따라서 끝의 줄바꿈은 빈 줄 하나를 추가함"],
            ["문단", "빈 줄 하나 이상으로 구분된 블록"],
            ["단어", "Unicode 단어 분할: 모든 문자 체계의 글자와 숫자이며, 아포스트로피, 하이픈, 소수점은 단어 안에 유지"],
            ["고유 단어", "대소문자를 무시한 서로 다른 단어: The와 the는 한 단어"],
            ["문장", "Unicode 문장 분할. 따라서 3.14, e.g., Mr.나 Dr. 같은 호칭은 문장을 끝내지 않음"],
            ["읽는 시간", "전체 단어 수를 200으로 나누고 분 단위로 올림"],
            ["문자 빈도", "모든 문자 체계의 글자와 숫자, 대소문자 통일, 상위 15개"],
          ]}
        />
        <P>
          <strong>타입-토큰 비율</strong>은 고유 단어 수(타입)를 전체 단어 수(토큰)로 나눈 값을
          백분율로 나타낸 것입니다.{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">어휘 다양성</Ext>의 간단한
          척도이며, 전체 단어 중 내용어(명사, 동사, 형용사)의 비율을 세는{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">어휘 밀도</Ext>와는 다릅니다.
          흔한 단어가 반복되기 때문에 글이 길어질수록 비율이 낮아집니다. 같은 단어를 201번 쓰면
          0.5%가 됩니다. 길이가 비슷한 글끼리만 비교하세요.
        </P>
      </Section>

      <Section title="모든 언어의 단어, 문장, 문자">
        <P>
          단어와 문장은 브라우저가 단어 선택과 줄바꿈에 사용하는{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode 텍스트 분할</Ext> 규칙으로{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          를 통해 찾습니다. 문자도 같은 방식으로, 독자가 보는 문자 단위로 셉니다. 몇 가지 예는
          다음과 같습니다.
        </P>
        <Table
          caption="자주 나오는 입력을 세는 방식"
          head={["입력", "결과", "이유"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "전체 단어 2, 가장 긴 단어 e-mail", "단어 안의 아포스트로피와 하이픈은 단어를 하나로 유지함"],
            [<C key="i">café</C>, "전체 단어 1, 가장 긴 단어 café (4 문자)", "악센트가 붙은 글자는 미리 조합된 형태든 결합 악센트를 쓴 형태든 글자임"],
            [<C key="i">Привет мир</C>, "전체 단어 2, 읽는 시간 1 분", "모든 문자 체계가 계산됨"],
            [<C key="i">你好世界，我是学生</C>, "전체 단어 4", "중국어, 일본어, 태국어는 공백 없이도 단어로 나뉨"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "전체 단어 5, 평균 문장 길이 5.0 단어", "소수점이나 약어는 문장을 끝내지 않음"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "전체 단어 7, 평균 문장 길이 3.5 단어", "Mr.나 Dr. 같은 호칭은 문장을 끝내지 않음"],
            [<C key="i">😀 👍🏽</C>, "문자 3, 문자 (공백 제외) 2", "이모지는 피부색이 붙어도 한 문자임"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "줄 3", "끝의 줄바꿈이 세 번째 줄을 시작함"],
          ]}
        />
        <P>
          문자를 화면에 보이는 대로 세기 때문에, 이모지 하나가 2개 이상을 차지하는 UTF-16 코드
          단위로 세는 JavaScript의{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>
          나 HTML <C>maxlength</C> 제한보다 숫자가 작을 수 있습니다. 문장 감지는 흔한 영어
          약어를 알고 있지만, 흔치 않은 약어 뒤에 대문자가 오면 여전히 새 문장이 시작될 수
          있습니다.
        </P>
      </Section>

      <Section title="읽는 시간">
        <P>
          읽는 시간은 분당 200단어를 가정하고 항상 올림하므로 1단어부터 200단어까지는{" "}
          <strong>1 분</strong>, 201단어는 <strong>2 분</strong>으로 표시됩니다. 셀 수 있는
          단어가 없는 텍스트는 <strong>0 분</strong>을 표시합니다. 영어를 읽는 성인 독자는 대개
          논픽션을 분당 200단어보다 조금 빠르게 읽으므로, 이 수치는 측정값이 아니라 블로그 글이나
          README에 대한 보수적인 추정치로 보세요.
        </P>
      </Section>

      <Section title="관련 텍스트 도구">
        <List>
          <Item>
            각 단어가 몇 번 나오는지 전체 표로 보려면{" "}
            <ToolLink id="word-frequency" locale="ko">단어 빈도 계산기</ToolLink>를 사용하세요.
          </Item>
          <Item>
            텍스트를 문자 수 제한에 맞게 자르려면{" "}
            <ToolLink id="string-truncator" locale="ko">문자열 자르기</ToolLink>를 사용하세요.
          </Item>
          <Item>
            목록을 정렬하거나 중복을 제거하려면{" "}
            <ToolLink id="line-sorter" locale="ko">줄 정렬기</ToolLink>를 사용하세요.
          </Item>
          <Item>
            정해진 길이의 샘플 텍스트로 레이아웃을 채우려면{" "}
            <ToolLink id="lorem-ipsum" locale="ko">Lorem Ipsum 생성기</ToolLink>를 사용하세요.
          </Item>
          <Item>
            두 초안을 비교하려면 <ToolLink id="text-comparer" locale="ko">텍스트 비교기</ToolLink>를
            사용하세요.
          </Item>
        </List>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          모든 계산은 입력하는 즉시 브라우저에서 이루어집니다. 도구는 텍스트를 담아 네트워크
          요청을 보내지 않고 저장하지도 않으므로, 초안, 계약서, 내부 문서가 기기에 그대로
          남습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "텍스트의 단어 수와 문자 수는 어떻게 세나요?",
      answer:
        "텍스트를 분석할 텍스트 입력에 붙여 넣으세요. 문자, 문자 (공백 제외), 줄, 문단, 전체 단어가 상자 바로 아래에 나타나며 편집할 때마다 갱신됩니다.",
    },
    {
      question: "읽는 시간은 어떻게 계산하나요?",
      answer:
        "전체 단어 수를 분당 200단어로 나누고 분 단위로 올림합니다. 따라서 1단어부터 200단어까지의 텍스트는 모두 1분이 걸립니다.",
    },
    {
      question: "타입-토큰 비율이란 무엇인가요?",
      answer:
        "고유 단어 수를 전체 단어 수로 나누어 백분율로 나타낸 값으로, 어휘 다양성의 척도입니다. 글이 길어질수록 낮아지므로 길이가 비슷한 글끼리만 비교하세요.",
    },
    {
      question: "단어 수가 워드 프로세서와 다른 이유는 무엇인가요?",
      answer:
        "이 도구는 공백으로 나누지 않고 Unicode 단어 분할을 사용하므로, 따로 떨어진 문장 부호, 대시, 기호는 단어가 아니고 don't와 e-mail은 각각 한 단어로 셉니다. 중국어와 일본어 텍스트는 사전 단어로 나뉘는 반면, 일부 워드 프로세서는 글자 하나하나를 단어로 셉니다.",
    },
    {
      question: "이모지는 어떻게 계산되나요?",
      answer:
        "각각 한 문자로 계산됩니다. 도구는 눈에 보이는 문자(grapheme cluster)를 세므로 이모지, 국기, 피부색이 붙은 이모지는 JavaScript의 String length가 두 개 이상으로 세더라도 한 번만 셉니다.",
    },
  ],
};
