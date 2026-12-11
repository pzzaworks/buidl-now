import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "開源授權條款產生器",
  features: [
    "八種授權條款：MIT、Apache 2.0、GPL 3.0、BSD 3-Clause、BSD 2-Clause、ISC、Unlicense 與 MPL 2.0",
    "每種授權條款的允許事項、條件與限制摘要",
    "來自 gnu.org、mozilla.org、apache.org 與 GitHub 範本的完整、逐字授權條款全文",
    "在每種授權條款預期的位置填入年份與著作權持有人",
    "為 Apache 2.0、GPL 3.0 與 MPL 2.0 提供每個檔案的聲明",
    "一鍵複製 LICENSE 文字",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="產生 LICENSE 檔案">
        <P>
          在<strong>選擇授權條款</strong>底下選擇一種授權條款，確認<strong>年份</strong>（預設為今年），並輸入
          <strong>作者／著作權持有人</strong>，然後按下
          <strong>產生授權條款</strong>。文字會出現在
          <strong>產生的 LICENSE</strong> 中，並附有複製按鈕。請把它存成 <C>LICENSE</C>（或{" "}
          <C>LICENSE.md</C>、<C>LICENSE.txt</C>），放在儲存庫的根目錄，GitHub 與套件登錄庫會在那裡尋找它。
        </P>
        <Pre label="MIT License，開頭幾行">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          每種授權條款都是發布者所散布的完整原文，一字不改，並以換行結尾，所以 GitHub 與授權掃描工具都能辨識。兩個欄位都會照你輸入的內容原樣插入，所以像 <C>2019-2024</C> 這樣的範圍會得到{" "}
          <C>Copyright (c) 2019-2024 Example Labs</C>。如果作者留空，文字中會顯示{" "}
          <C>[Author Name]</C>；年份留空則會改用今年。變更授權條款或欄位不會更新已經產生的文字；請再按一次「產生授權條款」。<strong>重設</strong>會回到 MIT、今年以及空白的作者欄位。
        </P>
      </Section>

      <Section title="比較各種授權條款">
        <P>
          在欄位上方，本工具會用三份清單摘要所選的授權條款：
          <strong>允許事項</strong>、<strong>條件</strong>與
          <strong>限制</strong>。以下是並列比較的相同資料：
        </P>
        <Table
          caption="提供的授權條款及其主要條款"
          head={["授權條款", "SPDX ID", "類型", "條件", "專利授權"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "寬鬆", "保留授權條款與著作權聲明", "否"],
            ["ISC License", <C key="s">ISC</C>, "寬鬆", "保留授權條款與著作權聲明", "否"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "寬鬆", "保留授權條款與著作權聲明", "否"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "寬鬆", "同 2-Clause，另外不得以你的名義背書", "否"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "寬鬆", "保留聲明，並聲明變更", "是"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "弱 copyleft（檔案層級）", "以 MPL 分享修改過的檔案", "是"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "強 copyleft", "以 GPL 分享完整原始碼，並聲明變更", "是"],
            ["The Unlicense", <C key="s">Unlicense</C>, "貢獻至公眾領域", "無", "否"],
          ]}
        />
        <P>
          清單上的每種授權條款都排除擔保與責任。Apache 2.0 與 MPL 2.0 也把商標使用列為限制：授權條款涵蓋的是程式碼，而不是你的專案名稱或標誌。確切條款請閱讀{" "}
          <Ext href="https://spdx.org/licenses/">SPDX License List</Ext> 或{" "}
          <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext> 上的全文，而{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> 則以淺白的語言說明各種取捨。
        </P>
      </Section>

      <Section title="年份與作者放在哪裡">
        <P>
          這些文字來自發布者：
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>、
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>、
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>{" "}
          ，以及簡短授權條款所用的、GitHub 在{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> 上使用的範本。只有這些範本標記的欄位會被填入，其他內容一律不變。
        </P>
        <List>
          <Item>
            <strong>MIT、ISC、BSD 2-Clause 與 BSD 3-Clause</strong> 在開頭附近有一行著作權聲明，年份與作者會填在那裡。
          </Item>
          <Item>
            <strong>Apache 2.0</strong> 是包含附錄「How to apply the Apache License to your work」的完整全文。附錄要求你替換其中的{" "}
            <C>[yyyy]</C> 與 <C>[name of copyright owner]</C> 欄位，所以會填入年份與作者，做法與 GitHub 相同。
          </Item>
          <Item>
            <strong>GPL 3.0 與 MPL 2.0</strong> 必須原封不動地散布，所以年份與作者不會寫進全文中，而是放在授權條款全文下方的聲明裡。
          </Item>
          <Item>
            <strong>The Unlicense</strong> 完全沒有著作權聲明行。
          </Item>
        </List>
        <P>
          對於 Apache 2.0、GPL 3.0 與 MPL 2.0，第二個方塊<strong>放在每個原始碼檔案開頭的聲明</strong>
          會放入授權條款本身要求你以註解形式寫在每個原始碼檔案開頭的聲明。它是從授權條款自己的附錄（MPL 則是 Exhibit A）複製而來，並填入你的年份與名稱。對於 GPL 3.0，第一行仍然是授權條款提示你填寫程式名稱與一行簡短說明的文字；請把它換成你自己的內容。
        </P>
        <Pre label="GPL 3.0 聲明，開頭幾行">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="MPL 2.0 聲明">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          MPL 的 Exhibit A 本身沒有著作權聲明行，但允許加入「additional accurate notices of copyright ownership」，第一行就是由此而來。
        </P>
      </Section>

      <Section title="容易出錯的細節">
        <List>
          <Item>
            <strong>每種授權條款的著作權聲明行都不同。</strong>MIT 與 ISC 寫作{" "}
            <C>Copyright (c) 2024 Example Labs</C>；兩種 BSD 版本會多一個逗號，
            <C>Copyright (c) 2024, Example Labs</C>；Apache 寫作{" "}
            <C>Copyright 2024 Example Labs</C>，GPL 聲明則是{" "}
            <C>Copyright (C) 2024  Example Labs</C>，中間有兩個空格。請保留授權條款所使用的格式。
          </Item>
          <Item>
            <strong>The Unlicense 會忽略年份與作者。</strong>它把作品貢獻至公眾領域，所以沒有需要填寫的著作權聲明行。有些司法管轄區不承認貢獻至公眾領域的聲明；如果這點對你很重要，MIT 或{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> 是常見的替代選擇。
          </Item>
          <Item>
            <strong>誰是著作權持有人？</strong>請填寫擁有這份程式碼的個人或組織。為雇主完成的工作通常屬於雇主。
          </Item>
          <Item>
            <strong>日後變更授權條款</strong>需要取得程式碼所有著作權持有人的同意，貢獻者越多就越困難。請在接受外部貢獻之前就決定好。
          </Item>
        </List>
        <P>
          本頁面產生的是授權條款文字，並非法律建議。若是商業用途或公司擁有的程式碼，請向負責處理你法律問題的人確認。
        </P>
      </Section>

      <Section title="在專案中宣告授權條款">
        <P>
          除了 LICENSE 檔案之外，套件管理工具與掃描工具也會讀取{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">SPDX 識別碼</Ext>。請使用上表中的 ID：
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="原始碼檔案標頭（Solidity、JavaScript、Rust...）">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          當原始碼檔案沒有{" "}
          <C>SPDX-License-Identifier</C> 註解時，Solidity 編譯器會發出警告，所以智慧合約儲存庫通常會在每個 <C>.sol</C> 檔案的第一行加上它。也請在 README 中提到授權條款；
          <ToolLink id="readme-generator" locale="zh-Hant">README 產生器</ToolLink>會加入 License 區段，而
          <ToolLink id="gitignore-generator" locale="zh-Hant">.gitignore 產生器</ToolLink>則能產生大多數新儲存庫需要的另一個檔案。
        </P>
      </Section>

      <Section title="在你的瀏覽器中執行">
        <P>
          所有授權條款文字都隨頁面一起打包，並由你瀏覽器中的 JavaScript 填入。你輸入的名稱與年份不會傳送到伺服器，也不會被儲存。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何替我的專案加上授權條款？",
      answer:
        "選擇一種授權條款，輸入年份與著作權持有人，按下「產生授權條款」，然後把文字存成 LICENSE，放在儲存庫的根目錄。若是 Apache 2.0、GPL 3.0 與 MPL 2.0，也請把產生的聲明複製到每個原始碼檔案開頭的註解中。",
    },
    {
      question: "MIT 和 Apache 2.0 有甚麼差別？",
      answer:
        "兩者都是寬鬆授權條款。MIT 很簡短，只要求保留著作權與授權聲明。Apache 2.0 另外加入了貢獻者明確授予的專利權，要求修改過的檔案聲明已被變更，並說明授權條款不授予商標權。",
    },
    {
      question: "哪種授權條款會要求他人分享自己的修改？",
      answer:
        "GPL 3.0 要求任何散布該軟體或其衍生作品的人，都必須以 GPL 3.0 公開完整原始碼。MPL 2.0 較弱：只有原本採用 MPL 授權且被修改過的檔案必須維持 MPL。MIT、BSD、ISC、Apache 2.0 與 Unlicense 則不要求分享修改。",
    },
    {
      question: "為甚麼 Unlicense 不包含我的名字？",
      answer:
        "Unlicense 把作品貢獻至公眾領域，所以沒有著作權聲明行。本工具在使用它時會忽略年份與作者欄位。",
    },
  ],
};
