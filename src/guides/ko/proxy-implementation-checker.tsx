import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["구현 (Implementation)", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["관리자 (Admin)", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["비콘 (Beacon)", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["EIP-1822 로직 (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "프록시 구현 주소 검사기",
  features: [
    "모든 EVM RPC로 EIP-1967 구현, 관리자, 비콘 슬롯 읽기",
    "비콘 프록시를 따라가 구현 찾기",
    "바이트코드로 ERC-1167 최소 프록시 감지",
    "레거시 EIP-1822 PROXIABLE 슬롯과 implementation() 함수로 대체 확인",
    "읽은 모든 스토리지 슬롯을 원시 값과 함께 표시",
    "Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon, BNB Smart Chain 익스플로러 링크",
  ],
  body: (
    <>
      <Section title="프록시의 구현 확인하기">
        <P>
          프록시 주소를 붙여 넣고 RPC URL은 그대로 두거나 바꾼 뒤 <strong>프록시 확인</strong>을
          누르세요. RPC 필드의 기본값은 키가 필요 없는 공개 Ethereum 메인넷 엔드포인트인{" "}
          <C>https://eth.llamarpc.com</C>입니다. 다른 EVM 체인이라면 해당 체인의 RPC URL을 붙여
          넣으세요. 조회는 브라우저에서 그 URL로 바로 전송되므로 RPC 제공자는 확인하는 주소를
          볼 수 있습니다.
        </P>
        <P>결과에는 다음이 표시됩니다.</P>
        <List>
          <Item>도구가 감지한 프록시 유형과 RPC가 보고한 체인 ID</Item>
          <Item>구현 주소, 그리고 해당 슬롯이 설정되어 있다면 관리자와 비콘</Item>
          <Item>읽은 모든 스토리지 슬롯과 32바이트 원시 값</Item>
          <Item>
            체인 ID에 따라 고른 Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon, BNB
            Smart Chain 익스플로러 링크 (그 밖의 체인에는 링크가 없음)
          </Item>
          <Item>이 프록시의 구현 슬롯을 읽는 viem 코드 조각</Item>
        </List>
        <P>
          <ToolLink id="contract-storage-slot" locale="ko">컨트랙트 스토리지 슬롯 계산기</ToolLink>
          같은 다른 컨트랙트 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">Web3 도구</PageLink> 카테고리에서 확인하세요.
        </P>
      </Section>

      <Section title="EIP-1967 스토리지 슬롯">
        <P>
          프록시는 자신의 상태를 보관하면서 모든 호출을 <C>delegatecall</C>로 구현 컨트랙트에
          전달합니다. 구현 주소는 프록시 자체의 스토리지, 그것도 구현의 변수가 절대 사용하지 않을
          슬롯에 있어야 합니다.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext>은 이 슬롯을
          고정해 두었기 때문에 어떤 도구든 찾을 수 있습니다.
        </P>
        <Table
          caption="EIP-1967 및 EIP-1822 프록시 스토리지 슬롯"
          head={["슬롯", "유도식", "값"]}
          rows={slotRows}
        />
        <P>
          <C>- 1</C>은 해시에 알려진 원상이 없도록 하기 위한 것입니다. <C>...bbc</C> 대신{" "}
          <C>...bbd</C>로 끝나는 단순한{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C>을 쓰면, 이론적으로는 조작된
          매핑 키가 이 슬롯에 떨어질 수 있습니다. 각 슬롯에는 32바이트로 왼쪽 패딩된 주소가
          들어 있으므로 주소는 마지막 20바이트입니다. 비콘 슬롯은 구현 슬롯이 비어 있을 때만
          사용하도록 되어 있습니다.
        </P>
        <P>
          EIP-1967은 변경을 기록하는 이벤트도 정의합니다. <C>Upgraded(address indexed
          implementation)</C>, <C>BeaconUpgraded(address indexed beacon)</C>,{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>입니다. 검사기는 현재 상태만
          읽습니다. 업그레이드 이력이 필요하면 <C>eth_getLogs</C>나 블록 익스플로러로 프록시의{" "}
          <C>Upgraded</C> 로그(토픽{" "}
          <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>)를
          조회하세요.
        </P>
      </Section>

      <Section title="프록시 패턴과 각각의 감지 방식">
        <P>검사기는 다음 단계를 순서대로 실행하고 처음 일치하는 곳에서 멈춥니다.</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>: 코드가 없으면 해당 주소는 이 체인의 컨트랙트가 아닙니다. 코드가
            정확히 ERC-1167 최소 프록시라면 바이트코드에서 구현을 가져옵니다.
          </Item>
          <Item>EIP-1967 구현 슬롯과 관리자 슬롯.</Item>
          <Item>
            EIP-1967 비콘 슬롯, 그다음 비콘의 <C>implementation()</C> 호출.
          </Item>
          <Item>EIP-1822 <C>PROXIABLE</C> 슬롯.</Item>
          <Item>
            <C>implementation()</C>을 노출하는 커스텀 프록시를 위해 컨트랙트 자체의{" "}
            <C>implementation()</C> 호출.
          </Item>
        </List>
        <P>이 중 어느 것으로도 주소를 찾지 못하면 도구는 해당 컨트랙트가 프록시로 보이지 않는다고 알려 줍니다.</P>
        <SubSection title="트랜스페어런트 프록시">
          <P>
            OpenZeppelin의 <C>TransparentUpgradeableProxy</C>는 구현을 EIP-1967 슬롯에, 관리자를
            관리자 슬롯에 저장합니다. 관리자만 업그레이드할 수 있으며, 관리자가 보낸 호출은 구현으로
            전달되지 않습니다. OpenZeppelin Contracts 5.x에서는 프록시가 자체 <C>ProxyAdmin</C>{" "}
            컨트랙트를 배포하므로 관리자 슬롯에는 그 컨트랙트가 들어 있고, 업그레이드할 수 있는
            것은 그 컨트랙트의 <C>owner()</C>입니다.
          </P>
        </SubSection>
        <SubSection title="UUPS (ERC-1967 슬롯, ERC-1822 레거시 슬롯)">
          <P>
            UUPS 프록시에서는 업그레이드 함수가 프록시가 아니라 구현에 있습니다. OpenZeppelin의{" "}
            <C>UUPSUpgradeable</C>은 주소를 EIP-1967 구현 슬롯에 저장하고, ERC-1822의{" "}
            <C>proxiableUUID()</C>는 업그레이드 중 호환성 확인에만 사용하므로 도구는 2단계에서
            이를 찾습니다. 원래의{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext> 초안(상태:
            Stagnant)을 기반으로 만든 오래된 프록시는 주소를{" "}
            <C>keccak256(&quot;PROXIABLE&quot;)</C>에 보관하며, 4단계에서 이를 읽습니다.
          </P>
          <P>
            EIP-1967 프록시에 대해서는 도구가 관리자 슬롯을 바탕으로 힌트를 덧붙입니다. 설정되어
            있으면 대개 트랜스페어런트 프록시이고, 비어 있으면 UUPS에서 흔한 형태입니다. 이것은
            증명이 아니라 경험적 추정이므로, 업그레이드 권한이 어떻게 부여되는지는 구현의 코드를
            읽어 확인하세요.
          </P>
        </SubSection>
        <SubSection title="비콘 프록시">
          <P>
            <C>BeaconProxy</C>는 비콘 컨트랙트의 주소를 저장하고 호출할 때마다 비콘에 구현을
            묻습니다. 비콘을 한 번 업그레이드하면 그 비콘을 가리키는 모든 프록시가 함께 바뀝니다.
            도구는 비콘 주소와 비콘의 <C>implementation()</C> 함수가 반환하는 구현을 보여 줍니다.
          </P>
        </SubSection>
        <SubSection title="최소 프록시 (ERC-1167 클론): 업그레이드 불가, 구현은 바이트코드 안에 있음">
          <P>
            <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext> 클론은 구현 주소가
            박혀 있는 45바이트짜리 코드입니다.
          </P>
          <Pre label="ERC-1167 런타임 코드">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            가운데의 20바이트(표준에서는 <C>bebebebe...</C>)가 구현입니다. 이 값은 아무것도 바꿀
            수 없으므로 클론은 업그레이드할 수 없으며, 도구는 클론에 대해 스토리지를 읽지
            않습니다. 정확히 이 45바이트 형태만 인식하며, ERC-1167에 설명된 더 짧은 배니티 주소
            변형은 나머지 확인 단계로 넘어갑니다.
          </P>
        </SubSection>
        <SubSection title="검사기가 감지하지 못하는 것">
          <List>
            <Item>함수마다 다른 facet으로 라우팅하는 Diamond(EIP-2535).</Item>
            <Item>
              싱글턴 주소를 스토리지 슬롯 0에 보관하는 Safe 프록시. <C>cast storage $PROXY 0</C>
              으로 직접 읽으세요.
            </Item>
            <Item>EIP-1967 이전에 나와 자체 슬롯을 사용하는 오래된 OpenZeppelin 프록시.</Item>
            <Item>업그레이드 이력과 구현의 소스 검증.</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="슬롯 직접 읽기">
        <P>
          모든 노드는 프록시 주소, 슬롯, 블록 태그를 주면 <C>eth_getStorageAt</C>에 응답합니다.
          먼저 <C>PROXY</C>를 프록시 주소로 설정하세요.
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          응답은 32바이트 워드입니다. 결과가{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C>이면 구현은{" "}
          <C>0x1234567890AbcdEF1234567890aBcdef12345678</C>입니다. 앞의 0 바이트 12개를 버리고
          나머지에 체크섬을 적용하면 됩니다. 모두 0인 워드는 슬롯이 비어 있다는 뜻입니다. viem에서는
          다음과 같습니다.
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext>에는 단축 명령이 있습니다.{" "}
          <C>cast implementation</C>은 EIP-1967 구현 슬롯을 읽고(<C>--beacon</C>을 붙이면 대신
          비콘 슬롯을 읽음), <C>cast admin</C>은 관리자 슬롯을, <C>cast storage</C>는 임의의
          슬롯을 읽습니다.
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            OpenZeppelin Upgrades 플러그인
          </Ext>
          을 쓰는 Hardhat 프로젝트에서는 <C>upgrades.erc1967.getImplementationAddress(proxy)</C>,{" "}
          <C>getAdminAddress</C>, <C>getBeaconAddress</C>가 같은 일을 하고,{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C>은 비콘을 따라갑니다.
        </P>
      </Section>

      <Section title="중요한 이유: 업그레이드 위험">
        <P>
          업그레이드를 제어하는 사람은 토큰을 옮기는 로직을 포함해 주소 뒤의 코드를 교체할 수
          있습니다. 프록시와 연동하거나 승인하기 전에 그것이 누구인지 확인하세요.
        </P>
        <List>
          <Item>
            <strong>트랜스페어런트</strong>: 관리자 슬롯. 그것이 <C>ProxyAdmin</C> 컨트랙트라면
            그 <C>owner()</C>를 따라가세요.
          </Item>
          <Item>
            <strong>UUPS</strong>: 구현의 업그레이드 함수에 있는 검사로, 흔히 <C>owner()</C>나
            역할입니다. 역할과 owner 함수를 통해{" "}
            <ToolLink id="access-control-visualizer" locale="ko">누가 업그레이드할 수 있는지 확인</ToolLink>
            할 수 있습니다.
          </Item>
          <Item>
            <strong>비콘</strong>: 비콘을 변경할 수 있는 주체로, 보통 비콘의 <C>owner()</C>입니다.
          </Item>
        </List>
        <P>
          그런 다음 그 주소가 무엇인지 살펴보세요. 외부 소유 계정(코드 없음)이라면 키 하나로
          언제든 업그레이드할 수 있다는 뜻입니다. 멀티시그는 여러 서명자가 필요하고, 타임락은
          변경이 적용되기 전에 사용자가 대응할 수 있도록 지연을 추가합니다. 직접 업그레이드하는
          쪽이라면{" "}
          <ToolLink id="timelock-transaction-builder" locale="ko">타임락 업그레이드를 만들거나</ToolLink>{" "}
          <ToolLink id="safe-batch-builder" locale="ko">Safe 일괄 트랜잭션 빌더</ToolLink>로
          멀티시그용 호출을 묶을 수 있습니다.
        </P>
        <P>
          프록시가 새 코드를 가리키게 하기 전에{" "}
          <ToolLink id="delegatecall-analyzer" locale="ko">업그레이드 전에 스토리지 레이아웃을 확인</ToolLink>
          하세요. 새 구현은 기존 변수를 같은 슬롯에 유지해야 합니다. 업그레이드 후에는 이
          검사기로 구현을 다시 읽고, 이전 주소와 새 주소의{" "}
          <ToolLink id="bytecode-differ" locale="ko">구현 바이트코드를 비교</ToolLink>하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "프록시 컨트랙트의 구현 주소는 어떻게 찾나요?",
      answer:
        "eth_getStorageAt으로 EIP-1967 구현 슬롯 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc를 읽고 마지막 20바이트를 가져오세요. 위의 검사기가 이 작업을 해 주며, 비콘 프록시, ERC-1167 클론, 레거시 EIP-1822 슬롯, implementation() 함수가 있는 컨트랙트도 처리합니다.",
    },
    {
      question: "EIP-1967 구현 슬롯이란 무엇인가요?",
      answer:
        "스토리지 슬롯 bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)이며, 값은 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc입니다. 표준 프록시는 로직 컨트랙트의 주소를 32바이트로 왼쪽 패딩해 이곳에 저장합니다.",
    },
    {
      question: "트랜스페어런트, UUPS, 비콘 프록시의 차이는 무엇인가요?",
      answer:
        "트랜스페어런트 프록시는 업그레이드 함수가 프록시 자체에 있으며 관리자만 호출할 수 있습니다. UUPS 프록시는 업그레이드 함수를 구현에 둡니다. 비콘 프록시는 별도의 비콘 컨트랙트에 구현을 물으므로 비콘을 한 번 업그레이드하면 여러 프록시가 한꺼번에 바뀝니다.",
    },
    {
      question: "누가 프록시를 업그레이드할 수 있는지 어떻게 알 수 있나요?",
      answer:
        "트랜스페어런트 프록시라면 관리자 슬롯을 읽고, 그곳에 ProxyAdmin 컨트랙트가 있다면 그 owner()를 확인하세요. UUPS라면 구현의 업그레이드 함수에 걸린 접근 제어를 확인하세요. 흔히 owner()나 역할입니다. 비콘 프록시라면 비콘의 소유자를 확인하세요. 그런 다음 그 주소가 단일 키인지, 멀티시그인지, 타임락인지 알아보세요.",
    },
    {
      question: "검사기가 내 컨트랙트를 프록시가 아니라고 하는 이유는 무엇인가요?",
      answer:
        "어떤 확인 단계에서도 주소를 찾지 못했기 때문입니다. EIP-1967 구현 슬롯과 비콘 슬롯, EIP-1822 슬롯이 비어 있고, 코드가 ERC-1167 클론이 아니며, 컨트랙트에 implementation() 함수가 없습니다. 일반 컨트랙트이거나 Diamond, Safe 프록시, 오래된 커스텀 프록시처럼 도구가 읽지 못하는 패턴일 수 있습니다. RPC URL이 컨트랙트가 있는 체인의 것인지도 확인하세요.",
    },
    {
      question: "Ethereum 외의 체인에서도 작동하나요?",
      answer:
        "네, 모든 EVM 체인에서 작동합니다. 기본 Ethereum 메인넷 RPC URL을 해당 체인의 RPC URL로 바꾸세요. 슬롯은 어디서나 같습니다. 익스플로러 링크는 Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon, BNB Smart Chain에서 표시되며, 다른 체인에서는 링크 없이 주소만 표시됩니다.",
    },
  ],
};
