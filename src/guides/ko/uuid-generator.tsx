import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "UUID 생성기: 랜덤 v4 UUID 온라인 생성",
  features: [
    "랜덤 버전 4 UUID 생성",
    "한 번에 1~100개 대량 생성",
    "crypto.randomUUID()를 통한 암호학적으로 안전한 난수",
    "한 줄에 UUID 하나, 클릭 한 번으로 전체 복사",
  ],
  body: (
    <>
      <Section title="UUID 생성하기">
        <P>
          필요한 UUID 개수를 1부터 100까지 입력하고 <strong>UUID 생성</strong>을 누르세요. UUID가
          하나면 단일 필드에 표시되고, 여러 개면 한 줄에 하나씩 표시되어 코드, 픽스처, 시드 파일,
          데이터베이스 행에 바로 붙여 넣을 수 있습니다. 복사 버튼은 목록 전체를 복사합니다. 100보다
          큰 숫자는 100으로 제한되고, 0이나 빈 필드는 UUID 하나를 만듭니다.
        </P>
        <P>
          모든 값은 브라우저의{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>
          로 만든 랜덤 버전 4 UUID이며, 이 함수는 암호학적으로 안전한 난수 생성기에서 값을
          가져옵니다. UUID는 브라우저 안에서 만들어지며, 도구는 이를 전송하거나 저장하지 않습니다.
        </P>
      </Section>

      <Section title="v4 UUID의 생김새">
        <P>
          UUID는 128비트를 32개의 16진수 숫자로 8-4-4-4-12의 다섯 그룹에 나눠 쓴 것으로, 하이픈을
          포함하면 36자입니다. 버전 4 UUID에서 고정된 자리는 두 곳뿐입니다.
        </P>
        <Pre label="구조">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="v4 UUID의 구성 요소"
          head={["부분", "예시에서", "의미"]}
          rows={[
            ["세 번째 그룹의 첫 숫자", <C key="v">4</C>, "버전 4: 랜덤"],
            [
              "네 번째 그룹의 첫 숫자",
              <C key="y">a</C>,
              "변형(variant) 비트 10이므로 이 숫자는 항상 8, 9, a, b 중 하나",
            ],
            ["나머지 30개 숫자와 y의 하위 2비트", "랜덤 16진수", "랜덤 비트 122개"],
          ]}
        />
        <P>
          128비트에서 버전 비트 4개와 변형 비트 2개를 빼면 랜덤 비트 122개가 남습니다. 두 필드는
          모두 2024년에 RFC 4122를 대체한{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext>에 정의되어 있습니다.
        </P>
      </Section>

      <Section title="두 UUID가 충돌할 일이 있을까요?">
        <P>
          이론적으로는 그렇지만 실제로는 아닙니다. 가능한 값이 2<sup>122</sup>개(약 5.32 ×
          10<sup>36</sup>)이므로, 생일 한계(birthday bound)에 따르면 중복이 생길 가능성이 커지려면
          대략 그 제곱근만큼의 UUID가 필요합니다.
        </P>
        <Pre label="생일 한계">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          충돌이 한 번 일어날 확률이 50%가 되려면 v4 UUID가 약 271경 개 필요하며, 이는 매초 10억 개씩 약 86년 동안 생성해야 하는 양입니다. 103조 개를 만들어도
          충돌이 하나라도 생길 확률은 약 10억분의 1에 불과합니다.
        </P>
        <P>
          이 수치는 좋은 난수 소스를 전제로 합니다. <C>Math.random()</C> 같은 약한 생성기는 훨씬
          빨리 중복될 수 있으며, 그래서 이 도구는 <C>crypto.randomUUID()</C>를 사용합니다.
        </P>
      </Section>

      <Section title="데이터베이스 키로 쓸 UUID v4, v7, v1 비교">
        <Table
          caption="UUID 버전 비교"
          head={["버전", "구성", "시간순 정렬", "주의할 점"]}
          rows={[
            ["v4", "랜덤 비트 122개", "아니요", "랜덤 삽입이 B-tree 인덱스 전체에 흩어짐"],
            [
              "v7",
              "밀리초 단위 48비트 Unix 시간, 그다음 랜덤 비트",
              "예",
              "ID가 생성된 시각이 드러남",
            ],
            [
              "v1",
              "60비트 타임스탬프, 클록 시퀀스, 노드 ID",
              "텍스트로는 아니요",
              "노드 ID가 MAC 주소인 경우가 많음",
            ],
          ]}
        />
        <P>
          v4는 아무것도 드러내지 않아야 하는 ID에 안전한 기본 선택입니다. 하지만 B-tree
          인덱스(PostgreSQL, MySQL InnoDB)의 기본 키로 쓰면 새 랜덤 값이 매번 임의의 페이지에
          들어가므로, 큰 테이블에서는 페이지 분할과 캐시 미스가 발생합니다. 버전 7은 타임스탬프로
          시작하므로 새 ID가 인덱스 끝에 서로 붙어서 들어가면서도 여러 머신에 걸쳐 고유성을
          유지합니다. RFC 9562는 새 시스템에 v1과 v6보다 v7을 권장합니다. PostgreSQL 18에는{" "}
          <C>uuidv7()</C> 함수가 있고 Python 3.14에는 <C>uuid.uuid7()</C>이 추가되었습니다. 이
          도구는 v4만 생성합니다.
        </P>
      </Section>

      <Section title="UUID, GUID, Nano ID 비교">
        <P>
          GUID(globally unique identifier)는 같은 128비트 값을 Microsoft가 부르는 이름이며, RFC
          9562도 UUID가 GUID로도 알려져 있다고 언급합니다. Microsoft 도구는 GUID를 대문자로
          출력하거나 중괄호로 감싸는 경우가 많고, Windows의 <C>GUID</C> 구조체는 앞의 세 그룹을
          리틀 엔디언 바이트 순서로 저장하지만, 텍스트 형식은 같은 값을 나타냅니다.
        </P>
        <P>
          URL이나 짧은 코드에 36자가 너무 길다면{" "}
          <ToolLink id="nanoid-generator" locale="ko">더 짧은 URL 안전 ID</ToolLink>를 사용하세요.
          기본 Nano ID는 64개 기호로 된 알파벳에서 뽑은 21자로, 랜덤 비트 126개에 해당합니다.
          콘텐츠에 이름을 붙이는 대신 지문을 만들려면{" "}
          <ToolLink id="hash-generator" locale="ko">해시 생성기</ToolLink>를 사용하세요.
        </P>
      </Section>

      <Section title="코드에서 UUID 생성하기">
        <Pre label="JavaScript / TypeScript (브라우저, Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          브라우저에서 <C>crypto.randomUUID()</C>는 보안 컨텍스트(HTTPS 또는 localhost)가
          필요합니다. 이전 Node.js 버전에서는 <C>node:crypto</C>에서 내보냅니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "UUID를 온라인으로 어떻게 생성하나요?",
      answer:
        "개수를 1로 두고 UUID 생성을 누른 뒤 값을 복사하세요. UUID는 브라우저 안에서 만들어진 랜덤 버전 4 값입니다.",
    },
    {
      question: "UUID v4 값은 고유한가요?",
      answer:
        "보장되지는 않지만 충돌할 가능성은 극히 낮습니다. v4 UUID에는 랜덤 비트가 122개 있으므로, 난수 소스가 암호학적으로 안전하다면 중복이 하나 생길 확률이 50%가 되기까지 약 271경 개가 필요합니다.",
    },
    {
      question: "UUID v4와 v7의 차이는 무엇인가요?",
      answer:
        "v4는 버전 비트와 변형 비트를 제외하면 완전히 랜덤입니다. v7은 밀리초 단위 48비트 Unix 타임스탬프로 시작하므로 생성 시각순으로 정렬되고 데이터베이스 키로서 인덱싱이 더 잘 되지만, 생성된 시각이 드러납니다.",
    },
    {
      question: "UUID와 GUID는 같은 것인가요?",
      answer:
        "네. GUID는 같은 128비트 식별자를 Microsoft가 부르는 이름입니다. Microsoft 도구는 대문자나 중괄호로 보여 줄 수 있지만 값은 같습니다.",
    },
    {
      question: "UUID를 대량으로 생성할 수 있나요?",
      answer:
        "네. 개수를 1부터 100 사이의 숫자로 설정하고 UUID 생성을 누르세요. 한 줄에 하나씩 표시되며, 복사 버튼으로 목록 전체를 복사할 수 있습니다.",
    },
    {
      question: "v4 UUID를 비밀 토큰으로 써도 안전한가요?",
      answer:
        "유일한 보호 수단으로는 안 됩니다. crypto.randomUUID()로 만든 값은 추측하기 어렵지만, RFC 9562는 UUID가 추측하기 어렵다고 가정하거나 보안 권한(capability)으로 사용하지 말라고 경고합니다. 세션 토큰이나 API 키에는 전용 랜덤 토큰 생성기를 쓰고 토큰을 비밀로 취급하세요.",
    },
  ],
};
