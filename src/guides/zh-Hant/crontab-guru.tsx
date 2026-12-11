import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx (descriptions here are the
// zh-Hant strings the tool renders for the same expressions).

const exampleRows = [
  ["*/15 * * * *", "每 15 分鐘", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "在第 0 分, 在第 9 時, 在每週第 1-5 天", "0 9 * * 1-5"],
  ["0 */2 * * *", "在第 0 分, 每 2 小時", "0 */2 * * *"],
  ["30 4 1,15 * *", "在第 30 分, 在第 4 時, 在每月第 1,15 日", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "在第 0 分, 在第 12 時, 在 1,7 月", "0 12 * 1,7 *"],
  ["5 4 * * sun", "在第 5 分, 在第 4 時, 在星期日", "5 4 * * 0"],
  ["@weekly", "在第 0 分, 在第 0 時, 在星期日", "0 0 * * 0"],
  ["@yearly", "在第 0 分, 在第 0 時, 在每月第 1 日, 在1月", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "依排程執行", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru：解讀 crontab 排程",
  features: [
    "以白話文字說明 5 欄位的 crontab 排程",
    "欄位明細，並把名稱與巨集正規化為數字",
    "以 ISO 8601 UTC 列出接下來 5 次執行時間",
    "標準巨集：@yearly、@annually、@monthly、@weekly、@daily 與 @hourly",
    "十二個常見運算式，一鍵載入",
  ],
  body: (
    <>
      <Section title="解讀一行 crontab">
        <P>
          把 crontab 行中的五個排程欄位輸入到 <strong>Cron 運算式</strong>，再按{" "}
          <strong>解析運算式</strong> 或 Enter。請省略指令部分：輸入 <C>30 4 1,15 * *</C>，而不是{" "}
          <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>。結果包含三個部分：
        </P>
        <List>
          <Item>一行排程說明；</Item>
          <Item>
            <strong>欄位明細</strong>
            ，在各欄位名稱（分鐘、小時、月中日、月、星期）下方顯示正規化後、實際生效的五個欄位；
          </Item>
          <Item>
            以 ISO 8601 時間戳表示的 <strong>接下來 5 次執行時間（UTC）</strong>。
          </Item>
        </List>
        <P>
          <strong>常見 Cron 運算式</strong>{" "}
          清單只要點一下就能載入十二種典型排程之一，每一項都標有它的說明。解析是在你的瀏覽器中使用開放原始碼的{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext>{" "}
          函式庫進行；不會傳送任何資料到伺服器。
        </P>
      </Section>

      <Section title="crontab 的五個欄位">
        <Pre label="crontab 行">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          每個欄位可以填 <C>*</C> 表示任何值，或是數字、清單（<C>1,15</C>）、範圍（
          <C>1-5</C>）或間隔（<C>*/15</C>、<C>0-20/2</C>）。月份與星期的名稱不分大小寫。這個格式在{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext>{" "}
          手冊頁中有說明，POSIX 的基本規範則見{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>{" "}
          規格，其中不包含名稱、間隔或巨集。
        </P>
      </Section>

      <Section title="排程範例">
        <P>
          以下是工具針對每個運算式顯示的說明與正規化後的欄位。名稱會變成數字，代表星期日的 <C>7</C>{" "}
          會變成 <C>0</C>，巨集也會展開：
        </P>
        <Table
          caption="crontab 範例，以及工具顯示的說明與欄位明細"
          head={["運算式", "說明", "欄位明細"]}
          rows={exampleRows}
        />
        <P>
          說明是由簡短的片語組成，涵蓋單純的數字、清單、範圍與 <C>*/n</C>{" "}
          間隔。對於超出這些範圍的形式，例如帶間隔的範圍（<C>0-20/2</C>）、<C>L</C>、<C>#</C>
          ，或同時設定兩個日期欄位的排程，工具會顯示 <C>依排程執行</C>{" "}
          而不是用猜的，這時請查看執行時間清單。
        </P>
      </Section>

      <Section title="下次執行時間與時區">
        <P>
          執行時間是以你瀏覽器的本地時區計算，並以 UTC 輸出。從 10:07 UTC 起算時，
          <C>*/15 * * * *</C> 會列出：
        </P>
        <Pre label="接下來 5 次執行時間（UTC）">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          對於固定的小時，時區就很重要。伺服器上的 cron 常駐程式使用伺服器的時區（通常是 UTC），所以{" "}
          <C>0 9 * * *</C> 會在那裡的 09:00 執行。在冬季設定為柏林時區的瀏覽器中，工具會把同一個運算式列為{" "}
          <C>08:00:00.000Z</C>，因為它評估的是柏林時間 09:00。請拿 UTC 時間和伺服器的時鐘比對，而不是和你自己的時鐘比對。
        </P>
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>同時設定月中日與星期</strong>：只要其中一個欄位符合，cron 就會執行。
            <C>0 0 1-7 * 1</C> 會在每個週一以及每月 1 到 7 日的每一天觸發，而不只是在第一個週一，工具也會在說明下方註明這一點。因此，涵蓋每一天的欄位（例如{" "}
            <C>1-31</C>）會讓排程變成每天執行：<C>0 0 1-31 * 1</C> 會顯示為 <C>0 0 * * *</C>、
            <C>每天午夜</C>。
          </Item>
          <Item>
            <strong>
              以 <C>*</C> 開頭的日期欄位
            </strong>
            會讓規則反過來。此時 Vixie cron 與 cronie 只會在兩個欄位都符合的日子執行，所以{" "}
            <C>0 0 */2 * 1</C>{" "}
            只會在落在當月奇數日的週一觸發（2026 年 1 月是 5 日與 19 日），而不是每個週一加上每個奇數日。執行時間清單遵循這條規則，而 cron-parser 本身並不會。
          </Item>
          <Item>
            <strong>六個欄位</strong>：crontab 沒有秒數欄位，所以 <C>0 30 9 * * *</C>{" "}
            會被拒絕，並顯示{" "}
            <C>
              crontab 排程必須剛好包含 5 個欄位（minute hour day-of-month month
              day-of-week），或使用 @daily 等巨集。
            </C>{" "}
            對於沒有排程可顯示的 <C>@reboot</C>，以及 cron 未定義的巨集（例如 <C>@midnight</C>
            ），也會出現同樣的訊息。
          </Item>
          <Item>
            <strong>超出範圍的值</strong>：<C>60 * * * *</C> 會得到{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>，而 <C>0 0 * * 8</C> 會得到{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>。
          </Item>
          <Item>
            <strong>不支援的字元</strong>：<C>a b c d e</C> 會得到{" "}
            <C>Invalid characters, got value: a</C>。
          </Item>
          <Item>
            <strong>擴充語法</strong>：本工具也接受 cron-parser 的擴充語法 <C>L</C>、<C>#</C> 與{" "}
            <C>?</C>。標準的 Vixie cron 與 cronie 不接受，所以請在實際執行這些排程的系統上測試。
          </Item>
          <Item>
            <strong>百分比符號</strong>：在真正的 crontab 行的指令部分中，未跳脫的 <C>%</C>{" "}
            會開始標準輸入，所以 <C>date +%F</C> 必須寫成 <C>date +\%F</C>。
          </Item>
        </List>
      </Section>

      <Section title="相關工具">
        <P>
          若需要最多 20 次執行時間、含秒數的 6 欄位運算式以及完整的語法參考，請使用{" "}
          <ToolLink id="cron-parser" locale="zh-Hant">
            CRON 表達式解析器
          </ToolLink>
          。若想從下拉選單建立運算式而不是手動輸入，請使用{" "}
          <ToolLink id="cron-generator" locale="zh-Hant">
            CRON 表達式產生器
          </ToolLink>
          。若要把執行時間和日誌中的 Unix 時間戳比對，請使用{" "}
          <ToolLink id="epoch-converter" locale="zh-Hant">
            Epoch 時間戳記轉換器
          </ToolLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "crontab 中的 */15 * * * * 是甚麼意思？",
      answer:
        "它會每 15 分鐘執行一次：每天每小時的第 0、15、30 與 45 分。分鐘欄位中的 */15 是在整個 0-59 範圍上的間隔。",
    },
    {
      question: "如何讓 cron 工作只在平日執行？",
      answer:
        "在星期欄位填入 1-5（或 MON-FRI）。0 9 * * 1-5 會在週一到週五的 09:00 執行，工具會把它說明為「在第 0 分, 在第 9 時, 在每週第 1-5 天」。",
    },
    {
      question: "cron 中的星期日是 0 還是 7？",
      answer: "兩者都是。星期欄位的 0 和 7 都是星期日，工具會在欄位明細中把 7 正規化為 0。星期一是 1，星期六是 6。",
    },
    {
      question: "為甚麼工具會拒絕我的 6 欄位運算式？",
      answer:
        "crontab 行剛好有五個排程欄位，從分鐘開始。用來表示秒數的第六個欄位是某些函式庫與排程器的功能，不是 cron 的功能。6 欄位的運算式請使用本站的 CRON 表達式解析器。",
    },
    {
      question: "cron 使用哪個時區？",
      answer:
        "它使用執行 cron 常駐程式的機器或服務的時區，在許多伺服器上是 UTC。本工具會以你瀏覽器的時區評估排程，並以 UTC 列出執行時間，所以在依賴固定的小時之前，請先確認伺服器的時區。",
    },
  ],
};
