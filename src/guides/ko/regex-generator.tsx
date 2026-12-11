import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "정규식 생성기: 설명이 붙은 자주 쓰는 정규 표현식",
  features: [
    "이메일과 URL부터 IPv4, 날짜, hex 색상까지 미리 만들어 둔 패턴 15개",
    "짧은 설명으로 패턴 찾기",
    "패턴의 모든 부분을 왼쪽에서 오른쪽으로 풀어 주는 설명",
    "값 전체를 검증하도록 ^와 $로 고정된 패턴",
    "한 줄에 값 하나씩 검사하는 내장 테스터",
    "클릭 한 번으로 패턴 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="자주 쓰는 패턴의 정규식 얻기">
        <P>
          패턴을 얻는 방법은 두 가지입니다. <strong>또는 일반적인 패턴을 선택하세요</strong> 아래의
          버튼 중 하나를 클릭하거나, <strong>매치하려는 대상을 설명하세요</strong>에{" "}
          <C>email address</C> 같은 짧은 설명을 입력하고 <strong>Regex 생성</strong>을 누릅니다.
          패턴은 <strong>생성된 Regex 패턴</strong>에 복사 버튼과 함께 나타나고, 그 뒤에{" "}
          <strong>패턴 설명</strong>과 테스터가 이어집니다.
        </P>
        <P>
          모든 패턴은 폼 필드처럼 값 하나 전체를 검사합니다. 테스트하려면{" "}
          <strong>테스트 문자열</strong>에 샘플 값을 한 줄에 하나씩 입력하고{" "}
          <strong>패턴 테스트</strong>를 누르세요. 도구는 global과 multiline 플래그로 패턴을
          실행하므로 각 줄이 따로 검사되며, 일치한 모든 줄을 번호를 붙여 <strong>매치</strong>{" "}
          아래에 나열합니다. 다음 네 줄에 이메일 패턴을 적용하면:
        </P>
        <Pre label="테스트 문자열">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>결과는 다음과 같습니다.</P>
        <Pre label="매치 (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C>는 도메인에 점이 없고, 마지막 줄은 주소 앞뒤에 텍스트가 있으므로 둘
          다 그 자체로는 유효한 이메일이 아닙니다. 생성된 패턴 입력란은 읽기 전용입니다. 패턴을
          바꾸거나 다른 플래그를 시험하려면{" "}
          <ToolLink id="regex-tester" locale="ko">정규 표현식 테스터</ToolLink>에 복사하세요.
        </P>
      </Section>

      <Section title="설명을 매칭하는 방식">
        <P>
          설명은 언어 모델이 해석하지 않습니다. 도구는 설명을 소문자로 바꾸고 단어로 나눈 뒤 정해진
          순서대로 키워드를 찾으며, 처음 걸린 것이 선택됩니다. 키워드는 영어 단어로만 인식되므로
          설명도 영어로 입력해야 합니다. 키워드는 온전한 단어로 나올 때만 인정되며 복수형 어미는
          붙어도 되므로, <C>emails</C>와 <C>phone numbers</C>는 동작하고, <C>zip code</C>는 ZIP
          패턴을, <C>ip address</C>는 IPv4를 냅니다. <C>birthday</C>나 <C>tooltip text</C>처럼
          알려진 키워드가 없는 설명은{" "}
          <strong>
            설명으로부터 패턴을 생성할 수 없습니다. 아래의 일반적인 패턴을 선택해 보세요.
          </strong>
          를 표시합니다.
        </P>
        <Table
          caption="설명 키워드 (이 순서대로 검사)"
          head={["키워드", "패턴"]}
          rows={[
            ["email, e-mail", "이메일"],
            ["phone, telephone", "전화 (US)"],
            ["url, link, website", "URL"],
            ["ipv6, 또는 ip와 v6를 함께", "IPv6 주소"],
            ["ipv4, ip", "IPv4 주소"],
            ["date와 함께 iso 또는 yyyy", "날짜 (YYYY-MM-DD)"],
            ["date", "날짜 (MM/DD/YYYY)"],
            ["time", "시간 (24h)"],
            ["hex, color", "Hex 색상"],
            ["credit, card", "신용카드"],
            ["zip, zipcode, postal", "우편번호 (US)"],
            ["username, user name", "사용자 이름"],
            ["password", "비밀번호 (강력)"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "슬러그"],
            ["html, tag", "HTML 태그"],
          ]}
        />
      </Section>

      <Section title="패턴이 매치하는 대상">
        <P>
          패턴은{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript 명세
          </Ext>
          에 정의되고{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            MDN 가이드
          </Ext>
          에 설명된 JavaScript 정규 표현식 문법을 사용합니다. 패턴은 값이 실제로 존재하는지가 아니라
          값의 형태를 검사합니다. 다음 결과는 한 줄에 값 하나씩 넣어 테스터로 얻은 것입니다.
        </P>
        <Table
          caption="자주 쓰는 패턴, 샘플 줄, 매치된 줄"
          head={["패턴", "테스트 줄", "매치", "참고"]}
          rows={[
            ["전화 (US)", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "그룹 사이에 공백이나 하이픈. 점과 맨 앞의 1은 허용하지 않음"],
            ["IPv4 주소", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "각 옥텟은 0-255로 제한"],
            ["IPv6 주소", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "첫 번째만", "8그룹 전체 형식만. :: 축약형은 매치하지 않음"],
            ["날짜 (YYYY-MM-DD)", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "월과 일의 범위만 검사하고 실제 달력은 검사하지 않음"],
            ["Hex 색상", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3자리 또는 6자리. 알파가 있는 4자리, 8자리 형식은 없음"],
            ["사용자 이름", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "3~16자, 문자로 시작"],
            ["비밀번호 (강력)", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "소문자, 대문자, 숫자, @$!%*?& 중 하나가 각각 필요"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "호스트에 점이 필요. 포트, 경로, 쿼리, 프래그먼트는 허용"],
            ["우편번호 (US)", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "숫자 5자리와 선택적인 -1234 접미사"],
          ]}
        />
        <P>
          표에서 <C>/</C>는 테스트 텍스트의 줄을 구분합니다. 신용카드 패턴은 공백이나 하이픈으로
          네 자리씩 묶인 아무 16자리 숫자나 받으며, Luhn 체크섬은 실행하지 않습니다. 시간 (24h)은
          초를 선택적으로 포함한 <C>HH:MM</C>을 받고, 슬러그는 하이픈 하나로 이어진 소문자와 숫자를
          받습니다.
        </P>
      </Section>

      <Section title="검증을 위해 고정된 패턴">
        <P>
          모든 패턴은 <C>^</C>로 시작해 <C>$</C>로 끝나므로, 값 전체가 맞을 때만 그 값을
          받아들입니다. 폼 검증에 필요한 것이 바로 이것입니다. IPv4 패턴은 <C>10.0.0.1</C>은
          받아들이지만 <C>host 10.0.0.1 is up</C>은 받아들이지 않으며, 이 경우{" "}
          <strong>매치를 찾을 수 없습니다</strong>가 표시됩니다. 앵커 덕분에 비밀번호 (강력)의 전방
          탐색도 테스트 중인 값 하나만 검사하므로, 다음 줄에 더 강력한 비밀번호가 있어도{" "}
          <C>password</C>는 거부됩니다.
        </P>
        <P>
          로그 파일처럼 긴 텍스트 안에서 값을 찾으려면 맨 앞의 <C>^</C>와 맨 끝의 <C>$</C>를 지우고
          결과를 <ToolLink id="regex-tester" locale="ko">정규 표현식 테스터</ToolLink>에서 global
          플래그로 실행하세요.
        </P>
      </Section>

      <Section title="설명 읽는 법">
        <P>
          설명은 패턴을 왼쪽에서 오른쪽으로 훑으며 구성 요소마다 한 줄씩 보여줍니다. <C>\.</C>
          같은 이스케이프된 문자를 포함한 리터럴 문자는 일치하는 텍스트와 함께 표시되며, 그룹 안의
          줄은 그룹 아래에 들여쓰기됩니다. 이메일 패턴의 경우 다음과 같이 표시됩니다.
        </P>
        <Pre label="패턴 설명">{`
^ - 문자열/줄의 시작
[...] - 문자 클래스: a-zA-Z0-9._%+- 중 하나와 일치
+ - 앞 요소의 하나 이상
@ - "@"와(과) 문자 그대로 일치
[...] - 문자 클래스: a-zA-Z0-9.- 중 하나와 일치
+ - 앞 요소의 하나 이상
\\. - "."와(과) 문자 그대로 일치
[...] - 문자 클래스: a-zA-Z 중 하나와 일치
{n,} - 2회 이상 발생
$ - 문자열/줄의 끝
`}</Pre>
        <P>
          <C>+</C>나 <C>{"{n}"}</C> 같은 수량자는 바로 위 줄에 적용됩니다. 비캡처 그룹{" "}
          <C>(?:...)</C>은 그 이름으로 표시됩니다. 예를 들어 우편번호 (US) 패턴에서{" "}
          <C>(?:-\d{"{4}"})?</C>는 리터럴 하이픈과 정확히 4자리 숫자를 담은 비캡처 그룹으로
          나열되고, 그 뒤에 &quot;? - 앞 요소의 0개 또는 1개 (선택 사항)&quot;이 옵니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          패턴 찾기와 테스트는 브라우저에 내장된 <C>RegExp</C> 엔진으로 실행됩니다. 테스트 문자열은
          어디로도 전송되거나 저장되지 않으므로, 자신의 기기에서 실제 로그 줄이나 주소로 테스트해도
          됩니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <P>
          플래그와 캡처 그룹을 써서 어떤 패턴이든{" "}
          <ToolLink id="regex-tester" locale="ko">정규 표현식 테스터</ToolLink>에서 테스트하세요.{" "}
          <ToolLink id="slug-generator" locale="ko">슬러그 생성기</ToolLink>로 URL 슬러그를 만들고,{" "}
          <ToolLink id="password-generator" locale="ko">비밀번호 생성기</ToolLink>로 강력한 비밀번호를
          만들고, IPv4 패턴으로 찾은 주소는{" "}
          <ToolLink id="ip-calculator" locale="ko">IP 주소 계산기</ToolLink>에서 다뤄 보세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "이메일 주소용 정규식은 어떻게 생성하나요?",
      answer:
        "이메일 버튼을 클릭하거나, email address를 입력하고 Regex 생성을 누르세요. 도구는 패턴, 설명, 그리고 복사하기 전에 직접 준비한 텍스트로 확인해 볼 수 있는 테스터를 보여줍니다.",
    },
    {
      question: "왜 테스터가 문장에서 아무것도 찾지 못하나요?",
      answer:
        "패턴이 ^와 $로 고정되어 있으므로 테스트 텍스트의 각 줄은 폼 필드처럼 정확히 값 하나여야 합니다. 긴 텍스트 안에서 값을 찾으려면 ^와 $를 지우고 정규 표현식 테스터에서 global 플래그로 사용하세요.",
    },
    {
      question: "어떤 패턴이든 일상 영어로 설명할 수 있나요?",
      answer:
        "아니요. 설명은 email, phone, url, date, time, hex, zip, slug 같은 정해진 키워드 목록과 비교됩니다. 각 키워드는 온전한 단어로 나와야 하므로 zip code는 IPv4가 아니라 ZIP 패턴을 찾습니다. 알려진 키워드가 없는 설명은 오류를 표시하며, 대신 일반적인 패턴을 고를 수 있습니다.",
    },
    {
      question: "생성된 패턴은 완전한 검증기인가요?",
      answer:
        "아니요. 값의 형태를 검사할 뿐입니다. 날짜 패턴은 2024-02-31을 받아들이고, 신용카드 패턴은 Luhn 검사를 실행하지 않으며, IPv6 패턴은 8그룹 전체 형식만 매치합니다.",
    },
    {
      question: "테스트 텍스트가 서버로 전송되나요?",
      answer: "아니요. 매칭은 브라우저에서 실행되며 텍스트는 업로드되거나 저장되지 않습니다.",
    },
  ],
};
