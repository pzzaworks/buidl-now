import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS 그라디언트 생성기: 선형 및 방사형 그라디언트",
  features: [
    "0도부터 360도까지 각도를 지정하는 선형 그라디언트",
    "가운데를 중심으로 한 원형 방사형 그라디언트",
    "색상 선택기, 텍스트 필드, 위치 슬라이더가 있는 2~5개의 색상 정지점",
    "무작위 각도의 랜덤 2색 그라디언트",
    "실시간 미리보기",
    "background 선언, 값만, background-image 선언 중 원하는 형태로 복사",
  ],
  body: (
    <>
      <Section title="CSS 그라디언트 만들기">
        <P>
          <strong>그라디언트 유형</strong>에서 <strong>선형</strong> 또는{" "}
          <strong>방사형</strong>을 고르세요. 선형 그라디언트라면{" "}
          <strong>각도</strong> 슬라이더를 끌어 방향을 정합니다. <strong>색상 정지점</strong>에서는
          정지점마다 색상 선택기, 색상을 입력하는 텍스트 필드, 0%부터 100%까지 위치를 정하는
          슬라이더가 있습니다. 무엇이든 바꾸면 <strong>그라디언트 미리보기</strong>가 바로
          갱신됩니다.
        </P>
        <P>
          <strong>색상 정지점 추가</strong>는 50% 위치에 무작위 색상을 추가하며 최대 다섯
          개까지 가능하고, 정지점이 두 개보다 많을 때는 각 정지점에 <strong>제거</strong>가
          나타납니다. <strong>랜덤 그라디언트 생성</strong>은 모든 정지점을 0%와 100%에 놓인
          무작위 색상 두 개로 바꾸고 각도도 무작위로 고릅니다. 그라디언트 유형은 바꾸지 않습니다.
        </P>
        <P>도구는 다음 그라디언트로 시작하며, 바로 복사할 수 있는 세 가지 형태로 보여 줍니다.</P>
        <Pre label="CSS 코드 / CSS 속성 값 / 배경 이미지">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="어떤 출력을 복사할까">
        <Table
          caption="세 가지 출력 필드"
          head={["필드", "이럴 때 사용"]}
          rows={[
            [
              "CSS 코드",
              <>
                완전한 규칙 본문이 필요할 때. <C>background</C>는 단축 속성이므로 앞서 요소에
                설정한 <C>background-color</C>, <C>background-size</C> 등 다른 배경 속성도 함께
                초기화합니다.
              </>,
            ],
            [
              "CSS 속성 값",
              "커스텀 속성, JavaScript의 스타일 객체, mask나 border-image처럼 값만 필요할 때.",
            ],
            [
              "배경 이미지",
              <>
                같은 요소에 대체용 <C>background-color</C>나 다른 배경 설정을 유지하고 싶을 때.
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="각도, 정지점, 방사형 모양">
        <P>
          그라디언트는{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>
          에 정의되어 있습니다. <C>linear-gradient</C>에서 <C>0deg</C>는 위쪽을 가리키고 각도는
          시계 방향으로 돌아가므로, <C>90deg</C>는 왼쪽에서 오른쪽으로, <C>180deg</C>는 위에서
          아래로, <C>270deg</C>는 오른쪽에서 왼쪽으로 진행합니다. <C>360deg</C>는 <C>0deg</C>와
          같은 방향입니다.
        </P>
        <P>
          정지점은 목록 안의 순서와 관계없이 위치 순서대로 출력됩니다. 정지점을 하나 추가한 뒤
          첫 번째 정지점을 80%로 옮기면 다음과 같습니다.
        </P>
        <Pre label="위치 순으로 정렬된 정지점">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          두 정지점 사이에서는 브라우저가 색을 섞습니다. 두 정지점의 위치가 같으면 섞임 없이 그
          지점에서 색이 바뀌며, 줄무늬나 딱 떨어지는 경계는 이렇게 만듭니다.
        </P>
        <P>
          방사형 유형은 항상 <C>radial-gradient(circle, ...)</C>를 출력합니다. 요소의 가운데를
          중심으로 가장 먼 모서리까지 커지는 원이며, 이것이 CSS의 기본 크기입니다. 기본 정지점이라면{" "}
          <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>가 됩니다. 타원, 중심에서
          벗어난 원점, 다른 크기가 필요하면 복사한 값을 직접 수정하세요. 예를 들면{" "}
          <C>radial-gradient(ellipse at top left, ...)</C>처럼 씁니다.
        </P>
      </Section>

      <Section title="색상 입력하기">
        <P>
          각 정지점의 텍스트 필드는 네 가지 CSS HEX 형식, 즉 <C>#rgb</C>, <C>#rgba</C>,{" "}
          <C>#rrggbb</C>, <C>#rrggbbaa</C>를 받습니다. 코드는 입력한 그대로 CSS에 들어가므로{" "}
          <C>#f00</C>을 넣으면 <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>가 되며, 빠진{" "}
          <C>#</C>은 자동으로 붙여 줍니다. 알파가 있는 형식으로는 반투명한 정지점을 만들 수
          있습니다. <C>#667eea00</C>은 첫 번째 기본 색상을 완전히 투명하게 만든 것으로, 이미지를
          페이지 배경으로 서서히 사라지게 할 때 유용합니다.
        </P>
        <P>
          그 밖의 값, 예를 들어 <C>#66eea</C> 같은 다섯 자리 코드, <C>tomato</C> 같은 색상
          이름, <C>rgb()</C> 값을 넣으면 해당 정지점 아래에 오류가 표시되고, 고칠 때까지 세 출력
          필드가 비어 있습니다. 잘못된 색상이 하나만 있어도 브라우저는 선언 전체를 버리기 때문에,
          도구는 그런 CSS를 복사용으로 내놓지 않습니다. 다른 형식은{" "}
          <ToolLink id="color-converter" locale="ko">색상 변환기</ToolLink>로 HEX로 바꾸세요.
          색상 선택기는 코드의 RGB 부분만 보여 주고 알파는 무시합니다.
        </P>
      </Section>

      <Section title="흔한 실수">
        <List>
          <Item>
            <strong><C>background-color</C>에 그라디언트 지정하기.</strong> 그라디언트는
            이미지이므로 <C>background</C>나 <C>background-image</C>(및 다른 이미지 속성)에서만
            동작하며, <C>background-color</C>에서는 절대 동작하지 않습니다.
          </Item>
          <Item>
            <strong>그라디언트 위의 텍스트.</strong> 대비는 그라디언트를 따라 달라집니다.
            가운데뿐 아니라 양 끝 색상 모두에서 텍스트가 잘 읽히는지 확인하세요.
          </Item>
          <Item>
            <strong>더 많은 제어를 기대하기.</strong> 반복(repeating)이나 원뿔(conic) 옵션이
            없고, 방사형 그라디언트에는 각도가 없습니다. 모두 유효한 CSS이지만, 복사한 값을 직접
            수정해야 합니다.
          </Item>
        </List>
      </Section>

      <Section title="관련 도구">
        <P>
          잘 어울리는 색상이 필요하다면{" "}
          <ToolLink id="color-palette-generator" locale="ko">색상 팔레트 생성기</ToolLink>로
          시작하거나,{" "}
          <ToolLink id="color-converter" locale="ko">색상 변환기</ToolLink>로 HEX, RGB, HSL 사이에서
          색상을 변환하세요. 카드나 버튼을 마무리하려면{" "}
          <ToolLink id="box-shadow-generator" locale="ko">Box Shadow 생성기</ToolLink>로 깊이감을
          더하고{" "}
          <ToolLink id="border-radius-generator" locale="ko">Border Radius 생성기</ToolLink>로
          모서리를 둥글게 만드세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          그라디언트는 문자열로 조립되고 브라우저에서 미리보기됩니다. 도구는 네트워크 요청을 보내지
          않고 아무것도 저장하지 않으며, 페이지를 새로고침하면 기본 그라디언트로 돌아갑니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CSS 그라디언트는 어떻게 만드나요?",
      answer:
        "선형 또는 방사형을 고르고, 선형 그라디언트라면 각도를 정한 다음 색상 정지점의 색상과 위치를 고르세요. 결과는 CSS 코드, CSS 속성 값, 배경 이미지 중 하나에서 복사하면 됩니다.",
    },
    {
      question: "여기서 그라디언트에 색상 정지점을 몇 개까지 둘 수 있나요?",
      answer:
        "2개에서 5개까지입니다. 색상 정지점 추가는 50% 위치에 무작위 색상을 추가하며, 정지점이 두 개보다 많은 동안에는 각 정지점을 제거할 수 있습니다.",
    },
    {
      question: "CSS 그라디언트 각도는 어느 방향을 가리키나요?",
      answer:
        "0deg는 위쪽을 가리키고 각도는 시계 방향으로 돌아갑니다. 따라서 90deg는 왼쪽에서 오른쪽으로, 180deg는 위에서 아래로 진행합니다.",
    },
    {
      question: "그라디언트에는 background와 background-image 중 무엇을 써야 하나요?",
      answer:
        "둘 다 동작합니다. background는 background-color 같은 다른 배경 속성도 초기화하는 단축 속성입니다. 요소에 대체 색상이나 다른 배경 설정을 유지하고 싶다면 background-image를 사용하세요.",
    },
    {
      question: "색상 정지점에는 어떤 색상 형식을 입력할 수 있나요?",
      answer:
        "네 가지 CSS 형식(#rgb, #rgba, #rrggbb, #rrggbbaa) 중 하나로 쓴 HEX 코드입니다. 색상 이름이나 다섯 자리 HEX 코드 같은 다른 값은 오류가 표시되고, 색상을 고칠 때까지 출력 필드가 비어 있으므로 브라우저가 버릴 그라디언트를 복사하는 일은 없습니다.",
    },
  ],
};
