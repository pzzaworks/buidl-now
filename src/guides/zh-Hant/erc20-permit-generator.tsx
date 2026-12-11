import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "ERC-20 permit（EIP-2612）型別化資料產生器",
  features: [
    "以 eth_signTypedData_v4 JSON 建立 EIP-2612 Permit 型別化資料",
    "計算 domain separator、Permit struct 雜湊與 EIP-712 摘要",
    "逐欄位驗證位址（含 EIP-55 校驗碼）、uint256 數值與鏈 ID",
    "一鍵載入 Ethereum 上的 USDC 範例",
    "把 deadline 設為現在起 24 小時後",
    "提供在錢包中簽署並呼叫 permit() 的 viem 程式碼片段",
    "絕不要求私鑰",
  ],
  body: (
    <>
      <Section title="建立要簽署的 permit">
        <P>
          填入代幣的 domain（<strong>代幣名稱</strong>、<strong>版本</strong>、
          <strong>鏈 ID</strong>、<strong>代幣合約位址（verifyingContract）</strong>）以及授權內容（
          <strong>擁有者位址</strong>、<strong>被授權者位址</strong>、
          <strong>數量（原始單位）</strong>、<strong>Nonce</strong>、
          <strong>截止時間（Unix 秒數）</strong>），然後按{" "}
          <strong>產生型別化資料與摘要</strong>。<strong>載入 USDC 範例</strong>{" "}
          會填入 Ethereum 上的 USDC，並設定授權給 Uniswap 的 Permit2，然後立即建立。
        </P>
        <P>工具會回傳：</P>
        <List>
          <Item>
            <strong>EIP-712 摘要（擁有者簽署的內容）</strong>，也就是錢包要簽署的 32 位元組值；
          </Item>
          <Item>
            <strong>網域分隔符</strong>，用來與代幣的 <C>DOMAIN_SEPARATOR()</C> 比對；
          </Item>
          <Item>
            <strong>Permit 結構雜湊</strong>，即授權內容本身的雜湊；
          </Item>
          <Item>
            <strong>型別化資料（eth_signTypedData_v4 JSON）</strong>，可直接用於錢包請求；
          </Item>
          <Item>一段 viem 程式碼片段，請已連線的錢包簽署，然後呼叫 <C>permit()</C>。</Item>
        </List>
        <P>
          本工具不會簽署任何東西，也沒有私鑰欄位。owner 在自己的錢包中簽署型別化資料，程式碼片段會把簽章拆成{" "}
          <C>v</C>、<C>r</C> 和 <C>s</C>，供合約呼叫使用。
        </P>
      </Section>

      <Section title="EIP-2612 permit 的運作方式">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> 為 ERC-20 加上了{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C>。owner 不必送出{" "}
          <C>approve</C> 交易，而是簽署一則{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext>{" "}
          訊息，任何人都可以把它送上鏈。代幣會重建摘要、還原簽署者、確認簽署者是 owner、檢查 deadline、用掉 nonce 並設定 allowance。摘要的計算方式是：
        </P>
        <Pre label="EIP-2612 摘要">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          以 <strong>載入 USDC 範例</strong> 為例（name 為 <C>USD Coin</C>、version 為 <C>2</C>、chain 1、owner 為{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>、spender 為{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>、value 為 <C>1000000000</C>（1,000 USDC）、nonce 為
          0、deadline 為 <C>1893456000</C>），工具會輸出：
        </P>
        <Table
          caption="USDC 範例的雜湊值"
          head={["輸出", "值"]}
          rows={[
            ["Permit 型別雜湊", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["網域分隔符", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Permit 結構雜湊", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["EIP-712 摘要", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          這個 domain separator 就是 USDC 本身的 <C>DOMAIN_SEPARATOR()</C>{" "}
          在 Ethereum 主網上回傳的值。若要查看任意 struct 的每個 EIP-712 步驟，請使用{" "}
          <ToolLink id="eip712-hasher" locale="zh-Hant">
            EIP-712 訊息雜湊計算器
          </ToolLink>
          。
        </P>
      </Section>

      <Section title="把 domain 設定得完全正確">
        <P>
          名稱與版本會逐位元組計算雜湊，而且工具不會去除它們前後的空白。只要錯一個字元，domain separator 就會不同，簽章會還原成另一個位址，
          <C>permit()</C> 也會 revert。以 USDC 範例來看：
        </P>
        <Table
          caption="錯誤的 USDC domain 值所產生的 domain separator"
          head={["變更", "網域分隔符"]}
          rows={[
            ["正確（USD Coin、2、chain 1）", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["版本用 1 而不是 2", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["名稱用 USDC 而不是 USD Coin", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["鏈 ID 用 8453 而不是 1", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          請從合約讀取這些值，而不是從代幣清單：<C>name()</C>、代幣有提供時的 <C>version()</C>
          ，或是{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext> 的{" "}
          <C>eip712Domain()</C>，較新的 OpenZeppelin 代幣都有實作它。大多數 OpenZeppelin{" "}
          <C>ERC20Permit</C> 代幣使用版本 <C>1</C>；USDC 使用 <C>2</C>。如果工具算出的網域分隔符與代幣的{" "}
          <C>DOMAIN_SEPARATOR()</C> 相符，domain 就是正確的。
        </P>
      </Section>

      <Section title="欄位規則與錯誤訊息">
        <List>
          <Item>
            <strong>數量</strong> 以代幣的最小單位表示：1 USDC（6 位小數）是{" "}
            <C>1000000</C>。可以用{" "}
            <ToolLink id="token-decimals-converter" locale="zh-Hant">
              代幣小數位轉換器
            </ToolLink>{" "}
            換算人類可讀的數量。最大值{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>
            （2^256 - 1）代表無限額度的授權。
          </Item>
          <Item>
            <strong>Nonce</strong> 必須等於代幣目前的 <C>nonces(owner)</C>。每次成功的 permit 都會讓它加一，所以使用舊 nonce 的簽章就不再有效。
          </Item>
          <Item>
            <strong>截止時間</strong> 是以秒為單位的 Unix 時間；<strong>設為 24 小時後</strong>{" "}
            會幫你填入一個值。毫秒值也會被接受，但代表的是遙遠未來的日期。可以用{" "}
            <ToolLink id="epoch-converter" locale="zh-Hant">
              Epoch 時間戳記轉換器
            </ToolLink>{" "}
            檢查。
          </Item>
          <Item>
            <strong>位址</strong> 可以是小寫（工具會為它加上校驗碼），或是帶有有效 EIP-55 校驗碼的大小寫混合形式。校驗碼錯誤的位址會被拒絕。
          </Item>
        </List>
        <P>每則錯誤訊息都會指出欄位，例如：</P>
        <Pre label="錯誤訊息">{`
被授權者位址：請輸入有效的位址（0x 後接 40 位十六進位數字；若大小寫混合，校驗和必須正確）。
數量（原始單位）：請輸入 0 到 2^256 - 1 之間的整數。
鏈 ID：請輸入正整數，例如 Ethereum 為 1。
`}</Pre>
      </Section>

      <Section title="不遵循 EIP-2612 的代幣">
        <P>
          並非每個 ERC-20 都有 <C>permit</C>，有些使用不同的訊息。Ethereum 主網上的 DAI 簽署的是{" "}
          <C>Permit(holder, spender, nonce, expiry, allowed)</C>，而 UNI 的 domain 沒有 version 欄位。本工具兩者都不會建立。對於沒有 permit 的代幣，Uniswap 的 Permit2 需要先對 Permit2 合約做一次一般的 approve，之後再使用它自己的簽署訊息。在依賴 permit 之前，請先檢查代幣的原始碼。
        </P>
      </Section>

      <Section title="隱私與安全">
        <P>
          所有計算都在你的瀏覽器中進行；本工具不會發出任何網路請求，也不會從鏈上讀取任何資料。這也代表它無法替你檢查 nonce 或 domain，所以請自行與合約比對。
        </P>
        <P>
          permit 簽章的威力和 approve 交易一樣大，而且 owner 簽署時不必付出任何成本，因此它是常見的釣魚目標。簽署之前，請在錢包提示中確認 spender、數量與 deadline。事後要檢查簽章，可以{" "}
          <ToolLink id="ecdsa-signature" locale="zh-Hant">
            把它拆成 r、s 和 v
          </ToolLink>{" "}
          或{" "}
          <ToolLink id="signature-verifier" locale="zh-Hant">
            驗證簽署者是誰
          </ToolLink>
          。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "EIP-2612 permit 簽章包含哪些內容？",
      answer:
        "owner 簽署的是在代幣 domain（名稱、版本、Chain ID 與位址）下 Permit(owner, spender, value, nonce, deadline) 的 EIP-712 摘要。代幣的 permit 函式會重建這個摘要並還原簽署者，若簽署者是 owner、nonce 相符且 deadline 尚未過期，就會設定 allowance。",
    },
    {
      question: "為甚麼 permit() 會因簽章無效而 revert？",
      answer:
        "通常是 domain 或 nonce 錯了。把工具的網域分隔符與代幣的 DOMAIN_SEPARATOR() 比對；若兩者不同，就是名稱、版本、鏈 ID 或代幣位址有誤。接著確認 nonce 等於 nonces(owner)，且 deadline 仍在未來。",
    },
    {
      question: "USDC 的 permit 使用哪個版本？",
      answer:
        "Ethereum 上的 USDC 使用名稱 USD Coin 與版本 2。搭配 Chain ID 1 與 USDC 的位址，會得到 domain separator 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335，與 USDC 的 DOMAIN_SEPARATOR() 回傳的值相同。",
    },
    {
      question: "這個工具需要我的私鑰嗎？",
      answer:
        "不需要。它只建立型別化資料與摘要。owner 在自己的錢包中以 eth_signTypedData_v4 簽署，而附上的 viem 程式碼片段示範了如何請求該簽章並送出 permit()。",
    },
    {
      question: "可以用它來產生 DAI 的 permit 嗎？",
      answer:
        "Ethereum 主網上的 DAI 不行。它使用較舊的 permit，包含 holder、spender、nonce、expiry 與布林值 allowed，所以型別化資料與摘要都和 EIP-2612 不同。",
    },
  ],
};
