import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Windows의 Chrome 120", "Chrome 120.0.0.0", "Windows 10/11", "데스크톱", "Blink 120.0.0.0"],
  ["Windows의 Edge 120", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "데스크톱", "Blink 120.0.0.0"],
  ["Windows의 Opera 106", "Opera 106.0.0.0", "Windows 10/11", "데스크톱", "Blink 120.0.0.0"],
  ["Mac의 Safari 17", "Safari 17.2", "macOS 10.15.7", "데스크톱", "WebKit 605.1"],
  ["Ubuntu의 Firefox 121", "Firefox 121.0", "Ubuntu", "데스크톱", "Gecko 121.0"],
  ["iPhone의 Safari", "Safari 17.0", "iOS 17.0", "모바일, Apple, iPhone", "WebKit 605.1"],
  ["iPad의 Safari", "Safari 17.2", "iOS 17.2", "태블릿, Apple, iPad", "WebKit 605.1"],
  ["iPhone의 Chrome", "Chrome 120.0.6099.119", "iOS 17.2", "모바일, Apple, iPhone", "WebKit 605.1"],
  ["Samsung Galaxy S9의 Chrome", "Chrome 74.0.3729.157", "Android 9", "모바일, Samsung, SM-G960F", "Blink 74.0.3729.157"],
  ["Android 태블릿의 Chrome", "Chrome 120.0.0.0", "Android 13", "태블릿", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "데스크톱", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "알 수 없음", "알 수 없음", "데스크톱", "알 수 없음"],
];

