import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "README.md 檔案產生器",
  features: [
    "三種範本樣式：極簡、標準與詳盡",
    "專案名稱、作者、描述與功能清單欄位",
    "自訂安裝與使用指令",
    "授權條款選擇：MIT、Apache 2.0、GPL 3.0、BSD 3-Clause、ISC 或 Unlicense",
    "詳盡樣式包含目錄與授權徽章",
    "一鍵複製 Markdown",
  ],
  body: (
    <>
      <Section title="產生 README.md">
        <P>
          選擇 <strong>範本樣式</strong>，填寫各個欄位後按 <strong>產生 README</strong>
          。Markdown 會出現在 <strong>產生的 README.md</strong> 中並附有複製按鈕；請把它存成{" "}
          <C>README.md</C> 放在儲存庫的根目錄。<strong>專案名稱</strong>{" "}
          是唯一的必填欄位。若它是空的，按下「產生 README」會清除輸出，而不是產生檔案。
        </P>
        <P>
          <strong>安裝指令</strong> 與 <strong>使用指令</strong> 的初始值是 <C>npm install</C>{" "}
          和 <C>npm start</C>，<strong>授權條款</strong> 的初始值是 MIT。在{" "}
          <strong>功能（每行一項）</strong> 中每行填寫一項功能：每一行都會變成一個 Markdown 項目符號，前後的空格會被去除，空白行會被略過。以下是一個小型 indexer 的極簡樣式：
        </P>
        <Pre label="極簡">{`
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
          輸出是一份快照。切換樣式或編輯欄位都不會改變它，直到你再次按下「產生 README」為止。
          <strong>重設</strong> 會把欄位恢復為預設值並清除輸出，但會保留目前選擇的樣式。
        </P>
      </Section>

      <Section title="極簡、標準或詳盡">
        <Table
          caption="各範本樣式包含的章節"
          head={["樣式", "標題與描述之後的章節", "使用作者與功能"]}
          rows={[
            ["極簡", "Installation, Usage, License", "否"],
            ["標準", "Features, Installation, Usage, Contributing, License, Author", "是"],
            [
              "詳盡",
              "License 徽章, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "是",
            ],
          ]}
        />
        <P>
          極簡適合腳本與小型套件。標準是大多數開源專案合理的預設選擇。詳盡則是一套完整的骨架：它會加入由專案名稱產生的 clone 與 <C>cd</C>{" "}
          步驟（轉為小寫、空格換成連字號，所以「Transfer Indexer」會變成{" "}
          <C>transfer-indexer</C>）、連結到各個標題的 Table of Contents，以及編號的貢獻流程。
        </P>
      </Section>

      <Section title="需要替換的預留文字">
        <P>標準與詳盡樣式會用範例文字填補空缺，讓結構保持完整。發布之前，請在輸出中搜尋以下內容：</P>
        <List>
          <Item>
            「功能」欄位為空時的 <C>- Feature 1</C>、<C>- Feature 2</C>、<C>- Feature 3</C>
            ，以及「作者」為空時的 <C>Your Name</C>。
          </Item>
          <Item>
            詳盡樣式中：clone URL 裡的 <C>github.com/username/...</C>、GitHub 與 Twitter 帳號{" "}
            <C>@username</C>、<C>Node.js &gt;= 18.0.0</C> 與 <C>npm &gt;= 9.0.0</C>{" "}
            先決條件、範例 <C>.env</C> 變數，以及範例端點 <C>GET /api/example</C>
            。請刪除不適用的章節；沒有 HTTP API 的函式庫不需要 API Reference。
          </Item>
          <Item>不論你的安裝與使用指令是甚麼，Testing 章節一律寫的是 <C>npm test</C>。</Item>
        </List>
        <P>
          欄位值會照原樣插入，不做跳脫，所以描述中的 Markdown（連結、<C>**bold**</C>
          、行內程式碼）會在檢視 README 時被算繪出來。這很實用，但行首不小心多出的 <C>#</C> 或{" "}
          <C>*</C> 會變成標題或項目符號。
        </P>
      </Section>

      <Section title="詳盡樣式中的授權徽章">
        <P>
          詳盡樣式的開頭是一個依授權條款名稱建立的{" "}
          <Ext href="https://shields.io/badges/static-badge">Shields.io 靜態徽章</Ext>：
        </P>
        <Pre label="選擇 Apache 2.0 時">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields 會把路徑解讀為以單一連字號分隔的 <C>label-message-color</C>
          ，所以授權條款名稱中的連字號必須寫成 <C>--</C>（底線則寫成 <C>__</C>
          ）。產生器會替你處理：<C>Apache-2.0</C> 會變成 <C>Apache--2.0</C>，<C>BSD-3-Clause</C>{" "}
          會變成 <C>BSD--3--Clause</C>，而徽章上顯示的仍是「license: Apache-2.0」。MIT、ISC 與 Unlicense 沒有連字號，會直接使用。
        </P>
      </Section>

      <Section title="好的 README 需要甚麼">
        <P>
          GitHub 會在儲存庫頁面上顯示 README，並{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            說明 README 應該涵蓋哪些內容
          </Ext>
          ：專案做甚麼、為甚麼有用、如何開始使用、去哪裡尋求協助，以及由誰維護。產生的章節正好對應這份清單。有幾件事範本無從得知，需要你自己補上：一行實際輸出的範例、支援的版本或鏈，以及專案的狀態。
        </P>
        <P>
          這個檔案是{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>，它在{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext>{" "}
          之上加入了表格與圍欄式程式碼區塊。要在推送前查看它的算繪效果，請把它貼到{" "}
          <ToolLink id="markdown-preview" locale="zh-Hant">
            Markdown 預覽
          </ToolLink>
          ，或用{" "}
          <ToolLink id="markdown-html" locale="zh-Hant">
            Markdown 轉 HTML
          </ToolLink>{" "}
          將它轉成 HTML。
        </P>
      </Section>

      <Section title="搭配 LICENSE 與 .gitignore">
        <P>
          README 只會寫出授權條款的名稱。法律條文應放在獨立的 <C>LICENSE</C>{" "}
          檔案中，詳盡樣式已經連結到它：請用{" "}
          <ToolLink id="license-generator" locale="zh-Hant">
            授權條款產生器
          </ToolLink>{" "}
          建立它。對於全新的儲存庫，{" "}
          <ToolLink id="gitignore-generator" locale="zh-Hant">
            .gitignore 產生器
          </ToolLink>{" "}
          則負責大多數專案一開始會有的第三個檔案。
        </P>
        <P>
          所有內容都是由你瀏覽器中的 JavaScript 產生的。你輸入的專案資訊不會傳送到伺服器，也不會被儲存，關閉分頁後就會被捨棄。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何建立 README.md 檔案？",
      answer:
        "選擇範本樣式，至少輸入專案名稱，再加上描述、功能與指令，然後按「產生 README」。複製 Markdown，並將它存成 README.md 放在儲存庫的根目錄。",
    },
    {
      question: "我該選哪一種 README 樣式？",
      answer:
        "極簡只包含安裝、使用與授權條款。標準另外加入功能、貢獻與作者章節。詳盡則再加入徽章、目錄、先決條件、設定、API 參考與測試，並附有需要你替換的預留文字。",
    },
    {
      question: "為甚麼徽章 URL 中會有 Apache--2.0？",
      answer:
        "Shields.io 以單一連字號分隔徽章的標籤、訊息與顏色，所以授權條款名稱中的連字號必須重複兩次。產生器會把 Apache-2.0 寫成 Apache--2.0、GPL-3.0 寫成 GPL--3.0、BSD-3-Clause 寫成 BSD--3--Clause，而徽章上顯示的名稱仍是單一連字號。",
    },
    {
      question: "README 產生器也會建立 LICENSE 檔案嗎？",
      answer:
        "不會。它只會在 README 中提到授權條款。請使用授權條款產生器建立 LICENSE 檔案本身。",
    },
  ],
};
