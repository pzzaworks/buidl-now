import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["모두 대문자", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["모두 대문자", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["모두 소문자", "0xde709f2102306220921060314715629080e2fb77"],
  ["모두 소문자", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["대소문자 혼합", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["대소문자 혼합", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["대소문자 혼합", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["대소문자 혼합", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "EIP-55 주소 체크섬 변환기",
  features: [
    "유효한 Ethereum 주소를 EIP-55 대소문자 혼합 체크섬 형식으로 변환",
    "붙여넣은 주소가 이미 올바른 체크섬 형식인지 알려 줌",
    "체크섬이 틀린 대소문자 혼합 주소를 오타의 신호로 표시",
    "소문자, 대문자, 대소문자 혼합 입력을 받으며 앞뒤 공백은 제거",
    "0x와 16진수 40자로 이루어지지 않은 입력은 거부",
    "체크섬 결과에 복사 버튼 제공",
    "viem의 getAddress로 네트워크 요청 없이 브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="Ethereum 주소에 체크섬 적용하기">
        <P>
          <strong>Ethereum 주소</strong>에 주소를 붙여넣고{" "}
          <strong>체크섬으로 변환</strong>을 누르세요. 도구는 다음 네 가지 메시지 중 하나로
          답합니다.
        </P>
        <List>
          <Item>
            <strong>이미 올바른 체크섬 형식입니다 (EIP-55)</strong>: 붙여넣은 값이 한 글자도
            빠짐없이 체크섬 형식 그대로입니다.
          </Item>
          <Item>
            <strong>체크섬 형식으로 변환됨 (EIP-55)</strong>: 모두 소문자이거나 모두 대문자인
            주소를 붙여넣었으며, 이런 주소에는 체크섬이 없습니다. 체크섬 형식은{" "}
            <strong>체크섬 주소 (EIP-55)</strong>에 복사 버튼과 함께 표시됩니다.
          </Item>
          <Item>
            <strong>잘못된 체크섬: 대소문자가 EIP-55와 일치하지 않습니다</strong>: 대소문자가
            섞인 주소를 붙여넣었지만 그 대소문자 배치가 EIP-55 형식이 아닙니다. 도구는 그래도
            입력한 문자의 EIP-55 형식을 보여 주며, 사용하기 전에 주소를 확인하라는 경고를 함께
            표시합니다.
          </Item>
          <Item>
            <strong>유효하지 않은 Ethereum 주소</strong>: 입력이 <C>0x</C> 뒤에 정확히 16진수
            40자가 오는 형태가 아닙니다.
          </Item>
        </List>
        <P>
          주소 앞뒤의 공백과 줄바꿈은 제거됩니다. 그 외에는 입력이 반드시 소문자 <C>0x</C>와 그
          뒤의 16진수 40자로 이루어져야 합니다. 접두사가 없거나, 대문자{" "}
          <C>0X</C>를 썼거나, 주소가 잘렸거나, <C>vitalik.eth</C> 같은 ENS 이름을 넣으면 모두{" "}
          <strong>유효하지 않은 Ethereum 주소</strong>가 됩니다. 입력란을 수정하면 이전 결과가
          지워지고, <strong>초기화</strong>를 누르면 모든 내용이 비워집니다.
        </P>
      </Section>

      <Section title="결과 읽기: 체크섬이 없는 주소와 체크섬이 틀린 주소">
        <P>
          아래 세 입력은 모두 같은 20바이트이며, 세 경우 모두 EIP-55 형식으로{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>가 표시됩니다. 이 셋을 구분해 주는
          것은 메시지입니다.
        </P>
        <Table
          head={["입력", "메시지"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "체크섬 형식으로 변환됨 (EIP-55)"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "체크섬 형식으로 변환됨 (EIP-55)"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "잘못된 체크섬: 대소문자가 EIP-55와 일치하지 않습니다"],
          ]}
        />
        <P>
          처음 두 입력에는 체크섬이 전혀 없으므로 변환하는 것이 일반적인 경우입니다. EIP-55에
          따르면 이런 주소도 유효하며, 단지 보호를 받지 못할 뿐입니다. 세 번째는 대소문자가
          섞인 주소에서 마지막 글자의 대소문자만 뒤집힌 것으로, 바로 체크섬이 잡아내도록 만들어진
          상황입니다. 주소에 오타가 있거나 누군가 손으로 수정했을 수 있습니다. 원래 출처에서
          확인하기 전에는 이 주소로 자금을 보내지 마세요. 경고 아래에 표시된 EIP-55 형식도
          입력한 문자의 대소문자만 다시 맞춘 것이므로, 수정본으로 여겨 복사하지 마세요.
        </P>
      </Section>

      <Section title="EIP-55의 동작 원리">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext>는 16진수 주소의
          대소문자에 체크섬을 숨겨 넣습니다. 그래서 주소 길이가 그대로이고, 대소문자를 무시하는
          소프트웨어와도 호환됩니다.
        </P>
        <List ordered>
          <Item><C>0x</C>를 뺀 16진수 40자를 소문자로 씁니다.</Item>
          <Item>그 텍스트(20바이트가 아니라 ASCII 문자)를 Keccak-256으로 해시합니다.</Item>
          <Item>
            각 위치에서 주소 문자가 <C>a</C>부터 <C>f</C>까지의 글자이고 같은 위치의 해시
            니블이 8 이상이면, 그 글자를 대문자로 씁니다. 숫자는 절대 바뀌지 않습니다.
          </Item>
        </List>
        <P>EIP의 테스트 벡터 <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>의 경우:</P>
        <Pre label="처음 10자">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          주소 하나에는 평균 15개의 글자가 있으므로 체크 비트도 15개입니다. EIP는 잘못 입력한
          주소가 그래도 검사를 통과할 확률을 0.0247%로 봅니다. 체크 정보는 글자에만 담기기
          때문에, 해시 결과에 따라 글자가 모두 소문자이거나 모두 대문자가 되는 주소도 올바른
          체크섬 형식입니다. EIP 자체의 벡터에도 이런 경우가 들어 있으며, 도구는 이들을 모두
          이미 체크섬 형식이라고 보고합니다.
        </P>
        <Table head={["종류", "EIP-55 테스트 벡터"]} rows={vectors} />
      </Section>

      <Section title="흔한 실수">
        <List>
          <Item>
            <strong>소문자를 잘못된 것으로 여기기.</strong> 모두 소문자인 주소도 유효합니다.
            다만 보호해 줄 체크섬이 없을 뿐입니다. 변환해 두면 다음에 복사하는 사람을 위한
            보호 장치가 생깁니다.
          </Item>
          <Item>
            <strong>대소문자가 주소의 일부라고 생각하기.</strong> 체크섬은 온체인에서 아무것도
            바꾸지 않습니다. <C>0x5aaeb6...</C>와 <C>0x5aAeb6...</C>는 같은 계정입니다.
          </Item>
          <Item>
            <strong>하드코딩한 주소를 Solidity에 그대로 붙여넣기.</strong> 컴파일러는 체크섬
            형식이 아닌 주소 리터럴을 거부하므로, 먼저 여기서 변환하세요.
          </Item>
          <Item>
            <strong>검증에 엉뚱한 라이브러리 함수 사용하기.</strong> viem에서{" "}
            <C>isAddress</C>는 기본적으로 엄격하게 동작해 체크섬이 깨진 대소문자 혼합 주소에
            false를 반환하지만, <C>getAddress</C>는 조용히 수정된 형식을 반환합니다. 이 도구는
            입력을 <C>getAddress</C>의 결과와 비교해 불일치를 대신 표시해 줍니다. ethers v6의{" "}
            <C>getAddress</C>는 체크섬이 틀린 대소문자 혼합 입력에서 예외를 던집니다.
          </Item>
          <Item>
            <strong>체인별 체크섬.</strong> 일부 네트워크는 체인 ID를 해시에 섞어 넣는{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>을 사용합니다. 이
            도구는 순수한 EIP-55만 계산합니다.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="개인정보 보호와 관련 도구">
        <P>
          변환은 viem의 <C>getAddress</C>로 브라우저 안에서 실행됩니다. 도구는 네트워크 요청을
          보내지 않고 붙여넣은 내용을 저장하지도 않으므로, 주소가 실제로 존재하는지나 자금이
          들어 있는지는 확인하지 않습니다.
        </P>
        <P>
          Keccak-256 해시를 직접 계산하려면{" "}
          <ToolLink id="keccak-hash" locale="ko">Keccak-256 해시</ToolLink> 도구를 사용하세요. 키에
          해당하는 주소를 얻으려면{" "}
          <ToolLink id="private-key-to-address" locale="ko">개인 키를 주소로 변환</ToolLink>을,
          ENS 이름을 주소로 바꾸려면{" "}
          <ToolLink id="ens-resolver" locale="ko">ENS 리졸버</ToolLink>를 사용하세요.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "EIP-55 체크섬 주소란 무엇인가요?",
      answer:
        "각 글자의 대소문자에 체크섬을 담아 대소문자를 섞어 쓴 Ethereum 주소입니다. 소문자 주소의 Keccak-256 해시에서 같은 위치의 니블이 8 이상이면 해당 글자를 대문자로 씁니다. 지갑은 이를 이용해 송금 전에 오타를 잡아냅니다.",
    },
    {
      question: "Ethereum 주소의 체크섬이 유효한지 어떻게 확인하나요?",
      answer:
        "도구에 주소를 붙여넣고 체크섬으로 변환을 누르세요. 이미 올바른 체크섬 형식이라는 메시지는 대소문자가 맞다는 뜻입니다. 잘못된 체크섬이라는 메시지는 대소문자 혼합 주소의 대소문자가 틀렸다는 뜻이므로 출처에서 주소를 확인하세요. 체크섬 형식으로 변환됨이라는 메시지는 입력이 모두 소문자이거나 모두 대문자여서 확인할 체크섬이 없었다는 뜻입니다.",
    },
    {
      question: "소문자 Ethereum 주소도 유효한가요?",
      answer:
        "네. 소문자 형식과 체크섬 형식은 같은 계정을 가리킵니다. 소문자 주소에는 체크섬이 없을 뿐이므로 그 안의 오타는 감지할 수 없습니다. 도구는 이를 체크섬 형식으로 변환해 줍니다.",
    },
    {
      question: "제 주소가 왜 유효하지 않다고 나오나요?",
      answer:
        "도구는 소문자 0x 접두사 뒤에 정확히 16진수 40자가 오는 입력을 요구합니다. 주소 앞뒤의 공백은 제거되지만, 접두사가 없거나 대문자 0X를 쓴 경우, 주소가 짧아진 경우, ENS 이름을 넣은 경우에는 거부됩니다.",
    },
  ],
};
