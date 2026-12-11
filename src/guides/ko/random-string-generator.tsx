import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "무작위 문자열 생성기: 토큰, 16진수, API 키",
  features: [
    "영숫자, Hex, 숫자, 사용자 지정 문자 집합",
    "소문자, 대문자, 숫자, 기호로 구성하는 사용자 지정 집합",
    "1자부터 512자까지의 길이, 기본값 32자",
    "한 번에 1개부터 100개까지 대량 생성",
    "crypto.getRandomValues로 모듈로 편향 없이 균등하게 뽑은 무작위 문자",
  ],
  body: (
    <>
      <Section title="무작위 문자열 생성하기">
        <P>
          <strong>문자 유형</strong>을 고르고 <strong>길이 (1-512)</strong>와{" "}
          <strong>문자열 개수 (1-100)</strong>를 설정한 뒤 <strong>문자열 생성</strong>을
          누르세요(두 개 이상을 요청할 때도 버튼 이름은 <strong>문자열 생성</strong>입니다).
          문자열이 하나면 복사 버튼이 있는 필드 하나에 나타나고, 여러 개면 한 줄에 하나씩
          나타나며 복사 버튼은 전부를 복사합니다.
        </P>
        <P>
          길이는 32에서 시작합니다. 두 필드 모두 정수만 받습니다. 길이가 0이거나, 필드가 비어
          있거나, 512보다 크면 필드 아래에{" "}
          <strong>길이는 1에서 512 사이의 정수여야 합니다.</strong>가 표시되고, 개수도 같은
          방식으로 <strong>문자열 개수는 1에서 100 사이의 정수여야 합니다.</strong>를
          표시합니다. 필드가 유효하지 않은 동안에는 버튼을 눌러도 아무것도 생성되지 않으며 이전
          출력도 지워집니다.
        </P>
      </Section>

      <Section title="문자 집합">
        <Table
          caption="문자 유형, 포함된 문자, 문자당 엔트로피"
          head={["문자 유형", "문자", "풀 크기", "문자당 비트"]}
          rows={[
            ["영숫자 (기본값)", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["숫자", <C key="c">0-9</C>, "10", "3.32"],
            ["사용자 지정, 네 가지 모두 선택", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>사용자 지정</strong>을 고르면 <strong>포함할 문자</strong> 아래에 체크박스 네
          개가 나타납니다. 소문자, 대문자, 숫자는 선택된 상태로 시작하고 기호는 선택되지 않은
          상태로 시작합니다. 기호 집합은 26개 문자 <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>입니다.
          Hex 출력은 소문자이며 <C>0x</C> 접두사가 없습니다.
        </P>
        <P>
          모든 문자는{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          로 뽑히며, 일부 문자가 다른 문자보다 더 자주 나오게 만드는 값은 버리고 다시 뽑으므로
          집합의 모든 문자가 정확히 같은 확률을 가집니다.{" "}
          <ToolLink id="password-generator" locale="ko">비밀번호 생성기</ToolLink>가 사용하는 것과
          같은 생성기입니다.
        </P>
      </Section>

      <Section title="토큰은 얼마나 길어야 할까요?">
        <P>
          엔트로피는 길이 × 문자당 비트입니다. 추측되어서는 안 되는 토큰에는 흔히 128비트를
          목표로 하며,{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>
          는 세션 ID에 최소 64비트를 요구합니다.
        </P>
        <Table
          caption="자주 쓰는 길이와 엔트로피"
          head={["설정", "엔트로피", "일반적인 용도"]}
          rows={[
            ["숫자, 6자", "약 19.9비트", "일회용 코드 (요청 횟수 제한이 있을 때만)"],
            ["Hex, 32자", "128비트 (16바이트)", "요청 ID, CSRF 토큰"],
            ["영숫자, 22자", "약 131비트", "128비트를 넘는 가장 짧은 영숫자 문자열"],
            ["영숫자, 32자 (기본값)", "약 190.5비트", "API 키, 세션 토큰"],
            ["Hex, 64자", "256비트 (32바이트)", "서명 비밀 값, 설정 파일의 암호화 키"],
          ]}
        />
        <P>
          16진수 두 글자가 1바이트이므로, 라이브러리가 16진수로 된 32바이트 비밀 값을 요구하면
          Hex 문자 64개를 생성하세요.
        </P>
      </Section>

      <Section title="예외 상황">
        <List>
          <Item>
            <strong>앞자리 0.</strong> 숫자와 Hex 문자열은 <C>0</C>으로 시작할 수 있습니다.
            텍스트로 저장하세요. <C>000123</C>을 정수 열이나 스프레드시트에 저장하면{" "}
            <C>123</C>이 됩니다.
          </Item>
          <Item>
            <strong>설정 파일 속 기호.</strong> <C>$</C>, <C>#</C>, <C>&amp;</C>는 셸, <C>.env</C>{" "}
            파일, URL에서 변수, 주석, 구분자로 해석될 수 있습니다. 영숫자나 Hex를 쓰면 이를 피할
            수 있습니다.
          </Item>
          <Item>
            <strong>빈 사용자 지정 집합.</strong> 모든 체크박스를 해제하면 뽑을 문자가 없으므로
            도구는 <strong>문자열을 생성하려면 문자 집합을 하나 이상 선택하세요.</strong>를
            표시하고, 체크박스를 선택할 때까지 아무것도 생성하지 않습니다.
          </Item>
          <Item>
            <strong>구조적으로 고유하지 않음.</strong> 무작위 문자열은 실질적으로만 고유하며,
            짧은 문자열은 예상보다 빨리 중복됩니다. ID에는 고유 제약 조건을 추가하거나{" "}
            <ToolLink id="uuid-generator" locale="ko">UUID 생성기</ToolLink> 또는{" "}
            <ToolLink id="nanoid-generator" locale="ko">NanoID 생성기</ToolLink>를 사용하세요.
          </Item>
        </List>
      </Section>

      <Section title="코드로 같은 작업하기">
        <P>
          스크립트나 배포 파이프라인에 비밀 값이 필요하다면 웹 페이지에서 복사하지 말고 사용하는
          곳에서 직접 만드세요.
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>
          둘 다 길이를 64로 설정한 Hex 유형처럼 16진수 문자 64개를 출력합니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          문자열은 브라우저에서 생성되며 서버로 전송되거나 저장되지 않습니다. 페이지를 새로
          고치면 사라지므로 필요한 것은 먼저 복사하세요. 새 값을 만드는 대신 기존 값의 지문을
          만들려면 <ToolLink id="hash-generator" locale="ko">Hash / 체크섬</ToolLink> 도구를
          사용하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "무작위 API 키는 어떻게 생성하나요?",
      answer:
        "영숫자를 고르고 길이를 32로 둔 채 문자열 생성을 누르세요. 약 190비트의 엔트로피를 얻습니다. 시스템이 16진수로 된 32바이트 키를 기대한다면 Hex를 고르고 길이를 64로 설정하세요.",
    },
    {
      question: "생성된 문자열은 암호학적으로 안전한가요?",
      answer:
        "네. 각 문자는 브라우저의 암호학적으로 안전한 난수원인 crypto.getRandomValues로 뽑히며, 거부 샘플링을 사용해 집합의 모든 문자가 같은 확률로 나옵니다.",
    },
    {
      question: "기호를 포함하려면 어떻게 하나요?",
      answer:
        "사용자 지정을 고르고 기호를 선택하세요. 기호 집합은 !@#$%^&*()_+-=[]{}|;:,.<>?이며 소문자, 대문자, 숫자와 함께 조합할 수 있습니다.",
    },
    {
      question: "한 번에 몇 개의 문자열을 생성할 수 있나요?",
      answer:
        "최대 100개까지, 각각 최대 512자로 생성할 수 있습니다. 한 줄에 하나씩 나타나며 복사 버튼 하나로 전부 복사할 수 있습니다.",
    },
  ],
};
