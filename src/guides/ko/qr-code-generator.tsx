import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "QR 코드 생성기: 텍스트와 URL을 PNG로",
  features: [
    "어떤 텍스트, URL, 구조화된 페이로드로든 QR 코드 생성",
    "128에서 1024픽셀까지의 이미지 크기, 기본값 256",
    "선택한 크기와 정확히 같은 PNG 파일로 다운로드",
    "표준 4모듈 여백 영역(ISO/IEC 18004)",
    "가장 작은 QR 버전을 자동 선택, 오류 정정 레벨 M",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="QR 코드 만들기">
        <P>
          <strong>텍스트 또는 URL</strong>에 입력하거나 붙여넣고,{" "}
          <strong>QR 코드 크기 (128-1024)</strong>를 픽셀 단위로 정한 뒤{" "}
          <strong>QR 코드 생성</strong>을 누릅니다. 코드는 아래에 흰 바탕의 검은 이미지로
          나타나며, <strong>QR 코드 다운로드</strong>를 누르면 <C>qrcode.png</C>로 저장됩니다.
        </P>
        <P>
          크기는 256에서 시작하며 128에서 1024 사이의 정수를 받습니다. 0이나 빈 입력란을 포함해
          그 밖의 값은 입력란 아래에{" "}
          <strong>크기는 128에서 1024 사이의 정수 픽셀이어야 합니다.</strong>를 표시하고 아무것도
          생성하지 않습니다. 입력이 비어 있거나 공백뿐이면{" "}
          <strong>텍스트 또는 URL을 입력하세요</strong>가 표시됩니다. 어떤 QR 코드에도 담기에 너무
          큰 입력은 <strong>QR 코드 생성에 실패했습니다</strong>를 표시합니다. 이 검사를 빼면
          텍스트는 입력한 그대로 인코딩되므로, 끝의 공백이나 줄바꿈도 데이터의 일부가 됩니다.
        </P>
      </Section>

      <Section title="코드에 들어가는 내용">
        <P>
          이 도구는 QR 코드 표준인 ISO/IEC 18004를 따르는{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext> 라이브러리를
          사용합니다. 40가지 QR 버전 중 데이터가 들어가는 가장 작은 버전을 고르며, 크기는 21 × 21
          모듈(버전 1)부터 177 × 177(버전 40)까지입니다. 또한 코드를 작게 유지하기 위해 텍스트를
          숫자, 영숫자, 바이트 세그먼트로 나눕니다. 오류 정정은 레벨 M으로 고정되어 있으며, 손상되거나
          가려진 모듈을 약 15%까지 복원할 수 있습니다.
        </P>
        <Table
          caption="입력 예시와 필요한 QR 버전"
          head={["입력", "버전", "모듈"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          문자가 적을수록 모듈이 더 적고 커지므로 멀리서도, 작게 인쇄해도 더 쉽게 스캔됩니다. 가능하면
          긴 URL은 줄이세요.
        </P>
      </Section>

      <Section title="QR 코드 하나에 얼마나 들어가나">
        <Table
          caption="오류 정정 레벨 M에서의 최대 데이터 (버전 40)"
          head={["내용", "최대"]}
          rows={[
            ["숫자만", "숫자 5,596개"],
            ["대문자 A-Z, 숫자, 공백, $%*+-./:", "문자 3,391개"],
            ["그 밖의 모든 텍스트 (UTF-8 바이트)", "2,331바이트"],
          ]}
        />
        <P>
          소문자를 포함해 영숫자 집합 밖의 문자는 바이트 모드를 쓰며, ASCII가 아닌 문자는 UTF-8에서
          한 글자에 1바이트보다 많이 차지합니다. <C>é</C>는 2바이트이므로 1,165개만 들어갑니다. 이
          한계에 가까운 코드는 촘촘해서 휴대폰으로 스캔하기 어렵습니다. 사람들이 스캔할 코드라면
          페이로드를 수백 자 이내로 유지하세요.
        </P>
      </Section>

      <Section title="Wi-Fi, 연락처 등을 위한 페이로드 형식">
        <P>
          QR 코드는 텍스트만 저장합니다. 휴대폰은 그 텍스트가 알려진 형식을 따를 때 그에 맞게
          동작하며, 도구는 입력한 것을 그대로 인코딩하므로 형식은 직접 작성해야 합니다.{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing 바코드 콘텐츠
          </Ext>{" "}
          페이지에 대부분의 스캐너 앱이 이해하는 형식이 정리되어 있습니다.
        </P>
        <Pre label="자주 쓰는 페이로드">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          <C>WIFI:</C> 페이로드에서 값 안의 <C>\</C>, <C>;</C>, <C>,</C>, <C>:</C>,{" "}
          <C>&quot;</C> 문자는 백슬래시로 이스케이프해야 합니다. 그렇지 않으면 이 문자가 들어간
          네트워크 이름이나 비밀번호가 중간에 잘립니다. URL의 쿼리 파라미터는{" "}
          <ToolLink id="url-encoder" locale="ko">URL 인코더</ToolLink>로 퍼센트 인코딩하고, 국제화
          도메인은 <ToolLink id="punycode" locale="ko">Punycode 변환기</ToolLink>로 ASCII 형식으로
          쓸 수 있습니다.
        </P>
      </Section>

      <Section title="크기, 여백, 인쇄">
        <List>
          <Item>
            <strong>픽셀 크기.</strong> 다운로드한 PNG는 설정한 크기와 정확히 같습니다. 모든 모듈이
            같은 정수 개수의 픽셀을 받으므로 흐려지거나 이웃보다 넓은 모듈이 없으며, 남는 픽셀은 흰
            테두리를 넓힙니다. 예를 들어 256픽셀의 <C>https://example.com</C>은 모듈이 7픽셀이고,
            테두리는 위와 왼쪽이 40픽셀, 아래와 오른쪽이 41픽셀입니다. 1024픽셀에서 숫자 5,596개는
            5픽셀 모듈을 받습니다.
          </Item>
          <Item>
            <strong>크기에 비해 너무 촘촘한 데이터.</strong> 코드에는 모듈당 최소 1픽셀과 테두리가
            필요합니다. 들어가지 않으면 도구는 더 큰 파일을 만드는 대신{" "}
            <strong>
              이 텍스트는 모든 모듈이 온전한 픽셀을 갖도록 크기가 최소 185픽셀이어야 합니다. 크기를
              늘리거나 텍스트를 줄이세요.
            </strong>{" "}
            (128픽셀에서 숫자 5,596개) 같은 메시지를 표시합니다.
          </Item>
          <Item>
            <strong>여백 영역(quiet zone).</strong> 도구는 ISO/IEC 18004가 요구하는 대로 모든 면에
            최소 4모듈의 흰 테두리를 추가합니다. 어둡거나 복잡한 배경에 코드를 놓을 때도 이 테두리는
            흰색으로 유지하세요.
          </Item>
          <Item>
            <strong>대비.</strong> 코드는 밝은 바탕에 어두운 색으로 유지하세요. 반전되었거나 대비가
            낮은 색상은 일부 스캐너에서 인식되지 않습니다.
          </Item>
          <Item>
            <strong>고정된 내용.</strong> 데이터는 이미지 자체에 들어 있습니다. 리다이렉트, 스캔
            카운터, 만료가 없고 인쇄한 코드는 나중에 바꿀 수 없으므로, 인쇄하기 전에 휴대폰으로
            테스트하세요.
          </Item>
        </List>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          QR 코드는 브라우저에서 그려지고 PNG도 브라우저에서 data URL로 만들어집니다. 텍스트는
          서버로 전송되거나 저장되지 않으므로, Wi-Fi 비밀번호를 제3자 서비스를 거치지 않고 인코딩할
          수 있습니다. 이미지를 HTML이나 CSS에 넣으려면{" "}
          <ToolLink id="image-base64" locale="ko">이미지 Base64 변환기</ToolLink>로 다운로드한
          PNG를 data URI로 바꾸세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "URL용 QR 코드는 어떻게 만드나요?",
      answer:
        "https://를 포함한 전체 URL을 텍스트 또는 URL에 붙여넣고, 크기를 고른 뒤 QR 코드 생성을 누르세요. 그다음 QR 코드 다운로드를 눌러 PNG로 저장하세요.",
    },
    {
      question: "Wi-Fi용 QR 코드는 어떻게 만드나요?",
      answer:
        "WIFI:T:WPA;S:YourNetwork;P:YourPassword;; 같은 페이로드를 입력하고 코드를 생성하세요. 이름이나 비밀번호에 있는 백슬래시, 세미콜론, 쉼표, 콜론, 큰따옴표는 백슬래시로 이스케이프하세요.",
    },
    {
      question: "QR 코드에 만료 기한이 있나요?",
      answer:
        "아니요. 내용이 리다이렉트나 추적 서비스 없이 이미지 자체에 저장되므로, 내용이 유효한 한 코드는 계속 동작합니다. 또한 인쇄한 뒤에는 수정할 수 없습니다.",
    },
    {
      question: "QR 코드에는 텍스트를 얼마나 담을 수 있나요?",
      answer:
        "이 도구가 쓰는 오류 정정 레벨(M)에서는 숫자 최대 5,596개, 대문자 영숫자 3,391개, 그 밖의 텍스트 2,331바이트까지 담을 수 있습니다. 그보다 긴 입력에는 'QR 코드 생성에 실패했습니다'가 표시됩니다.",
    },
    {
      question: "내 데이터가 어딘가로 전송되나요?",
      answer:
        "아니요. QR 코드는 브라우저에서 생성되며, 텍스트는 업로드되거나 저장되지 않습니다.",
    },
  ],
};
