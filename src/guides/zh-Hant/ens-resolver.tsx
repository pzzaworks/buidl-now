import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "ENS 名稱解析器",
  features: [
    "在主網上將 .eth 名稱或子名稱解析為其 Ethereum 地址",
    "在 .eth 檢查與查詢之前，先依 ENSIP-15 正規化名稱",
    "未通過正規化的名稱會顯示清楚的錯誤與原因",
    "透過 Universal Resolver 查詢，同時支援萬用字元子名稱",
    "在三個公用 Ethereum RPC 端點之間自動備援",
    "可選用自訂 RPC URL，直接從瀏覽器查詢並啟用 CCIP-Read",
    "EIP-55 校驗格式的結果，附複製按鈕",
  ],
  body: (
    <>
      <Section title="將 ENS 名稱解析為地址">
        <P>
          在 <strong>ENS 名稱</strong> 中輸入像 <C>vitalik.eth</C> 這樣的名稱，然後按{" "}
          <strong>解析位址</strong>。工具會讀取該名稱在主網上的 Ethereum 地址記錄，並以 EIP-55 校驗格式顯示在{" "}
          <strong>解析出的以太坊位址</strong> 下方，方便直接複製。<C>vitalik.eth</C> 的結果是{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>。
        </P>
        <P>
          這個答案是即時資料：它就是名稱擁有者此刻在 resolver 中設定的地址，而擁有者隨時都能更改。轉出資金之前請再解析一次名稱，並比對完整的地址，而不是只看開頭和結尾的幾個字元。
        </P>
        <P>
          本工具只做正向解析：從名稱到 Ethereum 地址。它不會查詢某個地址的主要名稱（反向解析）、頭像、文字記錄或其他鏈上的地址。
        </P>
      </Section>

      <Section title="ENS 解析的運作方式">
        <P>
          <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext>{" "}
          把名稱儲存在 Ethereum 主網上的 registry 合約中。每個名稱都指向一個 resolver 合約，而 resolver 保存各種記錄：Ethereum 地址、其他鏈上的地址、文字記錄等等。名稱在鏈上是以它的 namehash 來識別，也就是對各個標籤遞迴計算的 keccak256，所以每個標籤的拼寫都必須完全正確。
        </P>
        <P>
          本工具使用 viem 的 <C>getEnsAddress</C>，它會向{" "}
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>{" "}
          發出一次呼叫。該合約會為名稱找到正確的 resolver，包括沒有自身記錄的子名稱所使用的上層萬用字元 resolver（
          <Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>），並回傳地址記錄。
        </P>
        <SubSection title="名稱正規化（ENSIP-15）">
          <P>
            查詢之前，名稱會依{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>{" "}
            進行正規化，這和 ENS 應用程式與錢包採用的規則相同。正規化會把字母轉為小寫，並把等效字元對應到同一種形式，所以 <C>Vitalik.eth</C> 和 <C> vitalik.eth </C> 都會解析為{" "}
            <C>vitalik.eth</C>，<C>nick.ETH</C> 則解析為 <C>nick.eth</C>：<C>.eth</C>{" "}
            後綴是在正規化之後才檢查。無法正規化的名稱永遠無法註冊，因此工具會直接拒絕它們而不發出網路請求，並說明原因，例如{" "}
            <C>無效的 ENS 名稱，未通過 ENSIP-15 正規化：Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            ：
          </P>
          <Table
            head={["輸入", "正規化結果", "原因"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "字母會轉為小寫"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "後綴也會轉為小寫"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "底線可以出現在標籤的開頭"],
              [<C key="i">a_b.eth</C>, "無效", <>出現在其他位置的底線則不行：<C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "無效", <>空標籤：<C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "無效", <>不允許空格：<C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="鏈下名稱（CCIP-Read）">
          <P>
            有些名稱把記錄存放在主網之外：resolver 會回應一個{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>{" "}
            <C>OffchainLookup</C> 錯誤，告訴用戶端該向哪個 gateway URL 查詢。例如 <C>base.eth</C>{" "}
            底下的名稱就是這樣運作的。預設的查詢在伺服器上執行，不會跟隨這些 gateway URL，所以這類名稱會以{" "}
            <strong>解析 ENS 名稱失敗</strong> 告終。加入自訂 RPC URL（見下文）即可解析：那種查詢會在你的瀏覽器中執行，並啟用 CCIP-Read。
          </P>
        </SubSection>
      </Section>

      <Section title="使用你自己的 RPC 端點">
        <P>
          打開 <strong>進階設定</strong>，在 <strong>自訂 RPC URL（選填）</strong>{" "}
          中貼上一個 Ethereum 主網端點，例如節點服務商提供、附帶你的 API key 的端點。使用自訂 URL 時，工具完全不經過它的伺服器路由：你的瀏覽器會直接把請求送到你的端點，跟隨 CCIP-Read gateway 查詢，並在 10 秒逾時加上一次重試後放棄。這個端點必須是 Ethereum 主網 RPC，因為 ENS 名稱存在於主網上；測試網或 L2 端點無法解析它們。你的瀏覽器必須被允許呼叫該端點，所以封鎖跨來源請求的端點會顯示{" "}
          <strong>解析 ENS 名稱失敗</strong>。
        </P>
      </Section>

      <Section title="錯誤訊息與其含義">
        <Table
          head={["訊息", "原因"]}
          rows={[
            ["請輸入 ENS 名稱", "欄位是空的。"],
            [
              "ENS 名稱必須以 .eth 結尾",
              <>
                正規化後的名稱不是以 <C>.eth</C> 結尾，例如 <C>vitalik.com</C> 或單純的{" "}
                <C>vitalik</C>。不支援 <C>.com</C> 或 <C>.xyz</C> 這類 DNS 名稱。大小寫不影響：
                <C>nick.ETH</C> 可以接受。
              </>,
            ],
            [
              "無效的 ENS 名稱，未通過 ENSIP-15 正規化：...",
              "名稱包含 ENSIP-15 不允許的字元或標籤；原因列在冒號之後。不會發出任何請求。",
            ],
            [
              "ENS 名稱過長（最多 253 個字元）",
              "名稱超過 DNS 名稱允許的長度。不會發出任何請求。",
            ],
            [
              "找不到或尚未註冊的 ENS 名稱",
              "該名稱沒有 Ethereum 地址記錄，或尚未註冊。",
            ],
            [
              "解析 ENS 名稱失敗",
              "所有 RPC 端點都失敗或逾時、無法連上自訂 RPC，或是該名稱需要鏈下（CCIP-Read）查詢但沒有設定自訂 RPC。",
            ],
          ]}
        />
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>相信長得很像的名稱。</strong>正規化會對應等效字元，但無法告訴你別人傳給你的名稱就是你想要的那個。請檢查拼寫，並把解析出的地址和你信任的來源比對。
          </Item>
          <Item>
            <strong>以為地址是永久不變的。</strong>名稱或其上層名稱的擁有者可以把它指向別的地方，而過期的名稱也可能被其他人重新註冊。
          </Item>
          <Item>
            <strong>把地址記錄和擁有者混為一談。</strong>名稱解析出的地址是擁有者設定的一筆記錄；它不一定是擁有者自己的錢包。
          </Item>
          <Item>
            <strong>期待反向解析。</strong>名稱解析到某個地址，並不代表該地址已把這個名稱設為它的主要名稱。
          </Item>
        </List>
      </Section>

      <Section title="隱私：本工具會發出網路請求">
        <P>
          解析名稱需要來自 Ethereum 的資料，所以和大多數 Buidl Now! 工具不同，本工具並非只在你的瀏覽器中執行：
        </P>
        <List>
          <Item>
            <strong>未設定自訂 RPC 時</strong>，你的瀏覽器會把名稱送到 Buidl Now! 的伺服器路由，由它依序查詢公用 Ethereum RPC 端點（PublicNode、1RPC 與 dRPC），直到有一個回應為止。這些服務商會在{" "}
            <C>eth_call</C> 中看到這個名稱。該路由從不接受請求中帶入的 RPC URL，也不會跟隨 CCIP-Read gateway。
          </Item>
          <Item>
            <strong>設定自訂 RPC 時</strong>，任何資料都不會經過 Buidl Now! 伺服器：你的瀏覽器會直接呼叫你的端點，若是鏈下名稱，還會呼叫該名稱的 resolver 所指向的 gateway URL。你的 API key 只會留在你的瀏覽器中。
          </Item>
        </List>
      </Section>

      <Section title="在程式碼中解析 ENS 名稱">
        <P>本工具的查詢就是標準的 viem 呼叫：</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          在 ethers v6 中，<C>provider.resolveName(&quot;vitalik.eth&quot;)</C>{" "}
          會回傳相同的地址。對名稱做雜湊或解析之前，一定要先正規化使用者輸入，否則 namehash 會和已註冊的不一致。
        </P>
        <P>
          要檢查貼上的地址，請使用{" "}
          <ToolLink id="address-checksum" locale="zh-Hant">
            位址校驗和工具
          </ToolLink>
          。要驗證一則簽署訊息是否來自解析出的地址，請使用{" "}
          <ToolLink id="signature-verifier" locale="zh-Hant">
            簽章驗證器
          </ToolLink>
          。更多工具請見{" "}
          <PageLink href="/?category=web3" locale="zh-Hant">
            Web3 開發者工具
          </PageLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何查詢 ENS 名稱對應的 Ethereum 地址？",
      answer:
        "在解析器中輸入 .eth 名稱並按「解析位址」。工具會依 ENSIP-15 正規化名稱，向 Ethereum 主網上的 ENS Universal Resolver 查詢它的 Ethereum 地址記錄，並顯示校驗格式的地址。vitalik.eth 的結果是 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045。",
    },
    {
      question: "為甚麼我的 ENS 名稱顯示找不到？",
      answer:
        "該名稱沒有 Ethereum 地址記錄，或尚未註冊。已註冊但擁有者從未設定地址記錄的名稱，也會回傳找不到。若名稱含有未通過 ENSIP-15 正規化的字元，例如空格或不在標籤開頭的底線，則會改為顯示另一個附帶原因的「無效的 ENS 名稱」錯誤。",
    },
    {
      question: "為甚麼 base.eth 和其他鏈下名稱無法解析？",
      answer:
        "它們的記錄存放在主網之外，需要透過 EIP-3668 CCIP-Read gateway 取得。工具預設的伺服器查詢不會跟隨 gateway URL，所以請在「進階設定」中加入一個 Ethereum 主網 RPC URL：那種查詢會在你的瀏覽器中執行，並啟用 CCIP-Read。",
    },
    {
      question: "ENS 解析器會把我的查詢送到伺服器嗎？",
      answer:
        "未設定自訂 RPC 時會：名稱會送到 Buidl Now! 的伺服器路由，由它查詢公用 Ethereum RPC 服務商。設定自訂 RPC URL 時，你的瀏覽器會直接查詢該端點，任何資料都不會經過 Buidl Now! 伺服器。",
    },
    {
      question: "ENS 名稱的地址會改變嗎？",
      answer:
        "會。地址是一筆名稱擁有者隨時都能更新的記錄，而過期的名稱也可能被其他人註冊。轉出資金之前請再解析一次名稱。",
    },
  ],
};
