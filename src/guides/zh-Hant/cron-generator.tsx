import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Cron 運算式產生器",
  features: [
    "用下拉選單建立 5 個欄位的 cron 運算式",
    "六個一鍵套用的常用排程預設值",
    "分鐘與小時的間隔值，以及工作日與週末組合",
    "以淺白文字說明運算式",
    "一鍵複製運算式",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="用下拉選單建立 cron 運算式">
        <P>
          在 <strong>分鐘</strong>、<strong>小時</strong>、<strong>日（每月）</strong>、
          <strong>月</strong> 與 <strong>星期</strong> 這五個下拉選單中各選一個值，
          <strong>Cron 運算式</strong>{" "}
          欄位就會隨之更新，旁邊附有複製按鈕。在它下方的 <strong>人類可讀的說明</strong>{" "}
          方塊會用淺白的文字把運算式唸回給你聽，讓你確認建立出來的就是你想要的。每個欄位一開始都是{" "}
          <strong>每（*）</strong>，也就是 <C>* * * * *</C>，「每分鐘」，而{" "}
          <strong>重設為預設值</strong> 會帶你回到這個狀態。
        </P>
        <P>
          <strong>快速預設值</strong>{" "}
          這一列會一次填好全部五個欄位：每分鐘、每小時、每天午夜、每天中午、每週一早上 9 點與每個工作日早上 9
          點。預設值只是起點；之後可以再修改任何下拉選單。例如，每個工作日早上 9 點會設定為{" "}
          <C>0 9 * * 1-5</C>，說明為「在第 0 分鐘, 在 上午9:00, 在工作日」。
        </P>
      </Section>

      <Section title="每個下拉選單提供的選項">
        <Table
          caption="每個欄位可用的值"
          head={["欄位", "選項", "範圍"]}
          rows={[
            ["分鐘", <>每、<C>*/5</C>、<C>*/10</C>、<C>*/15</C>、<C>*/30</C>，或單一分鐘</>, "0-59"],
            ["小時", <>每、<C>*/2</C>、<C>*/4</C>、<C>*/6</C>、<C>*/12</C>，或單一小時</>, "0-23"],
            ["日（每月）", "每，或單一日期", "1-31"],
            ["月", "每，或以名稱選擇月份（儲存為其數字）", "1-12"],
            ["星期", <>每、工作日（<C>1-5</C>）、週末（<C>0,6</C>），或單一星期幾</>, "0-6，星期日為 0"],
          ]}
        />
        <P>
          小時清單以 <C>09:00</C>{" "}
          的形式顯示值，方便瀏覽，但只有小時會寫入運算式；分鐘來自「分鐘」欄位。所以分鐘 30 搭配小時{" "}
          <C>*/2</C> 會得到 <C>30 */2 * * *</C>，「在第 30 分鐘, 每 2 小時」；而分鐘 0、小時 0、日（每月）1
          與月份一月會得到 <C>0 0 1 1 *</C>，「在第 0 分鐘, 在 上午12:00, 在每月的第 1 天, 在1月」。
        </P>
        <P>
          下拉選單涵蓋單一值、幾個間隔值以及兩種工作日組合。cron 本身還接受像 <C>0,30</C> 這樣的清單、像{" "}
          <C>9-17</C>{" "}
          這樣的範圍、任何欄位上的間隔，以及月份或星期的名稱。若要使用這些語法，請複製產生的運算式，手動編輯，然後貼到{" "}
          <ToolLink id="cron-parser" locale="zh-Hant">CRON 表達式解析器</ToolLink>{" "}
          查看接下來的執行時間。解析器的指南中也有完整的語法速查表。
        </P>
      </Section>

      <Section title="正確解讀說明">
        <P>
          說明是逐欄位組合而成，並以逗號連接。它是用來快速檢查的，而不是排程模擬器，但它遵循 cron
          執行工作時所使用的規則：
        </P>
        <List>
          <Item>
            <strong>間隔或 <C>*</C> 的分鐘搭配固定的小時，會執行好幾次。</strong>{" "}
            <C>*/15 9 * * *</C> 的說明是「每 15 分鐘, 從 上午9:00 到 上午9:45」：共執行四次，分別在
            09:00、09:15、09:30 與 09:45。<C>* 9 * * *</C> 則是「每分鐘, 從 上午9:00 到 上午9:59」，共 60
            次。若只要執行一次，請把「分鐘」欄位設為一個數字：分鐘 0 搭配小時 9 會得到{" "}
            <C>0 9 * * *</C>，「在第 0 分鐘, 在 上午9:00」。
          </Item>
          <Item>
            <strong>間隔分鐘搭配間隔小時。</strong><C>*/15 */2 * * *</C> 的說明是「每 15 分鐘, 每 2
            小時」。兩個間隔都會套用：工作會在每隔一小時的那一小時內每 15 分鐘執行一次，從 00:00 到
            00:45，接著是 02:00 到 02:45，依此類推。
          </Item>
          <Item>
            <strong>同時設定每月日期與星期幾，代表任一天都符合。</strong>{" "}
            <C>0 0 15 * 1</C> 的說明是「在第 0 分鐘, 在 上午12:00, 在每月的第 15 天或在星期一」。標準的 cron
            會在 15 號<em>以及</em>每個星期一執行它：當兩個日期欄位都有限制時，符合其中任一個的日子都算數。
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5) 手冊</Ext>{" "}
            明確說明了這一點。月份仍然會同時限制兩者，所以 <C>0 9 1 1 1-5</C> 的說明是「在第 0 分鐘, 在
            上午9:00, 在每月的第 1 天或在工作日, 在1月」。若只想用其中一個條件限制，請把兩個日期欄位的其中一個保留為「每」。
          </Item>
          <Item>
            <strong>時間以 12 小時制顯示。</strong>小時 0 是上午12:00（午夜），小時 12
            是下午12:00（中午）。運算式本身則一律使用 24 小時制。
          </Item>
        </List>
        <P>
          如果不確定，請把運算式貼到{" "}
          <ToolLink id="cron-parser" locale="zh-Hant">解析器</ToolLink> 或{" "}
          <ToolLink id="crontab-guru" locale="zh-Hant">Crontab Guru</ToolLink>，它們會列出實際即將到來的執行時間。
        </P>
      </Section>

      <Section title="運算式的使用場合">
        <P>
          輸出採用 Unix cron 經典的五欄位格式，定義於{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab 規格
          </Ext>
          。同樣的五個欄位在大多數排程器中都能使用，只有些許差異：
        </P>
        <Pre label="crontab -e">{`
# minute hour day-of-month month day-of-week  command
0 9 * * 1-5  /usr/local/bin/backup.sh
`}</Pre>
        <Pre label="GitHub Actions">{`
on:
  schedule:
    - cron: "0 9 * * 1-5"
`}</Pre>
        <Pre label="Kubernetes CronJob">{`
spec:
  schedule: "0 9 * * 1-5"
  timeZone: "Etc/UTC"
`}</Pre>
        <List>
          <Item>
            crontab 中的一行會以伺服器的時區執行。
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              GitHub Actions 排程
            </Ext>{" "}
            一律以 UTC 執行，在 runner 忙碌時可能會延遲開始，而且執行頻率不會高於每 5 分鐘一次。
          </Item>
          <Item>
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              Kubernetes CronJob
            </Ext>{" "}
            會使用控制器的時區，除非你設定了 <C>timeZone</C>。
          </Item>
          <Item>
            Quartz 與 Spring 預期六個或更多欄位，並以秒數開頭，所以本工具產生的五欄位運算式在那裡需要在前面加上一個{" "}
            <C>0</C>。Quartz 還要求兩個日期欄位的其中一個使用 <C>?</C>。
          </Item>
        </List>
        <P>
          由於你選擇的小時會以排程器所使用的時區來解讀，請先決定好時區。UTC 伺服器上的早上 9
          點並不是你辦公室的早上 9 點。若要把預計的執行時間轉換成 Unix 時間戳記，以便和日誌比對，請使用{" "}
          <ToolLink id="epoch-converter" locale="zh-Hant">Epoch 時間戳記轉換器</ToolLink>。
        </P>
      </Section>

      <Section title="在你的瀏覽器中執行">
        <P>
          運算式與其說明是在你變更下拉選單時，由頁面中的 JavaScript
          建立的。沒有任何內容會被傳送到伺服器或被儲存，而且本工具不會排程或執行任何東西：它只會寫出你要貼到自己排程器中的文字。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何建立每個工作日早上 9 點執行的 cron 運算式？",
      answer:
        "按下「每個工作日早上 9 點」預設值，或將分鐘設為 0、小時設為 9、星期設為「工作日（1-5）」。結果是 0 9 * * 1-5。它會在你貼上的排程器所使用的時區中，於 09:00 執行。",
    },
    {
      question: "cron 運算式中的 */15 是甚麼意思？",
      answer:
        "它是一個間隔：從最小值開始，該欄位每隔 15 個值取一次。在分鐘欄位中，*/15 會在其他欄位允許的每個小時的第 0、15、30 與 45 分鐘執行。",
    },
    {
      question: "為甚麼我的工作執行的天數比預期多？",
      answer:
        "如果你同時設定了「日（每月）」與「星期」，標準的 cron 會在其中任一個符合時執行工作，說明中也會這樣寫：0 0 15 * 1 的說明是「在每月的第 15 天或在星期一」，並會在 15 號以及每個星期一執行。若只想用其中一個條件限制，請把兩個欄位的其中一個保留為「每（*）」。",
    },
    {
      question: "可以建立包含範圍或清單的運算式嗎？",
      answer:
        "下拉選單提供單一值、幾個間隔值，以及工作日與週末組合。若要使用像 0,30 這樣的清單或像 9-17 這樣的範圍，請複製運算式，手動編輯，再用 CRON 表達式解析器檢查執行時間。",
    },
    {
      question: "cron 產生器會使用我的時區嗎？",
      answer:
        "不會。cron 運算式本身沒有時區。你選擇的小時會以執行工作的系統所在的時區來解讀，在 GitHub Actions 與許多伺服器上都是 UTC。",
    },
  ],
};
