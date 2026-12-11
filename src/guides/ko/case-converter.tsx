import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "대소문자 변환기: camelCase, snake_case, kebab-case 등",
  features: [
    "8가지 케이스 스타일을 한 번에: 대문자(UPPERCASE), 소문자(lowercase), 타이틀 케이스(Title Case), camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE",
    "공백, 밑줄, 하이픈, camelCase 경계, 약어에서 단어 분리",
    "여러 줄 입력을 줄 단위로 변환",
    "입력하는 즉시 실시간 변환",
    "클릭 한 번으로 각 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="텍스트를 원하는 케이스로 변환">
        <P>
          <strong>입력 텍스트</strong>에 입력하거나 붙여 넣으면 <strong>변환</strong> 아래의 결과
          8개가 입력하는 즉시 모두 갱신됩니다. 결과마다 복사 버튼이 따로 있으므로, 먼저 모드를 고를
          필요 없이 필요한 결과만 가져가면 됩니다.
        </P>
        <Table
          caption="user profile data의 모든 변환 결과"
          head={["스타일", "user profile data의 결과", "주로 쓰이는 곳"]}
          rows={[
            ["대문자", <C key="r">USER PROFILE DATA</C>, "제목, 레이블"],
            ["소문자", <C key="r">user profile data</C>, "비교 전 텍스트 정규화"],
            ["타이틀 케이스", <C key="r">User Profile Data</C>, "제목, 메뉴 항목"],
            ["camelCase", <C key="r">userProfileData</C>, "JavaScript와 Solidity의 변수와 함수"],
            ["PascalCase", <C key="r">UserProfileData</C>, "클래스, 타입, React 컴포넌트, Solidity 컨트랙트"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python, Rust, SQL 열"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URL, CSS 클래스, 파일 이름, CLI 플래그"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "상수, 환경 변수"],
          ]}
        />
      </Section>

      <Section title="두 종류의 변환">
        <P>처음 세 결과는 대소문자만 바꾸고 텍스트의 나머지는 그대로 둡니다.</P>
        <List>
          <Item>
            <strong>대문자</strong>와 <strong>소문자</strong>는 모든 글자를 바꾸되 공백, 문장 부호,
            구분자는 유지하므로 <C>user_id-v2 field</C>는 <C>USER_ID-V2 FIELD</C>가 됩니다.
          </Item>
          <Item>
            <strong>타이틀 케이스</strong>는 텍스트를 소문자로 바꾼 다음 공백으로 구분된 각 단어의 첫
            글자를 대문자로 바꾸며, 공백은 그대로 둡니다. &quot;of&quot;나 &quot;the&quot; 같은 짧은
            단어를 포함해 모든 단어를 대문자로 시작하고, 밑줄이나 하이픈에서는 단어를 나누지
            않습니다. <C>user_id-v2 field</C>는 <C>User_id-v2 Field</C>가 됩니다.
          </Item>
        </List>
        <P>
          나머지 다섯 개는 식별자 스타일입니다. 먼저 텍스트를 단어로 나눈 다음, 스타일마다 정해진
          규칙으로 단어를 이어 붙입니다. 단어 경계는 공백, 밑줄(<C>_</C>), 하이픈(<C>-</C>), 소문자나
          숫자 뒤에 대문자가 오는 곳, 그리고 연속된 대문자 뒤에 대문자로 시작하는 단어가 이어질 때 그
          대문자 묶음이 끝나는 곳에서 찾습니다. 그래서 <C>user_id-v2 field</C>는{" "}
          <C>userIdV2Field</C>, <C>user_id_v2_field</C>, <C>user-id-v2-field</C>가 되고,{" "}
          <C>HELLO_WORLD</C>는 <C>helloWorld</C>가 됩니다. 덕분에 Solidity의 <C>balanceOf</C>를
          Python 스타일의 <C>balance_of</C>로 바꾸는 것처럼 언어 간에 이름을 옮길 때 편리합니다.
        </P>
      </Section>

      <Section title="약어, 숫자, 문장 부호">
        <P>
          약어와 숫자는 대부분의 명명 라이브러리와 같은 방식으로 나뉩니다. 약어는 한 단어가 되므로
          camelCase와 PascalCase에서는 대문자 하나로 쓰입니다.
        </P>
        <Table
          caption="약어, 숫자, 문장 부호가 나뉘는 방식"
          head={["입력", "camelCase", "snake_case", "이유"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "끝에 오는 약어는 한 단어가 됨"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "마찬가지로 약어는 첫 글자 이후 소문자가 됨"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "연속된 대문자는 다음 대문자 시작 단어 앞에서 끝남"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "약어가 중간에 있어도 마찬가지"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "숫자 뒤에 대문자가 오면 새 단어 시작"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "글자 뒤의 숫자는 같은 단어에 남음"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "점은 구분자가 아님"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "아포스트로피는 유지됨"],
          ]}
        />
        <P>
          점과 아포스트로피는 구분자가 아닙니다. 단어를 나누어야 한다면 먼저 공백으로 바꾸세요.
          타이틀 케이스는 각 단어의 나머지 글자를 소문자로 바꾸므로 <C>getUserID</C>는{" "}
          <C>Getuserid</C>가 되고 <C>iPhone 15 pro</C>는 <C>Iphone 15 Pro</C>가 됩니다.
        </P>
        <P>
          도구가 JavaScript의 유니코드 인식 대소문자 함수를 쓰기 때문에 악센트 문자도 동작합니다.{" "}
          <C>café au lait</C>는 <C>caféAuLait</C>와 <C>CAFÉ_AU_LAIT</C>가 됩니다. 대소문자 경계는
          어떤 문자 체계의 글자에서도 동작하므로 <C>étatCivil</C>은 <C>état_civil</C>이 됩니다.
        </P>
        <P>
          여러 줄 입력은 줄 단위로 변환되고 결과에도 줄 바꿈이 유지되므로, 이름 목록을 붙여 넣어 한
          번에 모두 변환할 수 있습니다. 빈 줄은 빈 줄로 남습니다. <C>user id</C>,{" "}
          <C>XMLHttpRequest</C>, <C>balanceOf</C> 세 줄은 snake_case에서 <C>user_id</C>,{" "}
          <C>xml_http_request</C>, <C>balance_of</C>가 되며, 여전히 한 줄에 하나씩입니다.
        </P>
      </Section>

      <Section title="언어별 명명 규칙">
        <P>
          대부분의 스타일 가이드는 프로젝트별이 아니라 이름의 종류별로 케이스를 정합니다. 알아 둘 만한
          두 가지가 있습니다.{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            Solidity 스타일 가이드
          </Ext>
          는 컨트랙트, 이벤트, 구조체에 CapWords(PascalCase)를, 함수와 변수에 mixedCase(camelCase)를,
          상수에 UPPER_CASE_WITH_UNDERSCORES를 씁니다.{" "}
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext>은 Python의
          함수와 변수에 snake_case를, 클래스에 CapWords를 씁니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          모든 변환은 브라우저에서 처리되는 문자열 연산입니다. 도구는 입력한 텍스트로 네트워크 요청을
          보내지 않으며 저장하지도 않습니다.
        </P>
      </Section>

      <Section title="관련 도구">
        <List>
          <Item>
            <ToolLink id="slug-generator" locale="ko">슬러그 생성기</ToolLink>로 제목에서 URL에
            안전한 슬러그를 만드세요.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="ko">텍스트 분석기</ToolLink>로 단어 수와 글자 수를
            세어 보세요.
          </Item>
          <Item>
            이름을 바꾼 Solidity 함수의 셀렉터는{" "}
            <ToolLink id="function-selector" locale="ko">함수 셀렉터</ToolLink> 도구로 구하세요.
            함수 이름의 대소문자를 바꾸면 셀렉터도 바뀝니다.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "camelCase를 snake_case로 변환하려면 어떻게 하나요?",
      answer:
        "이름을 입력 텍스트에 붙여 넣고 snake_case 결과를 복사하세요. 도구는 소문자 뒤에 대문자가 오는 곳에서 단어를 나누므로 balanceOf는 balance_of가 됩니다.",
    },
    {
      question: "camelCase와 PascalCase의 차이는 무엇인가요?",
      answer:
        "둘 다 구분자 없이 단어를 이어 붙이고 각 단어를 대문자로 시작합니다. camelCase는 첫 단어를 소문자로 두고(userProfileData), PascalCase는 첫 단어도 대문자로 시작합니다(UserProfileData).",
    },
    {
      question: "XMLHttpRequest 같은 약어는 어떻게 나뉘나요?",
      answer:
        "연속된 대문자는 한 단어이며, 마지막 대문자가 소문자 단어의 시작일 때는 그 대문자 앞에서 끝납니다. XMLHttpRequest는 snake_case에서 xml_http_request, camelCase에서 xmlHttpRequest가 되고, getUserID는 get_user_id가 됩니다.",
    },
    {
      question: "타이틀 케이스는 AP나 Chicago 규칙을 따르나요?",
      answer:
        "아니요. 짧은 단어를 포함해 공백으로 구분된 모든 단어의 첫 글자를 대문자로 바꾸고, 각 단어의 나머지 글자는 소문자로 바꿉니다.",
    },
  ],
};
