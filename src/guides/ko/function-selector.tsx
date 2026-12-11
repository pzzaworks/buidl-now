import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Solidity 함수 셀렉터 계산기",
  features: [
    "시그니처나 전체 Solidity 선언에서 4바이트 함수 셀렉터 계산",
    "해시된 정규 시그니처 표시",
    "입력하는 즉시 갱신되며, 변환 버튼으로 다시 계산 가능",
    "파싱할 수 없는 입력과 구조체 이름에 대한 명확한 오류",
    "같은 공식을 쓰는 커스텀 에러 시그니처에도 동작",
    "튜플(구조체)과 배열 파라미터 타입 지원",
    "클릭 한 번으로 셀렉터 복사",
  ],
  body: (
    <>
      <Section title="함수 셀렉터 계산하기">
        <P>
          <strong>함수</strong> 필드에 <C>transfer(address,uint256)</C> 같은 함수 시그니처를
          입력하거나,{" "}
          <C>function transfer(address to, uint256 amount) external returns (bool)</C> 같은 전체
          선언을 붙여 넣으세요. 입력하는 즉시 <strong>정규 시그니처</strong> 필드에 실제로
          해시되는 문자열(여기서는 <C>transfer(address,uint256)</C>)이 표시되고,{" "}
          <strong>함수 셀렉터 (4바이트 인코딩)</strong> 필드에 셀렉터 <C>0xa9059cbb</C>가
          표시됩니다. 두 필드 모두 복사 버튼이 있습니다. <strong>변환</strong>은 현재 입력을 다시
          계산하고, <strong>초기화</strong>는 모두 지웁니다.
        </P>
        <P>
          파싱할 수 없는 입력은 셀렉터 대신 오류를 표시합니다. <C>transfer</C>처럼 이름만
          입력하면{" "}
          <em>
            올바른 함수 시그니처가 아닙니다. transfer(address,uint256) 또는 function
            transfer(address to, uint256 amount) 형식으로 입력하세요.
          </em>
          가 표시됩니다. 시그니처는 브라우저에서{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem의 parseAbiItem</Ext>으로 파싱되고{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext>으로 해시되며,
          네트워크로는 아무것도 전송되지 않습니다.
        </P>
      </Section>

      <Section title="셀렉터를 계산하는 방식">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI 명세
          </Ext>
          는 셀렉터를 함수의 정규 시그니처에 대한 Keccak-256 해시의 처음 4바이트로 정의합니다.
          정규 시그니처는 함수 이름과, 쉼표로 구분하고 공백 없이 괄호로 묶은 파라미터 타입
          목록입니다. 반환 타입은 포함되지 않습니다.
        </P>
        <Pre label="셀렉터">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>자주 쓰는 ERC-20과 ERC-721 함수의 셀렉터를 이 도구로 계산하면 다음과 같습니다.</P>
        <Table
          caption="자주 쓰는 함수 셀렉터"
          head={["시그니처", "셀렉터"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          같은 공식으로 커스텀 에러 셀렉터도 구할 수 있습니다.{" "}
          <C>InsufficientBalance(uint256,uint256)</C>은 <C>0xcf479181</C>이고,{" "}
          <C>require(cond, &quot;message&quot;)</C>가 쓰는 내장 <C>Error(string)</C>은{" "}
          <C>0x08c379a0</C>입니다. 이벤트는 다릅니다. 이벤트의 토픽은 32바이트 해시 전체이며,{" "}
          <ToolLink id="event-topic" locale="ko">
            이벤트 토픽 계산기
          </ToolLink>
          로 구할 수 있습니다.
        </P>
      </Section>

      <Section title="선언은 정규 시그니처로 변환됩니다">
        <P>
          선언을 원시 텍스트 그대로 해시하면 그럴듯해 보이지만 틀린 셀렉터가 나옵니다. 필드의
          플레이스홀더이기도 한 <C>function ownerOf(uint256 tokenId)</C>라는 텍스트를 해시하면
          ERC-721의 <C>0x6352211e</C>가 아니라 <C>0xa761a7bb</C>가 나옵니다. 그래서 도구는 입력을
          파싱해 정규 시그니처를 다시 만든 뒤 해시합니다. 아래 입력은 모두 올바른 셀렉터를
          돌려줍니다.
        </P>
        <Table
          caption="입력, 정규 시그니처, 도구가 반환하는 셀렉터"
          head={["입력", "정규 시그니처", "셀렉터"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="파서가 하는 일과 하지 않는 일">
          <List>
            <Item>
              <C>function</C>이나 <C>error</C> 키워드, 파라미터 이름, <C>memory</C>/
              <C>calldata</C>, <C>payable</C>, 가시성, 상태 변경성, <C>returns (...)</C>, 공백,
              끝의 세미콜론을 제거합니다. 키워드가 없으면 입력을 함수로 읽습니다.
            </Item>
            <Item>
              <C>uint</C>를 <C>uint256</C>으로, <C>int</C>를 <C>int256</C>으로 확장합니다.
            </Item>
            <Item>
              인라인 튜플도 동작합니다.{" "}
              <C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>
              는 <C>batch((address,address,uint256,bytes)[])</C>가 되고 셀렉터는{" "}
              <C>0xc16ae7a4</C>입니다.
            </Item>
            <Item>
              사용자의 타입 정의는 볼 수 없습니다. <C>function deposit(Order order)</C>처럼
              구조체를 이름으로 쓰면{" "}
              <em>
                알 수 없는 타입 &quot;Order&quot;입니다. 구조체는 (address,uint256)처럼 멤버
                타입의 튜플로, enum은 uint8로 작성하세요.
              </em>
              가 표시됩니다. 마찬가지로 컨트랙트와 인터페이스 타입은 <C>address</C>로, 사용자 정의
              값 타입은 기반 타입으로 쓰세요.
            </Item>
            <Item>
              이벤트는 토픽이 32바이트 해시 전체이므로 거부됩니다. 생성자, <C>fallback</C>,{" "}
              <C>receive</C>는 셀렉터가 없으므로 거부됩니다.
            </Item>
            <Item>
              이름은 대소문자를 구분합니다. <C>Transfer(address,uint256)</C>은{" "}
              <C>0xa9059cbb</C>가 아니라 <C>0x69ca02dd</C>입니다.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="calldata 속의 셀렉터">
        <P>
          컨트랙트 호출의 calldata는 셀렉터 뒤에 ABI 인코딩된 인자가 이어진 것입니다.{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C>의
          경우,{" "}
          <ToolLink id="abi-encoder" locale="ko">
            ABI 인코더
          </ToolLink>
          로 인코딩한 인자(타입 <C>address,uint256</C>)가 <C>0xa9059cbb</C> 뒤에 붙습니다.
        </P>
        <Pre label="transfer calldata">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          반대로 알 수 없는 calldata의 처음 4바이트에서 시그니처를 찾으려면 해시를 되돌릴 수
          없으므로 알려진 시그니처의 데이터베이스가 필요합니다.{" "}
          <ToolLink id="method-id-finder" locale="ko">
            메서드 ID 찾기
          </ToolLink>
          는 4byte.directory에서 그 검색을 열어 줍니다.
        </P>
        <SubSection title="충돌">
          <P>
            4바이트로는 약 43억 개의 값만 가능하므로 서로 다른 시그니처가 같은 셀렉터를 가질 수
            있습니다. <C>burn(uint256)</C>과 <C>collate_propagate_storage(bytes16)</C>는 둘 다{" "}
            <C>0x42966c68</C>입니다. 컴파일러는 한 컨트랙트 안에서 셀렉터가 같은 두 함수를
            거부하지만, 프록시와 구현체는 따로 컴파일됩니다. 프록시 함수가 구현체 함수와 셀렉터를
            공유하면 구현체로 가야 할 호출이 프록시에 걸립니다. 프록시를 작성하거나 감사할 때는
            양쪽의 셀렉터를 비교하세요.
          </P>
        </SubSection>
      </Section>

      <Section title="코드에서 셀렉터 계산하기">
        <P>
          viem의 <C>toFunctionSelector</C>도 입력을 먼저 파싱하므로, 이 도구처럼 전체 함수 선언을
          받아 정규화합니다.
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          ethers v6의 <C>id(signature).slice(0, 10)</C>은 텍스트를 그대로 해시하므로 정규 형식이
          필요합니다. <strong>정규 시그니처</strong> 필드에서 복사하세요. Solidity에서는 함수의{" "}
          <C>.selector</C> 멤버를 쓰거나 시그니처 문자열을 해시하세요.
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          다른 문자열이나 원시 바이트를 해시하려면{" "}
          <ToolLink id="keccak-hash" locale="ko">
            Keccak-256 해시
          </ToolLink>{" "}
          도구를 사용하세요. revert 앞부분의 셀렉터가 무엇인지 알아내려면{" "}
          <ToolLink id="revert-reason-decoder" locale="ko">
            Revert 사유 디코더
          </ToolLink>
          를 사용하세요. 더 많은 컨트랙트 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">
            Web3 개발자 도구
          </PageLink>
          에 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Solidity 함수 셀렉터는 어떻게 계산하나요?",
      answer:
        "정규 시그니처, 즉 공백과 이름 없이 함수 이름과 파라미터 타입만 쓴 문자열(예: transfer(address,uint256))을 준비합니다. 이를 Keccak-256으로 해시하고 처음 4바이트를 취합니다. transfer(address,uint256)의 경우 0xa9059cbb가 나옵니다.",
    },
    {
      question: "내 셀렉터가 트랜잭션의 셀렉터와 다른 이유는 무엇인가요?",
      answer:
        "해시한 시그니처가 정규 형식이 아닌 경우가 거의 대부분입니다. 텍스트를 그대로 해시하면 파라미터 이름, function 키워드, 공백, uint256 대신 쓴 uint가 모두 해시를 바꿉니다. 이 도구는 선언을 파싱하고 해시한 정규 시그니처를 보여 주므로, 그것을 코드가 해시하는 문자열과 비교하세요. 도구는 구조체의 정의를 볼 수 없으므로 구조체는 멤버 타입의 튜플로 써야 합니다.",
    },
    {
      question: "반환 타입도 함수 셀렉터에 포함되나요?",
      answer:
        "아니요. 셀렉터에는 함수 이름과 파라미터 타입만 들어갑니다. 가시성, 상태 변경성, returns 절은 포함되지 않으므로 함수의 반환값을 바꿔도 셀렉터는 바뀌지 않습니다.",
    },
    {
      question: "두 함수가 같은 셀렉터를 가질 수 있나요?",
      answer:
        "네, 4바이트는 충돌할 수 있습니다. burn(uint256)과 collate_propagate_storage(bytes16)는 둘 다 셀렉터가 0x42966c68입니다. Solidity는 한 컨트랙트 안의 충돌은 거부하지만 프록시와 구현체 사이에서는 충돌이 생길 수 있으며, 그래서 프록시 패턴은 이를 확인합니다.",
    },
    {
      question: "커스텀 에러도 같은 셀렉터 공식을 쓰나요?",
      answer:
        "네. 커스텀 에러의 셀렉터는 정규 시그니처에 대한 keccak256의 처음 4바이트이므로 InsufficientBalance(uint256,uint256)은 0xcf479181입니다. calldata가 함수 셀렉터로 시작하듯 revert 데이터는 그 셀렉터로 시작합니다.",
    },
  ],
};
