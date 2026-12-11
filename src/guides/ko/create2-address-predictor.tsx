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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (0으로 채운 32바이트)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (0으로 채운 32바이트)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "CREATE2 주소 계산기",
  features: [
    "배포자, salt, init code로 CREATE2 컨트랙트 주소 계산 (EIP-1014)",
    "Init code 또는 미리 계산한 init code 해시 입력",
    "32바이트 hex 또는 32바이트로 채워지는 10진수 salt",
    "번호가 매겨진 계산 단계: init code 해시, 85바이트 패킹 입력, keccak256, 마지막 20바이트",
    "EIP-55 체크섬이 적용된 결과",
    "salt 0부터 99,999까지 Vanity 프리픽스 검색",
  ],
  body: (
    <>
      <Section title="CREATE2 주소 계산하기">
        <P>
          세 가지 값을 입력하고 <strong>주소 계산</strong>을 누르세요. <strong>배포자</strong>는{" "}
          <C>CREATE2</C>를 실행하는 컨트랙트로, 보통 팩토리이며 트랜잭션을 보내는 지갑이 아닙니다.{" "}
          <strong>Salt</strong>는 32바이트 hex(<C>0x</C>와 64자리) 또는 10진수이며, 10진수는 도구가
          왼쪽을 채워 32바이트로 만듭니다. <C>bytes32(uint256(n))</C>과 같습니다. 세 번째 입력은{" "}
          <strong>Init Code</strong>(생성 바이트코드)이며,{" "}
          <strong>Init code 해시가 있습니다</strong>를 체크하면 그 keccak256 해시를 입력합니다.
        </P>
        <P>
          결과는 <ToolLink id="address-checksum" locale="ko">EIP-55 주소 체크섬</ToolLink> 형식의
          예측 주소이며, 그 뒤에 모든 중간값이 번호를 매긴 목록으로 표시됩니다. init code 해시,
          배포자, 채워진 salt, 85바이트 패킹 입력, 그 keccak256 해시, 마지막 20바이트입니다. 각
          단계는 <ToolLink id="keccak-hash" locale="ko">keccak256 해시 계산기</ToolLink>로 직접
          확인할 수 있습니다. 계산은 네트워크 호출 없이 브라우저에서 실행되며, 도구는 입력을
          전송하거나 저장하지 않습니다.
        </P>
      </Section>

      <Section title="CREATE2 주소를 계산하는 방법">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext>는 주소를 다음과 같이
          정의합니다.
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="바이트 단위로 본 공식">
          <Table
            head={["부분", "바이트", "의미"]}
            rows={[
              [<C key="c">0xff</C>, "1", "고정 접두사"],
              ["address", "20", "배포자 (CREATE2를 실행하는 컨트랙트)"],
              ["salt", "32", "배포자가 고르는 임의의 32바이트 값"],
              [<C key="c">keccak256(init_code)</C>, "32", "생성 바이트코드의 해시"],
              ["해시 대상 합계", "85", "keccak256은 32바이트를 내며, 주소는 마지막 20바이트"],
            ]}
          />
          <P>
            배포자 <C>0x00000000000000000000000000000000deadbeef</C>, salt <C>3405691582</C>(10진수로
            입력하면 <C>0x...cafebabe</C>가 됨), init code <C>0xdeadbeef</C>를 쓰는 EIP의 예시 4는
            도구가 출력하는 모든 단계를 보여 줍니다.
          </P>
          <Pre label="계산 단계">{`
Init code hash          0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt                    0x00000000000000000000000000000000000000000000000000000000cafebabe
패킹됨 (85 B)           0xff 00000000000000000000000000000000deadbeef
                           00000000000000000000000000000000000000000000000000000000cafebabe
                           d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256               0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
마지막 20바이트 취하기  0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init code와 init code 해시">
          <P>
            Init code는 생성 바이트코드입니다. 생성자 로직과 그것이 반환하는 런타임 코드로 이루어지며,
            ABI 인코딩된 생성자 인수가 끝에 붙습니다. 배포 후 블록 익스플로러에서 보이는 런타임
            바이트코드가 아닙니다. 스크립트나 라이브러리가 이미 <C>keccak256(initCode)</C>를 준다면
            그 해시를 대신 붙여 넣으세요. 결과는 같고, 긴 바이트코드 문자열을 붙여 넣는 수고를 덜 수
            있습니다.
          </P>
        </SubSection>
        <SubSection title="왜 0xff인가">
          <P>
            CREATE는 <C>[sender, nonce]</C>의 RLP 인코딩을 해시합니다. EIP-1014는 <C>0xff</C>가 수
            페타바이트 길이의 데이터에 대한 RLP 인코딩의 시작으로만 쓰일 수 있으므로, CREATE2 입력은
            CREATE 입력과 절대 충돌할 수 없고 두 방식이 같은 주소를 만들 수 없다고 설명합니다.
          </P>
        </SubSection>
      </Section>

      <Section title="실습 예시: EIP-1014 테스트 벡터 확인">
        <P>
          아무 행이나 도구에 붙여 넣고 비교해 보세요. 이것은 EIP의 예시 0, 1, 2이며, 도구는 정확히
          이 주소들을 반환합니다.
        </P>
        <Table head={["#", "배포자", "Salt", "Init code", "주소"]} rows={vectorRows} />
        <P>
          입력 하나만 바뀌어도 결과가 달라집니다. 0행과 1행은 배포자만, 1행과 2행은 salt만 다릅니다.
          EIP의 예시 3은 0행의 배포자와 salt를 그대로 두고 init code로 <C>0xdeadbeef</C>를 쓰며,
          주소는 <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>가 됩니다.
        </P>
      </Section>

      <Section title="CREATE와 CREATE2 비교">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "주소의 재료",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>의 마지막 20바이트
              </>,
              <>
                <C>0xff</C>, 배포자, salt, <C>keccak256(init_code)</C>
              </>,
            ],
            ["배포 순서에 따라 달라지는가", "예, nonce를 통해", "아니요"],
            ["배포 전에 알 수 있는가", "앞으로의 nonce를 알 때만", "예, 입력만으로"],
            ["같은 입력이면 같은 주소인가", "아니요, nonce는 증가하기만 함", "예. 단, 그 주소에 코드가 이미 있으면 배포가 실패함"],
          ]}
        />
        <P>이 페이지는 CREATE2 주소만 계산하며, nonce 기반의 CREATE 주소는 계산하지 않습니다.</P>
      </Section>

      <Section title="잘못된 주소가 나오는 흔한 실수">
        <List>
          <Item>
            <strong>지갑을 배포자로 쓰는 경우.</strong> 팩토리가 배포할 때 해시에 들어가는 것은
            트랜잭션에 서명한 주소가 아니라 팩토리의 주소입니다.
          </Item>
          <Item>
            <strong>생성 코드 대신 런타임 바이트코드를 쓰는 경우.</strong> <C>deployedBytecode</C>나
            체인에서 읽은 코드가 아니라 컴파일러의 <C>bytecode</C> 출력을 사용하세요.
          </Item>
          <Item>
            <strong>생성자 인수 누락.</strong> 생성자 인수는 init code의 일부이므로{" "}
            <ToolLink id="abi-encoder" locale="ko">생성자 인수를 ABI 인코딩</ToolLink>해서 바이트코드
            뒤에 붙이세요. 인수가 다르면 주소도 달라집니다.
          </Item>
          <Item>
            <strong>32바이트가 아닌 salt.</strong> <C>0x1234</C>는 거부됩니다. 숫자를 10진수로
            입력하거나 직접 64자리 hex로 채우세요. <C>0x00...01</C>(왼쪽을 채운 값)과{" "}
            <C>0x01...00</C>은 서로 다른 salt라는 점에 유의하세요.
          </Item>
          <Item>
            <strong>모든 체인에서 주소가 같다고 가정하는 경우.</strong> 같은 팩토리가 같은 주소에
            있고 init code가 바이트 단위로 동일한(같은 컴파일러 설정, 같은 생성자 인수) 체인에서만
            주소가 같습니다.
          </Item>
          <Item>
            <strong>자체 VM을 쓰는 체인.</strong>{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              ZKsync 문서
            </Ext>
            에 따르면 ZKsync Era에서 EraVM용으로 컴파일된 컨트랙트는 다른 공식으로 주소를 얻습니다(
            <C>zksyncCreate2</C> 접두사와 생성자 입력까지 해시합니다). 이 도구는 Ethereum 공식만
            구현합니다.
          </Item>
        </List>
        <P>
          init code가 너무 크면 아예 배포에 실패할 수도 있습니다.{" "}
          <ToolLink id="contract-size-calculator" locale="ko">
            컨트랙트 크기를 24 KB 제한과 비교
          </ToolLink>
          해 볼 수 있습니다.
        </P>
      </Section>

      <Section title="결정적 배포 팩토리">
        <P>
          배포자가 해시의 일부이므로, 여러 체인에서 같은 주소를 얻으려면 각 체인의 같은 주소에 같은
          팩토리가 있어야 합니다. 흔히 쓰이는 팩토리는 두 가지입니다.
        </P>
        <List>
          <Item>
            <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C>에 있는{" "}
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              deterministic deployment proxy
            </Ext>
            . calldata는 32바이트 salt 뒤에 init code가 이어지는 형태입니다. Foundry의 기본{" "}
            <C>create2_deployer</C>로, 브로드캐스트하는 <C>forge script</C>는{" "}
            <C>new Contract{"{salt: ...}"}()</C>를 이 프록시를 통해 실행하고, <C>cast create2</C>는{" "}
            <C>--deployer</C>를 지정하지 않으면 이 프록시를 사용합니다.
          </Item>
          <Item>
            <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C>에 있는{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext> 싱글턴 팩토리로,{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>를 제공합니다. 이 EIP의 상태는
            Stagnant입니다.
          </Item>
        </List>
        <P>
          어느 쪽이든 의존하기 전에 대상 체인의 그 주소에 코드가 있는지 확인하세요. 이 도구는 체인을
          확인하거나 무언가를 배포하지 않습니다.
        </P>
      </Section>

      <Section title="salt 검색으로 Vanity 주소 찾기">
        <P>
          <strong>Vanity 모드</strong>로 전환하고 배포자, init code(또는 그 해시), hex 프리픽스를
          입력한 뒤 <strong>Vanity Salt 찾기</strong>를 누르세요. 도구는 브라우저에서 salt 0, 1, 2
          순서로 99,999까지 시도하며, 프리픽스로 시작하는 첫 주소에서 멈춥니다(대소문자 무시). 일치한
          salt가 표시되고 salt 필드에 복사되므로, 다시 전환해 전체 계산을 볼 수 있습니다.
          deterministic deployment proxy를 배포자로, init code <C>0x00</C>과 프리픽스{" "}
          <C>cafe</C>를 쓰면 salt 22486(<C>0x...57d6</C>)과{" "}
          <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>를 찾습니다.
        </P>
        <P>
          hex 문자가 하나 늘 때마다 일치 확률은 16분의 1로 줄어듭니다. 4자 프리픽스는 평균 65,536번,
          5자 프리픽스는 1,048,576번의 시도가 필요합니다. salt 100,000개 안에서 3자 프리픽스는
          사실상 확실히 찾고, 4자 프리픽스는 약 78%, 5자 프리픽스는 약 9%의 확률로 찾습니다.
          프리픽스만 일치시킵니다. 더 긴 패턴이나 접미사에는 아래의 <C>cast create2</C> 같은 전용
          멀티스레드 또는 GPU salt 채굴기를 사용하세요.
        </P>
      </Section>

      <Section title="코드로 계산하기">
        <P>Solidity에서는 팩토리가 자신의 배포 주소를 예측할 수 있습니다(도구가 보여 주는 코드와 같습니다).</P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext>에서는{" "}
          <C>bytecode</C>나 <C>bytecodeHash</C> 중 하나를 넘기면 됩니다.
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          Foundry에서는 <C>cast compute-address</C>가 <C>--salt</C>와 함께{" "}
          <C>--init-code</C> 또는 <C>--init-code-hash</C>를 받고, <C>cast create2</C>는{" "}
          <C>--starts-with</C>, <C>--ends-with</C>, <C>--matching</C>으로 salt를 채굴합니다.
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          이와 비슷한 계산기를 더 보려면{" "}
          <PageLink href="/?category=web3" locale="ko">모든 Web3 개발자 도구</PageLink>를
          확인하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CREATE2 컨트랙트 주소는 어떻게 계산하나요?",
      answer:
        "0xff, 20바이트 배포자 주소, 32바이트 salt, init code의 keccak256을 이어 붙인 85바이트를 keccak256으로 해시하고 마지막 20바이트를 취합니다. 위의 계산기는 배포자, salt, init code(또는 그 해시)로 이 작업을 하고 모든 중간값을 보여 줍니다.",
    },
    {
      question: "CREATE와 CREATE2의 차이는 무엇인가요?",
      answer:
        "CREATE는 발신자와 그 nonce로 주소를 만들므로 이전에 배포된 컨트랙트 수에 따라 달라집니다. CREATE2는 배포자, salt, init code 해시를 사용하므로 배포 전에 주소를 알 수 있고, 같은 입력을 쓰면 항상 같은 주소가 나옵니다.",
    },
    {
      question: "생성자 인수가 CREATE2 주소를 바꾸나요?",
      answer:
        "네. ABI 인코딩된 생성자 인수가 생성 바이트코드 뒤에 붙고, 그 init code 전체가 해시됩니다. 인수 하나만 바꿔도 init code 해시가 바뀌고, 그에 따라 주소도 바뀝니다.",
    },
    {
      question: "CREATE2 주소는 모든 체인에서 같나요?",
      answer:
        "같은 팩토리가 각 체인의 같은 주소에 배포되어 있고 init code가 바이트 단위로 동일할 때만 같습니다. EraVM 컨트랙트를 쓰는 ZKsync Era처럼 자체 VM을 가진 체인은 다른 파생 방식을 쓰므로 주소가 달라집니다.",
    },
    {
      question: "CREATE2의 salt는 무엇이고 길이는 얼마여야 하나요?",
      answer:
        "salt는 배포자가 고르는 32바이트 값으로, 하나의 팩토리가 같은 코드를 여러 다른 주소에 배포할 수 있게 해 줍니다. 정확히 32바이트여야 하며, 이 도구는 10진수도 받아서 왼쪽을 채우므로 1은 0x00...01이 됩니다.",
    },
    {
      question: "CREATE2로 Vanity 컨트랙트 주소를 얻을 수 있나요?",
      answer:
        "네. 주소가 원하는 패턴이 될 때까지 salt를 시도하면 됩니다. 도구의 Vanity 모드는 hex 프리픽스에 대해 salt 0부터 99,999까지 시도하며, 3자라면 충분하고 4자도 자주 찾습니다. 문자가 하나 늘 때마다 16배 더 많은 시도가 필요하므로, 더 긴 프리픽스에는 전용 salt 채굴기가 필요합니다.",
    },
  ],
};
