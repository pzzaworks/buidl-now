import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: ".gitignore 생성기",
  features: [
    "언어, 프레임워크, 운영체제, 에디터, 도구용 템플릿 16개",
    "원하는 만큼 템플릿을 하나의 .gitignore로 결합",
    "여러 템플릿에서 반복되는 규칙은 제거",
    "전체 선택과 전체 해제 단축 버튼",
    "각 템플릿에 출처를 알려주는 주석 헤더 유지",
    "클릭 한 번으로 결과 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title=".gitignore 파일 생성하기">
        <P>
          <strong>템플릿 선택</strong>에서 프로젝트에 맞는 템플릿을 체크하고{" "}
          <strong>.gitignore 생성</strong>을 누릅니다. 결과는 <strong>생성된 .gitignore</strong>에
          복사 버튼과 함께 나타납니다. 저장소 루트에 <C>.gitignore</C>라는 이름의 파일로
          저장하세요. 페이지를 열면 Node.js, macOS, VS Code가 체크되어 있어, Mac에서 작업하는
          일반적인 JavaScript 프로젝트를 다룰 수 있습니다.
        </P>
        <P>
          각 템플릿은 <C># Node.js</C> 같은 주석으로 시작하고 템플릿 사이는 빈 줄로 구분되므로,
          각 규칙이 어디서 왔는지 계속 알 수 있습니다. 템플릿은 화면 순서가 아니라 체크한 순서대로
          나타납니다. 전체 해제를 누르고 VS Code, Linux 순으로 체크하면 다음과 같습니다.
        </P>
        <Pre label="생성된 .gitignore">{`
# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*
`}</Pre>
        <P>
          출력은 체크박스를 실시간으로 따라가지 않습니다. 선택을 바꾼 뒤에는 .gitignore 생성을
          다시 누르세요. 아무것도 체크하지 않으면 출력이 지워집니다.
        </P>
      </Section>

      <Section title="사용 가능한 템플릿">
        <Table
          caption="카테고리별 템플릿"
          head={["카테고리", "템플릿"]}
          rows={[
            ["언어", "Node.js, Python, Java, Go, Rust"],
            ["프레임워크", "React, Vue, Next.js"],
            ["OS", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["도구", "Docker, Terraform"],
          ]}
        />
        <P>
          템플릿은 GitHub의{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> 컬렉션의 취지를
          따라 엄선한 짧은 목록이며, 그 컬렉션을 복사한 것은 아닙니다. 다만 무엇을 추적 대상으로
          남길지는 그 컬렉션의 선택을 따릅니다. Rust는 <C>Cargo.lock</C>을 무시하지 않고, Go는{" "}
          <C>vendor/</C>를 무시하지 않습니다. 좋은 조합은 언어 하나, 프레임워크가 있다면 그
          프레임워크, 팀이 쓰는 운영체제와 에디터입니다. OS와 에디터 파일은 전역 ignore 파일(아래
          참고)에도 잘 맞으므로 모든 저장소에 넣어 둘 필요는 없습니다.
        </P>
      </Section>

      <Section title="커밋하기 전에 결과 검토하기">
        <P>
          생성된 파일은 출발점입니다. 일부 규칙은 프로젝트에 맞지 않을 수 있으므로 한 번은 읽어
          보세요.
        </P>
        <List>
          <Item>
            <strong>Rust는 빌드 출력만 무시합니다.</strong> <C>/target/</C>과 <C>/debug/</C>는{" "}
            <C>cargo new</C>가 쓰는 것처럼 저장소 루트에 고정되어 있으므로 <C>src/debug</C> 모듈
            폴더는 걸리지 않습니다. <C>Cargo.lock</C>은 추적 대상으로 남습니다.{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              Cargo FAQ
            </Ext>
            는 애플리케이션뿐 아니라 라이브러리에서도 기본적으로 이 파일을 커밋하라고 권합니다.
            워크스페이스 밖에 있으면서 자체 <C>target</C> 폴더를 가진 크레이트에는 별도의 규칙이
            필요합니다.
          </Item>
          <Item>
            <strong>Docker는 로컬 Compose 오버라이드만 무시합니다</strong>:{" "}
            <C>compose.override.yaml</C>, <C>docker-compose.override.yml</C>, 그리고 각각의{" "}
            <C>.yml</C>/<C>.yaml</C> 짝입니다. Compose는 오버라이드 파일을 <C>compose.yaml</C>에
            자동으로 병합하므로, 개발자별 포트와 마운트를 두는 곳으로 흔히 쓰입니다.{" "}
            <C>compose.yaml</C>이나 <C>docker-compose.yml</C>은 추적 대상으로 남습니다. 팀이 공유
            오버라이드를 커밋한다면 해당 줄을 지우세요.
          </Item>
          <Item>
            <strong>Python은 <C>lib/</C>, <C>build/</C>, <C>dist/</C>를 무시합니다.</strong> 소스
            코드가 <C>lib</C>라는 폴더에 있다면 그 파일들은 아무 경고 없이 Git에서 빠집니다.
          </Item>
          <Item>
            <strong>Java는 <C>*.jar</C>, <C>*.zip</C>, <C>*.tar.gz</C> 같은 아카이브를
            무시하지만</strong>, Gradle 래퍼에 필요한 <C>gradle-wrapper.jar</C>는 다시 포함합니다.
          </Item>
          <Item>
            <strong>겹치는 템플릿은 중복이 제거됩니다.</strong> 앞선 템플릿이 이미 추가한 규칙은
            빠지고, 규칙이 모두 반복된 주석 블록도 빠집니다. 각 템플릿의 <C># Name</C> 헤더는
            유지됩니다. 전체 선택을 하면 <C>.idea/</C>, <C>/build</C>, <C>.DS_Store</C>,{" "}
            <C>*~</C>가 각각 한 번씩만 나타납니다. Git은 마지막으로 일치하는 규칙을 적용하므로, 두
            사본 사이에 같은 파일과 일치할 수 있는 <C>!</C> 규칙이 있으면 반복된 규칙을 남깁니다.
            Vue 다음에 VS Code를 고르면 <C>.vscode/*</C>와 <C>!.vscode/extensions.json</C>이 모두
            두 번씩 나타나며, 결과는 모든 줄을 남겼을 때와 같습니다.
          </Item>
        </List>
        <P>
          Node.js와 Python 템플릿은 <C>.env</C> 파일을 무시하고, Node.js는 <C>.env.local</C>과
          환경별 <C>.local</C> 변형도 무시합니다. 이 줄들은 남겨 두세요. 자격 증명이 히스토리에
          들어가는 것을 막아 줍니다. <C>.env.example</C> 같은 템플릿을 공유한다면 이 패턴에
          일치하지 않으므로 커밋됩니다.
        </P>
      </Section>

      <Section title=".gitignore 패턴의 동작 방식">
        <P>
          규칙은{" "}
          <Ext href="https://git-scm.com/docs/gitignore">gitignore 문서</Ext>에 정의되어
          있습니다. 생성된 파일에서 만나게 될 패턴은 다음과 같습니다.
        </P>
        <Table
          caption="gitignore 패턴 문법"
          head={["패턴", "의미", "템플릿 속 예시"]}
          rows={[
            [<C key="p">*</C>, "/를 제외한 모든 문자", <C key="e">*.log</C>],
            [<C key="p">**</C>, "임의 개수의 디렉터리", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "/를 제외한 정확히 한 문자", "없음. log?.txt 같은 이름에 유용"],
            [<C key="p">[abc]</C>, "집합이나 범위에 속한 한 문자", <C key="e">*.py[cod]</C>],
            ["끝의 /", "디렉터리에만 일치", <C key="e">node_modules/</C>],
            ["앞의 /", ".gitignore가 있는 폴더에 고정", <C key="e">/build</C>],
            [<C key="p">!</C>, "앞선 규칙이 제외한 파일을 다시 포함", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "주석 줄", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          <C>!</C> 규칙은 상위 디렉터리가 무시된 파일을 되살릴 수 없습니다. Git은 제외된 디렉터리
          안을 아예 들여다보지 않기 때문입니다. 그래서 VS Code 템플릿은 <C>.vscode/</C>(폴더)가
          아니라 <C>.vscode/*</C>(내용)를 무시합니다. 그래야 공유 설정 파일을 다시 포함할 수
          있습니다.
        </P>
      </Section>

      <Section title="이미 추적 중인 파일">
        <P>
          <C>.gitignore</C>는 추적되지 않는 파일에만 영향을 줍니다. 규칙을 추가하기 전에 커밋된
          파일은 Git이 계속 추적합니다. 디스크에는 남겨 둔 채 인덱스에서 제거한 다음 커밋하세요.
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          그 파일에 비밀 값이 들어 있었다면 지금 제거해도 히스토리에서는 사라지지 않으므로, 비밀
          값을 교체하세요. 어떤 저장소에도 들어가면 안 되는 개인 파일은{" "}
          <C>git config --global core.excludesFile ~/.gitignore_global</C>로 전역 ignore 파일을
          설정하고, 한 저장소에서 나만 필요한 규칙은 <C>.git/info/exclude</C>를 사용하세요.
        </P>
      </Section>

      <Section title="비공개, 오프라인">
        <P>
          템플릿은 페이지에 함께 포함되어 있고 브라우저에서 JavaScript로 결합됩니다. 선택한 내용은
          어떤 것도 서버로 전송되지 않습니다. 새 저장소를 준비하는 중이라면{" "}
          <ToolLink id="readme-generator" locale="ko">README 생성기</ToolLink>와{" "}
          <ToolLink id="license-generator" locale="ko">LICENSE 파일 생성기</ToolLink>도 필요할 수
          있습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: ".gitignore 파일은 어떻게 만드나요?",
      answer:
        "사용하는 언어, 프레임워크, 운영체제, 에디터에 맞는 템플릿을 체크하고 .gitignore 생성을 누른 뒤, 결과를 복사해 저장소 루트에 .gitignore로 저장하세요.",
    },
    {
      question: ".gitignore에 추가했는데 왜 파일이 계속 추적되나요?",
      answer:
        ".gitignore는 추적되지 않는 파일에만 적용됩니다. 파일에는 git rm --cached를(폴더에는 git rm -r --cached를) 실행하고 커밋하세요. 파일은 디스크에 남지만 Git은 더 이상 추적하지 않습니다.",
    },
    {
      question: ".env 파일을 커밋해야 하나요?",
      answer:
        "아니요. 보통 자격 증명이 들어 있습니다. Node.js와 Python 템플릿은 .env를 무시하고, Node.js는 .env.local과 그 변형도 무시합니다. 대신 더미 값을 넣은 .env.example을 커밋하세요.",
    },
    {
      question: "여러 템플릿을 결합할 수 있나요?",
      answer:
        "네. 필요한 만큼 체크하세요. 템플릿은 체크한 순서대로 각자의 주석 헤더와 함께 합쳐지며, 앞선 템플릿이 이미 추가한 규칙은 그 사이의 부정 규칙 때문에 반복이 의미를 갖는 경우가 아니면 빠집니다.",
    },
  ],
};
