import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Uniswap V2 스왑 가격 및 가격 영향 계산기",
  features: [
    "Uniswap V2 상수곱 공식(x * y = k)으로 풀 리저브에서 스왑 출력 계산",
    "token0 기준 token1의 현물(중간) 가격",
    "수수료와 가격 영향을 별도 값으로 표시",
    "거래로 인한 가격 변동에 대한 비영구적 손실",
    "0.01%, 0.05%, 0.3%, 1% 수수료 등급을 모두 V2 공식에 적용",
  ],
  body: (
    <>
      <Section title="풀 리저브로 스왑 계산하기">
        <P>
          풀의 <strong>Token0 리저브</strong>와 <strong>Token1 리저브</strong>, 팔려는{" "}
          <strong>입력 금액 (Token0)</strong>을 입력하고, <strong>풀 수수료</strong>(0.01%,
          0.05%, 0.3%, 1.0% 중 선택, 처음에는 0.3%가 선택됨)를 고른 뒤{" "}
          <strong>가격 및 출력 계산</strong>을 누르세요. 도구는 다음을 보여 줍니다.
        </P>
        <List>
          <Item>
            <strong>가격 (Token0당 Token1)</strong>: 거래 전의 중간(현물) 가격으로, reserve1 ÷
            reserve0입니다.
          </Item>
          <Item>
            <strong>출력 금액 (Token1)</strong>: 수수료를 뺀 뒤 스왑이 돌려주는 양입니다.
          </Item>
          <Item>
            <strong>수수료 (Token0)</strong>: 풀이 유동성 공급자를 위해 가져가는 입력의 일부로,
            amountIn × fee입니다.
          </Item>
          <Item>
            <strong>가격 영향 (%)</strong>: 수수료를 제외하고 체결 가격이 중간 가격보다 얼마나
            낮은지를 나타냅니다.
          </Item>
          <Item>
            <strong>비영구적 손실 (%)</strong>: 가격이 이 거래 후의 수준에 머문다면 유동성
            공급자가 입게 될 손실입니다.
          </Item>
        </List>
        <P>
          스왑은 항상 token0에서 token1 방향입니다. 반대 방향을 계산하려면 두 리저브를 맞바꾸세요.
          리저브와 금액은 사용자가 정한 단위(보통 토큰 단위)의 일반 숫자이며, 체인에서 아무것도
          읽어 오지 않습니다. 입력을 수정해도 결과는 갱신되지 않으므로 버튼을 다시 누르세요.
          리저브나 금액이 비어 있거나 0 또는 음수이면 메시지 없이 결과가 사라집니다.{" "}
          <strong>계산기 초기화</strong>는 모든 것을 지웁니다. 계산은 네트워크 요청 없이
          브라우저에서 실행됩니다.
        </P>
      </Section>

      <Section title="상수곱 공식">
        <P>
          <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> 풀은 입력에서 수수료를
          뗀 다음, 스왑 전후로 두 리저브의 곱 <C>x * y = k</C>를 일정하게 유지합니다. 도구는 같은
          규칙을, 오직 이 규칙만 적용합니다.
        </P>
        <Pre label="계산식">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          V2 컨트랙트는 0.3% 수수료를 997/1000으로 표현해 정수로 출력을 계산합니다:{" "}
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>. 아래 풀에서는
          두 방식 모두 197.4316 토큰이 나옵니다.
        </P>
        <SubSection title="계산 예시">
          <P>
            리저브가 token0 10,000개와 token1 20,000개일 때, 0.3%로 token0 100개를 스왑하면 가격{" "}
            <C>2.000000</C>, 출력 <C>197.431607</C> token1, 수수료 <C>0.300000</C> token0, 가격
            영향 <C>0.9872</C>%, 비영구적 손실 <C>0.0049</C>%가 나옵니다. 수수료나 슬리피지가
            없다면 token0 100개로 token1 200개를 살 수 있습니다. 모자란 2.57 중 0.60은 수수료(중간
            가격 2 기준 token0 0.3개)이고, 1.97은 곡선을 따른 이동으로 가격 영향이 측정하는 것이
            바로 이것입니다. 풀에 도달한 token0 99.7개는 2가 아니라 1.980257의 가격으로 삽니다.
          </P>
          <P>
            수수료 등급은 가격 영향이 아주 작은 깊은 풀에서 가장 중요합니다. 1,000,000과
            1,000,000으로 이루어진 풀에 1,000을 스왑하면 다음과 같습니다.
          </P>
          <Table head={["풀 수수료", "출력 금액", "수수료 (Token0)", "가격 영향 (%)"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="결과 읽는 법">
        <SubSection title="수수료와 가격 영향은 별개입니다">
          <P>
            수수료는 입력에 부과되며 <strong>수수료 (Token0)</strong>에 표시됩니다. 가격 영향은
            수수료를 제외합니다. 풀에 도달한 입력의 체결 가격, 즉 amountOut ÷ amountInAfterFee를
            중간 가격과 비교합니다. 위의 깊은 풀에서는 수수료가 token0 0.1개에서 10개로 늘어나는
            동안 가격 영향은 모든 등급에서 0.1% 근처에 머뭅니다. 따라서 높은 등급에서 출력이
            줄어드는 것은 가격이 더 크게 움직여서가 아니라 수수료 때문입니다. 중간 가격 대비 총
            비용을 보려면 가격 영향에 수수료 비율을 더하세요. 높은 등급에서는 풀에 도달하는 양이
            조금 줄어들기 때문에 가격 영향 자체는 약간 낮아집니다.
          </P>
        </SubSection>
        <SubSection title="거래로 인한 가격 변동의 비영구적 손실">
          <P>
            스왑 후 풀에는 reserve0 + amountIn(수수료는 풀에 남음)과 reserve1 - amountOut이
            남습니다. 도구는 새 가격과 이전 가격의 비율 r을 구해 표준 공식{" "}
            <C>2 × √r / (1 + r) - 1</C>을 적용하고, 양수 백분율로 표시합니다. 이는 가격이 그
            수준에 머문다고 할 때, 벌어들인 수수료를 고려하기 전 두 토큰을 그냥 보유한 경우 대비
            손실입니다. 작은 거래는 이 값을 거의 움직이지 않지만(위의 깊은 풀에서{" "}
            <C>0.0000</C>%), 1,000과 1,000으로 이루어진 풀에 1,000을 스왑하면 수수료{" "}
            <C>3.000000</C>을 뗀 뒤 <C>499.248873</C>을 돌려주고, 가격 영향은 <C>49.9249</C>%이며,
            가격이 크게 움직여 비영구적 손실이 <C>19.9640</C>%가 됩니다.
          </P>
        </SubSection>
      </Section>

      <Section title="V2 공식만 사용, V3 수수료 등급 제공">
        <P>
          이 계산기는 Uniswap V2 상수곱 공식만 구현합니다. V2 풀은 항상 0.3%를 부과하며,
          0.01%, 0.05%, 1%는{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext>의 수수료
          등급입니다. 수수료를 비교할 수 있도록 제공하지만 같은 V2 공식에 적용됩니다. V3와 V4 풀은
          유동성을 가격 구간에 집중시키고, V4 풀은 스왑을 바꾸는 훅을 실행할 수 있습니다. V3
          스왑이 현재 구간 안에 머무는 동안 풀은 더 큰 &quot;가상&quot; 리저브를 가진 V2 풀처럼
          동작하지만, 도구는 그 유동성이 어디에 있는지 볼 수 없으므로 V3나 V4 풀에서는 결과를
          대략적인 추정치로 여기세요. 정확한 견적이 필요하면 풀의 Quoter 컨트랙트를 호출하거나
          스왑을 시뮬레이션하세요.
        </P>
      </Section>

      <Section title="sqrtPriceX96과 틱에서 V3 가격 읽기">
        <P>
          계산기는 V3 풀 상태를 읽지 않지만, 그 상태를 쓰려면 먼저 가격으로 바꿔야 하는 경우가
          많습니다. V3 풀은 가격의 제곱근을 Q64.96 고정소수점 수로 나타낸 <C>sqrtPriceX96</C>과
          현재 <C>tick</C>을 저장합니다. 둘 다 원시 단위의 token0당 token1을 나타내므로, 토큰
          소수점 자릿수를 따로 적용해야 합니다.
        </P>
        <Pre label="계산식">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          예시: USDC/WETH 풀에서는 주소가 더 작은 USDC(소수점 6자리)가 token0이고, WETH(소수점
          18자리)가 token1입니다. WETH당 2,000 USDC라는 예시 가격에서는 다음과 같습니다.
        </P>
        <Pre label="예시 가격의 USDC/WETH">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          틱 하나는 가격의 0.01% 단계이며, USDC가 token0이므로 틱이 높을수록 WETH의 달러 가격은
          낮아집니다. 이런 풀에 계산기를 쓰려면 먼저 금액을 토큰 단위로 변환하세요. 예를 들어{" "}
          <ToolLink id="token-decimals-converter" locale="ko">토큰 소수점 변환기</ToolLink>를 쓸 수
          있습니다.
        </P>
      </Section>

      <Section title="흔한 실수">
        <List>
          <Item>
            <strong>토큰 순서.</strong> 온체인에서 token0은 인터페이스에 먼저 나열된 토큰이 아니라
            주소가 더 작은 토큰입니다. 각 리저브를 올바른 필드에 넣지 않으면 가격이 뒤집혀
            나옵니다.
          </Item>
          <Item>
            <strong>단위 혼용.</strong> <C>getReserves()</C>는 원시 정수를 반환합니다. 원시 값을
            입력해도 되지만, 그러면 입력 금액도 원시 token0 단위여야 하고 가격과 출력 금액도 원시
            단위로 나옵니다. 가격 영향과 비영구적 손실은 비율이므로 어느 쪽이든 같게 나옵니다.
          </Item>
          <Item>
            <strong>결과를 최소 출력값으로 사용하기.</strong> 도구는 JavaScript 부동소수점 수를
            사용합니다. 추정에는 충분하지만, 실제 스왑의 <C>amountOutMin</C>은 최신 온체인 상태에서
            슬리피지 여유를 두고 정수로 계산하세요.
          </Item>
        </List>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            풀의 시작 가격, 시가총액, FDV를 계획하려면{" "}
            <ToolLink id="token-launch-calculator" locale="ko">토큰 출시 계산기</ToolLink>를
            사용하세요.
          </Item>
          <Item>
            스왑 트랜잭션 자체에 드는 비용을 추정하려면{" "}
            <ToolLink id="gas-estimator" locale="ko">가스 가격 추정기</ToolLink>를 사용하세요.
          </Item>
        </List>
        <P>
          더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">전체 Web3 개발자 도구</PageLink>에서 확인하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Uniswap V2 스왑의 출력은 어떻게 계산되나요?",
      answer:
        "입력에서 수수료를 뗀 다음 amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee)로 계산합니다. 리저브가 10,000과 20,000일 때 0.3%로 100 토큰을 스왑하면 약 197.43 토큰이 나옵니다.",
    },
    {
      question: "가격 영향에 풀 수수료가 포함되나요?",
      answer:
        "아닙니다. 수수료는 token0 수량으로 별도 줄에 표시되고, 가격 영향은 수수료를 뗀 입력의 체결 가격, 즉 amountOut을 amountInAfterFee로 나눈 값을 중간 가격과 비교합니다. 리저브가 10,000과 20,000일 때 0.3%로 100 토큰을 스왑하면 수수료는 token0 0.3개, 가격 영향은 0.9872%입니다.",
    },
    {
      question: "계산기가 Uniswap V3 풀을 지원하나요?",
      answer:
        "아닙니다. V2 수수료 0.3%와 함께 V3 수수료 등급 0.01%, 0.05%, 1%를 제공하지만, 입력한 리저브에 항상 V2 상수곱 공식을 사용합니다. 집중 유동성, 틱, sqrtPriceX96, V4 훅은 모델링하지 않으므로 V3와 V4 풀의 결과는 대략적인 추정치입니다.",
    },
    {
      question: "sqrtPriceX96을 가격으로 어떻게 변환하나요?",
      answer:
        "sqrtPriceX96을 2^96으로 나누고 제곱하면 원시 단위의 token0당 token1이 나오며, 여기에 10^(decimals0 - decimals1)을 곱합니다. USDC/WETH 풀에서 원시 가격 500000000은 USDC당 0.0005 WETH가 되며, 이는 WETH당 2,000 USDC입니다.",
    },
  ],
};
