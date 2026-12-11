import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "交易追蹤視覺化工具",
  features: [
    "貼上 callTracer JSON，或依交易 hash 擷取 trace",
    "可收合的呼叫樹，包含 CALL、DELEGATECALL、STATICCALL、CREATE 與 CREATE2 frame",
    "每個 frame 都顯示函式選擇器、gas 用量與 gas 上限、金額以及錯誤",
    "失敗的 frame 會標示為「失敗」",
    "以 ETH 顯示的金額、總呼叫數、最大呼叫深度以及交易的執行 gas",
    "可複製位址、input 與 output 資料",
  ],
  body: (
    <>
      <Section title="視覺化呼叫 trace">
        <P>
          在 <strong>輸入方式</strong> 下，選擇 <strong>Trace JSON</strong> 來貼上你已經取得的
          trace，或選擇 <strong>交易雜湊</strong> 來擷取 trace。在 JSON 模式中，貼上{" "}
          <C>callTracer</C> trace 的結果，然後按下 <strong>解析並視覺化</strong>。在 hash 模式中，輸入
          hash 以及一個其節點會回應 <C>debug_traceTransaction</C> 的 RPC URL，然後按下{" "}
          <strong>擷取並視覺化</strong>。工具會送出這個請求：
        </P>
        <Pre label="JSON-RPC 請求">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          結果是一棵每個呼叫 frame 各佔一個方塊的樹，一開始全部展開。點擊含有子項目的 frame
          即可收合或展開它；在兩種輸入模式中，樹上方的 <strong>重新整理</strong>{" "}
          都會再次展開所有 frame。每個方塊會顯示呼叫類型、作為函式選擇器的 input 前四個位元組、附有複製按鈕的縮短版{" "}
          <strong>傳送方：</strong> 與 <strong>接收方：</strong> 位址、以十進位的 gas 用量 / gas 上限表示的{" "}
          <strong>Gas：</strong>、不為零時以 ETH 表示的金額（將滑鼠移到上面可看到原始的十六進位
          wei），以及 input 與 output 資料。含有 <C>error</C> 欄位的 frame 會變成紅色，加上{" "}
          <strong>失敗</strong> 標記，並顯示錯誤文字。
        </P>
      </Section>

      <Section title="callTracer 格式">
        <P>
          Geth 內建的{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          會為每個呼叫 frame 回傳一個物件，巢狀的 frame 則放在 <C>calls</C> 中。數字以十六進位字串表示。其他實作了{" "}
          <C>callTracer</C> 的用戶端與服務供應商也會回傳相同的結構。以下是包含三層巢狀 frame 的縮短範例：
        </P>
        <Pre label="callTracer 輸出（已縮短）">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="樹中的呼叫類型"
          head={["類型", "意義"]}
          rows={[
            [<C key="t">CALL</C>, "一般呼叫；在目標合約的 storage 中執行目標合約的程式碼，並且可以傳送 ETH"],
            [<C key="t">STATICCALL</C>, "唯讀呼叫；其中任何狀態變更都會 revert"],
            [<C key="t">DELEGATECALL</C>, "在呼叫者的 storage 中執行目標合約的程式碼，並沿用呼叫者的 msg.sender 與 msg.value"],
            [<C key="t">CREATE / CREATE2</C>, "部署合約；to 位址就是新的合約"],
          ]}
        />
        <P>
          以這個範例來說，根方塊會顯示 <C>0xa9059cbb</C>、<C>Gas：50000 / 200000</C> 與{" "}
          <C>金額：1 ETH</C>。十六進位的 wei 金額 <C>0xde0b6b3a7640000</C>{" "}
          會精確轉換，不會四捨五入，所以即使是非常大或非常小的金額也會保留每一位數字；其他單位請使用{" "}
          <ToolLink id="eth-unit-converter" locale="zh-Hant">ETH 單位轉換器</ToolLink>
          。若要知道選擇器的名稱，請在{" "}
          <ToolLink id="method-id-finder" locale="zh-Hant">智慧合約方法 ID 查找器</ToolLink>{" "}
          中查詢；若要讀取參數，請用{" "}
          <ToolLink id="abi-encoder" locale="zh-Hant">ABI 編碼／解碼器</ToolLink>{" "}
          解碼前四個位元組之後的 input。
        </P>
      </Section>

      <Section title="正確解讀統計數字">
        <P>
          樹的上方有三個數字。以範例 trace 來說，它們是：
        </P>
        <Table
          caption="範例 trace 的統計數字"
          head={["統計項目", "值", "計算方式"]}
          rows={[
            ["總呼叫數", "4", "所有 frame，包含根 frame"],
            ["最大深度", "2", "最深 frame 的巢狀層級；根 frame 的深度為 0"],
            ["總 Gas", "50,000", "根 frame 的 gasUsed"],
          ]}
        />
        <P>
          總 Gas 是根 frame 的 <C>gasUsed</C>，也就是整筆交易使用的 gas。frame 的 <C>gasUsed</C>{" "}
          已經包含了它所發出之呼叫的 gas，所以工具不會再把巢狀 frame 加進去：在這裡把它們加總會得到 50000 +
          2600 + 10000 + 5000，等於把巢狀的 gas 重複計算。在 Geth 上，根 frame 的值就是收據的{" "}
          <C>gasUsed</C>。若要查看單一巢狀呼叫的成本，請看它方塊中的 <strong>Gas：</strong> 那一行。
        </P>
      </Section>

      <Section title="常見問題">
        <List>
          <Item>
            <strong>方法不存在。</strong>許多公開的 RPC 端點會停用 <C>debug</C>{" "}
            命名空間。節點的訊息會顯示在 <C>RPC 錯誤：</C> 之後。請使用提供 tracing 的服務供應商，或本機節點或
            Anvil fork。追蹤舊交易需要 archive node，或是能夠重新執行這些交易的節點。
          </Item>
          <Item>
            <strong>擷取時發生網路錯誤。</strong>請求是從你的瀏覽器發出的，所以 RPC
            必須允許跨來源請求。本機節點通常需要啟用 CORS。
          </Item>
          <Item>
            <strong>tracer 錯誤。</strong>請只貼上 <C>callTracer</C> 的輸出。預設的 struct
            logger（逐一列出 opcode）與 <C>prestateTracer</C>{" "}
            的結構不同，會得到空白或損壞的樹。
          </Item>
          <Item>
            <strong>無效的 JSON。</strong>瀏覽器解析器的訊息會顯示在 <C>錯誤：</C> 之後。請貼上{" "}
            <C>result</C> 物件，而不是整個 JSON-RPC 回應。
          </Item>
          <Item>
            <strong>沒有解碼後的 revert 原因。</strong>失敗的 frame 會顯示 tracer 的 <C>error</C>{" "}
            文字，例如 <C>execution reverted</C>。將它的 <strong>輸出：</strong> 複製到{" "}
            <ToolLink id="revert-reason-decoder" locale="zh-Hant">Revert 原因解碼器</ToolLink>{" "}
            即可讀取訊息或自訂錯誤。
          </Item>
        </List>
      </Section>

      <Section title="隱私">
        <P>
          在 Trace JSON 模式中，一切都在你的瀏覽器中執行，不會傳送任何內容。在交易雜湊
          模式中，你的瀏覽器會把附有 hash 的 <C>debug_traceTransaction</C> 直接傳送到你輸入的 RPC
          URL，因此該服務供應商會看到你追蹤了哪一筆交易。過程中不會經過任何 Buidl Now! 伺服器。對於你在
          trace 中發現的 <C>DELEGATECALL</C>，
          <ToolLink id="delegatecall-analyzer" locale="zh-Hant">Delegatecall 儲存分析器</ToolLink>{" "}
          可以協助檢查 storage 配置。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何取得交易 trace？",
      answer:
        "在有開放 debug 命名空間的節點上，以交易 hash 與 {\"tracer\":\"callTracer\"} 呼叫 debug_traceTransaction，例如使用 cast rpc 或 curl。把 result 物件貼到工具中，或讓工具在「交易雜湊」模式中替你發出請求。",
    },
    {
      question: "為甚麼我的 RPC 說 debug_traceTransaction 無法使用？",
      answer:
        "tracing 的成本很高，所以許多公開端點會關閉 debug 命名空間。請使用包含 tracing 的服務方案、自行執行啟用 debug 的節點，或在本機 fork 上進行追蹤。舊交易還需要 archive node，或是能夠重新執行歷史區塊的節點。",
    },
    {
      question: "總 Gas 就是我的交易所使用的 gas 嗎？",
      answer:
        "是的。總 Gas 是根 frame 的 gasUsed，它已經包含了每個巢狀呼叫的 gas，所以巢狀的 gas 不會被重複計算。在 Geth 上，它等於收據的 gasUsed。每個方塊的 Gas 那一行則顯示該呼叫及其子呼叫所使用的 gas。",
    },
    {
      question: "紅色的「失敗」frame 是甚麼意思？",
      answer:
        "callTracer 將該 frame 標記了錯誤，例如 execution reverted 或 out of gas。內部呼叫失敗不一定會讓整筆交易失敗：呼叫者可以捕捉它並繼續執行。請確認根 frame 是否也被標記為「失敗」。",
    },
  ],
};
