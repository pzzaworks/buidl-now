import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Lorem Ipsum 생성기: 문단, 문장, 단어 단위의 더미 텍스트",
  features: [
    "문단, 문장, 단어 단위로 더미 텍스트 생성",
    "생성할 개수를 1부터 100까지 선택",
    "선택 사항인 고전적인 첫 문장: Lorem ipsum dolor sit amet",
    "클릭 한 번으로 생성된 텍스트 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="더미 텍스트 생성하기">
        <P>
          <strong>개수</strong>를 정하고 <strong>유형</strong>(
          <strong>문단</strong>, <strong>문장</strong>, <strong>단어</strong>)을 고른 뒤{" "}
          <strong>Lorem Ipsum 생성</strong>을 누르세요. 결과는 복사 버튼과 함께{" "}
          <strong>생성된 텍스트</strong>에 나타납니다. 페이지는 문단 3개가 선택되고{" "}
          <strong>&quot;Lorem ipsum dolor sit amet&quot;로 시작</strong> 옵션이 체크된
          상태로 열리므로, 한 번만 클릭하면 익숙한 문장으로 시작하는 세 문단을 얻을 수 있습니다.
        </P>
        <P>
          누를 때마다 새로운 텍스트가 생성됩니다. 단어는 고전 원문의 어휘(<C>dolor</C>,{" "}
          <C>tempor</C>, <C>exercitation</C> 같은 라틴어 단어 62개)에서 무작위로 고르므로,
          출력은 Lorem Ipsum처럼 보이지만 원문을 단어 하나하나 그대로 반복하지는 않습니다.
        </P>
      </Section>

      <Section title="문단, 문장, 단어">
        <Table
          caption="유형별 생성 결과"
          head={["유형", "개수의 의미", "출력 형태"]}
          rows={[
            [
              "문단",
              "문단 수",
              "각각 3~6개 문장, 문단 사이는 빈 줄로 구분",
            ],
            [
              "문장",
              "문장 수",
              "각각 5~14개 단어, 첫 단어는 대문자로 시작하고 마침표로 끝나며 공백으로 이어짐",
            ],
            [
              "단어",
              "단어 수",
              "공백으로 구분된 단어, 첫 단어는 대문자로 시작하고 끝에 마침표",
            ],
          ]}
        />
        <P>
          무작위 문장에는 쉼표가 없고, 같은 단어가 연달아 두 번 나올 수도 있습니다. 레이아웃을
          확인하기에는 문제없지만, 가까이서 보면 실제 글처럼 보이지는 않습니다.
        </P>
      </Section>

      <Section title="고전적인 첫 문장">
        <P>
          <strong>&quot;Lorem ipsum dolor sit amet&quot;로 시작</strong>을 체크하면 출력이
          잘 알려진 첫 문장으로 시작합니다. 그중 얼마나 들어가는지는 유형에 따라 다릅니다.
        </P>
        <List>
          <Item>
            <strong>문장</strong>: 첫 문장은 항상{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C>이고 나머지는
            무작위입니다. 개수가 1이면 정확히 이 문장 하나가 나옵니다.
          </Item>
          <Item>
            <strong>문단</strong>: 첫 문단은 같은 문장으로 시작하고 무작위 문장 세 개가
            이어집니다. 이후 문단은 완전히 무작위입니다.
          </Item>
          <Item>
            <strong>단어</strong>: 처음 다섯 단어는 첫 문장에서 가져와 개수에 맞게 자르므로, 단어
            3개는 <C>Lorem ipsum dolor.</C>, 단어 5개는 <C>Lorem ipsum dolor sit amet.</C>가
            됩니다. 단어 6개부터는 원문 문장의 쉼표 뒤에 무작위 단어가 이어집니다.
          </Item>
        </List>
        <Pre label="단어, 개수 7 (마지막 두 단어는 무작위)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          옵션을 해제하면 첫 단어부터 무작위인 텍스트를 얻을 수 있습니다. 한 페이지의 여러 더미
          텍스트가 모두 같은 방식으로 시작하지 않아야 할 때 유용합니다.
        </P>
      </Section>

      <Section title="개수 제한">
        <P>
          개수는 1부터 100까지의 정수여야 합니다. 필드가 비어 있거나, <C>0</C>, 음수,{" "}
          <C>2.5</C> 같은 소수, 직접 입력한 100보다 큰 숫자이면 필드 아래에{" "}
          <strong>1에서 100 사이의 정수를 입력하세요.</strong>가 표시되고 텍스트는 생성되지
          않습니다. 100개보다 많은 문단이 필요하면 두 번 생성해서 결과를 합치세요.
        </P>
      </Section>

      <Section title="Lorem Ipsum의 유래">
        <P>
          Lorem Ipsum은 키케로의 <em>De finibus bonorum et malorum</em>(기원전 45년)에서 가져와
          뒤섞은 라틴어입니다. 1960년대 Letraset 전사 시트를 통해 채움용 텍스트로 퍼졌고, 이어
          데스크톱 출판 소프트웨어로 이어졌으며, 지금도 많은 디자인 도구의 기본 더미 텍스트입니다.
          읽을 수 없는 글이기 때문에 사람들은 내용 대신 타이포그래피와 레이아웃을 평가하게 됩니다.
          역사와 원문은{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Wikipedia의 Lorem ipsum 문서</Ext>
          를 참고하세요.
        </P>
        <P>
          더미 텍스트에는 한계가 있습니다. 실제 문구는 보통 더 길거나 짧고, 언어에 따라 더 긴
          단어를 쓰며, 제목, 목록, 링크도 들어 있습니다. 출시 전에는 모든 더미 텍스트를 바꾸세요.
          실제 페이지에 Lorem Ipsum을 남겨 두는 것은 흔한 실수이며, 스크린 리더는 이를 의미 없는
          소리로 읽어 버립니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            더미 텍스트나 실제 문구의 길이, 단어 수, 읽는 시간은{" "}
            <ToolLink id="text-analyzer" locale="ko">텍스트 분석기</ToolLink>로 확인하세요.
          </Item>
          <Item>
            텍스트를 정해진 글자 수로 자르려면{" "}
            <ToolLink id="string-truncator" locale="ko">문자열 자르기</ToolLink>를 사용하세요.
          </Item>
          <Item>
            글 대신 무작위 식별자나 테스트 문자열이 필요하면{" "}
            <ToolLink id="random-string-generator" locale="ko">무작위 문자열 생성기</ToolLink>를
            사용하세요.
          </Item>
          <Item>
            텍스트를 Markdown 초안에 넣고{" "}
            <ToolLink id="markdown-preview" locale="ko">Markdown 미리보기</ToolLink>로 결과를
            확인하세요.
          </Item>
        </List>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          텍스트는 JavaScript의 <C>Math.random()</C>으로 브라우저에서 생성됩니다. 서버로
          전송되거나 저장되는 것은 없습니다. <C>Math.random()</C>은 채움용 텍스트에는 충분하지만,
          비밀번호나 키처럼 비밀이어야 하는 것에는 적합하지 않습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Lorem Ipsum 텍스트는 어떻게 생성하나요?",
      answer:
        "개수를 입력하고 문단, 문장, 단어 중 하나를 고른 뒤 Lorem Ipsum 생성을 누르세요. 텍스트는 복사 버튼과 함께 생성된 텍스트에 나타납니다. 버튼을 다시 누르면 새로운 무작위 버전이 생성됩니다.",
    },
    {
      question: "생성되는 문단의 길이는 얼마나 되나요?",
      answer:
        "무작위 문단은 각각 3~6개 문장으로, 각 문장은 5~14개 단어로 이루어집니다. 고전적인 첫 문장이 들어간 첫 문단은 4개 문장으로, Lorem ipsum dolor sit amet, consectetur adipiscing elit. 뒤에 무작위 문장 세 개가 이어집니다.",
    },
    {
      question: "Lorem ipsum으로 시작하지 않는 텍스트도 얻을 수 있나요?",
      answer:
        "네. 생성하기 전에 \"Lorem ipsum dolor sit amet\"로 시작 옵션을 해제하면 첫 단어부터 무작위인 출력이 나옵니다.",
    },
    {
      question: "Lorem Ipsum은 무슨 뜻인가요?",
      answer:
        "기원전 45년에 쓰인 키케로의 De finibus bonorum et malorum에서 가져와 뒤섞은 라틴어입니다. 대부분의 단어는 라틴어이고 일부는 잘려 있으며, 생성된 텍스트에는 의미가 없습니다. 바로 그것이 목적으로, 읽는 사람이 내용 대신 레이아웃에 집중하게 됩니다.",
    },
  ],
};
