import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Method ID 조회: 4바이트 셀렉터에서 함수 시그니처 찾기",
  features: [
    "4바이트 method ID를 새 탭의 4byte.directory에서 조회",
    "0x 또는 0X 접두사 유무와 대소문자에 관계없이 ID 입력 가능",
    "검색 전에 ID가 정확히 16진수 8자인지 확인",
    "ERC-20 transfer, approve, transferFrom 예시를 클릭 한 번으로 검색",
  ],
  body: (
    <>
      <Section title="4바이트 method ID 조회하기">
        <P>
          <strong>메서드 ID (4바이트)</strong> 필드에 method ID를 붙여넣고{" "}
          <strong>4byte.directory에서 검색</strong>을 누르세요. 새 브라우저 탭에서 해당 ID에 대한{" "}
          <Ext href="https://www.4byte.directory/">4byte.directory</Ext> 검색 결과가 열리며,
          사람들이 그 ID로 등록한 함수 시그니처가 나열됩니다. 도구가 직접 결과를 가져오거나
          보여 주지는 않습니다. 결과는 새로 열린 페이지에 있습니다.
        </P>
        <P>
          ID는 <C>0x</C> 또는 <C>0X</C> 접두사를 붙여도 되고 안 붙여도 되며, 대문자든 소문자든
          상관없고, 앞뒤 공백은 제거됩니다. 도구는 항상 소문자 형태로 검색하므로{" "}
          <C>0xa9059cbb</C>, <C>a9059cbb</C>, <C>0XA9059CBB</C>는 모두{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>를 엽니다.{" "}
          <strong>일반적인 예시</strong> 아래의 버튼은 필드에 ERC-20의 <C>transfer</C>,{" "}
          <C>approve</C>, <C>transferFrom</C> ID를 채우고 바로 같은 검색을 실행합니다.{" "}
          <strong>초기화</strong>는 필드와 오류를 지웁니다.
        </P>
        <SubSection title="입력 오류">
          <Table
            caption="도구가 거부하는 입력"
            head={["입력", "메시지"]}
            rows={[
              ["빈 필드", "메서드 ID를 입력하세요"],
              [<C key="i">0xa9059cb</C>, "잘못된 메서드 ID 형식입니다. 4바이트(8개의 hex 문자)여야 합니다"],
              ["전체 calldata (16진수 8자 초과)", "잘못된 메서드 ID 형식입니다. 4바이트(8개의 hex 문자)여야 합니다"],
              [<C key="i">0x0xa9059cbb</C>, "같은 메시지: 접두사는 하나만 제거됨"],
              [<C key="i">transfer(address,uint256)</C>, "같은 메시지: 이 방향의 변환에는 함수 셀렉터 도구를 사용"],
            ]}
          />
          <P>
            트랜잭션의 입력 데이터 전체를 복사했다면 처음 10자(<C>0x</C>와 16진수 8자리)만
            남기세요.
          </P>
        </SubSection>
      </Section>

      <Section title="무엇이 누구에게 전송되는가">
        <P>
          입력하는 동안에는 아무것도 페이지 밖으로 나가지 않습니다. 검색이나 예시 버튼을 누르면
          브라우저가 주소에 method ID를 담아 4byte.directory를 열기 때문에, 그 사이트는 ID를 받고
          일반적인 페이지 로드처럼 방문 기록을 보게 됩니다. 페이지의 다른 내용은 포함되지
          않습니다.
        </P>
      </Section>

      <Section title="Method ID는 어디서 오는가">
        <P>
          Method ID, 즉 함수 셀렉터는 컨트랙트 호출 calldata의 처음 4바이트입니다.{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI 명세
          </Ext>
          에 정의된 대로, 함수의 정규 시그니처를 Keccak-256으로 해시한 값의 앞부분입니다. 해시는
          되돌릴 수 없으므로, ID에 해당하는 시그니처를 찾는다는 것은 누군가 이미 해시해 둔
          시그니처 모음에서 찾아본다는 뜻입니다. 가장 자주 보게 될 ID는 다음과 같습니다.
        </P>
        <Table
          caption="자주 쓰이는 ERC-20 method ID"
          head={["Method ID", "시그니처"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          블록 익스플로러는 트랜잭션의 입력 데이터를 보여 줍니다. 대신 서명된 원시 트랜잭션을
          가지고 있다면{" "}
          <ToolLink id="transaction-decoder" locale="ko">트랜잭션 디코더</ToolLink>가 data 필드를
          추출해 줍니다.
        </P>
      </Section>

      <Section title="결과 읽기: 충돌과 가짜 항목">
        <P>
          4byte.directory는 사용자가 제출하는 공개 데이터베이스이며, 4바이트로 표현할 수 있는
          값은 약 43억 개뿐입니다. 따라서 ID 하나에 여러 시그니처가 있을 수 있습니다.{" "}
          <C>burn(uint256)</C>과 <C>collate_propagate_storage(bytes16)</C>는 모두{" "}
          <C>0x42966c68</C>로 해시됩니다. 알려진 ID와 일치하도록 일부러 시그니처를 만들어 호출을
          무해하게 보이게 할 수도 있습니다. 결과는 후보로 여기고 다음과 같이 확인하세요.
        </P>
        <List ordered>
          <Item>
            <ToolLink id="function-selector" locale="ko">함수 셀렉터 계산기</ToolLink>로 후보에서
            ID를 다시 계산하세요.
          </Item>
          <Item>
            후보의 파라미터 타입으로 인자를 디코딩하세요(다음 섹션 참고). 잘못된 후보는 대개
            디코딩에 실패하거나, 앞에 0 바이트가 붙은 주소처럼 말이 안 되는 값을 내놓습니다.
          </Item>
          <Item>
            컨트랙트가 블록 익스플로러에서 검증되어 있다면, 데이터베이스가 아니라 그 소스나 ABI가
            기준입니다.
          </Item>
        </List>
        <P>
          결과가 없다고 해서 호출이 잘못된 것은 아니며, 아무도 그 시그니처를 제출하지 않았다는
          뜻일 뿐입니다. 가지고 있는 해시의 종류도 확인하세요. revert 데이터는 4바이트 오류
          셀렉터로 시작하며(
          <ToolLink id="revert-reason-decoder" locale="ko">Revert 사유 디코더</ToolLink>를 사용해
          보세요), 32바이트 로그 토픽은 이벤트 해시입니다(
          <ToolLink id="event-topic" locale="ko">이벤트 토픽 계산기</ToolLink> 참고).
        </P>
      </Section>

      <Section title="시그니처를 알았다면 인자 디코딩하기">
        <P>
          Calldata는 method ID 뒤에 ABI 인코딩된 인자가 이어진 것입니다. 다음{" "}
          <C>transfer</C> 호출을 예로 들어 보겠습니다.
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          처음 4바이트를 제거하고 나머지 앞에 <C>0x</C>를 붙인 다음,{" "}
          <ToolLink id="abi-encoder" locale="ko">ABI 디코더</ToolLink>에서 타입{" "}
          <C>address,uint256</C>으로 디코딩하세요.
        </P>
        <Pre label="디코딩된 값">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          Method ID를 남겨 두면 디코더는 모든 워드를 4바이트 어긋나게 읽고, 오류 없이 엉뚱한 값을
          반환합니다. 이 경우 주소{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>와 77자리 숫자가 나옵니다.
        </P>
        <P>
          코드에서는 ABI가 있다면 viem의 <C>decodeFunctionData</C>가 ID 매칭과 인자 디코딩을 한
          번에 처리합니다.
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          트랜잭션을 읽는 데 쓸 수 있는 더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">Web3 개발자 도구</PageLink>에 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "4바이트 method ID 뒤에 있는 함수는 어떻게 찾나요?",
      answer:
        "0xa9059cbb 같은 ID를 도구에 붙여넣고 4byte.directory에서 검색을 누르세요. 새 탭에서 해당 ID에 대한 데이터베이스의 일치 항목이 열리며, 이 경우 transfer(address,uint256)입니다. 컨트랙트의 검증된 소스가 있다면 그것과 대조해 일치 여부를 확인하세요.",
    },
    {
      question: "method ID 하나에 시그니처가 여러 개인 이유는 무엇인가요?",
      answer:
        "method ID는 Keccak-256 해시의 4바이트에 불과하므로 서로 다른 시그니처가 충돌할 수 있고, 데이터베이스는 알려진 함수를 흉내 내도록 만든 것을 포함해 그 ID로 해시되는 시그니처라면 무엇이든 받아들입니다. burn(uint256)과 collate_propagate_storage(bytes16)는 모두 0x42966c68이 됩니다.",
    },
    {
      question: "이 도구가 제 데이터를 어딘가로 보내나요?",
      answer:
        "검색이나 예시 버튼을 누를 때만 보냅니다. 브라우저가 URL에 method ID를 담아 4byte.directory를 열기 때문에 그 사이트가 ID를 받습니다. 검증은 페이지 안에서 이루어지며, 입력하는 동안에는 아무것도 전송되지 않습니다.",
    },
    {
      question: "4byte.directory에 일치하는 항목이 없으면 어떻게 하나요?",
      answer:
        "그 시그니처가 아직 제출되지 않았을 뿐입니다. 블록 익스플로러에서 컨트랙트의 검증된 소스나 ABI를 찾아보거나, 그 4바이트가 함수가 아니라 revert 데이터의 오류 셀렉터인지 확인하거나, 시그니처를 추측한 뒤 함수 셀렉터 계산기로 셀렉터를 비교해 보세요.",
    },
  ],
};
