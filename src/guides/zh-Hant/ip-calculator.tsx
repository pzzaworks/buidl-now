import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/ip-calculator-guide.test.tsx.

const prefixRows = [
  ["192.168.1.100/24", "255.255.255.0", "192.168.1.0", "192.168.1.255", "192.168.1.1 - 192.168.1.254", "256 / 254"],
  ["172.20.3.4/20", "255.255.240.0", "172.20.0.0", "172.20.15.255", "172.20.0.1 - 172.20.15.254", "4,096 / 4,094"],
  ["10.0.0.1/30", "255.255.255.252", "10.0.0.0", "10.0.0.3", "10.0.0.1 - 10.0.0.2", "4 / 2"],
  ["10.0.0.0/31", "255.255.255.254", "10.0.0.0", "10.0.0.1", "10.0.0.0 - 10.0.0.1", "2 / 2"],
  ["10.0.0.5/32", "255.255.255.255", "10.0.0.5", "10.0.0.5", "10.0.0.5 - 10.0.0.5", "1 / 1"],
].map(([input, mask, network, broadcast, hosts, counts]) => [
  <C key="i">{input}</C>,
  <C key="m">{mask}</C>,
  <C key="n">{network}</C>,
  <C key="b">{broadcast}</C>,
  hosts,
  counts,
]);

