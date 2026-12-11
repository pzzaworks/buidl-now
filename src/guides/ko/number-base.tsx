import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "진법 변환기: 10진수, 2진수, 8진수, 16진수",
  features: [
    "10진수, 2진수, 8진수, 16진수 간 변환",
    "실시간 변환: 네 필드 중 아무 곳이나 편집",
    "크기에 관계없이 정수를 정확하게 변환",
    "모든 진법에서 음수 지원",
    "추측하지 않고 잘못된 숫자를 알려 줌",
    "대문자 16진수 출력",
    "클릭 한 번으로 각 값 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="숫자를 다른 진법으로 변환하기">
        <P>
          도구에는 서로 연결된 네 개의 필드가 있습니다. <strong>10진수 (Base 10)</strong>,{" "}
          <strong>2진수 (Base 2)</strong>, <strong>8진수 (Base 8)</strong>,{" "}
          <strong>16진수 (Base 16)</strong>입니다. 아무 필드에나 입력하면 나머지 세 필드가 입력하는
          즉시 갱신되며, 변환 버튼은 없습니다. 필드마다 복사 버튼이 있고, <strong>초기화</strong>는 네
          필드를 모두 <C>0</C>으로 되돌립니다. 필드를 비워도 같습니다.
        </P>
        <Table
          caption="변환 예시"
          head={["10진수", "2진수", "8진수", "16진수"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          16진수 출력은 대문자입니다. 입력 중인 필드는 입력한 텍스트를 그대로 유지하므로, <C>ff</C>는
          소문자로 남고 10진수에는 <C>255</C>가 표시됩니다. 각 필드는 대소문자와 관계없이 일반적인
          접두사도 받아들입니다. 2진수는 <C>0b</C>, 8진수는 <C>0o</C>, 16진수는 <C>0x</C>입니다. 2진수{" "}
          <C>0b1010</C>은 <C>10</C>, 8진수 <C>0o755</C>는 <C>493</C>, 16진수 <C>0x1F</C>는{" "}
          <C>31</C>이 됩니다.
        </P>
      </Section>

      <Section title="위치 기수법의 원리">
        <P>
          위치 기수법에서는 각 자릿수에 기수를 그 위치만큼 거듭제곱한 값을 곱하며, 위치는 오른쪽에서
          0부터 셉니다. 같은 값도 진법마다 다르게 읽힙니다.
        </P>
        <Pre label="각 진법으로 쓴 1000">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          16진수 한 자리는 정확히 4비트이고 8진수 한 자리는 3비트입니다. 그래서 바이트, 주소, 색상은
          보통 16진수로 쓰고, 8진수는 <C>755</C> 같은 Unix 파일 권한에 남아 있습니다. 도구는 숫자를
          한 자리씩 JavaScript{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>
          로 읽고 <C>BigInt.prototype.toString(radix)</C>로 결과를 씁니다.
        </P>
      </Section>

      <Section title="큰 수도 정확하게">
        <P>
          값이 부동소수점 수가 아니라 큰 정수이므로{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>{" "}
          (2<sup>53</sup> - 1)를 넘어도 상한이 없고 반올림도 없습니다.
        </P>
        <List>
          <Item>
            10진수 <C>9007199254740993</C>은 16진수 <C>20000000000001</C>로 변환됩니다.
          </Item>
          <Item>
            가장 큰 64비트 부호 없는 값인 16진수 <C>ffffffffffffffff</C>는 10진수{" "}
            <C>18446744073709551615</C>가 됩니다.
          </Item>
          <Item>
            가장 큰 <C>uint256</C>인 <C>F</C> 64자리는 10진수{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>가
            됩니다.
          </Item>
        </List>
        <P>
          따라서 이 도구는 64비트 ID, <C>uint256</C> 값, 해시, 숫자로 쓴 개인 키에도 안전합니다.
          소수점이 있는 토큰 수량은{" "}
          <ToolLink id="eth-unit-converter" locale="ko">ETH 단위 변환기</ToolLink>가 단위 환산을
          처리합니다.
        </P>
      </Section>

      <Section title="음수">
        <P>
          모든 필드는 앞에 빼기 기호 하나를 받아들이며, 결과는 네 진법 모두에서 부호를 유지합니다.
          10진수 <C>-255</C>는 2진수 <C>-11111111</C>, 8진수 <C>-377</C>, 16진수 <C>-FF</C>로
          표시되고, 2진수 <C>-101</C>은 <C>-5</C>로 표시됩니다. 빼기 기호는 <C>-0x1F</C>처럼 접두사
          앞에 씁니다. 도구는 2의 보수 비트 패턴이 아니라 부호 있는 값을 보여 줍니다.
        </P>
      </Section>

      <Section title="잘못된 입력">
        <P>
          모든 문자는 해당 필드 진법의 숫자여야 합니다. 그렇지 않은 문자가 있으면 도구는 필드 아래에
          그 문자를 알려 주고, 나머지 세 필드를 비우며, 고칠 수 있도록 입력한 텍스트는 그대로
          둡니다.
        </P>
        <Table
          caption="잘못된 입력에 대한 메시지"
          head={["필드", "입력", "메시지"]}
          rows={[
            ["10진수", <C key="i">12abc</C>, <C key="m">“a”은(는) 10진수에서 유효한 숫자가 아닙니다</C>],
            ["10진수", <C key="i">3.9</C>, <C key="m">“.”은(는) 10진수에서 유효한 숫자가 아닙니다</C>],
            ["10진수", <C key="i">1e3</C>, <C key="m">“e”은(는) 10진수에서 유효한 숫자가 아닙니다</C>],
            ["2진수", <C key="i">1012</C>, <C key="m">“2”은(는) 2진수에서 유효한 숫자가 아닙니다</C>],
            ["16진수", <C key="i">1G</C>, <C key="m">“G”은(는) 16진수에서 유효한 숫자가 아닙니다</C>],
          ]}
        />
        <P>
          소수와 과학적 표기법은 지원하지 않으므로, <C>3.9</C>와 <C>1e3</C>은 <C>3</C>이나 <C>1</C>로
          읽히지 않고 거부됩니다. 빼기 기호나 <C>0x</C> 같은 접두사만 입력한 상태에서는 도구가 오류 없이
          숫자 입력을 기다립니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          모든 변환은 브라우저에서 실행됩니다. 도구는 네트워크로 아무것도 보내지 않고 아무것도
          저장하지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            텍스트를 16진수나 2진수 바이트로 바꾸려면{" "}
            <ToolLink id="hex-text" locale="ko">Hex 인코더/디코더</ToolLink>와{" "}
            <ToolLink id="binary-text" locale="ko">이진수 인코더/디코더</ToolLink>를 사용하세요.
          </Item>
          <Item>
            <C>755</C> 같은 8진수 파일 모드는{" "}
            <ToolLink id="chmod-calculator" locale="ko">chmod 계산기</ToolLink>로 계산하세요.
          </Item>
          <Item>
            16진수 색상을 RGB와 HSL로 변환하려면{" "}
            <ToolLink id="color-converter" locale="ko">색상 변환기</ToolLink>를 사용하세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "10진수를 16진수로 변환하려면 어떻게 하나요?",
      answer:
        "10진수 (Base 10) 필드에 숫자를 입력하세요. 16진수 (Base 16) 필드가 입력하는 즉시 대문자로 갱신됩니다. 255는 FF가 되고 1000은 3E8이 됩니다.",
    },
    {
      question: "0x 접두사가 붙은 16진수 값을 붙여 넣어도 되나요?",
      answer:
        "네. 16진수 필드에서 0x1F는 31로 읽힙니다. 2진수 필드는 0b를, 8진수 필드는 0o를 같은 방식으로 받아들입니다. 접두사는 입력한 필드에 그대로 남고, 다른 필드에는 변환된 값이 표시됩니다.",
    },
    {
      question: "아주 큰 수도 처리하나요?",
      answer:
        "네. 변환에 BigInt를 사용하므로 크기 제한도 반올림도 없습니다. 16진수 ffffffffffffffff는 정확히 18446744073709551615가 되고, 256비트 값도 정확하게 변환됩니다.",
    },
    {
      question: "변환기는 음수나 소수를 지원하나요?",
      answer:
        "음수는 모든 필드에서 지원됩니다. 앞에 빼기 기호를 붙이면 모든 진법에서 부호 있는 결과가 나오므로, 10진수 -255는 16진수 -FF가 되고 2진수 -101은 -5가 됩니다. 2의 보수는 만들지 않습니다. 소수는 지원하지 않으며, 3.9는 잘못된 숫자로 보고됩니다.",
    },
  ],
};
