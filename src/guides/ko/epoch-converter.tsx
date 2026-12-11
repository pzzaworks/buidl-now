import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Epoch 변환기: Unix 타임스탬프를 날짜로, 날짜를 타임스탬프로",
  features: [
    "실시간으로 표시되는 현재 Unix epoch 시간",
    "Unix 타임스탬프를 ISO 8601 날짜(UTC)로 변환",
    "날짜를 Unix 타임스탬프로 변환",
    "초, 밀리초, 마이크로초, 나노초 자동 감지",
    "한 줄에 하나씩 입력하는 일괄 변환",
    "초를 일, 시간, 분, 초로 변환",
  ],
  body: (
    <>
      <Section title="Unix 타임스탬프 변환하기">
        <P>
          맨 위 상자에는 현재 Unix epoch 시간이 초 단위로 표시되어 매초 갱신되고, 그 아래에 같은
          순간이 UTC 날짜로 표시됩니다. 그 밑에는 패널 네 개가 있습니다.
        </P>
        <List>
          <Item>
            <strong>타임스탬프와 날짜.</strong> 타임스탬프를 입력하거나 붙여 넣으면 입력하는 즉시
            ISO 8601 날짜가 나타나고, 감지된 단위(<C>s</C>, <C>ms</C>, <C>µs</C>,{" "}
            <C>ns</C>)가 필드 옆에 표시됩니다. 반대 방향도 됩니다. 두 번째 필드에 날짜를
            입력하면 초 단위 타임스탬프가 나타납니다. 필드가 비어 있을 때{" "}
            <strong>타임스탬프에서 사람이 읽는 날짜로</strong>를 누르면 현재 초가 입력됩니다.
          </Item>
          <Item>
            <strong>수동 날짜 입력.</strong> 년, 월, 일과 필요하면 시, 분, 초를 채워 초 단위
            타임스탬프를 얻습니다. 이 필드들은 브라우저의 로컬 시간대로 해석됩니다.
          </Item>
          <Item>
            <strong>일괄 변환.</strong> 여러 타임스탬프를 한 줄에 하나씩 붙여 넣고 한 번에
            변환합니다.
          </Item>
          <Item>
            <strong>초를 일, 시간, 분으로.</strong> 기간을 구성 요소로 나눕니다.{" "}
            <C>90061</C>은 <C>1일, 1시간, 1분, 1초</C>가 됩니다.
          </Item>
        </List>
        <P>
          모든 계산은 브라우저에서 이루어지며, 이 도구는 타임스탬프를 전송하거나 저장하지
          않습니다.
        </P>
      </Section>

      <Section title="초일까, 밀리초일까?">
        <P>
          Unix 타임스탬프는 1970-01-01T00:00:00Z 이후의 시간을 세지만, 시스템마다 단위가
          다릅니다. Unix 도구와 대부분의 API는 초를, JavaScript는 밀리초를 쓰고, 일부
          데이터베이스, 트레이싱 시스템, 고해상도 로그는 마이크로초나 나노초를 씁니다. 변환기는
          숫자의 크기로 단위를 판단합니다.
        </P>
        <Table
          caption="타임스탬프 단위와 감지 방식"
          head={["단위", "현재 자릿수", "이 단위로 해석되는 값의 범위", "2024-01-01T00:00:00Z"]}
          rows={[
            ["초 (s)", "10", "10^11 미만", <C key="e">1704067200</C>],
            ["밀리초 (ms)", "13", "10^11 이상 10^14 미만", <C key="e">1704067200000</C>],
            ["마이크로초 (µs)", "16", "10^14 이상 10^17 미만", <C key="e">1704067200000000</C>],
            ["나노초 (ns)", "19", "10^17 이상", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          자릿수를 세는 대신 크기를 비교하기 때문에 짧은 값과 음수 값도 올바르게 처리됩니다.{" "}
          <C>946684800</C>은 9자리뿐이지만 초로 해석되어 <C>2000-01-01T00:00:00.000Z</C>가
          되고, <C>0</C>은 epoch 그 자체이며, <C>-86400</C>은 하루 전인{" "}
          <C>1969-12-31T00:00:00.000Z</C>입니다. 소수 부분도 받으므로 Python{" "}
          <C>time.time()</C> 값인 <C>1700000000.123</C> 같은 숫자는{" "}
          <C>2023-11-14T22:13:20.123Z</C>가 됩니다.
        </P>
        <P>
          알아 둘 한계가 두 가지 있습니다. 출력은 밀리초 정밀도이므로 마이크로초와 나노초의
          남는 자릿수는 버려집니다. <C>1704067200123456789</C>는{" "}
          <C>2024-01-01T00:00:00.123Z</C>로 표시됩니다. 또한 범위는 경계에서만 겹칩니다.
          1973-03-03 이전의 밀리초 타임스탬프(10^11 미만)는 초로 해석되고, 5138년 이후의 초
          값은 밀리초로 해석됩니다.
        </P>
      </Section>

      <Section title="언어별로 현재 epoch 가져오기">
        <P>각 줄에 초를 반환하는지 밀리초를 반환하는지 적혀 있습니다. 둘을 혼동하는 것이 가장 흔한 타임스탬프 버그입니다.</P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC, ISO 8601, 시간대">
        <P>
          Unix 타임스탬프에는 시간대가 없습니다. 어디서나 같은 하나의 순간을 가리킵니다.
          변환기는 그 순간을 UTC 기준 ISO 8601 형식으로 출력합니다. 예를 들면{" "}
          <C>2024-01-01T00:00:00.000Z</C>입니다. 끝의 <C>Z</C>는 UTC(오프셋 0)를 뜻합니다.
          현지 시간으로 읽으려면 오프셋을 더하세요. 같은 순간이 도쿄(UTC+9)에서는 1월 1일
          09:00이고 뉴욕(UTC-5)에서는 12월 31일 19:00입니다. Unix 시간은 윤초도 무시하므로
          하루는 항상 정확히 86,400초입니다.
        </P>
        <SubSection title="입력한 날짜를 해석하는 방식">
          <List>
            <Item>
              <C>Z</C>나 오프셋이 있으면 날짜가 정확히 정해집니다.{" "}
              <C>2024-01-01T03:00:00+03:00</C>은 <C>1704067200</C>이 됩니다.
            </Item>
            <Item>
              <C>2024-01-01</C>처럼 날짜만 있으면 UTC 자정으로 해석되며 역시{" "}
              <C>1704067200</C>이 됩니다.
            </Item>
            <Item>
              <C>2024-01-01T00:00:00</C>처럼 오프셋 없이 날짜와 시간이 있는 경우, 그리고 수동
              날짜 입력 필드는 브라우저의 로컬 시간대를 사용합니다. UTC를 의도했다면 <C>Z</C>를
              붙이세요.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="타임스탬프 일괄 변환">
        <P>
          로그, CSV, 데이터베이스 결과에서 타임스탬프 열을 복사해 일괄 변환에 붙여 넣고 버튼을
          누르세요. 각 줄은 개별적으로 단위를 감지해 변환되므로 초와 밀리초를 섞어도 됩니다. 빈
          줄은 건너뛰고, 타임스탬프가 아닌 값은 유효하지 않음으로 표시됩니다.
        </P>
        <Pre label="타임스탬프 (한 줄에 하나씩)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="결과">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → 유효하지 않음`}</Pre>
        <P>결과에는 복사 버튼이 있어 변환된 열을 메모나 티켓에 다시 붙여 넣을 수 있습니다.</P>
      </Section>

      <Section title="2038년 문제">
        <P>
          오래된 시스템 상당수는 Unix 시간을 부호 있는 32비트 정수(초)로 저장합니다. 이 정수의
          최댓값은 2<sup>31</sup> - 1 = <C>2147483647</C>이며, 이는{" "}
          <C>2038-01-19T03:14:07.000Z</C>입니다. 1초 뒤 카운터는 <C>-2147483648</C>로
          넘어가고, 그런 시스템은 이를 <C>1901-12-13T20:45:52.000Z</C>로 읽습니다.
        </P>
        <P>
          해결책은 64비트 시간 값이며, 최신 64비트 운영체제와 언어는 이미 이를 사용합니다.
          위험은 오래된 32비트 장치, 파일 형식, 프로토콜, 데이터베이스 열에 있습니다. 예를 들어
          MySQL의 <C>TIMESTAMP</C> 타입은 2038-01-19 03:14:07 UTC에서 멈춥니다. 부호 없는
          32비트 필드는 더 오래 버텨서 <C>4294967295</C> ={" "}
          <C>2106-02-07T06:28:15.000Z</C>까지 갑니다. JavaScript 날짜는 영향을 받지 않습니다.
          밀리초를 64비트 부동소수점으로 세기 때문에 두 날짜를 훨씬 넘어서까지 표현할 수
          있습니다.
        </P>
      </Section>

      <Section title="블록체인 타임스탬프">
        <P>
          Ethereum과 다른 EVM 체인도 같은 시계를 사용합니다. Solidity에서{" "}
          <C>block.timestamp</C>는 블록의 시간을 Unix 초 단위의 <C>uint256</C>으로 나타내므로
          변환기에 바로 붙여 넣을 수 있습니다. Merge 이후 Ethereum 슬롯은 12초 간격이므로 두
          메인넷 블록 사이의 간격은 항상 12초의 배수입니다. 타임스탬프는 트랜잭션이 전송된
          순간이 아니라 블록에 속한다는 점을 기억하세요.
        </P>
        <P>
          블록 높이에서 시간을 구하려면{" "}
          <ToolLink id="block-timestamp-converter" locale="ko">블록 번호 ⇔ 타임스탬프</ToolLink>
          를 사용하세요. epoch 자체에 대한 배경 지식은{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">Wikipedia의 Unix 시간 문서</Ext>를
          참고하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "현재 Unix epoch 시간은 얼마인가요?",
      answer:
        "1970-01-01T00:00:00Z 이후 지난 초의 수이며, 이 페이지 맨 위 상자에 실시간으로 매초 갱신되어 표시됩니다. 코드에서는 JavaScript의 Math.floor(Date.now() / 1000)이나 Python의 int(time.time())이 같은 값을 반환합니다.",
    },
    {
      question: "타임스탬프가 왜 13자리인가요?",
      answer:
        "밀리초 단위이기 때문입니다. JavaScript의 Date.now()가 이 단위를 씁니다. 1000으로 나누면 초가 되고, 그대로 붙여 넣어도 됩니다. 변환기는 밀리초는 물론 16자리 마이크로초와 19자리 나노초도 자동으로 감지합니다.",
    },
    {
      question: "epoch 시간을 날짜로 어떻게 변환하나요?",
      answer:
        "타임스탬프를 Unix 타임스탬프 필드에 붙여 넣으면 입력하는 즉시 UTC 기준 ISO 8601 날짜가 나타납니다. 예를 들어 1704067200은 2024-01-01T00:00:00.000Z가 됩니다.",
    },
    {
      question: "Unix 타임스탬프는 UTC인가요?",
      answer:
        "Unix 타임스탬프에는 자체 시간대가 없습니다. 1970년 1월 1일 UTC 자정 이후의 초를 세므로 같은 숫자는 어디서나 같은 순간을 뜻합니다. 이 변환기는 이를 Z로 끝나는 UTC 날짜로 보여 줍니다.",
    },
    {
      question: "2038년에는 무슨 일이 일어나나요?",
      answer:
        "2038-01-19T03:14:07Z에 Unix 시간은 부호 있는 32비트 정수의 최댓값인 2147483647을 넘어섭니다. 여전히 시간을 32비트로 저장하는 시스템은 음수 값으로 넘어가 1901년 12월로 읽히고, 64비트 시스템은 영향을 받지 않습니다.",
    },
    {
      question: "JavaScript나 Python에서 현재 타임스탬프는 어떻게 얻나요?",
      answer:
        "JavaScript에서 Date.now()는 밀리초를, Math.floor(Date.now() / 1000)은 초를 반환합니다. Python에서 int(time.time())은 초를, time.time_ns()는 나노초를 반환합니다.",
    },
  ],
};
