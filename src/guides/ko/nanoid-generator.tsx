import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Nano ID 생성기: 짧고 URL에 안전한 고유 ID",
  features: [
    "64자 URL 안전 알파벳으로 만드는 Nano ID",
    "길이 1~128자, 기본값 21자",
    "한 번에 1~100개의 ID 일괄 생성",
    "선택한 길이에 대한 실시간 충돌 추정",
    "crypto.getRandomValues를 이용한 암호학적으로 안전한 무작위성",
    "한 줄에 ID 하나씩, 클릭 한 번으로 전체 복사",
  ],
  body: (
    <>
      <Section title="Nano ID 생성하기">
        <P>
          <strong>길이 (1-128)</strong>와 <strong>ID 개수 (1-100)</strong>를 정하고{" "}
          <strong>Nanoid 생성</strong>을 누르세요(두 개 이상을 요청해도 버튼 문구는{" "}
          <strong>Nanoid 생성</strong>으로 같습니다). ID가 하나면 필드 하나에 표시되고, 여러
          개면 한 줄에 하나씩 표시되며, 복사 버튼은 목록 전체를 복사합니다.
        </P>
        <P>
          두 필드 모두 정수만 받습니다. 길이가 0이거나, 필드가 비어 있거나, 소수이거나, 128보다
          크면 필드 아래에 <strong>길이는 1에서 128 사이의 정수여야 합니다.</strong>가
          표시되고, 개수도 같은 방식으로{" "}
          <strong>ID 개수는 1에서 100 사이의 정수여야 합니다.</strong>가 표시됩니다. 필드가
          잘못된 동안에는 버튼을 눌러도 아무것도 생성되지 않고 이전 출력이 지워집니다.
        </P>
      </Section>

      <Section title="알파벳과 무작위성">
        <P>
          모든 문자는{" "}
          <Ext href="https://github.com/ai/nanoid">nanoid</Ext> 라이브러리가 기본으로 쓰는 것과
          같은 64개 기호의 알파벳, 즉 <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>_</C>, <C>-</C>에서
          나옵니다. 이는 <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext>
          의 base64url 문자 집합이며, 모두{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>의 예약되지
          않은 문자 집합에 속하므로 ID를 퍼센트 인코딩 없이 URL 경로나 쿼리 문자열에 넣을 수
          있습니다.
        </P>
        <P>
          도구는 패키지를 불러오는 대신 작은 자체 구현을 씁니다.{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          로 바이트 배열을 채우고 각 바이트의 하위 6비트만 사용합니다. 256은 64의 정확한
          배수이므로 모든 문자가 같은 확률로 나오며 모듈로 편향이 없습니다. 각 문자는 정확히
          6비트를 담으므로, 21자 ID에는 126비트의 무작위성이 있습니다.
        </P>
      </Section>

      <Section title="ID는 얼마나 길어야 할까?">
        <P>
          핵심은 두 ID가 겹치기 전까지 ID를 몇 개나 만들게 되느냐입니다. 도구는{" "}
          <strong>길이</strong> 필드 아래에 입력한 길이에 대한 답을 알파벳 크기와 길이로 계산해
          보여 줍니다. 기본값인 21자에서는 다음과 같이 표시됩니다.
        </P>
        <Pre label="길이 21의 충돌 추정">{`
약 1.3 × 10¹⁸개의 ID를 만들면 충돌 확률이 1%가 됩니다. 초당 100만 개의 ID를 만들면 4.14만년 정도 걸립니다.
`}</Pre>
        <P>
          이 계산은{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">Nano ID collision calculator</Ext>와
          같은 생일 문제 상한 공식을 씁니다. 충돌이 한 번 이상 일어날 확률이 1%가 되는 ID 개수는
          2 × 2<sup>bits</sup> × ln(1 / 0.99)의 제곱근입니다. 길이를 바꾸면 추정값도 갱신됩니다.
        </P>
        <Table
          caption="Nano ID 길이, 무작위 비트 수, 도구의 충돌 추정"
          head={["길이", "무작위 비트", "충돌 확률 1%에 필요한 ID 개수", "초당 100만 개 생성 시 걸리는 시간"]}
          rows={[
            ["8", "48", "238만", "2초"],
            ["10", "60", "1.52억", "3분"],
            ["12", "72", "97.4억", "3시간"],
            ["16", "96", "39.9조", "1.26년"],
            ["21 (기본값)", "126", "1.3 × 10¹⁸", "4.14만년"],
            ["32", "192", "1.1 × 10²⁸", "356조년"],
          ]}
        />
        <P>
          짧은 ID는 금방 겹칩니다. 8자는 무작위처럼 보이지만 수백만 개만 만들어도 충돌 확률이
          1%에 이르므로, 짧은 ID를 데이터베이스 키로 쓴다면 고유 제약 조건과 충돌 시 재시도가
          필요합니다. 위에 링크한 계산기는 다른 알파벳과 생성 속도도 입력할 수 있습니다.
        </P>
      </Section>

      <Section title="주의할 점">
        <List>
          <Item>
            <strong>ID가 <C>-</C>나 <C>_</C>로 시작할 수 있습니다.</strong> 명령줄 도구에{" "}
            <C>-abc…</C> 같은 ID를 넘기면 옵션으로 읽힐 수 있으므로, 따옴표로 감싸거나{" "}
            <C>--</C> 뒤에 두세요.
          </Item>
          <Item>
            <strong>대소문자를 구분합니다.</strong> <C>aBc</C>와 <C>abc</C>는 서로 다른
            ID입니다. 대소문자를 구분하지 않는 컬럼 콜레이션이나 파일 시스템은 이 둘을 같은 것으로
            취급해, 가능한 값의 수를 소리 없이 줄여 버립니다.
          </Item>
          <Item>
            <strong>단어 선택.</strong> 많은 편집기와 터미널은 더블클릭 선택을 <C>-</C>에서
            멈추므로 ID의 절반만 복사될 수 있습니다. 복사 버튼을 사용하세요.
          </Item>
          <Item>
            <strong>정렬할 수 없습니다.</strong> Nano ID는 무작위이므로 생성 순서에 대한 정보가
            없으며, UUID v4처럼 삽입이 B-tree 인덱스 전체에 흩어집니다.
          </Item>
        </List>
      </Section>

      <Section title="Nano ID와 UUID 비교">
        <P>
          UUID v4는 하이픈을 포함해 36자이고 무작위 비트는 122개입니다. 기본 Nano ID는 21자이고
          무작위 비트는 126개인데, 각 문자가 16진수 숫자의 4비트 대신 6비트를 담기 때문입니다.
          데이터베이스 컬럼, API, 라이브러리가 UUID 형식을 요구한다면 UUID를, 값이 URL, 파일
          이름 등 사람이 읽는 곳에 나타난다면 Nano ID를 고르세요.{" "}
          <ToolLink id="uuid-generator" locale="ko">UUID 생성기</ToolLink>는 v4 UUID를 만들고,{" "}
          <ToolLink id="random-string-generator" locale="ko">무작위 문자열 생성기</ToolLink>는
          16진수나 숫자 전용 같은 다른 알파벳을 지원합니다.
        </P>
        <Pre label="JavaScript (nanoid 패키지)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          ID는 브라우저에서 생성됩니다. 도구는 ID를 어디에도 보내거나 저장하지 않으며, 페이지를
          새로고침하면 사라지므로 필요한 것은 먼저 복사해 두세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Nano ID란 무엇인가요?",
      answer:
        "URL에 안전한 문자(A-Z, a-z, 0-9, 밑줄, 하이픈)로 이루어진 짧은 무작위 ID입니다. 기본 길이는 21자이며 126비트의 무작위성을 담습니다.",
    },
    {
      question: "Nano ID는 UUID보다 짧나요?",
      answer:
        "네. 기본 Nano ID는 21자로, 하이픈을 포함한 UUID의 36자보다 짧으며 무작위성은 조금 더 많습니다. UUID v4의 122비트에 비해 126비트입니다.",
    },
    {
      question: "Nano ID가 충돌할 가능성은 얼마나 되나요?",
      answer:
        "기본값인 21자에서는 충돌이 한 번 일어날 확률이 1%가 되려면 약 1.3 × 10¹⁸개의 ID가 필요하며, 초당 100만 개씩 만들어도 4.14만 년이 걸립니다. 더 짧은 ID는 훨씬 빨리 충돌합니다. 8자에서는 약 238만 개만 만들어도 같은 1% 확률에 이릅니다. 도구는 길이 필드 아래에 입력한 길이에 대한 이 추정값을 보여 줍니다.",
    },
    {
      question: "Nano ID를 URL에 써도 되나요?",
      answer:
        "네. 모든 문자가 RFC 3986의 예약되지 않은 문자 집합에 속하므로, 경로나 쿼리 문자열에서 퍼센트 인코딩이 필요 없습니다.",
    },
    {
      question: "Nano ID를 한 번에 여러 개 생성할 수 있나요?",
      answer:
        "네. ID 개수를 1부터 100 사이의 값으로 정하고 Nanoid 생성을 누르세요. ID가 한 줄에 하나씩 나타나며, 복사 버튼 하나로 모두 복사할 수 있습니다.",
    },
  ],
};
