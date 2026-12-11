import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "국제화 도메인 이름을 위한 Punycode 변환기",
  features: [
    "Unicode 도메인 이름을 Punycode(xn--) 형식으로 변환",
    "xn-- 레이블을 다시 Unicode로 디코딩",
    "레이블 단위 변환, ASCII 레이블은 그대로 유지",
    "전체 URL이나 이메일 주소를 붙여 넣어도 호스트 이름만 변환",
    "잘못된 xn-- 레이블과 허용되지 않는 문자에 대한 명확한 오류",
    "이모지와 그 밖의 비BMP 문자를 포함하는 RFC 3492 Punycode 알고리즘",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="도메인 이름 변환하기">
        <P>
          <strong>인코딩 (Unicode → Punycode)</strong> 또는{" "}
          <strong>디코딩 (Punycode → Unicode)</strong>을 고르고 도메인 이름을 입력한 뒤{" "}
          <strong>Punycode로 인코딩</strong> 또는 <strong>Unicode로 디코딩</strong>을 누르세요.
          결과가 아래에 복사 버튼과 함께 나타납니다. <strong>초기화</strong>는 입력과 결과를
          지웁니다.
        </P>
        <Table
          caption="Unicode 도메인과 Punycode 형식"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          도메인은 점을 기준으로 나뉘고 각 레이블이 따로 변환됩니다. <C>de</C>나{" "}
          <C>example</C>처럼 이미 일반 ASCII인 레이블은 바뀌지 않습니다. 디코딩은{" "}
          <C>xn--</C>로 시작하는 모든 레이블을 변환하고 나머지는 그대로 둡니다.
        </P>
      </Section>

      <Section title="Punycode의 작동 방식">
        <P>
          DNS는 영문자, 숫자, 하이픈만 전달합니다. 국제화 도메인 이름(IDN)은 ASCII가 아닌 각
          레이블을 ASCII 형식으로 저장해 이 제약을 우회합니다. 이 형식은{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext>에
          정의되어 있으며{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext>에서
          사용됩니다.
        </P>
        <List ordered>
          <Item>
            먼저 레이블의 모든 ASCII 문자를 복사하고 그 뒤에 하이픈을 붙입니다.{" "}
            <C>münchen</C>은 <C>mnchen-</C>으로 시작합니다.
          </Item>
          <Item>
            ASCII가 아닌 문자와 그 위치는 <C>a-z</C>와 <C>0-9</C>로 쓴 압축된 숫자로
            인코딩됩니다. 여기서 <C>3ya</C>는 &quot;1번 위치에 ü 삽입&quot;을 뜻합니다.
          </Item>
          <Item>
            접두사 <C>xn--</C>는 레이블이 인코딩되었음을 표시하며, 결과는{" "}
            <C>xn--mnchen-3ya</C>입니다.
          </Item>
        </List>
        <P>
          전부 다른 문자 체계로 쓴 레이블에는 ASCII 부분과 구분 하이픈이 없습니다.{" "}
          <C>例え</C>의 <C>xn--r8jz45g</C>가 그런 예입니다. 도구는 기본 다국어 평면(BMP) 밖의
          문자도 처리합니다. <C>😀.example</C>은 <C>xn--e28h.example</C>로 인코딩되지만, 대부분의
          레지스트리는 이모지 도메인을 받지 않습니다.
        </P>
      </Section>

      <Section title="URL, 이메일 주소, 목록">
        <P>
          전체 URL이나 이메일 주소를 붙여 넣을 수 있습니다. 호스트 이름만 변환되며, 스킴, 사용자
          이름, 포트, 경로, 쿼리, 프래그먼트는 입력한 그대로 유지됩니다.
        </P>
        <Table
          caption="URL과 주소 안의 호스트 이름"
          head={["입력", "결과"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          경로는 퍼센트 인코딩되지 않으므로 호스트 뒤의 비ASCII 텍스트는 그대로 남습니다. 그
          부분에는 <ToolLink id="url-encoder" locale="ko">URL 인코더/디코더</ToolLink>를
          사용하세요. 한 줄에 도메인이나 URL을 하나씩 입력하면 여러 개를 한 번에 변환할 수
          있습니다. 디코딩도 같은 방식으로 작동하므로 <C>https://xn--mnchen-3ya.de/path</C>는{" "}
          <C>https://münchen.de/path</C>로 디코딩됩니다.
        </P>
      </Section>

      <Section title="잘못된 레이블">
        <P>
          디코딩은 모든 <C>xn--</C> 레이블을 검사하며, 레이블을 그대로 돌려주는 대신 해당
          레이블을 명시한 오류를 표시합니다. 레이블은 다음 경우에 거부됩니다.
        </P>
        <List>
          <Item>
            <C>xn--zz!.com</C>처럼 Punycode 숫자가 아닌 문자가 들어 있는 경우:{" "}
            <C>레이블 xn--zz!: 유효하지 않은 Punycode: 잘못된 숫자입니다</C>
          </Item>
          <Item>
            <C>xn--mnchen-3y.de</C>처럼 잘린 경우: <C>입력이 예기치 않게 끝났습니다</C>
          </Item>
          <Item>
            제어 문자처럼 어떤 도메인에도 들어갈 수 없는 문자로 디코딩되는 경우:{" "}
            <C>xn--a</C>는 U+0080에 대한 유효한 Punycode이므로 도구는{" "}
            <C>U+0080 문자는 도메인 이름에 사용할 수 없습니다</C>를 보고합니다.
          </Item>
          <Item>
            <C>xn--abc-.com</C>처럼 일반 ASCII로 디코딩되는 경우: 이런 이름은 접두사 없이 써야
            합니다.
          </Item>
          <Item>디코딩된 텍스트의 표준 인코딩이 아닌 경우.</Item>
        </List>
        <P>
          인코딩에도 같은 문자 검사가 적용되므로 <C>mün chen.de</C>는 공백인 U+0020을 사용할 수
          없다고 보고합니다.
        </P>
      </Section>

      <Section title="변환기가 하지 않는 것">
        <P>
          이 도구는 위의 검사와 함께 Punycode 알고리즘을 적용할 뿐, 브라우저나 등록 기관이
          수행하는 전체 IDNA 처리를 하지는 않습니다.
        </P>
        <List>
          <Item>
            <strong>대소문자는 인코딩된 레이블에서만 통일됩니다.</strong> 비ASCII 문자가 있는
            레이블은 인코딩 전에 소문자로 바뀌지만 ASCII 레이블은 대소문자를 유지합니다.{" "}
            <C>MÜNCHEN.DE</C>는 <C>xn--mnchen-3ya.DE</C>가 됩니다. DNS는 대소문자를 무시하므로
            여전히 작동하지만, 보통은 소문자로 씁니다.
          </Item>
          <Item>
            <strong>정규화나 레지스트리 규칙을 적용하지 않습니다.</strong> 입력은 NFC로
            정규화되지 않고,{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext>이 요구하는 매핑도
            거치지 않으며, 문자 체계 혼용이나 레이블당 63자 제한도 검사하지 않습니다. 따라서 이
            도구의 결과는 어떤 레지스트리도 발급하지 않을 이름일 수 있습니다.
          </Item>
        </List>
      </Section>

      <Section title="비슷하게 생긴 도메인 찾아내기">
        <P>
          다른 문자 체계의 일부 글자는 라틴 문자와 똑같아 보입니다. 키릴 문자 <C>а</C>{" "}
          (U+0430)는 라틴 문자 <C>a</C>처럼 보이므로, 이 글자로 쓴 <C>аpple.com</C>은 다른
          도메인입니다. 이 도구는 이를 <C>xn--pple-43d.com</C>으로 인코딩합니다. 공격자는
          피싱을 위해 이런 이름을 등록하며, 이 기법을 IDN 동형 문자 공격(IDN homograph attack)이라고
          합니다.
        </P>
        <P>
          의심스러운 링크의 Punycode를 디코딩하면 무엇을 흉내 내는지 드러납니다.{" "}
          <C>xn--80ak6aa92e.com</C>은 전부 키릴 문자로 쓴 <C>аррӏе.com</C>으로 디코딩됩니다.
          바로 이런 이유로 브라우저는 문자 체계가 섞인 많은 이름을 <C>xn--</C> 형식으로
          표시합니다. 익숙한 브랜드를 예상한 자리에 <C>xn--</C> 이름이 보인다면 믿기 전에 여기서
          디코딩해 보세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          변환은 내장된 Punycode 구현으로 브라우저에서 실행됩니다. 도구는 DNS 조회나 네트워크
          요청을 하지 않으며 아무것도 저장하지 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="ko">URL 인코더/디코더</ToolLink>: Punycode 대신
            퍼센트 인코딩을 사용하는 URL의 경로와 쿼리용.
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="ko">Unicode 이스케이프 인코더</ToolLink>: 의심스러운
            이름에 들어 있는 모든 문자의 코드 포인트 확인.
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="ko">ENS 이름 리졸버</ToolLink>: IDNA가 아닌 자체
            정규화 규칙을 따르는 Ethereum Name Service 이름용.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="ko">슬러그 생성기</ToolLink>: ASCII 전용 URL
            경로용.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Punycode란 무엇인가요?",
      answer:
        "RFC 3492에 정의된 Punycode는 DNS가 허용하는 ASCII 영문자, 숫자, 하이픈만으로 Unicode 텍스트를 쓰는 방법입니다. 국제화 도메인 이름은 ASCII가 아닌 각 레이블을 xn-- 접두사를 붙인 이 형식으로 저장합니다.",
    },
    {
      question: "도메인 이름의 xn--는 무슨 뜻인가요?",
      answer:
        "Punycode로 인코딩된 레이블임을 표시합니다. 디코딩하면 원래 Unicode 이름을 볼 수 있습니다. 예를 들어 xn--mnchen-3ya.de는 münchen.de입니다.",
    },
    {
      question: "IDN을 Punycode로 어떻게 변환하나요?",
      answer:
        "인코딩 (Unicode → Punycode)을 고르고 도메인이나 전체 URL을 입력한 뒤 Punycode로 인코딩을 누르세요. 호스트 이름의 비ASCII 레이블은 각각 xn-- 레이블이 되고, ASCII 레이블과 URL의 나머지 부분은 그대로 유지됩니다.",
    },
    {
      question: "Punycode로 피싱 도메인을 알아낼 수 있나요?",
      answer:
        "네. 비슷하게 생긴 도메인은 라틴 문자와 닮은 다른 문자 체계의 글자를 자주 사용합니다. xn-- 형식을 디코딩하면 실제 문자가 드러납니다. 예를 들어 xn--80ak6aa92e.com은 apple.com처럼 보이지만 키릴 문자로 쓴 이름으로 디코딩됩니다.",
    },
  ],
};
