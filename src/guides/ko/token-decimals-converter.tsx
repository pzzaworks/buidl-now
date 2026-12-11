import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "토큰 소수점 변환기: 사람이 읽는 금액을 Raw 단위로",
  features: [
    "사람이 읽는 토큰 금액을 Raw 정수 단위로 변환",
    "Raw 단위를 다시 사람이 읽는 금액으로 변환",
    "0부터 77까지 모든 소수 자릿수 지원",
    "viem의 parseUnits와 formatUnits를 사용한 정확한 bigint 변환, 부동소수점 없음",
    "잘못된 입력과 토큰보다 많은 소수 자릿수에 대한 명확한 오류",
    "두 결과 모두에 복사 버튼",
  ],
  body: (
    <>
      <Section title="토큰 금액을 Raw 단위로, 그리고 다시 변환하기">
        <P>
          <strong>소수 자릿수</strong>를 토큰의 <C>decimals()</C> 값(기본값 18)으로 설정한 다음
          두 방향 중 하나를 사용하세요.
        </P>
        <List ordered>
          <Item>
            <strong>사람이 읽는 형식 → 원시 값</strong>: <strong>금액 (사람이 읽는 형식)</strong>에
            금액을 입력하고 <strong>원시 값으로 변환</strong>을 누르세요. 결과는{" "}
            <strong>원시 금액 (Wei 유사)</strong>에 나타납니다.
          </Item>
          <Item>
            <strong>원시 값 → 사람이 읽는 형식</strong>:{" "}
            <strong>사람이 읽는 형식으로 변환</strong>을 누르세요. 이 버튼은{" "}
            <strong>원시 금액 (Wei 유사)</strong> 필드를 읽는데, 이 필드는 직접 편집하거나 예를
            들어 <C>balanceOf</C> 결과를 붙여 넣을 수도 있습니다. 결과는{" "}
            <strong>사람이 읽는 금액</strong>에 기록됩니다.
          </Item>
        </List>
        <P>
          소수 자릿수를 바꿔도 결과는 저절로 갱신되지 않으니 버튼을 다시 누르세요.{" "}
          <strong>초기화</strong>는 금액을 비우고 소수 자릿수를 18로 되돌립니다. 변환은{" "}
          <C>bigint</C> 값에 viem의 <C>parseUnits</C>와 <C>formatUnits</C>를 사용하므로 숫자의
          길이와 상관없이 정확합니다. 잘못된 입력에는 결과 대신 버튼 아래에 오류 메시지가
          표시됩니다. 네트워크 요청 없이 브라우저에서 실행됩니다.
        </P>
      </Section>

      <Section title="토큰 소수 자릿수란">
        <P>
          ERC-20 컨트랙트는 모든 잔액과 전송 금액을 부호 없는 정수로 저장합니다.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext>의 선택적 함수인{" "}
          <C>decimals()</C>는 지갑과 앱이 그 정수를 표시할 때 소수점을 어디에 찍을지 알려 줍니다.
          표준은 이 함수를 사용성을 위한 선택 사항으로 규정하며, <C>balanceOf</C>,{" "}
          <C>transfer</C>, <C>approve</C>는 항상 Raw 정수를 받고 반환합니다.
        </P>
        <Pre label="공식">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="주요 토큰의 소수 자릿수">
          <P>
            다음은 Ethereum 메인넷 주요 컨트랙트의 소수 자릿수와, 각각에 대해 도구가 내놓는 변환
            결과입니다.
          </P>
          <Table head={["토큰", "소수 자릿수", "사람이 읽는 금액", "Raw 금액"]} rows={tokenRows} />
          <P>
            반대로, 소수 자릿수 6에서 Raw <C>1234567</C>은 <C>1.234567</C>이고, 소수 자릿수 18에서
            Raw <C>1</C>은 <C>0.000000000000000001</C>입니다. 다른 체인에 브리지되거나 다시 배포된
            토큰은 원본과 소수 자릿수가 다를 수 있으므로, 실제로 다루는 컨트랙트에서{" "}
            <C>decimals()</C>를 읽으세요.
          </P>
        </SubSection>
      </Section>

      <Section title="변환기가 예외 상황을 처리하는 방식">
        <List>
          <Item>
            <strong>0 이상의 일반 십진수만 받습니다.</strong> 숫자와 최대 한 개의 점만
            사용하세요. <C>1.</C>이나 <C>.5</C> 같은 불완전한 형태는 괜찮습니다. <C>1,5</C>,{" "}
            <C>1e3</C>, <C>1.2.3</C>, <C>-0.5</C> 같은 그 밖의 입력은{" "}
            <C>숫자와 소수점 하나까지만 사용한 0 이상의 십진수를 입력하세요 (예: 1.5).</C>{" "}
            오류를 표시하고 결과를 비워 둡니다. Raw 필드는 숫자만 받으므로 그곳에 <C>1.5</C>,{" "}
            <C>-1</C>, <C>0x10</C>을 넣으면{" "}
            <C>원시 수량은 숫자만 사용한 0 이상의 정수로 입력하세요.</C>가 표시됩니다.
          </Item>
          <Item>
            <strong>초과 소수 자릿수는 오류이며, 절대 조용히 잘리지 않습니다.</strong> 소수
            자릿수 6에서 <C>1.2345678</C>은 결과 대신{" "}
            <C>소수 자릿수가 너무 많습니다. 이 토큰의 decimals는 6입니다. 초과 자릿수를 지우세요. 변환기는 반올림하지 않습니다.</C>
            를 표시하며, 소수 자릿수 0에서 <C>1.9</C>도 마찬가지입니다. viem의{" "}
            <C>parseUnits</C>는 같은 입력을 <C>1234568</C>로 반올림하지만, 변환기는 자릿수를
            직접 고르게 합니다. 끝의 0은 세지 않습니다. 소수 자릿수 6에서 <C>1.50000000</C>은{" "}
            <C>1500000</C>입니다.
          </Item>
          <Item>
            <strong>0은 정리됩니다.</strong> 사람이 읽는 형식으로 변환하면 소수 부분 끝의 0과
            Raw 값 앞의 0이 제거됩니다. 소수 자릿수 6에서 Raw <C>1000000</C>은 <C>1</C>이고,
            소수 자릿수 2에서 Raw <C>000123</C>은 <C>1.23</C>입니다.
          </Item>
          <Item>
            <strong>소수 자릿수는 0부터 77까지의 정수입니다.</strong> <C>6.5</C> 같은 분수를
            포함해 그 밖의 값은 <C>잘못된 소수 자릿수 (0-77)</C>를 표시합니다. 77이라는 한도는{" "}
            <C>uint256</C>에서 나옵니다. 최댓값 2^256 - 1은 78자리(약 1.16 × 10^77)이므로, 소수
            자릿수가 77이면 토큰은 최대 약 1.16개의 온전한 토큰만 담을 수 있습니다.
          </Item>
        </List>
      </Section>

      <Section title="소수 자릿수에서 흔히 하는 실수">
        <List>
          <Item>
            <strong>18이라고 가정하기.</strong> USDC 전송에 <C>parseEther(&quot;100&quot;)</C>을
            넘기면 100 × 10^12 USDC를 요청하게 됩니다. 항상 해당 토큰의 소수 자릿수를 사용하세요.
          </Item>
          <Item>
            <strong>서로 다른 토큰의 Raw 금액 비교하기.</strong> Raw <C>1000000</C>은 1 USDC지만
            WETH로는 0.000000000001에 불과합니다. 비교하거나 나누기 전에 둘 다 사람이 읽는 단위로
            바꾸거나 같은 소수 자릿수로 맞추세요.
          </Item>
          <Item>
            <strong>부동소수점.</strong> JavaScript <C>number</C>에서{" "}
            <C>amount * 10 ** decimals</C>를 계산하면 소수 자릿수 18인 토큰에서 정밀도를
            잃습니다. 이 도구와 viem처럼 금액을 문자열과 <C>bigint</C>로 다루세요.
          </Item>
          <Item>
            <strong>Solidity에서 너무 일찍 나누기.</strong> 정수 나눗셈은 버림을 하므로, 금액을
            다른 소수 자릿수로 환산할 때는 나누기 전에 곱하세요.
          </Item>
        </List>
      </Section>

      <Section title="코드로 변환하기">
        <P>
          <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext>에서는 컨트랙트에서
          소수 자릿수를 읽어 <C>parseUnits</C>와 <C>formatUnits</C>에 넘기세요.
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>Solidity에서는 토큰의 소수 자릿수로 환산하되 곱셈을 먼저 하세요.</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            wei와 gwei를 나란히 보며 ETH 자체를 다루려면{" "}
            <ToolLink id="eth-unit-converter" locale="ko">ETH 단위 변환기</ToolLink>를
            사용하세요.
          </Item>
          <Item>
            예를 들어 <C>transfer(address,uint256)</C>의 calldata에 Raw 금액을 넣으려면{" "}
            <ToolLink id="abi-encoder" locale="ko">ABI 인코더/디코더</ToolLink>를, 트랜잭션에서
            다시 읽어 내려면{" "}
            <ToolLink id="transaction-decoder" locale="ko">트랜잭션 디코더</ToolLink>를
            사용하세요.
          </Item>
        </List>
        <P>
          더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">모든 Web3 개발자 도구</PageLink>에서
          확인하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ERC-20 토큰 소수 자릿수란 무엇인가요?",
      answer:
        "소수 자릿수는 지갑에 소수점을 어디에 찍을지 알려 줍니다. 토큰은 금액을 정수로 저장하며, 소수 자릿수가 6이면 Raw 값 1000000은 1 토큰으로 표시됩니다. decimals() 함수는 표시에만 영향을 주며, 컨트랙트 연산은 항상 Raw 정수를 사용합니다.",
    },
    {
      question: "USDC, WBTC, DAI의 소수 자릿수는 몇인가요?",
      answer:
        "Ethereum 메인넷에서 USDC와 USDT는 6, WBTC는 8, DAI와 WETH는 18입니다. 다른 체인의 버전은 다를 수 있으므로 사용하는 컨트랙트에서 decimals()를 읽으세요.",
    },
    {
      question: "토큰 금액을 Raw 값으로 어떻게 변환하나요?",
      answer:
        "금액에 10의 (토큰 소수 자릿수)제곱을 곱하세요. 소수 자릿수 6인 100 USDC는 100000000이고, 소수 자릿수 18인 1.5 DAI는 1500000000000000000입니다. 위의 변환기는 부동소수점 오류 없이 정확하게 이 계산을 합니다.",
    },
    {
      question: "토큰보다 많은 소수 자릿수를 입력하면 어떻게 되나요?",
      answer:
        "이 변환기는 결과 대신 오류를 표시하므로, 소수 자릿수 6에서 1.2345678은 1234567로 잘리거나 반올림되지 않고 거부됩니다. viem의 parseUnits는 같은 입력을 조용히 1234568로 반올림하므로 변환하기 전에 자릿수를 확인하세요.",
    },
  ],
};
