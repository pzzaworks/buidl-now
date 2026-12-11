import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CRON 표현식 생성기",
  features: [
    "드롭다운으로 5필드 cron 표현식 만들기",
    "자주 쓰는 일정을 위한 원클릭 프리셋 6개",
    "분과 시의 간격 값, 평일 및 주말 묶음",
    "표현식을 쉬운 말로 풀어 쓴 설명",
    "클릭 한 번으로 표현식 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="드롭다운으로 cron 표현식 만들기">
        <P>
          다섯 개의 드롭다운 <strong>분</strong>, <strong>시</strong>,{" "}
          <strong>일 (월중)</strong>, <strong>월</strong>, <strong>요일</strong>에서 각각 값을
          고르면 <strong>Cron 표현식</strong> 필드가 바로바로 갱신되며, 옆에 복사 버튼이 있습니다.
          그 아래의 <strong>사람이 읽기 쉬운 설명</strong> 상자는 표현식을 쉬운 말로 다시 읽어
          주므로 의도한 대로 만들었는지 확인할 수 있습니다. 모든 필드는{" "}
          <strong>매번 (*)</strong>에서 시작하며, 이때 표현식은 <C>* * * * *</C>, 설명은
          &quot;매분&quot;입니다. <strong>기본값으로 초기화</strong>를 누르면 이 상태로
          돌아갑니다.
        </P>
        <P>
          <strong>빠른 프리셋</strong> 줄은 다섯 필드를 한 번에 채웁니다. 매분, 매시간, 매일
          자정, 매일 정오, 매주 월요일 오전 9시, 매 평일 오전 9시가 있습니다. 프리셋은 출발점일
          뿐이니 이후에 어떤 드롭다운이든 바꿔도 됩니다. 예를 들어 매 평일 오전 9시는{" "}
          <C>0 9 * * 1-5</C>를 설정하며, 설명은 &quot;0분에, 오전 9:00에, 평일에&quot;로
          표시됩니다.
        </P>
      </Section>

      <Section title="각 드롭다운에서 고를 수 있는 값">
        <Table
          caption="각 필드에서 사용할 수 있는 값"
          head={["필드", "옵션", "범위"]}
          rows={[
            ["분", <>매번, <C>*/5</C>, <C>*/10</C>, <C>*/15</C>, <C>*/30</C>, 또는 특정 분 하나</>, "0-59"],
            ["시", <>매번, <C>*/2</C>, <C>*/4</C>, <C>*/6</C>, <C>*/12</C>, 또는 특정 시 하나</>, "0-23"],
            ["일 (월중)", "매번, 또는 특정 날짜 하나", "1-31"],
            ["월", "매번, 또는 이름으로 고른 월 (숫자로 저장됨)", "1-12"],
            ["요일", <>매번, 평일 (<C>1-5</C>), 주말 (<C>0,6</C>), 또는 특정 요일 하나</>, "0-6, 일요일이 0"],
          ]}
        />
        <P>
          시 목록은 보기 쉽도록 값을 <C>09:00</C>처럼 표시하지만 표현식에는 시만 들어가고, 분은
          분 필드에서 가져옵니다. 그래서 분 30과 시 <C>*/2</C>는 <C>30 */2 * * *</C>,
          &quot;30분에, 2시간마다&quot;가 되고, 분 0, 시 0, 일 (월중) 1, 월 1월은{" "}
          <C>0 0 1 1 *</C>, &quot;0분에, 오전 12:00에, 매월 1일에, 1월에&quot;가 됩니다.
        </P>
        <P>
          드롭다운은 단일 값, 몇 가지 간격, 두 가지 요일 묶음을 다룹니다. cron 자체는{" "}
          <C>0,30</C> 같은 목록, <C>9-17</C> 같은 범위, 모든 필드의 간격, 월이나 요일 이름도
          받습니다. 이런 문법을 쓰려면 생성된 표현식을 복사해 직접 수정한 다음{" "}
          <ToolLink id="cron-parser" locale="ko">CRON 표현식 파서</ToolLink>에 붙여 넣어 다음
          실행 시각을 확인하세요. 파서 가이드에는 전체 문법 요약표도 있습니다.
        </P>
      </Section>

      <Section title="설명을 올바르게 읽는 법">
        <P>
          설명은 필드별로 만들어져 쉼표로 이어집니다. 일정 시뮬레이터가 아니라 빠른 확인용이지만,
          cron이 작업을 실행할 때 쓰는 규칙을 그대로 따릅니다.
        </P>
        <List>
          <Item>
            <strong>분이 간격이나 <C>*</C>이고 시가 고정되어 있으면 여러 번 실행됩니다.</strong>{" "}
            <C>*/15 9 * * *</C>의 설명은 &quot;15분마다, 오전 9:00부터 오전 9:45까지&quot;이며,
            09:00, 09:15, 09:30, 09:45에 네 번 실행됩니다. <C>* 9 * * *</C>는 &quot;매분, 오전
            9:00부터 오전 9:59까지&quot;로 60번 실행됩니다. 한 번만 실행하려면 분 필드를 숫자로
            설정하세요. 분 0과 시 9는 <C>0 9 * * *</C>, &quot;0분에, 오전 9:00에&quot;가 됩니다.
          </Item>
          <Item>
            <strong>분 간격과 시 간격을 함께 쓰는 경우.</strong> <C>*/15 */2 * * *</C>는
            &quot;15분마다, 2시간마다&quot;로 읽힙니다. 두 간격이 모두 적용되어, 두 시간마다
            돌아오는 시간대 안에서 15분마다 실행됩니다. 즉 00:00부터 00:45까지, 그다음 02:00부터
            02:45까지 실행되는 식입니다.
          </Item>
          <Item>
            <strong>일 (월중)과 요일을 함께 지정하면 둘 중 하나만 맞아도 됩니다.</strong>{" "}
            <C>0 0 15 * 1</C>의 설명은 &quot;0분에, 오전 12:00에, 매월 15일에 또는 월요일에&quot;
            입니다. 표준 cron은 이 작업을 15일<em>과</em> 매주 월요일에 실행합니다. 두 날짜
            필드가 모두 제한되어 있으면 어느 한쪽과 일치하는 날이 해당되기 때문입니다.{" "}
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5) 매뉴얼</Ext>
            에 이 내용이 명시되어 있습니다. 월은 여전히 두 필드 모두를 제한하므로{" "}
            <C>0 9 1 1 1-5</C>는 &quot;0분에, 오전 9:00에, 매월 1일에 또는 평일에, 1월에&quot;로
            읽힙니다. 한쪽 기준으로만 제한하려면 두 날짜 필드 중 하나를 매번으로 두세요.
          </Item>
          <Item>
            <strong>시각은 12시간 형식으로 표시됩니다.</strong> 0시는 오전 12:00(자정), 12시는
            오후 12:00(정오)입니다. 표현식 자체는 항상 24시간제를 사용합니다.
          </Item>
        </List>
        <P>
          확실하지 않다면 표현식을{" "}
          <ToolLink id="cron-parser" locale="ko">파서</ToolLink>나{" "}
          <ToolLink id="crontab-guru" locale="ko">crontab Guru</ToolLink>에 붙여 넣으세요. 실제로
          다가오는 실행 시각을 보여 줍니다.
        </P>
      </Section>

      <Section title="표현식을 사용할 곳">
        <P>
          출력은 Unix cron의 전통적인 5필드 형식이며,{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab 명세
          </Ext>
          에 설명되어 있습니다. 같은 다섯 필드는 대부분의 스케줄러에서 작동하지만 작은 차이가
          있습니다.
        </P>
        <Pre label="crontab -e">{`
# minute hour day-of-month month day-of-week  command
0 9 * * 1-5  /usr/local/bin/backup.sh
`}</Pre>
        <Pre label="GitHub Actions">{`
on:
  schedule:
    - cron: "0 9 * * 1-5"
`}</Pre>
        <Pre label="Kubernetes CronJob">{`
spec:
  schedule: "0 9 * * 1-5"
  timeZone: "Etc/UTC"
`}</Pre>
        <List>
          <Item>
            crontab 줄은 서버의 시간대로 실행됩니다.{" "}
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              GitHub Actions 일정
            </Ext>
            은 항상 UTC로 실행되고, 러너가 바쁘면 늦게 시작될 수 있으며, 5분보다 짧은 간격으로는
            실행되지 않습니다.
          </Item>
          <Item>
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              Kubernetes CronJob
            </Ext>
            은 <C>timeZone</C>을 설정하지 않으면 컨트롤러의 시간대를 사용합니다.
          </Item>
          <Item>
            Quartz와 Spring은 초부터 시작하는 여섯 개 이상의 필드를 기대하므로, 이 도구에서 만든
            5필드 표현식을 쓰려면 앞에 <C>0</C>을 붙여야 합니다. Quartz는 또한 두 날짜 필드 중
            하나에 <C>?</C>를 요구합니다.
          </Item>
        </List>
        <P>
          선택한 시는 스케줄러가 사용하는 시간대로 해석되므로 시간대부터 정하세요. UTC 서버의
          오전 9시는 사무실의 오전 9시가 아닙니다. 계획된 실행 시각을 로그와 비교하기 위해 Unix
          타임스탬프로 바꾸려면{" "}
          <ToolLink id="epoch-converter" locale="ko">Epoch 타임스탬프 변환기</ToolLink>를
          사용하세요.
        </P>
      </Section>

      <Section title="브라우저에서 실행">
        <P>
          표현식과 설명은 드롭다운을 바꿀 때마다 페이지 안의 JavaScript가 만듭니다. 서버로
          전송되거나 저장되는 것은 없으며, 이 도구는 아무것도 예약하거나 실행하지 않습니다. 직접
          사용하는 스케줄러에 붙여 넣을 텍스트를 만들어 줄 뿐입니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "매 평일 오전 9시에 실행되는 cron 표현식은 어떻게 만드나요?",
      answer:
        "매 평일 오전 9시 프리셋을 누르거나, 분을 0, 시를 9, 요일을 평일 (1-5)로 설정하세요. 결과는 0 9 * * 1-5입니다. 이 표현식을 붙여 넣은 스케줄러의 시간대 기준으로 09:00에 실행됩니다.",
    },
    {
      question: "cron 표현식에서 */15는 무슨 뜻인가요?",
      answer:
        "간격 값입니다. 가장 작은 값부터 시작해 해당 필드의 15번째 값마다라는 뜻입니다. 분 필드에서 */15는 다른 필드가 허용하는 모든 시간의 0분, 15분, 30분, 45분에 실행됩니다.",
    },
    {
      question: "작업이 예상보다 더 많은 날에 실행되는 이유는 무엇인가요?",
      answer:
        "일 (월중)과 요일을 모두 설정하면 표준 cron은 둘 중 하나만 일치해도 작업을 실행하며, 설명에도 그렇게 표시됩니다. 0 0 15 * 1은 \"매월 15일에 또는 월요일에\"로 읽히고 15일과 매주 월요일에 실행됩니다. 한쪽 기준으로만 제한하려면 두 필드 중 하나를 매번 (*)으로 두세요.",
    },
    {
      question: "범위나 목록이 들어간 표현식도 만들 수 있나요?",
      answer:
        "드롭다운은 단일 값, 몇 가지 간격 값, 평일 및 주말 묶음을 제공합니다. 0,30 같은 목록이나 9-17 같은 범위를 쓰려면 표현식을 복사해 직접 수정한 뒤 CRON 표현식 파서로 실행 시각을 확인하세요.",
    },
    {
      question: "cron 생성기는 내 시간대를 사용하나요?",
      answer:
        "아니요. cron 표현식에는 자체 시간대가 없습니다. 선택한 시는 작업을 실행하는 시스템의 시간대로 해석되며, GitHub Actions와 많은 서버에서는 UTC입니다.",
    },
  ],
};
