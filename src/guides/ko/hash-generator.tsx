import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "해시 생성기: 온라인 MD5, SHA-1, SHA-256, SHA-512",
  features: [
    "같은 텍스트의 MD5, SHA-1, SHA-256, SHA-512를 한 번에 계산",
    "입력하는 즉시 다이제스트 갱신",
    "해싱 전에 텍스트를 UTF-8로 인코딩",
    "소문자 16진수 출력, 알고리즘마다 복사 버튼 제공",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="네 가지 알고리즘으로 텍스트를 한 번에 해싱하기">
        <P>
          <strong>입력 텍스트</strong>에 입력하거나 붙여 넣으면 <strong>해시</strong> 아래의
          네 필드가 입력하는 즉시 채워집니다. MD5, SHA-1, SHA-256, SHA-512가 각각 소문자
          16진수로 표시되며 저마다 복사 버튼이 있습니다. <strong>생성</strong>은 현재 텍스트의
          다이제스트를 다시 계산하고, <strong>초기화</strong>는 모든 것을 지웁니다. 입력이
          비어 있으면 다이제스트가 전혀 표시되지 않습니다.
        </P>
        <P>
          텍스트는 해싱 전에 UTF-8로 인코딩됩니다. 대부분의 명령줄 도구와 프로그래밍 언어가
          문자열을 다루는 방식과 같습니다. 이 도구는 텍스트만 해싱하며 파일 업로드 기능이
          없으므로, 다운로드한 파일의 체크섬은 아래에 나오는 명령어를 사용하세요.
        </P>
        <Pre label="입력: Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="네 가지 알고리즘 비교">
        <Table
          caption="도구가 제공하는 해시 알고리즘"
          head={["알고리즘", "다이제스트 크기", "16진수 문자 수", "정의 문서", "충돌 저항성"]}
          rows={[
            [
              "MD5",
              "128비트",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "깨짐: 일반 하드웨어로도 충돌을 만들 수 있음",
            ],
            [
              "SHA-1",
              "160비트",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "깨짐: 실제 충돌 사례가 공개됨",
            ],
            ["SHA-256", "256비트", "64", "FIPS 180-4 (SHA-2)", "알려진 실용적 공격 없음"],
            ["SHA-512", "512비트", "128", "FIPS 180-4 (SHA-2)", "알려진 실용적 공격 없음"],
          ]}
        />
        <P>
          MD5와 SHA-1은 우발적인 손상을 확인하는 체크섬으로는 여전히 쓸 만하며, 많은 다운로드
          페이지와 오래된 시스템이 이를 게시합니다. 하지만 서명이나 인증서처럼 누군가 같은
          해시를 갖는 서로 다른 두 입력을 만들어 낼 수 있는 곳에서는 안전하지 않습니다.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext>이 MD5의 약점을
          다루고 있으며, NIST는 모든 용도에서{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            SHA-1을 퇴출
          </Ext>
          하고 있습니다. 새로 만드는 것에는 SHA-256을, 형식이나 프로토콜이 더 긴 다이제스트를
          요구하면 SHA-512를 선택하세요.
        </P>
      </Section>

      <Section title="해시가 일치하지 않는 이유">
        <P>
          입력의 바이트 하나만 바뀌어도 해시는 완전히 달라지므로, 불일치는 거의 항상 입력이
          바이트 단위로 같지 않다는 뜻입니다. 글자 하나만 바꿔도 충분합니다.{" "}
          <C>Hello, world!</C>의 SHA-256은 <C>315f5bdb76d0…</C>으로, 위의{" "}
          <C>Hello, World!</C> 값인 <C>dffd6021bb2b…</C>와 전혀 다릅니다. 흔한 원인은 다음과
          같습니다.
        </P>
        <List>
          <Item>
            <strong>끝의 줄바꿈.</strong> <C>echo</C>는 줄바꿈을 추가하므로 <C>hello</C>가
            아니라 <C>hello\n</C>을 해싱합니다. 명령줄에서는 <C>printf</C>나 <C>echo -n</C>을
            사용하고, 편집기가 끝에 줄바꿈을 넣지 않았는지 확인하세요.
          </Item>
          <Item>
            <strong>공백과 대소문자.</strong> 앞이나 끝의 공백, 공백 대신 쓴 탭, 다른 대소문자는
            모두 다른 입력으로 취급됩니다.
          </Item>
          <Item>
            <strong>문자 인코딩.</strong> 이 도구는 UTF-8을 해싱하므로 <C>é</C>는{" "}
            <C>c3 a9</C> 두 바이트입니다. 같은 텍스트를 Latin-1이나 UTF-16으로 인코딩하는
            프로그램은 다른 바이트를 해싱하므로 다른 다이제스트를 얻습니다.
          </Item>
          <Item>
            <strong>16진수 대소문자.</strong> 일부 도구는 대문자 16진수를 출력합니다.{" "}
            <C>2CF24D…</C>와 <C>2cf24d…</C>는 같은 다이제스트이므로 대소문자를 무시하고
            비교하세요.
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          첫 번째 결과는 이 도구가 <C>hello</C>에 대해 보여 주는 값과 같습니다. 두 번째는{" "}
          <C>hello</C>에 줄바꿈을 더한 값의 해시입니다.
        </P>
      </Section>

      <Section title="다운로드한 파일 검증하기">
        <P>
          다운로드한 파일을 게시된 체크섬과 대조하려면 파일을 로컬에서 해싱해 비교하세요.
          macOS와 Linux에서는 <C>shasum -a 256 file.zip</C>(또는 <C>sha256sum file.zip</C>)을,
          Windows PowerShell에서는 <C>Get-FileHash file.zip -Algorithm SHA256</C>을 실행합니다.
          파일과 같은 서버에서 받은 체크섬은 손상된 다운로드만 잡아낼 수 있습니다. 서명된
          체크섬이나 다른 곳에 게시된 해시는 변조된 서버로부터도 보호해 줍니다.
        </P>
      </Section>

      <Section title="비밀번호를 이것으로 해싱하지 마세요">
        <P>
          MD5, SHA-1, SHA-2 함수는 빠르도록 설계되었는데, 저장된 비밀번호에는 바로 그 점이
          문제입니다. 유출된 테이블을 가진 공격자는 초당 수십억 번 추측할 수 있고, 흔한
          비밀번호의 솔트 없는 해시는 바로 조회할 수 있습니다.{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>
          가 권장하는 대로 Argon2id, scrypt, bcrypt처럼 느리고 솔트를 사용하는 비밀번호 해싱
          함수로 비밀번호를 저장하세요. 비밀번호 자체를 만들려면{" "}
          <ToolLink id="password-generator" locale="ko">비밀번호 생성기</ToolLink>를 사용하세요.
        </P>
      </Section>

      <Section title="Web3의 해싱: Keccak-256은 SHA-256이 아닙니다">
        <P>
          Ethereum은 원래 Keccak 제출안인 Keccak-256으로 해싱합니다. 이는 SHA-256과도, 표준화된
          SHA3-256과도 다르므로 이 페이지의 어떤 다이제스트도 Ethereum 해시와 일치하지
          않습니다. 그럴 때는 <ToolLink id="keccak-hash" locale="ko">keccak256 해시</ToolLink>{" "}
          도구를 사용하고, Solidity 시그니처의 첫 4바이트와 전체 해시가 필요하면{" "}
          <ToolLink id="function-selector" locale="ko">함수 셀렉터</ToolLink>와{" "}
          <ToolLink id="event-topic" locale="ko">이벤트 토픽 계산기</ToolLink>를 사용하세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          해시는 crypto-js 라이브러리로 브라우저에서 계산됩니다. 텍스트는 서버로 전송되거나
          저장되지 않습니다. 알려진 입력의 지문이 아니라 무작위 값이 필요하다면{" "}
          <ToolLink id="random-string-generator" locale="ko">무작위 문자열 생성기</ToolLink>가
          16진수나 영숫자 토큰을 만들어 줍니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "온라인에서 SHA-256 해시를 어떻게 생성하나요?",
      answer:
        "입력 텍스트에 텍스트를 입력하거나 붙여 넣으세요. 입력하는 즉시 SHA-256 다이제스트가 MD5, SHA-1, SHA-512와 함께 나타나며, 각각 복사 버튼이 있습니다.",
    },
    {
      question: "해시가 터미널에서 출력되는 값과 다른 이유는 무엇인가요?",
      answer:
        "대개 입력이 정확히 같지 않기 때문입니다. echo는 끝에 줄바꿈을 추가하므로 printf나 echo -n을 사용하세요. 추가 공백, 다른 대소문자, 다른 텍스트 인코딩도 해시를 바꿉니다. 이 도구는 텍스트를 UTF-8로 해싱합니다.",
    },
    {
      question: "MD5나 SHA-1은 아직 안전한가요?",
      answer:
        "둘 다 우발적인 손상을 감지하는 데는 문제없지만, 둘 다 실용적인 충돌 공격이 존재하므로 서명, 인증서, 또는 공격자가 변조할 수 있는 어떤 것에도 사용하지 마세요. 대신 SHA-256이나 SHA-512를 사용하세요.",
    },
    {
      question: "이 도구로 파일을 해싱할 수 있나요?",
      answer:
        "아니요, 텍스트만 해싱합니다. 파일은 macOS와 Linux에서 shasum -a 256이나 sha256sum을, Windows PowerShell에서 Get-FileHash를 실행하세요.",
    },
    {
      question: "해시를 되돌릴 수 있나요?",
      answer:
        "직접적으로는 불가능합니다. 해시 함수는 일방향입니다. 하지만 단순한 비밀번호처럼 짧거나 흔한 입력은 추측해서 비교하는 방식으로 찾아낼 수 있으며, 그래서 단순 해시는 비밀번호를 저장하는 안전한 방법이 아닙니다.",
    },
  ],
};
