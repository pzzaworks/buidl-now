import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "색상 변환기: HEX, RGB, HSL, HSV",
  features: [
    "HEX, RGB, HSL 또는 CSS 색상 이름을 네 가지 형식 모두로 변환",
    "3, 4, 6, 8자리 HEX, 투명도가 있는 rgba()와 hsla()",
    "쉼표 구분 및 공백 구분 CSS 문법, 소수 값 지원",
    "디자인 도구용 HSV 출력",
    "실시간 색상 미리보기 견본",
    "클릭 한 번으로 각 형식 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="색상을 다른 형식으로 변환하기">
        <P>
          <strong>색상 입력</strong>에 색상을 입력하거나 붙여넣고 <strong>변환</strong>을
          누릅니다. 도구는 <strong>색상 미리보기</strong> 견본과 함께 같은 색상을{" "}
          <strong>HEX</strong>, <strong>RGB</strong>, <strong>HSL</strong>,{" "}
          <strong>HSV</strong>로 보여주며, 각각 복사 버튼이 있습니다. <strong>초기화</strong>는
          입력란과 결과를 지웁니다.
        </P>
        <P>입력은 다음 CSS 색상 형식 중 무엇이든 될 수 있습니다.</P>
        <List>
          <Item>
            <strong>HEX</strong>: 3, 4, 6, 8자리이며, <C>#</C>는 있어도 없어도 되고 대문자와 소문자
            모두 가능합니다. 짧은 형식은 각 자리를 반복하므로 <C>#F53</C>은 <C>#FF5533</C>이고,
            네 번째 자리 또는 마지막 두 자리는 알파 채널입니다.
          </Item>
          <Item>
            <strong>RGB</strong>: <C>rgb()</C> 또는 <C>rgba()</C>로, 채널 값은 0에서 255 사이이거나
            퍼센트입니다. 쉼표 문법 <C>rgb(255, 87, 51)</C>와 최신 공백 문법{" "}
            <C>rgb(255 87 51 / 50%)</C> 모두 동작하며, 대소문자는 구분하지 않고{" "}
            <C>rgb(127.5, 0, 0)</C> 같은 소수도 허용됩니다.
          </Item>
          <Item>
            <strong>HSL</strong>: <C>hsl()</C> 또는 <C>hsla()</C>로, 색조는 도 단위(또는{" "}
            <C>deg</C>, <C>rad</C>, <C>grad</C>, <C>turn</C> 단위)이고 채도와 명도는 0에서
            100 사이입니다. 퍼센트 기호는 선택 사항이며 소수도 허용됩니다.
          </Item>
          <Item>
            <strong>색상 이름</strong>: <C>red</C>, <C>tomato</C>, <C>RebeccaPurple</C> 같은 CSS의
            148개 이름 있는 색상과 <C>transparent</C>.
          </Item>
        </List>
        <Pre label="입력 #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>rgb()</C>와 <C>hsl()</C> 함수는 텍스트 어디에 있든 찾아내므로 CSS 선언 전체를
          붙여넣어도 됩니다. <C>color: rgb(1, 2, 3);</C>은 <C>#010203</C>으로 변환됩니다. HEX
          출력은 항상 대문자이고 앞에 <C>#</C>가 붙으며, <C>red</C>는 <C>#FF0000</C>이 됩니다.
        </P>
      </Section>

      <Section title="HEX, RGB, HSL, HSV 설명">
        <P>
          네 가지 형식은 모두 웹이 기본으로 사용하는 색 공간인 sRGB의 같은 색상을 표현합니다.
          차이는 색상을 숫자로 나누는 방식에 있습니다.
        </P>
        <Table
          caption="색상 형식과 각 숫자의 의미"
          head={["형식", "예시", "숫자", "주요 용도"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "빨강, 초록, 파랑을 각각 hex 두 자리로 표현(00부터 FF까지)", "CSS, 디자인 핸드오프, 브랜드 가이드"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "빨강, 초록, 파랑을 0부터 255까지로 표현", "CSS, canvas, 이미지 라이브러리"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "색조 각도, 채도, 명도", "CSS 테마, 더 밝거나 어두운 변형"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "색조 각도, 채도, 값(밝기)", "디자인 및 페인트 앱의 색상 선택기"],
          ]}
        />
        <P>
          HEX와 RGB는 진법만 다른 같은 숫자입니다. hex <C>62</C>는 98, <C>7E</C>는 126,{" "}
          <C>EA</C>는 234입니다. HSL과 HSV는 색조를 공유합니다. 색조는 색상환 위의 각도로, 0은
          빨강, 120은 초록, 240은 파랑입니다. 하지만 나머지 두 축은 다르게 측정합니다. HSL에서는
          명도 50%가 순색이고 100%가 흰색입니다. HSV에서는 값 100%가 그 색조의 가장 밝은
          버전이며, 흰색이 되려면 채도가 0%여야 합니다. 그래서 <C>#627EEA</C>의 채도는 HSL에서는
          76%지만 HSV에서는 58%입니다.
        </P>
        <P>
          CSS는 HEX, <C>rgb()</C>, <C>hsl()</C>을 직접 지원합니다. HSV는 CSS 함수가 아니므로 HSV를
          요구하는 도구에서만 사용하세요. 이 형식들은{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>에
          정의되어 있습니다.
        </P>
      </Section>

      <Section title="반올림과 왕복 변환">
        <P>
          RGB, HSL, HSV는 CSS에서 보통 쓰는 방식대로 정수로 표시되므로 <C>rgb(127.5, 0, 0)</C>은{" "}
          <C>rgb(128, 0, 0)</C>과 <C>#800000</C>이 됩니다. 반올림 오차는 작지만 손실이 없는 것은
          아닙니다. <C>#FF5733</C>은 <C>hsl(11, 100%, 60%)</C>이 되고, <C>hsl(11, 100%, 60%)</C>를
          다시 변환하면 초록 채널이 한 단계 어긋난 <C>#FF5833</C>이 나옵니다. 정확한 브랜드 색상이
          필요하다면 HEX나 RGB 값을 기준 값으로 두고 HSL은 파생 값으로 취급하세요.
        </P>
        <P>
          HSL을 입력하면 HSL 필드는 소수를 포함해 입력한 숫자를 그대로 유지하고, HEX, RGB, HSV는
          그 숫자로부터 계산됩니다. <C>hsl(9.5, 100%, 60%)</C>는 <C>#FF5333</C>이 됩니다. 색조는
          각도이므로 색상환을 한 바퀴 돌아 다시 시작합니다. <C>hsl(360, 100%, 50%)</C>는{" "}
          <C>hsl(0, 100%, 50%)</C>로 표시되고 <C>#FF0000</C>이 되며,{" "}
          <C>hsl(0.5turn 100% 50%)</C>는 <C>hsl(180, 100%, 50%)</C>입니다. 회색에는 색조가 없으므로{" "}
          <C>#808080</C>은 색조 0, 채도 0%로 표시됩니다.
        </P>
      </Section>

      <Section title="투명도">
        <P>
          색상의 알파 채널이 1보다 작으면 모든 CSS 출력이 이를 유지합니다. HEX에는 두 자리가 더
          붙고, RGB는 <C>rgba()</C>, HSL은 <C>hsla()</C>가 됩니다. HSV에는 알파가 없으므로 불투명한
          색상을 보여줍니다. 미리보기는 투명도를 적용해 그려집니다.
        </P>
        <Pre label="입력 rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C>과 <C>rgba(255, 87, 51, 0.5)</C>는 같은 결과를 냅니다. 알파는 0에서 1
          사이의 숫자나 퍼센트로 쓰며, <C>transparent</C>는 <C>rgba(0, 0, 0, 0)</C>이 됩니다.
        </P>
      </Section>

      <Section title="변환기가 거부하는 입력">
        <P>
          읽을 수 없는 입력에는{" "}
          <strong>
            잘못된 색상입니다. HEX(#RGB, #RRGGBB, 알파 포함 가능), rgb(), rgba(), hsl(), hsla()
            또는 CSS 색상 이름을 사용하세요.
          </strong>
          가 표시됩니다. 빈 입력란에는 <strong>색상 값을 입력하세요</strong>가 표시됩니다. 범위를
          벗어난 값은 범위 안으로 잘라 내지 않고 오류로 알려주므로, 오타 때문에 색상이 조용히
          바뀌는 일은 없습니다.
        </P>
        <Table
          caption="거부되는 색상 입력"
          head={["입력", "실패 이유"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "채널 값이 255를 초과"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "알파가 1을 초과"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "채도가 100%를 초과"],
            [<C key="i">#12345</C>, "hex 다섯 자리"],
            [<C key="i">rgb(1, 2)</C>, "채널 누락"],
          ]}
        />
        <P>
          HSV는 결과에서 읽을 수는 있지만 CSS 색상 함수가 아니므로 입력으로 넣을 수는 없습니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          변환은 브라우저에서 JavaScript로 하는 단순한 산술 계산입니다. 도구는 입력을 담아
          네트워크 요청을 보내지 않으며 저장하지도 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="image-color-picker" locale="ko">이미지 색상 추출기</ToolLink>로 스크린샷이나
            로고에서 바로 색상을 골라 보세요.
          </Item>
          <Item>
            <ToolLink id="color-palette-generator" locale="ko">색상 팔레트 생성기</ToolLink>로 어울리는
            색상 세트를 만들거나,{" "}
            <ToolLink id="gradient-generator" locale="ko">CSS 그라디언트 생성기</ToolLink>에서 두 색을
            섞어 보세요.
          </Item>
          <Item>
            <C>EA</C> 같은 단일 채널을 hex와 10진수 사이에서 변환하려면{" "}
            <ToolLink id="number-base" locale="ko">진법 변환기</ToolLink>를 사용하세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "HEX를 RGB로 어떻게 변환하나요?",
      answer:
        "HEX 코드를 #와 함께 또는 # 없이 붙여넣고 변환을 누르세요. hex 두 자리씩이 0에서 255 사이의 채널 하나이므로 #FF5733은 rgb(255, 87, 51)이 됩니다. 짧은 형식 #F53은 #FF5533으로 읽힙니다.",
    },
    {
      question: "HSL과 HSV의 차이는 무엇인가요?",
      answer:
        "둘 다 같은 색조 각도를 사용합니다. HSL은 명도를 측정하며, 50%가 순색이고 100%가 흰색입니다. HSV는 값을 측정하며, 100%가 그 색조의 가장 밝은 형태입니다. 그래서 같은 색상이라도 채도 숫자가 다릅니다. #627EEA는 hsl(228, 76%, 65%)이고 hsv(228, 58%, 92%)입니다.",
    },
    {
      question: "HSL을 다시 HEX로 변환하면 왜 색상이 조금 달라지나요?",
      answer:
        "HSL은 정수로 반올림되므로 정밀도가 약간 손실됩니다. #FF5733은 hsl(11, 100%, 60%)으로 변환되고, 그 HSL 값은 다시 #FF5833으로 변환됩니다. 정확한 값은 HEX나 RGB로 보관하세요.",
    },
    {
      question: "색상 변환기는 알파, 3자리 HEX, 색상 이름을 지원하나요?",
      answer:
        "네. 3, 4, 6, 8자리 HEX, 쉼표 또는 공백 문법에 소수를 포함한 rgb(), rgba(), hsl(), hsla(), 그리고 148개 CSS 색상 이름을 읽습니다. 알파가 있는 색상은 8자리 HEX, rgba(), hsla()로 표시되므로 #FF573380은 rgba(255, 87, 51, 0.5)가 됩니다.",
    },
  ],
};
