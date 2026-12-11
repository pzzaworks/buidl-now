import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "문자열 뒤집기: 온라인으로 텍스트를 거꾸로 바꾸기",
  features: [
    "입력하는 즉시 텍스트를 문자 단위로 뒤집기",
    "이모지, 국기, 악센트 문자가 깨지지 않음",
    "여러 줄 텍스트에서도 동작",
    "뒤집힌 텍스트를 다시 입력으로 교체",
    "입력의 문자 수와 단어 수 표시",
    "클릭 한 번으로 뒤집힌 텍스트 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="어떤 텍스트든 뒤집기">
        <P>
          <strong>입력 텍스트</strong>에 입력하거나 붙여넣으면 입력하는 즉시{" "}
          <strong>뒤집힌 텍스트</strong>에 뒤집힌 결과가 복사 버튼과 함께 나타납니다. 누를 버튼은
          없습니다. 두 필드 아래의 <strong>문자</strong>와 <strong>단어</strong>에는 입력의
          개수가 표시됩니다.
        </P>
        <Pre label="입력 텍스트 → 뒤집힌 텍스트">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          이 경우 <strong>문자</strong>는 13, <strong>단어</strong>는 2로 표시됩니다. 단어는
          공백, 탭, 줄바꿈으로 구분된 텍스트 덩어리로 세므로, 문장 부호는 붙어 있는 단어의 일부로
          취급됩니다.
        </P>
        <List>
          <Item>
            <strong>입력/출력 교체</strong>는 뒤집힌 텍스트를 입력으로 복사하며, 그러면 다시
            뒤집힙니다. <C>stressed</C>에서 교체하면 입력에는 <C>desserts</C>가, 출력에는 다시{" "}
            <C>stressed</C>가 나옵니다. 교체할 내용이 없으면 버튼이 비활성화됩니다.
          </Item>
          <Item>
            <strong>초기화</strong>는 입력을 지우며, 그와 함께 출력과 개수도 지워집니다.
          </Item>
        </List>
      </Section>

      <Section title="무엇이 뒤집히는가">
        <P>
          공백, 문장 부호, 줄바꿈을 포함한 입력 전체가 하나의 문자열로 뒤집힙니다. 즉, 각 줄 안의
          글자뿐 아니라 줄의 순서도 뒤집히고, 단어의 순서도 뒤집힙니다. 각 단어를 읽을 수 있게
          유지한 채 단어 순서만 뒤집지는 않습니다.
        </P>
        <Table
          caption="텍스트 뒤집기 예시"
          head={["입력 텍스트", "뒤집힌 텍스트", "참고"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "문장 부호와 공백도 함께 이동"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "회문: 글자는 같지만 공백 위치가 달라짐"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "역철어(semordnilap): 거꾸로 읽으면 다른 단어"],
            [<C key="i">first / second (two lines)</C>, <C key="o">dnoces / tsrif</C>, "두 번째 줄이 먼저 옴"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "바이트가 아니라 문자 단위로 뒤집힘"],
          ]}
        />
        <P>
          마지막 행은 16진수 데이터에서 중요합니다. <C>0x1234</C>를 문자 단위로 뒤집으면{" "}
          <C>4321x0</C>이 되는데, 이는 바이트 스왑이 아닙니다. 바이트 <C>12 34</C>를 역순으로
          놓으면 <C>34 12</C>입니다. 빅 엔디언과 리틀 엔디언 사이를 변환하는 중이라면, 대신 16진수
          두 자리씩 짝지어 바이트 단위로 뒤집으세요.
        </P>
      </Section>

      <Section title="이모지와 악센트 문자">
        <P>
          도구는{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode 텍스트 분할</Ext> 규칙에
          정의된 문자소 클러스터, 즉 읽는 사람이 한 글자로 보는 단위로 뒤집습니다. 많은 문자가
          둘 이상의 코드 유닛으로 저장되므로, 원시 코드 유닛을 뒤집으면 문자가 깨집니다.
          클러스터를 통째로 유지하면 다음과 같습니다.
        </P>
        <List>
          <Item>
            <strong>이모지가 깨지지 않습니다.</strong> <C>a😀b</C>는 <C>b😀a</C>로 뒤집힙니다.
            국기, 결합 문자로 만든 가족 이모지, 피부색이 적용된 이모지는 각각 하나의 클러스터이므로{" "}
            <C>🇹🇷 👨‍👩‍👧 👍🏽</C>는 <C>👍🏽 👨‍👩‍👧 🇹🇷</C>가 됩니다.
          </Item>
          <Item>
            <strong>악센트가 글자에 붙어 있습니다.</strong> <C>café</C>를 <C>e</C>와 결합 악센트
            U+0301로 입력했다면 악센트가 <C>e</C>와 함께 이동하므로 결과는 <C>éfac</C>이 되며,
            미리 조합된 <C>é</C>(U+00E9)를 쓴 경우와 같습니다.
          </Item>
          <Item>
            <strong>문자 수는 눈에 보이는 대로 셉니다.</strong> 이모지는 1로 세므로{" "}
            <C>a😀b</C>는 3, <C>🇹🇷 👨‍👩‍👧 👍🏽</C>는 공백을 포함해 5로 표시됩니다.
          </Item>
        </List>
        <P>
          직접 작성하는 코드에서 같은 동작을 하려면 <C>split(&quot;&quot;)</C> 대신{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          로 텍스트를 나누세요.
        </P>
        <Pre label="JavaScript: 문자소 클러스터 단위로 뒤집기">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="뒤집힌 텍스트가 유용한 경우">
        <List>
          <Item>단어나 구절이 회문인지 확인할 때.</Item>
          <Item>파서, 검색 인덱스, 정렬 루틴용 테스트 문자열을 만들 때.</Item>
          <Item>퍼즐, 단어 게임, 간단한 거울 글자 효과.</Item>
        </List>
        <P>
          뒤집기는 암호화나 난독화가 아닙니다. 누구든 같은 도구로 되돌릴 수 있습니다.
        </P>
      </Section>

      <Section title="관련 텍스트 도구">
        <P>
          또 다른 간단한 글자 변환으로는{" "}
          <ToolLink id="rot13" locale="ko">ROT13 암호</ToolLink>를 사용해 보세요. 이모지나 악센트
          뒤에 있는 코드 유닛과 이스케이프를 보려면{" "}
          <ToolLink id="unicode-escape" locale="ko">Unicode 이스케이프 인코더</ToolLink>나{" "}
          <ToolLink id="hex-text" locale="ko">Hex 인코더</ToolLink>를 사용하세요. 대소문자를
          바꾸려면{" "}
          <ToolLink id="case-converter" locale="ko">대소문자 변환기</ToolLink>를, 단어, 문장, 읽는
          시간 통계를 보려면{" "}
          <ToolLink id="text-analyzer" locale="ko">텍스트 분석기</ToolLink>를 사용하세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          텍스트는 입력하는 동안 브라우저에서 뒤집힙니다. 도구는 입력을 담아 네트워크 요청을
          보내지 않으며 저장하지도 않습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "온라인에서 문자열을 어떻게 뒤집나요?",
      answer:
        "입력 텍스트에 텍스트를 입력하거나 붙여넣으세요. 뒤집힌 결과가 즉시 뒤집힌 텍스트에 복사 버튼과 함께 나타납니다. 입력/출력 교체를 누르면 결과가 다시 입력으로 옮겨집니다.",
    },
    {
      question: "단어를 뒤집나요, 글자를 뒤집나요?",
      answer:
        "글자를 뒤집습니다. 공백과 줄바꿈을 포함한 텍스트 전체가 문자 단위로 뒤집히므로, 각 단어 안의 글자와 단어의 순서가 모두 뒤집힙니다.",
    },
    {
      question: "이모지와 악센트 문자에서도 동작하나요?",
      answer:
        "네. 도구는 UTF-16 코드 유닛이 아니라 문자소 클러스터 단위로 뒤집으므로 이모지, 국기, 피부색, 결합 악센트가 붙은 글자가 깨지지 않습니다. a😀b는 b😀a로 뒤집히며, 이모지는 한 글자로 셉니다.",
    },
    {
      question: "단어가 회문인지 어떻게 확인하나요?",
      answer:
        "단어를 붙여넣고 입력과 뒤집힌 텍스트를 비교하세요. racecar는 뒤집어도 racecar입니다. 구절이라면 먼저 공백과 문장 부호를 없애고 대소문자를 한쪽으로 통일하세요. 텍스트는 쓰인 그대로 뒤집히기 때문에 never odd or even은 neve ro ddo reven으로 나옵니다.",
    },
  ],
};
