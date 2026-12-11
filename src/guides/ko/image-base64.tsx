import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "이미지를 Base64로: 이미지를 data URL로 변환",
  features: [
    "PNG, JPG, GIF, SVG, WebP 등 이미지 파일을 Base64 data URL로 변환",
    "이미지 미리보기",
    "원본 크기와 인코딩된 크기를 나란히 표시",
    "클릭 한 번으로 data URL 복사",
    "최대 5MB 파일",
    "파일은 브라우저에서 읽히며 절대 업로드되지 않음",
  ],
  body: (
    <>
      <Section title="이미지를 Base64로 변환하기">
        <P>
          <strong>이미지 선택</strong>에서 기기의 파일을 고르세요. 도구는 파일을 바로 읽어{" "}
          <strong>이미지 미리보기</strong>, 파일의 <strong>원본 크기</strong>, 결과의{" "}
          <strong>인코딩된 크기</strong>, 그리고 복사 버튼이 있는 전체{" "}
          <strong>Base64 Data URL</strong>을 보여 줍니다. <strong>초기화</strong>를 누르면 모두
          지워져 다른 파일을 고를 수 있습니다.
        </P>
        <P>
          파일 선택기는 PNG, JPEG, GIF, SVG, WebP를 포함해 브라우저가 인식하는 모든 이미지 형식을
          5MB까지 받습니다. 이미지가 아닌 파일을 고르면{" "}
          <strong>유효한 이미지 파일을 선택하세요</strong>가, 더 큰 파일을 고르면{" "}
          <strong>이미지 크기는 5MB 미만이어야 합니다</strong>가 표시됩니다.
        </P>
        <P>70바이트짜리 1×1픽셀 PNG는 길이 118자의 다음 data URL이 됩니다.</P>
        <Pre label="Base64 Data URL">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="data URL이란">
        <P>
          data URL은 파일을 가리키는 대신 URL 자체에 파일을 담습니다. 형식은{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext>에 정의되어 있습니다.
        </P>
        <Pre label="data URL 구조">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          미디어 타입은 <C>image/png</C>, <C>image/jpeg</C>, <C>image/svg+xml</C>처럼 브라우저가
          읽은 파일에서 가져옵니다. 데이터는 파일의 바이트를{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>의 표준 Base64로 쓴
          것입니다. 3바이트마다 <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C>, <C>/</C> 중 4개의
          문자가 되고, 끝에는 <C>=</C> 패딩이 붙습니다. 출력은 브라우저의{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>
          에서 나오므로 바이트가 있는 그대로 인코딩되며, 이미지의 크기를 바꾸거나 다시 압축하지
          않습니다.
        </P>
      </Section>

      <Section title="인코딩하면 이미지가 얼마나 커질까">
        <P>
          Base64는 3바이트를 4개의 문자로 바꾸므로 데이터가 약 3분의 1만큼 커집니다.{" "}
          <strong>인코딩된 크기</strong>는 <C>data:image/png;base64,</C> 접두사를 포함한 data URL
          전체의 문자 수를 셉니다. 크기는 1KB를 1024바이트로 계산합니다.
        </P>
        <Table
          caption="원본 크기와 인코딩된 크기"
          head={["파일", "원본 크기", "인코딩된 크기", "안내문의 증가율"]}
          rows={[
            ["1×1 PNG", "70 바이트", "118 바이트", "69%"],
            ["작은 SVG 아이콘", "110 바이트", "174 바이트", "58%"],
            ["30,000바이트 PNG", "29.3 KB", "39.08 KB", "33%"],
          ]}
        />
        <P>
          data URL 아래의 안내문에는 파일의 증가율이 표시됩니다. 예를 들면{" "}
          <strong>
            참고: 데이터 URL이 원본 파일보다 33% 큽니다. Base64는 모든 파일의 크기를 약 33%
            늘리므로, 큰 이미지는 파일을 직접 참조하는 방식을 고려하세요.
          </strong>
          처럼 나옵니다. 아주 작은 파일은 <C>data:image/png;base64,</C> 접두사와 패딩이 결과에서
          차지하는 비중이 커서 수치가 더 높게 나옵니다.
        </P>
      </Section>

      <Section title="이미지를 인라인으로 넣어야 할 때">
        <P>
          인라인으로 넣으면 HTTP 요청이 하나 줄고 파일 하나로 완결됩니다. URL이 들어갈 자리에 이
          URL을 붙여 넣으세요.
        </P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>적합한 경우:</strong> 작은 아이콘과 플레이스홀더, HTML 이메일이나 단일 파일
            보고서 속 이미지, 테스트 픽스처, 그리고 <C>image</C> 필드에{" "}
            <C>data:image/svg+xml;base64,</C> URL을 담는 경우가 많은 온체인 NFT 메타데이터.
          </Item>
          <Item>
            <strong>부적합한 경우:</strong> 큰 사진과 여러 페이지에서 쓰는 이미지. 인라인
            이미지는 따로 캐시할 수 없고, 그 이미지를 담은 페이지나 스타일시트마다 다시
            다운로드되며, 파싱할 HTML이나 CSS를 크게 만듭니다.
          </Item>
          <Item>
            <strong>SVG:</strong> 도구는 SVG도 다른 파일과 똑같이 Base64로 인코딩합니다. SVG는
            텍스트이므로 CSS에서는 대신 URL 인코딩을 할 수도 있으며, 보통 그쪽이 더 작습니다.
          </Item>
        </List>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          파일은 브라우저의 FileReader API로 읽히며 기기 밖으로 나가지 않습니다. 도구는 업로드나
          네트워크 요청을 하지 않고 아무것도 저장하지 않습니다. 따라서 사용 중인 기기를 신뢰할 수
          있다면 스크린샷이나 공개 전 디자인에 써도 괜찮습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            Base64 텍스트를 인코딩하거나 디코딩하려면{" "}
            <ToolLink id="base64-text" locale="ko">
              Base64 텍스트
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            SVG 마크업을 미리 보고 살펴보려면{" "}
            <ToolLink id="svg-viewer" locale="ko">
              SVG 뷰어
            </ToolLink>
            를, 아이콘 크기별 파일을 만들려면{" "}
            <ToolLink id="favicon-generator" locale="ko">
              파비콘 생성기
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            data URL을 NFT 메타데이터의 <C>image</C> 필드에 넣고,{" "}
            <ToolLink id="token-uri-generator" locale="ko">
              토큰 URI 생성기
            </ToolLink>
            로 메타데이터를 토큰 URI로 바꾼 다음, <C>data:</C> 이미지 URL을 받아들이는{" "}
            <ToolLink id="nft-metadata-validator" locale="ko">
              NFT 메타데이터 검증기
            </ToolLink>
            로 확인하세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "이미지를 Base64로 변환하려면 어떻게 하나요?",
      answer:
        "이미지 선택에서 파일을 고르세요. 도구가 브라우저에서 파일을 읽어 바로 복사할 수 있는 Base64 Data URL을 미리보기, 원본 크기, 인코딩된 크기와 함께 보여 줍니다.",
    },
    {
      question: "내 이미지가 서버에 업로드되나요?",
      answer:
        "아니요. 이미지는 브라우저의 FileReader API로 읽히고 기기에서 인코딩됩니다. 도구는 네트워크 요청을 하지 않으며 파일을 저장하지 않습니다.",
    },
    {
      question: "Base64 버전이 이미지보다 큰 이유는 무엇인가요?",
      answer:
        "Base64는 3바이트를 텍스트 문자 4개로 바꾸므로 데이터가 약 3분의 1 커지고, 여기에 data:image/...;base64, 접두사가 더해집니다. 30,000바이트 파일은 40,022자의 data URL이 됩니다.",
    },
    {
      question: "Base64 이미지를 HTML이나 CSS에서 어떻게 쓰나요?",
      answer:
        "URL이 들어가는 곳 어디에나 data URL 전체를 쓰면 됩니다. img 태그의 src로 쓰거나 CSS background-image의 url(\"...\") 안에 넣으세요. 인라인 이미지는 따로 캐시할 수 없으므로 작은 이미지에만 쓰세요.",
    },
  ],
};
