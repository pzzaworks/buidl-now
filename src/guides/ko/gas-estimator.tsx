import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["ETH 전송 (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["ERC20 전송 (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["DEX 스왑 (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["컨트랙트 상호작용 (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Ethereum 가스 수수료 계산기",
  features: [
    "가스 한도, 가스 가격, ETH 가격으로 트랜잭션 수수료를 gwei, ETH, USD로 계산",
    "ETH 전송, ERC-20 전송, DEX 스왑, NFT 전송, 컨트랙트 호출용 가스 한도 프리셋",
    "10, 20, 50, 100 gwei 가스 가격 프리셋",
    "선택 입력 가능한 커스텀 가스 한도",
    "정확한 bigint 연산으로 아주 작은 L2 수수료도 0으로 표시되지 않음",
    "입력하는 즉시 결과 갱신",
  ],
  body: (
    <>
      <Section title="트랜잭션 수수료 추정하기">
        <P>트랜잭션 유형을 고르고 가스 가격과 ETH 가격을 입력한 뒤 결과를 확인하세요.</P>
        <List ordered>
          <Item>
            <strong>트랜잭션 유형</strong>은 일반적인 가스 한도를 정합니다.{" "}
            <strong>ETH 전송</strong>은 21,000, <strong>ERC20 전송</strong>은 65,000,{" "}
            <strong>NFT 전송</strong>은 100,000, <strong>DEX 스왑</strong>은 150,000,{" "}
            <strong>컨트랙트 상호작용</strong>은 200,000입니다.
          </Item>
          <Item>
            <strong>가스 가격 (Gwei)</strong>는 가스 단위당 가격입니다. 아래 버튼을 누르면{" "}
            <strong>낮음</strong>(10), <strong>보통</strong>(20), <strong>높음</strong>(50),{" "}
            <strong>매우 높음</strong>(100)이 입력됩니다.
          </Item>
          <Item>
            <strong>ETH 가격 (USD)</strong>는 수수료를 달러로 환산합니다.
          </Item>
          <Item>
            <strong>커스텀 가스 한도 (선택 사항)</strong>는 <C>eth_estimateGas</C>나 과거
            트랜잭션 등으로 실제 수치를 알고 있을 때 프리셋 한도를 대체합니다. 플레이스홀더에는{" "}
            <C>기본값: 21,000</C>처럼 대체되는 프리셋 값이 표시됩니다.
          </Item>
        </List>
        <P>
          <strong>가스 한도</strong>, <strong>총 Gwei</strong>, <strong>총 ETH</strong>,{" "}
          <strong>총 USD</strong>는 입력하는 즉시 갱신됩니다. <strong>초기화</strong>를 누르면
          커스텀 한도 없이 20 gwei, $2,500의 ETH 전송으로 돌아갑니다.
        </P>
        <P>
          도구는 아무것도 조회하지 않습니다. 가스 가격과 ETH 가격은 직접 입력하는 숫자이며,
          시작값인 20 gwei와 $2,500은 기본값일 뿐 현재 네트워크나 시장 데이터가 아닙니다. 계산은
          네트워크 요청 없이 브라우저에서 실행됩니다.
        </P>
      </Section>

      <Section title="수수료 계산 방식">
        <Pre label="공식">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="계산 예시">
          <P>다음 예시 입력값에 대해 도구는 이렇게 표시합니다.</P>
          <Table
            head={["트랜잭션 유형", "Gwei", "ETH 가격", "총 Gwei", "총 ETH", "총 USD"]}
            rows={exampleRows}
          />
          <P>
            20 gwei에서 일반 ETH 전송의 비용은 ETH 가격과 상관없이 420,000 gwei, 즉 0.00042
            ETH입니다. 입력한 ETH 가격에 영향을 받는 것은 달러 열뿐입니다.
          </P>
        </SubSection>
      </Section>

      <Section title="EIP-1559에서의 가스 가격">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext> 이후로 트랜잭션은
          가스 가격 하나를 정하지 않습니다. 대신 <C>maxFeePerGas</C>와{" "}
          <C>maxPriorityFeePerGas</C>를 정하며, 실제로 지불하는 가스당 가격은 블록의 기본
          수수료(base fee)에 우선순위 수수료(팁)를 더한 값이고 <C>maxFeePerGas</C>를 넘지
          않습니다. 기본 수수료는 소각되고 팁은 블록 제안자에게 갑니다.
        </P>
        <P>
          이 도구에는 <strong>가스 가격 (Gwei)</strong> 필드가 하나뿐입니다. 트랜잭션에 실제로
          들 비용을 추정하려면 기본 수수료에 지불할 팁을 더한 값을 입력하세요. 최대로 들 수 있는
          비용을 보려면 <C>maxFeePerGas</C>를 입력하세요.{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">ethereum.org의 가스 페이지</Ext>
          에서 수수료 시장을 더 자세히 설명합니다.
        </P>
        <SubSection title="가스 한도와 실제 사용 가스">
          <P>
            지불하는 금액은 한도가 아니라 트랜잭션이 실제로 사용한 가스에 대한 것이며, 쓰지 않은
            부분은 청구되지 않습니다. 한도는 쓸 수 있는 양의 상한일 뿐이고, 가스가 바닥난
            트랜잭션은 revert되면서도 이미 사용한 가스는 지불합니다. 도구는 한도를 곱해
            계산하므로, 커스텀 한도를 넉넉하게 잡으면 예상 수수료가 아니라 상한값이 표시됩니다.
          </P>
          <P>
            고정된 값은 코드가 없는 주소로 보내는 일반 ETH 전송의 21,000 가스뿐입니다. 나머지
            프리셋은 대략적인 일반값입니다. 실제 ERC-20 전송, 스왑, NFT 전송은 컨트랙트, 경로,
            스토리지 상태에 따라 더 많이 또는 더 적게 씁니다. 새 보유자에게 처음 전송할 때처럼
            0이던 스토리지 슬롯에 값을 쓰는 것은 이미 값이 있는 슬롯을 갱신하는 것보다 비쌉니다.
          </P>
        </SubSection>
      </Section>

      <Section title="정밀도와 제한 사항">
        <List>
          <Item>
            <strong>모든 합계는 wei 단위의 정확한 수수료에서 나옵니다.</strong> 도구는 viem의{" "}
            <C>parseGwei</C>처럼 가스 한도와 가스 가격을 <C>bigint</C> wei로 곱하고, 화면에
            표시할 숫자를 포맷할 때만 반올림합니다. 따라서 ETH 합계와 USD 합계는 항상 같은 금액을
            나타냅니다. 0.5 gwei에서 전송은 <C>0.0000105</C> ETH로 표시되고, $2,500 기준으로는
            $0.02625이며 <C>$0.03</C>으로 표시됩니다.
          </Item>
          <Item>
            <strong>총 ETH는 정확합니다.</strong> wei 단위까지 모든 자릿수를 보여 주므로, L2에서
            흔한 아주 낮은 가스 가격도 반올림으로 사라지지 않습니다. 0.1 gwei에서 전송은 2,100
            gwei로 <C>0.0000021</C> ETH가 표시되고, 0.001 gwei에서는 <C>0.000000021</C> ETH가
            표시됩니다.
          </Item>
          <Item>
            <strong>총 USD는 센트 단위로, 1센트 미만이면 유효 숫자 3자리로 반올림됩니다.</strong>{" "}
            $2,000에서 0.1 gwei 전송은 $0.00이 아니라 <C>$0.0042</C>로, $2,500에서 0.001 gwei
            전송은 <C>$0.0000525</C>로 표시됩니다. 1센트 이상의 금액은 소수점 둘째 자리에서
            사사오입합니다.
          </Item>
          <Item>
            <strong>총 Gwei는 모든 소수 자릿수를 유지하며</strong>, 브라우저의 숫자 형식에 따라
            천 단위 구분 기호가 붙습니다. 0.123456 gwei × 21,000은 영어 환경에서{" "}
            <C>2,592.576</C>으로 표시됩니다. 소수점 이하 9자리를 넘는 가스 가격은{" "}
            <C>parseGwei</C>와 마찬가지로 가장 가까운 wei로 반올림됩니다.
          </Item>
          <Item>
            <strong>커스텀 가스 한도는 정수입니다.</strong> 소수점 이하는 잘리며(
            <C>21000.9</C>는 21,000으로 사용), 비어 있거나 0 또는 음수인 값은 프리셋으로
            돌아갑니다.
          </Item>
          <Item>
            <strong>비어 있는 가격은 0으로 취급됩니다.</strong> 가스 가격이나 ETH 가격을 지우면
            오류가 아니라 합계 0이 표시됩니다. 음수이거나 형식이 잘못된 가격도 0으로 취급됩니다.
          </Item>
          <Item>
            <strong>L1 데이터 수수료는 포함되지 않습니다.</strong> Optimism, Arbitrum, Base 같은
            롤업은 L2 실행 가스에 더해 트랜잭션 데이터를 Ethereum에 게시하는 비용도 청구합니다.
            도구는 가스에 가스 가격을 곱한 값만 계산합니다.
          </Item>
        </List>
      </Section>

      <Section title="코드로 실제 값 얻기">
        <P>
          정확한 추정값이 필요하면 호출에 필요한 가스와 현재 수수료 제안값을 노드에 물어보세요.{" "}
          <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext>을 쓰면
          다음과 같습니다.
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          Foundry에서는 <C>cast gas-price</C>와 <C>cast base-fee</C>가 현재 가격을 읽고,{" "}
          <C>cast estimate</C>가 호출에 쓰일 가스를 반환합니다. 이 숫자들을 도구에 붙여넣으면
          ETH와 USD로 환산할 수 있습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            가스 가격이나 수수료를 wei, gwei, ETH 사이에서 변환하려면{" "}
            <ToolLink id="eth-unit-converter" locale="ko">ETH 단위 변환기</ToolLink>를 사용하세요.
          </Item>
          <Item>
            서명된 트랜잭션의 가스 한도와 수수료 필드를 읽으려면{" "}
            <ToolLink id="transaction-decoder" locale="ko">트랜잭션 디코더</ToolLink>를 사용하세요.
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
      question: "Ethereum 트랜잭션 수수료는 어떻게 계산되나요?",
      answer:
        "트랜잭션이 사용한 가스에 가스당 가격을 곱합니다. 20 gwei에서 21,000 가스를 쓰는 일반 ETH 전송의 비용은 420,000 gwei, 즉 0.00042 ETH입니다. EIP-1559에서 가스당 가격은 기본 수수료에 우선순위 수수료를 더한 값입니다.",
    },
    {
      question: "ETH 전송에는 가스가 얼마나 드나요?",
      answer:
        "코드가 없는 주소로 보내는 일반 ETH 전송은 정확히 21,000 가스를 사용합니다. 컨트랙트로의 전송, ERC-20 전송, 스왑은 더 많이 사용하며, 그 양은 컨트랙트에 따라 다릅니다.",
    },
    {
      question: "이 가스 추정기는 실시간 가스 가격이나 ETH 가격을 사용하나요?",
      answer:
        "아닙니다. 가스 가격과 ETH 가격은 직접 입력합니다. 기본값인 20 gwei와 2,500 USD는 시작값일 뿐입니다. 도구는 네트워크 요청을 보내지 않습니다.",
    },
    {
      question: "가스 한도 전체를 지불하나요?",
      answer:
        "아닙니다. 실제로 사용한 가스만 지불하며, 한도의 나머지는 청구되지 않습니다. 트랜잭션의 가스가 바닥나면 revert되지만 그때까지 소비한 가스는 지불합니다.",
    },
  ],
};
