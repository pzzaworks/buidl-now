import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "BIP39 니모닉 생성기와 검증기",
  features: [
    "12, 15, 18, 21, 24개 단어 BIP39 니모닉 생성",
    "crypto.getRandomValues로 만든 엔트로피",
    "2048개 단어로 된 BIP39 영어 단어 목록 전체",
    "단어 수, 알 수 없는 단어, SHA-256 체크섬 검증",
  ],
  body: (
    <>
      <Section title="BIP39 니모닉 생성 또는 검증하기">
        <P>
          이 도구에는 두 가지 모드가 있습니다. <strong>생성</strong>은 브라우저의{" "}
          <C>crypto.getRandomValues</C>로 새로운 랜덤 엔트로피를 뽑아, 공식 2048개 영어 단어
          목록에서 고른 12, 15, 18, 21, 24개 단어 문구로 인코딩합니다. <strong>검증</strong>은
          붙여넣은 문구를 검사하고 무엇이 잘못되었는지 정확히 알려줍니다.
        </P>
        <List>
          <Item>
            <strong>단어 수</strong>: BIP39는 12, 15, 18, 21, 24개 단어만 정의하므로, 13개 단어
            문구는 다른 어떤 검사보다 먼저 거부됩니다.
          </Item>
          <Item>
            <strong>알 수 없는 단어</strong>: 모든 단어는 영어 목록에 있어야 합니다.{" "}
            <C>yelow</C> 같은 오타는 해당 단어를 지목해 알려줍니다.
          </Item>
          <Item>
            <strong>체크섬</strong>: 모든 단어가 존재하면 도구가 SHA-256 체크섬을 다시
            계산합니다.{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>의
            마지막 두 단어를 맞바꾸면 실제 단어만 남지만 이 검사에서는 실패합니다.
          </Item>
        </List>
        <P>
          대소문자와 여분의 공백이나 줄바꿈은 무시됩니다. 문구는 브라우저에서 처리되며, 도구는 이를
          전송하거나 저장하지 않습니다. 그렇더라도 웹 페이지에 입력한 것은 모두 노출된 것으로
          취급하세요. 이 페이지는 테스트 지갑, 개발용 픽스처, 학습에만 쓰고, 실제 자금이 들어 있는
          시드 문구에는 절대 쓰지 마세요.
        </P>
      </Section>

      <Section title="BIP39의 동작 방식">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>
          는 랜덤 바이트를 사람이 받아 적을 수 있는 단어로 바꿉니다.
        </P>
        <List ordered>
          <Item>128에서 256 사이의 32의 배수인 ENT비트 엔트로피를 생성합니다.</Item>
          <Item>
            엔트로피를 SHA-256으로 해시하고 처음 ENT / 32비트를 체크섬으로 씁니다(128비트
            엔트로피는 4비트, 256비트는 8비트).
          </Item>
          <Item>엔트로피 뒤에 체크섬을 붙이고, 그 결과를 11비트 그룹으로 자릅니다.</Item>
          <Item>
            각 그룹은 0에서 2047 사이의 숫자로, 단어 목록의 인덱스입니다. 0은 <C>abandon</C>,
            2047은 <C>zoo</C>입니다.
          </Item>
        </List>
        <Table
          head={["단어 수", "엔트로피 (ENT)", "체크섬 (CS)", "전체 비트"]}
          rows={[
            ["12", "128비트", "4비트", "132"],
            ["15", "160비트", "5비트", "165"],
            ["18", "192비트", "6비트", "198"],
            ["21", "224비트", "7비트", "231"],
            ["24", "256비트", "8비트", "264"],
          ]}
        />
        <P>
          체크섬은 마지막 단어에 들어 있습니다. 12개 단어 문구에서 그 단어는 엔트로피 7비트와
          체크섬 4비트를 담고 있으므로, 처음 11개 단어가 정해지면 2048개 단어 중 2<sup>7</sup> =
          128개만 유효한 문구를 만듭니다. 24개 단어 문구에서는 마지막 단어에 엔트로피 3비트와
          체크섬 8비트가 있어 유효한 선택지가 8개 남습니다. 그래서 손으로 고른 12개 단어로 만든
          문구는 거의 항상 유효하지 않으며, 모두 0인 테스트 벡터가 열두 번째 <C>abandon</C>이
          아니라 <C>about</C>으로 끝나는 것도 이 때문입니다.
        </P>
        <Pre label="BIP39 테스트 벡터">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          그다음 지갑은 PBKDF2-HMAC-SHA512로 문구를 시드로 늘립니다. 비밀번호는 니모닉이고, 솔트는
          문자열 <C>mnemonic</C> 뒤에 선택적인 패스프레이즈를 붙인 것이며, 함수는 2048번 반복해
          512비트(64바이트) 시드를 만듭니다. 이 페이지는 니모닉 단계에서 멈추며, 시드를 계산하거나
          패스프레이즈를 받지 않습니다. 생성기의 결과는 참조 구현의 영어 벡터 24개(
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          )와 일치하며, 도구의 테스트가 이를 하나씩 확인합니다.
        </P>
      </Section>

      <Section title="니모닉에서 주소까지">
        <P>
          니모닉은 시드와 파생 경로를 거쳐 주소가 됩니다. Ethereum의 일반적인 경로는{" "}
          <C>m/44&apos;/60&apos;/0&apos;/0/0</C>입니다. purpose 44(BIP44), 코인 타입 60(Ether),
          계정 0, 외부 체인 0, 주소 인덱스 0을 뜻합니다. 아포스트로피는 강화(hardened) 단계를
          나타냅니다. 같은 지갑의 다음 주소를 얻으려면 마지막 숫자를 늘리세요.
        </P>
        <Table
          head={["경로", "모두 0인 테스트 문구의 주소"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          <ToolLink id="multi-chain-address-deriver" locale="ko">니모닉에서 주소를 파생하려면</ToolLink>{" "}
          멀티체인 주소 파생기를 사용하세요. 12개 또는 24개 단어 문구와 경로를 받아 EVM 주소를
          보여주며, 이 주소는 Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche, Base에서
          같습니다. 파생기는 체크섬을 검증하지 않으므로 먼저 여기서 문구를 검증하세요. 잘못
          입력했지만 존재하는 단어여도 주소는 나오는데, 다른 지갑의 주소일 뿐입니다. 이미 원시 개인
          키가 있다면{" "}
          <ToolLink id="private-key-to-address" locale="ko">개인 키를 주소로 변환</ToolLink>하는
          도구가 니모닉 단계를 건너뜁니다.
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="시드 문구 안전 수칙">
        <List>
          <Item>
            시드 문구가 곧 지갑입니다. 이를 본 사람은 누구든 그 문구에서 파생되는 모든 주소의 모든
            자산을 모든 체인에서 옮길 수 있습니다.
          </Item>
          <Item>
            이 사이트를 포함해 웹사이트에는 테스트 문구만 입력하세요. 실제 지갑의 문구는 하드웨어
            지갑이나 오프라인 기기에서 생성하고, 메모 앱이나 클라우드 문서가 아니라 종이나 금속에
            적어 두세요.
          </Item>
          <Item>
            고객 지원 담당자, 에어드롭 사이트, 브라우저 팝업에 문구를 절대 공유하지 마세요. 정상적인
            서비스는 문구를 요구하지 않습니다.
          </Item>
          <Item>
            직접 단어를 골라 문구를 만들지 마세요. 사람이 고른 것은 엔트로피가 낮고, 마지막 단어가
            체크섬을 통과하는 일도 거의 없습니다.
          </Item>
          <Item>
            웹 페이지, 채팅, 스크린샷에 붙여넣은 적이 있는 문구는 이미 노출된 것으로 보고, 자금을 새
            지갑으로 옮기세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "시드 문구가 유효한지 어떻게 확인하나요?",
      answer:
        "도구를 검증 모드로 바꾸고 문구를 붙여넣은 뒤 니모닉 검증을 누르세요. 단어가 12, 15, 18, 21, 24개인지, 각 단어가 BIP39 영어 목록에 있는지, SHA-256 체크섬이 일치하는지 검사합니다. 테스트 문구로만 하고, 실제 자금이 들어 있는 문구로는 절대 하지 마세요.",
    },
    {
      question: "BIP39 체크섬이란 무엇인가요?",
      answer:
        "엔트로피의 SHA-256 해시 중 처음 ENT/32비트로, 비트를 단어로 나누기 전에 뒤에 붙습니다. 12개 단어 문구는 4비트, 24개 단어 문구는 8비트입니다. 지갑은 가져올 때 이를 다시 계산하므로, 잘못된 지갑을 복구하기 전에 대부분의 오타와 뒤바뀐 단어가 걸러집니다.",
    },
    {
      question: "12개 단어 문구에서 왜 일부 마지막 단어만 유효한가요?",
      answer:
        "마지막 단어에는 엔트로피 7비트와 체크섬 4비트가 들어 있고, 체크섬은 그 앞의 모든 엔트로피에 따라 달라집니다. 처음 11개 단어가 정해지면 2048개 단어 중 128개만 일치하는 체크섬을 만듭니다. 24개 단어 문구에서는 마지막 단어에 체크섬 8비트가 있어 8개 단어만 맞습니다.",
    },
    {
      question: "12개 단어와 24개 단어의 차이는 무엇인가요?",
      answer:
        "12개 단어 문구는 128비트 엔트로피와 4비트 체크섬을, 24개 단어 문구는 256비트와 8비트 체크섬을 인코딩합니다. 둘 다 오늘날의 무차별 대입 공격 능력을 훨씬 넘어섭니다. 24개 단어는 백업할 단어가 늘어나는 대신 더 큰 여유를 줍니다. BIP39는 15, 18, 21개 단어도 정의하며, 이 도구는 다섯 가지 크기를 모두 생성합니다.",
    },
    {
      question: "니모닉을 Ethereum 주소로 어떻게 변환하나요?",
      answer:
        "문구는 PBKDF2-HMAC-SHA512로 512비트 시드가 되고, 그다음 경로를 따라 BIP32 키가 파생됩니다. 첫 번째 Ethereum 주소의 경로는 보통 m/44'/60'/0'/0/0입니다. 이 페이지는 그 단계를 하지 않지만, 이 사이트의 멀티체인 주소 파생기가 viem의 mnemonicToAccount로 처리합니다.",
    },
    {
      question: "시드 문구를 온라인에 입력해도 안전한가요?",
      answer:
        "아니요. 이 도구는 문구를 브라우저에서 처리하고 전송하거나 저장하지 않지만, 어떤 웹 페이지, 브라우저 확장 프로그램, 기기의 악성 코드든 입력한 내용을 읽을 수 있습니다. 온라인 도구는 테스트 문구로만 사용하고, 실제 시드 문구는 하드웨어 지갑이나 오프라인에 보관하세요.",
    },
  ],
};
