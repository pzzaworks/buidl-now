import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Safe 일괄 트랜잭션 빌더",
  features: [
    "트랜잭션 개수 제한 없음, 각각 to 주소, wei 단위 값, 16진수 calldata 지정",
    "chainId용 네트워크 선택기, 또는 임의의 사용자 지정 체인 ID",
    "앱이 쓰는 것과 같은 meta.checksum을 포함한 Safe Transaction Builder 형식의 배치 파일",
    "Transaction Builder에 끌어다 놓을 .json 파일로 다운로드하거나 JSON 복사",
    "생성 전에 모든 주소, 값, calldata 검사",
  ],
  body: (
    <>
      <Section title="Safe 트랜잭션 배치 만들기">
        <P>
          Safe의 <strong>네트워크</strong>를 고르세요(<strong>체인 ID</strong>를 직접 입력하려면{" "}
          <strong>기타(체인 ID 입력)</strong>). 카드 하나가 트랜잭션 하나입니다.{" "}
          <strong>수신 주소</strong>, <strong>값 (Wei 단위)</strong>,{" "}
          <strong>데이터 (Hex)</strong>를 채우고 다음 트랜잭션을 위해{" "}
          <strong>+ 트랜잭션 추가</strong>를 누르세요(카드가 두 개 이상이면{" "}
          <strong>제거</strong>로 카드를 삭제할 수 있습니다). <strong>배치 생성</strong>을
          누르면 <strong>배치 JSON 출력</strong>이 나옵니다.
        </P>
        <P>
          출력은 Safe{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          앱용 배치 파일입니다. Transaction Builder는 붙여 넣은 텍스트가 아니라 파일을
          가져옵니다. <strong>JSON 파일 다운로드</strong>를 눌러 <C>safe-batch-1.json</C>(숫자는
          체인 ID)으로 저장하고, Safe에서 Transaction Builder를 연 뒤 파일을 그 위에 끌어다
          놓거나 드롭 영역을 클릭해 파일을 고르세요. 그러면 Safe가 모든 트랜잭션을 소유자들이 한
          번만 서명하면 되는 하나의 멀티시그 트랜잭션으로 제안합니다. 배치 안의 호출 하나라도
          revert되면 배치 전체가 revert됩니다.
        </P>
        <P>
          이 도구는 브라우저에서 실행되며 네트워크 요청을 하지 않습니다. Safe나 지갑에 연결하지
          않으며, calldata가 의도한 대로 동작하는지도 확인하지 않습니다.
        </P>
      </Section>

      <Section title="실전 예시: 배치 하나로 ETH와 USDC 보내기">
        <P>
          네트워크는 Ethereum(체인 ID 1)입니다. 트랜잭션 1은 빈 데이터로 0.01 ETH(
          <C>10000000000000000</C> wei)를 보냅니다. 트랜잭션 2는 값 <C>0</C>과{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>의 calldata로
          메인넷 USDC를 호출하는데, USDC는 소수점 자릿수가 6이므로 이는 1 USDC입니다. 두
          수신자 모두 공개된 Hardhat/Anvil 테스트 계정입니다.
        </P>
        <Pre label="배치 JSON 출력">{exampleJson}</Pre>
        <P>
          calldata는 셀렉터 <C>0xa9059cbb</C> 뒤에 각각 32바이트로 패딩된 수신자와 금액이 붙은
          형태입니다. <C>createdAt</C>은 <strong>배치 생성</strong>을 누른 순간을 밀리초로
          나타내므로 체크섬은 생성할 때마다 바뀝니다.
        </P>
      </Section>

      <Section title="배치 파일 형식">
        <Table
          head={["필드", "도구가 쓰는 값", "참고"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "배치 파일 형식 버전"],
            [<C key="f">chainId</C>, "선택한 네트워크 (문자열)", "10진수 체인 ID"],
            [<C key="f">createdAt</C>, "현재 시각 (ms)", "참고용"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "이 형식이 따르는 Transaction Builder 버전"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "도구는 Safe나 소유자를 알지 못함"],
            [<C key="f">meta.checksum</C>, "배치의 keccak256", "아래 참고"],
            [<C key="f">transactions[].to</C>, "입력한 주소 그대로", "체크섬 적용 형식 또는 모두 소문자"],
            [<C key="f">transactions[].value</C>, "입력한 값 (문자열)", "wei, 정수"],
            [<C key="f">transactions[].data</C>, "입력한 calldata", <>단순 전송은 <C>0x</C></>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "도구는 ABI를 받지 않음"],
          ]}
        />
        <P>
          <C>operation</C> 필드는 없습니다. 형식 자체에 이 필드가 없으며, Transaction Builder는
          모든 항목을 일반 호출로 제안합니다.
        </P>
        <SubSection title="체크섬">
          <P>
            Transaction Builder는 가져오기 시 <C>meta.checksum</C>을 다시 계산하고, 체크섬이
            없거나 일치하지 않으면 배치에 변경된 속성이 있다고 경고합니다. 도구는 앱의{" "}
            <C>checksum.ts</C>와 똑같이 계산합니다. <C>meta.checksum</C>을 빼고{" "}
            <C>meta.name</C>을 <C>null</C>로 설정한 배치를 키를 정렬해 직렬화하고, 그 문자열의
            keccak256 해시를 체크섬으로 씁니다. 테스트 스위트는 앱 자체 테스트의 체크섬 픽스처로
            이 구현을 검증합니다. <C>meta.name</C>은 제외되므로 파일에서 배치 이름을 바꿔도
            경고가 나오지 않지만, 다른 값을 바꾸면 경고가 나옵니다.
          </P>
        </SubSection>
        <SubSection title="올바른 네트워크 고르기">
          <P>
            Transaction Builder는 <C>chainId</C>를 열려 있는 Safe의 네트워크와 비교하고, 다르면
            배치가 다른 체인의 것이라고 경고합니다. 목록에는 <C>10</C>(OP Mainnet),{" "}
            <C>137</C>(Polygon), <C>8453</C>(Base), <C>42161</C>(Arbitrum One),{" "}
            <C>11155111</C>(Sepolia) 같은 네트워크가 있으며, 그 밖의 체인 ID는 양의 정수로 직접
            입력할 수 있습니다.
          </P>
        </SubSection>
      </Section>

      <Section title="검증과 흔한 실수">
        <Table
          head={["메시지", "원인"]}
          rows={[
            ["모든 트랜잭션에는 'to' 주소가 있어야 합니다", "카드의 수신 주소가 비어 있습니다."],
            [<C key="m">잘못된 주소: 0x1234</C>, "0x 뒤에 16진수 40자가 오는 형식이 아니거나, 대소문자가 섞인 주소의 체크섬이 틀렸습니다."],
            [<C key="m">잘못된 값: 0.5</C>, "값이 wei 단위 정수가 아닙니다 (1e18, -1, 1,000도 마찬가지)."],
            [<C key="m">Data는 0x 다음에 짝수 개의 hex 숫자가 와야 합니다: 0xzz</C>, "calldata가 16진수가 아니거나, 0x가 없거나, 길이가 홀수입니다."],
            [<C key="m">잘못된 체인 ID: 0. 양의 정수를 입력하세요. 예: 11155111</C>, "사용자 지정 체인 ID가 비어 있거나, 0이거나, 정수가 아닙니다."],
          ]}
        />
        <List>
          <Item>
            <strong>wei 대신 ETH로 입력한 값.</strong> 값은 wei 단위입니다.{" "}
            <ToolLink id="eth-unit-converter" locale="ko">ETH 단위 변환기</ToolLink>가 0.01 ETH를{" "}
            <C>10000000000000000</C>으로 바꿔 줍니다.
          </Item>
          <Item>
            <strong>소수점 자릿수를 반영하지 않은 토큰 금액.</strong> 토큰 금액은 calldata 안에
            토큰의 최소 단위로 들어갑니다. 1 USDC는 <C>1000000</C>, 1 DAI는{" "}
            <C>1000000000000000000</C>입니다.{" "}
            <ToolLink id="token-decimals-converter" locale="ko">토큰 소수점 변환기</ToolLink>가
            변환해 줍니다.
          </Item>
          <Item>
            <strong>16진수로는 유효하지만 잘못된 calldata.</strong> 도구는 의미가 아니라 형식만
            검사합니다. calldata는{" "}
            <ToolLink id="function-selector" locale="ko">함수 셀렉터</ToolLink>에{" "}
            <ToolLink id="abi-encoder" locale="ko">ABI 인코딩</ToolLink>된 인수를 붙여 만들고,{" "}
            <ToolLink id="method-id-finder" locale="ko">스마트 컨트랙트 메서드 ID 찾기</ToolLink>로
            확인하세요.
          </Item>
          <Item>
            <strong>토큰 컨트랙트에 ETH 보내기.</strong> 토큰 전송의 값은 <C>0</C>입니다. ETH
            값은 ETH를 받아야 하는 트랜잭션에만 넣으세요.
          </Item>
        </List>
      </Section>

      <Section title="코드로 같은 배치 만들기">
        <P>viem으로 도구가 data 필드에 기대하는 calldata를 만들 수 있습니다.</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          Safe App 안에서는 Safe Apps SDK의 <C>sdk.txs.send({"{ txs }"})</C>가 이런 배열을 하나의
          배치로 제안합니다. Transaction Builder가 가져오기 후에 호출하는 것도 이것입니다.
          지연이 있는 거버넌스 흐름은{" "}
          <ToolLink id="timelock-transaction-builder" locale="ko">타임락 트랜잭션 빌더</ToolLink>를
          참고하세요. 더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">Web3 개발자 도구</PageLink>에 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Safe Transaction Builder로 배치를 어떻게 가져오나요?",
      answer:
        "Safe의 네트워크를 고르고 배치를 생성한 뒤 JSON 파일 다운로드를 누르세요. Safe에서 Transaction Builder 앱을 열고 파일을 그 위에 끌어다 놓거나, 드롭 영역을 클릭해 파일을 고르세요. 나열된 트랜잭션을 검토한 다음 배치를 만들고 소유자들에게 서명을 받으세요.",
    },
    {
      question: "Transaction Builder가 변경된 속성이나 다른 체인에 대해 경고하는 이유는 무엇인가요?",
      answer:
        "변경된 속성 경고는 meta.checksum이 파일과 일치하지 않는다는 뜻으로, 생성된 뒤에 파일을 수정했을 때 발생합니다(meta.name 변경은 예외입니다). 체인 경고는 chainId가 Safe의 네트워크와 다를 때 나타납니다. 올바른 네트워크로 다시 생성하세요.",
    },
    {
      question: "값은 ETH 단위인가요, wei 단위인가요?",
      answer:
        "wei 단위이며, 10진수 문자열로 쓴 정수입니다. 0.01 ETH는 10000000000000000입니다. 토큰 금액은 여기서 설정하지 않습니다. 토큰 금액은 calldata의 일부이며 토큰의 최소 단위로 들어갑니다.",
    },
    {
      question: "Transaction Builder로 DelegateCall을 할 수 있나요?",
      answer:
        "아니요. 배치 파일 형식에 operation 필드가 없고 모든 항목이 일반 호출로 제안되므로, 이 도구에는 DelegateCall 옵션이 없습니다. delegatecall은 Safe 자체의 스토리지로 코드를 실행하며 소유자를 바꿀 수도 있습니다. 감사를 받은 컨트랙트와 이를 위해 설계된 흐름에서만 사용하세요.",
    },
    {
      question: "Safe 배치 안의 트랜잭션 하나가 실패하면 어떻게 되나요?",
      answer:
        "배치는 Safe의 MultiSend를 통해 실행되며, 트랜잭션 중 하나라도 실패하면 모든 트랜잭션이 revert됩니다. 배치의 어떤 것도 적용되지 않지만, 실행자는 여전히 가스비를 냅니다.",
    },
  ],
};
