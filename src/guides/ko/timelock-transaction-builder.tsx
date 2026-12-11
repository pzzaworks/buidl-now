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

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "타임락 트랜잭션 빌더",
  features: [
    "Compound Timelock(queueTransaction)과 OpenZeppelin TimelockController(schedule) 지원",
    "함수 시그니처와 쉼표로 구분된 파라미터로 대상 호출을 ABI 인코딩",
    "타임락 컨트랙트에 바로 보낼 수 있는 queue/schedule 및 execute calldata",
    "설정 가능한 안전 여유 시간을 반영한 ETA를 Unix 타임스탬프와 현지 시각으로 표시",
    "ETH 단위 값을 wei로 변환하며, 모든 입력을 명확한 오류 메시지와 함께 검증",
  ],
  body: (
    <>
      <Section title="타임락 queue 및 execute calldata 만들기">
        <P>
          <strong>타임락 종류</strong>를 고른 다음 <strong>대상 컨트랙트 주소</strong>(타임락이
          호출할 컨트랙트), <strong>함수 시그니처</strong>(예: <C>transfer(address,uint256)</C>),{" "}
          <strong>파라미터 (쉼표로 구분)</strong>, <strong>값 (ETH)</strong>, 그리고{" "}
          <strong>지연 (일)</strong>과 <strong>지연 (시간)</strong>에 지연 시간을 입력하고{" "}
          <strong>Timelock 데이터 생성</strong>을 누르세요. 도구는 다음을 보여 줍니다.
        </P>
        <List>
          <Item>
            <strong>함수 Calldata</strong>: 셀렉터와 ABI 인코딩된 파라미터로, 타임락이 대상
            컨트랙트에 보낼 호출입니다.
          </Item>
          <Item>
            queue(또는 schedule) 함수와 execute 함수의 인자를 JSON으로 보여 주고, 같은 호출을 ABI
            인코딩한 <strong>queueTransaction calldata</strong>와{" "}
            <strong>executeTransaction calldata</strong>(또는 <strong>schedule calldata</strong>와{" "}
            <strong>execute calldata</strong>)를 보여 줍니다. 이를 Safe나 거버너 제안 등을 통해
            타임락 주소로 보내세요.
          </Item>
          <Item>
            가장 이른 실행 시각을 Unix 타임스탬프와 브라우저의 로케일 및 시간대 기준으로
            보여 줍니다.
          </Item>
        </List>
        <P>
          모든 계산은 브라우저 안에서 viem으로 이루어지며 도구는 네트워크 요청을 보내지 않습니다.
          지갑을 연결하지 않고 온체인으로 아무것도 보내지 않습니다. 잘못된 입력이 있으면 출력 대신
          결과 위에 메시지가 표시됩니다.
        </P>
      </Section>

      <Section title="파라미터 문법">
        <P>
          시그니처에는 파라미터 이름과 앞의 <C>function</C> 키워드가 들어가도 됩니다. 셀렉터를
          계산하기 전에 <C>function transfer(address to, uint256 amount)</C>는{" "}
          <C>transfer(address,uint256)</C>로 정규화됩니다. 파라미터는 시그니처 순서대로 쉼표로
          구분합니다.
        </P>
        <Table
          head={["타입", "작성 방법", "예시"]}
          rows={[
            [<C key="t">address</C>, "0x와 hex 40자. 대소문자가 섞여 있으면 유효한 체크섬이어야 함", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "10진수 또는 0x hex, 지수나 구분 기호 없이. bigint로 정확하게 유지됨", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> 또는 <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "짝수 길이의 0x hex. bytesN은 정확히 N바이트여야 함", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "일반 텍스트. 쉼표가 들어 있으면 큰따옴표로 감쌈", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "대괄호", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "괄호", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>값 (ETH)</strong>은 <C>0.5</C> 같은 일반 십진수로, wei(<C>500000000000000000</C>)로
          변환됩니다. <C>1,5</C>, <C>1e3</C>, 음수, 소수점 이하 18자리 초과는 거부됩니다. 지연
          필드에는 정수 일과 시간을 입력합니다.
        </P>
      </Section>

      <Section title="Compound 방식 Timelock의 작동 방식">
        <P>
          <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>
          (많은 Governor Alpha 및 Governor Bravo 포크에서도 사용)은 자신의 <C>admin</C>(보통 거버너
          컨트랙트)만 호출을 대기열에 넣고 나중에 실행할 수 있게 합니다.
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["규칙", "Compound Timelock의 값"]}
          rows={[
            ["Queue: eta의 최솟값", <C key="v">block.timestamp + delay</C>],
            ["Execute: 이 시각 이전에는 불가", <C key="v">eta</C>],
            ["Execute: 이 시각 이후에는 불가", <><C>eta + GRACE_PERIOD</C>(14일). 지나면 호출이 만료(stale)됨</>],
            ["허용되는 지연", "MINIMUM_DELAY 2일부터 MAXIMUM_DELAY 30일까지"],
          ]}
        />
        <P>
          타임락은 <C>txHash</C>로 호출을 조회하므로, 실행할 때는 대기열에 넣은 다섯 인자를 정확히
          그대로 써야 합니다. 그래서 queue JSON과 execute JSON이 동일합니다. 타임락이 값을 전달하므로
          execute 호출에는 <C>value</C> wei도 함께 실어야 합니다.
        </P>
        <SubSection title="signature와 data">
          <P>
            signature가 비어 있지 않으면 타임락은 호출을{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C>로 만듭니다. 따라서{" "}
            <C>data</C>에는 ABI 인코딩된 인자만 들어가야 하며, <C>data</C>에 셀렉터가 있으면 두 번
            나타나게 됩니다. 도구는 <C>data</C>를 <strong>data 인자(인코딩된 파라미터)</strong>로,{" "}
            <C>signature</C>를 정규 시그니처로 채웁니다.
          </P>
        </SubSection>
        <SubSection title="ETA 안전 여유 시간">
          <P>
            ETA는 현재 시각에 지연 시간과 <strong>ETA 안전 여유 시간(분)</strong>(기본값 10분)을 더한
            값입니다. 여유 시간이 없으면 queue 트랜잭션은 ETA를 계산한 지 몇 초 뒤에 채굴되어 다음
            메시지와 함께 되돌려집니다(revert): <C>Estimated execution block must satisfy delay.</C>{" "}
            queue
            트랜잭션에 먼저 멀티시그 서명이나 거버넌스 투표가 필요하다면 여유 시간을 늘리세요.{" "}
            <C>0</C>으로 설정하면 정확히 현재 시각 + 지연 시간이 됩니다.
          </P>
        </SubSection>
      </Section>

      <Section title="예제: 토큰 전송을 대기열에 넣기">
        <P>
          타임락 종류 <strong>Compound Timelock</strong>, 대상은 메인넷 USDC(
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), 시그니처{" "}
          <C>transfer(address,uint256)</C>, 파라미터{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C>(공개 테스트 주소로 1 USDC),
          값 <C>0</C>, 지연 2일, 기본 여유 시간 10분으로 설정합니다. Unix 시각 <C>1767225600</C>에
          생성하면 ETA는 <C>1767399000</C>(172,800초 + 600초)이고 도구는 다음을 출력합니다.
        </P>
        <Pre label="함수 Calldata">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="대기열 트랜잭션 데이터">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          <C>data</C>는 함수 calldata에서 셀렉터 <C>0xa9059cbb</C>를 뺀 것입니다. 도구는 타임락에
          보내는 호출도 인코딩하며, 이 호출은 <C>queueTransaction</C> 셀렉터 <C>0x3a66f901</C>로
          시작합니다.
        </P>
        <Pre label="queueTransaction calldata">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">OpenZeppelin의 TimelockController</Ext>
          는 다르게 작동합니다. <C>schedule(target, value, data, predecessor, salt, delay)</C>는
          전체 calldata(셀렉터 포함)와 초 단위의 상대적인 <C>delay</C>를 받고, 컨트랙트가 schedule
          트랜잭션의 블록을 기준으로 실행 가능 시각을 계산하므로 안전 여유 시간이 필요 없습니다.{" "}
          <C>execute(target, value, payload, predecessor, salt)</C>는 같은 값을 반복합니다.{" "}
          <strong>Predecessor (bytes32)</strong>와 <strong>Salt (bytes32)</strong>의 기본값은
          0입니다. 유예 기간은 없습니다. 실행 가능해진 작업은 실행되거나 취소될 때까지 계속 실행
          가능합니다.
        </P>
        <P>
          같은 전송을 <strong>OpenZeppelin TimelockController</strong> 종류로 만들면{" "}
          <strong>실행 가능 타임스탬프(Unix)</strong>는 <C>1767398400</C>이고 결과는 다음과
          같습니다.
        </P>
        <Pre label="schedule 트랜잭션 데이터">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          <strong>schedule calldata</strong>는 <C>0x01d5062a</C>로, <strong>execute calldata</strong>는{" "}
          <C>0x134008d3</C>로 시작합니다.
        </P>
      </Section>

      <Section title="검증 메시지">
        <Table
          head={["메시지", "원인"]}
          rows={[
            ["잘못된 대상 주소", "대상이 유효한 주소가 아닙니다(또는 체크섬이 틀렸습니다)."],
            [<C key="m">시그니처의 파라미터는 2개인데 1개가 입력되었습니다</C>, "파라미터 개수가 시그니처와 맞지 않습니다."],
            [<C key="m">파라미터 2 (uint256)이(가) 올바르지 않습니다: 1e6</C>, "값이 타입에 맞지 않습니다. 정수는 생략 없이 전부 쓰세요."],
            [<C key="m">값 (ETH)은 소수점 이하 18자리 이하의 0 이상 십진수여야 합니다. 예: 0.5</C>, <>예를 들어 <C>1,5</C>나 <C>1e3</C>.</>],
            ["지연 일수와 시간은 0 이상의 정수여야 합니다", <>예를 들어 <C>1.5</C>일. 남는 12시간은 시간 필드에 넣으세요.</>],
            ["지연은 0보다 커야 합니다", "두 지연 필드가 모두 비어 있거나 0입니다."],
          ]}
        />
      </Section>

      <Section title="자주 하는 실수">
        <List>
          <Item>
            <strong>잘못된 타임락 종류.</strong> Compound의 <C>data</C>에는 셀렉터가 없고{" "}
            <C>eta</C>는 절대 시각입니다. TimelockController의 <C>data</C>는 전체 calldata이고{" "}
            <C>delay</C>는 상대값입니다. 둘을 섞으면 호출이 실패하거나 엉뚱한 일을 합니다.
          </Item>
          <Item>
            <strong>컨트랙트 최솟값보다 짧은 지연.</strong> 먼저 <C>delay()</C>(Compound)나{" "}
            <C>getMinDelay()</C>(TimelockController)를 읽어 보세요. 더 짧은 지연은 되돌려집니다.
          </Item>
          <Item>
            <strong>너무 작은 여유 시간.</strong> queue 트랜잭션이 멀티시그 서명을 한 시간 기다린다면
            10분 여유 시간으로는 부족합니다. ETA는 <strong>Timelock 데이터 생성</strong>을 누를 때
            고정됩니다.
          </Item>
          <Item>
            <strong>현지 시각을 UTC로 읽는 실수.</strong> 사람이 읽는 형식의 시각은 브라우저 시간대를
            사용하며, 온체인에 들어가는 값은 Unix 타임스탬프입니다.{" "}
            <ToolLink id="epoch-converter" locale="ko">Epoch 타임스탬프 변환기</ToolLink>로 UTC
            시각을 확인할 수 있습니다.
          </Item>
          <Item>
            <strong>너무 늦은 실행(Compound).</strong> <C>eta</C>에 14일 유예 기간을 더한 시각이
            지나면 호출을 더는 실행할 수 없으며 다시 대기열에 넣어야 합니다.
          </Item>
        </List>
        <P>
          calldata를 확인하려면 <ToolLink id="abi-encoder" locale="ko">ABI 인코더</ToolLink>로
          디코딩하거나{" "}
          <ToolLink id="function-selector" locale="ko">함수 셀렉터 계산기</ToolLink>로 셀렉터를
          조회하세요. Safe 멀티시그가 타임락의 admin이나 proposer라면{" "}
          <ToolLink id="safe-batch-builder" locale="ko">Safe 일괄 트랜잭션 빌더</ToolLink>가 queue
          calldata를 Transaction Builder 파일로 바꿔 줍니다. 더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">Web3 개발자 도구</PageLink>에 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "타임락 ETA는 어떻게 계산하나요?",
      answer:
        "Compound 방식 Timelock에서 ETA는 Unix 타임스탬프로, 현재 시각에 타임락의 지연 시간과 안전 여유 시간(이 도구의 기본값은 10분)을 더한 값입니다. 컨트랙트는 eta가 block.timestamp + delay보다 이른 queue 호출을 거부하며, 호출은 eta부터 eta + 14일 유예 기간까지 실행할 수 있습니다. OpenZeppelin의 TimelockController는 대신 상대적인 지연을 받으므로 ETA 인자가 없습니다.",
    },
    {
      question: "queueTransaction의 data 필드에는 무엇이 들어가나요?",
      answer:
        "signature가 설정되어 있으면 ABI 인코딩된 인자만 들어갑니다. Timelock이 bytes4(keccak256(signature))를 직접 앞에 붙이므로, data에 셀렉터가 있으면 두 번 나타나게 됩니다. 도구는 이를 data 인자(인코딩된 파라미터)로 보여 주고 queue 및 execute calldata에 사용합니다.",
    },
    {
      question: "queueTransaction이 'Estimated execution block must satisfy delay'로 되돌려지는 이유는 무엇인가요?",
      answer:
        "eta가 현재 블록 타임스탬프에 타임락의 지연 시간을 더한 값보다 작기 때문이며, 대개 queue 트랜잭션이 예정보다 늦게 채굴된 경우입니다. 더 큰 ETA 안전 여유 시간으로 다시 생성하세요.",
    },
    {
      question: "이 도구는 OpenZeppelin TimelockController에서도 작동하나요?",
      answer:
        "네. OpenZeppelin TimelockController를 고르면 data는 전체 calldata가 되고, 지연은 초 단위로 전달되며, predecessor와 salt의 기본값은 0이고, 도구가 schedule 호출과 execute 호출을 인코딩합니다.",
    },
  ],
};
