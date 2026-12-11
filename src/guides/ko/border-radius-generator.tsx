import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "둥근 모서리를 위한 CSS border-radius 생성기",
  features: [
    "모서리마다 따로 쓰는 슬라이더, 또는 네 모서리를 한 번에 연결",
    "px, %, rem 단위 지원, 단위를 바꾸면 값도 변환",
    "각진 모서리부터 blob, leaf 모양까지 프리셋 12개",
    "값 1~4개로 된 가장 짧은 border-radius 단축 속성",
    "개별 모서리 속성과 Tailwind 클래스",
    "색상과 크기를 조절할 수 있는 실시간 미리보기",
  ],
  body: (
    <>
      <Section title="요소의 모서리 둥글게 만들기">
        <P>
          <strong>단위</strong>(px, %, rem)를 고르고 <strong>왼쪽 위</strong>,{" "}
          <strong>오른쪽 위</strong>, <strong>왼쪽 아래</strong>, <strong>오른쪽 아래</strong>{" "}
          슬라이더를 움직이세요. <strong>모든 모서리 연결</strong>이 체크되어 있으면 어느
          슬라이더를 움직이든 네 모서리가 모두 그 값으로 바뀝니다. 모서리마다 따로 모양을 잡으려면
          체크를 해제하세요. 슬라이더는 px와 %일 때 정수로 100까지, rem일 때 0.125rem 단위로 10까지
          움직이므로 <C>0.375rem</C>이나 <C>0.5rem</C> 같은 값도 슬라이더로 맞출 수 있습니다.
        </P>
        <P>
          <strong>미리보기</strong>에는 <strong>미리보기 색상</strong>으로 칠한 정사각형이
          표시되며, 폭은 <strong>미리보기 크기</strong>에 따라 50~250px입니다. 결과는 세 가지
          형태로 나옵니다. 모든 모서리가 시작값인 12px일 때는 다음과 같습니다.
        </P>
        <Pre label="CSS 코드 / 개별 모서리 속성 / Tailwind 클래스">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="단축 속성을 쓰는 방식">
        <P>
          <C>border-radius</C>는{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          에 정의된 대로 값을 1~4개 받습니다. 빠진 값은 반대편 모서리에서 복사되며, 이 도구는 항상
          같은 모양을 만드는 가장 짧은 형태로 씁니다.
        </P>
        <Table
          caption="border-radius 단축 속성 형태"
          head={["값 개수", "모서리", "도구 출력 예시"]}
          rows={[
            ["1", "네 모서리 모두", <C key="e">12px</C>],
            ["2", "왼쪽 위와 오른쪽 아래, 그다음 오른쪽 위와 왼쪽 아래", <C key="e">30px 70px</C>],
            ["3", "왼쪽 위, 그다음 오른쪽 위와 왼쪽 아래, 그다음 오른쪽 아래", <C key="e">20px 12px 4px</C>],
            ["4", "왼쪽 위, 오른쪽 위, 오른쪽 아래, 왼쪽 아래 (시계 방향)", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          순서에 주의하세요. 값이 4개인 형태는 왼쪽 위에서 시작해 시계 방향으로 진행하지만, 화면의
          슬라이더는 격자로 배치되어 있어 왼쪽 아래가 오른쪽 아래보다 먼저 나옵니다. CSS와 비교할
          때는 슬라이더 위치가 아니라 모서리 이름을 보세요.
        </P>
        <P>
          모서리 값이 서로 다르면 Tailwind 필드에 모서리마다 클래스가 하나씩 나열됩니다. 예를 들면{" "}
          <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>처럼
          나옵니다.
        </P>
      </Section>

      <Section title="프리셋">
        <Table
          caption="프리셋과 그 결과 CSS"
          head={["프리셋", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          각 프리셋은 이전에 어떤 단위가 선택되어 있었든 값과 함께 자신의 단위도 설정합니다.
          그래서 ticket은 항상 <C>8px 8px 0px 0px</C>를 만듭니다. blob과 leaf 모양은 요소 크기와
          상관없이 비율을 유지하도록 %를 쓰고, 나머지는 px를 씁니다. full과 pill은 같은 CSS를
          만듭니다. full은 Tailwind의 <C>rounded-full</C> 이름에 맞춘 것이고, pill은 넓은 요소에서
          만들어지는 모양을 가리키는 이름입니다.
        </P>
        <P>
          네 모서리가 같은 프리셋은 <strong>모든 모서리 연결</strong>을 사용자가 설정한 그대로
          둡니다. blob-1, blob-2, ticket, leaf는 모서리 값이 서로 달라서 체크를 해제합니다. 그러면
          다음에 슬라이더를 움직일 때 모양 전체가 한 값으로 평평해지지 않고 그 모서리만 바뀝니다.
          ticket을 적용한 뒤 왼쪽 위를 16으로 옮기면 <C>16px 8px 0px 0px</C>가 됩니다.
        </P>
      </Section>

      <Section title="알약 모양, 원, 퍼센트">
        <P>
          퍼센트 반지름은 요소 자신의 크기를 기준으로 계산됩니다. 가로는 폭, 세로는 높이가
          기준입니다. 정사각형 미리보기에서는 <C>50%</C>가 원을 만들지만, 넓은 버튼에서는 알약이
          아니라 타원이 됩니다. 옆면이 곧고 양 끝이 둥근 진짜 알약 모양을 위해 pill 프리셋은 아주
          큰 길이인 <C>9999px</C>를 씁니다. 이웃한 모서리의 곡선이 겹치게 되면 브라우저는 명세의{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">corner overlap</Ext>{" "}
          규칙에 따라 모든 반지름을 들어맞을 때까지 비례해서 줄이므로, 양 끝이 반원이 됩니다.
        </P>
      </Section>

      <Section title="단위 바꾸기">
        <P>
          단위를 바꾸면 모서리 크기가 유지되도록 반지름이 변환됩니다. px와 rem은 기본 루트 폰트
          크기 16px를 기준으로 변환되므로, 시작값 <C>12px</C>는 <C>0.75rem</C>이 되고 다시 되돌릴
          수도 있습니다. 퍼센트는 요소 크기에 따라 달라지는데 도구는 그 크기를 알 수 없으므로, %는
          미리보기 정사각형을 기준으로 변환됩니다. <C>12px</C>는 기본 150px 미리보기의{" "}
          <C>8%</C>이고, <strong>미리보기 크기</strong>가 200px이면 <C>6%</C>입니다. 정확히 맞추고
          싶다면 %로 바꾸거나 %에서 바꾸기 전에 미리보기 크기를 실제 요소 크기로 설정하세요.
        </P>
        <P>
          퍼센트는 슬라이더 최댓값인 100%에서 잘리므로 pill 프리셋의 <C>9999px</C>는{" "}
          <C>100%</C>가 되고, 이 값은 알약이 아니라 원이나 타원을 그립니다. 알약 모양은 px나
          rem으로 유지하세요.
        </P>
      </Section>

      <Section title="자주 하는 실수">
        <List>
          <Item>
            <strong>rem과 사용자 지정 루트 크기.</strong> px와 rem 변환은 루트 폰트 크기를 16px로
            가정합니다. 사이트에서 <C>html</C>에 다른 <C>font-size</C>를 지정했다면 rem 반지름은
            원래의 px 값보다 크거나 작아집니다.
          </Item>
          <Item>
            <strong>타원형 모서리.</strong> <C>50% / 30%</C> 같은 슬래시 문법은 가로와 세로
            반지름을 다르게 지정합니다. 유효한 CSS이지만 이 도구는 생성하지 않습니다.
          </Item>
          <Item>
            <strong>삐져나오는 콘텐츠.</strong> 둥근 모서리는 이미지 같은 자식 요소를 잘라내지
            않습니다. 둥근 요소에 <C>overflow: hidden</C>을 추가하거나 자식 요소도 둥글게
            만드세요.
          </Item>
        </List>
      </Section>

      <Section title="관련 도구">
        <P>
          <C>box-shadow</C>는 둥근 모서리를 따라가므로, 다음으로{" "}
          <ToolLink id="box-shadow-generator" locale="ko">
            Box Shadow 생성기
          </ToolLink>
          로 입체감을 더해 보세요.{" "}
          <ToolLink id="gradient-generator" locale="ko">
            그라디언트 생성기
          </ToolLink>
          로 도형을 채우거나, 자체 모서리 반지름 슬라이더가 있는{" "}
          <ToolLink id="favicon-generator" locale="ko">
            파비콘 생성기
          </ToolLink>
          로 둥근 사이트 아이콘을 만들 수도 있습니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          CSS는 브라우저에서 만들어지고 미리 보여집니다. 이 도구는 네트워크 요청을 보내지 않고
          아무것도 저장하지 않으며, 페이지를 새로 고치면 12px로 초기화됩니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "일부 모서리만 둥글게 하려면 어떻게 하나요?",
      answer:
        "모든 모서리 연결의 체크를 해제하고 둥글게 만들 모서리의 슬라이더를 움직이세요. 그러면 CSS 코드 필드에 가장 짧은 border-radius 단축 속성이 표시됩니다. 예를 들어 위쪽 모서리만 둥글게 하면 8px 8px 0px 0px가 됩니다.",
    },
    {
      question: "border-radius의 네 값은 어떤 순서인가요?",
      answer:
        "왼쪽 위에서 시작해 시계 방향으로 왼쪽 위, 오른쪽 위, 오른쪽 아래, 왼쪽 아래 순입니다. 값이 두 개면 첫 번째는 왼쪽 위와 오른쪽 아래, 두 번째는 오른쪽 위와 왼쪽 아래입니다.",
    },
    {
      question: "border-radius로 알약 모양 버튼을 만들려면 어떻게 하나요?",
      answer:
        "pill 프리셋이 쓰는 9999px처럼 아주 큰 길이를 사용하세요. 브라우저는 겹치는 반지름을 줄이므로 양 끝이 반원이 됩니다. 50%는 넓은 요소에서 알약이 아니라 타원을 만듭니다.",
    },
    {
      question: "border-radius를 Tailwind 클래스로 복사할 수 있나요?",
      answer:
        "네. Tailwind 클래스 필드에는 모든 모서리가 같으면 rounded-[12px] 같은 임의 값 클래스가, 모서리가 서로 다르면 모서리마다 rounded-tl, rounded-tr, rounded-br, rounded-bl 클래스가 하나씩 표시됩니다.",
    },
  ],
};
