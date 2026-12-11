import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "스마트 컨트랙트 크기 계산기 (EIP-170 24 KB 제한)",
  features: [
    "0x 접두사 유무와 관계없이 hex 바이트코드의 바이트 크기 계산",
    "EIP-170 제한인 24,576바이트 대비 비율과 남은 바이트",
    "세 단계의 상태 표시와 제한에 가까울 때의 최적화 팁",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="컨트랙트 바이트코드 크기 측정">
        <P>
          <strong>컨트랙트 바이트코드 (Hex)</strong>에 hex를 붙여 넣고{" "}
          <strong>크기 계산</strong>을 누르세요. 도구는 앞쪽의 <C>0x</C>를 제거하고, 나머지가
          자릿수가 짝수인 16진수인지 확인한 뒤 hex 두 자리를 1바이트로 셉니다. 바이트와 KB 단위의
          크기, 24,576바이트 제한 대비 진행률 막대, <strong>현재 크기</strong>와{" "}
          <strong>남은 용량</strong> 바이트가 표시됩니다.
        </P>
        <P>
          직접 확인해 볼 수 있는 작은 예로, ERC-1167 최소 프록시의 런타임 코드는 45바이트입니다.
        </P>
        <Pre label="입력과 결과">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

컨트랙트 크기가 안전 범위 내에 있습니다
45바이트 (0.04 KB)   크기 제한 진행률 0.2%   남은 용량 24531바이트
`}</Pre>
        <P>
          모든 계산은 브라우저에서 이루어집니다. 바이트코드는 어디로도 전송되지 않으며 아무것도
          저장되지 않습니다. 이 도구는 컴파일된 바이트코드만 측정하며, Solidity 소스로 크기를
          추정하지는 않습니다. 실제 크기는 컴파일러 버전, 옵티마이저, 그리고 상속한 모든 컨트랙트와
          라이브러리에 따라 달라지기 때문입니다.
        </P>
      </Section>

      <Section title="EIP-170 제한과 측정 대상">
        <P>
          Spurious Dragon 포크 이후 Ethereum에서 활성화된{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext>은 컨트랙트 생성이 반환하는
          코드가 <C>0x6000</C>바이트, 즉 24,576바이트보다 길면 생성을 실패시킵니다. 이 반환 코드가
          런타임 코드, 즉 컨트랙트 주소에 최종적으로 저장되는 바이트입니다. 정확히 24,576바이트인
          컨트랙트는 여전히 배포되지만, 1바이트라도 더 많으면 배포되지 않습니다.
        </P>
        <P>
          생성자를 실행하는 생성 코드(initcode)에는 Shanghai 이후 별도의 더 큰 제한이 있습니다.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext>은 이를 코드 제한의 두
          배인 49,152바이트로 제한합니다. 이 도구는 24,576과만 비교하므로, 의미 있는 결과를 얻으려면
          런타임 코드를 붙여 넣으세요.
        </P>
        <Table
          caption="런타임 바이트코드를 찾는 곳"
          head={["출처", "필드 또는 명령"]}
          rows={[
            ["Hardhat 아티팩트", <C key="h">deployedBytecode</C>],
            ["Foundry 아티팩트 (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["배포된 컨트랙트", <><C>eth_getCode</C> 또는 Foundry의 <C>cast code</C></>],
          ]}
        />
        <P>
          아티팩트의 <C>bytecode</C> 필드는 생성 코드입니다. 생성자와 런타임 코드의 사본까지 담고
          있어서 런타임 코드보다 길기 때문에, 이것을 측정하면 EIP-170이 검사하는 크기보다 크게
          나옵니다.{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">Solidity 문서</Ext>에
          설명된, 런타임 코드 끝에 붙는 Solidity 메타데이터는 배포된 코드의 일부이므로 제한에
          포함됩니다.
        </P>
      </Section>

      <Section title="상태 단계를 정하는 기준">
        <Table
          caption="계산기가 사용하는 상태 임계값"
          head={["바이트 크기", "표시되는 상태"]}
          rows={[
            ["20,480 미만", "컨트랙트 크기가 안전 범위 내에 있습니다"],
            ["20,480 ~ 24,576", "컨트랙트가 크기 제한에 근접하고 있습니다 - 최적화를 고려하세요"],
            ["24,577 이상", "컨트랙트가 24KB 제한을 초과하여 배포에 실패합니다!"],
          ]}
        />
        <P>
          제한은 경계값을 포함하므로 빨간색 상태는 컨트랙트를 배포할 수 없다는 뜻입니다. 24,576바이트는
          100.0%와 남은 용량 0바이트로 노란색 상태를 표시하고, 24,577바이트가 빨간색으로 표시되는 첫
          크기입니다. 안전 범위를 벗어나면 도구는 최적화 팁과 짧은 코드 예시도 보여 주며, 그중에는
          아티팩트에서 <C>deployedBytecode</C>를 읽고 길이를 절반으로 나누기 전에 <C>0x</C>를
          제거하는 Hardhat 스니펫도 있습니다.
        </P>
      </Section>

      <Section title="흔한 실수">
        <List>
          <Item>
            <strong>hex 안의 공백이나 줄 바꿈.</strong> 앞뒤 공백만 제거되며, 그 밖의 경우에는{" "}
            <C>바이트코드는 유효한 16진수여야 합니다</C>가 반환됩니다.
          </Item>
          <Item>
            <strong>링크되지 않은 라이브러리.</strong> <C>__$...$__</C> 링크 자리 표시자가 남아 있는
            바이트코드는 hex가 아니므로 같은 오류가 납니다. 먼저 라이브러리를 링크하거나, 자리
            표시자를 같은 길이의 20바이트 주소로 바꾸세요.
          </Item>
          <Item>
            <strong>잘린 복사본.</strong> <C>0x123</C>처럼 hex 자릿수가 홀수이면 바이트코드 일부가
            누락되었을 가능성이 높으므로{" "}
            <C>바이트코드의 16진수 자릿수가 홀수입니다</C>라는 메시지와 함께 거부됩니다.
          </Item>
          <Item>
            <strong>로컬 테스트 실행만 믿는 경우.</strong> 개발 네트워크는 Hardhat의{" "}
            <C>allowUnlimitedContractSize</C> 옵션이나 Anvil의 <C>--disable-code-size-limit</C>처럼
            제한을 해제할 수 있습니다. 그런 환경에서 배포되는 컨트랙트도 퍼블릭 체인에서는 실패할 수
            있습니다.
          </Item>
        </List>
      </Section>

      <Section title="제한 아래로 줄이기">
        <P>
          낮은 <C>runs</C> 값으로 옵티마이저를 켜면 호출 비용보다 코드 크기를 줄이는 쪽을
          우선합니다. <C>require</C> 문자열 대신 커스텀 에러를 쓰면 바이트코드에서 문자열이
          사라집니다. 코드를 외부 라이브러리 함수나 별도의 컨트랙트(예: 프록시 뒤나 facet)로 옮기면
          크기가 여러 배포로 나뉩니다. 변경할 때마다 다시 측정하세요. Foundry에서는{" "}
          <C>forge build --sizes</C>가 프로젝트의 모든 컨트랙트에 대해 런타임 코드와 initcode 크기를
          출력합니다.
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          두 빌드 사이에 어떤 바이트가 바뀌었는지 보려면{" "}
          <ToolLink id="bytecode-differ" locale="ko">두 바이트코드를 비교</ToolLink>할 수 있습니다.
          컨트랙트를 프록시 뒤로 나눈다면 프록시와 구현 컨트랙트의{" "}
          <ToolLink id="delegatecall-analyzer" locale="ko">스토리지 레이아웃을 확인</ToolLink>하고,
          실제로 실행되는 코드를 측정하려면{" "}
          <ToolLink id="proxy-implementation-checker" locale="ko">
            배포된 프록시의 구현 컨트랙트를 찾으세요
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum에서 스마트 컨트랙트의 최대 크기는 얼마인가요?",
      answer:
        "EIP-170이 정한 런타임 코드 24,576바이트(0x6000)입니다. 정확히 24,576바이트인 컨트랙트는 배포되지만, 그보다 길면 생성이 실패합니다. Shanghai 이후로는 EIP-3860이 생성 코드(initcode)도 49,152바이트로 제한합니다.",
    },
    {
      question: "bytecode와 deployedBytecode 중 무엇을 붙여 넣어야 하나요?",
      answer:
        "런타임 코드를 붙여 넣으세요. Hardhat 아티팩트의 deployedBytecode, Foundry 아티팩트의 deployedBytecode.object, 또는 배포된 컨트랙트에 대한 eth_getCode 결과입니다. bytecode 필드는 생성자까지 포함하는 생성 코드이므로 EIP-170이 검사하는 크기보다 크게 나옵니다.",
    },
    {
      question: "계산기는 바이트를 어떻게 세나요?",
      answer:
        "앞쪽의 0x를 제거하고, 나머지가 자릿수가 짝수인 16진수인지 확인한 뒤 hex 자릿수를 2로 나눕니다. 그 결과를 24,576바이트와 비교해 비율과 남은 바이트를 구합니다.",
    },
    {
      question: "Solidity 소스로 크기를 추정할 수 있나요?",
      answer:
        "아니요. 컴파일된 코드의 크기는 컴파일러 버전, 옵티마이저 설정, import와 상속에 따라 달라지므로 소스 줄 수로 추정하면 오해를 낳습니다. 컨트랙트를 컴파일한 뒤 런타임 바이트코드를 붙여 넣거나, Foundry에서 forge build --sizes를 실행하세요.",
    },
    {
      question: "컨트랙트 크기를 줄이려면 어떻게 하나요?",
      answer:
        "낮은 runs 값으로 옵티마이저를 켜고, revert 문자열을 커스텀 에러로 바꾸고, 사용하지 않는 코드를 제거하고, 로직을 외부 라이브러리나 프록시 뒤의 별도 컨트랙트로 옮기세요. 변경할 때마다 다시 측정하세요.",
    },
  ],
};
