import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "C 언어의 문자열 종료 문자"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "탭"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Linux와 macOS의 줄 끝"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "Windows와 HTTP 헤더에서 LF와 짝을 이룸 (CR LF)"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "터미널 색상과 커서 시퀀스의 시작"],
  ["127", "0x7F", "DEL", "", "삭제"],
];

export const guide: ToolGuide = {
  heading: "ASCII 표: 10진수, 16진수, 8진수, 2진수 코드",
  features: [
    "128개 ASCII 문자 전체의 10진수, 16진수, 8진수, 8비트 2진수 값",
    "33개 제어 문자의 이름과 약어",
    "10진수, 16진수, 문자 또는 설명으로 검색",
    "10진수 범위로 필터링",
    "출력 가능한 문자 또는 제어 문자만 표시",
  ],
  body: (
    <>
      <Section title="문자 코드 찾기">
        <P>
          이 표는 128개 ASCII 문자를 한 행에 하나씩 나열하며, <strong>10진수</strong>,{" "}
          <strong>16진수</strong>, <strong>8진수</strong>, <strong>2진수</strong>,{" "}
          <strong>문자</strong>, <strong>설명</strong> 열을 보여 줍니다. 다음 세 가지 방법으로
          범위를 좁힐 수 있으며, 서로 조합해서 쓸 수도 있습니다.
        </P>
        <List>
          <Item>
            <strong>검색</strong>은 대소문자를 구분하지 않고 10진수 값, 16진수 값, 문자, 제어 문자의
            이름과 일치하는 행을 찾습니다. <C>0x41</C>처럼 접두사가 붙은 16진수, 8진수, 2진수 값은
            정확히 그 값만 찾습니다.
          </Item>
          <Item>
            <strong>범위로 필터 (십진수)</strong>는 시작부터 끝까지(양 끝 포함)의 행만 남깁니다. 48부터
            57까지 지정하면 숫자 10개가 나옵니다.
          </Item>
          <Item>
            <strong>전체 (128)</strong>, <strong>출력 가능 (95)</strong>,{" "}
            <strong>제어 (33)</strong>로 문자 그룹을 전환합니다. <strong>초기화</strong>는 모든
            필터를 지웁니다.
          </Item>
        </List>
        <P>
          <C>65</C>를 검색하면 두 행이 나옵니다. 65는 10진수 값이기도 하고 16진수 값이기도 하기
          때문입니다.
        </P>
        <Table
          caption="65 검색 결과"
          head={["10진수", "16진수", "8진수", "2진수", "문자", "설명"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "문자 “A”"],
            ["101", "0x65", "145", "01100101", "e", "문자 “e”"],
          ]}
        />
      </Section>

      <Section title="검색 팁">
        <List>
          <Item>
            <strong>접두사가 붙은 숫자는 정확히 일치합니다.</strong> <C>0x41</C> 또는 <C>\x41</C>
            (16진수), <C>0o101</C>(8진수), <C>0b1000001</C>(2진수)은 모두 65, 즉 <C>A</C> 행 하나만
            반환합니다.
          </Item>
          <Item>
            <strong>접두사 없는 숫자는 Dec나 Hex 어디에서든 일치합니다.</strong> <C>41</C>은 41(
            <C>)</C>)과 0x41(<C>A</C>)을 모두 찾습니다.
          </Item>
          <Item>
            <strong>문자 하나를 입력하면 그 문자를 찾습니다.</strong> <C>a</C>(또는 따옴표를 붙인{" "}
            <C>&apos;a&apos;</C>)는 검색이 대소문자를 구분하지 않으므로 <C>A</C>와 <C>a</C>를
            반환합니다. 숫자 한 자리는 그 값을 10진수 코드로 가진 문자와도 일치합니다. <C>5</C>는
            ENQ(5)와 숫자 <C>5</C>(53)를 반환합니다.
          </Item>
          <Item>
            <strong>제어 문자는 이름으로 검색하세요.</strong> <C>LF</C>는 줄 바꿈(10)을, <C>del</C>은
            127을 찾고, <C>esc</C>는 ESC(27)와 이름이 Data Link Escape인 DLE(16)를 모두 찾습니다.
            출력 가능한 행의 &quot;문자 “X”&quot; 레이블은 검색 대상이 아니므로 <C>character</C> 같은
            단어로는 아무것도 찾을 수 없습니다.
          </Item>
          <Item>
            <strong>검색어 앞뒤의 공백은 무시됩니다.</strong> <C> 65 </C>를 붙여 넣어도{" "}
            <C>65</C>와 똑같이 동작합니다.
          </Item>
          <Item>
            <strong>시작은 끝보다 작아야 합니다.</strong> 90부터 65처럼 범위를 지정하면 행이 하나도
            표시되지 않습니다.
          </Item>
        </List>
      </Section>

      <Section title="ASCII의 구성">
        <P>
          ASCII는 7비트 코드로, 0부터 127까지 128개의 값을 가집니다. ANSI X3.4로 표준화되었고
          네트워크용으로는 <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>에 기술되어
          있습니다. 값이 최상위 비트가 0인 1바이트에 들어가므로, 이 도구는 2진수 열을 8자리로
          표시합니다.
        </P>
        <Table
          caption="ASCII 범위"
          head={["범위 (10진수)", "Hex", "내용"]}
          rows={[
            ["0-31 및 127", "0x00-0x1F, 0x7F", "제어 문자 (33개)"],
            ["32", "0x20", "공백, 문자 열에 ␣로 표시"],
            ["48-57", "0x30-0x39", "숫자 0-9"],
            ["65-90", "0x41-0x5A", "대문자 A-Z"],
            ["97-122", "0x61-0x7A", "소문자 a-z"],
            ["33-126 중 나머지", "", "문장 부호와 기호"],
          ]}
        />
        <P>이 구성에는 몇 가지 유용한 성질이 있습니다.</P>
        <List>
          <Item>
            대문자와 그 소문자는 32(<C>0x20</C>, 비트 하나) 차이가 납니다. <C>A</C>는 65이고{" "}
            <C>a</C>는 97이므로, 그 비트를 뒤집으면 대소문자가 바뀝니다.
          </Item>
          <Item>
            숫자의 값은 코드에서 48을 뺀 값입니다. <C>7</C>은 55입니다.
          </Item>
          <Item>
            출력 가능 그룹(32부터 126)에는 공백이 포함됩니다. 제어 그룹은 0부터 31에 127(DEL)을
            더한 것이라 33개입니다.
          </Item>
        </List>
      </Section>

      <Section title="자주 마주치는 제어 문자">
        <Table
          caption="주요 제어 문자"
          head={["Dec", "Hex", "이름", "이스케이프", "쓰이는 곳"]}
          rows={controlRows}
        />
        <P>
          문제의 주된 원인은 줄 끝입니다. Windows에서 작성한 파일은 각 줄을 CR LF(13 10)로 끝내지만,
          Unix 도구는 LF만 기대합니다. 줄 끝에 남은 <C>\r</C> 하나가 셸 스크립트와 문자열 비교를
          망가뜨립니다. <ToolLink id="hex-text" locale="ko">Hex 인코더/디코더</ToolLink>는 텍스트의
          원시 바이트를 보여 주므로 <C>0d 0a</C> 쌍을 찾아낼 수 있습니다.
        </P>
      </Section>

      <Section title="코드에서 다루는 ASCII">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="127을 넘는 값">
        <P>
          ASCII가 127에서 끝나므로 표도 127에서 끝납니다. 128부터 255까지의 값은 ASCII가 아닙니다.
          이른바 확장 ASCII 표는 ISO-8859-1이나 Windows 1252 같은 별개의 코드 페이지이며, 서로
          내용이 다릅니다. 오늘날 텍스트는 거의 항상{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>이며, UTF-8은 0부터 127까지를
          ASCII와 똑같이 유지하고 그 밖의 모든 문자는 각각 128 이상인 2~4바이트로 인코딩합니다.
          따라서 모든 ASCII 파일은 유효한 UTF-8이기도 합니다.
        </P>
        <P>
          ASCII가 아닌 문자는{" "}
          <ToolLink id="unicode-escape" locale="ko">Unicode 이스케이프 인코더</ToolLink>를, 문자열 전체를
          변환하려면 <ToolLink id="binary-text" locale="ko">이진수 인코더/디코더</ToolLink>를, 임의
          진법의 개별 값은 <ToolLink id="number-base" locale="ko">진법 변환기</ToolLink>를
          사용하세요.
        </P>
      </Section>

      <Section title="개인정보 보호">
        <P>
          표는 브라우저에서 생성되며 검색도 페이지를 벗어나지 않습니다. 입력한 내용은 어떤 서버로도
          전송되지 않습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "A의 ASCII 코드는 무엇인가요?",
      answer:
        "대문자 A는 10진수로 65, 16진수로 0x41, 8진수로 101, 2진수로 01000001입니다. 소문자 a는 97(0x61)로 정확히 32가 더 크며, 이는 모든 문자에 똑같이 적용됩니다.",
    },
    {
      question: "ASCII 문자는 몇 개인가요?",
      answer:
        "0부터 127까지 번호가 매겨진 128개입니다. 그중 95개는 출력 가능한 문자(공백을 포함한 32부터 126)이고, 33개는 제어 문자(0부터 31, 그리고 DEL인 127)입니다.",
    },
    {
      question: "LF와 CR의 차이는 무엇인가요?",
      answer:
        "LF(line feed, 10, \\n)는 Linux와 macOS에서 줄을 끝냅니다. CR(carriage return, 13, \\r)은 Windows와 HTTP 같은 프로토콜에서 LF와 함께 CR LF로 쓰입니다. 둘을 섞어 쓰는 것은 스크립트가 깨지고 텍스트 비교가 실패하는 흔한 원인입니다.",
    },
    {
      question: "16진수 코드로 문자를 찾으려면 어떻게 하나요?",
      answer:
        "0x41이나 \\x41처럼 접두사를 붙여 코드를 입력하면 표에 정확히 그 행(65, A)만 표시됩니다. 접두사가 없으면 41은 10진수 열과 16진수 열 어디에서든 일치하므로 41과 0x41이 모두 반환됩니다. 8진수(0o101)와 2진수(0b1000001) 접두사도 같은 방식으로 동작합니다.",
    },
    {
      question: "확장 ASCII(128부터 255)도 포함되나요?",
      answer:
        "아니요. ASCII는 0부터 127까지만 정의합니다. 그보다 큰 값은 ISO-8859-1, Windows 1252, UTF-8 같은 다른 인코딩에 속하며 인코딩마다 다른 문자를 뜻하므로, 표에 나열하지 않습니다.",
    },
  ],
};
