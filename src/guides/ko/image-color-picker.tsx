import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "이미지 색상 추출기: 이미지에서 HEX와 RGB 가져오기",
  features: [
    "이미지의 아무 지점이나 클릭해 색상 읽기",
    "선택한 색상을 HEX, RGB, HSL로 표시",
    "주요 색상 최대 5개 추출 (비슷한 색조는 묶고 투명 영역은 제외)",
    "클릭 한 번으로 각 값 복사",
    "최대 5MB 이미지, 브라우저에서 읽으며 업로드하지 않음",
  ],
  body: (
    <>
      <Section title="이미지에서 색상 선택하기">
        <List ordered>
          <Item>
            <strong>이미지 선택</strong>에서 기기에 있는 스크린샷, 로고, 사진, 목업을 고르세요.
            브라우저가 표시할 수 있는 이미지 형식이면 무엇이든 되며, 최대 5MB까지 가능합니다.
          </Item>
          <Item>
            이미지가 <strong>이미지를 클릭하여 색상을 선택하세요</strong> 아래에 십자선 커서와
            함께 나타납니다. 원하는 지점을 클릭하세요.
          </Item>
          <Item>
            <strong>선택한 색상</strong>에 색상 견본과 함께 <strong>HEX</strong>,{" "}
            <strong>RGB</strong>, <strong>HSL</strong> 값이 각각 복사 버튼과 함께 표시됩니다.
            아무 곳이나 다시 클릭하면 값이 바뀝니다.
          </Item>
        </List>
        <P>
          빨강 98, 초록 126, 파랑 234인 픽셀은 다음과 같이 읽힙니다.
        </P>
        <Pre label="선택한 색상">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          이미지가 아닌 파일을 고르면 <strong>유효한 이미지 파일을 선택하세요</strong>가,
          한도를 넘는 파일이면 <strong>이미지 크기는 5MB 미만이어야 합니다</strong>가
          표시됩니다. <strong>초기화</strong>는 이미지와 모든 결과를 제거합니다.
        </P>
      </Section>

      <Section title="선택기가 픽셀을 읽는 방식">
        <P>
          이미지는 숨겨진 캔버스에 원본 해상도로 그려지고, 도구는 캔버스의{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          API로 픽셀 하나를 읽습니다. 클릭 위치는 화면에 표시된 크기에서 이미지의 실제 크기로
          환산되므로, 큰 이미지가 화면에 작게 표시되더라도 커서 아래의 픽셀을 정확히 얻습니다.
        </P>
        <P>
          평균을 내지 않고 정확히 픽셀 하나만 읽습니다. 로고, UI 스크린샷, 아이콘의 단색에는
          정확하지만, 사진과 JPEG 파일에서는 노이즈와 압축 때문에 이웃한 픽셀끼리 몇 단계씩
          차이 나는 경우가 많습니다. 해당 영역의 몇 지점을 클릭해 비교하거나, 더 넓게 보려면
          아래의 주요 색상을 사용하세요.
        </P>
      </Section>

      <Section title="주요 색상 추출하기">
        <P>
          <strong>주요 색상 추출</strong>을 누르면 이미지 전체에서 가장 자주 나오는 색상을 최대
          다섯 개까지 <strong>주요 색상</strong> 아래에 빈도순으로 나열합니다. 각 항목에는 색상
          견본, HEX와 RGB 값, HEX 코드를 복사하는 복사 버튼이 표시됩니다.
        </P>
        <P>목록이 만들어지는 방식을 알면 결과를 읽기가 쉬워집니다.</P>
        <Table
          caption="주요 색상을 계산하는 방식"
          head={["단계", "결과에 미치는 영향"]}
          rows={[
            [
              "250,000픽셀 이하의 이미지는 모든 픽셀을 읽음",
              "더 큰 이미지는 균일한 격자로 읽어 결과를 빠르게 유지함. 예를 들어 1000×1000에서는 가로세로 모두 2픽셀마다 읽음",
            ],
            [
              "대부분 투명한 픽셀은 건너뜀",
              <span key="t">
                알파 값이 128(255 중) 미만인 픽셀은 세지 않으므로 로고의 투명 배경이 검은색으로
                나타나지 않습니다. 보이는 픽셀이 없는 이미지에는{" "}
                <strong>
                  이미지에 보이는 픽셀이 없습니다. 전체 또는 거의 전체가 투명합니다.
                </strong>
                가 표시됩니다.
              </span>,
            ],
            [
              "비슷한 색조는 하나로 묶음",
              <span key="e">
                RGB 거리 24 이내의 색상은 하나의 색상으로 세고 평균값으로 표시합니다. 그래서
                노이즈, 안티앨리어싱, JPEG 아티팩트 때문에 한 색상이 거의 같은 여러 색상으로
                쪼개지지 않습니다
              </span>,
            ],
          ]}
        />
        <P>
          예를 들어 투명 픽셀 50개, <C>#627EEA</C> 30개, 안티앨리어싱 색조인 <C>#637EEA</C>{" "}
          10개, <C>#FF5733</C> 6개, 흰색 4개로 이루어진 10×10 로고는 <C>#627EEA</C>,{" "}
          <C>#FF5733</C>, <C>#FFFFFF</C>를 이 순서대로 나열합니다. 두 파란색은 한 항목으로
          합쳐지고 투명 영역은 제외됩니다.
        </P>
        <P>
          묶인 색상은 평균값이므로 항목이 개별 픽셀과 한두 단계 다를 수 있습니다. 정확한 브랜드
          색상이 필요하면 주요 색상 목록으로 주된 후보를 찾은 다음 해당 영역을 클릭해 정확한
          값을 읽으세요. 브라우저가 이미지 픽셀을 읽지 못하면 도구에{" "}
          <strong>
            브라우저가 이미지 픽셀을 읽지 못했습니다. 다시 시도하거나 다른 브라우저를 사용하세요.
          </strong>
          가 표시됩니다.
        </P>
      </Section>

      <Section title="HEX, RGB, HSL">
        <P>
          세 출력은 같은 sRGB 색상을 나타냅니다. HEX는 빨강, 초록, 파랑을 각각 16진수 두
          자리로, RGB는 0부터 255까지의 값으로 쓰고, HSL은 색상 각도, 채도, 명도를 정수로
          반올림해 보여 줍니다. 세 가지 모두 CSS에 바로 넣을 수 있으며,{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>에
          정의되어 있습니다. 선택한 픽셀의 알파 값은 표시되지 않습니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          이미지는 브라우저의 FileReader로 불러오고 페이지 안의 캔버스에서 분석합니다. 아무것도
          업로드되거나 저장되지 않으므로 공개 전 디자인이나 개인 정보가 담긴 스크린샷도 기기에
          그대로 남습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            선택한 HEX를 HSV로 바꾸거나 다른 형식을 확인하려면{" "}
            <ToolLink id="color-converter" locale="ko">색상 변환기</ToolLink>를 사용하세요.
          </Item>
          <Item>
            선택한 기본 색상으로 전체 팔레트를 만들려면{" "}
            <ToolLink id="color-palette-generator" locale="ko">색상 팔레트 생성기</ToolLink>를,
            CSS 배경을 만들려면{" "}
            <ToolLink id="gradient-generator" locale="ko">그라디언트 생성기</ToolLink>를
            사용하세요.
          </Item>
          <Item>
            이미지 자체를 HTML이나 CSS에 넣으려면{" "}
            <ToolLink id="image-base64" locale="ko">이미지를 Base64로 변환</ToolLink>을
            사용하세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "이미지 속 색상의 HEX 코드는 어떻게 얻나요?",
      answer:
        "이미지 선택에서 이미지를 고르고 원하는 지점을 클릭하세요. 선택한 색상 패널에 HEX, RGB, HSL 값이 각각 복사 버튼과 함께 표시됩니다.",
    },
    {
      question: "이미지가 업로드되나요?",
      answer:
        "아니요. 이미지는 브라우저의 FileReader로 읽고 페이지 안의 캔버스에서 분석합니다. 도구는 네트워크 요청을 보내지 않으며 아무것도 저장하지 않습니다.",
    },
    {
      question: "가까운 지점을 클릭할 때 색상이 조금씩 다른 이유는 무엇인가요?",
      answer:
        "선택기는 평균을 내지 않고 정확히 픽셀 하나만 읽습니다. 사진과 JPEG 파일에는 노이즈와 압축 아티팩트가 있어 이웃한 픽셀끼리 몇 단계씩 다를 수 있습니다. 로고나 UI 스크린샷 같은 단색 그래픽은 일관된 값을 줍니다.",
    },
    {
      question: "투명 배경도 주요 색상으로 계산되나요?",
      answer:
        "아니요. 알파 값이 255 중 128 미만인 픽셀은 건너뛰므로 로고 주변의 투명 영역이 검은색이나 흰색으로 나열되지 않습니다. 보이는 색상만 계산됩니다.",
    },
  ],
};
