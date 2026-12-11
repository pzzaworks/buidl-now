import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0 (짝수) / 1 (홀수)", "personal_sign, EIP-712, 그리고 Solidity의 ecrecover가 기대하는 값"],
  ["00 / 01", "0 / 1", "0 (짝수) / 1 (홀수)", "타입 트랜잭션(EIP-2930, EIP-1559)에서처럼 원시 Y 패리티"],
  ["25 / 26", "37 / 38", "0 (체인 ID: 1) / 1 (체인 ID: 1)", "체인 1의 EIP-155 레거시 트랜잭션"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "ECDSA 서명 파서: r, s, v 분리",
  features: [
    "65바이트 Ethereum 서명을 r, s, v로 분리",
    "v가 27/28 또는 0/1이면 Y 패리티를, 35 이상의 EIP-155 v 값이면 체인 ID를 표시",
    "그 밖의 v 값은 체인 ID를 추측하지 않고 유효하지 않은 값으로 표시",
    "64바이트 EIP-2098 압축 서명을 r, s, v, Y 패리티로 디코딩",
    "high-s(EIP-2) 서명을 경고하고 동등한 low-s 서명을 표시",
    "0x 접두사는 선택 사항, 앞뒤 공백은 무시",
    "네트워크 요청 없이 입력하는 즉시 파싱",
  ],
  body: (
    <>
      <Section title="서명을 r, s, v로 분리하기">
        <P>
          서명을 <strong>서명 (hex 문자열)</strong>에 붙여 넣으세요. 도구는 입력하는 즉시 서명을
          파싱하고(<strong>파싱</strong> 버튼은 같은 단계를 다시 실행합니다) 네 개의 필드를
          보여 줍니다. hex로 표시되는 <strong>구성 요소: r</strong>,{" "}
          <strong>구성 요소: s</strong>, <strong>구성 요소: v</strong>와{" "}
          <strong>Y 패리티</strong>입니다. <strong>초기화</strong>를 누르면 모두 지워집니다.
        </P>
        <P>
          다음은 데모 개인 키 <C>{demoKey}</C>(주소 <C>{demoAddress}</C>)로 <C>Hello World!</C>
          를 <C>personal_sign</C>으로 서명한 예입니다. 이런 키는 누구나 쉽게 추측할 수 있는 데모
          키입니다. 누구든 이 키로 서명할 수 있으므로 해당 주소로 절대 자금을 보내지 마세요.
        </P>
        <Pre label="입력">{signature}</Pre>
        <Pre label="출력">{`
구성 요소: r  ${r}
구성 요소: s  ${s}
구성 요소: v  0x1c (28)
Y 패리티      1 (홀수)
`}</Pre>
        <P>
          <C>0x</C> 접두사는 선택 사항이며 앞뒤의 공백과 줄바꿈은 무시됩니다. 대문자{" "}
          <C>0X</C>나 hex가 아닌 문자가 있으면 <C>유효하지 않은 hex 문자열</C>이 표시되고, hex
          문자 수가 128이나 130이 아니면{" "}
          <C>서명은 64 또는 65바이트여야 합니다 (128 또는 130 hex 문자)</C>가 표시됩니다. 도구는
          r과 s가 1과 n - 1 사이인지 확인하고 높은 s를 표시하지만, 서명이 어떤 메시지에 속하는지는
          확인하지 않습니다.
        </P>
      </Section>

      <Section title="r, s, v란 무엇인가">
        <P>
          Ethereum은 <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> 곡선 위의
          ECDSA로 서명합니다. 서명자는 일회용 숫자 k를 골라 점 k·G를 계산하고, 그 x 좌표(mod
          n)를 <strong>r</strong>로 씁니다. <strong>s</strong>는 r을 메시지 해시 및 개인 키와
          묶어 줍니다. 각각 32바이트입니다. r과 s만으로는 서명을 만들 수 있었던 공개 키가 두
          개입니다. <strong>v</strong>는 k·G의 y 좌표가 짝수인지 홀수인지(Y 패리티)를 기록해 그중
          어느 것인지 알려 줍니다. 덕분에 <C>ecrecover</C>가 해시와 서명으로부터 주소를 돌려줄 수
          있습니다.
        </P>
        <P>65바이트 형식은 r, s, 그리고 v 1바이트 순입니다. v 바이트에는 세 가지 방식이 있습니다.</P>
        <Table head={["v 바이트", "10진수", "표시되는 Y 패리티", "사용되는 곳"]} rows={vRows} />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>는 레거시 트랜잭션에
          대해 <C>v = chainId × 2 + 35 + yParity</C>로 정하므로, 35 이상의 v만 체인 ID를
          담습니다. <C>chainId = (v - 35) &gt;&gt; 1</C>이고 Y 패리티는 <C>v - 35</C>의 최하위
          비트입니다. 1바이트로는 체인 ID를 110(v = 255)까지만 담을 수 있으므로, 대부분의
          네트워크의 EIP-155 값은 65바이트 서명에 나타나지 않습니다. 그 밖의 v(2~26, 29~34)는
          유효한 복구 값이 아닙니다. 도구는 Y 패리티를 <C>알 수 없음 (잘못된 v)</C>으로 표시하고,
          v = 29이면 다음과 같이 경고합니다.{" "}
          <C>
            v = 29은(는) 올바른 복구 값이 아닙니다. 27 또는 28, 0 또는 1, 혹은 35 이상의 EIP-155
            값(chainId × 2 + 35 + Y 패리티)이어야 합니다.
          </C>{" "}
          메시지 서명에 이런 v가 있다면 대개 서명이 손상되었거나 잘못 조립된 것입니다.
        </P>
      </Section>

      <Section title="64바이트 압축 서명(EIP-2098)">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>은 정규(low-s)
          서명에서 항상 0인 s의 최상위 비트에 Y 패리티를 저장해 v 바이트를 없앱니다. 이때 뒤쪽
          32바이트를 <C>yParityAndS</C>라고 부릅니다. 이를 v가 0이나 1인 경우와 혼동하지 마세요.
          그것은 원시 Y 패리티를 담은 65바이트 서명이지 압축 서명이 아닙니다. 예시 서명의 압축
          형식은 r 뒤에 다음 값이 이어집니다.
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          도구는 64바이트 입력을 EIP-2098로 디코딩합니다. 두 번째 워드의 최상위 비트가 Y
          패리티이고, 이 비트를 지우면 s가 됩니다. 여기서는 첫 hex 자리 <C>d</C>가 <C>5</C>가
          되므로 <strong>구성 요소: s</strong>에는 <C>{s}</C>, <strong>구성 요소: v</strong>에는{" "}
          <C>0x1c (28)</C>(압축 서명은 v를 저장하지 않으므로 27 + Y 패리티),{" "}
          <strong>Y 패리티</strong>에는 <C>1 (홀수)</C>가 표시됩니다. 65바이트 서명과 같은
          값입니다. 필드 위의 안내문에는 원래의 <C>yParityAndS</C> 워드가 한 번 더 표시됩니다.
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="낮은 s와 가단성(malleability)">
        <P>
          유효한 서명 (r, s)마다 패리티가 반대인 두 번째 서명 (r, n − s)가 있으며, 이 서명도 같은
          주소를 복구합니다. <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext> 이후로
          트랜잭션은 낮은 값, 즉 s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>을 써야 하며,
          OpenZeppelin의 <C>ECDSA</C> 같은 라이브러리는 높은 s를 거부합니다. 일반{" "}
          <C>ecrecover</C>는 거부하지 않습니다.
        </P>
        <P>
          도구는 높은 s를 표시합니다. 예시 서명을 뒤집은 쌍인 <C>{highS}</C>를 넣으면 s는{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v는{" "}
          <C>0x1b (27)</C>, Y 패리티는 <C>0 (짝수)</C>로 표시되며 다음 경고가 함께 나옵니다.{" "}
          <C>
            높은 s: s가 n/2보다 큽니다. EIP-2는 트랜잭션에서 이 형식을 거부하며, OpenZeppelin의
            ECDSA 같은 라이브러리도 거부합니다. low-s 쌍(n - s와 반대 Y 패리티)으로도 같은 서명자가
            복구됩니다.
          </C>{" "}
          필드 아래의 <strong>정규화된 low-s 서명</strong>에는 입력과 같은 형식으로 쌍 서명이
          표시되는데, 여기서는 원래 서명이 다시 나옵니다. v 바이트는 같은 방식 안에서 뒤집힙니다.
          27과 28이 서로 바뀌고, 0과 1이 서로 바뀌며, EIP-155 v는 1만큼 이동합니다. v가 유효하지
          않으면 패리티를 알 수 없으므로 경고만 표시됩니다.
        </P>
      </Section>

      <Section title="자주 하는 실수와 관련 도구">
        <List>
          <Item>
            <strong>ecrecover에 0/1 전달.</strong> Solidity의 <C>ecrecover</C>는 27 또는 28을
            기대합니다. 원시 Y 패리티에는 먼저 27을 더하세요.
          </Item>
          <Item>
            <strong>잘못된 바이트 순서.</strong> Ethereum의 65바이트 레이아웃은 r, s, v 순입니다.
            일부 API는 세 값을 별도의 필드로 반환하고, Bitcoin 방식의 메시지 서명은 복구 바이트를
            맨 앞에 둡니다. 붙여 넣기 전에 바이트를 r, s, v 순서로 다시 조립하세요.
          </Item>
          <Item>
            <strong>잘못된 위치에서 분리.</strong> <C>0x</C> 뒤의 hex 문자 기준으로 r은 1~64번째,
            s는 65~128번째, v는 129~130번째입니다. 어디든 바이트가 하나 더 있으면 모든 필드가
            밀리기 때문에 도구는 다른 길이를 거부합니다.
          </Item>
          <Item>
            <strong>파서가 검증해 줄 것이라는 기대.</strong> 파싱은 바이트를 나누기만 합니다.
            메시지에 누가 서명했는지 확인하려면{" "}
            <ToolLink id="signature-verifier" locale="ko">
              서명 검증기
            </ToolLink>
            를, EIP-712 다이제스트를 계산하려면{" "}
            <ToolLink id="eip712-hasher" locale="ko">
              EIP-712 메시지 해셔
            </ToolLink>
            를 사용하세요.
          </Item>
        </List>
        <P>
          이 도구는 브라우저에서 실행되며 네트워크 요청을 보내지 않습니다. 서명은 개인 키를
          드러내지 않는 공개 데이터이므로 여기서 파싱해도 안전합니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum 서명을 r, s, v로 나누려면 어떻게 하나요?",
      answer:
        "65바이트 hex 서명에서 처음 32바이트가 r, 다음 32바이트가 s, 마지막 1바이트가 v입니다. 도구에 붙여 넣으면 세 부분과 Y 패리티가 표시됩니다. viem에서는 parseSignature가 같은 일을 합니다.",
    },
    {
      question: "v = 27/28과 v = 0/1의 차이는 무엇인가요?",
      answer:
        "둘 다 같은 Y 패리티 비트를 나타냅니다. 27과 28은 personal_sign, EIP-712, Solidity의 ecrecover에서 쓰는 관례이고, 0과 1은 타입 트랜잭션에서 쓰는 원시 패리티입니다. 27을 더하거나 빼서 변환하면 됩니다.",
    },
    {
      question: "EIP-2098 압축 서명이란 무엇인가요?",
      answer:
        "별도의 v 바이트 대신 s의 최상위 비트에 Y 패리티를 저장하는 64바이트 서명입니다. 도구는 이를 디코딩합니다. 최상위 비트가 Y 패리티가 되고, 그 비트를 지우면 s가 되며, v는 27에 패리티를 더한 값으로 표시됩니다. 65바이트 서명의 v가 0이나 1이면 그것은 원시 Y 패리티이지 EIP-2098이 아닙니다.",
    },
    {
      question: "이 도구는 high-s나 유효하지 않은 서명을 확인하나요?",
      answer:
        "일부는 확인합니다. s가 n/2보다 크면(EIP-2에서 금지) 경고하고 동등한 low-s 서명을 보여 주며, r이나 s가 1~n - 1 범위를 벗어나거나 v가 0, 1, 27, 28, 35 이상이 아니면 표시합니다. 서명이 어떤 메시지와 일치하는지는 확인하지 않으므로, 그 용도로는 서명 검증기를 사용하세요.",
    },
  ],
};
