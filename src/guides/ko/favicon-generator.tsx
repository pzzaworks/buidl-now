import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "파비콘 생성기: 텍스트와 이모지 파비콘을 PNG로",
  features: [
    "글자 한두 개나 이모지로 파비콘 만들기",
    "글자, 이모지, 색상 프리셋",
    "배경색과 텍스트 색상, 폰트 패밀리, 폰트 크기, 모서리 반경 직접 설정",
    "64, 32, 16픽셀과 브라우저 탭에서의 미리보기",
    "16, 32, 48, 64, 128, 180, 192, 512픽셀 PNG 다운로드",
    "128px 아이콘의 Base64 data URL과 바로 붙여 넣을 수 있는 link 태그",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="텍스트나 이모지로 파비콘 만들기">
        <P>
          <strong>텍스트 또는 이모지</strong>에 문자 한두 개를 입력하거나,{" "}
          <strong>글자 프리셋</strong>(B, A, X, N, S, D)이나 <strong>이모지 프리셋</strong> 중
          하나를 고르세요. <strong>색상 프리셋</strong> 아래의 견본을 누르면 배경색과 텍스트
          색상이 함께 설정되고, <strong>배경 색상</strong>과 <strong>텍스트 색상</strong>에서는
          색상 선택기나 HEX 코드로 하나씩 설정할 수 있습니다. 그다음 <strong>폰트 패밀리</strong>,{" "}
          <strong>폰트 크기</strong>, 모서리에 적용할 <strong>테두리 반경</strong>을 고르세요.
        </P>
        <P>
          <strong>미리보기</strong>에는 아이콘이 64, 32, 16픽셀 크기로 가상의 브라우저 탭 옆에
          표시됩니다. 두 글자가 16px에서도 읽히는지 여기서 확인할 수 있습니다.{" "}
          <strong>다운로드</strong> 아래의 크기별 버튼은 <C>favicon-32x32.png</C>처럼 크기를
          이름에 넣은 PNG를 저장합니다.
        </P>
      </Section>

      <Section title="아이콘을 그리는 방식">
        <P>
          도구는 브라우저의{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext> API로
          아이콘을 그립니다. 배경색으로 둥근 정사각형을 그리고, 그 위 가운데에 텍스트를 올립니다.
          미리보기와 <strong>Base64 Data URL</strong>은 128 x 128픽셀 캔버스에서 만들어집니다. 각
          다운로드 버튼은 미리보기의 크기를 조정하는 대신 해당 크기로 아이콘을 다시 그리므로
          512px 아이콘도 선명합니다.
        </P>
        <Table
          caption="파비콘 설정과 크기에 따른 변화"
          head={["설정", "범위", "효과"]}
          rows={[
            [
              "폰트 크기",
              "24~96px",
              "128px 캔버스 기준으로 측정되어 아이콘과 함께 크기가 바뀜: 32x32 다운로드에서는 64px가 16px이 됨",
            ],
            [
              "테두리 반경",
              "0~100%",
              "아이콘 폭의 절반에 대한 비율: 20%이면 128px에서 12.8px, 32px에서 3.2px 모서리",
            ],
          ]}
        />
        <P>
          100%에서는 모서리가 각 변의 가운데에서 만나 아이콘이 원에 가까워지지만, 모서리가 원호가
          아니라 곡선으로 그려지기 때문에 정확한 원은 아닙니다. 둥글게 깎인 모서리는 PNG에서
          투명합니다.
        </P>
      </Section>

      <Section title="어떤 크기를 다운로드할까">
        <Table
          caption="자주 쓰는 파비콘 크기와 용도"
          head={["크기", "주요 용도"]}
          rows={[
            ["16x16, 32x32, 48x48", "일반 및 고해상도 화면의 브라우저 탭, 북마크, 주소 표시줄"],
            ["180x180", "iOS 홈 화면용 Apple touch icon"],
            ["192x192, 512x512", "Android와 설치형 웹 앱을 위해 웹 앱 매니페스트에 나열하는 아이콘"],
            ["64x64, 128x128", "페이지 안에서 더 크게 쓰거나 다른 도구의 원본으로 사용"],
          ]}
        />
        <P>
          브라우저는 페이지 head에 있는 <C>link</C> 요소에서 아이콘을 고릅니다.{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            HTML 표준의 rel=&quot;icon&quot;
          </Ext>
          에서는 여러 크기를 나열할 수 있고,{" "}
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">웹 앱 매니페스트</Ext>
          에는 별도의 아이콘 목록이 있습니다. 다운로드한 파일을 사이트 루트에 두었다면 일반적인
          head는 다음과 같습니다.
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS는 홈 화면 아이콘을 자체적으로 둥글게 처리하므로, 180x180 파일을 다운로드하기 전에
          테두리 반경을 0으로 설정하세요. 이 도구는 PNG만 만들며, <C>.ico</C> 파일, SVG 아이콘,
          매니페스트 파일은 만들지 않습니다.
        </P>
      </Section>

      <Section title="link 태그와 data URL 필드">
        <P>
          <strong>HTML Link 태그</strong> 필드에는 data URL 전체가 들어간 완전한 태그가{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C> 형태로
          담깁니다. 이를 페이지 head에 복사하면 파일 없이도 아이콘이 동작합니다.{" "}
          <strong>Base64 Data URL</strong> 필드에는 같은 data URL만 따로 담깁니다.
        </P>
        <P>
          data URL은 128px PNG를 HTML에 포함하므로 아이콘을 위한 추가 요청이 필요 없습니다. 대신
          HTML 파일이 길어지고 브라우저가 아이콘을 따로 캐시할 수 없으므로, 프로토타입이나 내부
          도구에는 괜찮지만 공개 사이트에는 보통 파일보다 불리합니다. 기존 이미지를 data URL로
          바꾸려면{" "}
          <ToolLink id="image-base64" locale="ko">
            이미지를 Base64로 변환
          </ToolLink>{" "}
          도구를 사용하세요.
        </P>
      </Section>

      <Section title="자주 겪는 문제">
        <List>
          <Item>
            <strong>이모지는 시스템마다 다르게 보입니다.</strong> 이모지는 운영체제의 이모지
            폰트로 그려지므로, 다운로드한 PNG에는 화면에 보이는 Apple, Windows, Google 디자인의
            이모지가 담깁니다. 사이트 방문자는 모두 그 이미지를 그대로 보게 됩니다.
          </Item>
          <Item>
            <strong>폰트가 설치되어 있어야 합니다.</strong> 캔버스는 기기에 있는 폰트만 쓸 수
            있습니다. 목록의 폰트 중 하나가 없으면 브라우저가 경고 없이 다른 폰트로 대체하므로,
            다운로드 전에 미리보기를 확인하세요.
          </Item>
          <Item>
            <strong>최대 두 글자.</strong> 필드는 눈에 보이는 기준으로 두 글자를 유지합니다.
            국기, 피부색 변형, 가족 이모지처럼 여러 코드 포인트로 이루어진 이모지도 한 글자로
            세므로, 이런 이모지 두 개나 글자 하나와 이모지 하나를 조합할 수 있습니다. 더 많이
            입력하거나 붙여 넣으면 처음 두 글자만 남습니다.
          </Item>
          <Item>
            <strong>16px에서의 낮은 대비.</strong> 얇은 폰트와 비슷한 색상은 탭에서 뭉개져
            보입니다. 작은 크기에서는 굵은 글자와 대비가 강한 색상이 가장 잘 보입니다.
          </Item>
        </List>
      </Section>

      <Section title="관련 도구">
        <P>
          <ToolLink id="color-palette-generator" locale="ko">
            색상 팔레트 생성기
          </ToolLink>
          로 브랜드 색상을 고르거나{" "}
          <ToolLink id="color-converter" locale="ko">
            색상 변환기
          </ToolLink>
          로 색상 코드를 변환하세요. 로고가 SVG라면 먼저{" "}
          <ToolLink id="svg-viewer" locale="ko">
            SVG 뷰어
          </ToolLink>
          로 살펴보세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          아이콘은 브라우저의 캔버스에 그려지며, 다운로드 파일은 그 캔버스에서 로컬로 만들어집니다.
          이 도구는 네트워크 요청을 보내지 않고 아무것도 업로드하지 않습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "글자나 이모지로 파비콘을 만들려면 어떻게 하나요?",
      answer:
        "텍스트 또는 이모지에 최대 두 글자를 입력하거나 글자 또는 이모지 프리셋을 고른 다음, 색상, 폰트, 폰트 크기, 테두리 반경을 선택하세요. 국기, 피부색 변형 등 여러 부분으로 된 이모지는 한 글자로 셉니다. 필요한 크기를 PNG 파일로 다운로드하세요.",
    },
    {
      question: "어떤 파비콘 크기가 필요한가요?",
      answer:
        "보통 브라우저 탭용 16x16과 32x32, Apple touch icon용 180x180, 웹 앱 매니페스트용 192x192와 512x512가 필요합니다. 이 도구는 이 크기를 모두 PNG 파일로 다운로드합니다.",
    },
    {
      question: "HTML link 태그를 바로 복사해도 되나요?",
      answer:
        "네. HTML Link 태그 필드에는 128px 아이콘의 data URL 전체가 들어 있으므로, 태그를 페이지 head에 그대로 붙여 넣으면 됩니다. 공개 사이트라면 브라우저가 캐시할 수 있도록 다운로드한 PNG 파일을 링크하는 편이 보통 더 좋습니다.",
    },
    {
      question: "파비콘 생성기가 .ico 파일을 만드나요?",
      answer:
        "아니요. PNG 파일만 만듭니다. 현재의 모든 브라우저는 link rel=\"icon\" 태그를 통해 PNG 파비콘을 받아들입니다.",
    },
    {
      question: "내 파비콘이 어딘가에 업로드되나요?",
      answer:
        "아니요. 아이콘은 브라우저의 캔버스에 그려지고 PNG 파일은 기기에서 만들어집니다.",
    },
  ],
};
