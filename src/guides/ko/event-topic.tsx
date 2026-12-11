import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "이벤트 토픽 계산기 (topic0)",
  features: [
    "이벤트 시그니처나 전체 Solidity 선언문에서 32바이트 topic0 해시 전체 계산",
    "해시한 정규 시그니처 표시",
    "입력하는 즉시 갱신되며, 계산 버튼으로 다시 계산 가능",
    "튜플과 배열 파라미터를 포함한 모든 이벤트 지원",
    "클릭 한 번으로 토픽 복사",
  ],
  body: (
    <>
      <Section title="이벤트 토픽 계산하기">
        <P>
          <strong>이벤트 시그니처</strong> 필드에 <C>Transfer(address,address,uint256)</C> 같은
          이벤트 시그니처를 입력하거나,{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>처럼
          컨트랙트의 선언문을 붙여 넣으세요. 입력하는 동안 <strong>정규 시그니처</strong> 필드에는
          해시되는 문자열이, <strong>이벤트 토픽 (Topic0 - 32바이트)</strong> 필드에는 토픽이
          표시되며, 각각 복사 버튼이 있습니다. <strong>계산</strong>은 다시 계산하고{" "}
          <strong>초기화</strong>는 모든 것을 지웁니다.
        </P>
        <P>
          파싱할 수 없는 입력은 토픽 대신 오류를 보여 줍니다. <C>Transfer</C>처럼 이름만 입력하면
          다음 오류가 표시됩니다:{" "}
          <em>
            올바른 이벤트 시그니처가 아닙니다. Transfer(address,address,uint256) 또는 event
            Transfer(address indexed from, address indexed to, uint256 value) 형식으로 입력하세요.
          </em>{" "}
          시그니처는 브라우저 안에서{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem의 parseAbiItem</Ext>으로 파싱되고{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext>으로 해시됩니다.
          네트워크 요청은 보내지 않습니다.
        </P>
      </Section>

      <Section title="topic0이란">
        <P>
          EVM 컨트랙트가 내보내는 각 로그에는 최대 네 개의 32바이트 <strong>토픽</strong>과{" "}
          <strong>data</strong> 필드가 있습니다. 일반(익명이 아닌) Solidity 이벤트의 경우{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            ABI 명세
          </Ext>
          에 따라 이벤트 시그니처의 Keccak-256 해시가 topic0에, <C>indexed</C> 파라미터가 토픽
          1~3에 들어가고, 나머지 파라미터는 ABI 인코딩되어 data에 들어갑니다.{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>에서{" "}
          <C>0x1111111111111111111111111111111111111111</C>로 10^18 기본 단위를 보내는 ERC-20
          전송은 다음과 같습니다.
        </P>
        <Pre label="ERC-20 Transfer 로그">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          노드는 토픽을 인덱싱하므로, 모든 로그를 읽지 않고 &quot;모든 Transfer 이벤트&quot;를
          요청할 때 topic0을 씁니다. 앞 4바이트만 남기는 함수 셀렉터와 달리, 토픽은 32바이트 해시
          전체입니다.
        </P>
        <SubSection title="indexed 파라미터와 익명 이벤트">
          <List>
            <Item>
              익명이 아닌 이벤트는 <C>indexed</C> 파라미터를 최대 세 개까지 가질 수 있습니다.{" "}
              <C>anonymous</C> 이벤트는 topic0이 아예 없고 네 개를 인덱싱할 수 있는데, 이는
              시그니처로 필터링할 수 없다는 뜻이기도 합니다.
            </Item>
            <Item>
              인덱싱된 값 타입(<C>address</C>, <C>uint256</C>, <C>bool</C>, <C>bytes32</C>...)은 위의
              topics[1]처럼 왼쪽에 패딩되어 32바이트로 저장됩니다.
            </Item>
            <Item>
              인덱싱된 참조 타입(<C>string</C>, <C>bytes</C>, 배열, 구조체)은 값의 Keccak-256
              해시로 저장되므로 로그에서 원래 값을 읽어 낼 수 없습니다. <C>hello</C>를 담은 인덱싱된{" "}
              <C>string</C>은 토픽{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>이 되며, 이는{" "}
              <ToolLink id="keccak-hash" locale="ko">Keccak-256 도구</ToolLink>가 그 텍스트에 대해
              내놓는 값입니다.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="주요 토큰 이벤트의 토픽">
        <Table
          caption="ERC-20, ERC-721, ERC-1155 이벤트의 topic0"
          head={["이벤트 시그니처", "표준", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          ERC-20과 ERC-721의 <C>Transfer</C>는 시그니처가 같으므로 topic0도 같습니다. 차이는
          무엇을 인덱싱하느냐에 있습니다. ERC-721은 토큰 ID를 인덱싱하므로 Transfer 로그에 토픽이
          네 개이고 data가 비어 있는 반면, ERC-20은 토픽이 세 개이고 금액이 data에 들어 있습니다.
          topic0만으로 매칭한 로그를 디코딩하기 전에 토픽 개수를 확인하세요.
        </P>
      </Section>

      <Section title="ABI가 해시하는 정규 시그니처">
        <P>
          topic0은 정규 시그니처의 해시입니다. 정규 시그니처는 이벤트 이름과 쉼표로 구분된
          파라미터 타입으로 이루어지며, <C>event</C> 키워드, <C>indexed</C>, 파라미터 이름, 공백이
          없습니다. 선언문을 원문 그대로 해시하면 쓸모없는 다른 해시가 나옵니다. 텍스트{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>의 해시는{" "}
          <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>입니다. 그래서
          도구는 먼저 입력을 파싱해 정규 시그니처를 다시 만들며, 아래 입력은 모두{" "}
          <C>Transfer(address,address,uint256)</C>과 올바른 토픽 <C>0xddf252ad...523b3ef</C>를
          줍니다.
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C>: <C>uint</C>가 <C>uint256</C>으로 확장되기
            때문입니다
          </Item>
        </List>
        <P>
          인라인 튜플도 확장됩니다. <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>
          는 <C>OrderFilled((address,uint256)[],bytes32)</C>가 되고, 토픽은{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>입니다.
        </P>
        <P>
          도구는 사용자의 타입 정의를 볼 수 없으므로, <C>event Deposited(Order order)</C>처럼
          구조체를 이름으로 쓰면 다음 오류가 표시됩니다:{" "}
          <em>
            알 수 없는 타입 &quot;Order&quot;입니다. 구조체는 (address,uint256)처럼 멤버 타입의
            튜플로, enum은 uint8로 작성하세요.
          </em>{" "}
          컨트랙트 타입도 <C>address</C>로 쓰세요. <C>function</C>이나 <C>error</C>{" "}
          선언문은 함수 셀렉터 도구를 안내하는 메시지와 함께 거부됩니다. 이름은 대소문자를
          구분합니다.
        </P>
      </Section>

      <Section title="토픽으로 로그 필터링하기">
        <P>
          원시 JSON-RPC에서는{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>
          에 위치별로 토픽을 전달합니다. <C>null</C>은 무엇이든 매칭되고, 주소 토픽은 32바이트로
          패딩된 주소입니다. 아래 필터는 보낸 사람이 <C>0xd8dA...6045</C>인 Transfer 로그를
          반환합니다.
        </P>
        <Pre label="eth_getLogs 파라미터">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>
          viem은 토픽을 대신 계산해 주며, viem의 <C>toEventSelector</C>는 전체 선언문도 받아서
          해시하기 전에 정규화합니다.
        </P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          Solidity에서 익명이 아닌 이벤트는 자신의 토픽을 <C>bytes32</C>인{" "}
          <C>Transfer.selector</C>로 노출합니다. ethers v6에서는{" "}
          <C>id(&quot;Transfer(address,address,uint256)&quot;)</C>가 같은 해시를 반환하지만 텍스트를
          그대로 해시하므로 정규 형식이 필요합니다. <strong>정규 시그니처</strong> 필드에서
          복사하세요.
        </P>
        <P>
          로그 data에 있는 인덱싱되지 않은 값을 디코딩하려면 해당 타입과 함께{" "}
          <ToolLink id="abi-encoder" locale="ko">ABI 디코더</ToolLink>에 붙여 넣으세요. 함수와
          에러의 4바이트 셀렉터는{" "}
          <ToolLink id="function-selector" locale="ko">함수 셀렉터 계산기</ToolLink>를 사용하세요.
          더 많은 도구는 <PageLink href="/?category=web3" locale="ko">Web3 개발자 도구</PageLink>에
          있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "이더리움 로그에서 topic0이란 무엇인가요?",
      answer:
        "익명이 아닌 Solidity 이벤트에서 topic0은 Transfer(address,address,uint256) 같은 이벤트 정규 시그니처의 Keccak-256 해시입니다. 로그가 어떤 이벤트인지 식별하므로 이 값으로 로그를 필터링할 수 있습니다. 인덱싱된 파라미터는 그 뒤 토픽 1~3에 들어갑니다.",
    },
    {
      question: "ERC-20 Transfer 이벤트의 토픽은 무엇인가요?",
      answer:
        "Transfer(address,address,uint256)의 keccak256 해시인 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef입니다. ERC-721 Transfer도 시그니처와 topic0이 같지만 토큰 ID를 인덱싱하므로, 로그의 토픽이 세 개가 아니라 네 개입니다.",
    },
    {
      question: "이벤트 토픽이 로그와 일치하지 않는 이유는 무엇인가요?",
      answer:
        "도구가 보여 주는 정규 시그니처를 확인하세요. 컨트랙트의 이벤트와 다르다면 타입이 잘못된 것입니다. 구조체는 멤버 타입의 튜플로, 컨트랙트 타입은 address로 써야 합니다. 코드에서 토픽을 직접 계산한다면 정확히 그 정규 문자열을 해시해야 합니다. event 키워드, indexed, 파라미터 이름, 공백은 모두 해시를 바꿉니다.",
    },
    {
      question: "로그에서 인덱싱된 string을 읽을 수 없는 이유는 무엇인가요?",
      answer:
        "토픽은 32바이트뿐이므로, string, bytes, 배열, 구조체 같은 인덱싱된 참조 타입은 값의 Keccak-256 해시로 저장됩니다. 알려진 값을 해시해 로그와 일치하는지 확인할 수는 있지만, 토픽에서 값을 복원할 수는 없습니다.",
    },
    {
      question: "익명 이벤트에도 topic0이 있나요?",
      answer:
        "아니요. 익명 이벤트는 시그니처 해시를 저장하지 않으므로 모든 토픽이 인덱싱된 파라미터이고, 세 개가 아니라 네 개를 인덱싱할 수 있습니다. 이벤트 시그니처로 필터링할 수 없습니다.",
    },
  ],
};
