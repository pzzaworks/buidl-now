import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "기본값, 첫 번째 주소(Hardhat 계정 #0)"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "두 번째 주소(계정 #1)"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "세 번째 주소(계정 #2)"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "두 번째 계정, 첫 번째 주소"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "4단계 레거시 구조"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "멀티체인 EVM 주소 파생기",
  features: [
    "12, 15, 18, 21, 24단어 니모닉이나 개인 키로 EVM 주소 유도",
    "유도 전에 BIP-39 영어 단어 목록과 체크섬으로 문구 검사",
    "문구의 대소문자와 여분의 공백, 줄바꿈은 무시",
    "사용자 지정 BIP-32 derivation path, 기본값 m/44'/60'/0'/0/0",
    "클릭 한 번으로 쓰는 일반적인 Ethereum 경로",
    "Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche, Base의 주소를 익스플로러 링크와 함께 표시",
    "가려지는 개인 키 필드",
    "네트워크 요청 없이 브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="시드 문구나 키로 EVM 주소 유도하기">
        <P>
          <strong>입력 유형</strong>에서 <strong>니모닉 문구</strong>(기본값) 또는{" "}
          <strong>개인 키</strong>를 고르세요. 문구라면 단어를 입력하고 필요하면{" "}
          <strong>유도 경로</strong>를 바꾸세요. 키라면 <C>0x</C>가 있든 없든 hex 문자
          64개를 가려지는 필드에 붙여 넣으세요. 그다음 <strong>주소 유도</strong>를 누르세요.
        </P>
        <P>
          <strong>체인별 주소</strong> 아래에 Ethereum(체인 ID 1), BSC(56), Polygon(137),
          Arbitrum(42161), Optimism(10), Avalanche C-Chain(43114), Base(8453)가 나열됩니다. 각
          카드에는 복사 버튼과 <strong>익스플로러에서 보기</strong> 링크가 있습니다. 그 아래의{" "}
          <strong>일반적인 유도 경로</strong>에는 <strong>사용</strong> 버튼이 달린 경로 네
          개가 있습니다. 이 버튼은 경로 필드만 채우므로, 새 주소를 보려면{" "}
          <strong>주소 유도</strong>를 다시 누르세요. <strong>초기화 및 데이터 삭제</strong>를
          누르면 입력과 결과가 지워집니다.
        </P>
        <P>
          일곱 개의 카드는 항상 같은 주소를 보여 줍니다. 도구는 Ethereum 방식의 주소 하나를
          유도하고 그 주소를 쓰는 체인을 나열할 뿐이며, Bitcoin, Solana, Cosmos 등 EVM이 아닌
          주소는 만들지 않습니다. 계정은 모든 체인에서 같지만 잔액, nonce, 컨트랙트 상태는 체인마다
          따로입니다.
        </P>
      </Section>

      <Section title="공개 테스트 문구로 보는 예시">
        <P>
          아래 문구는 Hardhat과 Anvil의 기본값입니다. 어디에나 공개되어 있어서 공개 네트워크에서
          이 주소로 보낸 것은 몇 초 안에 가져가 버리므로, 학습과 테스트에만 쓰세요.
        </P>
        <Pre label="공개 테스트 니모닉">{testPhrase}</Pre>
        <Table head={["경로", "주소", "비고"]} rows={pathRows} />
        <P>
          이 문구는 단어 목록과 체크섬 검사를 통과합니다. <strong>개인 키</strong>로 바꾸고
          Hardhat과 Anvil이 시작할 때 처음 출력하는 키인 계정 #0의 개인 키를 붙여 넣으면 기본
          경로와 같은 <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>이 나옵니다. 그 키가 바로
          그 경로로 문구에서 유도된 것이기 때문입니다.
        </P>
      </Section>

      <Section title="문구가 주소가 되는 과정">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>
            는 PBKDF2-HMAC-SHA512를 2048회 반복하고 <C>mnemonic</C>에 선택적 패스프레이즈를 더한
            값을 솔트로 써서 문구를 64바이트 시드로 늘립니다.
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>
            는 시드를 마스터 키로 바꾸고 경로를 한 단계씩 따라갑니다. 아포스트로피는 강화(hardened)
            단계를 나타냅니다.
          </Item>
          <Item>
            경로 끝의 키에서 주소가 나옵니다. secp256k1 공개 키를 Keccak-256으로 해시하고 마지막
            20바이트를 취합니다.
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>
          는 각 단계의 의미를{" "}
          <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>로
          정합니다. purpose는 44이고, coin type 60은{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>{" "}
          레지스트리에서 Ether를 뜻합니다. BSC나 Polygon 같은 EVM 네트워크도 coin type 60을 그대로
          쓰기 때문에 문구 하나가 모든 네트워크에서 같은 주소를 만듭니다.
        </P>
        <SubSection title="내 지갑은 어떤 경로를 쓸까?">
          <P>
            MetaMask와 Hardhat, Anvil 테스트 계정을 비롯한 대부분의 지갑은 마지막 단계에서 주소를
            셉니다. <C>m/44&apos;/60&apos;/0&apos;/0/i</C>입니다. Ledger Live는 대신 세 번째
            단계에서 계정을 셉니다. <C>m/44&apos;/60&apos;/i&apos;/0/0</C>입니다. 예전의 Ledger와
            MyEtherWallet 설정은 4단계인 <C>m/44&apos;/60&apos;/0&apos;/i</C>를 썼습니다. 복원한
            지갑에 빈 계정이 보이면 문구가 틀렸다고 단정하기 전에 이 구조들을 시도해 보세요.
          </P>
          <P>
            이 필드는 다른 coin type을 포함해 어떤 BIP-32 경로든 받습니다.{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C>(Bitcoin의 coin type)을 넣어도 도구는 Bitcoin
            주소가 아니라 Ethereum 주소를 출력하며, 테스트 문구의 경우{" "}
            <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C>입니다.
          </P>
        </SubSection>
      </Section>

      <Section title="입력 규칙과 오류 메시지">
        <List>
          <Item>
            <strong>12, 15, 18, 21, 24단어.</strong> 그 밖의 단어 수를 입력하면 예를 들어{" "}
            <C>니모닉은 12, 15, 18, 21, 24단어 중 하나여야 합니다 (입력: 3단어)</C>가
            표시됩니다.
          </Item>
          <Item>
            <strong>대소문자와 공백은 상관없습니다.</strong> 문구는 Unicode NFKD로 정규화되고
            소문자로 바뀌며, 연속된 공백, 탭, 줄바꿈은 구분자 하나로 취급됩니다. T가 대문자인{" "}
            <C>Test test test ... junk</C>, 전부 대문자인 문구, 한 줄에 한 단어씩 쓴 문구, 끝에
            공백이 붙은 문구 모두 계정 #0인{" "}
            <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>을 유도합니다. 첫 단어를 대문자로
            바꾸는 휴대폰 키보드도 문제가 되지 않습니다.
          </Item>
          <Item>
            <strong>모든 단어가 BIP-39 영어 단어 목록에 있어야 합니다.</strong> 알 수 없는 단어는
            오류에 나열되므로, <C>junk</C> 대신 <C>junky</C>를 쓰면{" "}
            <C>BIP-39 영어 단어 목록에 없는 단어: junky</C>가 표시됩니다.
          </Item>
          <Item>
            <strong>체크섬이 맞아야 합니다.</strong> 마지막 단어에는 나머지 단어에 대한 SHA-256
            체크섬 몇 비트가 담겨 있어, 순서가 바뀌거나 틀린 단어 대부분을 잡아냅니다.{" "}
            <C>test</C>를 열두 번 쓰면 유효한 단어만 썼지만 체크섬에서 실패합니다.{" "}
            <C>잘못된 BIP-39 체크섬: 모든 단어가 단어 목록에 있지만 문구가 맞지 않습니다. 잘못 입력했거나 순서가 바뀌었거나 빠진 단어가 있는지 확인하세요.</C>{" "}
            체크섬을 통과하는 오타(12단어 기준 약 16분의 1)는 다른 지갑을 유도하므로, 결과를
            예상한 주소와 비교하세요.
          </Item>
          <Item>
            <strong>패스프레이즈 미지원.</strong> BIP-39 패스프레이즈(&quot;25번째 단어&quot;)로
            보호된 지갑은 다른 주소를 유도하며, 이 도구로는 재현할 수 없습니다.
          </Item>
          <Item>
            <strong>경로 오류.</strong> <C>m</C>으로 시작하지 않는 경로는{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>을 표시합니다. 개인 키
            모드에서는 경로가 무시됩니다.
          </Item>
          <Item>
            <strong>개인 키 오류.</strong> 필드가 비어 있으면 <C>개인 키가 필요합니다</C>,
            길이가 틀리면{" "}
            <C>잘못된 개인 키 길이입니다 (64개의 hex 문자여야 함)</C>가 표시되고, hex가 아닌
            문자가 있으면 라이브러리의{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>이 표시됩니다.
          </Item>
        </List>
      </Section>

      <Section title="안전과 개인정보">
        <P>
          도구는 viem의 <C>mnemonicToAccount</C>와 <C>privateKeyToAccount</C>로 모든 것을
          브라우저에서 유도합니다. 네트워크 요청을 하지 않고 아무것도 저장하지 않습니다.{" "}
          <strong>익스플로러에서 보기</strong> 링크는 클릭할 때만 새 탭에서 익스플로러를 열며,
          익스플로러에는 주소만 전달되고 문구나 키는 절대 전달되지 않습니다.
        </P>
        <P>
          시드 문구는 모든 경로와 모든 체인의 모든 주소를 통제합니다. 실제 자금이 있는 문구는 이
          사이트를 포함해 직접 감사하지 않은 어떤 웹사이트에도 절대 입력하지 마세요. 확장 프로그램과
          악성코드가 페이지를 읽을 수 있습니다. 여기서는 테스트 문구를 쓰고, 실제 주소는 하드웨어
          지갑에서 유도하거나 라이브러리로 오프라인에서 유도하세요. 웹 페이지에 붙여 넣은 적이 있는
          문구는 노출된 것으로 간주해야 합니다.
        </P>
        <P>
          관련 도구: 키 하나만 다룬다면{" "}
          <ToolLink id="private-key-to-address" locale="ko">
            개인 키를 주소로 변환
          </ToolLink>
          을, 복사한 주소를 확인하려면{" "}
          <ToolLink id="address-checksum" locale="ko">
            주소 체크섬
          </ToolLink>{" "}
          변환기를 사용하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "내 주소는 모든 EVM 체인에서 같나요?",
      answer:
        "네. Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche C-Chain, Base는 같은 키에서 같은 방식으로 주소를 유도하므로, 키나 문구 하나가 모든 체인에서 같은 주소를 만듭니다. 다만 잔액, nonce, 컨트랙트 상태는 여전히 체인마다 따로입니다.",
    },
    {
      question: "MetaMask는 어떤 derivation path를 쓰나요?",
      answer:
        "MetaMask는 m/44'/60'/0'/0/i를 쓰며, i는 첫 번째 주소가 0, 두 번째가 1인 식입니다. 이 도구의 기본 경로이기도 합니다. Ledger Live는 대신 m/44'/60'/i'/0/0을 씁니다.",
    },
    {
      question: "내 시드 문구로 지갑과 다른 주소가 나오는 이유는 무엇인가요?",
      answer:
        "보통 지갑이 다른 derivation path를 쓰거나 BIP-39 패스프레이즈가 설정되어 있기 때문입니다. 도구는 알 수 없는 단어와 BIP-39 체크섬에 실패하는 문구를 거부하지만, 우연히 체크섬을 통과하는 오타는 그럴듯해 보이는 다른 지갑을 유도합니다. 대소문자와 공백은 영향을 주지 않습니다.",
    },
    {
      question: "이 도구로 Bitcoin이나 Solana 주소를 유도할 수 있나요?",
      answer:
        "아니요. EVM 주소 하나를 유도해 EVM 체인 7개에 대해 나열합니다. 경로의 coin type을 바꿔도 Ethereum 방식의 주소가 나옵니다.",
    },
    {
      question: "여기에 니모닉을 입력해도 안전한가요?",
      answer:
        "도구는 브라우저에서 실행되며 네트워크 요청을 하지 않지만, 실제 자금이 있는 문구는 어떤 웹사이트에도 입력해서는 안 됩니다. 여기서는 테스트 문구를 쓰고, 실제 주소는 하드웨어 지갑이나 오프라인에서 유도하세요.",
    },
  ],
};
