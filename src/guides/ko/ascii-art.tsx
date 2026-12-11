import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "ASCII 아트 텍스트 생성기",
  features: [
    "입력하는 즉시 텍스트를 ASCII 아트 배너로 변환",
    "FIGlet 폰트 10종: Standard, Banner, Doom, Big, Slant, Small, Script, Mini, Block, Lean",
    "코드, README, 터미널에 바로 복사할 수 있는 일반 텍스트 출력",
    "어두운 미리보기 패널",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="텍스트로 ASCII 아트 만들기">
        <P>
          <strong>텍스트 입력</strong>에 단어나 짧은 문장을 입력하고 <strong>폰트 스타일</strong>
          에서 폰트를 고르세요. 아트는 입력하는 즉시 복사 버튼이 있는{" "}
          <strong>ASCII 아트 출력</strong>에 나타나고, 어두운 배경에 밝은 글자로 표시되는{" "}
          <strong>미리보기</strong> 패널에도 한 번 더 보입니다. 미리보기는 터미널에서 보이는
          모습과 거의 같습니다. <strong>초기화</strong>를 누르면 텍스트가 지워지고 폰트가
          Standard로 돌아갑니다.
        </P>
        <P>
          출력은 <C>_</C>, <C>|</C>, <C>/</C>, <C>#</C> 같은 평범한 키보드 문자로 이루어진 일반
          텍스트라서, 고정폭 폰트로 표시되는 곳이라면 어디에든 붙여 넣을 수 있습니다. 다음은
          Standard 폰트로 만든 <C>Hi</C>를 JavaScript 주석에 붙여 넣은 예입니다.
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>같은 단어를 Small과 Mini 폰트로 만들어 셸 주석으로 넣으면 다음과 같습니다.</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="폰트">
        <P>
          아트는 <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext>가 그립니다.
          figlet.js는 1991년부터 텍스트 배너를 만들어 온 프로그램인{" "}
          <Ext href="http://www.figlet.org/">FIGlet</Ext>을 JavaScript로 옮긴 것입니다. 각 폰트는
          모든 문자를 여러 줄로 된 작은 블록으로 정의하고, 이웃한 글자가 어떻게 겹칠 수 있는지에
          대한 규칙을 담은 FIGlet 폰트 파일입니다. 이 도구는 각 폰트의 기본 간격을 그대로
          사용합니다.
        </P>
        <Table
          caption="10가지 폰트와 출력 높이"
          head={["폰트", "모양", "Hi의 줄 수"]}
          rows={[
            ["Standard", "|와 _로 그리는 고전적인 FIGlet 스타일", "6"],
            ["Small", "Standard를 작게 줄인 버전", "5"],
            ["Mini", "두 줄짜리 획으로 된, 여기서 가장 작은 폰트", "4"],
            ["Big", "Standard보다 키가 큰 버전", "8"],
            ["Doom", "Big처럼 키가 크고 모서리가 각진 글자", "8"],
            ["Slant", "/와 _로 그리는, 오른쪽으로 기운 이탤릭 글자", "6"],
            ["Banner", "# 문자로 그리는 글자", "8"],
            ["Block", "_| 획으로 그리는 글자", "8"],
            ["Lean", "_/ 획으로 그리는 기울어진 글자", "8"],
            ["Script", "가늘고 손글씨 같은 글자", "7"],
          ]}
        />
        <P>
          줄 수에는 일부 폰트가 글자 위아래에 추가하는 빈 여백 줄도 포함됩니다. 모든 폰트는 일반
          텍스트보다 폭이 넓으므로, 긴 텍스트를 80열에서 줄바꿈되는 터미널에 붙여 넣기 전에 폭을
          확인하세요.
        </P>
      </Section>

      <Section title="렌더링되지 않는 문자">
        <P>
          FIGlet 폰트는 출력 가능한 ASCII 문자를 지원하며, 일부 폰트는 악센트가 붙은 글자 몇 개를
          더 지원합니다. 폰트에 정의되지 않은 문자는 오류 없이 건너뜁니다.
        </P>
        <List>
          <Item>
            이모지는 사라집니다. <C>Hello 😀 World</C>에서는 두 단어와 이모지 주변의 공백만
            그려집니다.
          </Item>
          <Item>
            Standard 폰트의 <C>€</C>처럼 ASCII 범위 밖의 기호는 단독으로 입력하면 아무것도
            출력되지 않습니다.
          </Item>
          <Item>키릴 문자, 그리스 문자, 한자 같은 비라틴 문자는 그려지지 않습니다.</Item>
        </List>
        <P>
          또한 아트의 각 줄이 제대로 맞으려면 고정폭 폰트가 필요합니다. 대부분의 채팅 앱이나 워드
          프로세서처럼 비례폭 폰트를 쓰는 곳에서는 글자가 흐트러집니다. README, 이슈, 채팅에 붙여
          넣을 때는 아트를 코드 블록(Markdown에서는 백틱 세 개)으로 감싸세요.
        </P>
      </Section>

      <Section title="ASCII 배너를 쓰는 곳">
        <List>
          <Item>
            <strong>CLI 도구와 서버</strong>는 시작할 때 이름과 버전이 담긴 배너를 출력합니다.
          </Item>
          <Item>
            <strong>소스 파일</strong>에서는 긴 설정 파일의 섹션 제목으로 쓰거나, 컨트랙트나
            스크립트 맨 위의 서명으로 씁니다.
          </Item>
          <Item>
            <strong>README</strong>에서는 이미지 없이도 보이는 텍스트 로고로 씁니다.
          </Item>
          <Item>
            <strong>로그</strong>에서는 배포나 테스트 실행의 시작을 표시해 스크롤하면서 쉽게 찾을
            수 있게 합니다.
          </Item>
        </List>
        <P>
          렌더링은 페이지에 함께 포함된 폰트로 브라우저에서 이루어지며, 텍스트는 어디로도
          전송되지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            문자 코드를 찾아보려면{" "}
            <ToolLink id="ascii-table" locale="ko">
              ASCII 표
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            배너를 중심으로 README의 나머지 부분을 만들려면{" "}
            <ToolLink id="readme-generator" locale="ko">
              README 생성기
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            텍스트를 다른 방식으로 쓰고 싶다면{" "}
            <ToolLink id="morse-code" locale="ko">
              Morse 부호 변환기
            </ToolLink>
            와{" "}
            <ToolLink id="binary-text" locale="ko">
              이진수 텍스트 변환기
            </ToolLink>
            를 사용해 보세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "텍스트로 ASCII 아트를 만들려면 어떻게 하나요?",
      answer:
        "텍스트를 입력하고 10가지 폰트 중 하나를 고른 다음 ASCII 아트 출력에서 결과를 복사하세요. 아트는 입력하는 즉시 갱신됩니다.",
    },
    {
      question: "FIGlet이란 무엇인가요?",
      answer:
        "FIGlet은 1991년에 나온 프로그램으로, 폰트 파일을 사용해 평범한 문자로 큰 글자를 그립니다. 이 도구는 JavaScript 포팅 버전인 figlet.js와 함께 포함된 FIGlet 폰트 10종을 사용합니다.",
    },
    {
      question: "일부 문자가 표시되지 않는 이유는 무엇인가요?",
      answer:
        "FIGlet 폰트는 출력 가능한 ASCII와 몇 가지 추가 글자만 정의합니다. 이모지, ASCII 범위 밖의 대부분의 기호, 비라틴 문자는 오류 없이 건너뜁니다.",
    },
    {
      question: "붙여 넣은 ASCII 아트가 깨져 보이는 이유는 무엇인가요?",
      answer:
        "ASCII 아트에는 고정폭 폰트가 필요합니다. 코드 블록이나 터미널에 붙여 넣으세요. 비례폭 폰트에서는 열이 더 이상 맞지 않습니다.",
    },
  ],
};
