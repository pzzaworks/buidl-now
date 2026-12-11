import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Usual cause and fix for each panic code. The codes and their meaning come from
// the tool's own list (panicCodes, copied from the Solidity docs), so the table
// and the decoder cannot drift apart; src/lib/__tests__/revert-reason-guide.test.ts
// checks that list against the docs.
// The Korean meanings mirror toolUI.revert-reason-decoder.panicDescriptions in ko.json.
const panicMeanings: Record<number, string> = {
  0x00: "컴파일러가 삽입한 일반 panic",
  0x01: "거짓인 조건으로 assert가 호출됨",
  0x11: "unchecked 블록 밖에서 산술 오버플로 또는 언더플로 발생",
  0x12: "0으로 나누기 또는 나머지 연산",
  0x21: "너무 크거나 음수인 값을 enum 타입으로 변환",
  0x22: "잘못 인코딩된 스토리지 바이트 배열에 접근",
  0x31: "빈 배열에 .pop() 호출",
  0x32: "배열, bytesN 또는 배열 슬라이스 인덱스가 범위를 벗어나거나 음수임",
  0x41: "메모리를 너무 많이 할당했거나 배열이 너무 큼",
  0x51: "0으로 초기화된 internal 함수 타입 변수 호출",
};

const panicFixes: Record<number, string> = {
  0x00: "드뭅니다. 컴파일러가 더 구체적인 코드가 없는 검사를 삽입한 경우입니다. 컴파일러 버전과 그 버전의 알려진 버그 목록을 확인하세요.",
  0x01: "assert로 단언한 불변 조건이 깨졌습니다. 해당 assert와 그것을 깨뜨리는 상태나 입력을 찾으세요. 사용자 입력은 대신 require나 custom error로 검증하세요.",
  0x11: "뺄셈 결과가 0 아래로 내려갔거나 합이 타입의 최댓값을 넘었습니다. 예를 들어 잔액에서 더 큰 금액을 빼거나 uint8 카운터가 255를 넘은 경우입니다. 연산 전에 금액을 확인하고 명확한 오류로 revert하세요.",
  0x12: "총 공급량, 가격, 지분 수 같은 제수가 0입니다. 나누기 전에 분모를 검사하세요.",
  0x21: "enum 범위를 벗어난 정수가 enum으로 변환되었습니다. 변환하기 전에 값을 검증하세요.",
  0x22: "인라인 어셈블리나 스토리지 레이아웃 충돌처럼 일반 Solidity 코드 밖에서 스토리지가 쓰였습니다.",
  0x31: "빈 배열에 pop()이 호출되었습니다. 먼저 길이를 확인하세요.",
  0x32: "인덱스가 배열의 끝을 넘었습니다. 흔히 루프 경계가 하나 어긋났거나 인덱스를 입력에서 가져온 경우입니다. i < array.length를 확인하세요.",
  0x41: "new uint256[](n)에 거대한 n을 넣는 것처럼 입력으로 배열 크기를 정했습니다. 크기에 상한을 두세요.",
  0x51: "internal 함수 포인터가 할당되기 전에 호출되었습니다. 호출하기 전에 할당하세요.",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code] ?? description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Revert 사유 디코더",
  features: [
    "ASCII가 아닌 텍스트를 포함한 Error(string) revert 메시지 디코딩",
    "0x11 오버플로 같은 Solidity Panic(uint256) 코드의 의미 표시",
    "붙여넣은 시그니처나 JSON ABI로 custom error와 그 인자를 디코딩",
    "비어 있는 revert 데이터 보고",
    "실패한 트랜잭션 해시를 직접 지정한 RPC URL에서 eth_call로 재실행",
    "셀렉터와 원시 revert 데이터 표시",
  ],
  body: (
    <>
      <Section title="Revert 데이터 또는 실패한 트랜잭션 디코딩하기">
        <P>디코더에는 두 가지 모드가 있습니다.</P>
        <List ordered>
          <Item>
            <strong>Revert 데이터 (Hex)</strong>: 실패한 <C>eth_call</C>, 지갑 오류, 테스트
            실행에서 얻은 hex를 붙여넣고 <strong>Revert 데이터 디코딩</strong>을 누릅니다. 공백과
            줄바꿈은 무시됩니다. 디코딩은 네트워크 요청 없이 브라우저에서 이루어집니다.
          </Item>
          <Item>
            <strong>트랜잭션 해시</strong>: 실패한 트랜잭션의 해시와 해당 체인의 RPC URL을
            붙여넣은 뒤 <strong>가져와서 디코딩</strong>을 누릅니다. 브라우저가{" "}
            <C>eth_getTransactionReceipt</C>, 그다음 <C>eth_getTransactionByHash</C>를 호출하고,{" "}
            <C>eth_call</C>로 트랜잭션을 재실행해 revert 데이터를 얻습니다. 이 요청들은
            브라우저에서 입력한 RPC URL로 바로 전송되므로, 해당 제공자는 해시를 볼 수 있습니다.
          </Item>
        </List>
        <P>
          결과에는 오류와 그 셀렉터가 표시됩니다. <C>Error(string)</C>이면 메시지,{" "}
          <C>Panic(uint256)</C>이면 코드와 의미, 또는 custom error입니다. 선택 입력란인{" "}
          <strong>에러 시그니처 또는 ABI</strong>에는 custom error 시그니처를 한 줄에 하나씩(
          <C>error InsufficientBalance(uint256 available, uint256 required)</C>) 넣거나, JSON ABI나
          Foundry/Hardhat 빌드 아티팩트를 넣을 수 있으며, 그러면 custom error를 인자와 함께
          디코딩합니다. 비어 있는 revert 데이터는 사유 없는 revert로 보고됩니다. 더 많은 컨트랙트
          도구는 <PageLink href="/?category=web3" locale="ko">Web3 도구</PageLink> 카테고리에
          있습니다.
        </P>
      </Section>

      <Section title="Revert 데이터의 구조">
        <P>
          Revert 데이터는 calldata와 구조가 같습니다. 처음 4바이트는 셀렉터, 즉 오류 시그니처의
          keccak256 해시 중 처음 4바이트이고, 나머지는 ABI 인코딩된 인자입니다. 다음은{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            Solidity 문서
          </Ext>
          의 예시인 <C>revert(&quot;Not enough Ether provided.&quot;)</C>를 부분별로 나눈 것입니다.
        </P>
        <Pre label="Error(string) revert 데이터">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          도구에 붙여넣으면 메시지가 <C>Not enough Ether provided.</C>로 돌아옵니다. 디코더는 길이
          필드를 읽으므로 ASCII가 아닌 메시지도 온전하게 나옵니다.
        </P>
        <SubSection title={'0x08c379a0: require와 revert("...")의 Error(string)'}>
          <P>
            <C>0x08c379a0</C>은 <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>입니다.
            Solidity는 <C>require(condition, &quot;message&quot;)</C>와{" "}
            <C>revert(&quot;message&quot;)</C>에 대해 이 셀렉터를 반환합니다. 이 셀렉터가 보인다면
            사유는 컨트랙트 작성자가 쓴 일반 문자열입니다.
          </P>
        </SubSection>
        <SubSection title="0x4e487b71: assert와 검사되는 산술 연산의 Panic(uint256)">
          <P>
            <C>0x4e487b71</C>은 <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>입니다.
            컴파일러는 실패한 <C>assert</C> 호출과 오버플로, 0으로 나누기, 범위를 벗어난 인덱스 같은
            런타임 검사에 이를 삽입합니다. 인자는 코드 하나뿐입니다. 오버플로는 다음과 같으며 코드{" "}
            <C>0x11</C>로 디코딩됩니다.
          </P>
          <Pre label="Panic(uint256) revert 데이터">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="그 밖의 셀렉터: custom error">
          <P>
            Solidity 0.8.4부터 컨트랙트는{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> 같은 오류를
            선언하고 <C>revert InsufficientBalance(100, 250)</C>처럼 쓸 수 있습니다. 데이터는 그
            오류 고유의 셀렉터로 시작합니다. 빈 데이터(<C>0x</C>)는 아무것도 없는 <C>revert()</C>,
            메시지 없는 <C>require(condition)</C>, 또는 데이터를 전혀 반환하지 않는 실패를
            뜻합니다.
          </P>
        </SubSection>
      </Section>

      <Section title="Solidity panic 코드">
        <P>
          Solidity 문서의 전체 목록으로, 디코더가 쓰는 목록과 같으며 흔한 원인과 해결 방법을 함께
          적었습니다.
        </P>
        <Table
          caption="Solidity Panic(uint256) 코드"
          head={["코드", "의미", "흔한 원인과 해결 방법"]}
          rows={panicRows}
        />
        <P>
          Solidity 0.8.0부터 산술 연산은 기본적으로 검사되므로 <C>0x11</C>이 가장 자주 만나게 될
          panic입니다. 0.8.0 이전에는 실패한 <C>assert</C>가 대신 invalid opcode를 사용했으며, 이는
          남은 가스를 모두 소모하고 데이터를 반환하지 않습니다.
        </P>
      </Section>

      <Section title="Custom error 디코딩하기">
        <P>
          custom error의 셀렉터는 정규 시그니처, 즉 이름과 파라미터 타입만 쓰고 파라미터 이름과
          공백은 뺀 시그니처의 keccak256 해시 중 처음 4바이트입니다.{" "}
          <C>InsufficientBalance(uint256,uint256)</C>의 셀렉터는 <C>0xcf479181</C>이며,{" "}
          <C>InsufficientBalance(100, 250)</C>의 revert 데이터는 다음과 같습니다.
        </P>
        <Pre label="Custom error revert 데이터">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          시그니처가 없으면 도구는 &quot;커스텀 오류&quot;와 셀렉터 <C>0xcf479181</C>만 알려줄 수
          있으며, 시그니처 데이터베이스를 조회하지 않습니다. 선택 입력란에{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C>나 컨트랙트의 ABI를
          붙여넣으면, 같은 데이터가 <C>available: 100</C>과 <C>required: 250</C>을 가진{" "}
          <C>InsufficientBalance</C>로 디코딩됩니다.
        </P>
        <P>ABI가 없다면 다음 방법을 써 보세요.</P>
        <List>
          <Item>
            블록 익스플로러에서 컨트랙트의 검증된 소스 코드를 확인하고 오류 선언을 복사하세요.
          </Item>
          <Item>
            시그니처를 추측한 뒤{" "}
            <ToolLink id="function-selector" locale="ko">custom error 셀렉터를 계산</ToolLink>해
            일치하는지 확인하세요. 셀렉터 공식은 함수의 경우와 같습니다.
          </Item>
          <Item>
            공개 시그니처 데이터베이스에서{" "}
            <ToolLink id="method-id-finder" locale="ko">4바이트 셀렉터를 조회</ToolLink>하세요.
            일치하는 결과가 있다는 보장은 없고 4바이트는 충돌할 수 있으므로 결과를 확인하세요.
          </Item>
          <Item>
            파라미터 타입을 알면{" "}
            <ToolLink id="abi-encoder" locale="ko">오류 인자를 ABI 디코딩</ToolLink>할 수도
            있습니다. 처음 4바이트를 지우고 나머지를 디코딩하세요.
          </Item>
        </List>
      </Section>

      <Section title="트랜잭션 해시에서 revert 사유 얻기">
        <P>
          채굴된 트랜잭션은 revert 데이터를 보관하지 않으며, 영수증에는 <C>status: 0x0</C>만
          기록됩니다. 사유를 되찾기 위해 도구는 트랜잭션의 <C>from</C>, <C>to</C>, 입력, 값,
          가스를 사용해, 트랜잭션이 채굴된 블록의 이전 블록 상태에서 <C>eth_call</C>로 트랜잭션을
          다시 실행하고, 노드가 반환하는 오류를 디코딩합니다. 결과에는 어느 블록의 상태를 썼는지
          표시됩니다. 성공한 트랜잭션은 성공했다고 보고됩니다.
        </P>
        <P>재실행은 시뮬레이션이므로 실제로 일어난 일과 다를 수 있습니다.</P>
        <List>
          <Item>
            재실행은 같은 블록의 모든 트랜잭션보다 먼저 실행됩니다. 그 블록의 앞선 트랜잭션이
            실패를 일으켰다면(가격이 움직였거나, 논스가 사용되었거나, 잔액이 소진된 경우) 재실행은
            성공할 수 있습니다. 그러면 도구는 재실행이 revert되지 않았다고 알려줍니다.
          </Item>
          <Item>
            일부 제공자는 <C>eth_call</C>에서 오류 데이터 없이 &quot;execution reverted&quot;만
            반환합니다. 도구는 제공자의 메시지를 보여줍니다.
          </Item>
          <Item>
            오래된 블록에는 아카이브 노드가 필요합니다. 많은 RPC 엔드포인트는 최근 상태만 보관하며
            오래된 블록 번호에 대한 호출을 거부합니다.
          </Item>
          <Item>
            가스가 부족해 실패한 트랜잭션은 revert 데이터 없이 실패하므로 디코딩할 것이 없습니다.
          </Item>
        </List>
        <P>
          재실행으로 실패가 재현되지 않으면 실제 실행의 트레이스가 더 믿을 만합니다.{" "}
          <C>debug_traceTransaction</C>으로{" "}
          <ToolLink id="trace-visualizer" locale="ko">실패한 트랜잭션을 트레이스</ToolLink>해 어느
          내부 호출이 revert되었는지 확인하세요. 서명된 원시 트랜잭션이 있다면{" "}
          <ToolLink id="transaction-decoder" locale="ko">원시 트랜잭션을 디코딩</ToolLink>해 필드를
          확인할 수도 있습니다.
        </P>
      </Section>

      <Section title="코드에서 revert 데이터 얻기">
        <P>
          <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext>에서는 호출을
          시뮬레이션하고 오류 체인을 따라 <C>ContractFunctionRevertedError</C>까지 내려갑니다. custom
          error를 ABI에 넣으면 viem이 디코딩하며, <C>Error(string)</C>과 <C>Panic(uint256)</C>은
          목록에 없어도 인식합니다.
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext>에서는 실패한
          호출이 <C>CallExceptionError</C>를 던집니다. <C>isCallException(err)</C>로 확인한 다음{" "}
          <C>err.data</C>(원시 revert 데이터), <C>err.reason</C>, <C>err.revert</C>(ethers가 디코딩할
          수 있었다면 이름, 시그니처, 인자)를 읽으세요. 직접 정의한 오류에는{" "}
          <C>contract.interface.parseError(err.data)</C>가 <C>ErrorDescription</C>을 반환하며, ABI에
          일치하는 오류가 없으면 <C>null</C>을 반환합니다.
        </P>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext>에서는{" "}
          <C>cast decode-error</C>가 오류 데이터를 디코딩합니다. <C>--sig</C>로 시그니처를
          전달하세요. 그렇지 않으면 로컬 캐시와 공개 시그니처 데이터베이스를 시도합니다.{" "}
          <C>cast run</C>은 채굴된 트랜잭션을 로컬에서 재실행하고 트레이스를 출력합니다.
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "오류 데이터에서 revert 사유는 어떻게 디코딩하나요?",
      answer:
        "처음 4바이트를 보세요. 0x08c379a0은 Error(string)이고 나머지는 ABI 인코딩된 메시지입니다. 0x4e487b71은 코드가 붙은 Panic(uint256)입니다. 그 밖의 것은 시그니처나 ABI가 필요한 custom error입니다. 위의 디코더에 hex를 붙여넣으면 메시지, panic의 의미, 또는 디코딩된 custom error를 얻을 수 있습니다.",
    },
    {
      question: "0x08c379a0은 무슨 뜻인가요?",
      answer:
        "Error(string)의 셀렉터로, keccak256(\"Error(string)\")의 처음 4바이트입니다. Solidity는 require(condition, \"message\")와 revert(\"message\")에 대해 이 셀렉터를 반환하며, 그 뒤에 ABI 인코딩된 메시지, 즉 오프셋, 길이, UTF-8 바이트가 옵니다.",
    },
    {
      question: "Solidity의 panic 코드 0x11은 무엇인가요?",
      answer:
        "Panic(0x11)은 unchecked 블록 밖에서 산술 연산이 오버플로나 언더플로를 일으켰다는 뜻입니다. 예를 들어 잔액에서 더 큰 금액을 뺀 경우입니다. Solidity 0.8.0부터 산술 연산은 기본적으로 검사되므로, 값이 한 바퀴 돌아가는 대신 트랜잭션이 revert됩니다. 관련된 값을 확인하고 연산 전에 명확한 오류로 revert하세요.",
    },
    {
      question: "실패한 트랜잭션의 revert 사유는 어떻게 얻나요?",
      answer:
        "영수증에는 revert 데이터가 저장되지 않으므로 트랜잭션을 재실행해야 합니다. 디코더의 트랜잭션 모드에 해시와 RPC URL을 붙여넣으세요. 이전 블록의 상태에서 eth_call로 호출을 재실행하고 결과를 디코딩합니다. 실패가 같은 블록의 앞선 트랜잭션에 따라 달라졌다면 대신 트레이스(debug_traceTransaction 또는 cast run)를 사용하세요.",
    },
    {
      question: "Solidity custom error는 어떻게 디코딩하나요?",
      answer:
        "오류의 시그니처가 필요합니다. 예를 들어 error InsufficientBalance(uint256 available, uint256 required) 같은 시그니처나 컨트랙트 ABI를 선택 입력란에 붙여넣으면, 디코더가 오류 이름과 인자를 보여줍니다. 시그니처가 없으면 4바이트 셀렉터만 얻으며, 이는 시그니처 데이터베이스에서 조회하거나 검증된 소스 코드와 대조할 수 있습니다.",
    },
    {
      question: "'execution reverted'에 왜 사유가 표시되지 않나요?",
      answer:
        "컨트랙트가 데이터 없이 revert했을 수 있습니다. revert(), 메시지 없는 require(condition), 가스 부족으로 인한 실패, 또는 오래된 컴파일러의 invalid opcode가 그런 경우입니다. 일부 RPC 제공자는 eth_call 응답에서 오류 데이터를 빼 버리기도 합니다. 다른 제공자를 시도하거나, 트랜잭션을 트레이스해 어느 호출이 실패했는지 확인하세요.",
    },
  ],
};
