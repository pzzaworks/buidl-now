import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "텍스트 Base64 인코딩과 디코딩",
  features: [
    "텍스트를 UTF-8 기준 표준 Base64로 인코딩",
    "Base64를 악센트 문자, CJK, 이모지까지 포함한 UTF-8 텍스트로 디코딩",
    "패딩이 없거나 공백, 줄바꿈이 섞인 Base64도 허용",
    "잘못된 Base64와 바이너리 데이터에 대한 명확한 오류 메시지",
    "클릭 한 번으로 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="Base64 인코딩 또는 디코딩">
        <P>
          위쪽에서 <strong>인코딩</strong> 또는 <strong>디코딩</strong>을 고르고, 입력을
          붙여넣은 뒤 입력란 아래에 있는 같은 이름의 버튼을 누릅니다. 결과는 아래쪽 상자에 복사
          버튼과 함께 표시됩니다. 모드를 바꾸면 결과가 지워지고, <strong>초기화</strong>를 누르면
          두 상자가 모두 지워집니다.
        </P>
        <Table
          caption="Base64 예시"
          head={["모드", "입력", "결과"]}
          rows={[
            ["인코딩", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["디코딩", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["디코딩, 패딩 없음", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["디코딩, 공백 포함", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          디코딩은 너그럽게 동작합니다. 공백과 줄바꿈은 무시되고 빠진 <C>=</C> 패딩도
          허용되므로, 이메일이나 PEM 파일에서 줄바꿈된 Base64도 그대로 디코딩됩니다.
        </P>
      </Section>

      <Section title="Base64의 동작 방식">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>에 정의된
          Base64는 바이너리 데이터를 안전한 64개 문자로 씁니다: <C>A-Z</C>, <C>a-z</C>,{" "}
          <C>0-9</C>, <C>+</C>, <C>/</C>. 입력을 3바이트(24비트)씩 끊어 각각 6비트인 4개의 문자로
          씁니다. 입력 길이가 3의 배수가 아니면 마지막 그룹에 <C>=</C> 기호를 한 개나 두 개
          붙여 패딩합니다.
        </P>
        <P>
          그래서 출력은 입력보다 약 3분의 1 커집니다. <C>Hello, World!</C>는 13바이트이고 20개
          문자가 됩니다. 3바이트짜리 완전한 그룹 네 개 다음, 남은 1바이트가 2개 문자와{" "}
          <C>==</C>로 쓰이기 때문입니다.
        </P>
        <P>
          Base64는 인코딩이지 암호화가 아닙니다. 누구나 디코딩할 수 있으므로 비밀번호, API 키,
          개인 정보를 숨겨 주지 않습니다. Base64는 텍스트용으로 만들어진 채널로 바이트를 전달하기
          위해 존재합니다. 이메일 첨부 파일(MIME), data URL, JSON 필드, HTTP Basic 인증 헤더, PEM
          인증서 등이 그 예입니다.
        </P>
      </Section>

      <Section title="악센트 문자, 다른 문자 체계, 이모지">
        <P>
          Base64는 바이트를 인코딩하므로 텍스트를 먼저 바이트로 바꿔야 합니다. 이 도구는
          JavaScript의 TextEncoder, Python, Node.js, <C>base64</C> 명령과 같은 UTF-8을 사용하므로
          출력도 그들과 일치합니다.
        </P>
        <Table
          caption="UTF-8 예시"
          head={["텍스트", "UTF-8 바이트 수", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          디코딩은 바이트를 다시 UTF-8로 읽으므로 <C>Y2Fmw6k=</C>는 <C>café</C>로,{" "}
          <C>8J+YgA==</C>는 <C>😀</C>로 디코딩됩니다. 코드로 같은 변환을 하면 다음과 같습니다.
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="오류">
        <List>
          <Item>
            <strong>URL-safe Base64.</strong> JWT와 많은 URL에서 쓰이는 base64url 변형(
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 section 5</Ext>
            )은 <C>+</C>와 <C>/</C> 대신 <C>-</C>와 <C>_</C>를 씁니다. 이 도구는 표준 알파벳만
            받으므로 <C>PDw_Pz8-Pg==</C>는 &quot;잘못된 Base64입니다&quot;를 표시하고,{" "}
            <C>PDw/Pz8+Pg==</C>는 <C>{"<<???>>"}</C>로 디코딩됩니다. 먼저 두 문자를 바꾸거나,
            토큰이라면 <ToolLink id="jwt-decoder" locale="ko">JWT 디코더</ToolLink>를 사용하세요.
          </Item>
          <Item>
            <strong>잘못된 문자나 길이.</strong> <C>$</C>처럼 알파벳에 없는 문자나, <C>A</C>처럼
            문자 하나가 홀로 남는 길이도 같은 &quot;잘못된 Base64입니다&quot; 메시지를 표시합니다.
          </Item>
          <Item>
            <strong>바이너리 데이터.</strong> PNG 헤더(<C>iVBORw0KGgo=</C>)나 Latin-1
            텍스트(<C>6Q==</C>는 단일 바이트로 표현한 <C>é</C>)처럼 Base64에 UTF-8 텍스트가 아닌
            바이트가 들어 있으면, 도구는 깨진 문자를 보여주는 대신 바이트가 유효한 UTF-8 텍스트가
            아니라고 알려줍니다. 이미지에는{" "}
            <ToolLink id="image-base64" locale="ko">이미지 Base64 변환기</ToolLink>를 사용하세요.
          </Item>
        </List>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          인코딩과 디코딩은 브라우저에서 실행됩니다. 도구는 네트워크로 아무것도 보내지 않고
          아무것도 저장하지 않습니다. Base64는 Basic 인증 헤더처럼 자격 증명을 감싸는 경우가 많으므로,
          사용 중인 기기를 신뢰할 수 있는 한 여기서 디코딩해도 노출되지 않는다는 점을 알아 두면
          좋습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="ko">텍스트를 hex로</ToolLink>와{" "}
            <ToolLink id="binary-text" locale="ko">텍스트를 이진수로</ToolLink> 변환하는 도구는 같은
            바이트를 다른 표기법으로 보여줍니다.
          </Item>
          <Item>
            쿼리 값을 퍼센트 인코딩하려면{" "}
            <ToolLink id="url-encoder" locale="ko">URL 인코더</ToolLink>.
          </Item>
          <Item>
            base64url 세그먼트로 이루어진 토큰에는{" "}
            <ToolLink id="jwt-decoder" locale="ko">JWT 디코더</ToolLink>.
          </Item>
          <Item>
            되돌릴 수 있는 인코딩이 아니라 지문이 필요하다면{" "}
            <ToolLink id="hash-generator" locale="ko">해시 생성기</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Base64 문자열은 어떻게 디코딩하나요?",
      answer:
        "디코딩을 고르고 Base64를 붙여넣은 뒤 디코딩 버튼을 누릅니다. 예를 들어 SGVsbG8sIFdvcmxkIQ==는 Hello, World!로 디코딩됩니다. 공백, 줄바꿈, 빠진 패딩도 허용됩니다.",
    },
    {
      question: "Base64는 암호화인가요?",
      answer:
        "아니요. Base64는 키가 없는 되돌릴 수 있는 인코딩입니다. 누구나 디코딩할 수 있으므로 비밀을 보호하는 데 쓰면 안 됩니다.",
    },
    {
      question: "Base64는 왜 = 또는 ==로 끝나나요?",
      answer:
        "Base64는 3바이트를 4개 문자로 인코딩합니다. 입력 길이가 3의 배수가 아니면 마지막 그룹에 = 기호를 한 개나 두 개 붙여 패딩합니다.",
    },
    {
      question: "악센트 문자와 이모지도 처리하나요?",
      answer:
        "네. 텍스트는 UTF-8로 인코딩되므로 é는 w6k=, 😀는 8J+YgA==가 되며, Node.js, Python, base64 명령과 결과가 같습니다. 디코딩은 바이트를 다시 UTF-8로 읽고, 유효한 UTF-8이 아니면 깨진 문자를 보여주는 대신 그렇다고 알려줍니다.",
    },
    {
      question: "이 도구는 URL-safe Base64를 지원하나요?",
      answer:
        "아니요. +와 /를 쓰는 표준 알파벳만 받습니다. base64url 입력을 디코딩하기 전에 -는 +로, _는 /로 바꾸세요.",
    },
  ],
};
