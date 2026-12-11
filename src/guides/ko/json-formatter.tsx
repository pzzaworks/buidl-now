import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "온라인 JSON 포매터 및 검증기",
  features: [
    "2칸 들여쓰기로 JSON 보기 좋게 출력",
    "JSON을 한 줄로 압축",
    "JSON을 검증하고 파서의 오류 메시지 표시",
    "숫자, 문자열 이스케이프, 키 순서를 작성한 그대로 유지",
    "클릭 한 번으로 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="JSON 포맷, 압축, 검증">
        <P>
          <strong>JSON 입력</strong>에 JSON을 붙여 넣고 <strong>포맷 (Pretty)</strong>을 누르면
          단계마다 공백 2칸으로 들여쓰고, <strong>압축</strong>을 누르면 불필요한 공백 없이 한 줄로
          만듭니다. 두 버튼 모두 먼저 검증을 합니다. 유효한 입력이면 <strong>유효한 JSON</strong>과
          함께 복사 버튼이 달린 결과가 표시됩니다. 유효하지 않은 입력이면{" "}
          <strong>유효하지 않은 JSON:</strong> 뒤에 브라우저 자체 파서의 메시지가 표시되므로, 무엇이
          어디서 잘못되었는지 알 수 있습니다.
        </P>
        <P>
          검증에는 JSON 표준(<Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>)을
          따르는 브라우저 내장 <C>JSON.parse</C>를 사용합니다. 출력은 파싱된 값이 아니라 원래
          텍스트로부터 만들어지므로, 숫자, <C>é</C> 같은 문자열 이스케이프, 키 순서가 작성한 그대로
          나옵니다. 이는 큰 정수에서 중요합니다. 파싱 후 다시 문자열로 바꾸는 왕복 과정을 거치면{" "}
          <C>9007199254740993</C>이 <C>9007199254740992</C>로 바뀌기 때문입니다.
        </P>
        <Pre label="포맷 (Pretty)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="흔한 JSON 오류와 해결 방법">
        <P>
          유효하지 않은 JSON은 대부분 JavaScript 객체 문법으로 작성했거나 워드 프로세서를 거친
          텍스트에서 비롯됩니다. 아래 메시지는 Chromium 기반 브라우저와 Node.js(둘 다 V8 엔진 사용)가
          각 예시에 대해 출력하는 것입니다. Firefox와 Safari는 다르게 표현하며 브라우저 버전에 따라
          문구가 바뀔 수 있지만, 원인은 같습니다.
        </P>
        <Table
          caption="흔한 JSON 오류, V8 메시지, 해결 방법"
          head={["문제", "유효하지 않은 입력", "메시지 (Chromium, Node.js)", "해결 방법"]}
          rows={[
            [
              "끝에 붙은 쉼표",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "마지막 항목 뒤의 쉼표를 삭제",
            ],
            [
              "작은따옴표",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "키와 문자열에 큰따옴표 사용",
            ],
            [
              "따옴표 없는 키",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "모든 키를 따옴표로 감싸기: \"name\"",
            ],
            [
              "주석",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "// 및 /* */ 주석 제거 (JSON에는 주석이 없음)",
            ],
            [
              "NaN 또는 undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "null, 숫자 또는 문자열 사용",
            ],
            [
              "둥근 따옴표",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "둥근 따옴표를 곧은 큰따옴표로 교체",
            ],
            [
              "쉼표 누락",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "멤버 사이에 쉼표 추가",
            ],
            [
              "잘린 입력",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "닫는 괄호까지 포함해 응답 전체를 복사",
            ],
            [
              "남는 닫는 중괄호",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "최상위 값 뒤에 오는 내용 제거",
            ],
          ]}
        />
        <P>
          <strong>위치 읽는 법.</strong> position은 0부터 시작하는 문자 인덱스이고 line과 column은
          1부터 세므로, position 29는 30번째 문자입니다. 에디터에서 그 위치로 이동해 바로 앞을
          살펴보세요. 예를 들어 끝에 붙은 쉼표는 그 뒤에 오는 닫는 중괄호 위치에서 보고됩니다.
          이전 버전의 Chrome과 Node.js는{" "}
          <C>{"Unexpected token } in JSON at position 29"}</C> 같은 더 짧은 형식을 사용했습니다.
        </P>
        <P>
          <strong>보이지 않는 문자.</strong> 바이트 순서 표시(BOM)와 함께 저장된 파일은 보이지 않는
          문자 U+FEFF로 시작하며, <C>JSON.parse</C>는 이를 <C>Unexpected token</C>과 아무것도 보이지
          않는 듯한 따옴표와 함께 거부합니다. 첫 문자를 삭제하거나 파일을 BOM 없는 UTF-8로 다시
          저장하세요.
        </P>
      </Section>

      <Section title="보기 좋게 출력과 압축">
        <P>
          보기 좋게 출력하는 것은 사람을 위한 것입니다. API 응답을 검토하거나, 설정을 읽거나, 다른
          사람이 diff할 파일을 커밋할 때 씁니다. 압축은 기계를 위한 것입니다. 문자열 밖의 모든 공백과
          줄 바꿈을 없애므로 페이로드, 픽스처, 환경 변수가 작아지고 값이 한 줄에 유지됩니다. 위
          예시는 압축하면 83자, 보기 좋게 출력하면 113자로, 같은 데이터인데 약 36% 더 깁니다. 중첩이
          깊을수록 차이가 커집니다. 단계마다 그 안의 각 줄에 공백 2칸이 추가되기 때문입니다.
        </P>
        <P>
          두 작업 모두 토큰 사이의 공백만 바꿉니다. 값, 키 순서, 중복 키는 그대로 유지되며, 키
          정렬은 하지 않습니다.
        </P>
      </Section>

      <Section title="API 응답 다루기">
        <List ordered>
          <Item>
            브라우저 개발자 도구에서 Network 탭을 열고, 요청을 선택한 뒤 응답을 복사하세요.
          </Item>
          <Item>
            여기에 붙여 넣고 포맷 (Pretty)을 눌러 내용을 읽거나 파싱에 실패하는 이유를 확인하세요.
          </Item>
          <Item>
            <ToolLink id="json-path" locale="ko">경로로 JSON 조회</ToolLink>로 필요한 필드를 꺼내거나,{" "}
            <ToolLink id="json-to-table" locale="ko">JSON을 표/CSV로 변환</ToolLink>으로 객체 배열을
            표로 보세요.
          </Item>
          <Item>
            다른 시스템에 다른 형식이 필요하면{" "}
            <ToolLink id="json-yaml" locale="ko">JSON을 YAML로 변환</ToolLink>이나{" "}
            <ToolLink id="csv-json" locale="ko">CSV를 JSON으로 변환</ToolLink>으로 변환하세요.
          </Item>
          <Item>
            두 응답 사이에 무엇이 바뀌었는지 보려면 둘 다 포맷한 뒤{" "}
            <ToolLink id="text-comparer" locale="ko">두 JSON 문서를 비교</ToolLink>하세요. 먼저
            포맷하면 양쪽의 레이아웃이 같아져서 실제 변경만 드러납니다.
          </Item>
        </List>
        <P>
          XML을 다루고 있나요? <ToolLink id="xml-formatter" locale="ko">XML 포매터</ToolLink>는 XML을
          들여쓰고 올바른 형식인지 확인합니다.
        </P>
      </Section>

      <Section title="기본적으로 비공개">
        <P>
          포맷과 검증은 브라우저에서 내장 JSON 파서로 실행됩니다. 도구는 입력으로 네트워크 요청을
          보내지 않고, 저장하지 않으며, 저장이나 공유 링크도 없으므로 붙여 넣은 내용이 공개 URL로
          노출되지 않습니다. 따라서 사용 중인 기기를 신뢰할 수 있다면 토큰, 내부 호스트 이름, 고객
          데이터가 담긴 응답에도 사용할 수 있습니다.
        </P>
      </Section>

      <Section title="Web3 개발자를 위한 JSON">
        <P>
          컨트랙트 ABI, 컴파일러 아티팩트, NFT 메타데이터는 모두 JSON입니다. ABI를 포맷해 함수나
          이벤트 시그니처를 찾은 다음, <ToolLink id="abi-encoder" locale="ko">ABI 인코더</ToolLink>로
          호출을 인코딩하거나 디코딩하세요. 토큰 메타데이터의 경우 이 페이지는 문법을 확인하고,{" "}
          <ToolLink id="nft-metadata-validator" locale="ko">NFT 메타데이터 검증기</ToolLink>는 name,
          image, attributes처럼 마켓플레이스가 기대하는 필드를 확인합니다.
        </P>
        <P>
          출력은 모든 숫자를 작성한 그대로 유지하므로, <C>uint256</C> 최댓값이나 wei 단위 잔액 같은
          값은 문자열이 아니라 JSON 숫자로 저장되어 있어도 포맷 후에 한 자리도 바뀌지 않습니다. 다만
          직접 작성하는 코드에서는 주의가 필요합니다. JavaScript의 일반 <C>JSON.parse</C>는 그런
          숫자를 부동소수점 값으로 바꾸므로 2^53을 넘으면 정밀도를 잃습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "온라인에서 JSON을 포맷하려면 어떻게 하나요?",
      answer:
        "JSON을 입력란에 붙여 넣고 포맷 (Pretty)을 누르세요. 도구가 검증한 뒤 2칸 들여쓰기로 출력하므로 바로 복사할 수 있습니다. 한 줄로 만들려면 대신 압축을 누르세요.",
    },
    {
      question: "제 JSON이 유효하지 않은 이유는 무엇인가요?",
      answer:
        "가장 흔한 원인은 끝에 붙은 쉼표, 작은따옴표, 따옴표 없는 키, 주석, NaN이나 undefined 같은 값, 워드 프로세서에서 온 둥근 따옴표, 잘린 입력입니다. 오류 메시지가 문제의 위치를 알려 주므로 그 문자와 바로 앞의 문자를 확인하세요.",
    },
    {
      question: "JSON에서 끝에 붙은 쉼표나 주석을 쓸 수 있나요?",
      answer:
        "아니요. 표준 JSON(RFC 8259)은 둘 다 허용하지 않으며, JSON.parse도 둘 다 거부합니다. JSON5나 JSONC 같은 형식은 이를 받아들이지만 전용 파서가 필요합니다.",
    },
    {
      question: "JSON 포맷과 압축의 차이는 무엇인가요?",
      answer:
        "포맷은 줄 바꿈과 들여쓰기를 추가해 사람이 구조를 읽을 수 있게 합니다. 압축은 문자열 밖의 모든 공백을 없애 데이터를 최대한 작게 만듭니다. 둘 다 값은 그대로 유지합니다.",
    },
    {
      question: "온라인 포매터에 JSON을 붙여 넣어도 안전한가요?",
      answer:
        "이 도구에서는 JSON이 브라우저의 JavaScript로 파싱되고 포맷되며, 서버로 전송되거나 저장되지 않고 공유 링크도 없습니다. 그래도 공용 컴퓨터나 신뢰할 수 없는 컴퓨터에서는 실제 비밀 값을 붙여 넣지 마세요.",
    },
    {
      question: "JSON을 검증하려면 어떻게 하나요?",
      answer:
        "붙여 넣고 포맷 (Pretty) 또는 압축을 누르세요. 유효한 입력이면 유효한 JSON이 표시되고, 유효하지 않은 입력이면 문제의 위치와 함께 파서의 오류 메시지가 표시됩니다. 이 기능은 JSON 문법을 확인하며, JSON Schema를 검사하지는 않습니다.",
    },
  ],
};
