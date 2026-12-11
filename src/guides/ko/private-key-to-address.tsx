import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "개인 키를 Ethereum 주소로 변환",
  features: [
    "secp256k1 개인 키에서 체크섬이 적용된 Ethereum 주소 유도",
    "0x 접두사 유무와 관계없이 hex 64자 입력",
    "마스킹된 키 입력란",
    "crypto.getRandomValues로 무작위 32바이트 키 생성",
    "잘못된 형식과 범위를 벗어난 키에 대한 설명",
    "네트워크 요청 없이 브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="개인 키의 주소 구하기">
        <P>
          <strong>개인 키 (hex)</strong>에 개인 키를 붙여 넣고 <strong>주소로 변환</strong>을
          누르세요. 주소가 EIP-55 체크섬 형식으로 복사 버튼과 함께 <strong>공개 주소</strong>에
          나타납니다. 키 입력란은 비밀번호 입력란이므로 화면에서 키가 가려집니다.
        </P>
        <P>
          <strong>무작위 생성</strong>은 브라우저의 <C>crypto.getRandomValues</C>로 만든 무작위
          32바이트로 입력란을 채웁니다. 변환까지 하지는 않으므로, 주소를 보려면{" "}
          <strong>주소로 변환</strong>을 누르세요. <strong>초기화</strong>는 키와 결과를 지웁니다.
        </P>
        <P>
          가장 작은 유효한 개인 키인 데모 키 1로 시험해 보세요. 이 키는 누구나 쉽게 추측할 수 있는
          데모 키입니다. 누구나 이 키로 서명할 수 있고, 이 주소로 보낸 자금은 봇이 몇 초 안에 모두
          빼 가므로 절대 자금을 보관해서는 안 됩니다. 학습과 테스트에만 사용하세요.
        </P>
        <Pre label="데모 키 1 (절대 자금을 보내지 마세요)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="주소가 유도되는 방식">
        <P>
          Ethereum 개인 키는 <C>1 ≤ k &lt; n</C>을 만족하는 256비트 수 <C>k</C>이며, 여기서{" "}
          <C>n</C>은 <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> 곡선(SEC 2)의
          위수입니다. 주소는 세 단계로 얻습니다.
        </P>
        <List ordered>
          <Item>
            <strong>공개 키.</strong> 곡선의 생성점에 <C>k</C>를 곱합니다. 결과는 점 (x, y)이며, 보통
            압축하지 않은 형태로 <C>0x04</C> 뒤에 32바이트 x와 32바이트 y를 붙여 씁니다.
          </Item>
          <Item>
            <strong>해시.</strong> <C>0x04</C> 접두사를 뺀 x와 y의 64바이트에 Keccak-256을
            적용합니다.
          </Item>
          <Item>
            <strong>주소.</strong> 해시의 마지막 20바이트를 남기고{" "}
            <ToolLink id="address-checksum" locale="ko">EIP-55 체크섬</ToolLink>으로 씁니다.
          </Item>
        </List>
        <Pre label="키 1의 단계별 계산">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          <C>k = 1</C>이면 공개 키는 생성점 자체이며, 그래서 그 x 좌표 <C>79be667e...</C>가
          secp256k1 명세에 나옵니다.
        </P>
        <P>
          각 단계는 일방향입니다. 키에서 주소로는 갈 수 있지만 되돌아갈 수는 없습니다. 주소는 공개
          키(계정이 무언가에 서명하기 전까지)도, 개인 키도 드러내지 않습니다. 도구는 세 단계를 모두
          viem의 <C>privateKeyToAddress</C>로 수행합니다.
        </P>
      </Section>

      <Section title="도구가 받는 입력과 표시하는 오류">
        <Table
          head={["입력", "결과"]}
          rows={[
            ["0x 유무와 관계없이, 소문자나 대문자 숫자로 된 hex 64자", "주소"],
            ["빈 입력란", <C key="e">오류: 개인 키를 입력하세요</C>],
            [
              "길이가 틀리거나, hex가 아닌 문자, 대문자 0X 접두사, 앞쪽 공백이 있는 경우",
              <C key="e">
                오류: 잘못된 개인 키 형식입니다. 64개의 hex 문자여야 합니다 (0x 접두사 유무 무관)
              </C>,
            ],
            ["0, 또는 곡선 위수 n 이상의 수", "아래의 라이브러리 범위 오류"],
          ]}
        />
        <P>
          64자 hex 문자열이 모두 키인 것은 아닙니다. 모두 0인 값이나 <C>n</C>부터{" "}
          <C>0xff...ff</C>까지의 값은 내부 secp256k1 라이브러리의 오류와 함께 거부되며, 이 오류는 n을
          10진수로 출력합니다.
        </P>
        <Pre label="키 0x00...00">{`
오류: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          16진수로 n은{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>입니다. 무작위
          32바이트 값이 범위를 벗어날 확률은 약 2<sup>128</sup>분의 1이므로, 실제로는 손으로 만든 값만
          이 오류에 걸립니다.
        </P>
        <SubSection title="받지 않는 입력">
          <P>
            도구는 원시 키만 받습니다. 시드 문구는 먼저 BIP-32 파생을 거쳐야 하므로{" "}
            <ToolLink id="multi-chain-address-deriver" locale="ko">멀티체인 주소 파생기</ToolLink>를
            사용하세요. 암호화된 keystore JSON 파일, Bitcoin WIF 키, 확장 키(<C>xprv</C>)는 지원하지
            않으며, 도구는 공개 키가 아니라 주소만 보여 줍니다.
          </P>
        </SubSection>
      </Section>

      <Section title="개인 키 보안">
        <List>
          <Item>
            키를 가진 사람이 모든 EVM 체인에서 계정을 통제합니다. 재설정도 고객 지원도 없습니다.
          </Item>
          <Item>
            실제 자금이 있는 키는 직접 감사하지 않은 웹사이트에 절대 붙여 넣지 마세요. 이 사이트도
            마찬가지입니다. 도구는 브라우저에서 실행되고 아무것도 보내지 않지만, 브라우저 확장 프로그램,
            클립보드 관리자, 악성 코드는 붙여 넣은 내용을 읽을 수 있습니다.
          </Item>
          <Item>
            실제 키라면 오프라인에서 주소를 유도하세요. 신뢰할 수 있는 기기에서 viem 같은 라이브러리로
            코드를 작성하고, 키는 소스에 쓰지 말고 환경 변수에서 읽으세요.
          </Item>
          <Item>
            웹 페이지, 채팅, 스크린샷, git 커밋에 입력된 키는 유출된 것으로 간주하고, 자금을 새 계정으로
            옮기세요.
          </Item>
          <Item>
            <strong>무작위 생성</strong>으로 만든 키는 테스트 계정용으로는 괜찮지만, 이 페이지에만
            존재하며 아무 곳에도 저장되지 않습니다.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="개인정보 보호와 관련 도구">
        <P>
          유도 과정은 전적으로 브라우저에서 실행됩니다. 도구는 네트워크 요청을 보내지 않고, 키를
          저장하지 않으며, 어떤 체인에서도 주소를 조회하지 않습니다.
        </P>
        <P>
          테스트 계정으로 메시지에 서명하고 확인하려면{" "}
          <ToolLink id="signature-verifier" locale="ko">서명 검증기</ToolLink>를 참고하세요. 테스트용
          시드 문구를 만들려면{" "}
          <ToolLink id="mnemonic-generator" locale="ko">BIP39 니모닉 생성기</ToolLink>를 사용하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "개인 키에서 Ethereum 주소를 구하려면 어떻게 하나요?",
      answer:
        "개인 키의 secp256k1 공개 키를 계산하고, 그 64바이트를 Keccak-256으로 해시한 뒤 마지막 20바이트를 남깁니다. 64자 hex 키를 붙여 넣고 주소로 변환을 누르면 도구가 이 작업을 수행하고 결과를 EIP-55 체크섬 형식으로 씁니다.",
    },
    {
      question: "이 도구에 개인 키를 붙여 넣어도 안전한가요?",
      answer:
        "도구는 브라우저에서 실행되고 네트워크 요청을 보내지 않지만, 그래도 실제 자금이 있는 키는 직접 감사하지 않은 웹사이트에 절대 붙여 넣지 마세요. 여기서는 테스트 키를 사용하고, 실제 주소는 신뢰할 수 있는 기기에서 라이브러리로 오프라인에서 유도하세요.",
    },
    {
      question: "제 개인 키가 거부되는 이유는 무엇인가요?",
      answer:
        "도구는 정확히 64자의 hex 문자를 기대하며, 소문자 0x 접두사는 선택이고 공백은 허용하지 않습니다. 모두 0인 키나 secp256k1 곡선 위수 이상의 값도 유효한 개인 키가 아니므로 거부됩니다.",
    },
    {
      question: "주소에서 개인 키를 되찾을 수 있나요?",
      answer:
        "아니요. 주소는 타원 곡선 곱셈과 Keccak-256 해시라는 일방향 단계들의 끝에 있습니다. 둘 다 실제로는 되돌릴 수 없습니다.",
    },
  ],
};
