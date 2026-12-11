import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "EVM 바이트코드 비교: 두 컨트랙트 대조하기",
  features: [
    "붙여 넣은 두 바이트코드를 바이트 단위로 비교",
    "모든 EVM RPC에서 eth_getCode로 두 주소의 배포된 코드 가져오기",
    "유사도 점수와 일치·불일치 구간을 나란히 보여 주는 diff",
    "각 바이트코드의 Solidity 메타데이터를 코드와 분리해 표시",
  ],
  body: (
    <>
      <Section title="두 바이트코드 비교하기">
        <P>
          <strong>직접 바이트코드</strong> 모드에서는 바이트코드 하나를{" "}
          <strong>바이트코드 1 (hex)</strong>에, 다른 하나를 <strong>바이트코드 2 (hex)</strong>에
          붙여 넣은 뒤 <strong>바이트코드 비교</strong>를 누릅니다. <strong>RPC에서 가져오기</strong>{" "}
          모드에서는 대신 <strong>RPC URL</strong>과 두 컨트랙트 주소를 입력합니다. 도구는 최신
          블록 기준으로 <C>eth_getCode</C>를 사용해 두 주소의 코드를 읽고, 그 결과로 두 바이트코드
          필드를 채운 뒤 비교합니다.
        </P>
        <P>결과는 세 부분으로 구성됩니다.</P>
        <List>
          <Item>
            <strong>유사도 점수</strong>: 100%이면 <strong>바이트코드가 동일합니다</strong>가,
            그렇지 않으면 서로 다른 구간의 개수가 표시됩니다.
          </Item>
          <Item>
            각 쪽의 <strong>메타데이터 해시</strong>: 도구가 끝부분에서 Solidity 메타데이터를
            찾았을 때 표시됩니다.
          </Item>
          <Item>
            <strong>Diff 보기</strong>: 코드를 일치하는 바이트(초록색)와 다른 바이트(빨간색) 구간이
            번갈아 나오도록 나열하고, 그 뒤에 두 메타데이터 블록(노란색)을 보여 줍니다.
          </Item>
        </List>
        <P>
          직접 모드는 전적으로 브라우저 안에서 실행되며 아무것도 전송하지 않습니다. 가져오기
          모드는 브라우저에서 입력한 RPC URL로 <C>eth_getCode</C> 요청 두 개를 보내므로, 해당
          제공자는 두 주소를 보게 됩니다. 이 필드에는 기본값이 없으니, 컨트랙트가 있는 체인의 RPC
          URL을 붙여 넣으세요.
        </P>
      </Section>

      <Section title="점수 계산 방식">
        <P>
          두 입력은 모두 소문자로 바뀌고 <C>0x</C>가 제거됩니다. 입력이 Solidity 메타데이터
          트레일러로 끝나면 도구는 이를 잘라 내고(자세한 내용은 아래 참고) 그 앞의 코드만
          비교합니다. 그런 다음 두 코드를 위치별로 한 바이트씩 훑습니다. 다른 바이트코드의 같은
          오프셋에 같은 바이트가 있을 때만 일치로 계산합니다. 점수는 일치하는 바이트 수를 더 긴
          코드의 길이로 나눈 값입니다.
        </P>
        <Table
          caption="작은 예시 바이트코드의 점수"
          head={["두 입력 간의 변경 사항", "결과"]}
          rows={[
            ["같은 코드, 다른 메타데이터 해시", "100%, 바이트코드가 동일합니다"],
            ["21바이트 코드 중 1바이트 변경", "95.24%, 1개의 차이가 감지되었습니다"],
            ["같은 코드의 끝부분 근처에 1바이트 삽입", "72.73%, 1개의 차이가 감지되었습니다"],
            [<>양쪽 모두 <C>0x</C>(코드 없음)</>, "0%, 0개의 차이가 감지되었습니다"],
          ]}
        />
        <P>
          비교는 정렬(alignment)이 아니라 위치 기반입니다. 바이트 하나가 삽입되거나 제거되면 그
          뒤의 모든 것이 밀려나서, 나머지 코드가 같더라도 다르게 표시됩니다. 따라서 낮은 점수는
          &quot;대부분 다시 작성됨&quot;이 아니라 &quot;동일하지 않음&quot;을 뜻합니다. 차이 개수는
          바이트 수가 아니라 빨간색 구간의 개수입니다.
        </P>
      </Section>

      <Section title="Solidity 메타데이터와 같은 소스가 달라지는 이유">
        <P>
          Solidity 컴파일러는 런타임 코드 뒤에 CBOR로 인코딩된 맵을 붙이고, 이어서 그 길이를
          2바이트로 덧붙입니다. 기본 설정에서는 이 맵에 컨트랙트 메타데이터 파일의 IPFS 해시와
          컴파일러 버전이 들어 있으며, 길이는 <C>0x0033</C>(51바이트)입니다. 구조는{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            Solidity 메타데이터 문서
          </Ext>
          에, CBOR는 <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext>에
          정의되어 있습니다.
        </P>
        <Pre label="기본 Solidity 메타데이터 트레일러">{metadataExample}</Pre>
        <P>
          메타데이터 파일에는 소스 해시와 설정이 들어 있으므로, 주석이나 파일 경로, 컴파일러 설정이
          바뀌면 실행 코드는 그대로여도 해시가 바뀝니다. 그래서 도구는 그 부분만 다른 두 빌드를
          동일하다고 보고하고 두 해시를 따로 보여 줍니다. Sourcify는 이를{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">부분 일치(partial match)</Ext>
          라고 부릅니다.
        </P>
        <P>같은 소스로 배포한 두 컨트랙트의 코드가 다른 다른 이유는 다음과 같습니다.</P>
        <List>
          <Item>
            <strong>Immutable 변수.</strong> 생성자에서 <C>immutable</C> 변수에 할당한 값은 런타임
            코드에 기록되므로, 생성자 인자가 다른 두 배포는 해당 오프셋에서 달라집니다.
          </Item>
          <Item>
            <strong>컴파일러 버전과 설정.</strong> solc 버전, 옵티마이저 설정, <C>viaIR</C>이
            다르면 다른 코드가 생성됩니다.
          </Item>
          <Item>
            <strong>링크된 라이브러리.</strong> 라이브러리 주소는 코드의 일부입니다.
          </Item>
        </List>
        <P>
          생성자 인자는 <C>eth_getCode</C>가 반환하는 런타임 코드에 포함되지 않습니다. 생성자
          인자는 배포 트랜잭션에서 생성 코드(creation code) 뒤에 붙습니다.
        </P>
      </Section>

      <Section title="메타데이터를 찾는 방법">
        <P>
          도구는 각 입력의 마지막 2바이트를 그 앞에 있는 CBOR 블롭의 길이로 읽고, 그만큼의
          바이트와 길이 2바이트를 잘라 냅니다. 단, 블롭이 입력 안에 들어맞고 Solidity 메타데이터처럼
          시작할 때만 그렇게 합니다. 즉 <C>a1</C>부터 <C>a5</C>까지의 CBOR 맵 헤더 뒤에{" "}
          <C>ipfs</C>, <C>bzzr0</C>, <C>solc</C> 같은 텍스트 키가 와야 합니다. 분리 위치는 길이에서
          정해지므로, 코드 안에 우연히 나타난 <C>a264</C>는 코드로 남고 그 뒤의 변경도 점수에
          반영됩니다. 이 경우 24바이트 예시 코드에 대해 도구는 <strong>95.83%</strong>와{" "}
          <strong>1개의 차이가 감지되었습니다</strong>를 보고합니다.
        </P>
        <List>
          <Item>
            기본 Solidity 트레일러는 <C>a2646970667358</C>로 시작하는 102자의 16진수 문자로
            표시됩니다.
          </Item>
          <Item>
            <C>bytecodeHash: &quot;none&quot;</C>을 쓰면 트레일러에는 컴파일러 버전만 들어 있고{" "}
            <C>000a</C>로 끝납니다. 이것도 인식되며, <C>a164736f6c6343</C> 뒤에 3바이트 버전이
            붙은 형태로 표시됩니다.
          </Item>
          <Item>
            마지막 2바이트가 그런 맵을 가리키지 않으면 아무것도 잘라 내지 않고 입력 전체를 코드로
            비교합니다. Vyper, 메타데이터 없이 컴파일된 컨트랙트, 생성자 인자가 붙은 생성 코드가
            여기에 해당합니다.
          </Item>
          <Item>
            입력이 16진수인지 검증하지 않습니다. 입력 안의 공백이나 줄바꿈도 바이트처럼
            비교됩니다.
          </Item>
        </List>
        <P>
          엄밀한 답이 필요하면 16진수 문자열 전체나 그 해시를 비교하세요. Foundry에서는{" "}
          <C>cast code $ADDRESS --rpc-url $RPC_URL</C>이 주소의 배포된 코드를 출력하며,{" "}
          <ToolLink id="keccak-hash" locale="ko">Keccak-256 도구</ToolLink>를 hex 모드로 쓰면 각
          코드를 눈으로 비교할 수 있는 32바이트 해시로 바꿀 수 있습니다.
        </P>
      </Section>

      <Section title="주요 활용 사례">
        <List>
          <Item>
            프록시 업그레이드 전후에{" "}
            <ToolLink id="proxy-implementation-checker" locale="ko">프록시 구현 검사기</ToolLink>로
            두 구현 컨트랙트를 찾은 뒤, 여기서 가져와 비교합니다.
          </Item>
          <Item>
            같은 컨트랙트가 두 체인에 배포되었는지 확인합니다(각 주소를 해당 체인의 RPC로 가져온
            뒤 결과를 직접 모드에 붙여 넣으세요).
          </Item>
          <Item>
            로컬 빌드를 배포된 코드와 비교합니다. 이때 생성 코드가 아니라 아티팩트의{" "}
            <C>deployedBytecode</C>를 사용하세요.
          </Item>
        </List>
        <P>
          빌드가 24 KB 배포 한도에 얼마나 가까운지 보려면{" "}
          <ToolLink id="contract-size-calculator" locale="ko">컨트랙트 크기 계산기</ToolLink>를
          사용하세요. 디스패처 안에서 다른 4바이트 값은 함수 셀렉터인 경우가 많으니{" "}
          <ToolLink id="function-selector" locale="ko">함수 셀렉터 도구</ToolLink>로 조회해
          보세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "같은 Solidity 소스에서 왜 다른 바이트코드가 나오나요?",
      answer:
        "컴파일러는 주석, 파일 경로, 설정에 따라 바뀌는 메타데이터 해시를 덧붙입니다. 생성자에서 설정한 immutable 값, 링크된 라이브러리 주소, 컴파일러 버전, 옵티마이저 설정도 배포된 코드를 바꿉니다.",
    },
    {
      question: "바이트코드 비교기는 메타데이터를 무시하나요?",
      answer:
        "네, 메타데이터를 찾으면 무시합니다. 도구는 마지막 2바이트에서 CBOR 길이를 읽고, 그 앞의 바이트가 Solidity 메타데이터 맵으로 시작하는지 확인한 뒤, 그 트레일러를 메타데이터로 표시하고 유사도 점수에서 제외합니다. 인식할 수 있는 트레일러가 없으면 입력 전체를 코드로 비교합니다.",
    },
    {
      question: "작은 변경인데 왜 유사도 점수가 이렇게 낮나요?",
      answer:
        "바이트는 위치별로 비교됩니다. 바이트 하나가 삽입되거나 제거되면 그 뒤의 모든 것이 밀려나므로, 나머지 코드가 바뀌지 않았더라도 더 이상 위치가 맞지 않습니다.",
    },
    {
      question: "이 도구는 내 바이트코드를 어딘가로 보내나요?",
      answer:
        "직접 바이트코드 모드는 전적으로 브라우저 안에서 실행됩니다. RPC에서 가져오기 모드는 두 주소에 대한 eth_getCode 요청을 브라우저에서 입력한 RPC URL로 보냅니다.",
    },
  ],
};
