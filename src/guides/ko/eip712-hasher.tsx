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

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "EIP-712 타입 데이터 해시 계산기",
  features: [
    "EIP-712 도메인 구분자, 구조체 해시, 최종 0x1901 다이제스트",
    "도메인 타입 문자열, 기본 타입 문자열과 그 타입 해시 표시",
    "types에 EIP712Domain이 없으면 도메인 필드에서 자동으로 도출",
    "중첩 구조체, 배열, string, bytes, bytesN, 정수, address, bool 지원",
    "누락되었거나 타입이 잘못된 필드를 이름으로 알려 주는 오류 메시지",
    "명세의 EIP-712 Mail 예제를 클릭 한 번으로 불러오기",
  ],
  body: (
    <>
      <Section title="EIP-712 타입 데이터 해시 계산하기">
        <P>
          <C>signTypedData</C> 페이로드의 네 부분을 붙여넣으세요. <strong>Domain</strong>{" "}
          JSON, <strong>Types</strong> JSON, <strong>Message</strong> JSON, 그리고{" "}
          <strong>기본 타입</strong>(<C>Permit</C>이나 <C>Mail</C>처럼 서명 대상이 되는
          구조체)입니다. <strong>해시 계산</strong>을 누르면 도메인 구분자(1단계), 메시지 구조체
          해시(2단계), 지갑이 서명하는 최종 다이제스트(3단계)와 함께 도메인 타입 문자열, 기본
          타입 문자열과 그 타입 해시가 표시됩니다. 각 값을 컨트랙트가 계산한 값과 비교하면
          서명이 어디서 어긋나는지 찾을 수 있습니다.
        </P>
        <P>
          types에서 <C>EIP712Domain</C>을 생략해도 됩니다. 그러면 도구가 입력한 도메인
          필드로부터 이를 만듭니다. 정수는 JSON 숫자, 10진수 문자열, 0x 16진수 문자열 중 어느
          것이든 쓸 수 있습니다(2^53보다 큰 값은 문자열을 사용하세요). 해싱은 네트워크 호출 없이{" "}
          <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>으로 브라우저에서
          이루어지며, 도구는 데이터를 전송하거나 저장하지 않습니다. 해시만 계산할 뿐, 서명하거나
          서명자를 복원하지는 않습니다.
        </P>
      </Section>

      <Section title="EIP-712 다이제스트가 만들어지는 과정">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712 명세</Ext>는 다음과 같은
          세 단계의 중첩 구조를 정의합니다.
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="1단계: 도메인 구분자">
          <P>
            도메인 자체도 하나의 구조체인 <C>EIP712Domain</C>이며 <C>hashStruct</C>로
            해시됩니다. 도메인은 서명을 하나의 앱, 버전, 체인, 컨트랙트에 묶어 두므로, 테스트넷이나
            다른 컨트랙트용 서명을 재사용(리플레이)할 수 없습니다.
          </P>
        </SubSection>
        <SubSection title="2단계: typeHash와 encodeData">
          <P>
            타입 해시는 타입 문자열의 keccak256입니다. 예를 들면{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>
            입니다. 이어서 encodeData가 각 필드를 타입에 나열된 순서대로 32바이트 워드 하나씩으로
            쓰며, 타입 해시와 워드들을 이어 붙인 값의 keccak256이 구조체 해시가 됩니다.
          </P>
        </SubSection>
        <SubSection title="3단계: 0x1901 접두사와 최종 다이제스트">
          <P>
            EIP-712는{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext> 서명 데이터 표준의
            한 버전입니다. <C>0x19</C>는 유효한 RLP 트랜잭션이 될 수 없는 서명 데이터임을
            표시하고, 버전 바이트 <C>0x01</C>은 다음 32바이트가 도메인 구분자라는 뜻입니다.
            다이제스트는 이 66바이트에 32바이트 구조체 해시를 더한 값의 keccak256입니다.
          </P>
        </SubSection>
      </Section>

      <Section title="EIP712Domain 필드(그리고 생략할 수 있는 필드)">
        <Table
          head={["필드", "타입", "의미"]}
          rows={[
            [<C key="c">name</C>, "string", "앱 또는 프로토콜의 이름"],
            [<C key="c">version</C>, "string", "서명 도메인의 현재 메이저 버전"],
            [<C key="c">chainId</C>, "uint256", "EIP-155 체인 ID"],
            [<C key="c">verifyingContract</C>, "address", "서명을 검증하는 컨트랙트"],
            [<C key="c">salt</C>, "bytes32", "최후의 수단으로 쓰는 구분용 솔트"],
          ]}
        />
        <P>
          다섯 필드는 모두 선택 사항입니다. 명세에 따르면 프로토콜 설계자는 자기 도메인에 의미가
          있는 필드만 넣으면 됩니다. 도메인 타입에는 컨트랙트가 해시하는 필드를 정확히 그대로
          나열해야 합니다. 같은 값이라도{" "}
          <C>EIP712Domain(string name,string version,uint256 chainId)</C>와 네 필드 버전은 서로
          다른 구분자를 만들기 때문입니다. 도구가 도메인 타입을 도출할 때는 도메인 JSON에 있는
          필드를 위 표의 순서대로 사용합니다. 컨트랙트가 다른 순서를 쓴다면 types JSON에{" "}
          <C>EIP712Domain</C>을 명시적으로 넣으세요. 도구는 비교할 수 있도록 실제로 사용한 도메인
          타입을 보여 줍니다.
        </P>
        <P>
          컨트랙트가 무엇을 쓰는지 확인하려면 <C>DOMAIN_SEPARATOR()</C> view 함수를 호출해
          1단계 결과와 비교하거나, 컨트랙트가{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>을 구현했다면{" "}
          <C>eip712Domain()</C>에서 필드를 읽으세요. 모든 컨트랙트에 있는 함수는 아닙니다.
          메인넷 USDC는 <C>eip712Domain()</C>에서 revert되지만 <C>DOMAIN_SEPARATOR()</C>는
          제공합니다.
        </P>
      </Section>

      <Section title="서명을 깨뜨리는 인코딩 규칙">
        <SubSection title="중첩 구조체와 타입 문자열">
          <P>
            다른 구조체를 참조하는 구조체는 그 구조체들의 정의를 이름순으로 정렬해 자기 타입
            문자열 뒤에 붙입니다. <strong>EIP-712 예제 불러오기</strong>를 클릭하면 명세의 Mail
            예제가 로드되는데, 여기서 <C>Mail</C>에는 <C>Person</C> 필드가 두 개 있습니다. 도구는
            다음을 보여 줍니다.
          </P>
          <Pre label="Mail 예제 (EIP-712)">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            이 값들은 EIP와 함께 제공되는 참조 구현의 결과와 일치합니다. 중첩 구조체 값은 그
            자체의 <C>hashStruct</C>로 인코딩되므로, 깊은 곳의 필드 하나만 틀려도 그 위의 모든
            해시가 바뀝니다.
          </P>
        </SubSection>
        <SubSection title="string, bytes, 배열">
          <P>
            <C>string</C>과 <C>bytes</C> 값은 ABI 인코딩 데이터가 아니라 내용의 keccak256으로
            인코딩됩니다. 배열은 요소들의 encodeData를 이어 붙인 값의 keccak256으로 인코딩되며,
            구조체 배열이라면 각 요소의 구조체 해시를 이어 붙이게 됩니다. <C>uint256[3]</C> 같은
            고정 크기 배열은 정확히 그 개수만큼의 항목이 있어야 합니다.
          </P>
        </SubSection>
        <SubSection title="정수, 주소, 불리언">
          <P>
            정수는 256비트로 부호 확장되고, 주소는 <C>uint160</C>으로, 불리언은 0 또는 1로
            인코딩되며 각각 32바이트 워드 하나를 차지합니다. JSON에서는 타입이{" "}
            <C>uint256</C>인데 Solidity 구조체에서는 <C>uint64</C>인 필드가 있으면, 값이 같더라도
            타입 문자열이 바뀌고 따라서 타입 해시도 바뀝니다.
          </P>
        </SubSection>
      </Section>

      <Section title="계산 예시: ERC-2612 permit">
        <P>
          아래 도메인은 메인넷 USDC(<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>)를
          컨트랙트에서 직접 읽은 값입니다. <C>name()</C>은 <C>USD Coin</C>을, <C>version()</C>은{" "}
          <C>2</C>를 반환합니다. owner, spender, value, nonce, deadline은 설명용 값으로, 1
          USDC(소수점 6자리), nonce 0, 마감 시각 2027-01-01 00:00 UTC입니다.
        </P>
        <Pre label="입력">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="출력">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          도메인 구분자는 컨트랙트의 <C>DOMAIN_SEPARATOR()</C> 반환값과 같고, 타입 해시는{" "}
          <C>PERMIT_TYPEHASH()</C>와 같으므로 도메인이 올바릅니다. <C>version</C>을 <C>1</C>로
          바꾸거나 <C>chainId</C>를 테스트넷으로 바꾸면 구조체 해시는 그대로지만 도메인 구분자와
          다이제스트가 바뀌고, 토큰은 그 서명을 거부합니다. 실제 permit에서는 owner의 현재
          nonce를 <C>nonces(owner)</C>에서 읽으세요. Permit 필드를 준비하려면{" "}
          <ToolLink id="erc20-permit-generator" locale="ko">ERC-20 Permit (EIP-2612) 생성기</ToolLink>
          를 참고한 뒤, 도메인과 메시지를 여기에 붙여넣어 해시를 확인하세요.
        </P>
      </Section>

      <Section title="검증되지 않는 서명 디버깅하기">
        <P>해시를 바깥쪽부터 안쪽으로 확인하세요. 도메인 구분자가 다르면 문제는 도메인에 있고, 구조체 해시만 다르면 types나 message에 있습니다.</P>
        <List>
          <Item>
            <strong>잘못된 chainId.</strong> 테스트넷에서 만든 서명은 메인넷에서 검증되지
            않으며, 잘못된 네트워크에 연결된 지갑은 잘못된 도메인에 서명합니다.
          </Item>
          <Item>
            <strong>잘못된 verifyingContract.</strong> 프록시 뒤에 있는 컨트랙트라면 구현
            컨트랙트가 아니라 사용자가 호출하는 프록시 주소를 사용하세요.
          </Item>
          <Item>
            <strong>version 또는 name 불일치.</strong> 컨트랙트가 해시하는 문자열을 정확히
            그대로 사용하세요. 메인넷 USDC는 <C>USDC</C>와 <C>1</C>이 아니라 <C>USD Coin</C>과{" "}
            <C>2</C>입니다.
          </Item>
          <Item>
            <strong>도메인 필드의 누락 또는 추가.</strong> <C>salt</C>가 있거나{" "}
            <C>verifyingContract</C>가 없는 도메인은 도메인 타입 문자열이 달라집니다.
          </Item>
          <Item>
            <strong>필드 순서나 타입이 Solidity 구조체와 다름.</strong> 타입 문자열은
            컨트랙트의 타입 해시와 한 글자도 빠짐없이 일치해야 합니다.
          </Item>
          <Item>
            <strong>이미 사용된 nonce 또는 지난 deadline.</strong> 해시가 맞아도 호출이 revert될
            수 있습니다.
          </Item>
        </List>
        <P>
          다이제스트가 일치한다면 문제는 서명 자체에 있습니다.{" "}
          <ToolLink id="ecdsa-signature" locale="ko">서명을 r, s, v로 분리</ToolLink>해 각 부분을
          확인하거나,{" "}
          <ToolLink id="keccak-hash" locale="ko">Keccak-256 해시</ToolLink> 도구로 타입 해시만
          따로 계산해 볼 수 있습니다.
        </P>
      </Section>

      <Section title="코드로 계산하기">
        <P>viem은 도구와 같은 네 부분을 받습니다.</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          ethers v6에서는 <C>TypedDataEncoder.hash(domain, types, value)</C>가 다이제스트를
          반환합니다. types는 <C>EIP712Domain</C> 없이 전달하세요. ethers가 도메인 객체로부터
          도메인 타입을 만들고 기본 타입도 스스로 알아냅니다.
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          온체인에서는 OpenZeppelin의 <C>EIP712</C> 컨트랙트가 <C>name</C>, <C>version</C>,
          현재 체인 ID, <C>address(this)</C>로 도메인을 만들고,{" "}
          <C>_hashTypedDataV4(structHash)</C>가 다이제스트를 반환합니다.
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          서명과 컨트랙트 작업을 위한 더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">Web3 개발자 도구</PageLink>에 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "signTypedData용 EIP-712 다이제스트는 어떻게 계산하나요?",
      answer:
        "signTypedData 페이로드의 domain, types, message, 기본 타입을 위 계산기에 붙여넣고 해시 계산을 누르세요. 다이제스트는 0x1901, 도메인 구분자, 메시지의 구조체 해시를 이어 붙인 값의 keccak256입니다. 코드에서는 viem의 hashTypedData나 ethers의 TypedDataEncoder.hash가 같은 값을 반환합니다.",
    },
    {
      question: "EIP-712 도메인 구분자란 무엇인가요?",
      answer:
        "EIP712Domain 구조체, 즉 앱 이름, 버전, 체인 ID, 검증 컨트랙트, 선택적 솔트의 hashStruct입니다. 서명을 한 체인의 한 컨트랙트에 묶어 두므로 다른 곳에서 재사용할 수 없습니다. 컨트랙트는 보통 이를 DOMAIN_SEPARATOR()로 제공합니다.",
    },
    {
      question: "EIP-712 서명이 온체인에서 검증되지 않는 이유는 무엇인가요?",
      answer:
        "대개 도메인이 컨트랙트의 도메인과 다르기 때문입니다. chainId가 틀렸거나, 프록시 대신 구현 컨트랙트 주소를 썼거나, name 또는 version 문자열이 다르거나, 도메인 필드가 더 있거나 빠진 경우입니다. 도메인 구분자가 일치한다면 타입 문자열과 구조체 해시를 비교한 다음 nonce와 deadline을 확인하세요.",
    },
    {
      question: "0x1901 접두사는 무슨 뜻인가요?",
      answer:
        "0x19는 서명 데이터가 유효한 Ethereum 트랜잭션이 되지 않도록 막는 ERC-191 접두사이고, 0x01은 구조화된 데이터를 뜻하는 버전 바이트로 다음 32바이트가 도메인 구분자라는 의미입니다. 그 뒤에 메시지의 구조체 해시가 이어집니다.",
    },
    {
      question: "EIP712Domain의 어떤 필드가 필수인가요?",
      answer:
        "개별적으로 필수인 필드는 없습니다. 명세는 각 프로토콜이 name, version, chainId, verifyingContract, salt 중에서 자신에게 의미 있는 필드만 넣도록 허용합니다. 중요한 것은 서명자와 컨트랙트가 정확히 같은 필드 집합을 같은 순서로 사용하는 것입니다.",
    },
    {
      question: "EIP-712에서 중첩 구조체와 배열은 어떻게 해시되나요?",
      answer:
        "중첩 구조체 필드는 그 구조체의 hashStruct로 인코딩되며, 그 정의는 이름순으로 정렬되어 부모의 타입 문자열 뒤에 붙습니다. 배열은 요소 인코딩을 이어 붙인 값의 keccak256으로, string과 bytes 값은 내용의 keccak256으로 인코딩됩니다.",
    },
  ],
};
