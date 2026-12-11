import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "15분마다", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "0분에, 9시에, 평일 1-5에", "0 9 * * 1-5"],
  ["0 */2 * * *", "0분에, 2시간마다", "0 */2 * * *"],
  ["30 4 1,15 * *", "30분에, 4시에, 매월 1,15일에", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "0분에, 12시에, 1,7월에", "0 12 * 1,7 *"],
  ["5 4 * * sun", "5분에, 4시에, 일요일에", "5 4 * * 0"],
  ["@weekly", "0분에, 0시에, 일요일에", "0 0 * * 0"],
  ["@yearly", "0분에, 0시에, 매월 1일에, 1월에", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "일정에 따라 실행됩니다", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru: crontab 일정 해설",
  features: [
    "5필드 crontab 일정을 알기 쉬운 문장으로 설명",
    "이름과 매크로를 숫자로 정규화한 필드 분석",
    "ISO 8601 UTC 형식의 다음 5회 실행 시각",
    "표준 매크로: @yearly, @annually, @monthly, @weekly, @daily, @hourly",
    "클릭 한 번으로 불러오는 12가지 일반 표현식",
  ],
  body: (
    <>
      <Section title="crontab 줄 해설하기">
        <P>
          crontab 줄의 일정 필드 다섯 개를 <strong>Cron 표현식</strong>에 입력하고{" "}
          <strong>표현식 파싱</strong>을 누르거나 Enter 키를 누르세요. 명령 부분은 빼야 합니다.{" "}
          <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>가 아니라 <C>30 4 1,15 * *</C>입니다. 결과는
          세 부분으로 이루어집니다.
        </P>
        <List>
          <Item>일정을 한 줄로 설명한 문장</Item>
          <Item>
            <strong>필드 분석</strong>: 다섯 필드 각각을 정규화한 뒤 실제로 적용되는 형태로 이름(분,
            시, 일, 월, 요일) 아래에 보여 줍니다.
          </Item>
          <Item>
            ISO 8601 타임스탬프 형식의 <strong>다음 5회 실행 시각 (UTC)</strong>
          </Item>
        </List>
        <P>
          <strong>일반 Cron 표현식</strong> 목록에서는 각각 설명이 붙은 12가지 대표 일정 중 하나를
          클릭 한 번으로 불러올 수 있습니다. 파싱은 브라우저에서 오픈 소스{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> 라이브러리로
          이루어지며, 서버로는 아무것도 전송되지 않습니다.
        </P>
      </Section>

      <Section title="crontab의 다섯 필드">
        <Pre label="crontab 줄">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          각 필드에는 모든 값을 뜻하는 <C>*</C>, 숫자, 목록(<C>1,15</C>), 범위(<C>1-5</C>), 스텝(
          <C>*/15</C>, <C>0-20/2</C>)을 쓸 수 있습니다. 월과 요일 이름은 대소문자를 구분하지
          않습니다. 형식은{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext> 매뉴얼
          페이지에 설명되어 있으며, POSIX 기준은{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>{" "}
          명세에 있습니다. 이 명세에는 이름, 스텝, 매크로가 포함되지 않습니다.
        </P>
      </Section>

      <Section title="일정 예시">
        <P>
          각 표현식에 대해 도구가 보여 주는 설명과 정규화된 필드입니다. 이름은 숫자로 바뀌고, 일요일을
          뜻하는 <C>7</C>은 <C>0</C>이 되며, 매크로는 펼쳐집니다.
        </P>
        <Table
          caption="도구의 설명과 필드 분석을 함께 본 crontab 예시"
          head={["표현식", "설명", "필드 분석"]}
          rows={exampleRows}
        />
        <P>
          설명은 짧은 구절을 조합해 만들어지며, 단순한 숫자, 목록, 범위, <C>*/n</C> 스텝을
          다룹니다. 스텝이 붙은 범위(<C>0-20/2</C>), <C>L</C>, <C>#</C>, 두 날짜 필드를 모두 지정한
          일정처럼 그 밖의 형태에 대해서는 도구가 추측하지 않고 <C>일정에 따라 실행됩니다</C>라고
          표시하므로, 실행 목록에서 확인해야 합니다.
        </P>
      </Section>

      <Section title="다음 실행 시각과 시간대">
        <P>
          실행 시각은 브라우저의 로컬 시간대로 계산되고 UTC로 출력됩니다. 10:07 UTC에 시작하면{" "}
          <C>*/15 * * * *</C>는 다음과 같이 표시됩니다.
        </P>
        <Pre label="다음 5회 실행 시각 (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          고정된 시각에서는 시간대가 중요합니다. 서버의 cron 데몬은 서버의 시간대(흔히 UTC)를
          사용하므로 <C>0 9 * * *</C>는 그 서버에서 09:00에 실행됩니다. 겨울철 베를린으로 설정된
          브라우저에서는 도구가 베를린 시간 09:00으로 계산하기 때문에 같은 표현식을{" "}
          <C>08:00:00.000Z</C>로 표시합니다. UTC 시각은 자신의 시계가 아니라 서버 시계와 비교하세요.
        </P>
      </Section>

      <Section title="흔한 실수">
        <List>
          <Item>
            <strong>일과 요일을 함께 지정하는 경우</strong>: cron은 두 필드 중 하나라도 일치하면
            실행됩니다. <C>0 0 1-7 * 1</C>은 첫 번째 월요일에만이 아니라 매주 월요일과 1일부터
            7일까지 매일 실행되며, 도구는 설명 아래에 이 점을 알려 줍니다. 따라서 <C>1-31</C>처럼 모든
            날을 포함하는 필드는 일정을 매일로 만듭니다. <C>0 0 1-31 * 1</C>은 <C>0 0 * * *</C>,{" "}
            <C>매일 자정에</C>로 표시됩니다.
          </Item>
          <Item>
            <strong>
              <C>*</C>로 시작하는 날짜 필드
            </strong>
            는 규칙을 뒤집습니다. 이 경우 Vixie cron과 cronie는 두 필드가 모두 일치하는 날에만
            실행하므로, <C>0 0 */2 * 1</C>은 매주 월요일과 모든 홀수 날이 아니라 홀수 날에 해당하는
            월요일(2026년 1월에는 5일과 19일)에만 실행됩니다. 실행 목록은 이 규칙을 따르며, cron-parser
            자체는 이 규칙을 따르지 않습니다.
          </Item>
          <Item>
            <strong>6개 필드</strong>: crontab에는 초 필드가 없으므로 <C>0 30 9 * * *</C>는{" "}
            <C>
              crontab 일정은 정확히 5개 필드(분 시 일 월 요일)로 구성되거나 @daily 같은 매크로여야
              합니다.
            </C>
            라는 메시지와 함께 거부됩니다. 보여 줄 일정이 없는 <C>@reboot</C>와 <C>@midnight</C>처럼
            cron이 정의하지 않은 매크로에도 같은 메시지가 나옵니다.
          </Item>
          <Item>
            <strong>범위를 벗어난 값</strong>: <C>60 * * * *</C>는{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>를, <C>0 0 * * 8</C>은{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>을 냅니다.
          </Item>
          <Item>
            <strong>지원하지 않는 문자</strong>: <C>a b c d e</C>는{" "}
            <C>Invalid characters, got value: a</C>를 냅니다.
          </Item>
          <Item>
            <strong>확장 문법</strong>: 이 도구는 cron-parser 확장인 <C>L</C>, <C>#</C>, <C>?</C>도
            받아들입니다. 표준 Vixie cron과 cronie는 이를 지원하지 않으므로, 이런 일정은 실제로 실행할
            시스템에서 테스트하세요.
          </Item>
          <Item>
            <strong>퍼센트 기호</strong>: 실제 crontab 줄의 명령 부분에서 이스케이프하지 않은{" "}
            <C>%</C>는 표준 입력의 시작을 뜻하므로, <C>date +%F</C>는 <C>date +\%F</C>로 써야
            합니다.
          </Item>
        </List>
      </Section>

      <Section title="관련 도구">
        <P>
          최대 20회의 실행 시각, 초를 포함한 6필드 표현식, 전체 문법 참조가 필요하다면{" "}
          <ToolLink id="cron-parser" locale="ko">CRON 표현식 파서</ToolLink>를 사용하세요. 직접
          입력하는 대신 드롭다운으로 표현식을 만들려면{" "}
          <ToolLink id="cron-generator" locale="ko">CRON 표현식 생성기</ToolLink>를 사용하세요. 실행
          시각을 로그의 Unix 타임스탬프와 비교하려면{" "}
          <ToolLink id="epoch-converter" locale="ko">Epoch 타임스탬프 변환기</ToolLink>를
          사용하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "crontab에서 */15 * * * *는 무슨 뜻인가요?",
      answer:
        "15분마다 실행된다는 뜻입니다. 매일 매시 0분, 15분, 30분, 45분에 실행됩니다. 분 필드의 */15는 전체 범위 0-59에 대한 스텝입니다.",
    },
    {
      question: "cron 작업을 평일에만 실행하려면 어떻게 하나요?",
      answer:
        "요일 필드에 1-5(또는 MON-FRI)를 넣으세요. 0 9 * * 1-5는 월요일부터 금요일까지 09:00에 실행되며, 도구는 이를 0분에, 9시에, 평일 1-5에로 설명합니다.",
    },
    {
      question: "cron에서 일요일은 0인가요, 7인가요?",
      answer:
        "둘 다입니다. 요일 0과 7은 모두 일요일이며, 도구는 필드 분석에서 7을 0으로 정규화합니다. 월요일은 1, 토요일은 6입니다.",
    },
    {
      question: "도구가 6필드 표현식을 거부하는 이유는 무엇인가요?",
      answer:
        "crontab 줄에는 분으로 시작하는 일정 필드가 정확히 다섯 개 있습니다. 초를 위한 여섯 번째 필드는 일부 라이브러리와 스케줄러의 기능이지 cron의 기능이 아닙니다. 6필드 표현식에는 이 사이트의 CRON 표현식 파서를 사용하세요.",
    },
    {
      question: "cron은 어떤 시간대를 사용하나요?",
      answer:
        "cron 데몬을 실행하는 머신이나 서비스의 시간대를 사용하며, 많은 서버에서는 UTC입니다. 이 도구는 브라우저의 시간대로 일정을 계산하고 실행 시각을 UTC로 나열하므로, 고정된 시각에 의존하기 전에 서버의 시간대를 확인하세요.",
    },
  ],
};
