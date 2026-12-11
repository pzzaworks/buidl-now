import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below are asserted against the tool in
// src/tools/__tests__/http-status-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTTP 상태 코드: 검색 가능한 참조",
  features: [
    "100부터 511까지 reason phrase가 포함된 HTTP 상태 코드 62개",
    "코드, 이름, 설명으로 검색",
    "클래스별 필터: 1xx, 2xx, 3xx, 4xx, 5xx",
    "클릭하면 각 코드의 짧은 설명 표시",
  ],
  body: (
    <>
      <Section title="HTTP 상태 코드 찾아보기">
        <P>
          <strong>상태 코드 검색</strong>에 입력해 목록을 좁히거나,{" "}
          <strong>카테고리로 필터</strong> 버튼으로 한 클래스만 표시하세요. 카운터가{" "}
          <strong>62개 상태 코드 중 10개 표시 중</strong>처럼 일치하는 코드 수를 보여줍니다.
          코드를 클릭하면 설명이 펼쳐지고, 다시 클릭하면 접힙니다. <strong>필터 초기화</strong>는
          검색어와 카테고리를 지웁니다.
        </P>
        <P>검색은 코드, reason phrase, 설명의 어느 부분과도 일치합니다.</P>
        <Table
          caption="검색 예시와 반환되는 코드"
          head={["검색어", "일치하는 코드"]}
          rows={[
            [<C key="q">40</C>, "400부터 409까지 (10개 코드)"],
            [<C key="q">5</C>, "5가 들어간 모든 코드: 205, 305, 405, 415, 425, 451, 그리고 500부터 511까지의 코드 11개 전부"],
            [<C key="q">auth</C>, "203, 401, 407, 511"],
            [<C key="q">redirect</C>, "307, 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          설명은 일반 텍스트로 검색되므로 짧은 검색어가 더 긴 단어의 일부와도 일치합니다.{" "}
          <C>인증</C>은 설명에 &quot;인증이&quot;나 &quot;인증해야&quot;가 들어 있는 401, 407,
          511을 찾습니다. reason phrase는 영어 그대로지만 설명은 화면에 표시되는 한국어로
          검색되므로, <C>rate</C>는 아무것도 찾지 못하고 <C>속도</C>가 429 Too Many Requests를
          찾습니다. 검색어 앞뒤의 공백은 무시되므로 붙여넣은 <C> 404 </C>도 404를 찾습니다.
        </P>
      </Section>

      <Section title="다섯 가지 상태 클래스">
        <P>
          상태 코드의 첫 자리는 클래스입니다.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, section 15</Ext>
          가 다섯 가지 클래스와 대부분의 코드를 정의합니다. 클라이언트가 모르는 코드를 받으면 같은
          클래스의 x00 코드처럼 처리해야 하므로, 알 수 없는 4xx는 400으로 처리됩니다.
        </P>
        <Table
          caption="HTTP 상태 클래스"
          head={["클래스", "의미", "도구에 있는 코드 수"]}
          rows={[
            ["1xx 정보", "중간 응답. 최종 응답이 뒤따름", "4"],
            ["2xx 성공", "요청을 받고, 이해하고, 수락함", "10"],
            ["3xx 리다이렉션", "클라이언트가 다음 단계를 밟아야 함. 보통 Location을 따라감", "8"],
            ["4xx 클라이언트 오류", "요청이 잘못되었거나 허용되지 않음", "29"],
            ["5xx 서버 오류", "유효해 보이는 요청을 서버가 처리하지 못함", "11"],
          ]}
        />
        <P>
          일부 코드는 다른 RFC에서 왔습니다. 102, 207, 208, 423, 424, 507, 508은 WebDAV와 그
          확장에서, 103은 RFC 8297에서, 425는 RFC 8470에서, 428, 429, 431, 511은 RFC 6585에서
          왔습니다.{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            IANA 상태 코드 레지스트리
          </Ext>
          에는 등록된 모든 코드가 그 코드를 정의한 문서와 함께 나열되어 있습니다.
        </P>
      </Section>

      <Section title="헷갈리기 쉬운 코드">
        <List>
          <Item>
            <strong>401 vs 403.</strong> 401은 요청에 유효한 자격 증명이 없다는 뜻이며{" "}
            <C>WWW-Authenticate</C> 헤더와 함께 옵니다. 로그인하면 해결될 수 있습니다. 403은
            서버가 사용자가 누구인지 알고 있거나 신경 쓰지 않으면서도 거부한다는 뜻입니다.
          </Item>
          <Item>
            <strong>301과 302 vs 308과 307.</strong> 네 가지 모두 리다이렉트합니다. 301과 302에서는
            클라이언트가 리다이렉트를 따라갈 때 POST를 GET으로 바꿀 수 있습니다. 308(영구)과
            307(임시)은 같은 메서드와 본문을 요구합니다. 303은 항상 &quot;결과를 GET으로
            가져오라&quot;는 뜻입니다.
          </Item>
          <Item>
            <strong>400 vs 422.</strong> 400은 서버가 파싱할 수 없는 요청에 씁니다. 422는 형식은
            올바르지만 내용이 검증에 실패한 요청, 예를 들어 필수 필드가 빠진 JSON 본문에 씁니다.
          </Item>
          <Item>
            <strong>404 vs 410.</strong> 404는 지금 그곳에 아무것도 없다는 뜻입니다. 410은
            의도적으로 제거되었고 다시 돌아오지 않는다는 뜻이어서, 캐시와 크롤러가 해당 항목을
            버릴 수 있습니다.
          </Item>
          <Item>
            <strong>502, 503, 504.</strong> 502와 504는 게이트웨이나 프록시에서 옵니다. 업스트림이
            잘못된 응답을 보냈거나(502) 제시간에 응답하지 않은 경우(504)입니다. 503은 서비스 자체가
            과부하 상태이거나 점검 중이라는 뜻이며, 흔히 <C>Retry-After</C> 헤더가 함께 옵니다.
          </Item>
          <Item>
            <strong>304 Not Modified</strong>는 오류가 아닙니다. 조건부 요청(<C>If-None-Match</C>{" "}
            또는 <C>If-Modified-Since</C>)에 대한 응답으로, 클라이언트에게 캐시된 사본을 쓰라고
            알려줍니다.
          </Item>
        </List>
      </Section>

      <Section title="RFC 9110의 이름">
        <P>
          reason phrase는 RFC 9110을 따릅니다. 그중 두 개는 많은 서버와 프레임워크가 아직 보내는
          문구에서 이름이 바뀌었으며, 도구는 새 이름 옆에 예전 이름을 함께 보여줍니다. 두 이름
          모두 검색할 수 있으므로 <C>payload</C>와 <C>Content Too Large</C>는 각각 413을 찾습니다.
        </P>
        <Table
          caption="RFC 9110에서 이름이 바뀐 reason phrase"
          head={["코드", "RFC 9110의 이름", "예전 이름"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          도구는 418을 만우절 RFC 2324에서 온 I&apos;m a Teapot으로 표시합니다. RFC 9110은 418을
          (Unused)로 표시하고 예약해 두었습니다. 어차피 reason phrase는 참고용일 뿐입니다.
          클라이언트는 숫자를 보고 동작하며, HTTP/2와 HTTP/3는 문구를 아예 보내지 않습니다. 코드
          306(사용되지 않음)은 목록에 없고, IANA 레지스트리에 없는 nginx 499나 Cloudflare 52x 범위
          같은 벤더 코드도 없습니다.
        </P>
      </Section>

      <Section title="URL의 상태 코드 확인하기">
        <P>
          이 참조는 요청을 보내지 않습니다. 서버가 실제로 무엇을 반환하는지 보려면 curl이나 직접
          작성한 코드를 사용하세요.
        </P>
        <Pre label="Shell (curl)">{`
# Print only the status code
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com

# Show the status line and response headers
curl -sI https://example.com
`}</Pre>
        <Pre label="JavaScript (fetch)">{`
const res = await fetch("https://example.com/api/items");
console.log(res.status, res.ok); // ok is true for 200-299
`}</Pre>
        <P>
          <C>fetch</C>는 4xx나 5xx 응답에서 예외를 던지지 않고 네트워크 오류에서만 reject된다는
          점에 유의하세요. <C>res.ok</C>나 <C>res.status</C>를 직접 확인해야 합니다.
        </P>
      </Section>

      <Section title="개인정보 보호와 관련 도구">
        <P>
          목록은 페이지에 함께 포함되어 있고, 검색과 필터링은 브라우저에서 실행됩니다. 입력한
          내용은 어디로도 전송되지 않습니다. API 응답을 디버깅할 때{" "}
          <ToolLink id="json-formatter" locale="ko">JSON 포매터</ToolLink>는 본문을 읽기 쉽게
          만들어 주고, <ToolLink id="jwt-decoder" locale="ko">JWT 디코더</ToolLink>는 만료된 토큰
          때문에 생긴 401을 해결하는 데 도움이 되며,{" "}
          <ToolLink id="url-encoder" locale="ko">URL 인코더</ToolLink>는 쿼리 문자열에서
          이스케이프되지 않은 문자 때문에 생긴 400 오류를 고쳐 줍니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "401과 403의 차이는 무엇인가요?",
      answer:
        "401 Unauthorized는 요청에 유효한 자격 증명이 없다는 뜻이며, 서버는 클라이언트가 인증할 수 있도록 WWW-Authenticate 헤더를 보냅니다. 403 Forbidden은 서버가 요청을 이해했지만 거부한다는 뜻이며, 자격 증명을 다시 보내도 결과는 바뀌지 않습니다.",
    },
    {
      question: "영구 리다이렉트에는 301과 308 중 무엇을 써야 하나요?",
      answer:
        "둘 다 영구 리다이렉트입니다. 301에서는 클라이언트가 리다이렉트를 따라갈 때 POST를 GET으로 바꿀 수 있습니다. 308은 클라이언트가 같은 메서드와 본문으로 다시 요청하도록 요구하므로, POST, PUT, DELETE를 받는 API 엔드포인트에는 308을, 단순한 페이지 이동에는 301을 쓰세요.",
    },
    {
      question: "API는 언제 400 대신 422를 반환해야 하나요?",
      answer:
        "깨진 JSON이나 형식이 잘못된 헤더처럼 요청을 파싱할 수 없을 때는 400을 반환하세요. 요청 형식은 올바르지만 필수 필드가 빠졌거나 값이 범위를 벗어나는 등 내용이 유효하지 않을 때는 422를 반환하세요.",
    },
    {
      question: "502, 503, 504의 차이는 무엇인가요?",
      answer:
        "502 Bad Gateway와 504 Gateway Timeout은 프록시나 로드 밸런서에서 옵니다. 업스트림 서버가 잘못된 응답을 보냈거나(502) 제시간에 응답하지 않은 경우(504)입니다. 503 Service Unavailable은 점검이나 과부하 등으로 서비스 자체가 지금 요청을 처리할 수 없다는 뜻입니다.",
    },
    {
      question: "목록에서 상태 코드를 찾을 수 없는 이유는 무엇인가요?",
      answer:
        "목록에는 100부터 511까지 62개 코드가 있으며, 모두 IANA 레지스트리에서 가져왔습니다. nginx 499나 Cloudflare 520~527 같은 벤더 코드는 등록되어 있지 않으므로 포함되지 않습니다. RFC 9110에서 이름이 바뀐 코드는 어느 이름으로도 찾을 수 있습니다. Payload Too Large와 Content Too Large 모두 413을 찾습니다.",
    },
  ],
};
