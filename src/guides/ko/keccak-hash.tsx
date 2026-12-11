import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Keccak-256 해시 계산기",
  features: [
    "Ethereum과 Solidity의 keccak256에서 쓰는 Keccak-256 해시",
    "텍스트 모드는 입력이 hex처럼 보여도 입력의 UTF-8 바이트를 해시",
    "Hex 모드는 0x 접두사 유무와 관계없이 원시 바이트를 해시하고 잘못된 hex는 거부",
    "입력하는 즉시 해시가 갱신되며, 모드를 바꾸면 같은 입력을 다시 해시",
    "클릭 한 번으로 32바이트 해시 복사",
  ],
  body: (
    <>
      <Section title="텍스트나 hex를 Keccak-256으로 해시하기">
        <P>
          위쪽에서 <strong>텍스트</strong> 또는 <strong>Hex</strong>를 고른 다음{" "}
          <strong>입력</strong> 상자에 입력하거나 붙여 넣으세요. 입력하는 즉시 32바이트 해시가{" "}
          <strong>Keccak-256 Hash</strong> 필드에 <C>0x</C> 접두사가 붙은 hex 문자열로 복사 버튼과 함께
          나타납니다. <strong>해시</strong>는 다시 계산하고, <strong>초기화</strong>는 입력과 출력을
          지우며, 텍스트와 Hex 사이를 전환하면 상자에 이미 있는 내용을 새 모드로 다시 해시합니다.
        </P>
        <P>
          해시는 Ethereum 라이브러리가 쓰는 것과 같은 함수인{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">viem의 keccak256</Ext>으로
          브라우저에서 계산됩니다. 네트워크로는 아무것도 전송되지 않으므로, 백엔드가 있는 웹사이트에는
          붙여 넣지 않을 데이터도 안전하게 해시할 수 있습니다.
        </P>
      </Section>

      <Section title="텍스트 모드와 Hex 모드">
        <P>
          해시는 바이트를 대상으로 계산되므로, 모드가 입력이 어떤 바이트를 나타내는지 정합니다. 텍스트
          모드는 문자의 UTF-8 인코딩을 사용하고, Hex 모드는 입력을 바이트당 두 자리의 hex 숫자로
          읽습니다. 같은 여덟 글자라도 두 가지 다른 해시가 나옵니다.
        </P>
        <Table
          caption="예시 입력과 그 Keccak-256 해시"
          head={["모드", "입력", "Keccak-256"]}
          rows={[
            ["텍스트", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["텍스트", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["텍스트", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          두 번째 행이 함수 셀렉터가 나오는 곳입니다. 첫 4바이트인 <C>0xa9059cbb</C>가{" "}
          <C>transfer(address,uint256)</C>의 셀렉터입니다.
        </P>
        <SubSection title="hex 파서의 세부 동작">
          <List>
            <Item>
              <C>0x</C> 접두사는 선택 사항입니다. <C>deadbeef</C>와 <C>0xdeadbeef</C>는 같은 해시를
              내며, 대문자 숫자도 받아들입니다.
            </Item>
            <Item>hex 앞뒤의 공백과 줄 바꿈은 무시되지만, 중간에 있는 것은 무시되지 않습니다.</Item>
            <Item>
              잘못된 hex는 해시 없이 오류와 함께 거부됩니다. <C>zz</C>나 <C>0xde ad</C>(공백 포함)
              같은 입력에는{" "}
              <em>
                잘못된 16진수입니다. 0-9와 a-f 숫자만 사용하고, 0x 접두사는 선택이며 공백은 넣지
                마세요. 문자열로 해시하려면 텍스트 모드로 전환하세요.
              </em>
              가 표시됩니다.
            </Item>
            <Item>
              자릿수가 홀수인 경우도 온전한 바이트 수가 아니므로 거부됩니다. <C>0xabc</C>는{" "}
              <em>
                잘못된 16진수입니다. 자릿수가 홀수라서 온전한 바이트가 되지 않습니다. 의도한 값이라면
                앞에 0을 붙이세요.
              </em>
              를 표시합니다. 바이트 <C>0a bc</C>를 해시하려면 <C>0x0abc</C>를 입력하세요.
            </Item>
          </List>
        </SubSection>
        <SubSection title="hex처럼 보이는 텍스트">
          <P>
            텍스트 모드는 항상 입력한 문자를 해시합니다. 텍스트 <C>0xdeadbeef</C>는 10글자이므로, Hex
            모드가 내는 4바이트의 해시 <C>0xd4fd4e18...</C>가 아니라{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>을 냅니다. 코드에서
            이 점에 주의하세요. viem의 <C>toBytes</C>는 <C>0x</C>로 시작하는 문자열을 hex로 읽으므로,
            텍스트에는 <C>stringToBytes</C>를 사용하세요.
          </P>
        </SubSection>
        <SubSection title="빈 입력 해시하기">
          <P>
            상자가 비어 있으면 해시가 표시되지 않습니다. 0바이트의 해시를 얻으려면 빈 데이터로
            파싱되는 <C>0x</C>를 입력하세요.
          </P>
          <Pre label="빈 입력의 keccak256">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            이 값은 체인에서 마주치게 됩니다. 존재하지만 코드가 없는 계정에 대해 <C>EXTCODEHASH</C>가
            반환하는 코드 해시입니다.
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256은 SHA3-256이 아닙니다">
        <P>
          Ethereum은 NIST가 SHA-3 표준을 확정하기 전에 Keccak을 채택했습니다. 최종 SHA-3인{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>는{" "}
          <Ext href="https://keccak.team/keccak.html">Keccak 순열</Ext>은 유지했지만 패딩을 바꾸었기
          때문에, SHA3-256과 Keccak-256은 같은 입력에 대해 다른 해시를 반환합니다. 둘 다 256비트
          길이라서 혼동을 알아차리기 쉽지 않습니다.
        </P>
        <Table
          caption="Keccak-256과 SHA3-256 비교"
          head={["입력", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["빈 입력", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          Solidity의{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>
          과 EVM의 <C>KECCAK256</C> 옵코드(예전 이름은 <C>SHA3</C>)는 Keccak-256입니다.{" "}
          <C>sha3_256</C>이라는 이름의 라이브러리 함수나 Node의{" "}
          <C>crypto.createHash(&quot;sha3-256&quot;)</C>는 FIPS 버전이므로 Ethereum과 일치하지
          않습니다.
        </P>
      </Section>

      <Section title="Ethereum에서 Keccak-256을 쓰는 곳">
        <List>
          <Item>
            <strong>함수 및 에러 셀렉터</strong>: 시그니처 해시의 첫 4바이트입니다.{" "}
            <ToolLink id="function-selector" locale="ko">함수 셀렉터</ToolLink> 계산기가 잘라 내는
            작업을 대신해 줍니다.
          </Item>
          <Item>
            <strong>이벤트 토픽</strong>: 로그의 topic0은 이벤트 시그니처의 전체 해시입니다.{" "}
            <ToolLink id="event-topic" locale="ko">이벤트 토픽 계산기</ToolLink>를 참고하세요.
          </Item>
          <Item>
            <strong>주소</strong>: 계정 주소는 공개 키 해시의 마지막 20바이트이고(
            <ToolLink id="private-key-to-address" locale="ko">개인 키를 주소로 변환</ToolLink>), EIP-55
            체크섬은 소문자 주소의 해시에 따라 글자를 대문자로 바꿉니다(
            <ToolLink id="address-checksum" locale="ko">주소 체크섬</ToolLink>).
          </Item>
          <Item>
            <strong>스토리지 슬롯</strong>: mapping 값은 키와 mapping 슬롯의 해시 위치에 저장됩니다(
            <ToolLink id="contract-storage-slot" locale="ko">컨트랙트 스토리지 슬롯 계산기</ToolLink>).
          </Item>
          <Item>
            <strong>서명과 배포</strong>: EIP-712 타입 데이터(
            <ToolLink id="eip712-hasher" locale="ko">EIP-712 메시지 해셔</ToolLink>)와 CREATE2 주소(
            <ToolLink id="create2-address-predictor" locale="ko">CREATE2 주소 예측기</ToolLink>)는
            중첩된 Keccak-256 해시로 만들어집니다.
          </Item>
        </List>
      </Section>

      <Section title="keccak256(abi.encode(...)) 재현하기">
        <P>
          Solidity는 바이트를 해시하므로, <C>keccak256(abi.encode(a, b))</C>와 일치시키려면
          컨트랙트와 같은 바이트를 해시해야 합니다. 먼저 값을 인코딩한 다음, 그 결과를 Hex 모드로
          해시하세요. 예를 들어 슬롯 0에 있는 <C>mapping(address =&gt; uint256)</C>에서{" "}
          <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C>의 스토리지 슬롯은 다음과 같이
          구합니다.
        </P>
        <List ordered>
          <Item>
            <ToolLink id="abi-encoder" locale="ko">ABI 인코더</ToolLink>에서 타입{" "}
            <C>address,uint256</C>을 값{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C>으로 인코딩하세요.
          </Item>
          <Item>인코딩된 데이터를 여기에 Hex 모드로 붙여 넣으세요.</Item>
        </List>
        <Pre label="인코딩된 키와 슬롯, 그리고 해시">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C>는 패딩 없이 값을 이어 붙이므로, 그 바이트와 해시는{" "}
          <C>abi.encode</C>와 다릅니다. 패킹된 바이트는 직접 만들고(<C>string</C>의 경우 텍스트 모드가
          같은 바이트를 줍니다), 충돌에 주의하세요.{" "}
          <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C>와{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C>는 바이트도 해시도 같습니다.
        </P>
      </Section>

      <Section title="흔한 실수">
        <List>
          <Item>
            <strong>hex를 텍스트로 해시하는 경우.</strong> 텍스트 모드에서 <C>deadbeef</C>와{" "}
            <C>0xdeadbeef</C>는 4바이트가 아니라 8글자와 10글자입니다. 이미 바이트인 데이터에는 Hex
            모드를 사용하세요.
          </Item>
          <Item>
            <strong>보이지 않는 문자.</strong> 대소문자, 공백, 끝의 줄 바꿈이 모두 해시를 바꿉니다.{" "}
            <C>hello</C>는 <C>0x1c8aff95...</C>를, <C>Hello</C>는 <C>0x06b3dfae...</C>를 냅니다.
          </Item>
        </List>
      </Section>

      <Section title="코드로 계산하기">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          ethers v6에서 <C>id(text)</C>는 <C>keccak256(toUtf8Bytes(text))</C>이고,{" "}
          <C>keccak256(bytesLike)</C>는 바이트를 해시합니다. Solidity에서는 다음과 같습니다.
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          MD5, SHA-1, SHA-256 체크섬에는 <ToolLink id="hash-generator" locale="ko">Hash / 체크섬</ToolLink>{" "}
          도구를 사용하세요. 컨트랙트 작업을 위한 더 많은 도구는{" "}
          <PageLink href="/?category=web3" locale="ko">Web3 개발자 도구</PageLink>에 있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Keccak-256은 SHA-3와 같은가요?",
      answer:
        "아니요. Ethereum은 원래의 Keccak-256을 사용하고, FIPS 202의 SHA3-256은 다른 패딩을 사용하므로 같은 입력에 대해 두 해시가 다릅니다. 예를 들어 빈 입력의 해시는 Keccak-256에서는 0xc5d24601...5d85a470이고 SHA3-256에서는 a7ffc6f8...80f8434a입니다.",
    },
    {
      question: "입력을 텍스트로 해시해야 하나요, hex로 해시해야 하나요?",
      answer:
        "함수 시그니처나 메시지 같은 문자열에는 텍스트를 사용하세요. 이런 문자열은 UTF-8로 해시됩니다. ABI 인코딩된 값이나 주소처럼 이미 바이트인 데이터에는 Hex를 사용하세요. 이때 hex 숫자는 문자가 아니라 바이트를 나타내기 때문입니다.",
    },
    {
      question: "빈 문자열의 Keccak-256 해시는 무엇인가요?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470입니다. 이 도구에서는 상자가 비어 있으면 아무것도 표시되지 않으므로, 0바이트를 해시하려면 0x를 입력하세요. 같은 값이 코드가 없는 기존 계정의 코드 해시입니다.",
    },
    {
      question: "여기서 Solidity의 keccak256(abi.encode(...))와 일치시키려면 어떻게 하나요?",
      answer:
        "컨트랙트가 쓰는 것과 같은 타입으로 ABI 인코더에서 값을 인코딩한 뒤, 인코딩된 hex를 이 도구에 Hex 모드로 붙여 넣으세요. abi.encodePacked의 경우에는 패킹 방식과 표준 인코딩의 해시가 다르므로, 대신 패딩 없는 바이트를 만드세요.",
    },
  ],
};
