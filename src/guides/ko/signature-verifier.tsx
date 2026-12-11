import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Ethereum 서명 검증기 (personal_sign)",
  features: [
    "EIP-191 personal_sign 메시지 서명의 서명자 주소 복원",
    "예상 서명자 주소와의 선택적 비교",
    "v가 27/28 또는 0/1인 65바이트 서명과 64바이트 EIP-2098 압축 서명 지원",
    "형식이 잘못된 서명과 유효하지 않은 예상 주소에 대한 명확한 오류 메시지",
    "Sign-In with Ethereum 텍스트 같은 여러 줄 메시지 지원",
    "viem의 recoverMessageAddress로 네트워크 요청 없이 브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="서명된 메시지 검증하기">
        <P>
          서명된 텍스트를 정확히 그대로 <strong>원본 메시지</strong>에, 서명을{" "}
          <strong>서명 (65 또는 64바이트 hex)</strong>에 붙여 넣은 뒤{" "}
          <strong>서명 검증</strong>을 누르세요. 도구가 서명을 만든 주소를 복원해{" "}
          <strong>복원된 서명자 주소</strong>에 보여 줍니다.
        </P>
        <P>
          <strong>예상 서명자 주소 (선택 사항)</strong>도 채우면 도구는 그것이 유효한 주소인지
          확인하고, 대소문자를 무시하고 두 주소를 비교해{" "}
          <strong>서명이 예상 주소와 일치합니다</strong> 또는{" "}
          <strong>서명이 예상 주소와 일치하지 않습니다</strong>를 표시합니다. 결과는 버튼을 다시
          눌러야만 바뀌며, <strong>초기화</strong>는 모든 필드를 지웁니다.
        </P>
        <P>
          데모 개인 키{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>로 만든 서명으로
          시험해 보세요. 누구나 이 키로 서명할 수 있는, 아주 쉽게 추측되는 데모 키이므로 이 키의
          주소에는 절대 자금을 두면 안 됩니다.
        </P>
        <Pre label="예시">{`
메시지      Hello, Ethereum!
서명        ${signature}
복원된 주소  ${signer}
`}</Pre>
      </Section>

      <Section title="서명되는 내용: EIP-191 personal_sign">
        <P>
          이 도구는 <C>personal_sign</C>(viem에서는 <C>signMessage</C>, ethers에서는{" "}
          <C>signer.signMessage</C>)으로 만든 서명을 검사합니다. 이 서명은{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext>의 버전 <C>0x45</C>를
          따릅니다. 지갑은 텍스트를 직접 서명하지 않고, 접두사를 붙인 텍스트의 Keccak-256
          해시에 서명합니다.
        </P>
        <Pre label="EIP-191 버전 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!"은 16바이트이므로 지갑은 다음을 해싱합니다
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          길이는 UTF-8 바이트 수를 10진수로 쓴 것입니다. 접두사 덕분에 서명된 메시지는 절대
          유효한 트랜잭션이 될 수 없습니다. 해시와 서명으로부터{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> 위에서 ECDSA 복원을 하면
          공개 키를, 그리고 그로부터 주소를 얻습니다.
        </P>
        <SubSection title="복원은 항상 주소를 반환합니다">
          <P>
            ECDSA 복원은 메시지가 틀려도 실패하지 않고 다른 주소를 반환합니다. 끝의 공백 하나나
            소문자 하나로도 충분합니다.
          </P>
          <Table
            head={["메시지", "복원된 주소"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (끝에 공백)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            따라서 복원된 주소만으로는 아무것도 증명되지 않습니다. 항상 예상 주소를 채우거나,
            결과를 예상하는 계정과 직접 비교하세요.
          </P>
        </SubSection>
      </Section>

      <Section title="지원하는 형식과 오류 메시지">
        <List>
          <Item>
            <strong>서명:</strong> 65바이트, 즉 hex 130자이며 r, s, v 순서입니다. v는 27/28(
            <C>1b</C>/<C>1c</C>) 또는 0/1일 수 있습니다. high-s 서명도 받아들이며 같은 서명자를
            복원하지만, 많은 컨트랙트는 이를 거부합니다. <C>0x</C> 접두사는 선택 사항이며 서명
            앞뒤의 공백이나 줄바꿈은 무시됩니다.
          </Item>
          <Item>
            <strong>압축 서명:</strong> 64바이트(hex 128자)는{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> 압축 서명으로
            읽습니다. r 뒤에 <C>yParityAndS</C>가 오며, 두 번째 워드의 최상위 비트가 y
            패리티입니다. 도구는 복원된 주소 아래에{" "}
            <C>64바이트 EIP-2098 압축 서명으로 읽었습니다. Y 패리티는 뒤쪽 32바이트의 최상위
            비트에서 가져옵니다.</C>라고 표시합니다. 데모 키로 서명한 <C>Hello World!</C>의
            압축 형식은{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>
            이며 <C>{signer}</C>를 복원합니다.
          </Item>
          <Item>
            <strong>예상 주소:</strong> 유효한 주소여야 합니다. 소문자는 되지만, EIP-55
            체크섬이 깨진 대소문자 혼합 주소나 그 밖의 잘못된 텍스트는{" "}
            <C>예상 서명자 주소가 올바른 주소가 아닙니다. 0x와 hex 40자를 사용하세요. 대소문자가
            섞여 있으면 EIP-55 체크섬이 올바라야 합니다.</C>와 함께 거부됩니다.
          </Item>
        </List>
        <P>그 밖의 경우에는 결과 대신 오류가 표시됩니다.</P>
        <Table
          head={["입력", "오류"]}
          rows={[
            ["빈 메시지", <C key="e">서명된 메시지를 입력하세요.</C>],
            ["빈 서명", <C key="e">서명을 입력하세요.</C>],
            [<C key="i">0x1234zz</C>, <C key="e">서명이 hex 문자열이 아닙니다.</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                서명은 65바이트(hex 130자)이거나 64바이트 EIP-2098 압축 서명(hex 128자)이어야
                하지만, hex 4자입니다.
              </C>,
            ],
            [
              "v = 37 (EIP-155 트랜잭션 값)",
              <C key="e">지원되지 않는 v 값 37: 메시지 서명은 27 또는 28(또는 0 또는 1)을 사용합니다.</C>,
            ],
            [
              "곡선 차수를 벗어난 r 또는 s",
              <span key="e">
                <C>서명자를 복구할 수 없습니다:</C> 뒤에 이유가 이어짐
              </span>,
            ],
          ]}
        />
        <P>
          서명의 구성 요소를 보려면{" "}
          <ToolLink id="ecdsa-signature" locale="ko">ECDSA 서명 파서</ToolLink>가 서명을 r, s,
          v로 나눠 줍니다.
        </P>
        <SubSection title="메시지는 항상 텍스트입니다">
          <P>
            메시지 필드는 줄바꿈을 포함해 바이트 단위로 UTF-8 텍스트로 해싱됩니다. <C>0x1234</C>
            같은 메시지는 2바이트가 아니라 문자 여섯 개입니다. 앱이 원시 바이트(viem의{" "}
            <C>signMessage({"{ message: { raw } }"})</C>)에 서명했다면 도구는 다른 주소를
            복원합니다. 데모 키로 서명한 바이트 <C>0x1234</C>에 대해서는{" "}
            <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>를 표시합니다.
          </P>
        </SubSection>
      </Section>

      <Section title="이 도구가 검증하지 않는 것">
        <List>
          <Item>
            <strong>EIP-712 타입 데이터</strong>(<C>eth_signTypedData_v4</C>, permit, 주문).
            해시가 다르게 만들어지므로{" "}
            <ToolLink id="eip712-hasher" locale="ko">EIP-712 메시지 해셔</ToolLink>로 계산하세요.
          </Item>
          <Item>
            EIP-191 접두사 없이 <strong>원시 32바이트 해시에 한 서명</strong>.
          </Item>
          <Item>
            <strong>Safe 같은 스마트 컨트랙트 지갑.</strong> 이런 지갑은 온체인에서{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext>{" "}
            <C>isValidSignature</C>로 검사하며, 여기에는 RPC 호출이 필요합니다. 이 도구는
            오프라인으로 작동하므로 컨트랙트 지갑의 서명은 지갑 주소로 복원되지 않습니다.
          </Item>
          <Item>
            <strong>Sign-In with Ethereum 규칙.</strong> SIWE 메시지는 일반{" "}
            <C>personal_sign</C> 텍스트이므로 줄바꿈을 포함한 메시지 전체를 붙여 넣으면 도구가
            서명자를 복원할 수 있지만, 도메인, nonce, 만료 시간은 검사하지 않습니다.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="개인정보 보호">
        <P>
          복원은 viem의 <C>recoverMessageAddress</C>로 브라우저에서 실행됩니다. 도구는 네트워크
          요청을 하지 않으며 아무것도 저장하지 않습니다. 서명은 서명자의 공개 키를 드러내지만
          개인 키는 드러내지 않으므로, 여기서 서명을 확인해도 비밀 정보는 노출되지 않습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum 서명 메시지는 어떻게 검증하나요?",
      answer:
        "메시지를 정확히 그대로, 그리고 65바이트 서명(또는 64바이트 EIP-2098 압축 서명)을 붙여 넣고, 예상하는 주소를 추가한 뒤 서명 검증을 누르세요. 도구가 EIP-191 personal_sign 해시에서 서명자를 복원하고 예상 주소와 일치하는지 알려 줍니다.",
    },
    {
      question: "복원된 주소가 일치하지 않는 이유는 무엇인가요?",
      answer:
        "대개 메시지가 문자 하나, 공백 하나, 줄바꿈 하나만큼 달라서 복원이 다른 주소를 반환하기 때문입니다. 그 밖의 원인으로는 EIP-712 타입 데이터나 원시 바이트에 대한 서명, 또는 스마트 컨트랙트 지갑이 있으며, 이 도구는 이들 중 어느 것도 검증하지 않습니다.",
    },
    {
      question: "검증기는 어떤 서명 형식을 받나요?",
      answer:
        "v가 27, 28, 0, 1 중 하나인 65바이트 r, s, v 서명, 또는 64바이트 EIP-2098 압축 서명입니다. 0x 접두사는 선택 사항이며 앞뒤 공백은 무시됩니다. 그 밖의 길이, 16진수가 아닌 문자, 다른 v 값은 무엇이 잘못되었는지 알려 주는 오류를 표시합니다.",
    },
    {
      question: "이 도구로 EIP-712나 스마트 컨트랙트 지갑 서명을 검증할 수 있나요?",
      answer:
        "아니요. 일반 계정의 personal_sign(EIP-191) 서명만 처리합니다. 타입 데이터는 다른 해시를 사용하고, 컨트랙트 지갑은 EIP-1271을 통해 온체인에서 검증합니다.",
    },
  ],
};
