import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

// The example token, its decoded parts and every error message below are asserted in
// src/tools/__tests__/jwt-decoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JWT 디코더: JSON Web Token의 header와 payload 읽기",
  features: [
    "붙여넣는 즉시 JWT 디코딩",
    "header와 payload를 복사 버튼과 함께 정리된 JSON으로 표시",
    "iat, exp, nbf 타임스탬프를 현지 시간 날짜로 표시",
    "원본 Base64url 세그먼트와 서명 표시",
    "잘못된 토큰에 대한 명확한 오류 메시지",
    "브라우저에서 실행되며 토큰은 어디에도 전송되지 않음",
  ],
  body: (
    <>
      <Section title="JWT 디코딩하기">
        <P>
          <strong>JWT 토큰</strong>에 토큰을 붙여넣으세요. 버튼을 누를 필요 없이 바로 디코딩되어
          세 개의 패널로 표시됩니다.
        </P>
        <List>
          <Item>
            <strong>헤더</strong>: 인코딩된 세그먼트와 디코딩된 JSON으로, 보통 서명
            알고리즘(<C>alg</C>)과 타입(<C>typ</C>)이 들어 있습니다.
          </Item>
          <Item>
            <strong>페이로드</strong>: 인코딩된 세그먼트, JSON으로 디코딩된 클레임, 그리고{" "}
            <C>iat</C>, <C>exp</C>, <C>nbf</C>를 브라우저의 현지 시간대와 형식에 맞춘 읽기 쉬운
            날짜로 바꿔 주는 <strong>타임스탬프 클레임</strong> 목록입니다.
          </Item>
          <Item>
            <strong>서명</strong>: 토큰에 나타난 그대로의 세 번째 세그먼트입니다.
          </Item>
        </List>
        <Pre label="JWT 토큰">{exampleJwt}</Pre>
        <Pre label="디코딩된 헤더">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="디코딩된 페이로드">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          여기서 <C>iat</C>는 1516239022이며, 이는 2018-01-18 01:30:22 UTC입니다. 타임스탬프
          클레임 목록은 이 값을 사용자의 시간대 기준 <strong>발급 시각 (iat)</strong>으로
          보여 줍니다.
        </P>
      </Section>

      <Section title="JWT의 구조">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>에 정의된 JSON Web
          Token은 점으로 구분된 세 개의 Base64url 세그먼트, 즉 <C>header.payload.signature</C>로
          이루어집니다. header와 payload는 JSON 객체입니다. 서명은{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>
          에 따라 header에 지정된 알고리즘으로 앞의 두 세그먼트에 대해 계산됩니다. Base64url은{" "}
          <C>+</C>와 <C>/</C> 대신 <C>-</C>와 <C>_</C>를 쓰고 <C>=</C> 패딩을 제거한 Base64이며,
          디코더는 디코딩하기 전에 패딩을 복원합니다.
        </P>
        <Table
          caption="등록된 JWT 클레임"
          head={["클레임", "이름", "의미"]}
          rows={[
            [<C key="c">iss</C>, "Issuer (발급자)", "토큰을 만들고 서명한 주체"],
            [<C key="c">sub</C>, "Subject (주체)", "토큰이 가리키는 대상, 보통 사용자 ID"],
            [<C key="c">aud</C>, "Audience (대상)", "토큰을 사용할 서비스"],
            [<C key="c">exp</C>, "Expiration time (만료 시각)", "이 Unix 초 이후에는 토큰을 거부해야 함"],
            [<C key="c">nbf</C>, "Not before (유효 시작)", "이 Unix 초 이전에는 토큰을 거부해야 함"],
            [<C key="c">iat</C>, "Issued at (발급 시각)", "토큰이 생성된 Unix 초"],
            [<C key="c">jti</C>, "JWT ID", "재사용(리플레이) 탐지에 쓰는 고유 ID"],
          ]}
        />
        <P>
          세 가지 시간 클레임은 밀리초가 아니라 초 단위입니다. 직접 확인하려면{" "}
          <ToolLink id="epoch-converter" locale="ko">Epoch 타임스탬프 변환기</ToolLink>에 붙여넣어
          보세요.
        </P>
      </Section>

      <Section title="디코딩은 검증이 아닙니다">
        <P>
          이 도구는 디코딩만 합니다. 서명을 확인하지 않고 <C>exp</C>나 <C>nbf</C>를 현재 시각과
          비교하지도 않으므로, 위조되었거나 만료된 토큰도 유효한 토큰과 똑같이 깔끔하게
          디코딩됩니다. 토큰을 가진 사람은 누구나 같은 방식으로 payload를 읽을 수 있습니다. 즉,
          다음을 지켜야 합니다.
        </P>
        <List>
          <Item>
            토큰을 암호화(JWE)하지 않는 한, 비밀 정보, 비밀번호, 민감한 개인 데이터를 JWT
            payload에 절대 넣지 마세요.
          </Item>
          <Item>
            관리되는 라이브러리로 서명을 검증하지 않고 서버에서 클레임을 신뢰하지 마세요. 허용할
            알고리즘도 고정해 두세요. <C>{`"alg": "none"`}</C>이거나 예상하지 못한 알고리즘을
            쓰는 토큰은 거부해야 합니다.
          </Item>
          <Item>
            요청마다 <C>exp</C>, <C>nbf</C>, <C>iss</C>, <C>aud</C>를 확인하세요. JWT 모범
            사례를 정리한{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext>에 흔한 공격들이
            정리되어 있습니다.
          </Item>
        </List>
      </Section>

      <Section title="오류 메시지와 주의할 점">
        <Table
          caption="디코더 오류와 흔한 원인"
          head={["메시지", "흔한 원인"]}
          rows={[
            [
              <C key="m">잘못된 JWT 형식입니다. JWT는 점으로 구분된 정확히 3개의 부분으로 이루어져야 합니다.</C>,
              "토큰의 일부만 복사했거나, 5개 부분으로 이루어진 암호화된 JWE 토큰인 경우",
            ],
            [
              <C key="m">잘못된 base64 인코딩</C>,
              "토큰에 Authorization 헤더의 Bearer 접두사가 남아 있거나, 세그먼트가 잘린 경우",
            ],
            [<C key="m">헤더의 JSON이 잘못되었습니다</C>, "첫 번째 세그먼트는 디코딩되지만 JSON이 아닌 경우"],
            [<C key="m">페이로드의 JSON이 잘못되었습니다</C>, "두 번째 세그먼트는 디코딩되지만 JSON이 아닌 경우"],
          ]}
        />
        <P>
          토큰만 따로 붙여넣으세요. 헤더 값 전체가 아니라 헤더에서 <C>Bearer </C> 뒤에 오는
          부분을 복사해야 합니다. 점으로 끝나는 보호되지 않은 토큰처럼 서명이 비어 있는 경우도
          허용되며, 빈 서명으로 표시됩니다.
        </P>
        <P>
          header와 payload는{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>의 요구에
          따라 UTF-8로 읽으므로, 악센트 문자, 다른 문자 체계, 이모지가 들어간 클레임도 쓰인
          그대로 표시됩니다. <C>{`"name": "José Müller"`}</C>가 들어 있는 payload는{" "}
          <C>José Müller</C>로 표시됩니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          JWT는 보통 살아 있는 자격 증명입니다. 토큰을 가진 사람은 만료될 때까지 그 사용자로
          행동할 수 있습니다. 이 디코더는 전적으로 브라우저에서 실행됩니다. 토큰은 서버로
          전송되지 않고, 로그에 남지 않으며, 저장되지도 않고, 공유 링크도 없습니다. 그래도 가능하면
          테스트 토큰이나 만료된 토큰을 쓰고, 붙여넣은 프로덕션 토큰은 비밀번호처럼 다루세요.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            개별 세그먼트에는{" "}
            <ToolLink id="base64-text" locale="ko">Base64 인코더/디코더</ToolLink>를 사용하세요.
          </Item>
          <Item>
            큰 payload를 살펴보려면{" "}
            <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>를 사용하세요.
          </Item>
          <Item>
            <C>exp</C>, <C>iat</C>, <C>nbf</C> 값에는{" "}
            <ToolLink id="epoch-converter" locale="ko">Epoch 타임스탬프 변환기</ToolLink>를
            사용하세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JWT는 어떻게 디코딩하나요?",
      answer:
        "JWT 토큰 필드에 토큰을 붙여넣으세요. header와 payload가 바로 정리된 JSON으로 나타나며, iat, exp, nbf는 현지 시간 날짜로도 표시됩니다.",
    },
    {
      question: "이 도구가 JWT 서명을 검증하나요?",
      answer:
        "아닙니다. header와 payload를 디코딩하고 서명 세그먼트를 보여 줄 뿐입니다. 어떤 클레임이든 신뢰하기 전에 서버에서 JWT 라이브러리와 올바른 키로 토큰을 검증하세요.",
    },
    {
      question: "여기에 JWT를 붙여넣어도 안전한가요?",
      answer:
        "토큰은 브라우저에서 디코딩되며 서버로 전송되거나 저장되지 않습니다. 그래도 JWT는 자격 증명이므로 테스트 토큰이나 만료된 토큰을 쓰고, 살아 있는 토큰은 절대 공유하지 마세요.",
    },
    {
      question: "잘못된 base64 인코딩 오류가 나는 이유는 무엇인가요?",
      answer:
        "대개 입력에 Authorization 헤더의 Bearer 접두사가 그대로 남아 있거나, 복사하는 과정에서 토큰이 잘린 경우입니다. 점으로 구분된 세 세그먼트만 붙여넣으세요.",
    },
    {
      question: "exp, iat, nbf는 무슨 뜻인가요?",
      answer:
        "모두 초 단위 Unix 타임스탬프입니다. exp는 토큰이 만료되는 시각, iat는 발급된 시각, nbf는 그 이전에는 토큰이 유효하지 않은 시각입니다.",
    },
  ],
};
