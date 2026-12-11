import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "블록 번호 ↔ 타임스탬프 변환기",
  features: [
    "블록 번호의 타임스탬프 추정",
    "Unix 타임스탬프나 날짜에 해당하는 블록 번호 추정",
    "Ethereum, Polygon, BSC, Arbitrum, Optimism의 블록 타임 지원",
    "체인별 최근 내장 기준 블록 또는 직접 입력한 기준점 사용",
    "천 단위 구분 기호가 들어간 숫자 입력 가능",
    "선택한 체인의 하루당 블록 수 표시",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="블록의 시각 또는 시각의 블록 추정하기">
        <P>
          <strong>체인 선택</strong>에서 체인을 고른 다음 모드를 선택하세요:{" "}
          <strong>블록 → 타임스탬프</strong> 또는 <strong>타임스탬프 → 블록</strong>.{" "}
          <strong>블록 번호</strong>(또는 <strong>대상 타임스탬프 (Unix)</strong>나{" "}
          <strong>대상 날짜</strong>)를 입력하고 <strong>변환</strong>을 누르면 됩니다. 결과에는
          추정한 블록 또는 Unix 타임스탬프, 브라우저 시간대 기준의 날짜와 그 아래의 ISO 8601 UTC
          형식, 하루당 블록 수, 계산에 사용한 블록 타임이 표시됩니다.
        </P>
        <P>
          이 도구는 체인에 조회하지 않습니다. 체인별로 고정된 블록 타임에 기준점(타임스탬프를
          알고 있는 블록)으로부터의 거리를 곱해 계산합니다.
        </P>
        <Pre label="계산식">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          <strong>기준 블록</strong>과 <strong>기준 타임스탬프</strong>를{" "}
          비워 두면, 도구는 헤더 타임스탬프가 내장된 선택 체인의 최근 블록을 사용하고 결과 아래의
          안내문에 그 블록을 표시합니다. 직접 정한 기준을 쓰려면 두 필드를 모두 채우세요. 한
          필드만 채우면 오류가 납니다.
        </P>
        <Table
          caption="블록 타임과 내장 기준"
          head={["체인", "사용하는 블록 타임", "하루당 블록 수", "내장 기준"]}
          rows={[
            ["Ethereum", "12 s", "7,200", "블록 26,600,000, 타임스탬프 1796908139"],
            ["Polygon", "1.5 s", "57,600", "블록 98,800,000, 타임스탬프 1796905507"],
            ["BSC", "0.45 s", "192,000", "블록 138,000,000, 타임스탬프 1796666834"],
            ["Arbitrum", "0.25 s", "345,600", "블록 530,000,000, 타임스탬프 1796360537"],
            ["Optimism", "2 s", "43,200", "블록 160,000,000, 타임스탬프 1795598777"],
          ]}
        />
        <P>
          숫자 필드는 천 단위 구분 기호를 받으므로 <C>20,000,000</C>, <C>20_000_000</C>,{" "}
          <C>20 000 000</C>은 모두 블록 20,000,000을 뜻합니다. 그 밖에 <C>20abc</C>나{" "}
          <C>1,0000</C>처럼 정수가 아닌 값은 오류와 함께 거부됩니다. 체인이나 모드를 바꾸면
          결과는 지워지지만 기준점을 포함해 입력한 내용은 그대로 남습니다. 모든 계산은
          브라우저에서 이루어지며, 입력한 내용은 어디에도 전송되지 않습니다.
        </P>
      </Section>

      <Section title="계산 예시와 오차의 크기">
        <P>
          Ethereum 블록 20,000,000의 헤더 타임스탬프는 <C>1717281407</C>입니다. 이 블록을
          기준으로 삼으면 블록 21,000,000은 다음과 같이 계산됩니다.
        </P>
        <Pre label="블록 → 타임스탬프, Ethereum">{`
기준 블록        20000000
기준 타임스탬프  1717281407
블록 번호        21000000

Unix 타임스탬프  1729281407
ISO:             2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          블록 21,000,000의 실제 타임스탬프는 <C>1729345547</C>로, 64,140초(거의 18시간) 더
          늦습니다. Ethereum에는 12초마다 슬롯이 있지만 블록이 생성되지 않는 슬롯도 있어서, 블록
          100만 개가 만들어지는 데는 1,200만 초보다 오래 걸립니다. 반대 방향으로 실제 타임스탬프{" "}
          <C>1729345547</C>를 변환하면 21,000,000이 아니라 블록 <C>21,005,345</C>가 나옵니다.
        </P>
        <P>
          오차는 기준점과의 거리가 멀수록 커집니다. 기준 필드를 비워 두면 같은 타임스탬프가 내장
          블록 26,600,000에서 거꾸로 계산되어 블록 <C>20,969,784</C>가 나오고, 블록
          18,000,000은 <C>1693708139</C>(2023-09-03T02:28:59Z)로 계산되어 실제 타임스탬프{" "}
          <C>1693066895</C>보다 641,244초(약 7.4일) 늦습니다. 오래된 블록이라면 목표에 가까운
          기준을 입력하세요. 체인마다 고유한 이유로 생기는 오차도 있습니다.
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong>은 고정된 주기가 아니라 트랜잭션이 들어올 때 블록을
            생성하므로, 0.25초는 대략적인 평균일 뿐입니다. Arbitrum의{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              블록 번호와 시간 문서
            </Ext>
            에는 그곳에서 컨트랙트 안의 <C>block.number</C>가 왜 Ethereum 블록 번호를 반환하는지도
            설명되어 있습니다.
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong>과 <strong>Polygon</strong>은 과거 하드 포크에서
            블록 간격을 줄였습니다(BSC는 3초, Polygon은 약 2초에서 시작). 따라서 현재 블록 타임은
            오래된 블록에는 맞지 않습니다. 목표에 가까운 기준점을 사용하세요.
          </Item>
          <Item>
            The Merge(블록 15,537,394) 이전의 <strong>Ethereum</strong>은 평균 약 13초 간격의
            작업 증명 블록을 생성했습니다. 기준을 목표와 같은 쪽(그 블록의 이전 또는 이후)에
            두세요.
          </Item>
        </List>
      </Section>

      <Section title="흔한 실수">
        <List>
          <Item>
            <strong>그 시점의 블록 없이 현재 시각 사용 누르기.</strong>{" "}
            <strong>현재 시각 사용</strong>은 기준 타임스탬프만 현재 시각으로 채웁니다. 기준
            블록에는 그 순간 체인의 최신 블록 번호를 익스플로러나 노드에서 가져와 넣어야 합니다.
            두 필드 중 하나만 채워져 있으면 도구가 나머지를 요청합니다.
          </Item>
          <Item>
            <strong>초 대신 밀리초 입력하기.</strong> 블록 타임스탬프는 Unix 초 단위이며 현재
            날짜라면 10자리입니다. JavaScript의 <C>Date.now()</C>에서 나온 13자리 값은 밀리초
            단위입니다.
          </Item>
          <Item>
            <strong>다른 체인의 기준 사용하기.</strong> 기준점은 <strong>체인 선택</strong>에서
            고른 체인의 것이어야 합니다. 한 체인의 블록 번호는 다른 체인에서 아무 의미가 없습니다.
          </Item>
        </List>
        <P>
          <strong>대상 날짜</strong>는 UTC 자정으로 해석됩니다. <C>2024-10-19</C>는{" "}
          <C>1729296000</C>이 되며, 위의 블록 20,000,000 기준으로 변환하면 블록{" "}
          <C>21,001,216</C>이 나옵니다. 블록 추정값은 내림 처리되며, 체인의 첫 블록보다 이전
          시각은 거부됩니다.
        </P>
      </Section>

      <Section title="정확한 값 얻기">
        <P>
          모든 블록 헤더에는 자체 타임스탬프가 저장되어 있으므로, 추정값이 아닌 실제 값이
          필요하다면 노드에 물어보세요.{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          JSON-RPC 메서드는 이 값을 16진수로 반환하며,{" "}
          <Ext href="https://getfoundry.sh/cast/overview">Foundry의 cast</Ext>에는 양방향
          변환 명령이 있습니다.
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          그래도 추정값은 계획을 세울 때 유용합니다. 예를 들어 2일짜리 타임락이 몇 블록에
          해당하는지, 특정 블록에서 끝나는 거버넌스 투표가 대략 언제 마감되는지 알 수 있습니다.
          Unix 결과를 다른 형식으로 바꾸려면{" "}
          <ToolLink id="epoch-converter" locale="ko">Unix 타임스탬프 변환기</ToolLink>를
          사용하세요. 초 단위로 지정하는 지연이라면{" "}
          <ToolLink id="timelock-transaction-builder" locale="ko">타임락 트랜잭션 빌더</ToolLink>로
          예약 호출을 준비할 수 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum 블록 번호를 날짜로 어떻게 변환하나요?",
      answer:
        "정확한 값이 필요하면 블록 헤더를 읽으세요. eth_getBlockByNumber가 타임스탬프를 Unix 초 단위로 반환합니다. 추정값이면 이 변환기에 블록을 입력하세요. 내장된 최근 블록이나 직접 입력한 기준 블록과 타임스탬프에서부터 Ethereum 기준 블록당 12초씩 더해 계산합니다.",
    },
    {
      question: "하루에 블록이 몇 개 생성되나요?",
      answer:
        "이 도구가 사용하는 블록 타임 기준으로 Ethereum은 7,200개(12초), Polygon은 57,600개(1.5초), BSC는 192,000개(0.45초), Arbitrum은 345,600개(0.25초), Optimism은 43,200개(2초)입니다. Ethereum은 일부 슬롯을 놓치고 Arbitrum은 필요할 때 블록을 만들기 때문에 실제 개수는 다릅니다.",
    },
    {
      question: "추정값이 블록 익스플로러와 다른 이유는 무엇인가요?",
      answer:
        "도구는 모든 블록이 정확히 체인의 블록 타임만큼 걸린다고 가정합니다. 실제 체인은 슬롯을 건너뛰거나, 블록을 불규칙하게 생성하거나, 하드 포크에서 블록 타임을 바꿨기 때문에 기준 블록과의 거리가 멀수록 오차가 커집니다. Ethereum에서 블록 20,000,000부터 21,000,000까지의 추정값은 약 18시간 이릅니다.",
    },
    {
      question: "기준 블록이 꼭 필요한가요?",
      answer:
        "아닙니다. 기준 블록이 없으면 도구는 헤더 타임스탬프를 알고 있는 선택 체인의 최근 블록에서부터 계산합니다. 그 블록에서 먼 블록이나 날짜라면, 목표에 가까운 기준 블록과 그 타임스탬프를 입력해야 더 나은 추정값을 얻을 수 있습니다.",
    },
    {
      question: "변환기가 RPC 노드를 호출하나요?",
      answer:
        "아닙니다. 고정된 블록 타임과 내장되거나 입력한 기준점으로 브라우저에서 계산만 하며, 네트워크로 아무것도 보내지 않습니다.",
    },
  ],
};
