import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "ROT13 디코더 및 인코더",
  features: [
    "ROT13 텍스트 디코딩",
    "텍스트를 ROT13으로 인코딩",
    "대문자와 소문자 유지",
    "숫자, 문장 부호, 공백, 줄바꿈은 그대로 유지",
    "클릭 한 번으로 결과 복사",
  ],
  body: (
    <>
      <Section title="ROT13 디코딩 또는 인코딩하기">
        <P>
          텍스트를 붙여넣고 <strong>변환 (ROT13)</strong>을 누르세요. ROT13을 두 번 적용하면
          원래 텍스트로 돌아오기 때문에 같은 버튼으로 디코딩과 인코딩을 모두 합니다. <C>Uryyb</C>는{" "}
          <C>Hello</C>가 되고, <C>Hello</C>는 <C>Uryyb</C>가 됩니다.
        </P>
        <P>
          움직이는 것은 26개의 라틴 문자 A-Z와 a-z뿐입니다. 각 글자는 13자리 이동하며 대소문자를
          유지합니다. 숫자, 문장 부호, 공백, 줄바꿈은 정확히 제자리에 남고, 악센트 문자와 다른
          문자 체계도 마찬가지입니다. <C>café</C>는 <C>pnsé</C>가 됩니다. 변환은 브라우저에서
          실행되며, 도구는 텍스트를 전송하거나 저장하지 않습니다.
        </P>
      </Section>

      <Section title="ROT13의 동작 원리">
        <P>
          ROT13은 &quot;13자리 회전(rotate by 13 places)&quot;이라는 뜻입니다. 알파벳을 원형으로
          쓰고 모든 글자를 13칸 뒤의 글자로 바꿉니다. 알파벳은 26글자이므로 13은 정확히 원의
          절반이고, 따라서 A와 N이 서로 바뀌고 B와 O가 서로 바뀌는 식입니다.
        </P>
        <Table
          caption="ROT13 치환표"
          head={["글자", "변환 결과", "글자", "변환 결과"]}
          rows={alphabetRows}
        />
        <P>
          소문자도 같은 표를 따릅니다. 예를 들어 <C>Hello, World!</C>는{" "}
          <C>Uryyb, Jbeyq!</C>가 됩니다. H는 U로, e는 r로, 두 l은 모두 y로, o는 b로 바뀌고, 쉼표,
          공백, 느낌표는 바뀌지 않고 그대로 복사됩니다.
        </P>
      </Section>

      <Section title="ROT13 텍스트를 알아보는 방법">
        <P>ROT13은 단어 길이, 띄어쓰기, 문장 부호를 유지하므로 영어 텍스트는 철자만 이상할 뿐 여전히 문장처럼 보입니다. 다음 단서를 찾아보세요.</P>
        <List>
          <Item>
            반복되는 짧은 단어: <C>gur</C>(the), <C>naq</C>(and), <C>vf</C>(is),{" "}
            <C>bs</C>(of), <C>gb</C>(to). <C>Gur dhvpx oebja sbk</C> 같은 줄은{" "}
            <C>The quick brown fox</C>로 디코딩됩니다.
          </Item>
          <Item>이름 자체가 인코딩된 형태: <C>EBG13</C>은 ROT13입니다.</Item>
          <Item>
            글자는 읽을 수 없는데 숫자와 기호는 말이 되는 경우. 예를 들어 읽을 수 없는 단어 주변의
            날짜, 가격, URL 구조 등이 있습니다.
          </Item>
          <Item>
            이상한 위치의 겹글자: 영어의 &quot;ll&quot;은 <C>yy</C>가 되고 &quot;ee&quot;는{" "}
            <C>rr</C>이 됩니다.
          </Item>
        </List>
        <P>
          확신이 서지 않으면 한 번 변환해 보세요. 진짜 ROT13이라면 즉시 읽을 수 있는 텍스트로
          바뀌고, 그렇지 않으면 뒤섞인 채로 남습니다.
        </P>
      </Section>

      <Section title="ROT13, 카이사르 암호, ROT47 비교">
        <P>
          ROT13은 이동 값이 13으로 고정된 카이사르 암호입니다. 일반적인{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">카이사르 암호</Ext>는 1부터
          25까지 어떤 이동 값이든 쓸 수 있으며, 그 경우 디코딩하려면 반대 방향으로 이동해야
          합니다. 자기 자신이 역연산인 값은 13뿐이므로, 여기서는 버튼 하나로 충분합니다.
        </P>
        <P>
          ROT47은 <C>!</C>(33)부터 <C>~</C>(126)까지 출력 가능한 ASCII 문자 94개를 47자리
          회전시키므로 숫자와 문장 부호도 바뀝니다. ROT5는 숫자 0-9만 5자리 회전시키고, ROT18은
          글자에는 ROT13을, 숫자에는 ROT5를 적용합니다. 이 도구는 ROT13만 수행하므로 숫자와 기호는
          그대로 둡니다.
        </P>
      </Section>

      <Section title="ROT13은 암호화인가요?">
        <P>
          아닙니다. 키가 없고 누구든 한 번에 되돌릴 수 있으므로 ROT13은 비밀을 전혀 지켜 주지
          못합니다. 대충 훑어보는 눈에서 텍스트를 가려 줄 뿐이며, 바로 그 용도로 쓰입니다.
          Usenet의 스포일러와 농담의 결정적 대사, 퍼즐과 지오캐시 힌트, CTF 대회의 몸풀기 문제
          등이 그렇습니다.
        </P>
        <P>
          데이터를 보호하려면 검증된 라이브러리의 진짜 암호화를 사용하세요. 데이터를 저장하지 않고
          지문을 만들거나 비교하려면 해시를 사용하세요. 예를 들어{" "}
          <ToolLink id="hash-generator" locale="ko">해시 생성기</ToolLink>가 있습니다. 다른 재미있는
          인코딩으로는{" "}
          <ToolLink id="morse-code" locale="ko">Morse 부호 변환기</ToolLink>나{" "}
          <ToolLink id="binary-text" locale="ko">이진수 디코더</ToolLink>를 사용해 보세요.
        </P>
      </Section>

      <Section title="예시">
        <Table
          caption="ROT13 예시"
          head={["경우", "입력", "출력"]}
          rows={[
            ["간단한 텍스트", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["숫자와 기호 포함", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["두 번 변환하면 원래대로", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ROT13은 어떻게 디코딩하나요?",
      answer:
        "ROT13 텍스트를 붙여넣고 변환 (ROT13)을 누르세요. 디코딩과 인코딩은 같은 연산이므로 출력은 원래 텍스트가 됩니다. 예를 들어 Uryyb, Jbeyq!는 Hello, World!가 됩니다.",
    },
    {
      question: "ROT13을 두 번 적용하면 왜 서로 상쇄되나요?",
      answer:
        "알파벳은 26글자이고 ROT13은 13자리 이동하므로, 두 번 이동하면 합쳐서 26이 되어 원을 한 바퀴 돌아 처음 글자로 돌아옵니다. 그래서 ROT13은 자기 자신의 역연산입니다.",
    },
    {
      question: "ROT13과 카이사르 암호의 차이는 무엇인가요?",
      answer:
        "ROT13은 이동 값이 13으로 고정된 카이사르 암호입니다. 카이사르 암호는 어떤 이동 값이든 쓸 수 있으며, 인코딩과 같은 단계로 디코딩되는 이동 값은 13뿐입니다.",
    },
    {
      question: "ROT13 텍스트는 어떻게 알아보나요?",
      answer:
        "단어 길이와 문장 부호는 정상인데 철자가 이상한지, gur(the), naq(and), vf(is) 같은 흔한 단어가 있는지 살펴보세요. 한 번 변환해 보면 확실해집니다. 진짜 ROT13이라면 읽을 수 있는 텍스트가 됩니다.",
    },
    {
      question: "ROT13은 안전한가요?",
      answer:
        "아닙니다. 키가 없고 누구든 즉시 되돌릴 수 있습니다. 스포일러나 퍼즐 정답을 가리는 데만 쓰고, 비밀번호나 개인 데이터를 보호하는 데는 절대 쓰지 마세요.",
    },
    {
      question: "ROT47이란 무엇인가요?",
      answer:
        "ROT47은 !부터 ~까지 출력 가능한 ASCII 문자 94개를 모두 47자리 회전시키므로, 글자뿐 아니라 숫자와 기호도 바뀝니다. 이 도구는 ROT13만 적용하며 숫자와 기호는 바꾸지 않습니다.",
    },
  ],
};
