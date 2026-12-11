import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "트랜잭션 트레이스 시각화 도구",
  features: [
    "callTracer JSON을 붙여 넣거나 트랜잭션 해시로 트레이스 가져오기",
    "CALL, DELEGATECALL, STATICCALL, CREATE, CREATE2 프레임으로 된 접고 펼칠 수 있는 호출 트리",
    "프레임마다 함수 셀렉터, 사용한 gas와 gas 한도, 값, 오류 표시",
    "실패한 프레임에 실패 표시",
    "ETH 단위 값, 총 호출 수, 최대 호출 깊이, 트랜잭션의 실행 gas",
    "주소, 입력 데이터, 출력 데이터 복사",
  ],
  body: (
    <>
      <Section title="호출 트레이스 시각화하기">
        <P>
          <strong>입력 방식</strong>에서 이미 가진 트레이스를 붙여 넣으려면 <strong>트레이스 JSON</strong>을,
          트레이스를 가져오려면 <strong>트랜잭션 해시</strong>를 고르세요. JSON 모드에서는{" "}
          <C>callTracer</C> 트레이스 결과를 붙여 넣고 <strong>파싱 및 시각화</strong>를 누릅니다.
          해시 모드에서는 해시와 <C>debug_traceTransaction</C>에 응답하는 노드의 RPC URL을 입력한 뒤{" "}
          <strong>가져와서 시각화</strong>를 누릅니다. 도구는 다음 요청을 보냅니다.
        </P>
        <Pre label="JSON-RPC 요청">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          결과는 호출 프레임마다 상자가 하나씩 있는 트리이며, 처음에는 모두 펼쳐져 있습니다. 자식이
          있는 프레임을 클릭하면 접거나 펼칠 수 있고, 트리 위의 <strong>새로고침</strong>은 두 입력
          모드 모두에서 모든 프레임을 다시 펼칩니다. 각 상자에는 호출 유형, 함수 셀렉터인 입력의 앞
          4바이트, 복사 버튼이 딸린 축약된 <strong>발신:</strong>과 <strong>수신:</strong> 주소, 사용한
          gas / gas 한도를 10진수로 보여 주는 <strong>가스:</strong>, 0이 아닐 때의 ETH 단위 값(마우스를
          올리면 원시 hex wei가 보입니다), 입력 데이터와 출력 데이터가 표시됩니다. <C>error</C>{" "}
          필드가 있는 프레임은 빨간색으로 바뀌고 <strong>실패</strong> 배지가 붙으며 오류 텍스트를
          보여 줍니다.
        </P>
      </Section>

      <Section title="callTracer 형식">
        <P>
          Geth에 내장된{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>
          는 호출 프레임마다 객체 하나를 반환하며, 중첩된 프레임은 <C>calls</C>에 들어 있습니다.
          숫자는 hex 문자열입니다. <C>callTracer</C>를 구현한 다른 클라이언트와 제공자도 같은 형태를
          반환합니다. 다음은 중첩 프레임 세 개가 있는 축약 예시입니다.
        </P>
        <Pre label="callTracer 출력 (축약)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="트리의 호출 유형"
          head={["유형", "의미"]}
          rows={[
            [<C key="t">CALL</C>, "일반 호출. 대상의 스토리지에서 대상의 코드를 실행하며 ETH를 보낼 수 있음"],
            [<C key="t">STATICCALL</C>, "읽기 전용 호출. 내부에서 상태를 바꾸면 되돌려짐(revert)"],
            [<C key="t">DELEGATECALL</C>, "호출자의 msg.sender와 msg.value를 유지한 채 호출자의 스토리지에서 대상의 코드를 실행"],
            [<C key="t">CREATE / CREATE2</C>, "컨트랙트 배포. to 주소가 새 컨트랙트"],
          ]}
        />
        <P>
          이 예시에서 루트 상자에는 <C>0xa9059cbb</C>, <C>가스: 50000 / 200000</C>,{" "}
          <C>값: 1 ETH</C>가 표시됩니다. hex wei 금액 <C>0xde0b6b3a7640000</C>은 반올림 없이
          정확하게 변환되므로, 아주 크거나 아주 작은 금액도 모든 자릿수가 유지됩니다. 다른 단위는{" "}
          <ToolLink id="eth-unit-converter" locale="ko">ETH 단위 변환기</ToolLink>를 사용하세요.
          셀렉터의 이름은 <ToolLink id="method-id-finder" locale="ko">메서드 ID 찾기</ToolLink>에서
          조회하고, 인자를 읽으려면 앞 4바이트 뒤의 입력을{" "}
          <ToolLink id="abi-encoder" locale="ko">ABI 디코더</ToolLink>로 디코딩하세요.
        </P>
      </Section>

      <Section title="통계를 올바르게 읽기">
        <P>
          트리 위에는 숫자 세 개가 있습니다. 예시 트레이스의 값은 다음과 같습니다.
        </P>
        <Table
          caption="예시 트레이스의 통계"
          head={["통계", "값", "계산 방식"]}
          rows={[
            ["총 호출 수", "4", "루트를 포함한 모든 프레임"],
            ["최대 깊이", "2", "가장 깊은 프레임의 중첩 수준. 루트의 깊이는 0"],
            ["총 가스", "50,000", "루트 프레임의 gasUsed"],
          ]}
        />
        <P>
          총 가스는 루트 프레임의 <C>gasUsed</C>로, 트랜잭션 전체가 사용한 gas입니다. 프레임의{" "}
          <C>gasUsed</C>에는 그 프레임이 한 호출의 gas가 이미 포함되어 있으므로, 도구는 중첩된
          프레임을 다시 더하지 않습니다. 여기서 모두 더하면 50000 + 2600 + 10000 + 5000이 되어 중첩된
          gas를 두 번 세게 됩니다. Geth에서 루트 값은 영수증의 <C>gasUsed</C>와 같습니다. 중첩된 호출
          하나의 비용을 보려면 해당 상자의 <strong>가스:</strong> 줄을 읽으세요.
        </P>
      </Section>

      <Section title="흔한 문제">
        <List>
          <Item>
            <strong>메서드가 존재하지 않는 경우.</strong> 많은 공개 RPC 엔드포인트는 <C>debug</C>{" "}
            네임스페이스를 비활성화합니다. 노드의 메시지는 <C>RPC 오류:</C> 뒤에 표시됩니다. 트레이싱을
            제공하는 제공자나 로컬 노드, Anvil 포크를 사용하세요. 오래된 트랜잭션을 트레이스하려면
            아카이브 노드나 이를 재실행할 수 있는 노드가 필요합니다.
          </Item>
          <Item>
            <strong>네트워크 오류로 가져오기가 실패하는 경우.</strong> 요청은 브라우저에서 나가므로 RPC가
            교차 출처(cross-origin) 요청을 허용해야 합니다. 로컬 노드는 CORS를 활성화해야 하는 경우가
            많습니다.
          </Item>
          <Item>
            <strong>잘못된 트레이서.</strong> <C>callTracer</C> 출력만 붙여 넣으세요. 기본 struct
            logger(옵코드 단위)와 <C>prestateTracer</C>는 형태가 달라서 트리가 비거나 깨집니다.
          </Item>
          <Item>
            <strong>잘못된 JSON.</strong> 브라우저 파서의 메시지가 <C>오류:</C> 뒤에 표시됩니다.
            JSON-RPC 응답 전체가 아니라 <C>result</C> 객체를 붙여 넣으세요.
          </Item>
          <Item>
            <strong>디코딩된 revert 사유가 없는 경우.</strong> 실패한 프레임은{" "}
            <C>execution reverted</C> 같은 트레이서의 <C>error</C> 텍스트를 보여 줍니다. 메시지나
            커스텀 에러를 읽으려면 그 프레임의 <strong>출력:</strong>을{" "}
            <ToolLink id="revert-reason-decoder" locale="ko">Revert 사유 디코더</ToolLink>에
            복사하세요.
          </Item>
        </List>
      </Section>

      <Section title="개인정보 보호">
        <P>
          트레이스 JSON 모드에서는 모든 것이 브라우저 안에서 실행되며 아무것도 전송되지 않습니다.
          트랜잭션 해시 모드에서는 브라우저가 해시와 함께 <C>debug_traceTransaction</C>을 입력한 RPC
          URL로 직접 보내므로, 해당 제공자는 어떤 트랜잭션을 트레이스했는지 알게 됩니다. Buidl Now!
          서버는 관여하지 않습니다. 트레이스에서 찾은 <C>DELEGATECALL</C>에 대해서는{" "}
          <ToolLink id="delegatecall-analyzer" locale="ko">Delegatecall 분석기</ToolLink>로 스토리지
          레이아웃을 확인할 수 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "트랜잭션 트레이스는 어떻게 얻나요?",
      answer:
        "debug 네임스페이스를 노출하는 노드에서 트랜잭션 해시와 {\"tracer\":\"callTracer\"}로 debug_traceTransaction을 호출하세요. 예를 들어 cast rpc나 curl을 쓸 수 있습니다. 결과 객체를 도구에 붙여 넣거나, 트랜잭션 해시 모드에서 도구가 요청하게 하세요.",
    },
    {
      question: "RPC에서 debug_traceTransaction을 사용할 수 없다고 하는 이유는 무엇인가요?",
      answer:
        "트레이싱은 비용이 많이 들어서 많은 공개 엔드포인트가 debug 네임스페이스를 꺼 둡니다. 트레이싱이 포함된 제공자 요금제를 쓰거나, debug를 활성화한 자체 노드를 운영하거나, 로컬 포크에서 트레이스하세요. 오래된 트랜잭션에는 아카이브 노드나 과거 블록을 재실행할 수 있는 노드도 필요합니다.",
    },
    {
      question: "총 가스는 내 트랜잭션이 사용한 gas인가요?",
      answer:
        "네. 총 가스는 루트 프레임의 gasUsed로, 모든 중첩 호출의 gas가 이미 포함되어 있으므로 중첩된 gas를 두 번 세지 않습니다. Geth에서는 영수증의 gasUsed와 같습니다. 각 상자의 가스 줄은 그 호출과 자식 호출이 사용한 양을 보여 줍니다.",
    },
    {
      question: "빨간색 실패 프레임은 무엇을 뜻하나요?",
      answer:
        "callTracer가 그 프레임에 execution reverted나 out of gas 같은 오류를 표시했다는 뜻입니다. 내부 호출이 실패해도 트랜잭션 전체가 항상 실패하는 것은 아닙니다. 호출자가 이를 잡아서 계속 진행할 수 있습니다. 루트 프레임에도 실패 표시가 있는지 확인하세요.",
    },
  ],
};
