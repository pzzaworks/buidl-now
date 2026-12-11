import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "ERC-20 permit (EIP-2612) 타입 데이터 생성기",
  features: [
    "eth_signTypedData_v4 JSON 형식의 EIP-2612 Permit 타입 데이터 생성",
    "도메인 구분자, Permit 구조체 해시, EIP-712 다이제스트 계산",
    "필드별 주소(EIP-55 체크섬 포함), uint256 값, 체인 ID 검증",
    "클릭 한 번으로 불러오는 Ethereum의 USDC 예시",
    "마감 시각을 지금부터 24시간 후로 설정",
    "지갑에서 서명하고 permit()을 호출하는 viem 스니펫",
    "개인 키를 절대 요구하지 않음",
  ],
  body: (
    <>
      <Section title="서명할 permit 만들기">
        <P>
          토큰의 도메인(<strong>토큰 이름</strong>, <strong>버전</strong>, <strong>체인 ID</strong>,{" "}
          <strong>토큰 컨트랙트 주소 (verifyingContract)</strong>)과 승인 내용(
          <strong>소유자 주소</strong>, <strong>Spender 주소</strong>,{" "}
          <strong>수량 (원시 단위)</strong>, <strong>Nonce</strong>,{" "}
          <strong>마감 시각 (Unix 초)</strong>)을 채운 뒤{" "}
          <strong>타입 데이터와 다이제스트 생성</strong>을 누르세요.{" "}
          <strong>USDC 예시 불러오기</strong>는 Uniswap Permit2에 대한 승인이 담긴 Ethereum의 USDC
          값을 채우고 바로 생성합니다.
        </P>
        <P>도구가 반환하는 항목은 다음과 같습니다.</P>
        <List>
          <Item>
            <strong>EIP-712 다이제스트 (소유자가 서명하는 값)</strong>: 지갑이 서명하는 32바이트 값
          </Item>
          <Item>
            <strong>도메인 구분자</strong>: 토큰의 <C>DOMAIN_SEPARATOR()</C>와 비교하기 위한 값
          </Item>
          <Item>
            <strong>Permit 구조체 해시</strong>: 승인 자체의 해시
          </Item>
          <Item>
            <strong>타입 데이터 (eth_signTypedData_v4 JSON)</strong>: 지갑 요청에 바로 쓸 수 있는
            데이터
          </Item>
          <Item>연결된 지갑에 서명을 요청한 뒤 <C>permit()</C>을 호출하는 viem 스니펫</Item>
        </List>
        <P>
          도구는 아무것도 서명하지 않으며 개인 키 입력란도 없습니다. 소유자가 자신의 지갑에서 타입
          데이터에 서명하고, 스니펫이 컨트랙트 호출을 위해 서명을 <C>v</C>, <C>r</C>, <C>s</C>로
          나눕니다.
        </P>
      </Section>

      <Section title="EIP-2612 permit의 동작 방식">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext>는 ERC-20에{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C>를 추가합니다. 소유자는{" "}
          <C>approve</C> 트랜잭션을 보내는 대신{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext> 메시지에 서명하고, 그
          메시지는 누구나 제출할 수 있습니다. 토큰은 다이제스트를 다시 만들어 서명자를 복원하고, 그
          서명자가 소유자인지와 마감 시각을 확인한 뒤, nonce를 소모하고 allowance를 설정합니다.
          다이제스트는 다음과 같습니다.
        </P>
        <Pre label="EIP-2612 다이제스트">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          <strong>USDC 예시 불러오기</strong>(이름 <C>USD Coin</C>, 버전 <C>2</C>, 체인 1, 소유자{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, spender{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>, 수량 <C>1000000000</C>(1,000 USDC), nonce
          0, 마감 시각 <C>1893456000</C>)의 경우 도구는 다음을 출력합니다.
        </P>
        <Table
          caption="USDC 예시의 해시"
          head={["출력", "값"]}
          rows={[
            ["Permit 타입 해시", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["도메인 구분자", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Permit 구조체 해시", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["EIP-712 다이제스트", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          이 도메인 구분자는 Ethereum 메인넷에서 USDC 자체의 <C>DOMAIN_SEPARATOR()</C>가 반환하는
          값입니다. 임의의 구조체에 대한 EIP-712의 각 단계를 보려면{" "}
          <ToolLink id="eip712-hasher" locale="ko">EIP-712 메시지 해셔</ToolLink>를 사용하세요.
        </P>
      </Section>

      <Section title="도메인을 정확하게 맞추기">
        <P>
          이름과 버전은 바이트 단위로 그대로 해시되며, 도구는 앞뒤 공백을 잘라 내지 않습니다. 글자
          하나만 틀려도 도메인 구분자가 달라지고, 서명이 다른 주소로 복원되어 <C>permit()</C>이
          revert됩니다. USDC 예시로 보면 다음과 같습니다.
        </P>
        <Table
          caption="잘못된 USDC 도메인 값에 따른 도메인 구분자"
          head={["변경 내용", "도메인 구분자"]}
          rows={[
            ["올바른 값 (USD Coin, 2, 체인 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["버전 2 대신 1", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["이름 USD Coin 대신 USDC", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["체인 ID 1 대신 8453", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          값은 토큰 목록이 아니라 컨트랙트에서 읽으세요. <C>name()</C>, 토큰에 있다면{" "}
          <C>version()</C>, 또는 최근 OpenZeppelin 토큰이 구현하는{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext>의{" "}
          <C>eip712Domain()</C>입니다. 대부분의 OpenZeppelin <C>ERC20Permit</C> 토큰은 버전{" "}
          <C>1</C>을, USDC는 <C>2</C>를 사용합니다. 도구의 도메인 구분자가 토큰의{" "}
          <C>DOMAIN_SEPARATOR()</C>와 일치하면 도메인이 올바른 것입니다.
        </P>
      </Section>

      <Section title="필드 규칙과 오류 메시지">
        <List>
          <Item>
            <strong>수량</strong>은 토큰의 최소 단위입니다. 1 USDC(소수점 6자리)는 <C>1000000</C>
            입니다. 사람이 읽는 금액은{" "}
            <ToolLink id="token-decimals-converter" locale="ko">토큰 소수점 변환기</ToolLink>로
            변환하세요. 최댓값인{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>
            (2^256 - 1)는 무제한 승인입니다.
          </Item>
          <Item>
            <strong>Nonce</strong>는 지금 이 순간 토큰의 <C>nonces(owner)</C>와 같아야 합니다.
            permit이 성공할 때마다 값이 증가하므로, 이전 nonce로 만든 서명은 더 이상 동작하지
            않습니다.
          </Item>
          <Item>
            <strong>마감 시각</strong>은 초 단위 Unix 시간이며,{" "}
            <strong>지금부터 24시간 후로 설정</strong>을 누르면 값이 채워집니다. 밀리초 값도
            받아들이지만 아주 먼 미래의 날짜를 뜻하게 됩니다.{" "}
            <ToolLink id="epoch-converter" locale="ko">Epoch 타임스탬프 변환기</ToolLink>로
            확인하세요.
          </Item>
          <Item>
            <strong>주소</strong>는 도구가 체크섬을 적용해 주는 소문자이거나, 유효한 EIP-55 체크섬을
            가진 대소문자 혼합일 수 있습니다. 체크섬이 틀리면 거부됩니다.
          </Item>
        </List>
        <P>각 오류는 필드 이름을 알려 줍니다. 예를 들면 다음과 같습니다.</P>
        <Pre label="오류 메시지">{`
Spender 주소: 유효한 주소를 입력하세요(0x 뒤에 16진수 40자리, 대소문자가 섞여 있으면 체크섬도 올바라야 함).
수량 (원시 단위): 0부터 2^256 - 1까지의 정수를 입력하세요.
체인 ID: 양의 정수를 입력하세요(예: Ethereum은 1).
`}</Pre>
      </Section>

      <Section title="EIP-2612를 따르지 않는 토큰">
        <P>
          모든 ERC-20에 <C>permit</C>이 있는 것은 아니며, 일부는 다른 메시지를 사용합니다. Ethereum
          메인넷의 DAI는 <C>Permit(holder, spender, nonce, expiry, allowed)</C>에 서명하고, UNI의
          도메인에는 version 필드가 없습니다. 이 도구는 둘 다 만들지 않습니다. permit이 없는 토큰의
          경우 Uniswap의 Permit2는 Permit2 컨트랙트에 대한 일반 approve를 한 번 요구한 뒤 자체 서명
          메시지를 사용합니다. permit에 의존하기 전에 토큰의 소스 코드를 확인하세요.
        </P>
      </Section>

      <Section title="개인정보 보호와 안전">
        <P>
          모든 계산은 브라우저에서 이루어지며, 도구는 네트워크 요청을 보내지 않고 체인에서 아무것도
          읽지 않습니다. 그 말은 도구가 nonce나 도메인을 대신 확인해 줄 수도 없다는 뜻이므로, 직접
          컨트랙트와 비교하세요.
        </P>
        <P>
          permit 서명은 approve 트랜잭션만큼 강력하면서도 소유자가 서명하는 데 비용이 들지 않기 때문에
          흔한 피싱 표적입니다. 서명하기 전에 지갑 프롬프트에서 spender, 수량, 마감 시각을 확인하세요.
          나중에 서명을 살펴보려면{" "}
          <ToolLink id="ecdsa-signature" locale="ko">서명을 r, s, v로 분리</ToolLink>하거나{" "}
          <ToolLink id="signature-verifier" locale="ko">누가 서명했는지 검증</ToolLink>하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "EIP-2612 permit 서명에는 무엇이 담기나요?",
      answer:
        "소유자는 토큰의 도메인(이름, 버전, 체인 ID, 주소) 안에서 Permit(owner, spender, value, nonce, deadline)의 EIP-712 다이제스트에 서명합니다. 토큰의 permit 함수는 이 다이제스트를 다시 만들어 서명자를 복원하고, 서명자가 소유자이고 nonce가 일치하며 마감 시각이 지나지 않았다면 allowance를 설정합니다.",
    },
    {
      question: "permit()이 잘못된 서명으로 revert되는 이유는 무엇인가요?",
      answer:
        "대개 도메인이나 nonce가 틀렸기 때문입니다. 도구의 도메인 구분자를 토큰의 DOMAIN_SEPARATOR()와 비교하세요. 서로 다르다면 이름, 버전, 체인 ID 또는 토큰 주소가 잘못된 것입니다. 그다음 nonce가 nonces(owner)와 같은지, 마감 시각이 아직 미래인지 확인하세요.",
    },
    {
      question: "USDC는 permit에 어떤 버전을 사용하나요?",
      answer:
        "Ethereum의 USDC는 이름 USD Coin과 버전 2를 사용합니다. 체인 ID 1과 USDC 주소를 함께 쓰면 도메인 구분자는 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335가 되며, 이는 USDC의 DOMAIN_SEPARATOR()가 반환하는 값과 같습니다.",
    },
    {
      question: "이 도구에 개인 키가 필요한가요?",
      answer:
        "아니요. 도구는 타입 데이터와 다이제스트만 만듭니다. 소유자는 eth_signTypedData_v4로 자신의 지갑에서 서명하며, 함께 제공되는 viem 스니펫이 그 서명을 요청하고 permit()을 제출하는 방법을 보여 줍니다.",
    },
    {
      question: "DAI permit에도 사용할 수 있나요?",
      answer:
        "Ethereum 메인넷의 DAI에는 사용할 수 없습니다. DAI는 holder, spender, nonce, expiry와 불리언 allowed를 쓰는 이전 방식의 permit을 사용하므로, 타입 데이터와 다이제스트가 EIP-2612와 다릅니다.",
    },
  ],
};
