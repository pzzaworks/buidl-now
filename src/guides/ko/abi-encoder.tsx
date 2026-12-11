import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "ABI 인코더와 디코더",
  features: [
    "값을 ABI hex로 인코딩, Solidity의 abi.encode와 같은 바이트",
    "ABI hex를 다시 값으로 디코딩해 JSON으로 표시",
    "정적 타입과 동적 타입: address, bool, intN, uintN, bytesN, bytes, string",
    "배열, 고정 크기 배열, 튜플을 어떤 조합으로든 중첩 가능",
    "값은 하나의 JSON 배열로 입력하며, 크기에 상관없이 정수를 정확하게 읽음",
    "타입 목록에 파라미터 이름을 선택적으로 사용 가능",
    "디코딩 입력의 앞뒤 공백을 제거하고, 빠진 0x 접두사를 추가",
    "잘못된 주소, 범위를 벗어난 숫자, 맞지 않는 길이에 대한 오류 메시지",
  ],
  body: (
    <>
      <Section title="ABI 파라미터 인코딩과 디코딩">
        <P>페이지에는 서로 독립된 두 개의 패널이 있습니다.</P>
        <List>
          <Item>
            <strong>ABI 파라미터 인코딩</strong>: <strong>타입 (쉼표로 구분)</strong>에 Solidity
            타입을, <strong>값 (JSON 배열 형식)</strong>에 값을 입력한 뒤 <strong>인코딩</strong>을
            누릅니다. 결과는 <strong>인코딩된 데이터</strong> 아래에 복사 버튼과 함께 표시됩니다.
          </Item>
          <Item>
            <strong>ABI 파라미터 디코딩</strong>: 타입을 입력하고{" "}
            <strong>인코딩된 데이터 (hex)</strong>에 hex를 붙여넣은 뒤 <strong>디코딩</strong>을
            누릅니다. 값은 <strong>디코딩된 값</strong> 아래에 JSON으로 표시됩니다.
          </Item>
        </List>
        <P>
          각 패널에는 각자의 <strong>초기화</strong> 버튼이 있습니다. 인코딩과 디코딩은 viem의{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext>와{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext>로
          브라우저에서 실행되며, 네트워크 요청은 전혀 보내지 않습니다. 출력은 파라미터만의 표준
          인코딩으로, Solidity의 <C>abi.encode</C>가 반환하는 것과 같습니다. 앞에 함수 셀렉터가
          붙지 않으며, <C>abi.encodePacked</C>의 packed 인코딩도 아닙니다.
        </P>
      </Section>

      <Section title="타입과 값 작성하기">
        <P>
          타입은 Solidity에서처럼 쓰고 쉼표로 구분합니다. 공백과 파라미터 이름을 넣어도
          됩니다(<C>address to, uint256 amount</C>는 <C>address,uint256</C>과 똑같이
          인코딩됩니다). 튜플은 <C>(address,uint256)</C>처럼 괄호로 감싸고, 배열은 대괄호를
          씁니다: <C>uint256[]</C>, <C>bytes32[3]</C>, <C>(address,uint256)[]</C>.
        </P>
        <P>
          값은 타입마다 항목이 하나씩 있는 하나의 JSON 배열이며, 타입과 같은 순서로 씁니다.{" "}
          <C>address,uint256</C>이라면{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>
          입니다. 바깥 대괄호가 없으면 도구는{" "}
          <C>값은 타입마다 항목이 하나씩 있는 JSON 배열이어야 합니다. 예: [&quot;0x...&quot;, 1]</C>
          를 표시합니다. 문자열에는 큰따옴표가 필요하며, 작은따옴표는 올바른 JSON이 아닙니다.
          배열이나 튜플 값은 그 자체로 바깥 배열 안의 JSON 배열이므로, <C>uint256[]</C> 하나는{" "}
          <C>[[1, 2, 3]]</C>으로 씁니다.
        </P>
        <Table
          caption="각 값을 쓰는 방법"
          head={["타입", "값", "참고"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "체크섬 형식이거나 모두 소문자. 대소문자가 섞였는데 체크섬이 틀린 주소는 거부됩니다."],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "크기에 상관없이 정확한 JSON 숫자, 또는 10진수나 0x hex 문자열. 1.5 같은 소수는 거부됩니다."],
            [<C key="t">bool</C>, <C key="v">true</C>, "따옴표 없이 true 또는 false"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "UTF-8로 인코딩"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "길이 제한 없는 hex 문자열"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "정확히 N바이트인 hex 문자열"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "JSON 배열. 고정 크기 배열은 항목이 정확히 k개여야 함"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "구성 요소를 순서대로 담은 JSON 배열"],
          ]}
        />
        <SubSection title="큰 정수도 정확하게 읽습니다">
          <P>
            일반적인 <C>JSON.parse</C>는 모든 숫자를 JavaScript double로 바꾸는데, double은
            2^53까지만 정확하므로 <C>123456789012345678901</C>은 아무 경고 없이{" "}
            <C>123456789012345683968</C>이 됩니다. 이 도구는 숫자 리터럴을 직접 읽어 모든 자릿수를
            유지합니다. <C>uint256</C>에 대한 <C>[123456789012345678901]</C>은 정확히 그 값으로
            인코딩되며, 따옴표로 감싼 <C>[&quot;123456789012345678901&quot;]</C>과 같습니다. 지수
            형식의 정수도 사용할 수 있습니다(<C>1e18</C>은 10^18). 소수 부분이 있는 숫자는
            반올림되지 않고 거부됩니다. <C>[1.5]</C>는{" "}
            <C>1.5은(는) ABI 정수 타입에 들어가는 정수가 아닙니다.</C>를 표시합니다. wei와 토큰
            수량은 <ToolLink id="eth-unit-converter" locale="ko">ETH 단위 변환기</ToolLink>에서
            붙여넣을 정수를 구할 수 있습니다.
          </P>
        </SubSection>
      </Section>

      <Section title="인코딩의 구조">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            Solidity ABI 명세
          </Ext>
          는 모든 값을 32바이트 워드로 인코딩합니다. 정적 타입(<C>address</C>, <C>uintN</C>,{" "}
          <C>bool</C>, <C>bytesN</C>, 그리고 이들로 이루어진 튜플이나 고정 배열)은 제자리에
          들어갑니다. 숫자와 주소는 왼쪽에, <C>bytesN</C>은 오른쪽에 패딩됩니다. 타입{" "}
          <C>address,uint256</C>, 값{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>
          의 경우:
        </P>
        <Pre label="인코딩된 데이터, 워드 단위로 분할">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          동적 타입(<C>string</C>, <C>bytes</C>, <C>T[]</C>)은 헤드에 오프셋을 두고, 그 오프셋이
          길이와 내용이 저장된 테일을 가리킵니다. 타입 <C>string,uint256</C>, 값{" "}
          <C>[&quot;Hello&quot;, 42]</C>의 경우:
        </P>
        <Pre label="인코딩된 데이터, 워드 단위로 분할">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          부호 있는 정수는 2의 보수를 쓰므로 <C>int256</C> <C>-1</C>은 32바이트 전체가{" "}
          <C>ff</C>입니다. <C>uint</C> 타입에 음수 값을 넣으면 오류가 납니다.
        </P>
      </Section>

      <Section title="함수 호출용 calldata 만들기">
        <P>
          calldata는 4바이트 함수 셀렉터 뒤에 인코딩된 인자가 이어진 것으로,{" "}
          <C>abi.encodeWithSelector</C>와 <C>abi.encodeWithSignature</C>가 반환하는 값입니다.{" "}
          <ToolLink id="function-selector" locale="ko">함수 셀렉터 계산기</ToolLink>에서 셀렉터를
          구하고(<C>transfer(address,uint256)</C>의 셀렉터는 <C>0xa9059cbb</C>), 위 예시의 인코딩된
          데이터를 <C>0x</C>를 뺀 채 뒤에 붙입니다.
        </P>
        <Pre label="transfer calldata">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="디코딩: 무엇을 붙여넣을까">
        <P>
          uint와 int 값은 10진수 문자열로, 주소는 EIP-55 체크섬 형식으로, 튜플과 배열은 중첩된
          JSON 배열로 돌아옵니다. 첫 번째 예시를 디코딩하면{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>
          이 나옵니다.
        </P>
        <List>
          <Item>
            <strong>셀렉터를 제거하세요.</strong> 처음 4바이트가 붙은 calldata를 붙여넣으면 모든
            워드가 4바이트씩 어긋난 채 오류 없이 디코딩됩니다. 위의 주소는{" "}
            <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>로 돌아옵니다. 먼저 <C>0x</C> 뒤의
            hex 8자리를 지우세요. revert 데이터도 마찬가지입니다. <C>0x08c379a0</C>을 제거하면{" "}
            <C>Error(string)</C> 페이로드를 타입 <C>string</C>으로 디코딩해 메시지를 얻을 수
            있습니다.
          </Item>
          <Item>
            <strong>hex는 가진 그대로 붙여넣으세요.</strong> 앞뒤의 공백과 줄바꿈은 제거되고 빠진{" "}
            <C>0x</C>는 추가되므로, <C>000000...0000</C>은 <C>0x000000...0000</C>과 똑같이
            디코딩됩니다.
          </Item>
          <Item>
            <strong>데이터를 충분히 넣으세요.</strong> 타입에 비해 바이트가 너무 적으면 실패합니다.{" "}
            <C>uint256</C>과 <C>0x1234</C>의 경우{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C>가 표시됩니다.
          </Item>
          <Item>
            <strong>디코딩이 타입을 증명하지는 않습니다.</strong> 어떤 64바이트든{" "}
            <C>address,uint256</C>으로 디코딩됩니다. 값이 말이 되는지 확인하거나,{" "}
            <ToolLink id="method-id-finder" locale="ko">메서드 ID 찾기</ToolLink>로 시그니처를
            확인하세요.
          </Item>
        </List>
      </Section>

      <Section title="인코딩 오류">
        <Table
          caption="자주 발생하는 인코딩 오류와 원인"
          head={["타입", "값", "메시지 (첫 줄)"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          첫 번째 행은 값의 개수가 타입의 개수와 다른 경우로, 대개 값 하나가 빠졌을 때입니다.
          작은따옴표나 따옴표 없는 <C>0x10</C>처럼 잘못된 JSON은 파싱이 멈춘 문자의 위치를
          알려줍니다. <C>[0x10]</C>은{" "}
          <C>값이 올바른 JSON이 아닙니다(3번째 문자에서 문제 발생). 문자열과 주소에는 큰따옴표가
          필요합니다.</C>를 표시합니다. 믿을 수 있는 주소에서 체크섬 오류가 난다면 대개 주소를
          다시 입력하다 생긴 문제입니다.{" "}
          <ToolLink id="address-checksum" locale="ko">주소 체크섬 도구</ToolLink>에서 올바른 형식을
          확인할 수 있습니다.
        </P>
      </Section>

      <Section title="코드로 같은 작업 하기">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          ethers v6에서는 <C>AbiCoder.defaultAbiCoder().encode(types, values)</C>와{" "}
          <C>.decode(types, data)</C>가 타입 문자열 배열로 같은 일을 합니다. Solidity에서는{" "}
          <C>abi.encode(to, amount)</C>와 <C>abi.decode(data, (address, uint256))</C>입니다.{" "}
          <C>keccak256(abi.encode(...))</C>처럼 인코딩된 바이트를 해시하려면{" "}
          <ToolLink id="keccak-hash" locale="ko">Keccak-256 도구</ToolLink>에 Hex 모드로
          붙여넣으세요. 더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">Web3 개발자 도구</PageLink>에 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ABI 인코더에 값은 어떻게 입력하나요?",
      answer:
        "타입마다 값이 하나씩 있는 JSON 배열 하나를 타입 순서대로 입력합니다. address,uint256이라면 [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000]을 입력합니다. 문자열과 주소에는 큰따옴표가 필요하고, 배열과 튜플 값은 중첩된 JSON 배열로 씁니다. 정수는 크기에 상관없이 따옴표 없이 써도 됩니다.",
    },
    {
      question: "이것은 abi.encode인가요, abi.encodePacked인가요?",
      answer:
        "abi.encode입니다. 모든 값은 최소 한 개의 32바이트 워드를 차지하고, 동적 타입은 오프셋과 길이를 함께 가집니다. abi.encodePacked는 패딩 없이 값을 이어 붙이는 방식이며, 이 도구에서는 지원하지 않습니다.",
    },
    {
      question: "calldata를 디코딩하면 왜 이상한 값이 나오나요?",
      answer:
        "calldata가 아직 4바이트 함수 셀렉터로 시작하기 때문입니다. 그러면 디코더는 모든 워드를 4바이트씩 어긋나게 읽어, 앞쪽에 0 바이트가 붙은 주소 같은 값을 오류 없이 내놓습니다. 0x 뒤의 처음 hex 8자리를 지우고 다시 디코딩하세요.",
    },
    {
      question: "큰 정수도 정확하게 인코딩되나요?",
      answer:
        "네. 이 도구는 JSON.parse를 쓰지 않고 숫자 리터럴을 직접 읽으므로, 따옴표 없는 123456789012345678901도 double 123456789012345683968로 바뀌지 않고 정확하게 유지됩니다. 따옴표로 감싼 10진수나 0x hex 문자열도 사용할 수 있습니다. 소수 부분이 있는 숫자는 반올림되지 않고 거부됩니다.",
    },
    {
      question: "컨트랙트 호출용 calldata는 어떻게 만드나요?",
      answer:
        "여기서 인자를 인코딩한 다음, 인코딩된 hex 앞에 함수의 4바이트 셀렉터를 붙입니다. transfer(address,uint256)의 셀렉터는 0xa9059cbb이며, 함수 셀렉터 계산기로 계산할 수 있습니다.",
    },
  ],
};
