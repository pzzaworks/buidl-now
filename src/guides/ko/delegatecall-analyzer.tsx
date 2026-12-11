import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Delegatecall 스토리지 충돌 분석기",
  features: [
    "Solidity의 패킹 규칙에 따라 상태 변수에 슬롯과 오프셋 할당",
    "매핑, 배열, 구조체, enum, 문자열, 컨트랙트 타입의 크기 계산",
    "슬롯을 쓰지 않는 constant, immutable, transient 변수는 건너뜀",
    "스토리지를 공유하는 프록시와 구현체의 서로 다른 변수를 표시",
    "같은 위치에 있는 변수 간의 타입 불일치를 표시",
    "__gap 배열을 감지하고 예약된 슬롯 수를 보고",
    "권장 사항과 함께 안전, 경고, 위험 판정 제공",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="프록시와 구현체의 슬롯 충돌 확인하기">
        <P>
          프록시의 상태 변수를 <strong>프록시 컨트랙트 소스 (또는 ABI)</strong>에, 구현체의 상태
          변수를 <strong>구현체 컨트랙트 소스 (또는 ABI)</strong>에 붙여 넣은 다음{" "}
          <strong>스토리지 레이아웃 분석</strong>을 누르세요. 결과에는{" "}
          <strong>안전 점수</strong>, 발견된 충돌, 인식된 모든 변수의 슬롯, 오프셋, 크기를 보여
          주는 <strong>스토리지 레이아웃 비교</strong>, 그리고 권장 사항 목록이 표시됩니다.
        </P>
        <P>
          분석은 브라우저에서 실행되는 텍스트 파서가 수행합니다. 소스는 컴파일되지 않으며,
          어디로도 전송되지 않고 저장되지도 않습니다.
        </P>
      </Section>

      <Section title="delegatecall이 스토리지를 공유하는 이유">
        <P>
          <C>delegatecall</C>은 다른 컨트랙트의 코드를 호출자의 스토리지에서, 호출자의{" "}
          <C>msg.sender</C>와 <C>msg.value</C>로 실행합니다. 프록시는 이를 이용해 구현체의 코드를
          프록시 자신의 상태에서 실행합니다. 스토리지는 변수 이름이 아니라 슬롯 번호로
          주소가 지정됩니다. 구현체의 첫 번째 변수는 프록시가 그 자리에 무엇을 두고 있든 프록시의
          슬롯 0에 놓입니다. 각 변수가 어느 슬롯을 받는지는{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity 스토리지 레이아웃 규칙
          </Ext>
          이 결정합니다.
        </P>
        <P>
          초기 프록시는 구현체 주소를 일반 변수로 선언했기 때문에 그 주소가 슬롯 0에 놓였고,
          구현체가 이를 덮어썼습니다. 이 도구가 확인하는 것이 바로 이런 경우입니다.
        </P>
        <Pre label="입력">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="결과">{`
안전 점수: 위험
스토리지 충돌 (3)
슬롯 0  높음  슬롯 0에서 스토리지 충돌: _implementation (프록시)가 _value (구현체)와 충돌합니다
슬롯 1  높음  슬롯 1에서 스토리지 충돌: _owner (프록시)가 _admin (구현체)와 충돌합니다
슬롯 0  중간  슬롯 0에서 타입 불일치: _implementation (address) vs _value (uint256)
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext>은 프록시 자신의
          데이터를 0에서 멀리 떨어진 의사 난수 슬롯으로 옮겨 이 문제를 해결했습니다. 표준
          EIP-1967 프록시는 일반 상태 변수를 선언하지 않으므로 프록시 필드는 빈{" "}
          <C>contract Proxy {"{}"}</C>로 두어도 됩니다. 이때 <C>uint256 public total;</C>과{" "}
          <C>uint256[50] private __gap;</C>을 가진 구현체는 <strong>안전</strong> 판정과
          &quot;스토리지 갭 감지됨: 향후 변수를 위해 50개 슬롯 예약됨&quot;을 받습니다.
        </P>
      </Section>

      <Section title="판정이 내려지는 방식">
        <Table
          caption="각 안전 점수의 조건"
          head={["안전 점수", "조건"]}
          rows={[
            ["위험", "프록시 변수와 그와 다른 구현체 변수가 스토리지의 바이트를 공유함 (높음)"],
            ["경고", "같은 위치에 있는 변수 간의 타입 불일치만 있음 (중간)"],
            ["안전", "충돌 없음"],
          ]}
        />
        <P>
          양쪽에 같은 이름과 타입으로 같은 슬롯과 오프셋에 선언된 같은 변수는 공유 스토리지이며
          충돌이 아닙니다. 따라서 두 레이아웃이 동일하면 <strong>안전</strong>입니다.{" "}
          <C>__gap</C>이 없어도 판정은 바뀌지 않으며, 대신 갭을 추가하라는 권장 사항이
          추가됩니다.
        </P>
      </Section>

      <Section title="슬롯이 할당되는 방식">
        <P>
          이 도구는 붙여 넣은 컨트랙트의 상태 변수를 순서대로 읽고{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity 스토리지 레이아웃 규칙
          </Ext>
          을 따릅니다. 가시성 키워드가 있든 없든 선언은 모두 포함되며, 함수 안의 지역 변수, 주석,
          문자열 내용은 포함되지 않습니다.
        </P>
        <List>
          <Item>
            값 타입은 선언 순서대로 패킹됩니다. <C>bool</C>과 enum은 1바이트, <C>address</C>와
            컨트랙트 또는 인터페이스 타입은 20바이트, <C>uintN</C>은 N/8바이트, <C>bytesN</C>은
            N바이트, 사용자 정의 값 타입은 기반 타입의 크기를 차지합니다. 현재 슬롯의 남은 공간에
            들어가지 않는 변수는 다음 슬롯에서 시작하므로, <C>uint128 a; uint128 b;</C>는 슬롯
            0을 오프셋 0과 16에서 나눠 씁니다.
          </Item>
          <Item>
            매핑, 동적 배열, <C>string</C>, <C>bytes</C>는 슬롯 하나를 통째로 차지합니다.
          </Item>
          <Item>
            구조체와 고정 크기 배열은 새 슬롯에서 시작해 슬롯 단위로 차지하며, 그 뒤에 오는
            변수도 새 슬롯에서 시작합니다. 따라서 슬롯 2에 있는 <C>bool public paused;</C> 뒤의{" "}
            <C>uint256[49] private __gap</C>은 슬롯 3에서 시작하고 &quot;스토리지 갭 감지됨: 향후
            변수를 위해 49개 슬롯 예약됨&quot;이 표시됩니다.
          </Item>
          <Item>
            <C>constant</C>, <C>immutable</C>, <C>transient</C> 변수는 스토리지 슬롯을 차지하지
            않으므로 목록에서 제외됩니다.
          </Item>
        </List>
        <P>
          인식할 수 있는 선언에 대해서는 슬롯이 solc가 보고하는 레이아웃과 일치합니다. 크기를 알 수
          있도록 struct, enum, <C>type ... is ...</C> 정의를 변수와 함께 붙여 넣으세요. 붙여 넣은
          내용에 정의되지 않은 타입 이름은 컨트랙트 또는 인터페이스 타입(20바이트)으로
          취급됩니다. import는 따라가지 않으므로 기반 컨트랙트를 상속 순서대로 먼저 붙여
          넣으세요.
        </P>
        <P>
          <C>Checkpoints.Trace224 private _history;</C>처럼 라이브러리의 구조체이거나, 함수 타입
          변수이거나, 길이가 숫자도 아니고 붙여 넣은 내용의 상수도 아닌 배열처럼 크기를 계산할 수
          없는 선언은 레이아웃 아래에 &quot;배치하지 못함: _history. 여기서는 크기를 알 수
          없으므로 그 뒤의 슬롯이 틀릴 수 있습니다.&quot;로 표시됩니다. ABI에는 스토리지 정보가
          없으므로 ABI를 붙여 넣으면 그쪽에는 &quot;스토리지 변수 없음&quot;이 표시됩니다.
        </P>
        <P>
          확실한 레이아웃이 필요하면 컴파일러에 물어보세요. Foundry의{" "}
          <C>forge inspect MyContract storageLayout</C>이나 solc의 <C>storageLayout</C> 출력
          선택은 모든 변수를 슬롯, 오프셋, 타입과 함께 나열합니다.
        </P>
      </Section>

      <Section title="구현체 버전 간 업그레이드">
        <P>
          구현체의 한 버전을 프록시 필드에, 다음 버전을 구현체 필드에 붙여 넣을 수도 있습니다.
          제자리에 그대로 있는 변수는 공유되므로 동일한 레이아웃은 <strong>안전</strong>입니다.
          기존 변수 앞에 끼워 넣은 변수는 기존 변수를 밀어냅니다. <C>address public owner;</C>와{" "}
          <C>uint256 public total;</C> 위에 <C>uint256 public fee;</C>를 추가하면 도구는{" "}
          <strong>위험</strong> 판정과 함께 &quot;슬롯 0에서 스토리지 충돌: owner (프록시)가 fee
          (구현체)와 충돌합니다&quot;를 보고합니다. 같은 자리에서 이름만 바뀐 변수도 충돌로
          보고되므로 이런 경우는 직접 확인하세요.
        </P>
        <P>업그레이드할 때의 규칙은 다음과 같습니다.</P>
        <List>
          <Item>기존 변수는 모두 같은 순서, 같은 타입으로 유지합니다.</Item>
          <Item>새 변수는 기존 변수 뒤에만 추가하거나 갭에서 떼어 씁니다.</Item>
          <Item>
            변수를 추가하면 그 변수가 쓰는 슬롯 수만큼 <C>__gap</C>을 줄여서 이후 변수들이 자기
            슬롯을 유지하게 합니다.
          </Item>
        </List>
        <P>
          OpenZeppelin의{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            업그레이드 가능한 컨트랙트 작성 가이드
          </Ext>
          가 이 규칙을 설명하며, OpenZeppelin의 업그레이드 플러그인은 버전 간에 컴파일된 레이아웃을
          비교합니다. 최근 컨트랙트는{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext> 네임스페이스
          스토리지로 순서 기반 레이아웃 자체를 피하는 경우가 많습니다. 특정 변수나 매핑 항목이
          어디에 저장되는지 계산하려면{" "}
          <ToolLink id="contract-storage-slot" locale="ko">
            스토리지 슬롯 계산기
          </ToolLink>
          를 사용하세요. 배포된 프록시가 어떤 구현체를 가리키는지 보려면{" "}
          <ToolLink id="proxy-implementation-checker" locale="ko">
            프록시 구현 검사기
          </ToolLink>
          를 사용하고, 업그레이드 후에는 이전 구현체와 새 구현체의{" "}
          <ToolLink id="bytecode-differ" locale="ko">
            바이트코드를 비교
          </ToolLink>
          하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "프록시 컨트랙트의 스토리지 충돌이란 무엇인가요?",
      answer:
        "프록시는 delegatecall로 구현체의 코드를 실행하므로 둘 다 프록시의 스토리지를 사용합니다. 프록시가 구현체도 사용하는 슬롯에 자신의 변수를 두면 한쪽의 쓰기가 다른 쪽을 덮어씁니다. EIP-1967은 프록시 데이터를 의사 난수 슬롯에 두어 이 문제를 피합니다.",
    },
    {
      question: "delegatecall 분석기는 무엇을 확인하나요?",
      answer:
        "붙여 넣은 두 소스의 상태 변수를 읽고 Solidity의 레이아웃 규칙으로 슬롯과 오프셋을 할당한 뒤, 스토리지를 공유하는 서로 다른 변수, 같은 위치의 타입 불일치, 구현체에 __gap 배열이 있는지를 보고합니다.",
    },
    {
      question: "구현체의 두 버전을 비교하는 데 쓸 수 있나요?",
      answer:
        "네, 1차 확인용으로 쓸 수 있습니다. 이전 버전을 프록시 필드에, 새 버전을 구현체 필드에 붙여 넣으세요. 이름, 타입, 위치가 그대로인 변수는 공유되어 표시되지 않고, 끼워 넣거나 순서가 바뀐 변수는 충돌로 나타납니다. 이름이 바뀐 변수도 표시되며 상속한 컨트랙트는 직접 붙여 넣어야 하므로, forge inspect나 OpenZeppelin 업그레이드 플러그인으로 최종 확인하세요.",
    },
    {
      question: "결과에서 일부 변수가 빠진 이유는 무엇인가요?",
      answer:
        "constant, immutable, transient 변수는 스토리지 슬롯을 쓰지 않으므로 의도적으로 제외됩니다. 라이브러리의 구조체처럼 크기를 알 수 없는 선언은 배치하지 못한 항목으로 표시됩니다. 상속한 컨트랙트는 따라가지 않으므로 기반 컨트랙트를 먼저 붙여 넣으세요.",
    },
    {
      question: "스토리지 갭이란 무엇인가요?",
      answer:
        "기반 컨트랙트 끝에 두는 uint256[50] private __gap 같은 고정 크기 배열입니다. 슬롯을 미리 예약해 두어, 이후 버전이 이를 상속하는 컨트랙트의 스토리지를 밀어내지 않고 변수를 추가할 수 있게 합니다. 추가한 슬롯 수만큼 갭을 줄이면 됩니다.",
    },
  ],
};