export const guide: ToolGuide = {
  heading: "User-Agent 문자열 파서",
  features: [
    "브라우저 이름과 버전: Chrome, Edge, Firefox, Safari, Opera, Internet Explorer",
    "운영 체제와 버전: Windows, macOS, Android, iOS, Linux 배포판, Chrome OS",
    "기기 유형(데스크톱, 모바일, 태블릿, 스마트 TV), 문자열에 있으면 제조사와 모델까지",
    "렌더링 엔진과 버전: Blink, WebKit, Gecko, Trident, Presto",
    "클릭 한 번으로 내 브라우저의 User-Agent 파싱",
    "시험해 볼 수 있는 예시 문자열",
  ],
  body: (
    <>
      <Section title="User-Agent 문자열 파싱하기">
        <P>
          문자열을 <strong>User-Agent 문자열</strong>에 붙여 넣고 <strong>User-Agent 파싱</strong>
          을 누르세요. 또는 <strong>내 User-Agent 파싱</strong>을 누르면 브라우저가 보고하는
          문자열(도구 맨 위에 표시됨)을 채워 넣고 파싱합니다. <strong>User-Agent 예시</strong>{" "}
          아래의 세 버튼(Windows의 Chrome, iPhone의 Safari, macOS의 Chrome)은 샘플 문자열을
          불러와 파싱합니다. 결과는 네 개의 상자로 나옵니다.
        </P>
        <List>
          <Item>
            <strong>브라우저</strong>: 이름과 버전.
          </Item>
          <Item>
            <strong>운영 체제</strong>: 이름과 버전.
          </Item>
          <Item>
            <strong>기기</strong>: 유형, 제조사, 모델.
          </Item>
          <Item>
            <strong>렌더링 엔진</strong>: 이름과 버전.
          </Item>
        </List>
        <P>
          파서가 찾지 못한 필드는 이름이면 <strong>알 수 없음</strong>, 버전, 제조사, 모델이면{" "}
          <strong>N/A</strong>로 표시됩니다. 파싱은 브라우저에서 일련의 문자열 검사로 이루어지며,
          붙여 넣은 텍스트는 어디로도 전송되지 않습니다.
        </P>
      </Section>

      <Section title="User-Agent 문자열에 담긴 것">
        <P>
          브라우저는 이 문자열을 <C>User-Agent</C> 요청 헤더로 보냅니다. 이 헤더는{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext>에서
          괄호 안의 선택적 주석이 붙은 제품 토큰 목록으로 정의되어 있습니다. 실제로는 거의 모든
          브라우저가 역사적 호환성 때문에 <C>Mozilla/5.0</C>으로 시작하고, 그 뒤에 플랫폼과 자신을
          그렇게 취급해 주기를 바라는 엔진들을 나열합니다.
        </P>
        <Pre label="Windows의 Chrome 120">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          여기서 Chrome은 WebKit, KHTML, Gecko, Safari를 언급하지만, 실제 브라우저를 가리키는 것은{" "}
          <C>Chrome/120.0.0.0</C>뿐입니다. 그래서 파서는 정해진 순서로 토큰을 확인합니다. Edge와
          Opera 문자열에도 Chrome 토큰이 있고 Chrome 문자열에는 Safari 토큰이 있으므로, Edge와
          Opera를 Chrome보다 먼저, Chrome을 Safari보다 먼저 확인합니다.
        </P>
        <Table
          caption="자주 보는 User-Agent 문자열의 파싱 결과"
          head={["문자열", "브라우저", "OS", "기기", "엔진"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="파서가 판단하는 방식">
        <List>
          <Item>
            <strong>브라우저</strong>: <C>Firefox/</C> 또는 <C>FxiOS/</C>, <C>Edg/</C>(
            <C>EdgA/</C>와 <C>EdgiOS/</C> 포함), <C>OPR/</C> 또는 <C>Opera/</C>, <C>CriOS/</C>{" "}
            또는 <C>Chrome/</C>, <C>Safari/</C>(버전은 <C>Version/</C>에서 가져옴), 그다음{" "}
            <C>MSIE</C> 또는 <C>Trident/</C> 순으로 확인합니다. 처음 일치한 것이 채택되므로
            Opera는 Chrome이 아니라 <C>OPR/</C> 버전을 가진 Opera로 표시됩니다.
          </Item>
          <Item>
            <strong>Windows</strong>: NT 버전을 릴리스에 대응시킵니다. Windows 11도 여전히 10.0을
            보내므로 <C>Windows NT 10.0</C>은 <C>10/11</C>로 표시됩니다. 6.3은 8.1, 6.2는 8,
            6.1은 7입니다.
          </Item>
          <Item>
            <strong>Apple 모바일 기기</strong>: <C>iPhone</C>, <C>iPad</C>, <C>iPod</C>가 들어 있는
            문자열은 iOS이며, 버전은 <C>OS 17_2</C>에서 17.2로 가져옵니다. 이런 문자열에는{" "}
            <C>like Mac OS X</C>도 들어 있으므로 macOS보다 먼저 확인합니다.
          </Item>
          <Item>
            <strong>기타 시스템</strong>: <C>Mac OS X 10_15_7</C>은 macOS 10.15.7이 되고, Android
            버전은 <C>Android</C> 뒤에서 읽으며, Ubuntu, Fedora, Debian을 언급하는 Linux 문자열은 그
            배포판으로 표시됩니다. <C>CrOS</C>는 Chrome OS입니다.
          </Item>
          <Item>
            <strong>기기</strong>: <C>iPad</C>는 태블릿, <C>iPhone</C>과 <C>iPod</C>는 모바일이며
            모두 제조사는 Apple입니다. <C>TV</C>는 스마트 TV입니다. <C>Android</C> 문자열은{" "}
            <C>Mobile</C>이 있으면 모바일, 없으면 태블릿인데, Android 브라우저가 둘을 구분하는
            방식이 이렇습니다. 그 밖의 문자열은 <C>Mobile</C>이 있으면 모바일, <C>Tablet</C>이
            있으면 태블릿, 나머지는 모두 데스크톱입니다. Android의 모델은 <C>Build/</C> 앞의
            텍스트이며, <C>SM-</C>으로 시작하거나 Pixel, Xiaomi, Redmi가 들어 있는 모델은 제조사가
            각각 Samsung, Google, Xiaomi가 됩니다.
          </Item>
          <Item>
            <strong>엔진</strong>: Apple의 요구 사항 때문에 iPhone, iPad, iPod의 모든 브라우저는
            WebKit입니다. 그 밖에서는 <C>Gecko/</C>가 <C>rv:</C> 버전을 가진 Gecko이고,{" "}
            <C>Chrome/</C> 토큰은 Chromium 버전을 가진 Blink(Chrome, Edge, Opera 및 기타 Chromium
            브라우저)를 뜻하며, Mac의 Safari처럼 그 밖의 <C>AppleWebKit/</C> 문자열은
            WebKit입니다. Trident와 Presto는 옛 Internet Explorer와 Opera를 다룹니다.
          </Item>
        </List>
      </Section>

      <Section title="User-Agent 파싱의 한계">
        <P>
          User-Agent 문자열은 스스로 보고하는 값이라 바꾸기 쉽고 호환성 토큰으로 가득하므로,
          문자열만으로 동작하는 파서는 어떤 경우에는 틀릴 수밖에 없습니다. 다음 사항을 알아 두면
          이 파서의 결과를 해석하는 데 도움이 됩니다.
        </P>
        <List>
          <Item>
            iPadOS의 Safari는 기본적으로 데스크톱 Mac 문자열을 보내며, 어떤 파서도 이를 Mac과
            구분할 수 없으므로 macOS와 데스크톱으로 표시됩니다. <C>iPad</C>라고 적힌 문자열만
            iPad로 보고됩니다.
          </Item>
          <Item>
            Android 태블릿은 <C>Mobile</C> 토큰이 없다는 것으로 인식하므로, 휴대폰에서 이 토큰을
            빼고 보내는 Android 앱이나 브라우저는 태블릿으로 보고됩니다.
          </Item>
          <Item>
            Edge와 Opera를 제외한 Chromium 브라우저는 Chrome으로 보고됩니다. Samsung Internet은
            Chromium 버전을 가진 Chrome으로 표시되고, Brave와 Vivaldi는 의도적으로 일반 Chrome
            문자열을 보냅니다.
          </Item>
          <Item>
            <C>curl/8.4.0</C>이나 Googlebot 같은 봇과 명령줄 클라이언트는 인식하지 못합니다. 모든
            필드가 알 수 없음이 되고 기기 유형은 데스크톱으로 대체됩니다.
          </Item>
        </List>
        <P>
          Chromium 브라우저는 또한{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">문자열을 축소</Ext>합니다.
          마이너 버전은 항상 <C>0.0.0</C>이고, macOS는 <C>10_15_7</C>, Windows는{" "}
          <C>NT 10.0</C>, Android는 버전 10과 모델 <C>K</C>로 고정됩니다. 따라서{" "}
          <C>Linux; Android 10; K</C> 같은 축소된 Android 문자열은 휴대폰이 무엇이든 제조사나 모델
          없이 Android 10으로 파싱됩니다. 정확한 플랫폼과 모델 데이터가 필요하면 Chromium이
          제공하는{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>(
          <C>Sec-CH-UA-*</C> 헤더와 <C>navigator.userAgentData</C>)를 쓰세요. Firefox와 Safari는
          이를 지원하지 않습니다.
        </P>
        <P>
          기능 지원 여부는{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            MDN이 권장하는 대로
          </Ext>{" "}
          브라우저 이름이 아니라 기능 자체를 테스트하세요. User-Agent 파싱은 분석, 로그, 디버깅에
          쓰세요.
        </P>
      </Section>

      <Section title="관련 도구">
        <P>
          서버가 응답과 함께 보낸 상태 코드를 찾아보려면{" "}
          <ToolLink id="http-status" locale="ko">
            HTTP 상태 코드 참조
          </ToolLink>
          를 사용하세요. 접근 로그의 퍼센트 인코딩된 문자열을 디코딩하려면{" "}
          <ToolLink id="url-encoder" locale="ko">
            URL 인코더/디코더
          </ToolLink>
          를, User-Agent 문자열 목록에 정규 표현식을 시험해 보려면{" "}
          <ToolLink id="regex-tester" locale="ko">
            정규 표현식 테스터
          </ToolLink>
          를 사용하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "User-Agent 문자열이란 무엇인가요?",
      answer:
        "User-Agent HTTP 헤더의 값으로, 브라우저와 기타 클라이언트가 모든 요청과 함께 보내 소프트웨어, 버전, 실행 중인 플랫폼을 알립니다. 서버는 이를 분석, 로깅, 때로는 다른 콘텐츠를 제공하는 데 사용합니다.",
    },
    {
      question: "내 브라우저의 User-Agent는 어떻게 확인하나요?",
      answer:
        "파서를 여세요. 브라우저의 문자열이 도구 맨 위에 표시되며, 내 User-Agent 파싱을 누르면 브라우저, 운영 체제, 기기, 엔진으로 나눠 줍니다. 코드에서는 navigator.userAgent가 같은 문자열을 반환합니다.",
    },
    {
      question: "Windows 11 PC가 Windows 10/11로 표시되는 이유는 무엇인가요?",
      answer:
        "Windows 11의 브라우저도 Windows 10과 마찬가지로 User-Agent 문자열에 Windows NT 10.0을 보내므로 문자열로는 둘을 구분할 수 없습니다. Chromium 브라우저는 Sec-CH-UA-Platform-Version 클라이언트 힌트로 실제 버전을 알려 줍니다.",
    },
    {
      question: "문자열에 AppleWebKit이라고 되어 있는데 Chrome이 Blink로 표시되는 이유는 무엇인가요?",
      answer:
        "Chrome의 엔진은 WebKit에서 갈라져 나온 Blink이지만, User-Agent 문자열에는 호환성을 위해 여전히 AppleWebKit/537.36이 들어 있습니다. 파서는 Chrome/ 토큰을 Blink로 취급하므로 Chrome, Edge, Opera는 Chromium 버전을 가진 Blink로 표시됩니다. iPhone이나 iPad에서는 Chrome을 포함한 모든 브라우저가 WebKit을 써야 하므로 WebKit으로 표시됩니다.",
    },
    {
      question: "붙여 넣은 User-Agent가 서버로 전송되나요?",
      answer: "아니요. 문자열은 브라우저에서 파싱되며 페이지 밖으로 나가지 않습니다.",
    },
  ],
};
