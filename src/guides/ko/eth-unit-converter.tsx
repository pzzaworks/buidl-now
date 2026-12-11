import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "1 이더"],
  ["0.01", "10000000", "10000000000000000", "소액 송금"],
  ["0.00000002", "20", "20000000000", "20 gwei의 가스 가격"],
  ["0.000021", "21000", "21000000000000", "1 gwei에서 가스 21,000, 즉 일반 송금의 수수료"],
  ["0.000000000000000001", "0.000000001", "1", "존재하는 가장 작은 금액"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "ETH 단위 변환기: Wei, Gwei, Ether",
  features: [
    "입력하는 즉시 wei, gwei, ETH를 양방향으로 변환",
    "부동소수점 반올림 없이 bigint 값으로 정확한 정수 연산",
    "엄격한 입력 검사: 유효하지 않은 값과 1 wei보다 작은 소수는 오류 표시",
    "상한 없음, uint256 최댓값과 그 이상까지 지원",
    "필드마다 복사 버튼과 초기화 버튼",
  ],
  body: (
    <>
      <Section title="wei, gwei, ETH 변환하기">
        <P>
          변환기에는 <strong>Wei</strong>, <strong>Gwei (Shannon)</strong>,{" "}
          <strong>ETH (Ether)</strong>의 세 필드가 있습니다. 아무 필드에나 금액을 입력하면 키를
          누를 때마다 나머지 두 필드가 갱신되며, 변환 버튼은 따로 없습니다. 각 필드에는 복사
          버튼이 있고, <strong>초기화</strong>를 누르면 세 필드가 모두 <C>0</C>으로 돌아갑니다.
          필드를 비워도 같은 결과가 됩니다.
        </P>
        <P>
          계산에는 소수점 18자리와 9자리로 설정한 viem의 <C>parseUnits</C>(<C>parseEther</C>와{" "}
          <C>parseGwei</C>가 하는 일)와, wei 단위의 <C>bigint</C> 정수로 동작하는{" "}
          <C>formatEther</C>, <C>formatGwei</C>를 사용합니다. 입력을 먼저 검사하므로 viem이
          반올림할 일이 없습니다. 결과는 크기와 상관없이 정확하며 부동소수점 오차가 생기지
          않습니다. 모든 작업은 네트워크 요청 없이 브라우저에서 실행됩니다.
        </P>
      </Section>

      <Section title="Ethereum 단위">
        <P>
          wei는 이더의 가장 작은 단위이자 프로토콜이 아는 유일한 단위입니다. 잔액, 값, 수수료는
          모두 wei 단위의 정수로 저장됩니다. gwei와 이더는 표시용 단위로,{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>
          에 10의 거듭제곱으로 정의되어 있습니다.
        </P>
        <Table
          head={["단위", "wei 기준", "ETH 기준", "주요 용도"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "트랜잭션, 컨트랙트, RPC 응답의 원시 값"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "가스 가격과 수수료"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "사람에게 보여 주는 잔액과 금액"],
          ]}
        />
        <P>
          szabo(10^12 wei)와 finney(10^15 wei) 같은 옛 이름도 있지만 요즘은 거의 쓰이지 않으며,
          이 도구는 위의 세 단위만 제공합니다.
        </P>
        <SubSection title="자주 쓰는 변환">
          <P>한 열의 값을 아무거나 입력하면 도구가 나머지 두 열을 채웁니다.</P>
          <Table head={["ETH", "Gwei", "Wei", "의미"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="필드에 입력할 수 있는 값">
        <List>
          <Item>
            <strong>0 이상의 일반 십진수.</strong> ETH와 Gwei 필드는 숫자와 최대 하나의 점을
            받으며, 입력 중인 <C>1.</C>이나 <C>.5</C> 같은 불완전한 값도 받습니다. Wei 필드는
            1 wei보다 작은 단위가 없으므로 숫자만 받습니다.
          </Item>
          <Item>
            <strong>유효하지 않은 입력은 오류를 표시합니다.</strong> 지수 표기(<C>1e18</C>),
            천 단위 구분 기호나 소수점 쉼표(<C>1,5</C>), 마이너스 기호(<C>-0.5</C>), 앞쪽 공백이
            있으면 입력한 텍스트는 필드에 그대로 남고, 유효하지 않다고 표시되며 그 아래에{" "}
            <C>숫자와 소수점 하나까지만 사용한 0 이상의 십진수를 입력하세요.</C>가 나타납니다.
            값이 다시 유효해질 때까지 나머지 두 필드는 비워집니다. Wei 필드에서 점, 부호,{" "}
            <C>0x</C> hex를 입력하면 <C>Wei는 숫자만 사용한 0 이상의 정수여야 합니다.</C>가
            표시됩니다. RPC 응답의 hex 값을 변환하려면 먼저{" "}
            <ToolLink id="number-base" locale="ko">
              진법 변환기
            </ToolLink>
            로 십진수로 바꾸세요.
          </Item>
          <Item>
            <strong>소수 자릿수가 너무 많으면 반올림하지 않고 오류를 냅니다.</strong> ETH는
            소수점 이하 18자리, gwei는 9자리까지이며 1 wei보다 작은 단위는 없습니다.{" "}
            <C>0.0000000000000000015</C> ETH(19자리)를 입력하면 도구는 결과 대신{" "}
            <C>소수 자릿수가 너무 많습니다. ETH은(는) 최대 18자리입니다. 더 작은 금액은 wei로 표현할 수 없습니다.</C>
            를 보여 줍니다. <C>0.0000000005</C> gwei를 입력하면 Gwei에 대해 최대 9자리로 같은
            메시지가 나옵니다. viem의 <C>parseEther</C>와 <C>parseGwei</C>라면 이 값들을 아무
            경고 없이 2 wei와 1 wei로 반올림합니다. 끝의 0은 세지 않으므로{" "}
            <C>1.0000000000</C> gwei는 <C>1000000000</C> wei입니다.
          </Item>
          <Item>
            <strong>상한이 없습니다.</strong> 가장 큰 <C>uint256</C>인 2^256 - 1 wei도 한 자리도
            잃지 않고{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C>{" "}
            ETH로 변환됩니다.
          </Item>
        </List>
      </Section>

      <Section title="wei 계산에 부동소수점이 아니라 정수가 필요한 이유">
        <P>
          JavaScript의 <C>number</C>는 64비트 부동소수점입니다. 정수를 정확하게 담을 수 있는 것은
          2^53 - 1(<C>9007199254740991</C>)까지이며, 이는 wei로 약 0.009 ETH입니다. 그보다 크면
          자릿수가 손실됩니다. <C>Number(&quot;1000000000000000001&quot;)</C>은{" "}
          <C>1000000000000000000</C>이 됩니다. 십진 소수도 정확하지 않으므로, 먼저 곱한 뒤
          변환하면 wei 금액이 틀어집니다.
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          금액은 입력과 표시에는 문자열로, 그 밖의 모든 곳에서는 <C>bigint</C>(Solidity에서는{" "}
          <C>uint256</C>)로 다루세요. 이 변환기도 이 방식을 따르므로 출력을 트랜잭션이나
          테스트에 그대로 붙여 넣어도 안전합니다.
        </P>
      </Section>

      <Section title="코드에서 단위 변환하기">
        <P>
          <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext>으로 도구와 같은 변환을
          하는 방법입니다.
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity에는 숫자 리터럴에 쓰는{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            이더 단위 접미사
          </Ext>
          가 있습니다. <C>1 ether == 1e18</C>, <C>1 gwei == 1e9</C>, <C>1 wei == 1</C>입니다.{" "}
          <C>finney</C>와 <C>szabo</C> 접미사는 Solidity 0.7.0에서 제거되었습니다. Foundry에서는{" "}
          <C>cast to-wei 0.01 ether</C>와 <C>cast from-wei 21000000000000</C>으로 명령줄에서 같은
          변환을 할 수 있습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            ERC-20 토큰은 자체 소수 자릿수를 가지며 18이 아닌 경우가 많습니다(USDC는 6). 이런
            토큰에는{" "}
            <ToolLink id="token-decimals-converter" locale="ko">
              토큰 소수점 변환기
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            gwei 단위의 가스 가격을 ETH와 USD 수수료로 바꾸려면{" "}
            <ToolLink id="gas-estimator" locale="ko">
              가스 가격 추정기
            </ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            원시 트랜잭션에서 hex <C>value</C>나 <C>gasPrice</C>를 읽으려면{" "}
            <ToolLink id="transaction-decoder" locale="ko">
              트랜잭션 디코더
            </ToolLink>
            나{" "}
            <ToolLink id="number-base" locale="ko">
              진법 변환기
            </ToolLink>
            를 사용하세요.
          </Item>
        </List>
        <P>
          더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">
            모든 Web3 개발자 도구
          </PageLink>
          에서 확인하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "1 ETH는 몇 wei인가요?",
      answer:
        "1 ETH는 10^18 wei, 즉 1,000,000,000,000,000,000 wei입니다. wei는 이더의 가장 작은 단위이며, 온체인의 모든 금액은 wei 단위의 정수로 저장됩니다.",
    },
    {
      question: "1 ETH는 몇 gwei인가요?",
      answer:
        "1 ETH는 10^9 gwei, 즉 1,000,000,000 gwei이고, 1 gwei는 10^9 wei입니다. gwei는 가스 가격을 표시할 때 주로 쓰는 단위입니다.",
    },
    {
      question: "단위가 허용하는 것보다 소수 자릿수를 더 많이 입력하면 어떻게 되나요?",
      answer:
        "1 wei보다 작은 단위는 존재하지 않으므로 변환기는 반올림하지 않고 오류를 표시합니다. ETH는 소수점 이하 최대 18자리, gwei는 최대 9자리까지 허용하므로 0.0000000000000000015 ETH나 0.0000000005 gwei는 거부됩니다. viem의 parseEther와 parseGwei라면 이 값을 2 wei와 1 wei로 반올림합니다.",
    },
    {
      question: "이 변환기를 ERC-20 토큰에 쓸 수 있나요?",
      answer:
        "DAI나 WETH처럼 소수 자릿수가 18인 토큰에만 쓸 수 있습니다. USDC(6자리)나 WBTC(8자리) 같은 토큰에는 토큰 소수점 변환기처럼 소수 자릿수를 설정할 수 있는 변환기가 필요합니다.",
    },
  ],
};
