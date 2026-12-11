import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted against the tool in
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "沒有任何權限"],
  ["1", "--x", "僅執行"],
  ["2", "-w-", "僅寫入"],
  ["3", "-wx", "寫入與執行"],
  ["4", "r--", "僅讀取"],
  ["5", "r-x", "讀取與執行"],
  ["6", "rw-", "讀取與寫入"],
  ["7", "rwx", "讀取、寫入與執行"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "chmod 計算器：八進位與符號式檔案權限",
  features: [
    "用核取方塊設定擁有者、群組與其他人的讀取、寫入和執行權限",
    "將 3 位或 4 位八進位模式轉換為 rwx 表示法，也能反向轉換",
    "支援 setuid、setgid 與黏滯位元，符號形式中以 s、S、t 和 T 表示",
    "無法解讀的輸入會顯示清楚的錯誤訊息",
    "可直接複製的 chmod 指令",
    "755、644、777、700、600 與 444 預設值",
    "各角色的權限明細表",
  ],
  body: (
    <>
      <Section title="算出 chmod 數值">
        <P>
          計算器會讓同一組權限的三種檢視保持同步。你可以為 <strong>擁有者（User）</strong>、
          <strong>群組</strong> 和 <strong>其他（World）</strong> 勾選{" "}
          <strong>讀取 (r)</strong>、<strong>寫入 (w)</strong> 與 <strong>執行 (x)</strong>{" "}
          方塊，在 <strong>數字（八進位）</strong> 中輸入三或四位數字，或在{" "}
          <strong>符號</strong> 中輸入九個字元。無論你改的是哪一個，另外兩個都會跟著更新。
        </P>
        <P>
          輸入欄位下方的 <strong>chmod 指令</strong> 會顯示要執行的指令，例如{" "}
          <C>chmod 640 filename</C>；複製後把 <C>filename</C> 換成你的路徑即可。
          <strong>常用預設值</strong> 按鈕會載入 755、644、777、700、600 和 444，
          <strong>重設為預設值 (755)</strong> 會回到 <C>rwxr-xr-x</C>，而{" "}
          <strong>權限明細</strong> 表格則列出每個角色的 4、2、1 位元、對應的數字以及 rwx 三元組。
        </P>
      </Section>

      <Section title="八進位權限的運作方式">
        <P>
          三個角色各自對應一位八進位數字，由讀取（4）、寫入（2）和執行（1）相加而成。第一位是檔案的擁有者，第二位是它的群組，第三位是其他所有人。輸入{" "}
          <C>640</C> 會得到 <C>rw-r-----</C>：擁有者可以讀取和寫入（4 + 2），群組可以讀取（4），其他人則沒有任何權限（0）。在「符號」中輸入{" "}
          <C>rwxr-x---</C> 則會得到 <C>750</C>。
        </P>
        <Table caption="八進位權限數字" head={["數字", "符號", "意義"]} rows={digitRows} />
        <P>
          這個格式由 POSIX 定義；完整語法請參閱{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            chmod 規格
          </Ext>{" "}
          與{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            GNU coreutils 手冊
          </Ext>
          。
        </P>
      </Section>

      <Section title="常見的權限值">
        <Table
          caption="常見的 chmod 值與使用場合"
          head={["八進位", "符號", "典型用途"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "目錄、腳本，以及所有人都可以執行的二進位檔"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "一般檔案：網頁、設定檔、原始碼"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "私人目錄，例如 ~/.ssh"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "機密：SSH 私鑰、.env 檔案、權杖"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "任何人都不應修改的檔案"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "任何人都能修改或替換它；請避免使用"],
          ]}
        />
        <P>
          用 777 來解決「permission denied」錯誤，通常只是掩蓋了真正的問題，而真正的問題多半是擁有者或群組設錯了。請先用{" "}
          <C>ls -l</C> 檢查，再用 <C>chown</C>{" "}
          修正，而不是放寬模式。此外，OpenSSH 會拒絕使用其他使用者可以讀取的私鑰，所以金鑰需要設為 600（或 400）。
        </P>
      </Section>

      <Section title="檔案與目錄的差異">
        <P>同樣的位元在目錄上代表不同的意思：</P>
        <List>
          <Item>
            <strong>r</strong> 可以列出目錄中的名稱。
          </Item>
          <Item>
            <strong>w</strong> 可以在其中建立、重新命名和刪除項目（需搭配 x）。
          </Item>
          <Item>
            <strong>x</strong> 讓你能進入目錄並存取其中的檔案。沒有 x 的話，只有讀取權限只能看到名稱，卻無法存取檔案。
          </Item>
        </List>
        <P>
          這就是為甚麼目錄通常是 755 或 700，而檔案是 644 或 600。遞迴執行{" "}
          <C>chmod -R 644</C> 會移除每個目錄的 x，讓你無法再進入這些目錄。請使用大寫的{" "}
          <C>X</C>，它只會為目錄以及原本就有執行權限的檔案加上執行權限：
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid、setgid 與黏滯位元">
        <P>
          放在另外三位數字前面的第四位八進位數字，存放的是特殊位元：setuid（4）、setgid（2）和 sticky（1）。你可以在{" "}
          <strong>數字（八進位）</strong> 中輸入 4 位數的模式，或是勾選{" "}
          <strong>特殊權限位元</strong> 下方的 <strong>Setuid (4)</strong>、
          <strong>Setgid (2)</strong> 與 <strong>黏滯位元 (1)</strong>{" "}
          方塊。沒有設定任何特殊位元時，模式會以三位數顯示，所以 <C>0755</C> 會得到{" "}
          <C>chmod 755 filename</C>。
        </P>
        <Table
          caption="特殊權限位元"
          head={["八進位", "符號", "意義"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid：程式以檔案擁有者的身分執行（passwd、sudo）"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid：以檔案的群組身分執行；用在目錄上時，新檔案會繼承目錄的群組"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "用在 /tmp 這類共用目錄上的黏滯位元：只有檔案的擁有者能刪除該檔案"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "沒有執行權限的 setuid，以大寫 S 顯示（通常是設定錯誤）"],
          ]}
        />
        <P>
          在符號形式中，特殊位元會取代某個角色的執行字母：擁有者位置的 <C>s</C> 代表 setuid，群組位置的{" "}
          <C>s</C> 代表 setgid，最後一個位置的 <C>t</C>{" "}
          代表黏滯位元。小寫字母表示執行權限也有設定，大寫的 <C>S</C> 或 <C>T</C>{" "}
          則表示沒有，所以 <C>rwxrwxrwT</C> 是 <C>1776</C>。給予 3 位數模式時，GNU chmod
          會保留目錄的 setuid 與 setgid 位元；要清除它們，請明確加上開頭的零，例如{" "}
          <C>chmod 00755 dir</C>。
        </P>
      </Section>

      <Section title="計算器不涵蓋的部分">
        <List>
          <Item>
            <strong>相對符號模式。</strong><C>u+x</C>、<C>g-w</C> 或 <C>a=r</C>{" "}
            是 chmod 的語法，但「符號」欄位只接受 <C>rwxr-xr-x</C> 這種九個字元的形式，而且除了{" "}
            <C>S</C> 和 <C>T</C> 以外都必須是小寫。
          </Item>
          <Item>
            <strong>檔案類型字元。</strong><C>ls -l</C> 會印出十個字元，例如{" "}
            <C>-rw-r--r--</C> 或 <C>drwxr-xr-x</C>。只要貼上最後九個即可。
          </Item>
        </List>
        <P>
          每個符號位置只接受它自己的字母或 <C>-</C>，所以 <C>wr-r--r--</C>{" "}
          會被拒絕，而不是被解讀成別的東西。不符合格式的輸入（大於 7 的數字、少於三位數、字母位置錯誤、大寫的{" "}
          <C>RWX</C>）會在欄位下方顯示錯誤，例如{" "}
          <C>模式無效：請輸入 3 位或 4 位八進位數字（0-7），例如 755 或 4755。</C>
          ，而其他檢視會保留最後一個有效的值，直到輸入被修正為止。
        </P>
        <P>
          新檔案的模式來自行程的 <C>umask</C>：在常見的 umask <C>022</C>{" "}
          下，檔案從 644 開始（666 遮掉 022），目錄則從 755 開始。
        </P>
      </Section>

      <Section title="隱私與相關工具">
        <P>
          所有計算都在你的瀏覽器中完成；你輸入的任何內容都不會被傳送出去。其他八進位、二進位或十六進位的轉換，請使用{" "}
          <ToolLink id="number-base" locale="zh-Hant">
            數字進制轉換器
          </ToolLink>
          。設定伺服器時，
          <ToolLink id="crontab-guru" locale="zh-Hant">
            Crontab Guru
          </ToolLink>{" "}
          可以說明 cron 排程，而{" "}
          <ToolLink id="cidr-calculator" locale="zh-Hant">
            CIDR 計算器
          </ToolLink>{" "}
          可以算出防火牆的位址範圍。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "chmod 755 是甚麼意思？",
      answer:
        "755 就是 rwxr-xr-x：擁有者可以讀取、寫入和執行（7 = 4 + 2 + 1），群組和其他所有人可以讀取和執行（5 = 4 + 1），但不能寫入。這是目錄以及其他人可以執行的腳本或程式常用的模式。",
    },
    {
      question: "chmod 644 和 755 有甚麼差別？",
      answer:
        "兩者都只允許擁有者寫入。644（rw-r--r--）不給任何人執行權限，適合一般檔案。755（rwxr-xr-x）為所有人加上執行權限，目錄需要它才能被進入，腳本需要它才能被執行。",
    },
    {
      question: "如何把 rwx 權限轉換成數字？",
      answer:
        "把九個字元分成三組，每組三個，在每組中 r 加 4、w 加 2、x 加 1。rw-r----- 會變成 6、4 和 0，也就是 640。把字串輸入「符號」欄位，計算器就會顯示數字和 chmod 指令。",
    },
    {
      question: "計算器支援 setuid、setgid 和黏滯位元嗎？",
      answer:
        "支援。輸入 4755、2755 或 1777 這類 4 位數模式，勾選「Setuid (4)」、「Setgid (2)」或「黏滯位元 (1)」方塊，或是在「符號」欄位的執行位置輸入 s、S、t 或 T。4755 會顯示為 rwsr-xr-x，1777 則顯示為 rwxrwxrwt。",
    },
    {
      question: "為甚麼 chmod 777 不是好主意？",
      answer:
        "777 讓系統上的每個使用者都能修改或替換該檔案；如果是目錄，還能刪除其中的任何檔案。它很少能解決權限錯誤的真正原因，而真正的原因通常是擁有者或群組設錯了。請用 chown 修正擁有權，並改用 755 或 644。",
    },
  ],
};
