import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "여러 겹의 그림자를 지원하는 CSS box-shadow 생성기",
  features: [
    "최대 5개의 그림자 레이어",
    "그림자마다 가로·세로 오프셋, 흐림, 확산, 색상, 불투명도 설정",
    "내부(inset) 그림자",
    "6가지 프리셋: 은은함, 보통, 크게, XL, 내부 그림자, 외곽선",
    "원하는 배경색 위에서 실시간 미리보기",
    "CSS 또는 Tailwind 임의 값으로 복사",
  ],
  body: (
    <>
      <Section title="박스 그림자 디자인하기">
        <P>
          프리셋이나 기본 2겹 그림자에서 시작한 뒤 <strong>그림자</strong> 아래에서 각 그림자를
          조정합니다. 모든 그림자에는 <strong>가로</strong>·<strong>세로</strong> 오프셋(-50~50px),{" "}
          <strong>흐림</strong>(0~100px), <strong>확산</strong>(-50~50px) 슬라이더와 텍스트
          필드가 딸린 <strong>색상</strong> 선택기, <strong>불투명도</strong> 슬라이더,{" "}
          <strong>내부</strong> 체크박스가 있습니다. <strong>그림자 추가</strong>는 레이어를 하나 더
          추가하며 최대 다섯 개까지 가능하고, <strong>제거</strong>는 그림자가 두 개 이상 남아 있을
          때 하나를 삭제합니다.
        </P>
        <P>
          <strong>미리보기</strong>는 <strong>미리보기 배경</strong>에 설정한 색 위에 흰색 둥근
          사각형을 보여 주므로, 그림자가 페이지 색상에서 어떻게 보이는지 확인할 수 있습니다. 그
          아래 <strong>CSS 코드</strong>에는 선언문이, <strong>Tailwind 임의 값</strong>에는 같은
          그림자가 Tailwind 클래스로 들어 있습니다.
        </P>
        <Pre label="기본 그림자">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="프리셋">
        <P>
          프리셋을 클릭하면 현재 그림자가 모두 교체됩니다. 높이감(elevation) 프리셋은 더 크게
          흐린 레이어와 더 촘촘한 레이어, 이렇게 부드러운 검은색 레이어 두 개를 겹치는데, 그림자
          하나만 쓸 때보다 더 자연스럽게 보입니다.
        </P>
        <Table
          caption="box-shadow 프리셋과 CSS"
          head={["프리셋", "box-shadow 값"]}
          rows={[
            ["은은함", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["보통", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["크게", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["내부 그림자", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["외곽선", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          외곽선은 오프셋도 흐림도 없이 확산만 있으므로, 요소의 둥근 모서리를 따라가는 단색
          링을 그립니다. 그래서 포커스 표시로 흔히 쓰입니다. <C>border</C>와 달리 그림자는
          레이아웃에서 공간을 차지하지 않으므로, 추가해도 주변 요소가 밀리지 않습니다.
        </P>
      </Section>

      <Section title="box-shadow 값의 작동 방식">
        <P>
          문법은{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          에 정의되어 있습니다. 각 그림자는 <C>[inset] offset-x offset-y blur spread color</C>{" "}
          형식으로 쓰고, 여러 그림자는 쉼표로 구분합니다.
        </P>
        <List>
          <Item>
            <strong>오프셋</strong>은 그림자를 오른쪽과 아래로 옮기며, 음수 값은 왼쪽과 위로
            옮깁니다.
          </Item>
          <Item>
            <strong>흐림</strong>은 가장자리를 부드럽게 만듭니다. 음수가 될 수 없어서 슬라이더가
            0에서 멈춥니다.
          </Item>
          <Item>
            <strong>확산</strong>은 흐리게 하기 전에 그림자를 키웁니다. 음수 확산은 그림자를
            줄이며, 부드러운 그림자가 요소 옆면에 드러나지 않게 해 줍니다.
          </Item>
          <Item>
            <strong>내부</strong>는 요소가 눌려 들어간 것처럼 테두리 안쪽에 그림자를 그립니다.
          </Item>
          <Item>
            <strong>순서</strong>가 중요합니다. 목록의 첫 번째 그림자가 맨 위에 그려집니다. 도구의
            그림자 1이 CSS의 첫 번째 그림자입니다.
          </Item>
        </List>
        <P>
          색상과 불투명도는 하나의 <C>rgba()</C> 값으로 합쳐지므로, 불투명도 10%의 검은색
          그림자는 <C>rgba(0, 0, 0, 0.1)</C>이 됩니다. 그림자 추가로 만든 새 그림자는{" "}
          <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>에서 시작합니다.
        </P>
      </Section>

      <Section title="색상 형식">
        <P>
          색상 필드는 맨 앞의 <C>#</C> 유무와 관계없이 CSS HEX의 네 가지 형식, 즉 <C>#rgb</C>,{" "}
          <C>#rgba</C>, <C>#rrggbb</C>, <C>#rrggbbaa</C>를 받습니다. 짧은 코드는 확장되므로
          외곽선 프리셋에서 <C>#f00</C>을 쓰면 <C>#ff0000</C>과 똑같이{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C>가 나옵니다. 코드에 포함된 알파 값은
          불투명도 슬라이더와 곱해집니다. <C>#ff000080</C>(알파 약 50%)을 불투명도 50%로 쓰면{" "}
          <C>rgba(255, 0, 0, 0.251)</C>이 됩니다.
        </P>
        <P>
          그 밖의 값, 예를 들어 <C>red</C> 같은 색 이름이나 <C>rgb()</C> 값을 넣으면 필드 아래에
          오류가 표시되고, 색상을 고칠 때까지 CSS 코드와 Tailwind 필드가 비어 있습니다. 그래서
          잘못된 색의 그림자를 복사할 일이 없습니다. 다른 형식은{" "}
          <ToolLink id="color-converter" locale="ko">색상 변환기</ToolLink>로 HEX로 바꾸세요.
          미리보기 배경 필드도 같은 형식을 받습니다.
        </P>
      </Section>

      <Section title="Tailwind 값 사용하기">
        <P>
          Tailwind 클래스 이름에는 공백이 들어갈 수 없으므로, 도구는 모든 공백을 밑줄로 바꾸고
          Tailwind는 CSS를 생성할 때 밑줄을 다시 공백으로 바꿉니다. 이것이{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            임의 값(arbitrary value)
          </Ext>{" "}
          문법이므로, Tailwind 테마에 그림자를 추가하지 않아도 클래스가 작동합니다. 클래스는 그대로
          붙여 넣으세요. 밑줄을 공백으로 되돌리면 여러 개의 깨진 클래스로 쪼개집니다.
        </P>
      </Section>

      <Section title="자주 하는 실수">
        <List>
          <Item>
            <strong>지저분해 보이는 그림자.</strong> 불투명도가 높고 흐림이 크면 회색 안개처럼
            됩니다. 프리셋처럼 낮은 불투명도의 레이어 두 개가 강한 그림자 하나보다 대개 더
            깔끔합니다.
          </Item>
          <Item>
            <strong>잘린 그림자.</strong> 부모 요소에 <C>overflow: hidden</C>이 있으면 그 밖으로
            나가는 그림자 부분이 잘립니다. 부모에 패딩을 주거나 그림자를 부모로 옮기세요.
          </Item>
          <Item>
            <strong>텍스트에 준 그림자.</strong> <C>box-shadow</C>는 글리프가 아니라 요소의 박스를
            따라갑니다. 텍스트에는 <C>text-shadow</C>가 필요합니다.
          </Item>
        </List>
      </Section>

      <Section title="관련 도구">
        <P>
          그림자는 <C>border-radius</C>를 따르므로, 먼저{" "}
          <ToolLink id="border-radius-generator" locale="ko">Border Radius 생성기</ToolLink>로
          모서리 모양을 잡으세요. 카드에는{" "}
          <ToolLink id="gradient-generator" locale="ko">그라디언트 생성기</ToolLink>의 배경을
          조합하고,{" "}
          <ToolLink id="color-palette-generator" locale="ko">색상 팔레트 생성기</ToolLink>로 색이
          있는 링에 쓸 브랜드 색상을 고른 다음,{" "}
          <ToolLink id="css-formatter" locale="ko">CSS 포매터</ToolLink>로 최종 스타일시트를
          정리하세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          그림자 문자열은 브라우저 안에서 만들어지고 미리보기됩니다. 도구는 네트워크 요청을 보내지
          않고 아무것도 저장하지 않으며, 페이지를 새로 고치면 기본 그림자로 돌아갑니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "박스 그림자를 여러 개 추가하려면 어떻게 하나요?",
      answer:
        "그림자 추가를 누르면 레이어가 하나 더 생기며, 최대 다섯 개까지 추가할 수 있습니다. 도구는 이들을 쉼표로 구분된 하나의 box-shadow 값으로 작성하며, 목록의 첫 번째 그림자가 맨 위에 그려집니다.",
    },
    {
      question: "box-shadow에서 spread(확산)는 무엇을 하나요?",
      answer:
        "확산은 흐리게 처리하기 전에 그림자를 모든 방향으로 키우고, 음수 확산은 그림자를 줄입니다. 오프셋과 흐림 없이 확산만 쓰면 외곽선 프리셋처럼 단색 링이 그려집니다.",
    },
    {
      question: "Tailwind CSS에서 그림자를 어떻게 쓰나요?",
      answer:
        "Tailwind 임의 값 필드를 복사하세요. 예를 들어 외곽선 프리셋은 shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)]입니다. 밑줄은 공백을 뜻하며, Tailwind가 CSS를 생성할 때 다시 공백으로 바꿉니다.",
    },
    {
      question: "그림자 색상은 어떤 형식으로 입력할 수 있나요?",
      answer:
        "#rgb, #rgba, #rrggbb, #rrggbbaa 등 모든 CSS HEX 형식을 # 유무와 관계없이 입력할 수 있습니다. 코드에 포함된 알파 값은 불투명도 슬라이더와 곱해집니다. 색 이름과 rgb() 값은 오류가 표시되며, HEX 코드를 입력할 때까지 CSS 필드가 비어 있습니다.",
    },
  ],
};
