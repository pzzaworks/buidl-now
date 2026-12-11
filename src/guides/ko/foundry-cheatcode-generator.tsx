import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["위장", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "다음 호출 또는 stopPrank 전까지 msg.sender(와 tx.origin)를 설정"],
  ["잔액", "vm.deal, hoax", "ETH 잔액 설정. hoax는 prank도 함께 수행"],
  ["시간", "vm.warp, skip, rewind", "block.timestamp를 설정하거나 이동"],
  ["블록", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "block.number, block.basefee, block.chainid, block.coinbase 설정"],
  ["모킹", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "호출의 반환 데이터를 가짜로 만들거나, 호출이 일어나는지 검증"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Foundry 치트코드 생성기",
  features: [
    "다섯 개 카테고리로 나뉜 Foundry 치트코드와 forge-std 헬퍼 17개 탐색",
    "이름이나 설명으로 검색",
    "항목마다 구문, 파라미터 타입, 예시 코드 제공",
    "직접 입력한 인수로 한 줄 호출 생성 (필수 필드 및 리터럴 검사 포함)",
    "클릭 한 번으로 생성된 줄이나 예시 복사",
  ],
  body: (
    <>
      <Section title="치트코드 호출 생성하기">
        <P>
          카테고리(<strong>전체</strong>, <strong>위장</strong>, <strong>잔액</strong>,{" "}
          <strong>시간</strong>, <strong>블록</strong>, <strong>모킹</strong>)를 고르거나{" "}
          <strong>치트코드 검색...</strong>에 입력하세요. 검색은 이름과 설명을 모두 대상으로
          하므로 <C>timestamp</C>를 검색하면 <C>vm.warp</C>, <C>skip</C>, <C>rewind</C>가
          나옵니다. 항목을 클릭하면 <strong>구문</strong>, 파라미터마다 하나씩 있는 입력란,{" "}
          <strong>사용 예시</strong> 블록이 표시됩니다. 파라미터를 채우고{" "}
          <strong>코드 생성</strong>을 누르세요.
        </P>
        <P>
          생성기는 호출할 함수, 입력한 값(순서대로), 닫는 <C>);</C>를 씁니다. 값은 입력한 그대로
          붙여 넣어지므로 Solidity 변수, 단위 리터럴, <C>abi.encode</C> 호출도 쓸 수 있습니다.
          모든 필드는 필수이며, 빈 필드는 채워 넣지 않고 오류로 알려 줍니다.
        </P>
        <Pre label="생성된 코드">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(두 필드 모두 비어 있음)                 ->  모든 매개변수를 입력하세요: account, newBalance
(파라미터 없음)                          ->  vm.stopPrank();
`}</Pre>
        <P>줄이 컴파일되도록 두 종류의 리터럴은 다시 작성됩니다.</P>
        <List>
          <Item>
            <C>address</C> 필드의 16진수 주소에는 EIP-55 체크섬이 적용됩니다. Solidity는
            체크섬이 없는 주소 리터럴을 거부하기 때문입니다. <C>ab</C>로 된 16진수 40자리는{" "}
            <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>가 됩니다. 대소문자가 섞였는데
            체크섬이 맞지 않는 주소는 오타일 가능성이 높아 거부되고, 16진수 40자리가 아닌{" "}
            <C>0x</C> 값도 거부됩니다.
          </Item>
          <Item>
            <C>bytes</C> 필드의 <C>0x</C> 16진수는 16진수 문자열 리터럴이 됩니다. Solidity에서
            맨 <C>0x70a08231</C>은 숫자이기 때문입니다. <C>0x70A08231</C>은{" "}
            <C>hex&quot;70a08231&quot;</C>로 작성됩니다. 16진수 자릿수가 홀수이면 오류입니다.
          </Item>
        </List>
        <P>
          그 밖의 값은 검사하지 않으므로 철자가 틀린 변수는 <C>forge build</C>를 실행할 때에야
          실패합니다. 맥락을 확인할 수 있도록 사용 예시 블록을 가까이 두세요.
        </P>
      </Section>

      <Section title="17개 항목이 다루는 범위">
        <P>
          치트코드는 forge-std <C>Test</C> 컨트랙트가 노출하는 <C>vm</C> 인스턴스의 함수입니다.
          Foundry는 치트코드 주소로 가는 호출을 가로채 코드를 실행하는 대신 테스트 EVM을
          변경합니다. 전체 목록은{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">Foundry 치트코드 레퍼런스</Ext>
          와 forge-std의{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>에
          있습니다.
        </P>
        <Table caption="생성기의 치트코드 카테고리" head={["카테고리", "항목", "하는 일"]} rows={entryRows} />
        <P>
          <C>vm.prank</C>는 정확히 한 번의 외부 호출 동안만 유지되고, <C>vm.startPrank</C>는{" "}
          <C>vm.stopPrank</C>까지 유지됩니다. <C>vm.expectCall</C>은 호출을 만드는 코드보다
          먼저 와야 하며, <C>vm.mockCall</C>은 <C>vm.clearMockedCalls</C>를 호출하거나 테스트가
          끝날 때까지 활성 상태로 남습니다.
        </P>
      </Section>

      <Section title="치트코드, 오버로드, forge-std 헬퍼">
        <P>
          두 항목은 바로 위 치트코드의 오버로드이며 해당 치트코드 호출을 생성합니다.{" "}
          <strong>vm.prank with origin</strong>은{" "}
          <C>prank(address msgSender, address txOrigin)</C>을 사용해{" "}
          <C>vm.prank(alice, bob);</C>을 작성하고, <strong>vm.mockCall with value</strong>는{" "}
          <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C>를
          사용해{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>
          를 작성합니다.
        </P>
        <P>
          <C>skip</C>, <C>rewind</C>, <C>hoax</C>는 치트코드가 아니라 forge-std{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>
          의 헬퍼로, <C>Test</C>가 상속합니다. 그래서 생성기는 <C>vm.</C> 접두사 없이{" "}
          <C>skip(1 days);</C>, <C>rewind(3600);</C>, <C>hoax(alice, 10 ether);</C>로 호출합니다.{" "}
          <C>vm.</C>을 직접 붙이지 마세요. <C>vm.hoax</C>는 존재하지 않고, <C>vm.skip</C>은
          현재 테스트를 건너뛴 것으로 표시하는 다른 치트코드 <C>vm.skip(bool)</C>입니다.
        </P>
      </Section>

      <Section title="테스트에서 흔히 하는 실수">
        <List>
          <Item>
            <strong>prank가 일찍 소모됨.</strong> <C>vm.prank</C>는 다음 외부 호출에
            적용되며, 인수를 만들려고 호출한 getter도 여기에 포함됩니다. 인수를 먼저 계산하거나{" "}
            <C>vm.startPrank</C>를 사용하세요.
          </Item>
          <Item>
            <strong>잘못된 단위.</strong> <C>vm.deal</C>과 <C>vm.fee</C>는 wei를 받습니다.
            0의 개수를 세는 것보다 필드에 <C>100 ether</C>나 <C>20 gwei</C>를 입력하는 편이 더
            명확합니다.
          </Item>
          <Item>
            <strong>skip 대신 warp 사용.</strong> <C>vm.warp(86400)</C>은 타임스탬프를 1970년
            무렵인 86400으로 설정합니다. 현재 시점에서 앞으로 이동하려면 <C>skip(1 days)</C>나{" "}
            <C>vm.warp(block.timestamp + 1 days)</C>를 사용하세요. 실제 타임스탬프를 찾으려면{" "}
            <ToolLink id="block-timestamp-converter" locale="ko">블록 번호 ⇔ 타임스탬프</ToolLink>
            를 사용하세요.
          </Item>
          <Item>
            <strong>일치하지 않는 모킹 데이터.</strong> <C>vm.mockCall</C>은 calldata로
            일치 여부를 판단하므로 <C>abi.encodeWithSelector</C>로 만들거나{" "}
            <ToolLink id="function-selector" locale="ko">함수 셀렉터</ToolLink>로 셀렉터를
            확인하세요. 원시 인수는{" "}
            <ToolLink id="abi-encoder" locale="ko">ABI 인코더/디코더</ToolLink>로 만들 수
            있습니다.
          </Item>
          <Item>
            <strong>토큰에 deal 사용.</strong> <C>vm.deal(address, uint256)</C>은 ETH만
            설정합니다. ERC-20 잔액에는 forge-std의 별도 헬퍼 <C>deal(token, to, amount)</C>가
            있습니다.
          </Item>
        </List>
      </Section>

      <Section title="개인정보 보호">
        <P>
          생성기는 브라우저에서 실행되는 정적 목록과 문자열 빌더입니다. 입력한 내용은 어디에도
          전송되지 않으며, 노드나 Foundry 인스턴스를 호출하지 않습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "vm.prank와 vm.startPrank의 차이는 무엇인가요?",
      answer:
        "vm.prank는 다음 외부 호출에 한해서만 msg.sender를 설정합니다. vm.startPrank는 vm.stopPrank 전까지 모든 호출에 msg.sender를 설정합니다. 둘 다 tx.origin도 설정하는 두 번째 주소를 받는 오버로드가 있습니다.",
    },
    {
      question: "테스트에서 vm.skip이 컴파일되지 않는 이유는 무엇인가요?",
      answer:
        "skip(uint256)은 Test에서 상속되는 forge-std 헬퍼이며 vm. 접두사 없이 호출합니다. vm.skip은 bool을 받아 테스트를 건너뛴 것으로 표시하는 다른 치트코드입니다. rewind와 hoax도 마찬가지로 vm. 버전이 없습니다. 생성기는 세 가지 모두 vm. 없이 작성합니다.",
    },
    {
      question: "Foundry에서 msg.sender와 tx.origin을 함께 설정하려면 어떻게 하나요?",
      answer:
        "호출 한 번에는 vm.prank(sender, origin)을, 여러 번에는 vm.startPrank(sender, origin)을 호출하세요. 생성기의 'vm.prank with origin' 항목은 호출 한 번용 버전을 생성합니다.",
    },
    {
      question: "ETH를 보내는 호출은 어떻게 모킹하나요?",
      answer:
        "인수가 네 개인 오버로드 vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)를 사용하세요. 정확히 그 값을 보내는 호출만 일치합니다. 생성기의 'vm.mockCall with value' 항목이 이를 생성합니다.",
    },
    {
      question: "생성기가 인수를 검사하나요?",
      answer:
        "부분적으로 검사합니다. 모든 필드는 필수이고, 16진수 주소에는 체크섬이 적용되며(대소문자가 섞인 잘못된 체크섬은 거부됩니다), bytes 파라미터의 0x 16진수는 hex\"...\" 리터럴이 됩니다. 그 밖의 값은 입력한 그대로 붙여 넣어지므로 변수 이름과 표현식은 컴파일러가 처음으로 검사합니다.",
    },
  ],
};