export const guide: ToolGuide = {
  heading: "IP 位址與子網路計算器",
  features: [
    "從 IPv4 位址與 prefix 算出子網路遮罩、萬用遮罩、網路位址與廣播位址",
    "第一個與最後一個可用主機、位址總數與可用主機數",
    "依 RFC 3021 處理 /31 與 /32",
    "分級制的位址類別（A 到 E）",
    "依 IANA 特殊用途登錄表判斷位址類型：私有、CGNAT、文件範例、回送、連結本機、多點傳送、保留、廣播或公用",
    "位址與子網路遮罩的二進位檢視",
  ],
  body: (
    <>
      <Section title="從 IP 位址計算子網路">
        <P>
          在 <strong>IP 位址</strong> 中輸入 IPv4 位址，然後按下 <strong>計算</strong>。prefix
          長度可以直接寫在位址中（<C>192.168.1.100/24</C>），也可以填在{" "}
          <strong>CIDR 前綴（選填）</strong>{" "}
          中。兩者都有填寫時，以斜線後面的 prefix 為準；兩者都沒有填寫時，工具會使用 <C>/24</C>。所以單獨輸入{" "}
          <C>8.8.8.8</C> 會被當作 <C>8.8.8.8/24</C> 計算。
        </P>
        <P>結果分成四個區塊：</P>
        <List>
          <Item>
            <strong>網路資訊</strong>：帶有 prefix 的位址、子網路遮罩、萬用遮罩、網路位址與廣播位址，以及分級制的
            IP 類別。
          </Item>
          <Item>
            <strong>主機範圍</strong>：第一台與最後一台主機、區塊中的位址總數，以及其中有多少可供主機使用。
          </Item>
          <Item>
            <strong>位址類型</strong>：你輸入的位址是公用位址，還是落在私有、CGNAT、文件範例或回送等特殊用途區塊中。
          </Item>
          <Item>
            <strong>二進位表示</strong>：將位址與遮罩寫成以點分隔成四個八位元組的 32
            個位元，讓你看出網路部分在哪裡結束。
          </Item>
        </List>
        <P>
          對 <C>192.168.1.100/24</C> 來說，二進位檢視會把兩者並排顯示。遮罩的 24 個 1
          涵蓋前三個八位元組，也就是網路部分；最後一個八位元組則是主機部分：
        </P>
        <Pre label="二進位表示">{`
IP 位址     11000000.10101000.00000001.01100100
子網路遮罩  11111111.11111111.11111111.00000000
`}</Pre>
      </Section>

      <Section title="這些數字是如何算出來的">
        <P>
          prefix 長度 <C>/n</C> 表示 32 個位元中的前 <C>n</C> 個用來識別網路。其餘的一切都由此推導而來，如{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext>（CIDR）所述：
        </P>
        <List>
          <Item>
            <strong>子網路遮罩</strong>：<C>n</C> 個 1 位元後面接著 0。<C>/20</C> 是{" "}
            <C>255.255.240.0</C>。
          </Item>
          <Item>
            <strong>萬用遮罩</strong>：把遮罩的每個位元反轉，<C>/20</C> 的萬用遮罩是{" "}
            <C>0.0.15.255</C>。Cisco ACL 與 OSPF 的 network 陳述式使用這種形式，而不是遮罩。
          </Item>
          <Item>
            <strong>網路位址</strong>：位址與遮罩做 AND 運算，因此所有主機位元都是 0。
          </Item>
          <Item>
            <strong>廣播位址</strong>：網路位址的所有主機位元都設為 1。
          </Item>
          <Item>
            <strong>位址總數</strong>：<C>2^(32 - n)</C>。<strong>可用主機數</strong>{" "}
            是這個數字減 2，因為網路位址與廣播位址不會指派給主機。
          </Item>
        </List>
        <Table
          caption="子網路計算範例"
          head={["輸入", "遮罩", "網路", "廣播", "主機範圍", "總數 / 可用"]}
          rows={prefixRows}
        />
        <P>
          你輸入的位址不一定要是網路位址。<C>172.20.3.4/20</C> 是 <C>172.20.0.0/20</C>{" "}
          內的一台主機，工具會回報這個區塊。
        </P>
      </Section>

      <Section title="/31 與 /32 很特別">
        <P>
          對最小的區塊來說，減去兩個位址並不合理，所以工具會像路由器一樣處理它們。<C>/31</C>{" "}
          有兩個位址，而且兩個都可以使用：
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext>{" "}
          允許在不需要廣播位址的點對點連線上使用它。<C>/32</C>{" "}
          是單一主機路由，用於回送介面與防火牆規則中。在這兩種情況下，第一台主機就是網路位址，最後一台主機就是廣播位址。
        </P>
        <P>
          <C>/30</C> 是經典的點對點區塊：四個位址，其中兩個可用。改用 <C>/31</C>{" "}
          可以讓每條連線節省一半的位址空間。
        </P>
      </Section>

      <Section title="位址類別與位址類型">
        <P>
          <strong>IP 類別</strong>{" "}
          是依照舊的分級制，從第一個八位元組判斷：小於 128 為 A，128 到 191 為 B，192 到 223 為 C，224 到 239 為
          D（多點傳送），240 以上為 E（保留）。CIDR 已經在路由上取代了類別，所以類別只能告訴你舊系統會假設的預設遮罩。
          <C>10.1.2.3/16</C> 網路仍然會被回報為 A 類。
        </P>
        <P>
          <strong>位址類型</strong>{" "}
          檢查的是你輸入的位址（而不是區塊中的其他位址），並將它與{" "}
          <Ext href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">
            IANA IPv4 特殊用途位址登錄表
          </Ext>{" "}
          以及多點傳送範圍比對：
        </P>
        <Table
          caption="計算器可辨識的位址類型"
          head={["顯示為", "範圍", "定義於"]}
          rows={[
            ["本網路", <C key="r">0.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</Ext>],
            [<>私有（<C>10.0.0.0/8</C>）</>, <C key="r">10.0.0.0 - 10.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</Ext>],
            ["共用位址空間（CGNAT）", <C key="r">100.64.0.0/10</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6598">RFC 6598</Ext>],
            ["回送", <C key="r">127.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</Ext>],
            ["連結本機", <C key="r">169.254.0.0/16</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</Ext>],
            [<>私有（<C>172.16.0.0/12</C>）</>, <C key="r">172.16.0.0 - 172.31.255.255</C>, "RFC 1918"],
            ["IETF 協定指派", <C key="r">192.0.0.0/24</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6890">RFC 6890</Ext>],
            [<>文件範例（<C>192.0.2.0/24</C>）</>, "TEST-NET-1", <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5737">RFC 5737</Ext>],
            [<>私有（<C>192.168.0.0/16</C>）</>, <C key="r">192.168.0.0 - 192.168.255.255</C>, "RFC 1918"],
            ["基準測試", <C key="r">198.18.0.0/15</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc2544">RFC 2544</Ext>],
            [<>文件範例（<C>198.51.100.0/24</C>）</>, "TEST-NET-2", "RFC 5737"],
            [<>文件範例（<C>203.0.113.0/24</C>）</>, "TEST-NET-3", "RFC 5737"],
            ["多點傳送", <C key="r">224.0.0.0 - 239.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5771">RFC 5771</Ext>],
            ["保留", <C key="r">240.0.0.0 - 255.255.255.254</C>, "RFC 1112"],
            ["受限廣播", <C key="r">255.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc919">RFC 919</Ext>],
            ["公用", "其他所有位址", ""],
          ]}
        />
        <P>
          公用以外的任何類型都不是一般的網際網路單播位址空間。例如 <C>100.64.1.1</C> 會顯示為{" "}
          <C>共用位址空間（CGNAT）</C>，這是電信業者在其 NAT 後方使用的範圍；<C>192.0.2.10</C> 會顯示為{" "}
          <C>文件範例（192.0.2.0/24）</C>；而 <C>0.0.0.0</C> 會顯示為 <C>本網路</C>。登錄表中列為全域可達的少數小區塊，例如
          AS112 區塊，會被回報為公用。
        </P>
      </Section>

      <Section title="輸入規則與錯誤">
        <List>
          <Item>
            僅支援 IPv4。像 <C>2001:db8::1</C> 這樣的 IPv6 位址會得到{" "}
            <C>無效的 IP 位址格式。請使用格式：x.x.x.x</C>；如果帶有像 <C>/64</C> 這樣的
            prefix，則會先得到 <C>CIDR 必須介於 0 和 32 之間</C>。
          </Item>
          <Item>
            位址必須剛好有四個介於 0 到 255、只以十進位數字寫成的八位元組。<C>192.168.1/24</C>、
            <C>192.168.1.300</C> 與 <C>192.168.1.1abc</C> 都會因相同的格式錯誤而被拒絕。prefix
            也必須是數字：<C>10.1.2.3/24abc</C> 會得到 <C>CIDR 必須介於 0 和 32 之間</C>。
          </Item>
          <Item>
            開頭的 0 會以十進位解讀：<C>010.000.000.001/8</C> 就是 <C>10.0.0.1</C>。有些系統函式（例如{" "}
            <C>inet_aton</C>）會把開頭的 0 當作八進位，所以請避免在設定檔中補零。
          </Item>
          <Item>
            欄位留白會得到 <C>請輸入 IP 位址</C>。<strong>重設</strong> 會清除兩個欄位與結果。
          </Item>
        </List>
        <P>
          計算只是在你的瀏覽器中進行單純的位元運算。位址不會被傳送到任何地方，所以你可以放心貼上內部網段。
        </P>
      </Section>

      <Section title="相關工具">
        <P>
          若要列出某個起始與結束位址對應的 CIDR 區塊，或將區塊切分為較小的子網路，請使用{" "}
          <ToolLink id="cidr-calculator" locale="zh-Hant">CIDR 計算器</ToolLink>
          。若要在二進位、十進位與十六進位之間轉換單一八位元組或遮罩，請使用{" "}
          <ToolLink id="number-base" locale="zh-Hant">數字進制轉換器</ToolLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何找出 IP 的網路位址？",
      answer:
        "將位址與子網路遮罩做位元 AND 運算，這會把所有主機位元設為 0。以 172.20.3.4/20 為例，遮罩是 255.255.240.0，網路位址是 172.20.0.0。在計算器中輸入位址與 prefix 即可直接得到結果。",
    },
    {
      question: "/24 中有多少個可用主機？",
      answer:
        "/24 有 256 個位址。網路位址與廣播位址是保留的，剩下 254 個可用主機，例如在 192.168.1.0/24 中是 192.168.1.1 到 192.168.1.254。",
    },
    {
      question: "為甚麼 /31 顯示 2 個可用主機？",
      answer:
        "RFC 3021 允許在點對點連線上使用 /31 網路，這種連線不需要網路位址或廣播位址，所以兩個位址都可以指派。計算器對 /31 遵循這條規則，並將 /32 視為一個可用主機。",
    },
    {
      question: "甚麼是萬用遮罩？",
      answer:
        "它是將每個位元都反轉後的子網路遮罩：0 位元標示必須相符的部分，1 位元標示可以變動的部分。/24 的遮罩是 255.255.255.0，萬用遮罩則是 0.0.0.255。Cisco 存取清單與 OSPF 設定會使用它。",
    },
    {
      question: "計算器支援 IPv6 嗎？",
      answer:
        "不支援。它處理的是 IPv4 位址以及 /0 到 /32 的 prefix。IPv6 位址會因格式無效的錯誤而被拒絕。",
    },
  ],
};
