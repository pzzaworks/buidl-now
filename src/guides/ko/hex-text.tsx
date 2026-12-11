import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "텍스트를 hex로, hex를 텍스트로 변환하는 도구",
  features: [
    "텍스트를 바이트당 두 자리의 소문자 16진수 UTF-8 바이트로 인코딩",
    "hex를 다시 UTF-8 텍스트로 디코딩하며, 잘못된 입력에는 명확한 오류 메시지 표시",
    "0x 또는 0X 접두사와 바이트 사이의 공백이나 줄바꿈 허용",
    "클릭 한 번으로 결과 복사",
    "브라우저 안에서 실행",
  ],
  body: (
    <>
      <Section title="텍스트와 hex 상호 변환하기">
        <P>
          <strong>인코딩 (텍스트 → Hex)</strong> 또는 <strong>디코딩 (Hex → 텍스트)</strong>을 고르고,
          입력을 붙여 넣은 뒤 <strong>Hex로 인코딩</strong> 또는 <strong>텍스트로 디코딩</strong>을
          누르세요. 결과는 아래에 복사 버튼과 함께 표시됩니다. 모드를 바꾸면 결과가 지워지고,{" "}
          <strong>초기화</strong>는 두 상자를 모두 비웁니다.
        </P>
        <Table
          caption="Hex 변환 예시"
          head={["모드", "입력", "결과"]}
          rows={[
            ["인코딩", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["인코딩", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["디코딩", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["디코딩", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["디코딩", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          인코딩 결과는 구분자도 <C>0x</C> 접두사도 없는 소문자입니다. 디코딩할 때는 공백, 탭,
          줄바꿈을 먼저 제거하므로 바이트 쌍이나 줄 단위로 나뉜 hex 덤프도 똑같이 디코딩되며, 앞에
          붙은 <C>0x</C>나 <C>0X</C>도 허용됩니다.
        </P>
      </Section>

      <Section title="hex 인코딩의 작동 방식">
        <P>
          16진수(hexadecimal)는 숫자 <C>0-9</C>와 문자 <C>a-f</C>를 쓰는 16진법입니다. 16진수 한
          자리는 4비트를 담으므로, 두 자리로 <C>00</C>부터 <C>ff</C>까지 한 바이트를 표현합니다.
          ASCII에서는 모든 문자가 한 바이트입니다. <C>H</C>는 72로 16진수로는 <C>48</C>이고,{" "}
          <C>e</C>는 101로 <C>65</C>입니다. 이 바이트들을 차례로 이어 쓰면 <C>Hello</C>는{" "}
          <C>48656c6c6f</C>가 됩니다. 공백은 <C>20</C>, 줄바꿈(line feed)은 <C>0a</C>입니다.
        </P>
        <P>
          전체 대응표는 <ToolLink id="ascii-table" locale="ko">ASCII 표</ToolLink>에 있으며,{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>은 네트워크용으로 만든 최초의
          ASCII 표준입니다.
        </P>
      </Section>

      <Section title="악센트, 다른 문자 체계, 이모지">
        <P>
          텍스트는 hex로 쓰기 전에 UTF-8 바이트로 변환되므로, 출력이 <C>xxd</C>, Node.js, viem과
          일치합니다. ASCII 문자는 한 바이트로 유지되고 다른 문자는 2~4바이트를 차지하며,
          디코딩할 때는 바이트를 다시 UTF-8로 읽습니다.
        </P>
        <Table
          caption="비ASCII 문자의 UTF-8 hex"
          head={["텍스트", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="디코더가 거부하는 입력">
        <P>다음과 같은 경우 디코딩은 오류 메시지를 표시하고 결과를 비워 둡니다.</P>
        <List>
          <Item>
            hex의 자릿수가 <C>48656c6c6</C>처럼 홀수인 경우. 대개 앞의 0이 빠졌거나 복사하다
            잘린 경우입니다.
          </Item>
          <Item>
            16진수 숫자, 공백, 앞에 붙은 <C>0x</C>나 <C>0X</C> 외의 문자가 들어 있는 경우. 예를
            들어 <C>48:65</C>의 콜론이나 <C>4G</C>의 <C>G</C>가 그렇습니다.
          </Item>
          <Item>
            바이트가 유효한 UTF-8 텍스트가 아닌 경우. 예를 들어 <C>e9</C>(Latin-1의 <C>é</C>)나{" "}
            <C>d83d</C>(UTF-16 이모지의 절반)가 그렇습니다.
          </Item>
        </List>
      </Section>

      <Section title="Web3의 hex 문자열">
        <P>
          이더리움 도구는 바이트를 <C>0x</C> 접두사가 붙은 hex로 쓰므로, 짧은 텍스트가 calldata,
          이벤트 데이터, 스토리지 슬롯, <C>bytes32</C> 값에서 hex로 나타나는 경우가 많습니다.
          여기에 <C>0x48656c6c6f</C>를 붙여 넣으면 <C>Hello</C>가 표시됩니다. Solidity에서{" "}
          <C>bytes(&quot;Hello&quot;)</C>는 바로 그 <C>0x48656c6c6f</C>입니다.
        </P>
        <P>
          <C>bytes32</C> 값은 오른쪽이 0 바이트로 패딩되어 있으며, 이는 보이지 않는 NUL 문자로
          디코딩됩니다. 먼저 끝에 있는 <C>00</C> 쌍을 잘라 내세요. 코드에서는 UTF-8을 인식하는
          헬퍼를 사용하세요.
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Revert 메시지는 일반 hex 텍스트가 아니라 ABI 인코딩되어 있으니{" "}
          <ToolLink id="revert-reason-decoder" locale="ko">Revert 사유 디코더</ToolLink>로
          디코딩하세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          변환은 브라우저 안에서 실행됩니다. 도구는 네트워크로 아무것도 보내지 않고 아무것도
          저장하지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="ko">이진수 인코더/디코더</ToolLink>는 같은 바이트를
            0과 1로 보여 주며 UTF-8을 지원합니다.
          </Item>
          <Item>
            <ToolLink id="number-base" locale="ko">진법 변환기</ToolLink>는 단일 숫자를 16진수,
            10진수, 2진수로 변환합니다.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="ko">Base64 인코더</ToolLink>는 바이트를 더 간결한
            텍스트로 인코딩합니다.
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="ko">Keccak-256 해시</ToolLink>는 텍스트나 hex 입력을
            해시합니다.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "hex를 텍스트로 어떻게 변환하나요?",
      answer:
        "디코딩 (Hex → 텍스트)을 고르고 hex를 붙여 넣은 뒤 텍스트로 디코딩을 누르세요. 공백, 줄바꿈, 앞에 붙은 0x를 허용하므로 0x48656c6c6f와 48 65 6c 6c 6f는 모두 Hello로 디코딩됩니다.",
    },
    {
      question: "Hello는 hex로 무엇인가요?",
      answer: "48656c6c6f입니다. 각 ASCII 문자는 한 바이트이며 16진수 두 자리로 씁니다: 48 65 6c 6c 6f.",
    },
    {
      question: "악센트와 이모지도 처리하나요?",
      answer:
        "네. 텍스트는 UTF-8 바이트로 인코딩되므로 é는 c3a9, €는 e282ac, 😀는 f09f9880이 되며, xxd, Node.js, viem과 같습니다. 디코딩할 때는 바이트를 다시 UTF-8로 읽습니다.",
    },
    {
      question: "디코딩할 때 왜 오류가 표시되나요?",
      answer:
        "입력의 16진수 자릿수가 홀수이거나, 0-9, a-f, 공백, 앞에 붙은 0x 외의 문자가 들어 있거나, 바이트가 유효한 UTF-8 텍스트가 아니기 때문입니다. 버튼 아래의 메시지가 그중 어떤 경우인지 알려 줍니다.",
    },
  ],
};
