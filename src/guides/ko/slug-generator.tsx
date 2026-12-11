import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "슬러그 생성기: 제목을 URL 슬러그로 변환",
  features: [
    "입력하는 즉시 URL 친화적 슬러그 생성",
    "대시 또는 언더스코어 구분자",
    "선택 가능한 소문자 변환",
    "악센트가 붙은 라틴 문자 음역 (é를 e로, ő를 o로, İ를 I로, ß를 ss로, ł을 l로)",
    "문장 부호와 기호 제거, 연속된 구분자는 하나로 합침",
    "클릭 한 번으로 슬러그 복사",
  ],
  body: (
    <>
      <Section title="슬러그 생성하기">
        <P>
          <strong>텍스트 입력</strong>에 제목을 입력하거나 붙여넣으세요. 입력하는 즉시{" "}
          <strong>생성된 슬러그</strong>에 슬러그가 복사 버튼과 함께 나타나며, 누를 버튼은
          없습니다. <C>Hello World!</C>는 <C>hello-world</C>가 됩니다.
        </P>
        <P>결과를 바꾸는 옵션은 세 가지이며, 옵션을 바꾸는 즉시 슬러그가 갱신됩니다.</P>
        <List>
          <Item>
            <strong>소문자로 변환</strong>(기본값: 켜짐). 끄면 원래 대문자가 유지됩니다:{" "}
            <C>Hello-World</C>.
          </Item>
          <Item>
            <strong>특수 문자 음역</strong>(기본값: 켜짐). 다른 처리보다 먼저 악센트가 붙은 라틴
            문자를 일반 문자로 바꿉니다.
          </Item>
          <Item>
            <strong>구분자</strong>: <strong>대시 (-)</strong> 또는{" "}
            <strong>언더스코어 (_)</strong>. 언더스코어를 고르면 <C>Hello World!</C>는{" "}
            <C>hello_world</C>가 됩니다.
          </Item>
        </List>
        <P>
          <strong>초기화</strong>는 텍스트를 지우고 옵션은 그대로 둡니다.
        </P>
      </Section>

      <Section title="슬러그가 만들어지는 과정">
        <List ordered>
          <Item>
            음역 옵션이 켜져 있으면 악센트 문자를 음역합니다. <C>é</C>는 <C>e</C>로,{" "}
            <C>ş</C>는 <C>s</C>로, <C>İ</C>는 <C>I</C>로, <C>ß</C>는 <C>ss</C>로, <C>æ</C>는{" "}
            <C>ae</C>로, <C>ł</C>은 <C>l</C>로 바뀝니다. 대문자는 대문자로 남습니다.
          </Item>
          <Item>소문자 옵션이 켜져 있으면 텍스트를 소문자로 바꿉니다.</Item>
          <Item>
            ASCII 글자, 숫자, 언더스코어, 하이픈, 공백이 아닌 문자는 모두 삭제됩니다. 아포스트로피는
            빈자리를 남기지 않고 사라지므로 <C>Don&apos;t</C>는 <C>dont</C>가 됩니다.
          </Item>
          <Item>
            연속된 공백, 하이픈, 언더스코어는 각각 구분자 하나가 되고, 앞뒤 끝의 구분자는
            제거됩니다.
          </Item>
        </List>
        <Table
          caption="기본 옵션으로 만든 슬러그 예시"
          head={["입력", "슬러그"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="악센트, 다른 문자 체계, 기호">
        <P>
          음역은 먼저 Unicode 정규 분해(
          <Ext href="https://unicode.org/reports/tr15/">NFD</Ext>)를 적용해 <C>é</C>, <C>ő</C>,{" "}
          <C>İ</C> 같은 글자를 기본 글자와 악센트 부호로 나눈 다음, 부호를 버립니다. 이 방식은
          언어와 관계없이 Unicode가 분해할 수 있는 모든 악센트 라틴 문자를 처리합니다.{" "}
          <C>Szőlő és bor</C>는 <C>szolo-es-bor</C>가 됩니다. 분해되지 않는 글자는 작은 표를
          사용합니다. <C>æ</C>, <C>œ</C>, <C>ß</C>, <C>ð</C>, <C>đ</C>, <C>þ</C>, <C>ø</C>,{" "}
          <C>ł</C>, <C>ı</C>와 몇몇 드문 글자가 여기에 해당하며, <C>Đorđe Łódź</C>는{" "}
          <C>dorde-lodz</C>가 됩니다. 각 글자는 하나의 일반 형태로 바뀌므로 독일어 움라우트는{" "}
          <C>e</C>가 붙는 대신 점만 사라집니다. <C>Ärger über Straße</C>는{" "}
          <C>aerger-ueber-strasse</C>가 아니라 <C>arger-uber-strasse</C>가 됩니다.
        </P>
        <P>놓치기 쉬운 결과 몇 가지:</P>
        <List>
          <Item>
            <strong>대문자는 음역 후에도 남습니다.</strong>{" "}
            <strong>소문자로 변환</strong>을 끄면 <C>İstanbul&apos;da Şehir Gezisi</C>는{" "}
            <C>Istanbulda-Sehir-Gezisi</C>가 되고 <C>Ærø Øl Straße</C>는{" "}
            <C>Aero-Ol-Strasse</C>가 됩니다.
          </Item>
          <Item>
            <strong>라틴 문자가 아닌 문자 체계는 완전히 사라집니다.</strong> 키릴 문자, 그리스
            문자, 아랍 문자, 한자 등은 음역되지 않으므로 <C>Привет мир</C>는 아무것도 남기지 않고
            슬러그도 표시되지 않습니다. 그런 페이지에는 라틴 문자 제목을 쓰거나, 원래 문자를 그대로
            두고 브라우저가 퍼센트 인코딩하게 하세요.
          </Item>
          <Item>
            <strong>기호는 의미를 갖지 않습니다.</strong> <C>C++</C>와 <C>C#</C>는 모두{" "}
            <C>c</C>가 되고, <C>&amp;</C>는 단어로 풀어 쓰이지 않고 제거됩니다. 차이가 중요하다면
            제목에 <C>and</C>, <C>plus</C>, <C>sharp</C>를 직접 쓰세요.
          </Item>
          <Item>
            <strong>음역을 끄면 악센트 문자가 삭제됩니다.</strong> 그러면{" "}
            <C>Crème Brûlée &amp; Café</C>는 <C>crme-brle-caf</C>가 되므로, 입력이 순수 ASCII가
            아니라면 옵션을 켜 두세요.
          </Item>
        </List>
      </Section>

      <Section title="대시와 언더스코어 중 무엇을 쓸까?">
        <P>
          URL에는 대시를 쓰세요. Google의{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            URL 구조 가이드라인
          </Ext>
          은 단어를 구분할 때 언더스코어보다 하이픈을 권장하며, 대부분의 블로그, CMS,
          프레임워크도 대시로 된 슬러그를 생성합니다. 언더스코어는 파일 이름, 데이터베이스 키,
          환경 변수 스타일 이름처럼 URL이 아닌 식별자에 편리합니다.
        </P>
        <P>
          두 구분자 모두 ASCII 글자, 숫자, 마침표, 물결표와 함께{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>의 예약되지
          않은 문자에 속합니다. 이 도구가 만든 슬러그에는 그런 문자만 들어 있으므로 퍼센트
          인코딩이 전혀 필요 없고, 주소 표시줄, 로그, 링크 어디서나 똑같이 읽힙니다.
        </P>
        <P>
          도구는 슬러그를 줄이거나 <C>a</C>, <C>the</C> 같은 단어를 제거하지 않으므로, 제목이
          길면 슬러그도 길어집니다. 짧은 URL을 원한다면 제목을 줄이거나 슬러그를 직접 수정하세요.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          슬러그는 입력하는 동안 브라우저에서 계산됩니다. 서버로 전송되거나 저장되는 것은
          없습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            코드 식별자라면{" "}
            <ToolLink id="case-converter" locale="ko">camelCase, snake_case, kebab-case 사이에서 변환</ToolLink>
            하세요.
          </Item>
          <Item>
            슬러그에서 버려질 문자를 유지해야 한다면{" "}
            <ToolLink id="url-encoder" locale="ko">텍스트를 URL 인코딩</ToolLink>하세요.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="ko">국제화 도메인 이름을 변환</ToolLink>해{" "}
            <C>xn--</C> 형태로 바꾸세요.
          </Item>
          <Item>
            원본 텍스트의{" "}
            <ToolLink id="whitespace-remover" locale="ko">공백을 정리</ToolLink>하세요.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "URL 슬러그란 무엇인가요?",
      answer:
        "슬러그는 페이지를 가리키는 URL의 읽기 쉬운 부분입니다. 예를 들어 example.com/blog/hello-world의 hello-world가 슬러그입니다. 보통 소문자, 숫자, 하이픈만 들어 있습니다.",
    },
    {
      question: "슬러그에는 하이픈과 언더스코어 중 무엇을 써야 하나요?",
      answer:
        "하이픈입니다. Google은 URL에서 단어를 구분할 때 언더스코어보다 하이픈을 권장합니다. 이 도구는 기본으로 대시를 쓰며, URL이 아닌 식별자를 위해 언더스코어 옵션도 제공합니다.",
    },
    {
      question: "악센트 문자는 어떻게 처리되나요?",
      answer:
        "특수 문자 음역을 켜면 Unicode 분해를 통해 악센트가 제거되므로 é는 e, ő는 o, İ는 I가 됩니다. 분해되지 않는 글자는 작은 표를 사용하며, 예를 들어 ß는 ss, ł은 l이 됩니다. 라틴 문자가 아닌 문자 체계는 제거됩니다.",
    },
    {
      question: "슬러그가 비어 있는 이유는 무엇인가요?",
      answer:
        "ASCII 글자, 숫자, 공백, 하이픈, 언더스코어가 아닌 것은 모두 제거됩니다. 키릴 문자, 한자 등 라틴 문자가 아닌 문자 체계로만 쓰였거나 기호로만 이루어진 제목은 아무것도 남기지 않습니다.",
    },
  ],
};
