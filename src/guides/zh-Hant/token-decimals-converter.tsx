import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "代幣小數位轉換器：人類可讀數量與原始單位互換",
  features: [
    "將人類可讀的代幣數量轉換為原始整數單位",
    "將原始單位轉換回人類可讀的數量",
    "支援 0 到 77 之間的任何 decimals 值",
    "以 viem 的 parseUnits 與 formatUnits 進行精確的 bigint 轉換，不使用浮點數",
    "無效輸入與小數位數超過代幣精度時會顯示清楚的錯誤",
    "兩個結果都有複製按鈕",
  ],
  body: (
    <>
      <Section title="在代幣數量與原始單位之間轉換">
        <P>
          把 <strong>小數位數</strong> 設為代幣的 <C>decimals()</C>{" "}
          值（預設為 18），然後選擇以下兩個方向之一：
        </P>
        <List ordered>
          <Item>
            <strong>人類可讀 → 原始值</strong>：在 <strong>數量（人類可讀）</strong> 中輸入數量，然後按{" "}
            <strong>轉換為原始值</strong>。結果會出現在 <strong>原始數量（類 Wei）</strong> 中。
          </Item>
          <Item>
            <strong>原始值 → 人類可讀</strong>：按 <strong>轉換為人類可讀</strong>。它會讀取{" "}
            <strong>原始數量（類 Wei）</strong> 欄位（你也可以直接編輯或貼上內容，例如{" "}
            <C>balanceOf</C> 的結果），並把結果寫到 <strong>人類可讀數量</strong>。
          </Item>
        </List>
        <P>
          變更 decimals 時，結果不會自動更新；請再按一次按鈕。<strong>重設</strong>{" "}
          會清空數量，並把 decimals 設回 18。轉換使用 viem 的 <C>parseUnits</C> 與{" "}
          <C>formatUnits</C> 處理 <C>bigint</C>{" "}
          值，所以不論數字多長都能精確計算。無效的輸入會在按鈕下方顯示錯誤訊息，而不是結果。它在你的瀏覽器中執行，不會發出任何網路請求。
        </P>
      </Section>

      <Section title="甚麼是代幣小數位數">
        <P>
          ERC-20 合約以無號整數儲存每一筆餘額與轉帳金額。
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> 中選用的 <C>decimals()</C>{" "}
          函式會告訴錢包與應用程式，在顯示這個整數時要把小數點放在哪裡。標準把它標為選用，且只是為了易用性而存在；
          <C>balanceOf</C>、<C>transfer</C> 與 <C>approve</C> 永遠接受並回傳原始整數。
        </P>
        <Pre label="公式">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="常見代幣的小數位數">
          <P>以下是 Ethereum 主網上主要合約的小數位數，以及工具針對每一個給出的轉換結果：</P>
          <Table head={["代幣", "小數位數", "人類可讀數量", "原始數量"]} rows={tokenRows} />
          <P>
            反過來說，6 位小數的原始值 <C>1234567</C> 是 <C>1.234567</C>，18 位小數的原始值{" "}
            <C>1</C> 是 <C>0.000000000000000001</C>
            。同一代幣在其他鏈上的跨鏈橋版本或重新部署的版本，可能使用與原版不同的小數位數，所以請從你實際使用的那個合約讀取{" "}
            <C>decimals()</C>。
          </P>
        </SubSection>
      </Section>

      <Section title="轉換器如何處理邊界情況">
        <List>
          <Item>
            <strong>只接受一般的非負十進位數。</strong>請使用數字，且最多一個小數點；
            <C>1.</C> 與 <C>.5</C> 這類不完整的寫法沒有問題。其他任何寫法，例如 <C>1,5</C>、
            <C>1e3</C>、<C>1.2.3</C> 或 <C>-0.5</C>，都會顯示錯誤{" "}
            <C>請輸入非負的十進位數，只能使用數字和最多一個小數點，例如 1.5。</C>{" "}
            並讓結果保持空白。原始數量欄位只接受數字，所以在那裡輸入 <C>1.5</C>、<C>-1</C> 或{" "}
            <C>0x10</C> 會顯示 <C>請以僅由數字組成的非負整數輸入原始數量。</C>
          </Item>
          <Item>
            <strong>多出的小數位數會被視為錯誤，絕不會被默默截掉。</strong>6 位小數的{" "}
            <C>1.2345678</C> 會顯示{" "}
            <C>小數位數過多：此代幣有 6 位小數。請刪除多餘的數字；轉換器不會四捨五入。</C>{" "}
            而不是結果，0 位小數的 <C>1.9</C> 也一樣。viem 的 <C>parseUnits</C> 會把同樣的輸入四捨五入為{" "}
            <C>1234568</C>；這個轉換器則讓你自己決定要保留哪些位數。結尾的零不列入計算：6 位小數的{" "}
            <C>1.50000000</C> 是 <C>1500000</C>。
          </Item>
          <Item>
            <strong>多餘的零會被去除。</strong>轉換為人類可讀形式時，會去掉小數部分結尾的零以及原始值開頭的零：6 位小數的原始值{" "}
            <C>1000000</C> 是 <C>1</C>，2 位小數的原始值 <C>000123</C> 是 <C>1.23</C>。
          </Item>
          <Item>
            <strong>decimals 必須是 0 到 77 之間的整數。</strong>其他任何值，包括像 <C>6.5</C>{" "}
            這樣的小數，都會顯示 <C>無效的小數位數（0-77）</C>。77 的上限來自 <C>uint256</C>
            ：它的最大值 2^256 - 1 有 78 位數（約 1.16 × 10^77），所以在 77 位小數下，一個代幣最多只能容納大約 1.16 個完整代幣。
          </Item>
        </List>
      </Section>

      <Section title="小數位數的常見錯誤">
        <List>
          <Item>
            <strong>假設一律是 18。</strong>把 <C>parseEther(&quot;100&quot;)</C> 送進 USDC 的 transfer，等於要求轉出 100 × 10^12 USDC。請一律使用代幣自己的小數位數。
          </Item>
          <Item>
            <strong>比較不同代幣的原始數量。</strong>原始值 <C>1000000</C> 是 1 USDC，卻只有 0.000000000001 WETH。在比較或相除之前，請先把兩者都換成人類可讀的單位，或縮放到相同的小數位數。
          </Item>
          <Item>
            <strong>浮點數。</strong>在 JavaScript 的 <C>number</C> 上執行{" "}
            <C>amount * 10 ** decimals</C>，對 18 位小數的代幣會失去精確度。請像本工具與 viem 一樣，以字串與{" "}
            <C>bigint</C> 保存數量。
          </Item>
          <Item>
            <strong>在 Solidity 中太早做除法。</strong>整數除法會截斷，所以在不同小數位數之間縮放金額時，請先乘後除。
          </Item>
        </List>
      </Section>

      <Section title="在程式碼中轉換">
        <P>
          使用 <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext> 時，從合約讀取 decimals，再傳給{" "}
          <C>parseUnits</C> 與 <C>formatUnits</C>：
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>在 Solidity 中，以代幣的小數位數縮放，並先做乘法：</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="相關工具">
        <List>
          <Item>
            若是 ETH 本身，想同時看到 wei 與 gwei，請使用{" "}
            <ToolLink id="eth-unit-converter" locale="zh-Hant">
              ETH 單位轉換器
            </ToolLink>
            。
          </Item>
          <Item>
            要把原始數量放進 calldata（例如用於 <C>transfer(address,uint256)</C>），請使用{" "}
            <ToolLink id="abi-encoder" locale="zh-Hant">
              ABI 編碼器
            </ToolLink>
            ；要從交易中讀回原始數量，請使用{" "}
            <ToolLink id="transaction-decoder" locale="zh-Hant">
              交易解碼器
            </ToolLink>
            。
          </Item>
        </List>
        <P>
          更多工具請見{" "}
          <PageLink href="/?category=web3" locale="zh-Hant">
            所有 Web3 開發者工具
          </PageLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "甚麼是 ERC-20 代幣的小數位數？",
      answer:
        "小數位數告訴錢包要把小數點放在哪裡。代幣以整數儲存數量，在 6 位小數下，原始值 1000000 會顯示為 1 個代幣。decimals() 函式只影響顯示；合約的運算永遠使用原始整數。",
    },
    {
      question: "USDC、WBTC 與 DAI 各有幾位小數？",
      answer:
        "在 Ethereum 主網上，USDC 與 USDT 有 6 位小數，WBTC 有 8 位，DAI 與 WETH 有 18 位。其他鏈上的版本可能不同，所以請從你使用的合約讀取 decimals()。",
    },
    {
      question: "如何把代幣數量轉換為原始值？",
      answer:
        "把數量乘以 10 的代幣小數位數次方。6 位小數的 100 USDC 是 100000000，18 位小數的 1.5 DAI 是 1500000000000000000。上方的轉換器能精確完成這個計算，不會有浮點數誤差。",
    },
    {
      question: "如果輸入的小數位數超過代幣的精度會怎樣？",
      answer:
        "這個轉換器會顯示錯誤而不是結果，所以 6 位小數的 1.2345678 會被拒絕，而不會被截成 1234567 或四捨五入。viem 的 parseUnits 會把同樣的輸入默默四捨五入為 1234568，所以轉換前請先檢查位數。",
    },
  ],
};
