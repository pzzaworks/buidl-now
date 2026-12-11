import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/token-launch-calculator-guide.test.tsx
// against the rendered tool. All supplies, ETH amounts and prices are example inputs.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "토큰 출시 계산기: 초기 가격, 시가총액, FDV",
  features: [
    "총 공급량과 할당 비율로 유동성 풀에 넣을 토큰 계산",
    "풀에 넣은 ETH와 토큰으로 토큰당 시작 가격 계산",
    "ETH 기준 초기 시가총액과 완전 희석 가치(FDV)",
    "초기 유동성 포지션의 총 가치",
    "풀 할당을 보여 주는 토큰 분배 막대, 0-100%를 벗어나면 경고 표시",
    "선택 입력인 목표 가격과 그 가격으로 풀을 시작하는 데 필요한 ETH",
  ],
  body: (
    <>
      <Section title="토큰 출시 수치 계획하기">
        <P>필드를 채우고 <strong>출시 지표 계산</strong>을 누르세요.</P>
        <List>
          <Item>
            <strong>총 토큰 공급량</strong>: 앞으로 존재하게 될 모든 토큰입니다.
          </Item>
          <Item>
            <strong>유동성 풀 할당 (%)</strong>: 공급량 중 풀에 들어가는 비율입니다. 입력하는 즉시{" "}
            <strong>토큰 분배</strong> 막대가 <C>유동성 풀: 30%</C>, <C>잔여: 70.0%</C>처럼 분배를
            보여 줍니다.
          </Item>
          <Item>
            <strong>유동성에 사용할 ETH 양</strong>: 그 토큰과 페어링할 ETH입니다.
          </Item>
          <Item>
            <strong>원하는 초기 가격 (토큰당 ETH)</strong>: 선택 사항이며, 아래 설명을 참고하세요.
          </Item>
        </List>
        <P>
          결과는 <strong>유동성 풀에 넣을 토큰</strong>, <strong>실제 토큰당 가격 (ETH)</strong>,{" "}
          <strong>초기 시가총액 (ETH)</strong>, <strong>완전 희석 가치 (ETH)</strong>,{" "}
          <strong>LP 토큰 가치 (ETH)</strong>이며, 그 뒤에 사용한 수식과 짧은 출시 체크리스트가
          이어집니다. 필드를 수정해도 결과는 갱신되지 않으니 버튼을 다시 누르세요.{" "}
          <strong>계산기 초기화</strong>는 모든 것을 지웁니다. 모든 값은 ETH 단위입니다. 도구는 ETH
          가격을 가져오지 않으며, 네트워크 요청 없이 브라우저 안에서 실행됩니다.
        </P>
        <SubSection title="원하는 가격은 선택 사항입니다">
          <P>
            <strong>원하는 초기 가격</strong>은 비워 둬도 됩니다. 결과는 이 값에 의존하지 않습니다.
            얻는 가격은 항상 ETH 양을 풀 토큰으로 나눈 값입니다. 목표 가격을 입력하면 결과에{" "}
            <strong>희망 가격에 필요한 ETH</strong>도 표시되며, 이는{" "}
            <C>ETH = target price × tokens for pool</C>로 거꾸로 계산합니다. 예를 들어 풀 토큰
            300,000,000개를 0.00000005 ETH에 맞추려면 <C>15.0000</C> ETH가 필요하고, 15 ETH를
            입력하면 가격이 <C>0.0000000500</C>으로 표시됩니다. 0이나 음수 목표를 넣으면 다음
            메시지가 표시되고 다른 결과는 그대로 남습니다:{" "}
            <C>희망 초기 가격은 양수여야 합니다. 다른 결과는 이 값에 의존하지 않습니다.</C>
          </P>
        </SubSection>
      </Section>

      <Section title="각 수치의 계산 방식">
        <Pre label="수식">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="계산 예시">
          <Table
            head={["공급량", "풀 %", "ETH", "풀 토큰", "가격 (ETH)", "시가총액", "FDV", "LP 가치"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="결과가 전제하는 가정">
        <List>
          <Item>
            <strong>풀 토큰만 유통됩니다.</strong> 시가총액은 풀에 있는 토큰만 세므로 항상 추가한
            ETH와 같습니다. 팀, 판매, 에어드롭 토큰이 출시 시점에 언락된다면 실제 유통 공급량과
            시가총액은 더 높습니다.
          </Item>
          <Item>
            <strong>FDV는 할당 비율에 따라 달라집니다.</strong> FDV는 ETH 양에 100을 곱하고 풀
            비율로 나눈 값입니다. 풀이 30%이면 ETH의 3.33배이고, 100%이면 시가총액과 같습니다. 풀
            비율이 작으면 적은 유동성으로 높은 FDV가 나옵니다.
          </Item>
          <Item>
            <strong>LP 가치는 ETH의 두 배입니다.</strong> 시작 가격에서 풀의 토큰 쪽 가치는 ETH 쪽
            가치와 같습니다. 거래가 시작되면 포지션의 가치는 가격에 따라 움직이고, ETH가 적은 풀은
            거래마다 크게 움직입니다.{" "}
            <ToolLink id="uniswap-price-calculator" locale="ko">Uniswap 가격 계산기</ToolLink>로 이
            준비금에서 특정 거래의 가격 영향을 확인할 수 있습니다.
          </Item>
          <Item>
            <strong>전 구간(full-range) 상수곱 풀.</strong> ETH ÷ 토큰으로 계산한 가격은 Uniswap V2
            방식 풀에 해당합니다. V3나 V4 풀에서는 생성자가 시작 가격을 직접 정하며, 집중 유동성
            포지션은 양쪽이 이 비율일 필요가 없습니다.
          </Item>
        </List>
        <P>
          도구는 산술 계산만 합니다. 공급량, 할당, 가격이 프로젝트에 적절한지는 알려 주지
          않습니다.
        </P>
      </Section>

      <Section title="정밀도와 입력 제한">
        <List>
          <Item>
            <strong>가격은 소수점 이하 10자리입니다.</strong> 매우 싼 토큰은 0으로 반올림됩니다.
            공급량 1,000,000,000,000, 풀 50%, 1 ETH이면 가격은 <C>0.0000000000</C>으로 표시되지만,
            시가총액(<C>1.00</C>)과 FDV(<C>2.00</C>)는 여전히 정확합니다. 더 많은 자릿수가
            필요하면 ETH를 풀 토큰으로 직접 나누세요.
          </Item>
          <Item>
            <strong>풀 토큰은 브라우저의 숫자 형식을 따르며</strong> 소수점 이하 최대 3자리까지
            표시됩니다. 1,000의 33.3333%는 <C>333.333</C>으로 표시됩니다.
          </Item>
          <Item>
            <strong>할당은 0보다 크고 100 이하여야 합니다.</strong> 그렇지 않으면 결과가 나타나지
            않고 분배 막대에 다음 메시지가 표시됩니다:{" "}
            <C>유동성 풀 할당은 0%보다 크고 100% 이하여야 합니다. 막대는 0-100%로 제한됩니다.</C>{" "}
            막대 자체는 그 범위로 제한되므로 101%는 <C>유동성 풀: 100%</C>와{" "}
            <C>잔여: 0.0%</C>로 그려지며, 잔여가 음수로 표시되는 일은 없습니다. 공급량과 ETH는
            양수여야 하며, 그렇지 않으면 결과가 나타나지 않습니다.
          </Item>
        </List>
      </Section>

      <Section title="계획에서 풀까지">
        <P>
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>{" "}
          방식 거래소에서는 새 페어에 처음 유동성을 추가하는 사람이 예치한 두 수량의 비율로 가격을
          정합니다. 페어에 이미 준비금이 있으면 라우터는 대신 기존 비율로 유동성을 추가합니다. 첫
          예치는 <C>sqrt(amount0 × amount1) - 1000</C>개의 LP 토큰을 발행하며,{" "}
          <C>MINIMUM_LIQUIDITY</C> 1,000단위는 영구히 잠깁니다.
        </P>
        <P>
          컨트랙트는 토큰 수량을 원시 정수로 받으므로, 소수점 18자리인 토큰 300,000,000개는{" "}
          <C>300000000</C> 뒤에 0이 18개 붙은 값입니다.{" "}
          <ToolLink id="token-decimals-converter" locale="ko">토큰 소수점 변환기</ToolLink>가 이
          변환을 해 주고, <ToolLink id="gas-estimator" locale="ko">가스 가격 추정기</ToolLink>는
          배포와 유동성 트랜잭션에 쓸 ETH 예산을 세우는 데 도움이 됩니다.
        </P>
        <P>
          더 많은 도구는 <PageLink href="/?category=web3" locale="ko">모든 Web3 개발자 도구</PageLink>를
          참고하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "유동성 풀에서 토큰의 시작 가격은 어떻게 정해지나요?",
      answer:
        "Uniswap V2 같은 상수곱 풀에서는 첫 유동성이 가격을 정합니다. 가격은 예치한 ETH를 예치한 토큰으로 나눈 값입니다. 10 ETH와 토큰 300,000,000개라면 토큰당 약 0.0000000333 ETH입니다.",
    },
    {
      question: "초기 시가총액이 왜 항상 ETH 양과 같나요?",
      answer:
        "계산기는 출시 시점에 풀에 있는 토큰만 유통된다고 가정합니다. 시가총액은 그 토큰 수에 가격을 곱한 값이고, 가격은 ETH를 같은 토큰 수로 나눈 값이므로 결과는 ETH 양이 됩니다. 다른 토큰이 출시 시점에 언락된다면 실제 시가총액은 더 높습니다.",
    },
    {
      question: "여기서 시가총액과 FDV의 차이는 무엇인가요?",
      answer:
        "시가총액은 풀 토큰만 세고, 완전 희석 가치는 같은 가격으로 전체 공급량을 셉니다. 공급량의 30%가 풀에 있으면 FDV는 100 / 30, 즉 시가총액의 약 3.33배입니다.",
    },
    {
      question: "원하는 초기 가격을 입력하면 결과가 바뀌나요?",
      answer:
        "아니요. 선택 사항이며, 표시되는 가격은 항상 ETH 양을 풀 토큰으로 나눈 값입니다. 입력하면 계산기가 그 가격으로 시작하는 데 필요한 ETH도 보여 주는데, 이는 목표 가격에 풀 토큰을 곱한 값입니다. 풀 토큰 300,000,000개를 0.00000005 ETH로 맞추려면 15 ETH가 필요합니다.",
    },
  ],
};
