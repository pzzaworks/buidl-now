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

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "ENS 이름 리졸버",
  features: [
    "메인넷에서 .eth 이름이나 서브네임을 Ethereum 주소로 변환",
    ".eth 확인과 조회 전에 ENSIP-15 이름 정규화 수행",
    "정규화에 실패한 이름은 이유와 함께 명확한 오류 표시",
    "와일드카드 서브네임도 처리하는 Universal Resolver를 통한 조회",
    "공용 Ethereum RPC 엔드포인트 3개 사이의 폴백",
    "선택적 커스텀 RPC URL, CCIP-Read를 켠 상태로 브라우저에서 직접 조회",
    "복사 버튼이 있는 EIP-55 체크섬 결과",
  ],
  body: (
    <>
      <Section title="ENS 이름을 주소로 변환하기">
        <P>
          <strong>ENS 이름</strong>에 <C>vitalik.eth</C> 같은 이름을 입력하고{" "}
          <strong>주소 확인</strong>을 누르세요. 도구는 메인넷에서 그 이름의 Ethereum 주소
          레코드를 읽어 <strong>확인된 Ethereum 주소</strong> 아래에 EIP-55 체크섬 형식으로
          보여 주며, 바로 복사할 수 있습니다. <C>vitalik.eth</C>의 경우{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>입니다.
        </P>
        <P>
          결과는 실시간 데이터입니다. 이름의 소유자가 지금 리졸버에 설정해 둔 주소이며, 소유자는
          언제든 바꿀 수 있습니다. 자금을 보내기 직전에 이름을 다시 확인하고, 앞뒤 몇 글자만이
          아니라 주소 전체를 비교하세요.
        </P>
        <P>
          이 도구는 정방향 확인, 즉 이름에서 Ethereum 주소로의 변환만 합니다. 주소의 기본
          이름(역방향 확인), 아바타, 텍스트 레코드, 다른 체인의 주소는 조회하지 않습니다.
        </P>
      </Section>

      <Section title="ENS 확인의 동작 방식">
        <P>
          <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext>는 Ethereum 메인넷의
          레지스트리 컨트랙트에 이름을 저장합니다. 각 이름은 리졸버 컨트랙트를 가리키고,
          리졸버는 Ethereum 주소, 다른 체인의 주소, 텍스트 레코드 등의 레코드를 보관합니다.
          온체인에서 이름은 레이블들을 재귀적으로 keccak256 해시한 namehash로 식별되므로, 모든
          레이블의 정확한 철자가 중요합니다.
        </P>
        <P>
          도구는 viem의 <C>getEnsAddress</C>를 사용하며, 이 함수는{" "}
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>
          에 한 번의 호출을 보냅니다. 이 컨트랙트는 이름에 맞는 리졸버를 찾아 주소 레코드를
          반환하는데, 자체 항목이 없는 서브네임의 경우 상위 이름의 와일드카드 리졸버(
          <Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>)도 찾아 줍니다.
        </P>
        <SubSection title="이름 정규화(ENSIP-15)">
          <P>
            조회 전에 이름은 ENS 앱과 지갑이 적용하는 것과 같은 규칙인{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>에 따라 정규화됩니다.
            정규화는 글자를 소문자로 바꾸고 동등한 문자를 하나의 형태로 매핑합니다. 그래서{" "}
            <C>Vitalik.eth</C>와 <C> vitalik.eth </C>는 모두 <C>vitalik.eth</C>로,{" "}
            <C>nick.ETH</C>는 <C>nick.eth</C>로 확인됩니다. <C>.eth</C> 접미사는 정규화 후에
            확인됩니다. 정규화할 수 없는 이름은 절대 등록될 수 없으므로, 도구는 네트워크 요청 없이
            이를 거부하고 이유를 보여 줍니다. 예를 들면{" "}
            <C>잘못된 ENS 이름입니다. ENSIP-15 정규화에 실패했습니다: Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            처럼 표시됩니다.
          </P>
          <Table
            head={["입력", "정규화 결과", "이유"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "글자가 소문자로 바뀜"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "접미사도 소문자로 바뀜"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "밑줄은 레이블 시작 부분에서 허용됨"],
              [<C key="i">a_b.eth</C>, "유효하지 않음", <>그 밖의 위치에서는 허용되지 않음: <C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "유효하지 않음", <>빈 레이블: <C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "유효하지 않음", <>공백은 허용되지 않음: <C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="오프체인 이름(CCIP-Read)">
          <P>
            일부 이름은 레코드를 메인넷 밖에 보관합니다. 이 경우 리졸버는 클라이언트가 어느
            게이트웨이 URL에 물어야 하는지 알려 주는{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>{" "}
            <C>OffchainLookup</C> 오류로 응답합니다. 예를 들어 <C>base.eth</C> 아래의 이름이 이
            방식으로 동작합니다. 기본 조회는 서버에서 실행되며 이런 게이트웨이 URL을 따라가지
            않으므로, 이런 이름은 <strong>ENS 이름 확인 실패</strong>로 실패합니다. 이를
            확인하려면 커스텀 RPC URL(아래 참고)을 추가하세요. 그 조회는 CCIP-Read가 켜진 상태로
            브라우저에서 실행됩니다.
          </P>
        </SubSection>
      </Section>

      <Section title="자체 RPC 엔드포인트 사용하기">
        <P>
          <strong>고급 설정</strong>을 열고 Ethereum 메인넷 엔드포인트를{" "}
          <strong>커스텀 RPC URL (선택 사항)</strong>에 붙여 넣으세요. 예를 들어 노드 제공업체에서
          받은 API 키가 포함된 엔드포인트를 쓸 수 있습니다. 커스텀 URL이 있으면 도구는 서버 경로를
          전혀 사용하지 않습니다. 브라우저가 엔드포인트로 요청을 직접 보내고, CCIP-Read
          게이트웨이 조회를 따라가며, 10초 타임아웃과 한 번의 재시도 후에 포기합니다. ENS 이름은
          메인넷에 있으므로 엔드포인트는 Ethereum 메인넷 RPC여야 하며, 테스트넷이나 L2
          엔드포인트로는 확인되지 않습니다. 브라우저가 그 엔드포인트를 호출할 수 있어야 하므로,
          교차 출처 요청을 차단하는 엔드포인트에서는 <strong>ENS 이름 확인 실패</strong>가
          표시됩니다.
        </P>
      </Section>

      <Section title="오류 메시지와 의미">
        <Table
          head={["메시지", "원인"]}
          rows={[
            ["ENS 이름을 입력하세요", "필드가 비어 있습니다."],
            [
              "ENS 이름은 .eth로 끝나야 합니다",
              <>
                정규화된 이름이 <C>.eth</C>로 끝나지 않습니다. 예를 들어 <C>vitalik.com</C>이나
                그냥 <C>vitalik</C>인 경우입니다. <C>.com</C>, <C>.xyz</C> 같은 DNS 이름은
                지원되지 않습니다. 대소문자는 상관없으므로 <C>nick.ETH</C>도 허용됩니다.
              </>,
            ],
            [
              "잘못된 ENS 이름입니다. ENSIP-15 정규화에 실패했습니다: ...",
              "이름에 ENSIP-15가 허용하지 않는 문자나 레이블이 있습니다. 이유는 콜론 뒤에 표시됩니다. 요청은 보내지 않습니다.",
            ],
            [
              "ENS 이름이 너무 깁니다 (최대 253자)",
              "이름이 DNS 이름의 최대 길이보다 깁니다. 요청은 보내지 않습니다.",
            ],
            [
              "ENS 이름을 찾을 수 없거나 등록되지 않았습니다",
              "이름에 Ethereum 주소 레코드가 없거나 등록되지 않았습니다.",
            ],
            [
              "ENS 이름 확인 실패",
              "모든 RPC 엔드포인트가 실패했거나 시간 초과되었거나, 커스텀 RPC에 연결할 수 없었거나, 이름에 오프체인(CCIP-Read) 조회가 필요한데 커스텀 RPC가 설정되지 않았습니다.",
            ],
          ]}
        />
      </Section>

      <Section title="자주 하는 실수">
        <List>
          <Item>
            <strong>비슷하게 생긴 이름을 믿는 것.</strong> 정규화는 동등한 문자를 매핑하지만,
            전달받은 이름이 의도한 이름인지까지 알려 주지는 못합니다. 철자를 확인하고, 확인된
            주소를 신뢰할 수 있는 출처와 대조하세요.
          </Item>
          <Item>
            <strong>주소가 영구적이라고 가정하는 것.</strong> 이름의 소유자나 상위 이름의
            소유자는 이름이 다른 곳을 가리키게 할 수 있고, 만료된 이름은 다른 사람이 새로 등록할
            수 있습니다.
          </Item>
          <Item>
            <strong>주소 레코드를 소유자로 착각하는 것.</strong> 이름이 가리키는 주소는 소유자가
            설정하는 레코드일 뿐이며, 소유자 본인의 지갑일 필요는 없습니다.
          </Item>
          <Item>
            <strong>역방향 확인을 기대하는 것.</strong> 이름이 어떤 주소로 확인된다고 해서 그
            주소가 그 이름을 기본 이름으로 설정했다는 뜻은 아닙니다.
          </Item>
        </List>
      </Section>

      <Section title="개인정보: 이 도구는 네트워크 요청을 보냅니다">
        <P>
          이름을 확인하려면 Ethereum의 데이터가 필요하므로, 이 도구는 대부분의 Buidl Now! 도구와
          달리 브라우저 안에서만 실행되지 않습니다.
        </P>
        <List>
          <Item>
            <strong>커스텀 RPC가 없으면</strong> 브라우저가 이름을 Buidl Now! 서버 경로로 보내고,
            서버는 공용 Ethereum RPC 엔드포인트(PublicNode, 1RPC, dRPC 순)에 응답이 올 때까지
            조회합니다. 이 제공업체들은 <C>eth_call</C>의 일부로 이름을 보게 됩니다. 이 경로는
            요청에서 RPC URL을 절대 받지 않으며, CCIP-Read 게이트웨이를 따라가지 않습니다.
          </Item>
          <Item>
            <strong>커스텀 RPC가 있으면</strong> Buidl Now! 서버를 거치는 것은 없습니다.
            브라우저가 엔드포인트를 직접 호출하고, 오프체인 이름이면 이름의 리졸버가 가리키는
            게이트웨이 URL도 직접 호출합니다. API 키는 브라우저 안에만 머뭅니다.
          </Item>
        </List>
      </Section>

      <Section title="코드에서 ENS 이름 확인하기">
        <P>도구의 조회는 표준 viem 호출과 같습니다.</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          ethers v6에서는 <C>provider.resolveName(&quot;vitalik.eth&quot;)</C>가 같은 주소를
          반환합니다. 이름을 해시하거나 확인하기 전에 사용자 입력을 항상 정규화하세요. 그렇지
          않으면 namehash가 등록된 것과 일치하지 않습니다.
        </P>
        <P>
          붙여 넣은 주소를 확인하려면{" "}
          <ToolLink id="address-checksum" locale="ko">
            주소 체크섬 도구
          </ToolLink>
          를 사용하세요. 서명된 메시지가 확인된 주소에서 왔는지 검증하려면{" "}
          <ToolLink id="signature-verifier" locale="ko">
            서명 검증기
          </ToolLink>
          를 사용하세요. 더 많은 도구는{" "}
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
      question: "ENS 이름의 Ethereum 주소를 찾으려면 어떻게 하나요?",
      answer:
        "리졸버에 .eth 이름을 입력하고 주소 확인을 누르세요. 도구는 ENSIP-15로 이름을 정규화한 뒤 Ethereum 메인넷의 ENS Universal Resolver에 Ethereum 주소 레코드를 요청하고, 체크섬이 적용된 주소를 보여 줍니다. vitalik.eth의 경우 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045입니다.",
    },
    {
      question: "ENS 이름을 찾을 수 없다고 나오는 이유는 무엇인가요?",
      answer:
        "이름에 Ethereum 주소 레코드가 없거나 등록되지 않은 것입니다. 등록은 되었지만 소유자가 주소 레코드를 설정하지 않은 이름도 찾을 수 없다고 나옵니다. 공백이나 레이블 시작이 아닌 위치의 밑줄처럼 ENSIP-15 정규화에 실패하는 문자가 있는 이름은 대신 이유와 함께 별도의 잘못된 ENS 이름 오류가 표시됩니다.",
    },
    {
      question: "base.eth 같은 오프체인 이름이 확인되지 않는 이유는 무엇인가요?",
      answer:
        "이런 이름의 레코드는 메인넷 밖에 있으며 EIP-3668 CCIP-Read 게이트웨이를 통해 가져옵니다. 도구의 기본 서버 조회는 게이트웨이 URL을 따라가지 않으므로, 고급 설정에서 Ethereum 메인넷 RPC URL을 추가하세요. 그 조회는 CCIP-Read가 켜진 상태로 브라우저에서 실행됩니다.",
    },
    {
      question: "ENS 리졸버가 내 조회를 서버로 보내나요?",
      answer:
        "커스텀 RPC가 없으면 보냅니다. 이름은 공용 Ethereum RPC 제공업체에 조회하는 Buidl Now! 서버 경로로 전달됩니다. 커스텀 RPC URL이 있으면 브라우저가 그 엔드포인트에 직접 조회하며, Buidl Now! 서버를 거치는 것은 없습니다.",
    },
    {
      question: "ENS 이름의 주소가 바뀔 수 있나요?",
      answer:
        "네. 주소는 이름의 소유자가 언제든 수정할 수 있는 레코드이며, 만료된 이름은 다른 사람이 등록할 수 있습니다. 자금을 보내기 직전에 이름을 다시 확인하세요.",
    },
  ],
};
