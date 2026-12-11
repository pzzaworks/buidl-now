import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SVG 뷰어: 온라인에서 SVG 코드 미리 보기",
  features: [
    "붙여 넣은 SVG 마크업의 실시간 미리보기",
    "미리보기 너비와 높이 조절",
    "줄 번호가 있는 구문 강조 코드 보기",
    "문자 단위의 코드 길이와 KB 단위의 파일 크기",
    "안전한 미리보기: SVG를 이미지로 표시하므로 스크립트가 실행되지 않음",
    "시작용 샘플 SVG",
  ],
  body: (
    <>
      <Section title="SVG 코드 미리 보기">
        <P>
          SVG 마크업을 <strong>SVG 코드</strong>에 붙여 넣으세요. 텍스트에 <C>{"<svg"}</C> 태그가
          들어가는 즉시 도구가 다음을 보여 줍니다.
        </P>
        <List>
          <Item>
            <strong>SVG 미리보기</strong>: <strong>미리보기 너비 (px)</strong>와{" "}
            <strong>미리보기 높이 (px)</strong>로 정한 상자(기본값 300 x 300)에 맞게 가로세로
            비율을 유지하며 크기를 맞춘 그림.
          </Item>
          <Item>줄 번호와 복사 버튼이 있는, 구문 강조된 코드 사본.</Item>
          <Item>
            문자 단위의 <strong>코드 길이</strong>와 UTF-8 바이트로 측정한 KB 단위의{" "}
            <strong>파일 크기</strong>.
          </Item>
        </List>
        <P>
          <strong>샘플 SVG 불러오기</strong>는 도구를 시험해 볼 수 있는 작은 웃는 얼굴을 채워
          넣습니다. 351자이며 0.34 KB로 표시됩니다. <strong>초기화</strong>를 누르면 코드가
          지워지고 미리보기 크기가 300 x 300으로 돌아갑니다.
        </P>
        <P>
          필드에 공백만 있으면 도구는 SVG 코드를 입력하라고 안내합니다. <C>{"<svg>"}</C> 태그가
          없으면 미리보기 대신{" "}
          <strong>잘못된 SVG: &lt;svg&gt; 태그를 포함해야 합니다</strong>가 표시됩니다. SVG는
          태그 이름이 대소문자를 구분하는 XML이므로 대문자인 <C>{"<SVG>"}</C>나{" "}
          <C>{"<Svg>"}</C>는 그려지지 않습니다. 이런 경우 도구는{" "}
          <strong>잘못된 SVG: 태그 이름은 대소문자를 구분하므로 &lt;svg&gt;를 소문자로 작성하세요</strong>
          라고 알려 줍니다.
        </P>
      </Section>

      <Section title="미리보기가 이미지인 이유">
        <P>
          미리보기는 마크업을 페이지에 삽입하는 방식이 아니라 <C>{"<img>"}</C> 태그가 SVG 파일을
          그리는 방식으로 그려집니다. 브라우저는 이미지로 쓰이는 SVG에 엄격한 규칙을 적용합니다.
        </P>
        <List>
          <Item>
            <C>{"<script>"}</C> 요소와 <C>onload</C> 같은 이벤트 핸들러는 실행되지 않으므로, 붙여
            넣은 파일이 이 사이트 안에서 동작할 수 없습니다.
          </Item>
          <Item>
            외부 리소스는 불러오지 않습니다. URL로 참조한 이미지, 폰트, 스타일시트는 비어 있게
            됩니다. 꼭 보여야 한다면 data URL로 포함하세요.
          </Item>
          <Item>파일 안에 SMIL이나 CSS로 작성한 애니메이션은 그대로 재생됩니다.</Item>
        </List>
        <P>
          그래서 출처를 모르는 SVG 파일도 여기서 안전하게 열 수 있습니다. 또한 미리보기는 웹
          페이지에서 <C>{"<img>"}</C>나 CSS <C>background-image</C>로 보일 때의 모습과 같습니다.
          HTML의 인라인 SVG에는 필요 없는 <C>xmlns</C> 속성이 SVG에 없으면, 도구는 브라우저가
          SVG로 읽을 수 있도록 미리보기용으로{" "}
          <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C>를 추가합니다. 사용자의 코드는
          바뀌지 않습니다.
        </P>
      </Section>

      <Section title="미리보기가 비어 있거나 이상하게 보일 때">
        <List>
          <Item>
            <strong>깨진 XML.</strong> 도구는 <C>{"<svg"}</C> 태그만 확인할 뿐 마크업을 파싱하지
            않습니다. 닫히지 않은 태그, 이스케이프되지 않은 <C>&amp;</C>, 엉뚱한 따옴표 하나만
            있어도 이미지 전체가 그려지지 않습니다.
          </Item>
          <Item>
            <strong>viewBox 없음.</strong> <C>viewBox</C>가 없으면 SVG가 내용을 미리보기 상자에
            맞게 조절할 수 없으므로, 그림이 원래 크기로 나타나거나 잘립니다. 좌표계에 맞는{" "}
            <C>viewBox</C>를 추가하세요. 예를 들어 24픽셀 아이콘이라면{" "}
            <C>viewBox=&quot;0 0 24 24&quot;</C>입니다.
          </Item>
          <Item>
            <strong>viewBox 밖의 그림.</strong> 좌표가 <C>viewBox</C> 밖에 있는 도형은 잘립니다.
          </Item>
          <Item>
            <strong>currentColor 채우기.</strong> <C>fill=&quot;currentColor&quot;</C>를 쓰는
            아이콘은 주변 텍스트에서 색을 가져오는데, 이미지에는 주변 텍스트가 없으므로 검은색으로
            렌더링됩니다.
          </Item>
        </List>
        <Pre label="최소한의 유효한 SVG">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          요소와 속성은 <Ext href="https://www.w3.org/TR/SVG2/">SVG 2 명세</Ext>에 정의되어
          있으며,{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            MDN의 viewBox 레퍼런스
          </Ext>
          가 좌표계를 설명합니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          미리보기는 브라우저에서 data URL로 만들어집니다. SVG는 업로드되지 않고 저장되지 않으며
          공유 링크도 없으므로, 내부 아이콘과 공개 전 아트워크가 기기 밖으로 나가지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            이미지 파일을 data URL로 바꾸려면{" "}
            <ToolLink id="image-base64" locale="ko">
              이미지를 Base64로 변환
            </ToolLink>
            을 사용하세요.
          </Item>
          <Item>
            사이트 아이콘을 만들려면{" "}
            <ToolLink id="favicon-generator" locale="ko">
              파비콘 생성기
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            SVG 마크업을 들여쓰고 올바른 형식인지 확인하려면{" "}
            <ToolLink id="xml-formatter" locale="ko">
              XML 포매터
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            fill과 stroke 색상에는{" "}
            <ToolLink id="color-converter" locale="ko">
              색상 변환기
            </ToolLink>
            를 사용하세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "SVG 코드를 미리 보려면 어떻게 하나요?",
      answer:
        "SVG 마크업을 SVG 코드 필드에 붙여 넣으세요. 텍스트에 <svg> 태그가 들어가는 즉시 미리보기가 나타나며, 강조 표시된 코드 사본과 크기도 함께 표시됩니다.",
    },
    {
      question: "출처를 모르는 SVG를 여기서 열어도 안전한가요?",
      answer:
        "네. 미리보기는 이미지로 렌더링되며, 브라우저는 SVG 이미지에서 스크립트나 이벤트 핸들러를 실행하지 않고 외부 리소스도 불러오지 않습니다. 파일은 어디에도 업로드되지 않습니다.",
    },
    {
      question: "SVG가 표시되지 않는 이유는 무엇인가요?",
      answer:
        "흔한 원인은 닫히지 않은 태그나 이스케이프되지 않은 앰퍼샌드 같은 잘못된 XML, <svg> 태그 누락, 또는 그림이 미리보기 상자에 맞게 조절되지 못하게 하는 viewBox 누락입니다.",
    },
    {
      question: "아이콘이 검은색으로 렌더링되는 이유는 무엇인가요?",
      answer:
        "아마 주변 텍스트에서 색을 가져오는 fill=\"currentColor\"를 쓰고 있을 것입니다. 이미지로 표시되는 SVG에는 주변 텍스트 색상이 없으므로 검은색으로 대체됩니다.",
    },
  ],
};
