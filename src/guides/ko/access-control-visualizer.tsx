import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00 (bytes32 영값)" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "스마트 컨트랙트 접근 제어 시각화 도구",
  features: [
    "함수 이름을 보고 ABI를 AccessControl, Ownable, 역할 기반 중 하나로 분류",
    "권한이 필요한 함수를 OWNER, DEFAULT_ADMIN_ROLE, 관례적인 역할별로 묶어 표시",
    "단일 단계 소유권 이전, renounceOwnership, 보호되지 않은 함수에 대한 경고",
    "ABI나 API 키 없이 배포된 컨트랙트를 분석하며, 프록시를 따라 구현 컨트랙트까지 추적",
    "소유자, 대기 중인 소유자, 기본 관리자, 일시 정지 상태, 역할 관리자, 역할 멤버를 온체인에서 읽기",
  ],
  body: (
    <>
      <Section title="컨트랙트를 누가 제어하는지 분석하기">
        <P>
          이 도구에는 두 가지 입력 모드가 있습니다. <strong>직접 ABI</strong> 모드에서는 컨트랙트의
          ABI를 <strong>컨트랙트 ABI (JSON)</strong>에 붙여넣습니다. <strong>컨트랙트 주소</strong>{" "}
          모드에서는 주소를 입력하고 <strong>RPC URL</strong>은 그대로 두거나 바꿉니다. 그런 다음{" "}
          <strong>접근 제어 분석</strong>을 누릅니다.
        </P>
        <P>결과에는 다음이 표시됩니다.</P>
        <List>
          <Item>
            <strong>접근 제어 유형</strong>: 함수에 <C>hasRole</C>과 <C>getRoleAdmin</C>이 있으면{" "}
            <C>AccessControl</C>, <C>owner</C>와 <C>transferOwnership</C>이 있으면 <C>Ownable</C>,{" "}
            <C>hasRole</C>만 있으면 <C>Roles</C>, 그 밖에는 <C>Unknown</C>입니다.
          </Item>
          <Item>해당하는 경우 <strong>보안 경고</strong></Item>
          <Item>
            <strong>역할 계층</strong>: 각 역할이 자신의 관리자 역할 아래에 들여쓰기되어 표시됩니다.
          </Item>
          <Item>
            <strong>역할 및 함수</strong>: 각 역할 아래에 묶인 함수 목록입니다.
          </Item>
          <Item>
            <strong>상태 변경 함수</strong>: 이름에 <C>set</C>, <C>change</C>, <C>update</C>,{" "}
            <C>withdraw</C>, <C>transfer</C>, <C>grant</C>, <C>revoke</C>가 들어간 함수로, 직접
            확인해야 할 체크리스트 역할을 합니다.
          </Item>
        </List>
        <P>
          ABI 모드는 전적으로 브라우저에서 실행됩니다. 주소 모드는 브라우저에서 입력란의 RPC URL로
          읽기 전용 JSON-RPC 요청을 보내며, 이 URL의 기본값은 공개 Ethereum 메인넷
          엔드포인트(<C>https://ethereum-rpc.publicnode.com</C>)이므로 해당 제공자는 주소를 볼 수
          있습니다. 다른 EVM 체인이라면 그 체인의 RPC URL을 붙여넣으세요.
        </P>
      </Section>

      <Section title="ABI 읽기: Ownable 예시">
        <P>
          ABI 분석은 코드가 아니라 함수 이름과 상태 변경 여부(mutability)를 바탕으로 합니다.{" "}
          <C>owner</C>, <C>transferOwnership</C>, <C>renounceOwnership</C>, <C>mint</C>,{" "}
          <C>setFee</C>, <C>withdraw</C>가 있는 ABI는 다음 결과를 냅니다.
        </P>
        <Pre label="결과">{`
접근 제어 유형        Ownable
보안 경고             단일 단계 소유권 이전이 감지되었습니다 - 2단계 이전 사용을 고려하세요
                      renounceOwnership()이 존재합니다 - 컨트랙트 포기를 허용하는 것이 의도된 것인지 확인하세요
역할 및 함수          OWNER: transferOwnership(), renounceOwnership()
                      MINTER_ROLE: mint()
상태 변경 함수        transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          여기서 <C>MINTER_ROLE</C>은 온체인 역할이 아니라 라벨입니다. 이름에 <C>mint</C>,{" "}
          <C>pause</C>, <C>burn</C>, <C>upgrade</C>가 들어간 함수는 그에 맞는 관례적인 역할 이름
          아래에 묶입니다. <C>AccessControl</C> 컨트랙트에서만 이 역할들의 관리자가{" "}
          <C>DEFAULT_ADMIN_ROLE</C>로 가정되며, 그래서 계층에서 그 한 단계 아래에 놓입니다.
          이름에 <C>role</C>이 들어간 인자를 받는 함수는 <C>ROLE_BASED_ACCESS</C> 그룹에도
          모입니다.
        </P>
        <P>
          이름을 기준으로 하기 때문에 ABI 모드는 <C>setFee</C>가 실제로 <C>onlyOwner</C>로
          보호되는지 알 수 없고, ERC-20 <C>transfer</C> 같은 평범한 함수도 상태 변경 목록에
          나타납니다. 소스 코드를 읽고 하나씩 확인하세요. ABI는 JSON 배열이어야 합니다.{" "}
          <C>{`{"abi": [...]}`}</C> 같은 빌드 아티팩트 전체는 거부되므로, 그 안의 <C>abi</C> 값만
          붙여넣으세요.
        </P>
      </Section>

      <Section title="배포된 컨트랙트를 주소로 분석하기">
        <P>
          주소 모드에는 ABI도, 익스플로러 API 키도 필요 없습니다. 먼저 해당 주소가 프록시인지
          확인하고(ERC-1167 클론, EIP-1967 구현 슬롯 또는 비콘 슬롯, EIP-1822 슬롯,{" "}
          <C>implementation()</C> 함수, 또는 예전 OpenZeppelin의{" "}
          <C>org.zeppelinos.proxy.implementation</C> 슬롯), 그다음 구현 컨트랙트의 코드를
          읽습니다. Solidity의 함수 디스패처는 호출의 4바이트 셀렉터를 스택에 push된 상수와
          비교하므로, 도구는 바이트코드에서 미리 정해진 알려진 함수 목록의 셀렉터를 찾습니다.
          대상은 Ownable과 Ownable2Step 함수, enumerable getter를 포함한 AccessControl 함수,{" "}
          <C>defaultAdmin</C>, <C>DEFAULT_ADMIN_ROLE</C>, <C>MINTER_ROLE</C>, <C>PAUSER_ROLE</C>,{" "}
          <C>BURNER_ROLE</C>, <C>UPGRADER_ROLE</C> getter, <C>paused</C>, <C>pause</C>,{" "}
          <C>unpause</C>, <C>mint</C>, <C>burn</C>, <C>burnFrom</C>, <C>upgradeTo</C>,{" "}
          <C>upgradeToAndCall</C>입니다.
        </P>
        <P>
          그런 다음 찾아낸 읽기 함수를 프록시를 통해 호출하고, 결과를{" "}
          <strong>온체인 상태</strong> 아래에 표시합니다. 프록시 유형과 구현 컨트랙트, 프록시
          관리자, <C>owner()</C>, <C>pendingOwner()</C>, <C>defaultAdmin()</C> 주소,{" "}
          <C>paused()</C> 값, 그리고 알려진 각 역할에 대해 <C>getRoleAdmin</C>으로 읽은 관리자와,
          AccessControlEnumerable 컨트랙트라면 멤버 수 및 최대 10명의 멤버가 표시됩니다.
          체인에서 읽은 관리자는 계층에서 가정된 관리자를 대체합니다.
        </P>
        <P>
          다른 이름이나 다른 파라미터 타입을 가진 함수는 목록에 없으므로 보고되지 않으며, 다른
          이름의 커스텀 역할도 읽지 않습니다. 전체 그림을 보려면 검증된 ABI를 직접 ABI 모드에도
          붙여넣으세요.
        </P>
      </Section>

      <Section title="역할 식별자">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>
          에서 역할은 <C>bytes32</C>이며, 보통 역할 이름의 keccak256 해시입니다. 모든 역할에는
          그 역할을 부여하고 회수할 수 있는 관리자 역할이 있으며, <C>DEFAULT_ADMIN_ROLE</C>은
          자기 자신을 포함한 모든 역할의 기본 관리자입니다. 도구가 사용하는 id는 다음과 같습니다.
        </P>
        <Table caption="시각화 도구가 사용하는 역할 id" head={["역할", "도출 방식", "Id"]} rows={roleRows} />
        <P>
          다른 역할 이름의 id를 계산하려면{" "}
          <ToolLink id="keccak-hash" locale="ko">Keccak-256 도구</ToolLink>로 해시하세요.
        </P>
      </Section>

      <Section title="경고의 의미">
        <List>
          <Item>
            <strong>단일 단계 소유권 이전</strong>: 컨트랙트에 <C>transferOwnership</C>은 있지만{" "}
            <C>acceptOwnership</C>이 없습니다. 새 소유자 주소에 오타가 있으면 아무도 제어하지 못하는
            주소에 컨트랙트가 넘어갑니다. OpenZeppelin의 Ownable2Step은 새 소유자가 먼저 수락하도록
            합니다.
          </Item>
          <Item>
            <strong>renounceOwnership()이 존재합니다</strong>: 소유자가 소유권을 영구히 포기할 수
            있으며, 그러면 모든 <C>onlyOwner</C> 함수도 사용할 수 없게 됩니다.
          </Item>
          <Item>
            <strong>권한이 필요한 함수가 감지되었지만 접근 제어를 찾을 수 없습니다</strong>: 이름에{" "}
            <C>mint</C>, <C>burn</C>, <C>pause</C>, <C>upgrade</C>, <C>withdraw</C>가 들어간
            함수가 있지만, 이를 보호하는 장치가 없습니다. <C>owner</C>, <C>hasRole</C>,{" "}
            <C>getRoleAdmin</C>, <C>defaultAdmin</C>이 없고, 역할 인자를 받는 함수도,{" "}
            <C>onlyX</C> 헬퍼도, <C>isMinter</C> 같은 OpenZeppelin 2.x 역할 함수도 없는
            경우입니다. 관례적인 역할 그룹(<C>mint</C>에 대한 MINTER_ROLE 등)은 이름으로 묶은 것일
            뿐 접근 제어로 치지 않으므로, <C>mint</C>만 덩그러니 있는 ABI는 이 경고를 받습니다.
            ERC20Burnable의 표준 <C>burn(uint256)</C>과 <C>burnFrom(address,uint256)</C>은 호출자
            자신의 토큰이나 승인받은 토큰만 소각하므로 권한이 필요한 함수로 세지 않습니다.
          </Item>
          <Item>
            <strong>상태 변경 함수</strong>: 이름에 <C>set</C>, <C>change</C>, <C>update</C>가
            들어간 함수가 다섯 개를 넘는 경우입니다.
          </Item>
        </List>
        <P>
          소유자나 관리자를 알아냈다면 그것이 무엇인지 확인하세요. 일반 계정이라면 키 하나가
          컨트랙트를 제어한다는 뜻이고, 멀티시그나 타임락이라면 서명자나 지연 시간이 더해집니다.
          프록시의 경우{" "}
          <ToolLink id="proxy-implementation-checker" locale="ko">프록시 구현 검사기</ToolLink>
          가 구현 슬롯과 관리자 슬롯을 보여주고,{" "}
          <ToolLink id="timelock-transaction-builder" locale="ko">타임락 트랜잭션 빌더</ToolLink>
          는 타임락을 거치는 관리자 호출을 준비하는 데 도움이 됩니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "스마트 컨트랙트의 소유자는 어떻게 알아내나요?",
      answer:
        "owner() 함수를 호출하거나 이 도구의 컨트랙트 주소 모드를 사용하세요. 이 모드는 프록시가 있으면 먼저 구현 컨트랙트까지 따라간 뒤, 바이트코드에서 owner(), pendingOwner(), defaultAdmin()을 찾아 입력한 RPC URL로 호출하고 그 주소를 보여줍니다.",
    },
    {
      question: "DEFAULT_ADMIN_ROLE이란 무엇인가요?",
      answer:
        "OpenZeppelin AccessControl에서 id가 0x00인 역할입니다. 자기 자신을 포함한 모든 역할의 기본 관리자이므로, 이 역할을 가진 계정은 다른 관리자가 지정되지 않은 모든 역할을 부여하고 회수할 수 있습니다.",
    },
    {
      question: "배포된 컨트랙트를 분석하려면 ABI가 필요한가요?",
      answer:
        "아니요. 주소 모드는 배포된 바이트코드에서 알려진 접근 제어 함수의 셀렉터를 찾고 온체인 상태를 읽습니다. 다른 이름의 함수는 찾지 못하므로, 검증된 ABI를 직접 ABI 모드에 붙여넣으면 더 완전한 목록을 얻을 수 있습니다.",
    },
    {
      question: "왜 컨트랙트에 없는 역할이 표시되나요?",
      answer:
        "ABI 모드에서는 역할을 함수 이름으로 추론합니다. mint가 들어간 함수는 역할이 전혀 없는 Ownable 컨트랙트에서도 MINTER_ROLE 아래에 묶입니다. 역할 이름은 권한이 필요한 함수의 그룹으로 보고, 실제 검사는 소스 코드에서 확인하세요.",
    },
    {
      question: "시각화 도구가 내 데이터를 어딘가로 보내나요?",
      answer:
        "직접 ABI 모드는 브라우저에서만 실행됩니다. 컨트랙트 주소 모드는 브라우저에서 양식의 RPC URL로 읽기 전용 JSON-RPC 요청을 보내며, 기본값은 공개 Ethereum 메인넷 엔드포인트입니다.",
    },
  ],
};
