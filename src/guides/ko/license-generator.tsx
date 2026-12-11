import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "오픈 소스 라이선스 생성기",
  features: [
    "8가지 라이선스: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense, MPL 2.0",
    "라이선스별 허가 사항, 조건, 제한 사항 요약",
    "gnu.org, mozilla.org, apache.org, GitHub 템플릿에서 가져온 원문 그대로의 전체 라이선스 텍스트",
    "각 라이선스가 요구하는 위치에 연도와 저작권자 입력",
    "Apache 2.0, GPL 3.0, MPL 2.0용 파일별 고지문",
    "클릭 한 번으로 LICENSE 텍스트 복사",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title="LICENSE 파일 생성하기">
        <P>
          <strong>라이선스 선택</strong>에서 라이선스를 고르고, <strong>연도</strong>(기본값은 올해)를
          확인한 뒤 <strong>작성자 / 저작권자</strong>를 입력하고 <strong>라이선스 생성</strong>을
          누르세요. 텍스트가 복사 버튼과 함께 <strong>생성된 LICENSE</strong>에 나타납니다. GitHub와
          패키지 레지스트리가 찾는 위치인 저장소 루트에 <C>LICENSE</C>(또는 <C>LICENSE.md</C>,{" "}
          <C>LICENSE.txt</C>)로 저장하세요.
        </P>
        <Pre label="MIT License의 첫 줄">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          모든 라이선스는 배포처가 배포하는 그대로의 전체 텍스트이며 줄 바꿈으로 끝나므로, GitHub와
          라이선스 스캐너가 인식할 수 있습니다. 두 필드 모두 입력한 그대로 삽입되므로{" "}
          <C>2019-2024</C> 같은 범위를 쓰면 <C>Copyright (c) 2019-2024 Example Labs</C>가 됩니다.
          작성자를 비워 두면 텍스트에 <C>[Author Name]</C>이 들어가고, 연도를 비워 두면 올해로
          대체됩니다. 라이선스나 필드를 바꿔도 이미 생성한 텍스트는 갱신되지 않으므로 라이선스 생성을
          다시 누르세요. <strong>초기화</strong>는 MIT, 올해, 빈 작성자로 되돌립니다.
        </P>
      </Section>

      <Section title="라이선스 비교">
        <P>
          필드 위쪽에서 도구는 선택한 라이선스를 <strong>허가 사항</strong>, <strong>조건</strong>,{" "}
          <strong>제한 사항</strong> 세 목록으로 요약합니다. 같은 데이터를 나란히 놓으면 다음과
          같습니다.
        </P>
        <Table
          caption="제공되는 라이선스와 주요 조건"
          head={["라이선스", "SPDX ID", "유형", "조건", "특허권 부여"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "허용형", "라이선스 및 저작권 고지 유지", "아니요"],
            ["ISC License", <C key="s">ISC</C>, "허용형", "라이선스 및 저작권 고지 유지", "아니요"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "허용형", "라이선스 및 저작권 고지 유지", "아니요"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "허용형", "2-Clause와 같고, 추가로 이름을 이용한 보증 금지", "아니요"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "허용형", "고지 유지, 변경 사항 명시", "예"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "약한 카피레프트 (파일 단위)", "변경한 파일을 MPL로 공개", "예"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "강한 카피레프트", "전체 소스를 GPL로 공개, 변경 사항 명시", "예"],
            ["The Unlicense", <C key="s">Unlicense</C>, "퍼블릭 도메인 헌정", "없음", "아니요"],
          ]}
        />
        <P>
          목록의 모든 라이선스는 보증과 책임을 부인합니다. Apache 2.0과 MPL 2.0은 상표 사용도 제한
          사항으로 명시합니다. 라이선스는 코드에 적용될 뿐, 프로젝트 이름이나 로고에는 적용되지
          않습니다. 정확한 조건은{" "}
          <Ext href="https://spdx.org/licenses/">SPDX License List</Ext>나{" "}
          <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext>에서 전문을 읽어
          보세요. <Ext href="https://choosealicense.com/">choosealicense.com</Ext>은 장단점을 쉬운
          말로 설명합니다.
        </P>
      </Section>

      <Section title="연도와 작성자가 들어가는 위치">
        <P>
          텍스트는 배포처에서 가져왔습니다.{" "}
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>,{" "}
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>,{" "}
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>
          , 그리고 짧은 라이선스는 GitHub가{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext>에서 쓰는 템플릿입니다. 그
          템플릿이 표시한 필드만 채우며, 그 밖에는 아무것도 바꾸지 않습니다.
        </P>
        <List>
          <Item>
            <strong>MIT, ISC, BSD 2-Clause, BSD 3-Clause</strong>는 맨 위 근처에 저작권 줄이 있으며,
            여기에 연도와 작성자가 들어갑니다.
          </Item>
          <Item>
            <strong>Apache 2.0</strong>은 부록 &quot;How to apply the Apache License to your
            work&quot;를 포함한 전문입니다. 부록은 <C>[yyyy]</C>와 <C>[name of copyright owner]</C>{" "}
            필드를 바꾸라고 하므로, GitHub와 마찬가지로 여기에 연도와 작성자가 들어갑니다.
          </Item>
          <Item>
            <strong>GPL 3.0과 MPL 2.0</strong>은 변경 없이 배포해야 하므로 연도와 작성자를 본문에 쓰지
            않습니다. 이 값들은 라이선스 텍스트 아래의 고지문에 들어갑니다.
          </Item>
          <Item>
            <strong>The Unlicense</strong>에는 저작권 줄이 아예 없습니다.
          </Item>
        </List>
        <P>
          Apache 2.0, GPL 3.0, MPL 2.0의 경우 두 번째 상자인{" "}
          <strong>각 소스 파일 맨 위에 넣을 고지문</strong>에, 라이선스 자체가 모든 소스 파일 시작
          부분의 주석에 넣으라고 요구하는 고지문이 담깁니다. 라이선스 자체의 부록(MPL은 Exhibit A)에서
          복사한 것이며, 연도와 이름이 채워져 있습니다. GPL 3.0의 경우 첫 줄은 여전히 프로그램 이름과
          한 줄 설명을 적으라는 라이선스의 안내 문구이므로, 직접 작성한 내용으로 바꾸세요.
        </P>
        <Pre label="GPL 3.0 고지문의 첫 줄">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="MPL 2.0 고지문">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          MPL의 Exhibit A에는 자체 저작권 줄이 없지만 &quot;additional accurate notices of copyright
          ownership&quot;(저작권 소유에 관한 정확한 추가 고지)를 허용하며, 첫 줄은 여기에서
          나옵니다.
        </P>
      </Section>

      <Section title="자주 헷갈리는 세부 사항">
        <List>
          <Item>
            <strong>저작권 줄은 라이선스마다 다릅니다.</strong> MIT와 ISC는{" "}
            <C>Copyright (c) 2024 Example Labs</C>로 쓰고, 두 BSD 변형은 쉼표를 넣어{" "}
            <C>Copyright (c) 2024, Example Labs</C>로 쓰며, Apache는{" "}
            <C>Copyright 2024 Example Labs</C>로, GPL 고지문은 공백 두 칸을 넣어{" "}
            <C>Copyright (C) 2024  Example Labs</C>로 씁니다. 라이선스가 쓰는 형식을 그대로
            유지하세요.
          </Item>
          <Item>
            <strong>The Unlicense는 연도와 작성자를 무시합니다.</strong> 저작물을 퍼블릭 도메인에
            헌정하므로 채울 저작권 줄이 없습니다. 일부 법역에서는 퍼블릭 도메인 헌정을 인정하지
            않으므로, 이것이 중요하다면 MIT나{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext>가 흔히 쓰이는
            대안입니다.
          </Item>
          <Item>
            <strong>저작권자는 누구인가요?</strong> 코드를 소유한 개인이나 조직을 쓰세요. 고용주를
            위해 한 작업은 대개 고용주에게 귀속됩니다.
          </Item>
          <Item>
            <strong>나중에 라이선스를 바꾸려면</strong> 코드에 저작권을 가진 모든 사람의 동의가
            필요하며, 기여자가 늘어날수록 어려워집니다. 외부 기여를 받기 전에 정하세요.
          </Item>
        </List>
        <P>
          이 페이지는 라이선스 텍스트를 생성할 뿐이며 법률 자문이 아닙니다. 상업용 코드나 회사 소유
          코드라면 법률 문제를 담당하는 사람에게 확인하세요.
        </P>
      </Section>

      <Section title="프로젝트에 라이선스 선언하기">
        <P>
          LICENSE 파일 외에도 패키지 매니저와 스캐너는{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">SPDX 식별자</Ext>를 읽습니다. 위
          표의 ID를 사용하세요.
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="소스 파일 헤더 (Solidity, JavaScript, Rust...)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          Solidity 컴파일러는 소스 파일에 <C>SPDX-License-Identifier</C> 주석이 없으면 경고하므로,
          스마트 컨트랙트 저장소는 보통 모든 <C>.sol</C> 파일의 첫 줄에 이를 넣습니다. README에도
          라이선스를 언급하세요. <ToolLink id="readme-generator" locale="ko">README 생성기</ToolLink>는
          License 섹션을 추가하고,{" "}
          <ToolLink id="gitignore-generator" locale="ko">.gitignore 생성기</ToolLink>는 대부분의 새
          저장소에 필요한 또 다른 파일을 만들어 줍니다.
        </P>
      </Section>

      <Section title="브라우저에서 실행">
        <P>
          모든 라이선스 텍스트는 페이지에 함께 포함되어 있으며 브라우저의 JavaScript로 채워집니다.
          입력한 이름과 연도는 서버로 전송되거나 저장되지 않습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "프로젝트에 라이선스를 추가하려면 어떻게 하나요?",
      answer:
        "라이선스를 선택하고 연도와 저작권자를 입력한 뒤 라이선스 생성을 누르고, 텍스트를 저장소 루트에 LICENSE로 저장하세요. Apache 2.0, GPL 3.0, MPL 2.0의 경우 생성된 고지문도 각 소스 파일 맨 위의 주석에 복사하세요.",
    },
    {
      question: "MIT와 Apache 2.0의 차이는 무엇인가요?",
      answer:
        "둘 다 허용형입니다. MIT는 짧고 저작권 및 라이선스 고지를 유지하라는 것만 요구합니다. Apache 2.0은 기여자의 명시적인 특허권 부여를 추가하고, 수정된 파일에 변경 사실을 명시하도록 요구하며, 라이선스가 상표권을 부여하지 않는다고 밝힙니다.",
    },
    {
      question: "다른 사람에게 변경 사항 공유를 요구하는 라이선스는 무엇인가요?",
      answer:
        "GPL 3.0은 소프트웨어나 파생물을 배포하는 사람에게 전체 소스를 GPL 3.0으로 공개하도록 요구합니다. MPL 2.0은 더 약해서, MPL이 적용된 파일 중 변경한 파일만 MPL로 유지하면 됩니다. MIT, BSD, ISC, Apache 2.0, Unlicense는 변경 사항 공유를 요구하지 않습니다.",
    },
    {
      question: "Unlicense에 제 이름이 들어가지 않는 이유는 무엇인가요?",
      answer:
        "Unlicense는 저작물을 퍼블릭 도메인에 헌정하므로 저작권 줄이 없습니다. 도구는 이 라이선스에 대해 연도와 작성자 필드를 무시합니다.",
    },
  ],
};
