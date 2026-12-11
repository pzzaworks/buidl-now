import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Epoch 轉換器：Unix 時間戳記轉日期，也能反向轉換",
  features: [
    "即時顯示目前的 Unix epoch 時間",
    "Unix 時間戳記轉 ISO 8601 日期（UTC）",
    "日期轉 Unix 時間戳記",
    "自動偵測秒、毫秒、微秒與奈秒",
    "批次轉換，每行一個時間戳記",
    "將秒數轉換為天、時、分、秒",
  ],
  body: (
    <>
      <Section title="轉換 Unix 時間戳記">
        <P>頂端的方框會以秒為單位顯示目前的 Unix epoch 時間，每秒跳動一次，下方則以 UTC 日期顯示同一時刻。它下面有四個面板：</P>
        <List>
          <Item>
            <strong>時間戳記與日期。</strong>輸入或貼上時間戳記，ISO 8601 日期就會隨著輸入即時出現，欄位旁邊會顯示偵測到的單位（
            <C>s</C>、<C>ms</C>、<C>µs</C> 或 <C>ns</C>
            ）。它也能反向運作：在第二個欄位輸入日期，就會出現以秒為單位的時間戳記。在欄位為空時按下{" "}
            <strong>時間戳記轉人類可讀日期</strong>，會載入目前的秒數。
          </Item>
          <Item>
            <strong>手動輸入日期。</strong>填入年、月、日，以及選填的時、分、秒，就能得到以秒為單位的時間戳記。這些欄位會以你瀏覽器的本地時區解讀。
          </Item>
          <Item>
            <strong>批次轉換。</strong>貼上許多時間戳記，每行一個，一次全部轉換。
          </Item>
          <Item>
            <strong>秒轉天、時、分。</strong>把一段時間長度拆解成各個部分：<C>90061</C> 會變成{" "}
            <C>1 天 1 小時 1 分 1 秒</C>。
          </Item>
        </List>
        <P>所有計算都在你的瀏覽器中完成；本工具不會傳送或儲存你的時間戳記。</P>
      </Section>

      <Section title="秒還是毫秒？">
        <P>
          Unix 時間戳記計算的是自 1970-01-01T00:00:00Z 以來經過的時間，但各系統使用的單位不同：Unix 工具和大多數
          API 使用秒，JavaScript 使用毫秒，而有些資料庫、追蹤系統和高解析度日誌則使用微秒或奈秒。轉換器會根據數字的大小判斷單位：
        </P>
        <Table
          caption="時間戳記的單位與偵測方式"
          head={["單位", "目前的位數", "當數值為下列範圍時，以此單位解讀", "2024-01-01T00:00:00Z"]}
          rows={[
            ["秒（s）", "10", "小於 10^11", <C key="e">1704067200</C>],
            ["毫秒（ms）", "13", "10^11 到 10^14", <C key="e">1704067200000</C>],
            ["微秒（µs）", "16", "10^14 到 10^17", <C key="e">1704067200000000</C>],
            ["奈秒（ns）", "19", "10^17 以上", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          比較數值大小而不是計算位數，能讓較短的值和負值也得到正確結果。<C>946684800</C> 只有 9
          位數，但會被當作秒，得到 <C>2000-01-01T00:00:00.000Z</C>；<C>0</C> 就是 epoch 本身，而{" "}
          <C>-86400</C> 則是早一天的 <C>1969-12-31T00:00:00.000Z</C>。小數也能接受，所以 Python{" "}
          <C>time.time()</C> 的值，例如 <C>1700000000.123</C>，會變成{" "}
          <C>2023-11-14T22:13:20.123Z</C>。
        </P>
        <P>
          有兩個限制需要知道。輸出的精確度到毫秒，所以多出的微秒和奈秒位數會被捨棄：
          <C>1704067200123456789</C> 會顯示為 <C>2024-01-01T00:00:00.123Z</C>
          。另外，各個範圍只在邊界處重疊：1973-03-03 之前（小於 10^11）的毫秒時間戳記會被當作秒，而 5138
          年之後的秒數則會被當作毫秒。
        </P>
      </Section>

      <Section title="在你的程式語言中取得目前的 epoch">
        <P>每一行都標明它回傳的是秒還是毫秒；把兩者搞混是最常見的時間戳記錯誤。</P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC、ISO 8601 與時區">
        <P>
          Unix 時間戳記沒有時區：它代表的是一個在任何地方都相同的瞬間。轉換器會以 UTC 的 ISO 8601
          格式印出這個瞬間，例如 <C>2024-01-01T00:00:00.000Z</C>。結尾的 <C>Z</C>{" "}
          代表 UTC（偏移量為零）。要以本地時間解讀，請加上你的偏移量：同一個瞬間在東京（UTC+9）是 1 月 1 日
          09:00，在紐約（UTC-5）則是 12 月 31 日 19:00。Unix 時間也會忽略閏秒，所以每一天都剛好是 86,400 秒。
        </P>
        <SubSection title="你輸入的日期如何被解讀">
          <List>
            <Item>
              帶有 <C>Z</C> 或偏移量時，日期是精確的：<C>2024-01-01T03:00:00+03:00</C> 會得到{" "}
              <C>1704067200</C>。
            </Item>
            <Item>
              只有日期時，例如 <C>2024-01-01</C>，會被當作 UTC 午夜，同樣得到 <C>1704067200</C>。
            </Item>
            <Item>
              沒有偏移量的日期與時間，例如 <C>2024-01-01T00:00:00</C>
              ，以及「手動輸入日期」的欄位，都會使用你瀏覽器的本地時區。如果你指的是 UTC，請加上 <C>Z</C>。
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="批次轉換時間戳記">
        <P>
          從日誌、CSV 或資料庫查詢結果中複製一欄時間戳記，貼到「批次轉換」中並按下按鈕。每一行都會個別轉換，並各自偵測單位，所以秒和毫秒可以混在一起。空白行會被略過，任何不是時間戳記的內容都會被標示為「無效」：
        </P>
        <Pre label="時間戳記（每行一個）">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="結果">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → 無效`}</Pre>
        <P>結果有複製按鈕，所以你可以把轉換後的欄位貼回你的筆記或工單中。</P>
      </Section>

      <Section title="2038 年問題">
        <P>
          許多較舊的系統以有號 32 位元整數儲存 Unix 時間的秒數。它的最大值是 2<sup>31</sup> - 1 ={" "}
          <C>2147483647</C>，也就是 <C>2038-01-19T03:14:07.000Z</C>。再過一秒，計數器就會繞回{" "}
          <C>-2147483648</C>，而這些系統會把它解讀為 <C>1901-12-13T20:45:52.000Z</C>。
        </P>
        <P>
          解決方法是使用 64 位元的時間值，現代的 64 位元作業系統和程式語言都已經採用。風險在於舊的 32
          位元裝置、檔案格式、通訊協定和資料庫欄位：例如 MySQL 的 <C>TIMESTAMP</C> 型別就只到 2038-01-19
          03:14:07 UTC。無號 32 位元欄位可以撐得更久，直到 <C>4294967295</C> ={" "}
          <C>2106-02-07T06:28:15.000Z</C>。JavaScript 的日期不受影響：它們以 64
          位元浮點數計算毫秒，能表示的範圍遠遠超過這兩個日期。
        </P>
      </Section>

      <Section title="區塊鏈時間戳記">
        <P>
          Ethereum 和其他 EVM 鏈使用相同的時鐘。在 Solidity 中，<C>block.timestamp</C> 是以{" "}
          <C>uint256</C> 表示、以 Unix 秒為單位的區塊時間，所以你可以直接把它貼到轉換器中。自 The Merge
          以來，Ethereum 的 slot 間隔為 12 秒，所以兩個主網區塊之間的間隔一定是 12
          秒的倍數。請記住，時間戳記屬於區塊，而不是交易送出的那一刻。
        </P>
        <P>
          要從區塊高度換算出時間，請使用{" "}
          <ToolLink id="block-timestamp-converter" locale="zh-Hant">
            區塊編號 ⇔ 時間戳記
          </ToolLink>
          。關於 epoch 本身的背景知識，請參閱{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">Wikipedia 上的 Unix 時間條目</Ext>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "目前的 Unix epoch 時間是多少？",
      answer:
        "它是自 1970-01-01T00:00:00Z 以來經過的秒數，本頁頂端的方框會即時顯示，每秒更新一次。在程式碼中，JavaScript 的 Math.floor(Date.now() / 1000) 或 Python 的 int(time.time()) 都會回傳相同的值。",
    },
    {
      question: "為甚麼我的時間戳記是 13 位數？",
      answer:
        "它是以毫秒為單位，也就是 JavaScript 的 Date.now() 所使用的單位。除以 1000 就是秒，或直接原樣貼上：轉換器會自動偵測毫秒，也能偵測 16 位數的微秒和 19 位數的奈秒。",
    },
    {
      question: "如何把 epoch 時間轉換成日期？",
      answer:
        "把時間戳記貼到「Unix 時間戳記」欄位，UTC 的 ISO 8601 日期就會隨著輸入即時出現。例如 1704067200 會變成 2024-01-01T00:00:00.000Z。",
    },
    {
      question: "Unix 時間戳記是 UTC 嗎？",
      answer:
        "Unix 時間戳記本身沒有時區：它計算的是自 1970 年 1 月 1 日 UTC 午夜以來的秒數，所以同一個數字在任何地方都代表同一個瞬間。這個轉換器會把它顯示為以 Z 結尾的 UTC 日期。",
    },
    {
      question: "2038 年會發生甚麼事？",
      answer:
        "在 2038-01-19T03:14:07Z，Unix 時間會超過 2147483647，也就是有號 32 位元整數的最大值。仍以 32 位元儲存時間的系統會繞回一個負值，被解讀為 1901 年 12 月；64 位元系統則不受影響。",
    },
    {
      question: "如何在 JavaScript 或 Python 中取得目前的時間戳記？",
      answer:
        "在 JavaScript 中，Date.now() 回傳毫秒，Math.floor(Date.now() / 1000) 回傳秒。在 Python 中，int(time.time()) 回傳秒，time.time_ns() 回傳奈秒。",
    },
  ],
};
