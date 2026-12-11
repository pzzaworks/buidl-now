import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "공백 제거기: 공백 트림, 축약, 제거",
  features: [
    "모든 줄의 앞뒤 공백 트림",
    "탭과 줄바꿈을 포함한 모든 공백 제거",
    "정규화: 연속된 공백을 하나로 줄이고 빈 줄 제거",
    "탭과 줄바꿈 없는 공백(non-breaking space) 처리",
    "클릭 한 번으로 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="공백을 정리하는 세 가지 방법">
        <P>
          <strong>입력 텍스트</strong>에 텍스트를 붙여넣고 세 버튼 중 하나를 누르세요. 각 버튼은
          원래 입력에서 시작하므로, 하나씩 차례로 눌러 보며 비교할 수 있습니다. 결과는{" "}
          <strong>출력</strong>에 복사 버튼과 함께 나타나며, <strong>초기화</strong>는 모든 것을
          지웁니다.
        </P>
        <Table
          caption="각 버튼이 하는 일"
          head={["버튼", "바꾸는 것", "유지하는 것"]}
          rows={[
            [
              <strong key="b">줄 트림</strong>,
              "모든 줄의 시작과 끝에 있는 공백과 탭을 제거",
              "줄바꿈, 빈 줄, 줄 안쪽의 간격",
            ],
            [
              <strong key="b">모두 제거</strong>,
              "공백, 탭, 줄바꿈 등 모든 공백 문자를 삭제",
              "눈에 보이는 문자만 서로 붙은 채로",
            ],
            [
              <strong key="b">정규화</strong>,
              "각 줄을 트림하고, 연속된 공백을 공백 하나로 바꾸며, 빈 줄을 제거",
              "비어 있지 않은 입력 줄마다 한 줄, 단어 사이는 공백 하나",
            ],
          ]}
        />
      </Section>

      <Section title="모드별 예시">
        <P>
          아래 입력에는 단어 사이의 연속된 공백 네 칸, 줄 끝의 공백, 빈 줄, 그리고 세 번째 줄의
          시작과 중간에 탭이 있습니다. 보이지 않는 문자를 보이게 하려고 <C>·</C>는 공백을,{" "}
          <C>→</C>는 탭을 나타냅니다.
        </P>
        <Pre label="입력">{visible(whitespaceExample.input)}</Pre>
        <Pre label="줄 트림">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="모두 제거">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="정규화">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          줄 트림은 공백 네 칸과 안쪽의 탭을 그대로 두고 빈 줄도 유지했습니다. 정규화는 둘 다
          공백 하나로 바꾸고 빈 줄을 없앴습니다. 모두 제거는 전부를 한 단어로 붙였습니다.
        </P>
      </Section>

      <Section title="어떤 문자가 공백으로 취급되는가">
        <P>
          도구는 JavaScript 자체의 정의를 사용합니다. 줄의 양 끝에는 <C>trim()</C>을, 나머지에는{" "}
          <C>\s</C> 정규식 클래스를 씁니다. 둘 다 스페이스, 탭, 라인 피드, 캐리지 리턴, 폼 피드,
          수직 탭, 줄바꿈 없는 공백(U+00A0), 그 밖의 Unicode 공백 구분 문자를 포함합니다. 전체
          목록은{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">ECMAScript 공백 문자 표</Ext>와{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            MDN의 문자 클래스 페이지
          </Ext>
          에 있습니다.
        </P>
        <P>
          줄바꿈 없는 공백은 웹 페이지나 워드 프로세서에서 복사한 텍스트가 일치하지 않는 흔한
          원인입니다. 일반 공백처럼 보이지만 다른 문자이기 때문입니다. 세 모드 모두 이를 공백으로
          취급하므로, 정규화는 연달아 있는 두 개를 일반 공백 하나로 바꿉니다.
        </P>
        <P>
          폭 없는 공백(U+200B)은 JavaScript에서 공백이 <strong>아니며</strong>, 모든 모드에서
          그대로 남습니다. 정리한 뒤에도 값이 여전히 일치하지 않는다면 이런 보이지 않는 문자가
          원인일 가능성이 큽니다.{" "}
          <ToolLink id="unicode-escape" locale="ko">Unicode Escape 도구</ToolLink>를 쓰면{" "}
          <C>{"​"}</C>처럼 보이게 만들 수 있습니다.
        </P>
      </Section>

      <Section title="언제 어떤 모드를 쓸까">
        <List>
          <Item>
            <strong>줄 트림</strong>은 불필요한 들여쓰기나 줄 끝 공백이 섞여 복사된 목록과 설정
            값에 쓰세요. 줄 구조를 정확히 그대로 유지해야 할 때 적합합니다.
          </Item>
          <Item>
            <strong>정규화</strong>는 일반 글과 복사한 문단에 쓰세요. 이중 공백, 탭, 빈 줄은
            사라지지만 단어는 떨어진 채로 남습니다.
          </Item>
          <Item>
            <strong>모두 제거</strong>는 16진수 문자열, Base64 데이터, 여러 줄로 나뉜 지갑 주소처럼
            공백이 절대 들어가면 안 되는 값에 쓰세요. 단어가 서로 붙어 버리므로 문장에는 쓰지
            마세요.
          </Item>
        </List>
        <P>
          어떤 모드도 코드 들여쓰기를 똑똑하게 다루지 않습니다. 정규화와 줄 트림은 앞쪽
          들여쓰기를 제거하므로 Python이나 YAML이 깨집니다. 코드에는 대신 포매터를 사용하세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          세 가지 작업 모두 브라우저에서 실행됩니다. 도구는 텍스트를 담아 네트워크 요청을 보내지
          않으며 저장하지도 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            트림한 뒤에는{" "}
            <ToolLink id="remove-duplicates" locale="ko">중복 줄을 제거</ToolLink>하세요. 줄 끝
            공백 하나만 달랐던 줄들이 하나로 합쳐집니다.
          </Item>
          <Item>
            정리 전후의{" "}
            <ToolLink id="text-analyzer" locale="ko">문자 수와 단어 수를 세어</ToolLink> 보세요.
          </Item>
          <Item>
            공백도 바꿔 주는{" "}
            <ToolLink id="slug-generator" locale="ko">제목을 URL 슬러그로 변환</ToolLink>할 수
            있습니다.
          </Item>
          <Item>
            정리한 텍스트의{" "}
            <ToolLink id="case-converter" locale="ko">대소문자를 바꾸세요</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "단어 사이의 불필요한 공백은 어떻게 제거하나요?",
      answer:
        "텍스트를 붙여넣고 정규화를 누르세요. 연속된 공백이나 탭은 모두 공백 하나가 되고, 각 줄이 트림되며, 빈 줄이 제거됩니다.",
    },
    {
      question: "줄바꿈을 포함한 모든 공백은 어떻게 제거하나요?",
      answer:
        "모두 제거를 누르세요. 공백, 탭, 줄바꿈, 줄바꿈 없는 공백을 포함한 모든 공백 문자를 삭제하고 나머지를 한 줄로 이어 붙입니다.",
    },
    {
      question: "줄 트림은 빈 줄도 제거하나요?",
      answer:
        "아닙니다. 줄 트림은 각 줄의 시작과 끝에 있는 공백만 제거하고 빈 줄은 유지합니다. 빈 줄을 제거하는 것은 정규화입니다.",
    },
    {
      question: "정리한 뒤에도 텍스트에 보이지 않는 문자가 남아 있는 이유는 무엇인가요?",
      answer:
        "아마 폭 없는 공백(U+200B)이나 그와 비슷한 서식 문자일 것입니다. JavaScript는 이런 문자를 공백으로 세지 않으므로 어떤 모드도 제거하지 않습니다.",
    },
  ],
};
