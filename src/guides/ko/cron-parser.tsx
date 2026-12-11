import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "5분마다", "1월 15일 10:10, 10:15, 10:20"],
  ["30 3 * * *", "매일 03:30", "1월 16일, 17일, 18일 03:30"],
  ["0 9 * * 1-5", "평일 09:00", "1월 16일(금), 1월 19일(월), 1월 20일(화) 09:00"],
  ["0 0 1 * *", "매월 1일 자정", "2월 1일, 3월 1일, 4월 1일 00:00"],
  ["0 */6 * * *", "6시간마다 정각", "1월 15일 12:00, 1월 15일 18:00, 1월 16일 00:00"],
  ["*/15 9-17 * * 1-5", "평일 09:00부터 17:45까지 15분마다", "1월 15일 10:15, 10:30, 10:45"],
  ["0 0 1,15 * *", "매월 1일과 15일 자정", "2월 1일, 2월 15일, 3월 1일"],
  ["0 12 * * SUN", "일요일 정오", "1월 18일, 1월 25일, 2월 1일 12:00"],
  ["0 0 L * *", "매월 마지막 날 자정", "1월 31일, 2월 28일, 3월 31일"],
  ["0 0 * * 5L", "매월 마지막 금요일 자정", "1월 30일, 2월 27일, 3월 27일"],
  ["0 0 * * 1#1", "매월 첫 번째 월요일 자정", "2월 2일, 3월 2일, 4월 6일"],
  ["@weekly", "일요일 자정", "1월 18일, 1월 25일, 2월 1일"],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Cron 표현식 파서",
  features: [
    "Cron 표현식을 쉬운 말로 설명",
    "다음 실행 시각 1~20개를 ISO 8601 UTC로 표시",
    "5필드 및 6필드(초 포함) 표현식",
    "범위, 목록, 간격, L, #, H, @daily 같은 매크로",
    "자주 쓰는 일정을 클릭 한 번으로 입력하는 프리셋",
  ],
  body: (
    <>
      <Section title="Cron 표현식 파싱하기">
        <P>
          <C>*/5 * * * *</C> 같은 표현식을 입력하거나 붙여넣고, 보고 싶은 다음 실행 횟수(1~20)를
          고른 뒤 <strong>표현식 파싱</strong>을 누릅니다. 일정을 한 줄로 설명한 문장과 다음 실행
          시각이 UTC 기준 ISO 8601 타임스탬프로 표시되며, 바로 복사할 수 있습니다. 잘못된
          표현식이면 대신 파서의 오류가 표시됩니다. 예를 들면{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>입니다.
        </P>
        <P>
          일정은 오픈 소스{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> 라이브러리(버전
          5.4)로 브라우저에서, 브라우저의 로컬 시간대를 기준으로 계산된 뒤 UTC로 출력됩니다.
          표현식은 서버로 전송되지 않으며 도구에 저장되지도 않습니다. 설명은 분, 시, 일, 월,
          요일을 다룹니다. 설명할 문장이 없는 형태(0이 아닌 초 값, <C>L</C>, <C>#</C>, 또는 두 날짜
          필드가 모두 지정된 경우)에는 &quot;일정에 따라 실행됩니다&quot;라고 표시되며, 이때는
          실행 목록이 기준입니다.{" "}
          <ToolLink id="cron-generator" locale="ko">Cron 표현식을 시각적으로 만들려면</ToolLink>{" "}
          생성기를 사용한 다음 결과를 여기에 붙여넣으세요.
        </P>
      </Section>

      <Section title="Cron 문법 요약표">
        <P>
          표준 표현식은 공백으로 구분된 다섯 개의 필드로 이루어집니다. 여섯 개를 입력하면 첫 번째
          필드가 초입니다.
        </P>
        <Table
          head={["필드", "허용 값", "참고"]}
          rows={[
            ["초 (선택, 6필드에서만)", "0-59", "필드가 여섯 개일 때 첫 번째 필드"],
            ["분", "0-59", ""],
            ["시", "0-23", "24시간제"],
            ["일", "1-31", <><C>L</C>도 사용 가능</>],
            ["월", "1-12", <><C>JAN</C>-<C>DEC</C>도 사용 가능</>],
            ["요일", "0-7", <>0과 7은 일요일, <C>SUN</C>-<C>SAT</C>도 사용 가능</>],
          ]}
        />
        <Table
          head={["문법", "의미", "예시"]}
          rows={[
            [<C key="c">*</C>, "모든 값", <><C>* * * * *</C> 매분</>],
            [<C key="c">?</C>, "모든 값 (*의 별칭)", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "목록", <><C>0 0 1,15 * *</C> 1일과 15일</>],
            [<C key="c">-</C>, "범위", <><C>0 9 * * 1-5</C> 월요일부터 금요일까지</>],
            [<C key="c">/</C>, "간격", <><C>*/5</C> 5번째 값마다, <C>5/15</C>는 5, 20, 35, 50</>],
            [<C key="c">L</C>, "마지막", <>일 필드의 <C>L</C>은 마지막 날, 요일 필드의 <C>5L</C>은 마지막 금요일</>],
            [<C key="c">#</C>, "그 달의 n번째 요일", <><C>1#1</C> 첫 번째 월요일, <C>2#3</C> 세 번째 화요일</>],
            [<C key="c">H</C>, "자동으로 골라 주는 값", <><C>H 3 * * *</C> 3시대에 한 번 실행, 여기서는 파싱할 때마다 분이 무작위로 정해짐</>],
          ]}
        />
        <P>
          매크로: <C>@yearly</C>(<C>@annually</C>와 같음), <C>@monthly</C>, <C>@weekly</C>,{" "}
          <C>@daily</C>, <C>@hourly</C>, 그리고 <C>@minutely</C>, <C>@secondly</C>,{" "}
          <C>@weekdays</C>, <C>@weekends</C>. 반드시 소문자여야 합니다. <C>@reboot</C>,{" "}
          <C>@midnight</C>, Quartz의 <C>W</C>(가장 가까운 평일)는 지원하지 않으며 오류를
          반환합니다.
        </P>
      </Section>

      <Section title="자주 쓰는 Cron 예시">
        <P>
          시간대를 UTC로 설정하고 2026-01-15 10:07 UTC(목요일)부터 센 각 표현식의 다음 세 번의
          실행입니다. 도구에서 프리셋을 클릭하거나 아무 행이나 붙여넣어 자신의 시계와 비교해
          보세요.
        </P>
        <Table head={["표현식", "의미", "다음 3회 실행 (UTC)"]} rows={exampleRows} />
        <P>
          함정 하나: 일 필드와 요일 필드가 모두 지정되면 cron은 <em>둘 중 하나</em>만 맞아도
          실행됩니다. <C>0 0 1-7 * 1</C>은 &quot;첫 번째 월요일&quot;이 아닙니다. 매주 월요일과 1일부터
          7일까지의 매일에 실행됩니다(1월 19일, 1월 26일, 2월 1일, 2월 2일). 첫 번째 월요일에는{" "}
          <C>0 0 * * 1#1</C>을 사용하세요.
        </P>
      </Section>

      <Section title="5필드 vs 6필드(초 포함) vs Quartz">
        <List>
          <Item>
            <strong>Unix cron (5필드)</strong>: 분, 시, 일, 월, 요일. crontab 파일이 쓰는 형식이며,
            가장 작은 단위는 1분입니다.
          </Item>
          <Item>
            <strong>초가 맨 앞에 오는 6필드</strong>: cron-parser와 여러 JavaScript 스케줄러가
            사용합니다. <C>0 30 9 * * *</C>은 매일 09:30:00이고, <C>*/10 * * * * *</C>은 10초마다
            실행됩니다(10:07:10, 10:07:20, 10:07:30).
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>{" "}
            (Java): 6개 또는 7개 필드로, 초가 맨 앞에 오고 연도를 마지막에 선택적으로 둘 수
            있습니다. 두 날짜 필드 중 하나는 반드시 <C>?</C>여야 하며, 요일은 1-7이고 1이
            일요일입니다.
          </Item>
        </List>
        <P>
          이 파서는 Unix 번호 체계를 따르므로, 붙여넣은 Quartz 표현식은 다른 의미가 될 수
          있습니다. Quartz의 <C>0 0 12 ? * 2</C>는 월요일 정오지만, 여기서는 요일 2가 화요일입니다.
          연도가 있는 7필드 표현식은 &quot;too many fields&quot;로 거부됩니다. 시스템 사이에서
          일정을 옮기기 전에 대상이 어떤 방언을 쓰는지 확인하세요.
        </P>
      </Section>

      <Section title="시간대와 서머타임(DST)">
        <P>
          cron 데몬은 자신의 시간대로 표현식을 평가하며, 많은 서버와 호스팅 스케줄러에서 그
          시간대는 UTC입니다. UTC 머신에서 <C>0 9 * * *</C>은 09:00 UTC에 실행되며, 이는 겨울의
          뉴욕 시간으로 04:00입니다. 이 도구는 브라우저의 시간대로 표현식을 평가하고 UTC로
          출력하므로, 1월에 베를린 시간대로 설정된 노트북에서는 <C>0 9 * * *</C>이{" "}
          <C>08:00:00.000Z</C>로 표시됩니다. 서버가 UTC로 동작한다면, 자신의 시계도 UTC일 때만
          출력의 시 부분을 서버에서 작업이 실행될 시각으로 읽으세요.
        </P>
        <P>
          서머타임은 로컬 일정을 UTC 대비로 이동시킵니다. 시간대를 <C>America/New_York</C>으로
          설정하면 <C>0 9 * * *</C>은 2026년 3월 7일까지는 14:00Z에, 3월 8일부터는 13:00Z에
          실행됩니다. 그날 밤에는 02:30이 존재하지 않으므로 cron-parser는 <C>30 2 * * *</C>을 대신
          로컬 시각 03:30에 실행합니다. 01:30이 두 번 오는 2026년 11월 1일에는{" "}
          <C>30 1 * * *</C>을 한 번만 실행합니다. 다른 cron 구현은 이 시간대를 다르게 처리하므로,
          작업을 01:00~03:00 구간 밖에 두거나 UTC로 일정을 잡으세요. 실행 시각을 로그와 비교하려면{" "}
          <ToolLink id="epoch-converter" locale="ko">실행 시각을 Unix 타임스탬프로 변환</ToolLink>할
          수 있습니다.
        </P>
      </Section>

      <Section title="코드에서 Cron 파싱하기">
        <P>
          같은 라이브러리가 Node.js에서도 동작합니다. 시간대를 고정하려면 <C>tz</C>를, 특정
          시점부터 세려면 <C>currentDate</C>를 전달하세요.
        </P>
        <Pre label="JavaScript (npm install cron-parser)">{`
import { CronExpressionParser } from "cron-parser";

const interval = CronExpressionParser.parse("*/15 9-17 * * 1-5", {
  currentDate: "2026-01-15T10:07:00Z",
  tz: "UTC",
});

for (const date of interval.take(3)) {
  console.log(date.toDate().toISOString());
}
// 2026-01-15T10:15:00.000Z
// 2026-01-15T10:30:00.000Z
// 2026-01-15T10:45:00.000Z
`}</Pre>
        <P>
          Python에서는 <Ext href="https://pypi.org/project/croniter/">croniter</Ext>가 같은 일을
          합니다.
        </P>
        <Pre label="Python (pip install croniter)">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          <C>CronExpressionParser.parse</C>를 <C>try</C>/<C>catch</C>로 감싸면 검증기로도 쓸 수
          있습니다. 범위를 벗어난 값, 알 수 없는 문자, 여섯 개를 넘는 필드에서 예외를 던집니다.
          형식에 대한 배경 지식은{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipedia</Ext>에서 볼 수 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Cron 표현식은 어떻게 읽나요?",
      answer:
        "다섯 개의 필드를 왼쪽에서 오른쪽으로 읽습니다: 분, 시, 일, 월, 요일. 별표는 모든 값을 뜻하므로 30 3 * * *은 매일 3시 30분, 즉 매일 03:30입니다. 필드가 여섯 개라면 첫 번째 필드가 초입니다.",
    },
    {
      question: "Cron에서 */5는 무슨 뜻인가요?",
      answer:
        "간격입니다. 필드의 가장 작은 값부터 시작해 다섯 번째 값마다를 뜻합니다. 분 필드의 */5는 0, 5, 10분부터 55분까지를 의미하므로 작업이 5분마다 실행됩니다. 시작 값을 주면 오프셋이 바뀝니다. 5/15는 5, 20, 35, 50분입니다.",
    },
    {
      question: "Cron 작업의 다음 실행 시각은 어떻게 확인하나요?",
      answer:
        "위의 파서에 표현식을 붙여넣고, 보고 싶은 실행 횟수(최대 20)를 고른 뒤 표현식 파싱을 누르세요. 도구는 브라우저의 시간대로 계산한 다음 실행 시각을 ISO 8601 UTC 타임스탬프로 나열합니다. 코드에서는 cron-parser의 take()나 croniter의 get_next()가 같은 목록을 반환합니다.",
    },
    {
      question: "5필드 cron과 6필드 cron의 차이는 무엇인가요?",
      answer:
        "5필드 표현식은 분으로 시작하므로 가장 짧은 간격은 1분입니다. 6필드 표현식은 맨 앞에 초 필드를 추가하며, cron-parser 같은 라이브러리가 이를 지원합니다. 0 30 9 * * *은 매일 09:30:00입니다. Quartz도 초를 맨 앞에 두며 연도를 위한 일곱 번째 필드를 허용합니다.",
    },
    {
      question: "Cron은 UTC를 쓰나요, 로컬 시간을 쓰나요?",
      answer:
        "Cron은 자신을 실행하는 머신이나 서비스의 시간대를 사용하며, 많은 서버와 호스팅 스케줄러는 UTC를 씁니다. 이 도구는 브라우저의 시간대로 표현식을 평가하고 결과를 UTC로 출력합니다. 작업이 예상과 다른 시각에 실행된다면 서버의 시간대와 생각했던 시간대를 비교해 보세요.",
    },
    {
      question: "Cron에서 L과 #은 무슨 뜻인가요?",
      answer:
        "L은 마지막을 뜻합니다. 일 필드의 L은 그 달의 마지막 날이고, 요일 필드의 5L은 마지막 금요일입니다. #은 그 달의 n번째 요일을 고르므로 1#1은 첫 번째 월요일, 2#3은 세 번째 화요일입니다. 둘 다 전통적인 Unix crontab은 받지 않는 확장 문법이지만 cron-parser는 받습니다.",
    },
  ],
};
