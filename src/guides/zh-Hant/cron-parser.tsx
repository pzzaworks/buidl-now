import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "每 5 分鐘", "1 月 15 日 10:10、10:15、10:20"],
  ["30 3 * * *", "每天 03:30", "1 月 16、17、18 日 03:30"],
  ["0 9 * * 1-5", "平日 09:00", "1 月 16 日（五）、1 月 19 日（一）、1 月 20 日（二）09:00"],
  ["0 0 1 * *", "每月 1 日午夜", "2 月 1 日、3 月 1 日、4 月 1 日 00:00"],
  ["0 */6 * * *", "每 6 小時，整點執行", "1 月 15 日 12:00、1 月 15 日 18:00、1 月 16 日 00:00"],
  ["*/15 9-17 * * 1-5", "平日 09:00 到 17:45，每 15 分鐘", "1 月 15 日 10:15、10:30、10:45"],
  ["0 0 1,15 * *", "每月 1 日與 15 日午夜", "2 月 1 日、2 月 15 日、3 月 1 日"],
  ["0 12 * * SUN", "每週日中午", "1 月 18 日、1 月 25 日、2 月 1 日 12:00"],
  ["0 0 L * *", "每月最後一天午夜", "1 月 31 日、2 月 28 日、3 月 31 日"],
  ["0 0 * * 5L", "每月最後一個週五午夜", "1 月 30 日、2 月 27 日、3 月 27 日"],
  ["0 0 * * 1#1", "每月第一個週一午夜", "2 月 2 日、3 月 2 日、4 月 6 日"],
  ["@weekly", "每週日午夜", "1 月 18 日、1 月 25 日、2 月 1 日"],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Cron 運算式解析器",
  features: [
    "以白話文字說明 cron 運算式",
    "以 ISO 8601 UTC 列出接下來 1 到 20 次的執行時間",
    "支援 5 欄位與 6 欄位（含秒）運算式",
    "支援範圍、清單、間隔、L、#、H 以及 @daily 這類巨集",
    "常見排程一鍵套用預設值",
  ],
  body: (
    <>
      <Section title="解析 cron 運算式">
        <P>
          輸入或貼上像 <C>*/5 * * * *</C> 這樣的運算式，選擇要顯示接下來幾次執行（1 到 20 次），再按{" "}
          <strong>解析運算式</strong>。你會得到一行排程說明，以及以 UTC 的 ISO 8601 時間戳表示的下次執行時間，可以直接複製。無效的運算式則會改為顯示解析器的錯誤訊息，例如{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>。
        </P>
        <P>
          排程是在你的瀏覽器中，以開放原始碼的{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext>{" "}
          函式庫（5.4 版）並依你瀏覽器的本地時區計算，然後以 UTC 輸出。本工具不會把運算式傳送到伺服器，也不會儲存它。說明涵蓋分鐘、小時、日期、月份與星期；對於它沒有對應句子的形式（秒數不是 0、使用 <C>L</C>、<C>#</C>{" "}
          或同時設定兩個日期欄位），它會顯示「依排程執行」，此時以執行時間清單為準。若要{" "}
          <ToolLink id="cron-generator" locale="zh-Hant">
            以視覺化方式建立 cron 運算式
          </ToolLink>
          ，請使用產生器，再把結果貼到這裡。
        </P>
      </Section>

      <Section title="Cron 語法速查表">
        <P>標準的運算式有五個以空格分隔的欄位。如果給了六個，第一個就是秒。</P>
        <Table
          head={["欄位", "允許的值", "備註"]}
          rows={[
            ["秒（選用，僅限 6 欄位）", "0-59", "有六個欄位時為第一個欄位"],
            ["分鐘", "0-59", ""],
            ["小時", "0-23", "24 小時制"],
            ["月中日", "1-31", <>也可用 <C>L</C></>],
            ["月", "1-12", <>也可用 <C>JAN</C>-<C>DEC</C></>],
            ["星期", "0-7", <>0 和 7 都是星期日；也可用 <C>SUN</C>-<C>SAT</C></>],
          ]}
        />
        <Table
          head={["語法", "意義", "範例"]}
          rows={[
            [<C key="c">*</C>, "任何值", <><C>* * * * *</C> 每分鐘</>],
            [<C key="c">?</C>, "任何值（* 的別名）", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "清單", <><C>0 0 1,15 * *</C> 每月 1 日與 15 日</>],
            [<C key="c">-</C>, "範圍", <><C>0 9 * * 1-5</C> 週一到週五</>],
            [<C key="c">/</C>, "間隔", <><C>*/5</C> 每隔 5 個值；<C>5/15</C> 表示 5、20、35、50</>],
            [<C key="c">L</C>, "最後", <>月中日欄位的 <C>L</C> 是最後一天；星期欄位的 <C>5L</C> 是最後一個週五</>],
            [<C key="c">#</C>, "當月第 N 個星期幾", <><C>1#1</C> 第一個週一，<C>2#3</C> 第三個週二</>],
            [<C key="c">H</C>, "由系統替你挑選的值", <><C>H 3 * * *</C> 在 3 點這個小時內執行一次；在這裡每次解析的分鐘都是隨機的</>],
          ]}
        />
        <P>
          巨集：<C>@yearly</C>（等同 <C>@annually</C>）、<C>@monthly</C>、<C>@weekly</C>、
          <C>@daily</C>、<C>@hourly</C>，另外還有 <C>@minutely</C>、<C>@secondly</C>、
          <C>@weekdays</C> 與 <C>@weekends</C>。它們必須是小寫。<C>@reboot</C>、
          <C>@midnight</C> 以及 Quartz 的 <C>W</C>（最接近的平日）都不支援，會回傳錯誤。
        </P>
      </Section>

      <Section title="常見的 cron 範例">
        <P>
          以下是每個運算式接下來的三次執行，從 2026-01-15 10:07 UTC（星期四）起算，時區設為 UTC。在工具中點選預設值，或貼上任一列，即可對照你自己的時鐘檢查。
        </P>
        <Table head={["運算式", "意義", "接下來 3 次執行（UTC）"]} rows={exampleRows} />
        <P>
          有一個陷阱：當月中日與星期兩個欄位都有設定時，只要<em>其中一個</em>符合，cron 就會執行。
          <C>0 0 1-7 * 1</C> 不是「第一個週一」；它會在每個週一以及每月 1 到 7 日的每一天觸發（1 月 19 日、1 月 26 日、2 月 1 日、2 月 2 日）。要表示第一個週一，請使用{" "}
          <C>0 0 * * 1#1</C>。
        </P>
      </Section>

      <Section title="5 欄位、6 欄位（含秒）與 Quartz 的差異">
        <List>
          <Item>
            <strong>Unix cron（5 個欄位）</strong>：分鐘、小時、月中日、月、星期。crontab 檔案使用的就是這種格式，最小單位是一分鐘。
          </Item>
          <Item>
            <strong>秒數在最前面的 6 個欄位</strong>：cron-parser 以及其他幾個 JavaScript 排程器採用這種格式。
            <C>0 30 9 * * *</C> 是每天 09:30:00，而 <C>*/10 * * * * *</C>{" "}
            會每 10 秒執行一次（10:07:10、10:07:20、10:07:30）。
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>
            （Java）：6 或 7 個欄位，秒數在最前面，最後可選擇加上年份。兩個日期欄位之一必須是 <C>?</C>
            ，而星期的範圍是 1-7，其中 1 是星期日。
          </Item>
        </List>
        <P>
          本解析器採用 Unix 的編號方式，所以貼上的 Quartz 運算式可能代表不同的意思：Quartz 的{" "}
          <C>0 0 12 ? * 2</C> 是週一中午，但在這裡第 2 天是週二。含年份的 7 欄位運算式會被拒絕，並顯示「too many fields」。在不同系統之間複製排程之前，請先確認目標系統使用哪一種寫法。
        </P>
      </Section>

      <Section title="時區與日光節約時間">
        <P>
          cron 常駐程式會以它自己的時區評估運算式，而許多伺服器與代管排程服務使用的是 UTC。在 UTC 的機器上，
          <C>0 9 * * *</C> 會在 09:00 UTC 執行，也就是冬季紐約時間的 04:00。本工具會以你瀏覽器的時區評估運算式並輸出 UTC，所以在一月份設定為柏林時區的筆電上，
          <C>0 9 * * *</C> 會列出 <C>08:00:00.000Z</C>
          。如果你的伺服器以 UTC 執行，只有在你自己的時鐘也是 UTC 時，輸出中的小時才代表工作在伺服器上執行的小時。
        </P>
        <P>
          日光節約時間會讓本地排程相對於 UTC 移動。時區設為 <C>America/New_York</C> 時，
          <C>0 9 * * *</C> 在 2026 年 3 月 7 日之前於 14:00Z 執行，從 3 月 8 日起則於 13:00Z 執行。那一晚 02:30 並不存在，cron-parser 會改在本地時間 03:30 執行{" "}
          <C>30 2 * * *</C>；在 2026 年 11 月 1 日 01:30 出現兩次時，它只會執行一次{" "}
          <C>30 1 * * *</C>
          。其他 cron 實作處理這些時段的方式不同，所以請讓工作避開 01:00 到 03:00 的時段，或以 UTC 排程。要拿執行時間和日誌比對，你可以{" "}
          <ToolLink id="epoch-converter" locale="zh-Hant">
            把執行時間轉換成 Unix 時間戳
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="在程式碼中解析 cron">
        <P>
          同一個函式庫也能在 Node.js 中執行。傳入 <C>tz</C> 來固定時區，並傳入 <C>currentDate</C>{" "}
          從固定的時間點開始計算：
        </P>
        <Pre label="JavaScript（npm install cron-parser）">{`
import { CronExpressionParser } from "cron-parser";

const interval = CronExpressionParser.parse("*/15 9-17 * * 1-5", {
  currentDate: "2026-01-15T10:07:00Z",
  tz: "UTC",
});

for (const date of interval.take(3)) {
  console.log(date.toDate().toISOString());
}
// 2026-01-15T10:15:00.000Z
// 2026-01-15T10:30:00.000Z
// 2026-01-15T10:45:00.000Z
`}</Pre>
        <P>
          在 Python 中，<Ext href="https://pypi.org/project/croniter/">croniter</Ext> 可以做到同樣的事：
        </P>
        <Pre label="Python（pip install croniter）">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          在 <C>CronExpressionParser.parse</C> 外面包一層 <C>try</C>/<C>catch</C>{" "}
          也能當作驗證器：遇到超出範圍的值、未知的字元以及超過六個欄位時，它都會拋出錯誤。關於這個格式的背景知識，請參考{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipedia</Ext>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何解讀 cron 運算式？",
      answer:
        "由左到右讀五個欄位：分鐘、小時、月中日、月與星期。星號代表任何值，所以 30 3 * * * 是每一天 3 點的第 30 分，也就是每天 03:30。如果有六個欄位，第一個就是秒。",
    },
    {
      question: "cron 中的 */5 是甚麼意思？",
      answer:
        "它是間隔：從該欄位最小的值開始，每隔五個值取一次。在分鐘欄位中，*/5 表示第 0、5、10 分，依此類推直到 55，所以工作會每 5 分鐘執行一次。加上起始值會改變偏移量：5/15 表示第 5、20、35 與 50 分。",
    },
    {
      question: "如何查看 cron 工作接下來的執行時間？",
      answer:
        "把運算式貼到上方的解析器，選擇要顯示幾次執行（最多 20 次），再按「解析運算式」。工具會以 ISO 8601 UTC 時間戳列出接下來的執行，並依你瀏覽器的時區計算。在程式碼中，cron-parser 的 take() 或 croniter 的 get_next() 會回傳相同的清單。",
    },
    {
      question: "5 欄位與 6 欄位的 cron 有甚麼差別？",
      answer:
        "5 欄位的運算式從分鐘開始，所以最短的間隔是一分鐘。6 欄位的運算式在最前面加上秒數欄位，cron-parser 等函式庫支援這種格式：0 30 9 * * * 是每天 09:30:00。Quartz 也把秒數放在最前面，並允許以第七個欄位表示年份。",
    },
    {
      question: "cron 使用 UTC 還是本地時間？",
      answer:
        "cron 使用執行它的機器或服務的時區，而許多伺服器與代管排程服務使用 UTC。本工具會以你瀏覽器的時區評估運算式，並以 UTC 輸出結果。如果工作在意料之外的時間觸發，請比對伺服器的時區與你預想的時區。",
    },
    {
      question: "cron 中的 L 和 # 是甚麼意思？",
      answer:
        "L 表示最後：月中日欄位的 L 是當月最後一天，星期欄位的 5L 是最後一個週五。# 用來挑選當月第 n 個星期幾，所以 1#1 是第一個週一，2#3 是第三個週二。兩者都是傳統 Unix crontab 不接受的擴充語法，但 cron-parser 支援。",
    },
  ],
};
