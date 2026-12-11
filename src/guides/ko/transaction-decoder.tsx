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

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "이더리움 트랜잭션 디코더",
  features: [
    "viem의 parseTransaction으로 서명되었거나 서명되지 않은 직렬화된 이더리움 트랜잭션 디코딩",
    "Legacy(EIP-155 체인 ID 유무 무관), EIP-2930, EIP-1559, EIP-4844, EIP-7702 엔벌로프 지원",
    "서명된 트랜잭션의 발신자(발신 주소)를 복구하고 트랜잭션 해시 계산",
    "유형, 체인 ID, EIP-55 체크섬 수신자, wei 및 ETH 단위 값, calldata, nonce, gas 한도 표시",
    "legacy와 EIP-2930은 wei 및 gwei 단위 gas 가격, EIP-1559 이후는 gwei 단위 최대 수수료와 우선 수수료를 0 수수료까지 포함해 표시",
    "입력이 유효한 트랜잭션이 아니면 viem의 파싱 오류 표시",
  ],
  body: (
    <>
      <Section title="원시 트랜잭션 디코딩하기">
        <P>
          직렬화된 트랜잭션(<C>eth_sendRawTransaction</C>에 전달하는 <C>0x</C> hex 문자열, 또는 블록
          익스플로러나 지갑이 내보내는 원시 트랜잭션)을 <strong>원시 트랜잭션 (Hex)</strong>에 붙여
          넣고 <strong>트랜잭션 디코딩</strong>을 누르세요. <strong>디코딩된 트랜잭션 필드</strong>{" "}
          아래에 트랜잭션 해시, 유형, 체인 ID, 발신자, 수신자, wei 및 ETH 단위 값, calldata, nonce,
          gas 한도, 그리고 트랜잭션 유형에 해당하는 수수료 필드가 표시됩니다.
        </P>
        <P>
          지갑이나 스크립트가 브로드캐스트하려는 내용을 보내기 전에 확인하거나, hex로만 가진
          트랜잭션을 다시 읽어 볼 때 사용하세요. 디코딩은 브라우저 안에서{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">viem의 parseTransaction</Ext>
          으로 이루어집니다. 도구는 네트워크 요청을 보내지 않으므로 트랜잭션이 채굴되었는지, 성공할지는
          알려 줄 수 없습니다.
        </P>
        <P>
          직렬화된 트랜잭션에는 발신자 필드가 없습니다. 서명된 트랜잭션의 경우 도구는 서명에서
          발신자를 복구해 <strong>발신 주소</strong>로 보여 주고, 서명된 바이트의 Keccak-256 해시인{" "}
          <strong>트랜잭션 해시</strong>를 보여 줍니다(아래 참고). 서명되지 않은 트랜잭션에는 둘 다
          없으므로 도구는 다음과 같이 표시합니다:{" "}
          <C>서명되지 않은 트랜잭션입니다. 서명이 없으므로 복구할 발신자도, 트랜잭션 해시도 없습니다.</C>{" "}
          calldata는 함수 호출로 디코딩되지 않고 원시 hex로 표시됩니다.
        </P>
      </Section>

      <Section title="예제: EIP-155 테스트 트랜잭션">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155 명세</Ext>는 서명된 예시로
          끝납니다. 체인 1에서 nonce 9, gas 가격 20 gwei, gas 21,000으로 <C>0x3535...3535</C>에 1
          ETH를 보내는 트랜잭션입니다.
        </P>
        <Pre label="입력">{eip155Tx}</Pre>
        <Pre label="디코딩 결과">{`
트랜잭션 해시      0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
유형               legacy
체인 ID            1
발신 주소          0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
수신 주소          0x3535353535353535353535353535353535353535
값 (Wei)           1000000000000000000
값 (ETH)           1
데이터             0x
Nonce              9
가스 한도          21000
가스 가격 (Wei)    20000000000
가스 가격 (Gwei)   20
`}</Pre>
        <P>
          데모 개인 키{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>(누구나 쉽게
          추측할 수 있는 데모 키이므로 절대 자금을 보관해서는 안 됩니다)로 서명한 0.01 ETH의
          EIP-1559 전송은 유형 <C>eip1559</C>, 값 <C>10000000000000000</C> wei,{" "}
          <strong>가스당 최대 수수료</strong> <C>30 gwei</C>, <strong>최대 우선순위 수수료</strong>{" "}
          <C>1.5 gwei</C>로 디코딩됩니다. 발신자는 데모 키의 주소이고, 수신자는 EIP-55 체크섬
          형태로 표시됩니다.
        </P>
        <Pre label="EIP-1559 입력">{eip1559Tx}</Pre>
        <Pre label="디코딩 결과 (발췌)">{`
트랜잭션 해시      0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
발신 주소          0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
수신 주소          0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="트랜잭션 유형과 인코딩">
        <P>
          Legacy 트랜잭션은 단순한{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>{" "}
          리스트이므로 첫 바이트가 <C>0xc0</C> 이상입니다(예시는 <C>0xf8</C>로 시작합니다).{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext> 이후 새로운 트랜잭션은
          유형 바이트 뒤에 해당 유형의 RLP 페이로드가 오는 형태입니다. 도구는 유형을 viem이 쓰는
          이름으로 보고합니다.
        </P>
        <Table
          head={["첫 바이트", "표시되는 유형", "표시되는 수수료 필드", "명세"]}
          rows={[
            ["0xc0~0xff", <C key="t">legacy</C>, "가스 가격 (Wei), 가스 가격 (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "가스 가격 (Wei), 가스 가격 (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "가스당 최대 수수료, 최대 우선순위 수수료", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "가스당 최대 수수료, 최대 우선순위 수수료", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "가스당 최대 수수료, 최대 우선순위 수수료", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          모든 유형에 공통인 필드만 표시됩니다. 접근 목록(EIP-2930 이후), blob 수수료와 blob
          해시(EIP-4844), 권한 부여 목록(EIP-7702), 서명 값 <C>v</C>, <C>r</C>, <C>s</C>는 파싱되지만
          표시되지 않습니다. 서명은 발신자를 복구하는 데 쓰입니다.
        </P>
        <SubSection title="체인 ID와 EIP-155">
          <P>
            유형이 있는 트랜잭션은 체인 ID를 필드로 담습니다. Legacy 트랜잭션은 이를 서명의{" "}
            <C>v</C> 값에 인코딩합니다: <C>v = chainId * 2 + 35</C> 또는 <C>+ 36</C>. 예시는{" "}
            <C>v = 0x25</C>(37)이므로 체인 1입니다. EIP-155 이전에 서명되어 <C>v</C>가 27 또는 28인
            legacy 트랜잭션에는 체인 ID가 없습니다. 이런 트랜잭션을 아직 받는 모든 체인에서 유효하며,{" "}
            <strong>체인 ID</strong> 필드는 비어 있습니다.
          </P>
        </SubSection>
      </Section>

      <Section title="예외 상황과 오류">
        <List>
          <Item>
            <strong>0 수수료도 표시됩니다.</strong> viem은 파싱된 트랜잭션에서 0인 수수료를 빼지만,
            도구는 해당 유형의 모든 수수료 필드를 여전히 보여 줍니다. 우선 수수료가 0이면{" "}
            <C>0 gwei</C>, legacy gas 가격이 0이면 <C>0</C>으로 표시됩니다.
          </Item>
          <Item>
            <strong>컨트랙트 생성.</strong> 수신자가 없는 트랜잭션은 컨트랙트를 배포합니다.{" "}
            <strong>수신 주소</strong>는 비어 있고 <strong>데이터</strong>에는 초기화 코드(init code)가
            들어 있습니다.
          </Item>
          <Item>
            <strong>체크섬이 적용된 수신자.</strong> 수신자는 소문자로 인코딩되어 있으며, 도구는 이를{" "}
            <ToolLink id="address-checksum" locale="ko">주소 체크섬 도구</ToolLink>와 마찬가지로
            EIP-55 체크섬 형태로 보여 줍니다.
          </Item>
          <Item>
            <strong>트랜잭션이 아닌 입력.</strong> 파싱되지 않는 입력에는 <C>오류:</C> 뒤에 viem 자체의
            메시지가 표시됩니다. <C>0x1234</C>의 경우 <C>0x12</C>가 알려진 유형 바이트가 아니므로 다음 메시지가
            표시됩니다: <C>Serialized transaction type &quot;0x12&quot; is invalid.</C> 잘린
            트랜잭션은 누락된 속성을 나열합니다.
          </Item>
          <Item>
            <strong>트랜잭션 해시는 트랜잭션이 아닙니다.</strong> 익스플로러에 표시되는 32바이트
            해시는 디코딩할 수 없습니다. 직렬화된 바이트 전체가 필요합니다.
          </Item>
          <Item>
            <strong>사이드카가 있는 blob 트랜잭션.</strong> 네트워크 형식의 EIP-4844 트랜잭션은 서명된
            페이로드 뒤에 blob, 커밋먼트, 증명을 담고 있습니다. 해시는 서명된 트랜잭션만 대상으로
            하므로, 도구는 사이드카를 제외하고 해시합니다.
          </Item>
          <Item>
            <strong>잘못된 서명.</strong> 곡선 위수(curve order)를 벗어난 <C>r</C>처럼 서명 값에서
            발신자를 복구할 수 없으면, 해시는 여전히 표시되고 <strong>발신 주소</strong>는 비어 있으며{" "}
            <C>발신자를 복구할 수 없습니다:</C> 뒤에 이유가 표시됩니다.
          </Item>
        </List>
      </Section>

      <Section title="발신자와 해시를 구하는 방법">
        <P>
          트랜잭션 해시는 서명된 직렬화 바이트의 keccak256입니다.{" "}
          <ToolLink id="keccak-hash" locale="ko">Keccak-256 해시</ToolLink> 도구를 Hex 모드로 쓰면
          EIP-155 예시에 대해 같은 값{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>을 얻습니다.
          발신자는 서명되지 않은 페이로드에 대한 서명에서 복구되며, 도구는 viem으로 이 작업을
          합니다.
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          ethers v6에서는 <C>Transaction.from(raw)</C>가 바이트를 파싱하고, 서명된 트랜잭션에 대해{" "}
          <C>from</C>과 <C>hash</C>를 제공합니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <P>
          calldata 앞 4바이트에 해당하는 함수는{" "}
          <ToolLink id="method-id-finder" locale="ko">메서드 ID 찾기</ToolLink>로 조회하고, 그 뒤의
          인자는 <ToolLink id="abi-encoder" locale="ko">ABI 인코더/디코더</ToolLink>로 디코딩하세요.
          wei와 gwei 금액은 <ToolLink id="eth-unit-converter" locale="ko">ETH 단위 변환기</ToolLink>로
          변환할 수 있습니다. 트랜잭션이 온체인에서 실패했다면{" "}
          <ToolLink id="revert-reason-decoder" locale="ko">Revert 사유 디코더</ToolLink>가 그 이유를
          알려 줍니다. 더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">Web3 개발자 도구</PageLink>에 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "원시 이더리움 트랜잭션은 어떻게 디코딩하나요?",
      answer:
        "0x hex 문자열을 디코더에 붙여 넣고 트랜잭션 디코딩을 누르세요. viem의 parseTransaction으로 RLP 또는 유형 엔벌로프를 파싱해 유형, 체인 ID, 수신자, 값, calldata, nonce, gas 한도, 수수료 필드를 보여 주며, 서명된 트랜잭션이라면 발신자와 트랜잭션 해시도 보여 줍니다. 코드에서는 viem의 parseTransaction이나 ethers의 Transaction.from이 같은 일을 합니다.",
    },
    {
      question: "디코더는 발신 주소를 어떻게 알아내나요?",
      answer:
        "직렬화된 트랜잭션에는 from 필드가 없습니다. 발신자는 viem의 recoverTransactionAddress로 서명에서 복구되며, ethers의 Transaction.from(raw).from과 같습니다. 서명되지 않은 트랜잭션에는 서명이 없으므로 디코더는 발신자나 해시를 표시하지 않습니다.",
    },
    {
      question: "원시 트랜잭션의 유형은 어떻게 구분하나요?",
      answer:
        "첫 바이트를 보세요. 0x01은 EIP-2930, 0x02는 EIP-1559, 0x03은 EIP-4844, 0x04는 EIP-7702입니다. 첫 바이트가 0xc0 이상이면 legacy RLP 리스트입니다. 디코더는 유형을 legacy, eip2930, eip1559, eip4844, eip7702로 표시합니다.",
    },
    {
      question: "원시 트랜잭션 hex에서 트랜잭션 해시는 어떻게 얻나요?",
      answer:
        "해시는 서명된 직렬화 트랜잭션 전체의 keccak256입니다. 디코더는 서명된 트랜잭션이라면 모두 이를 트랜잭션 해시로 보여 줍니다. 코드에서는 viem의 keccak256(raw)를 호출하세요.",
    },
    {
      question: "트랜잭션 디코더가 내 트랜잭션을 어딘가로 보내나요?",
      answer:
        "아니요. 파싱은 브라우저 안에서 실행되며 도구는 네트워크 요청을 보내지 않습니다. 트랜잭션을 브로드캐스트하거나 채굴되었는지 확인할 수도 없습니다.",
    },
  ],
};
