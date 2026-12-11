import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "區塊編號與時間戳記轉換器",
  features: [
    "估算某個區塊編號的時間戳記",
    "估算某個 Unix 時間戳記或日期所對應的區塊編號",
    "支援 Ethereum、Polygon、BSC、Arbitrum 與 Optimism 的出塊時間",
    "每條鏈都有內建的近期參考區塊，也可以使用你自己的參考點",
    "接受帶有千分位分隔符號的數字",
    "顯示所選鏈的每日區塊數",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="估算區塊的時間，或某個時間的區塊">
        <P>
          先在 <strong>選擇鏈</strong> 中挑選一條鏈，再選擇模式：
          <strong>區塊 → 時間戳記</strong> 或 <strong>時間戳記 → 區塊</strong>。輸入{" "}
          <strong>區塊編號</strong>（或 <strong>目標時間戳記（Unix）</strong> 或{" "}
          <strong>目標日期</strong>），然後按下 <strong>轉換</strong>。結果會顯示估算出的區塊或 Unix
          時間戳記、以你瀏覽器時區表示的日期（下方附上 ISO 8601 UTC 格式）、每日區塊數，以及計算時使用的出塊時間。
        </P>
        <P>
          本工具不會查詢鏈上資料。它是將每條鏈固定的出塊時間，乘上與參考點（一個時間戳記已知的區塊）之間的距離：
        </P>
        <Pre label="公式">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          如果 <strong>參考區塊</strong> 和 <strong>參考時間戳記</strong>{" "}
          都留空，工具會使用所選鏈上一個內建了區塊頭時間戳記的近期區塊，並在結果下方的註記中標明是哪一個。兩個欄位都填入，就會改用你自己的參考點；只填其中一個則會顯示錯誤。
        </P>
        <Table
          caption="出塊時間與內建參考點"
          head={["鏈", "使用的出塊時間", "每日區塊數", "內建參考點"]}
          rows={[
            ["Ethereum", "12 秒", "7,200", "區塊 26,600,000，時間戳記 1796908139"],
            ["Polygon", "1.5 秒", "57,600", "區塊 98,800,000，時間戳記 1796905507"],
            ["BSC", "0.45 秒", "192,000", "區塊 138,000,000，時間戳記 1796666834"],
            ["Arbitrum", "0.25 秒", "345,600", "區塊 530,000,000，時間戳記 1796360537"],
            ["Optimism", "2 秒", "43,200", "區塊 160,000,000，時間戳記 1795598777"],
          ]}
        />
        <P>
          數字欄位接受千分位分隔符號，所以 <C>20,000,000</C>、<C>20_000_000</C> 和{" "}
          <C>20 000 000</C> 都代表區塊 20,000,000。其他不是整數的輸入，例如 <C>20abc</C> 或{" "}
          <C>1,0000</C>，都會被拒絕並顯示錯誤。切換鏈或模式會清除結果，但會保留你輸入的內容，包括參考點。所有計算都在你的瀏覽器中完成，你輸入的任何內容都不會傳送到任何地方。
        </P>
      </Section>

      <Section title="實際範例與誤差有多大">
        <P>
          Ethereum 區塊 20,000,000 的區塊頭時間戳記是 <C>1717281407</C>。以它作為參考點，區塊 21,000,000 的結果是：
        </P>
        <Pre label="區塊 → 時間戳記，Ethereum">{`
參考區塊        20000000
參考時間戳記    1717281407
區塊編號        21000000

Unix 時間戳記   1729281407
ISO：           2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          區塊 21,000,000 的實際時間戳記是 <C>1729345547</C>，晚了 64,140 秒（將近 18 小時）。Ethereum
          每 12 秒有一個 slot，但有些 slot 沒有產生區塊，所以一百萬個區塊所花的時間會超過 1,200 萬秒。反過來換算，實際時間戳記{" "}
          <C>1729345547</C> 會換算成區塊 <C>21,005,345</C>，而不是 21,000,000。
        </P>
        <P>
          誤差會隨著與參考點的距離而增加。參考欄位留空時，同一個時間戳記會從內建的區塊 26,600,000 往回推算，落在區塊{" "}
          <C>20,969,784</C>；而區塊 18,000,000 會算出 <C>1693708139</C>{" "}
          （2023-09-03T02:28:59Z），比它的實際時間戳記 <C>1693066895</C> 晚了 641,244 秒（約 7.4
          天）。對於較舊的區塊，請輸入接近目標的參考點。各條鏈也有各自造成誤差的原因：
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong>{" "}
            是在交易到達時才產生區塊，而不是依照固定的時鐘，所以 0.25 秒只是粗略的平均值。它的{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              區塊編號與時間文件
            </Ext>{" "}
            也說明了為甚麼在那裡，合約中的 <C>block.number</C> 回傳的是 Ethereum 的區塊編號。
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong> 和 <strong>Polygon</strong>{" "}
            都曾在過去的硬分叉中縮短出塊間隔（BSC 一開始是 3 秒，Polygon 約為 2
            秒），所以目前的出塊時間並不適用於較舊的區塊。請使用接近目標的參考點。
          </Item>
          <Item>
            <strong>Ethereum</strong> 在 The Merge（區塊 15,537,394）之前是工作量證明區塊，平均約 13
            秒一個。請讓參考點和目標位於該區塊的同一側。
          </Item>
        </List>
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>按下「使用現在」卻沒有對應的區塊。</strong><strong>使用現在</strong>{" "}
            只會把目前時間填入參考時間戳記。參考區塊必須是該鏈在那一刻的最新區塊編號，可以從區塊瀏覽器或節點取得；兩個欄位只填了一個時，工具會要求你填入另一個。
          </Item>
          <Item>
            <strong>用毫秒代替秒。</strong>區塊時間戳記是 Unix 秒數，目前的日期是 10 位數。JavaScript 的{" "}
            <C>Date.now()</C> 產生的 13 位數值是以毫秒為單位。
          </Item>
          <Item>
            <strong>使用另一條鏈的參考點。</strong>參考點必須來自 <strong>選擇鏈</strong>{" "}
            中選取的那條鏈；某條鏈的區塊編號在另一條鏈上毫無意義。
          </Item>
        </List>
        <P>
          <strong>目標日期</strong> 會被當作 UTC 午夜：<C>2024-10-19</C> 會變成{" "}
          <C>1729296000</C>，以上面區塊 20,000,000 的參考點換算後是區塊 <C>21,001,216</C>
          。估算出的區塊會無條件捨去，而早於該鏈第一個區塊的時間會被拒絕。
        </P>
      </Section>

      <Section title="取得精確的數值">
        <P>
          每個區塊頭都儲存了自己的時間戳記，所以當你需要的是實際數值而不是估算值時，請查詢節點。{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          這個 JSON-RPC 方法會以十六進位回傳它，而{" "}
          <Ext href="https://getfoundry.sh/cast/overview">Foundry 的 cast</Ext> 則有兩個方向的指令：
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          估算值在規劃時仍然很有用：例如 2 天的 timelock 涵蓋多少個區塊，或是在某個區塊結束的治理投票大約何時截止。要把 Unix
          結果轉換成其他格式，請使用{" "}
          <ToolLink id="epoch-converter" locale="zh-Hant">
            Epoch 時間戳記轉換器
          </ToolLink>
          。對於以秒計算的延遲，
          <ToolLink id="timelock-transaction-builder" locale="zh-Hant">
            Timelock 交易建構器
          </ToolLink>{" "}
          可以幫你準備排程的呼叫。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 Ethereum 區塊編號轉換成日期？",
      answer:
        "要得到精確答案，請讀取區塊頭：eth_getBlockByNumber 會以 Unix 秒數回傳它的時間戳記。要估算的話，把區塊輸入這個轉換器；它在 Ethereum 上每個區塊加 12 秒，從內建的近期區塊，或從你輸入的參考區塊與時間戳記開始計算。",
    },
    {
      question: "每天會產生多少個區塊？",
      answer:
        "依照本工具使用的出塊時間：Ethereum 7,200 個（12 秒）、Polygon 57,600 個（1.5 秒）、BSC 192,000 個（0.45 秒）、Arbitrum 345,600 個（0.25 秒），Optimism 43,200 個（2 秒）。實際數量會有差異，因為 Ethereum 會錯過一些 slot，而 Arbitrum 是依需求產生區塊。",
    },
    {
      question: "為甚麼估算值和區塊瀏覽器的不一樣？",
      answer:
        "本工具假設每個區塊所花的時間都剛好等於該鏈的出塊時間。實際的鏈會跳過 slot、不規律地產生區塊，或在硬分叉中改變了出塊時間，所以誤差會隨著與參考區塊的距離而增加。在 Ethereum 上從區塊 20,000,000 到 21,000,000，估算值大約早了 18 小時。",
    },
    {
      question: "我需要參考區塊嗎？",
      answer:
        "不需要。沒有參考區塊時，工具會從所選鏈上一個區塊頭時間戳記已知的近期區塊開始計算。對於離該區塊很遠的區塊或日期，請輸入接近目標的參考區塊及其時間戳記，以得到更好的估算值。",
    },
    {
      question: "這個轉換器會呼叫 RPC 節點嗎？",
      answer:
        "不會。它在你的瀏覽器中，根據固定的出塊時間與內建或輸入的參考點做計算，不會透過網路傳送任何資料。",
    },
  ],
};
