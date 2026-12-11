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

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Solidity 스토리지 슬롯 계산기",
  features: [
    "매핑 값의 스토리지 슬롯: keccak256(h(k) . p)",
    "매핑 키: address, uintN, intN, bytes1~bytes32, bool, string, bytes",
    "키 개수에 제한 없는 중첩 매핑, 키마다 그 이후 슬롯 표시",
    "동적 배열 요소, 32바이트 이하 요소의 패킹 반영",
    "여러 슬롯을 차지하는 배열 요소(64 또는 96바이트)",
    "기본 슬롯은 10진수 또는 이전 계산의 0x 결과로 입력",
  ],
  body: (
    <>
      <Section title="매핑 스토리지 슬롯 계산하기">
        <P>
          <strong>매핑</strong> 모드에서 매핑 자체의 슬롯 번호를 입력하고, 키 타입을 고른 뒤 키를
          입력하고 <strong>계산</strong>을 누릅니다. 결과는 값이 저장된 32바이트 슬롯입니다. 중첩
          매핑의 경우 추가 단계마다 <strong>중첩 키 추가</strong>를 한 번씩 누르세요. 도구는 각 키
          이후의 슬롯을 보여 주고, 마지막에 최종 슬롯을 보여 줍니다. <strong>동적 배열</strong>{" "}
          모드에서는 배열의 슬롯, 요소 인덱스, 요소 크기(바이트)를 입력하면 요소의 슬롯과 그 슬롯
          안에서의 바이트 오프셋을 얻을 수 있습니다.
        </P>
        <P>
          계산은 네트워크 호출 없이 브라우저 안에서 실행되며, 도구는 입력을 전송하거나 저장하지
          않습니다. 체인을 읽지도 않습니다. 슬롯에 있는 값을 보려면 아래에 나온 대로{" "}
          <C>eth_getStorageAt</C>을 사용하세요.
        </P>
      </Section>

      <Section title="Solidity의 스토리지 배치 방식">
        <P>
          컨트랙트 스토리지는 32바이트 슬롯 번호를 32바이트 워드에 대응시키는 맵입니다. 상태
          변수는 선언 순서대로 0부터 슬롯을 받습니다(상속된 컨트랙트가 먼저입니다).{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity 스토리지 레이아웃 문서
          </Ext>
          의 규칙은 다음과 같습니다.
        </P>
        <List>
          <Item>슬롯의 첫 번째 항목은 하위 바이트 쪽(오른쪽 끝)에 정렬되어 저장됩니다.</Item>
          <Item>값 타입은 필요한 만큼의 바이트만 사용합니다.</Item>
          <Item>값이 슬롯의 남은 공간에 들어가지 않으면 다음 슬롯으로 넘어갑니다.</Item>
          <Item>구조체와 배열 데이터는 항상 새 슬롯에서 시작하며, 그 뒤에 오는 항목도 마찬가지입니다.</Item>
          <Item>
            매핑과 동적 배열은 자기 위치에서 슬롯 하나를 차지하지만, 내용은 그 슬롯으로 계산한
            해시 슬롯에 저장됩니다.
          </Item>
        </List>
        <SubSection title="변수의 기본 슬롯 찾기">
          <P>
            가능하면 손으로 세지 마세요. Foundry에서는{" "}
            <C>forge inspect MyContract storageLayout</C>이 모든 변수를 슬롯, 바이트 오프셋, 타입과
            함께 출력합니다. solc에서는 표준 JSON의 <C>outputSelection</C>에서{" "}
            <C>storageLayout</C>을 요청하세요. 둘 다 같은 컴파일러 출력을 읽으며, 상속된 변수도
            포함됩니다.
          </P>
        </SubSection>
        <SubSection title="작은 값의 패킹">
          <P>
            WETH9은 <C>string name</C>, <C>string symbol</C>, <C>uint8 decimals</C>를 선언한 뒤{" "}
            <C>mapping balanceOf</C>와 <C>mapping allowance</C>를 선언합니다. 각 문자열이 슬롯 하나를
            통째로 차지하므로 <C>decimals</C>는 슬롯 2에 홀로 있고(워드가 <C>0x12</C>, 즉 18로
            끝납니다), <C>balanceOf</C>는 슬롯 3입니다. 나란히 선언된 <C>uint128</C> 변수 두 개는
            한 슬롯을 공유하며, 첫 번째 변수가 하위 16바이트에 들어갑니다.
          </P>
        </SubSection>
      </Section>

      <Section title="매핑 슬롯 공식">
        <P>
          슬롯 <C>p</C>에 있는 매핑에서 키 <C>k</C>의 값 위치를 문서는 다음과 같이 제시합니다.
        </P>
        <Pre label="Solidity 문서">{`keccak256(h(k) . p)`}</Pre>
        <P>
          여기서 <C>.</C>는 이어 붙이기이고 <C>p</C>는 32바이트로 씁니다. 값 타입의 경우{" "}
          <C>h</C>는 키를 메모리에 저장되는 방식대로 32바이트로 패딩합니다. 주소와 부호 없는
          정수는 왼쪽에 0을 채우고, 음수 정수는 부호 확장하며, <C>bytesN</C>은 오른쪽에 패딩하고,{" "}
          <C>bool</C>은 0 또는 1로 씁니다. Solidity로는{" "}
          <C>keccak256(abi.encode(key, slot))</C>입니다. 값 타입 키에는 <C>abi.encodePacked</C>를
          쓰지 마세요. 패딩을 하지 않아서 다른 바이트를 해시하게 됩니다.
        </P>
        <SubSection title="address 키와 uint 키">
          <P>
            슬롯 0에 있는 <C>mapping(address =&gt; uint256) balances</C>와 키{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>의 경우 슬롯은{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>입니다. 같은 키가
            WETH9의 <C>balanceOf</C>(슬롯 3)에서는{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>에 있습니다.{" "}
            <C>uint</C> 키는 10진수나 16진수로 입력할 수 있으며, <C>0x01</C>과 <C>1</C>은 같은
            슬롯을 줍니다.
          </P>
        </SubSection>
        <SubSection title="string 키와 bytes 키(패딩 없음)">
          <P>
            <C>string</C>과 <C>bytes</C> 키의 경우 <C>h(k)</C>는 패딩도 길이도 없는 원시 데이터이므로,
            해시 입력은 키 바이트 뒤에 32바이트 슬롯이 붙은 형태입니다. 슬롯 1에 있는{" "}
            <C>mapping(string =&gt; uint256)</C>에서 키 <C>alice</C>는{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>에 있습니다.{" "}
            <C>string</C> 키 타입을 고르고 텍스트를 그대로 입력하세요. 0x 16진수 데이터에는{" "}
            <C>bytes</C>를 고르세요.
          </P>
        </SubSection>
      </Section>

      <Section title="중첩 매핑">
        <P>
          중첩 매핑은 가장 바깥쪽 키부터 키마다 공식을 한 번씩 적용합니다. 첫 번째 키로 찾은
          슬롯이 두 번째 키의 <C>p</C>가 됩니다. 문서의 예시는 슬롯 0에 <C>uint x</C>를, 슬롯 1에{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C>를 선언하며, 여기서{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>입니다. 슬롯을 1로, 첫 번째 키를{" "}
          <C>uint</C> 4로 설정하고 중첩 <C>uint</C> 키 9를 추가하면 도구는 다음을 보여 줍니다.
        </P>
        <Table
          head={["단계", "슬롯"]}
          rows={[
            [<>키 1 이후: <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>키 2 이후: <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          도구는 구조체의 첫 번째 슬롯을 반환합니다. 구조체 멤버는 거기서부터 패킹 규칙을
          따릅니다. <C>a</C>와 <C>b</C>가 첫 번째 슬롯을 공유하므로 <C>c</C>는 한 슬롯 뒤에
          있습니다. 멤버의 슬롯 오프셋은 직접 더하세요. <C>mapping(address =&gt;
          mapping(address =&gt; uint256)) allowance</C>도 주소 키 두 개로 같은 방식으로 작동합니다.
          owner가 먼저, 그다음이 spender입니다.
        </P>
      </Section>

      <Section title="동적 배열, bytes, string">
        <P>
          슬롯 <C>p</C>에 있는 동적 배열은 길이를 <C>p</C>에 저장합니다. 데이터는{" "}
          <C>keccak256(p)</C>에서 시작하며 정적 배열처럼 배치됩니다. 요소가 하나씩 이어지고, 요소가
          16바이트 이하이면 슬롯을 공유합니다. 슬롯 2에 있는 <C>uint256[]</C>의 경우 데이터는{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C>에서 시작하고
          요소 5는 <C>...5ad3</C>(시작 + 5)에 있습니다.
        </P>
        <Table
          head={["요소 크기", "슬롯당 개수", "예시: 슬롯 2에 있는 배열의 인덱스 40"]}
          rows={[
            ["32바이트 (uint256, bytes32)", "1", "시작 + 40, 오프셋 0"],
            ["20바이트 (address)", "1", "시작 + 40, 오프셋 0"],
            ["16바이트 (uint128)", "2", "시작 + 20, 오프셋 0"],
            ["1바이트 (uint8, bool)", "32", "시작 + 1, 오프셋 8"],
            ["64바이트 (슬롯 2개짜리 struct)", "슬롯 2개당 요소 1개", "시작 + 80, 오프셋 0"],
          ]}
        />
        <P>
          오프셋은 슬롯의 오른쪽(하위) 끝에서부터 바이트 단위로 셉니다. 따라서 오프셋 8에 있는{" "}
          <C>uint8</C>은 오른쪽에서 아홉 번째 바이트입니다. 도구에서 요소 크기를 고르세요.
          구조체의 경우 슬롯 두 개나 세 개를 꽉 채우는 구조체에는 64 또는 96을 사용합니다.
        </P>
        <P>
          <C>bytes</C>와 <C>string</C> 상태 변수는 여기서 설명하지만 도구가 계산하지는 않습니다.
          31바이트까지는 데이터가 변수 자신의 슬롯에 왼쪽 정렬로 들어가고, 가장 낮은 바이트에{" "}
          <C>length * 2</C>가 들어갑니다. WETH9의 슬롯 0에는{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>가 들어 있습니다.
          텍스트 <C>Wrapped Ether</C>와 <C>0x1a</C>(13 * 2)입니다. 32바이트부터는 슬롯에{" "}
          <C>length * 2 + 1</C>이 들어가고 데이터는 <C>keccak256(p)</C>에서 시작하므로, 가장 낮은
          비트로 짧은 값과 긴 값을 구분합니다.
        </P>
      </Section>

      <Section title="eth_getStorageAt으로 값 읽기">
        <P>
          슬롯을 구하면 어떤 노드든 원시 32바이트 워드를 반환합니다. viem으로는 다음과 같습니다(도구가
          생성하는 코드 조각).
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry는 명령줄에서 같은 단계를 제공합니다. <C>cast index</C>는 매핑 슬롯을 계산하고{" "}
          <C>cast storage</C>는 그 슬롯을 읽습니다. 테스트에서는{" "}
          <C>vm.store(target, slot, value)</C>가 슬롯에 직접 쓰는데, 예를 들어 계정에 토큰 잔액을
          줄 때 씁니다.{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="ko">vm.store 치트코드를 생성</ToolLink>할
          수 있습니다.
        </P>
        <Pre label="셸 (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          해시 단계를 직접 확인하려면 키 바이트 뒤에 32바이트 슬롯을 붙여{" "}
          <ToolLink id="keccak-hash" locale="ko">Keccak-256 해시</ToolLink> 도구에 넣어 보세요.
        </P>
      </Section>

      <Section title="업그레이드 가능한 컨트랙트: 고정 슬롯과 네임스페이스 슬롯">
        <P>
          프록시와 구현 컨트랙트는 하나의 스토리지 공간을 공유하므로, 프록시는 자기 데이터를 슬롯
          0에서 멀리 떨어진 해시 슬롯에 둡니다.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext>은 구현 주소를{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>에 두는데, 이는{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>입니다. 배포된 프록시의{" "}
          <ToolLink id="proxy-implementation-checker" locale="ko">EIP-1967 프록시 슬롯을 읽을</ToolLink>{" "}
          수 있고, 업그레이드 전에{" "}
          <ToolLink id="delegatecall-analyzer" locale="ko">스토리지 레이아웃 호환성을 확인</ToolLink>할
          수 있습니다.
        </P>
        <P>
          최신 패턴은 변수 그룹 전체를 슬롯 0에서 멀리 옮깁니다. ERC-7201 네임스페이스
          스토리지(<C>cast index-erc7201 &lt;id&gt;</C>가 기본 슬롯을 계산합니다)와 Solidity의{" "}
          <C>layout at</C> 지정자가 그 예입니다. <C>contract C is A, B layout at 42</C>처럼 쓰면
          컨트랙트 상태 변수의 슬롯이 이동합니다. 이 도구는 ERC-7201 슬롯을 계산하지 않지만, 기본
          슬롯을 구했다면 여기에 16진수로 입력해 그로부터 매핑 슬롯과 배열 슬롯을 계산할 수
          있습니다. 더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">Web3 개발자 도구</PageLink>를 참고하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Solidity에서 매핑의 스토리지 슬롯은 어떻게 계산하나요?",
      answer:
        "매핑 자체의 슬롯 p와 키 k를 가져와 키를 32바이트로 패딩한 뒤(string 키나 bytes 키가 아닌 경우) 해시합니다: keccak256(abi.encode(k, p)). 슬롯 0에 있는 mapping(address => uint256)과 키 0xd8dA...6045의 경우 결과는 0xfca351f4...4a33입니다. 위의 계산기는 모든 키 타입에 대해 이 작업을 수행합니다.",
    },
    {
      question: "중첩 매핑은 어떻게 저장되나요?",
      answer:
        "각 단계는 바로 위 단계의 슬롯에 매핑 공식을 적용하며, 가장 바깥쪽 키부터 시작합니다: data[a][b]는 keccak256(b . keccak256(a . p))에 있습니다. 도구에서 단계마다 중첩 키를 하나씩 추가하면 각 키 이후의 슬롯이 표시됩니다.",
    },
    {
      question: "동적 배열 요소는 어디에 저장되나요?",
      answer:
        "배열의 슬롯 p에는 길이가 들어 있고, 요소는 keccak256(p)에서 시작합니다. uint256[]의 요소 i는 keccak256(p) + i에 있습니다. 더 작은 요소는 슬롯을 공유하므로 uint8 값 32개가 슬롯 하나에 들어갑니다. 동적 배열 모드는 슬롯과 바이트 오프셋을 반환합니다.",
    },
    {
      question: "상태 변수가 어떤 슬롯을 쓰는지 어떻게 알 수 있나요?",
      answer:
        "컴파일러에게 물어보세요. forge inspect MyContract storageLayout이나 solc 표준 JSON의 storageLayout 출력이 모든 변수를 슬롯, 오프셋과 함께 나열합니다. 간단한 컨트랙트는 손으로 세어도 되지만, 상속과 패킹이 있으면 틀리기 쉽습니다.",
    },
    {
      question: "eth_getStorageAt으로 매핑 값을 어떻게 읽나요?",
      answer:
        "슬롯을 계산한 다음 컨트랙트 주소, 슬롯, 블록 태그로 eth_getStorageAt을 호출하거나 viem의 getStorageAt 또는 cast storage를 사용하세요. 결과는 원시 32바이트 워드이므로, 패킹된 값은 오프셋과 크기에 맞춰 잘라 내야 합니다.",
    },
    {
      question: "계산한 스토리지 슬롯이 왜 틀리나요?",
      answer:
        "흔한 원인은 잘못된 기본 슬롯(상속이나 패킹), 값 타입 키에 abi.encode 대신 abi.encodePacked 사용, 잘못된 키 타입, 프록시가 아닌 구현 컨트랙트를 읽은 경우입니다. 값이 구조체 안에 있다면 구조체 멤버 오프셋을 더했는지도 확인하세요.",
    },
  ],
};
