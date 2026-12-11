import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: ".gitignore 產生器",
  features: [
    "16 個範本，涵蓋程式語言、框架、作業系統、編輯器與工具",
    "可將任意數量的範本合併成一個 .gitignore",
    "自動移除在多個範本中重複的規則",
    "提供全選與全部清除快捷操作",
    "每個範本都保留標示其來源的註解標頭",
    "一鍵複製結果",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="產生 .gitignore 檔案">
        <P>
          在<strong>選擇範本</strong>底下勾選符合專案的範本，然後按下<strong>產生 .gitignore</strong>
          。結果會出現在附有複製按鈕的<strong>產生的 .gitignore</strong>中；把它儲存為儲存庫根目錄中名為{" "}
          <C>.gitignore</C> 的檔案。頁面開啟時已預先勾選 Node.js、macOS 與 VS Code，涵蓋了在 Mac 上開發的典型
          JavaScript 專案。
        </P>
        <P>
          每個範本都以 <C># Node.js</C>{" "}
          這樣的註解開頭，範本之間以空行分隔，所以你仍然看得出每條規則的來源。範本會依你勾選的順序排列，而不是畫面上的順序。先按全部清除，再依序勾選
          VS Code 與 Linux，會得到：
        </P>
        <Pre label="產生的 .gitignore">{`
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
        <P>輸出不會隨核取方塊即時更新。變更選擇後，請再按一次產生 .gitignore。沒有勾選任何範本時，輸出會被清空。</P>
      </Section>

      <Section title="可用的範本">
        <Table
          caption="依類別分組的範本"
          head={["類別", "範本"]}
          rows={[
            ["程式語言", "Node.js, Python, Java, Go, Rust"],
            ["框架", "React, Vue, Next.js"],
            ["作業系統", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["工具", "Docker, Terraform"],
          ]}
        />
        <P>
          這些範本是精簡、經過挑選的清單，精神上參考 GitHub 的{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext>{" "}
          集合，但並非照抄，並且遵循它對哪些檔案應保持追蹤的選擇：Rust 不會忽略 <C>Cargo.lock</C>，Go 也不會忽略{" "}
          <C>vendor/</C>。好的組合是一種程式語言、使用的框架（如果有的話），再加上團隊使用的作業系統與編輯器。作業系統與編輯器的檔案也很適合放進全域忽略檔（見下文），這樣就不必出現在每個儲存庫中。
        </P>
      </Section>

      <Section title="提交前先檢查結果">
        <P>產生的檔案只是起點。請先讀過一遍，因為有些規則可能不適合你的專案：</P>
        <List>
          <Item>
            <strong>Rust 只忽略建置輸出。</strong><C>/target/</C> 與 <C>/debug/</C>{" "}
            固定在儲存庫根目錄，與 <C>cargo new</C> 寫入的方式相同，所以名為 <C>src/debug</C>{" "}
            的模組資料夾不會被忽略。<C>Cargo.lock</C> 會保持追蹤：
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              Cargo FAQ
            </Ext>{" "}
            建議預設提交它，函式庫與應用程式都一樣。位於 workspace 之外、擁有自己 <C>target</C>{" "}
            資料夾的 crate，需要另外加上規則。
          </Item>
          <Item>
            <strong>Docker 只忽略本機的 Compose 覆寫檔</strong>：<C>compose.override.yaml</C>、
            <C>docker-compose.override.yml</C>，以及它們對應的 <C>.yml</C>/<C>.yaml</C> 版本。Compose
            會自動把覆寫檔合併到 <C>compose.yaml</C>，所以它通常是放置每位開發者自己的連接埠與掛載設定的地方。你的{" "}
            <C>compose.yaml</C> 或 <C>docker-compose.yml</C>{" "}
            仍會保持追蹤。如果你的團隊有提交共用的覆寫檔，請刪除這幾行。
          </Item>
          <Item>
            <strong>
              Python 會忽略 <C>lib/</C>、<C>build/</C> 與 <C>dist/</C>。
            </strong>
            如果你的原始碼放在名為 <C>lib</C> 的資料夾中，這些檔案會在不知不覺中被排除在 Git 之外。
          </Item>
          <Item>
            <strong>Java 會忽略封存檔</strong>，例如 <C>*.jar</C>、<C>*.zip</C> 與 <C>*.tar.gz</C>
            ，但會重新納入 Gradle wrapper 需要的 <C>gradle-wrapper.jar</C>。
          </Item>
          <Item>
            <strong>重疊的範本會去除重複。</strong>前面範本已加入的規則會被略過，所有規則都重複的註解區塊也一樣；每個範本都保留自己的{" "}
            <C># Name</C> 標頭。使用全選時，<C>.idea/</C>、<C>/build</C>、<C>.DS_Store</C> 與 <C>*~</C>{" "}
            都只出現一次。由於 Git 採用最後一條符合的規則，當兩份副本之間有一條 <C>!</C>{" "}
            規則可能符合相同的檔案時，重複的規則會被保留：先勾 Vue 再勾 VS Code 時，<C>.vscode/*</C> 與{" "}
            <C>!.vscode/extensions.json</C> 都會出現兩次，而結果與保留每一行完全相同。
          </Item>
        </List>
        <P>
          Node.js 與 Python 範本會忽略 <C>.env</C> 檔，Node.js 還會忽略 <C>.env.local</C> 以及各環境的{" "}
          <C>.local</C> 變體。請保留這幾行：它們能防止憑證進入你的歷史紀錄。如果你分享像 <C>.env.example</C>{" "}
          這樣的範本，它不會被這些模式比對到，因此會被提交。
        </P>
      </Section>

      <Section title=".gitignore 模式的運作方式">
        <P>
          這些規則定義於{" "}
          <Ext href="https://git-scm.com/docs/gitignore">gitignore 文件</Ext>
          。在產生的檔案中會遇到的有：
        </P>
        <Table
          caption="gitignore 模式語法"
          head={["模式", "意義", "範本中的範例"]}
          rows={[
            [<C key="p">*</C>, "/ 以外的任意字元", <C key="e">*.log</C>],
            [<C key="p">**</C>, "任意層數的目錄", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "/ 以外的剛好一個字元", "無；適用於像 log?.txt 這樣的名稱"],
            [<C key="p">[abc]</C>, "集合或範圍中的一個字元", <C key="e">*.py[cod]</C>],
            ["結尾的 /", "只比對目錄", <C key="e">node_modules/</C>],
            ["開頭的 /", "固定在 .gitignore 所在的資料夾", <C key="e">/build</C>],
            [<C key="p">!</C>, "重新納入先前規則排除的檔案", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "註解行", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          如果檔案的上層目錄已被忽略，<C>!</C> 規則就無法把它找回來，因為 Git 從不查看被排除目錄的內部。這就是 VS
          Code 範本忽略 <C>.vscode/*</C>（內容）而不是 <C>.vscode/</C>（資料夾）的原因：這樣共用的設定檔才能被重新納入。
        </P>
      </Section>

      <Section title="已被追蹤的檔案">
        <P>
          <C>.gitignore</C> 只影響未追蹤的檔案。如果某個檔案在你加入規則之前就已提交，Git
          會繼續追蹤它。請把它從索引中移除但保留在磁碟上，然後提交：
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          如果該檔案含有機密，現在移除它並不會把它從歷史紀錄中移除：請更換該機密。對於永遠不該出現在任何儲存庫中的個人檔案，請用{" "}
          <C>git config --global core.excludesFile ~/.gitignore_global</C>{" "}
          設定全域忽略檔；而只有你自己在某個儲存庫中需要的規則，請使用 <C>.git/info/exclude</C>。
        </P>
      </Section>

      <Section title="隱私且可離線使用">
        <P>
          範本隨頁面一起打包，並由你瀏覽器中的 JavaScript 合併。你的選擇不會有任何資訊傳送到伺服器。設定新儲存庫時，你可能也會需要{" "}
          <ToolLink id="readme-generator" locale="zh-Hant">
            README 產生器
          </ToolLink>{" "}
          與{" "}
          <ToolLink id="license-generator" locale="zh-Hant">
            LICENSE 檔案產生器
          </ToolLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何建立 .gitignore 檔案？",
      answer:
        "勾選符合你的程式語言、框架、作業系統與編輯器的範本，按下「產生 .gitignore」，複製結果並在儲存庫根目錄中儲存為 .gitignore。",
    },
    {
      question: "為甚麼把檔案加入 .gitignore 後，它仍然被追蹤？",
      answer:
        ".gitignore 只適用於未追蹤的檔案。對該檔案執行 git rm --cached（資料夾則用 git rm -r --cached）並提交；檔案會留在磁碟上，但 Git 不再追蹤它。",
    },
    {
      question: "應該提交 .env 檔嗎？",
      answer:
        "不應該。它們通常含有憑證。Node.js 與 Python 範本會忽略 .env，Node.js 還會忽略 .env.local 及其變體。請改為提交含有假值的 .env.example。",
    },
    {
      question: "可以合併多個範本嗎？",
      answer:
        "可以。需要幾個就勾幾個。它們會依你勾選的順序合併，每個都有自己的註解標頭；前面範本已加入的規則會被略過，除非兩者之間有否定規則讓這次重複變得有意義。",
    },
  ],
};
