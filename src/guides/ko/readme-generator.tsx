import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "README.md 파일을 만드는 README 생성기",
  features: [
    "세 가지 템플릿 스타일: 최소, 표준, 상세",
    "프로젝트 이름, 작성자, 설명, 기능 목록 필드",
    "직접 지정하는 설치 명령어와 사용 명령어",
    "라이선스 선택: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, ISC, Unlicense",
    "상세 스타일의 목차와 라이선스 배지",
    "클릭 한 번으로 Markdown 복사",
  ],
  body: (
    <>
      <Section title="README.md 생성하기">
        <P>
          <strong>템플릿 스타일</strong>을 고르고 필드를 채운 뒤 <strong>README 생성</strong>을
          누르세요. Markdown이 <strong>생성된 README.md</strong>에 복사 버튼과 함께 표시되며, 이를
          저장소 루트에 <C>README.md</C>로 저장하면 됩니다. 필수 필드는{" "}
          <strong>프로젝트 이름</strong>뿐입니다. 이 필드가 비어 있으면 README 생성을 눌러도 파일이
          만들어지지 않고 출력이 비워집니다.
        </P>
        <P>
          <strong>설치 명령어</strong>와 <strong>사용 명령어</strong>는 <C>npm install</C>과{" "}
          <C>npm start</C>로 시작하고, <strong>라이선스</strong>는 MIT로 시작합니다.{" "}
          <strong>기능</strong>에는 한 줄에 기능 하나씩 입력하세요. 각 줄은 Markdown 글머리 기호
          항목이 되며, 앞뒤 공백은 잘리고 빈 줄은 건너뜁니다. 아래는 작은 인덱서에 최소 스타일을
          적용한 예입니다.
        </P>
        <Pre label="최소">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          출력은 스냅숏입니다. 스타일을 바꾸거나 필드를 수정해도 README 생성을 다시 누르기 전까지는
          바뀌지 않습니다. <strong>초기화</strong>는 필드를 기본값으로 되돌리고 출력을 비우지만,
          선택한 스타일은 유지합니다.
        </P>
      </Section>

      <Section title="최소, 표준, 상세">
        <Table
          caption="템플릿 스타일별 섹션"
          head={["스타일", "제목과 설명 뒤에 오는 섹션", "작성자와 기능 사용 여부"]}
          rows={[
            ["최소", "Installation, Usage, License", "아니요"],
            ["표준", "Features, Installation, Usage, Contributing, License, Author", "예"],
            [
              "상세",
              "라이선스 배지, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "예",
            ],
          ]}
        />
        <P>
          최소는 스크립트와 작은 패키지에 알맞습니다. 표준은 대부분의 오픈 소스 프로젝트에 무난한
          기본값입니다. 상세는 완전한 뼈대로, 프로젝트 이름으로 만든 clone 및 <C>cd</C> 단계(소문자로
          바꾸고 공백을 하이픈으로 바꾸므로 &quot;Transfer Indexer&quot;는{" "}
          <C>transfer-indexer</C>가 됩니다), 각 제목으로 연결되는 Table of Contents, 번호가 붙은
          기여 절차를 추가합니다.
        </P>
      </Section>

      <Section title="바꿔야 할 자리 표시자">
        <P>
          표준과 상세 스타일은 구조가 완성되도록 빈 곳을 예시 텍스트로 채웁니다. 게시하기 전에
          출력에서 다음 항목을 찾아보세요.
        </P>
        <List>
          <Item>
            기능 필드가 비어 있으면 <C>- Feature 1</C>, <C>- Feature 2</C>, <C>- Feature 3</C>가,
            작성자가 비어 있으면 <C>Your Name</C>이 들어갑니다.
          </Item>
          <Item>
            상세 스타일에서는 clone URL의 <C>github.com/username/...</C>, GitHub와 Twitter 핸들{" "}
            <C>@username</C>, 사전 요구 사항 <C>Node.js &gt;= 18.0.0</C>과{" "}
            <C>npm &gt;= 9.0.0</C>, 예시 <C>.env</C> 변수, 예시 엔드포인트{" "}
            <C>GET /api/example</C>이 들어갑니다. 해당하지 않는 섹션은 삭제하세요. HTTP API가 없는
            라이브러리에는 API Reference가 필요 없습니다.
          </Item>
          <Item>
            Testing 섹션은 설치 명령어와 사용 명령어가 무엇이든 항상 <C>npm test</C>라고 씁니다.
          </Item>
        </List>
        <P>
          필드 값은 이스케이프 없이 입력한 그대로 삽입되므로, 설명에 쓴 Markdown(링크,{" "}
          <C>**bold**</C>, 인라인 코드)은 README를 볼 때 렌더링됩니다. 유용하긴 하지만, 줄 맨 앞에
          무심코 쓴 <C>#</C>이나 <C>*</C>는 제목이나 글머리 기호 항목으로 바뀝니다.
        </P>
      </Section>

      <Section title="상세 스타일의 라이선스 배지">
        <P>
          상세 스타일은 라이선스 이름으로 만든{" "}
          <Ext href="https://shields.io/badges/static-badge">Shields.io 정적 배지</Ext>로
          시작합니다.
        </P>
        <Pre label="Apache 2.0 선택 시">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields는 경로를 하이픈 하나로 구분된 <C>label-message-color</C>로 읽으므로, 라이선스
          이름 안의 하이픈은 <C>--</C>로 써야 합니다(밑줄은 <C>__</C>). 생성기가 이를 대신 처리해
          줍니다. <C>Apache-2.0</C>은 <C>Apache--2.0</C>이 되고 <C>BSD-3-Clause</C>는{" "}
          <C>BSD--3--Clause</C>가 되며, 배지에는 여전히 &quot;license: Apache-2.0&quot;으로
          표시됩니다. MIT, ISC, Unlicense에는 하이픈이 없으므로 그대로 쓰입니다.
        </P>
      </Section>

      <Section title="유용한 README의 조건">
        <P>
          GitHub는 저장소 페이지에 README를 보여 주며,{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            README가 다뤄야 할 내용을 설명합니다
          </Ext>
          . 프로젝트가 무엇을 하는지, 왜 유용한지, 어떻게 시작하는지, 어디서 도움을 받는지, 누가
          관리하는지입니다. 생성된 섹션은 이 목록에 대응합니다. 템플릿이 알 수 없어서 직접 추가해야
          할 것도 몇 가지 있습니다. 실제 출력의 한 줄짜리 예시, 지원하는 버전이나 체인, 프로젝트의
          현재 상태입니다.
        </P>
        <P>
          파일은 <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>이며,{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext>에 표와 펜스 코드 블록을
          더한 형식입니다. 푸시하기 전에 어떻게 렌더링되는지 보려면{" "}
          <ToolLink id="markdown-preview" locale="ko">Markdown 미리보기</ToolLink>에 붙여 넣거나{" "}
          <ToolLink id="markdown-html" locale="ko">Markdown을 HTML로 변환</ToolLink>으로 HTML로
          바꿔 보세요.
        </P>
      </Section>

      <Section title="LICENSE 및 .gitignore와 함께 쓰기">
        <P>
          README는 라이선스 이름만 밝힙니다. 법적 문구는 별도의 <C>LICENSE</C> 파일에 들어가야 하며,
          상세 스타일은 이미 이 파일로 링크합니다.{" "}
          <ToolLink id="license-generator" locale="ko">라이선스 생성기</ToolLink>로 만드세요. 새
          저장소라면 <ToolLink id="gitignore-generator" locale="ko">.gitignore 생성기</ToolLink>가
          대부분의 프로젝트가 처음에 갖추는 세 번째 파일을 담당합니다.
        </P>
        <P>
          모든 것은 브라우저 안의 JavaScript로 생성됩니다. 입력한 프로젝트 정보는 서버로 전송되거나
          저장되지 않으며, 탭을 닫으면 사라집니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "README.md 파일은 어떻게 만드나요?",
      answer:
        "템플릿 스타일을 고르고, 최소한 프로젝트 이름을 입력한 뒤 설명, 기능, 명령어를 추가하고 README 생성을 누르세요. Markdown을 복사해 저장소 루트에 README.md로 저장하면 됩니다.",
    },
    {
      question: "어떤 README 스타일을 골라야 하나요?",
      answer:
        "최소는 설치, 사용법, 라이선스만 제공합니다. 표준은 기능, 기여, 작성자 섹션을 추가합니다. 상세는 배지, 목차, 사전 요구 사항, 설정, API 레퍼런스, 테스트를 추가하며, 바꿔야 할 자리 표시자 텍스트가 들어 있습니다.",
    },
    {
      question: "배지 URL에 왜 Apache--2.0이 들어 있나요?",
      answer:
        "Shields.io는 배지의 레이블, 메시지, 색상을 하이픈 하나로 구분하므로, 라이선스 이름 안의 하이픈은 두 번 써야 합니다. 생성기는 Apache-2.0을 Apache--2.0으로, GPL-3.0을 GPL--3.0으로, BSD-3-Clause를 BSD--3--Clause로 쓰며, 배지에는 하이픈 하나로 된 이름이 표시됩니다.",
    },
    {
      question: "README 생성기가 LICENSE 파일도 만드나요?",
      answer:
        "아니요. README에서 라이선스를 언급할 뿐입니다. LICENSE 파일 자체는 라이선스 생성기로 만드세요.",
    },
  ],
};
