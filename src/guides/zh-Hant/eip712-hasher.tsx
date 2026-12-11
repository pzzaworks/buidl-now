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

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "EIP-712 型別資料雜湊計算器",
  features: [
    "EIP-712 domain separator、struct hash 與最終的 0x1901 摘要",
    "顯示 domain 型別字串、primary type 型別字串及其 type hash",
    "當 types 中省略 EIP712Domain 時，會從 domain 欄位推導出來",
    "支援巢狀 struct、陣列、string、bytes、bytesN、整數、address 與 bool",
    "錯誤訊息會指出缺少或型別錯誤的欄位",
    "一鍵載入規格中的 EIP-712 Mail 範例",
  ],
  body: (
    <>
      <Section title="雜湊 EIP-712 型別資料">
        <P>
          貼上 <C>signTypedData</C> payload 的四個部分：<strong>網域（JSON）</strong>、
          <strong>型別（JSON）</strong>、<strong>訊息（JSON）</strong> 以及{" "}
          <strong>主要型別</strong>（被簽署的 struct，例如 <C>Permit</C> 或 <C>Mail</C>）。按下{" "}
          <strong>計算雜湊</strong>，即可取得 domain separator（步驟 1）、message 的 struct
          hash（步驟 2）以及錢包所簽署的最終摘要（步驟 3），另外還有 domain 型別字串、primary type
          型別字串及其 type hash。將每個值與你的合約計算出的結果比較，就能找出簽章在哪裡出錯。
        </P>
        <P>
          你可以在 types 中省略 <C>EIP712Domain</C>；此時工具會依照你填入的 domain
          欄位建立它。整數可以是 JSON 數字、十進位字串或 0x 十六進位字串（大於 2^53 時請使用字串）。雜湊在你的瀏覽器中以{" "}
          <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>{" "}
          計算，不會發出網路請求；工具不會傳送或儲存你的資料。它只負責雜湊：不會簽署，也不會還原簽署者。
        </P>
      </Section>

      <Section title="EIP-712 摘要是如何建構的">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712 規格</Ext>{" "}
          定義了三個巢狀的步驟：
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="步驟 1：domain separator">
          <P>
            domain 本身也是一個 struct，即 <C>EIP712Domain</C>，以 <C>hashStruct</C>{" "}
            進行雜湊。它把簽章綁定到單一的應用程式、版本、鏈與合約，所以為測試網或其他合約產生的簽章無法被重放。
          </P>
        </SubSection>
        <SubSection title="步驟 2：typeHash 與 encodeData">
          <P>
            type hash 是型別字串的 keccak256，例如{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>
            。接著 encodeData 會依照型別中列出的順序，把每個欄位寫成一個 32 位元組的 word，而 type hash
            加上這些 word 的 keccak256 就是 struct hash。
          </P>
        </SubSection>
        <SubSection title="步驟 3：0x1901 前綴與最終摘要">
          <P>
            EIP-712 是{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext> 簽署資料標準的一個版本：
            <C>0x19</C> 標示這是不可能成為有效 RLP 交易的簽署資料，而版本位元組 <C>0x01</C>{" "}
            表示接下來的 32 個位元組是 domain separator。摘要就是這 66 個位元組加上 32 位元組 struct hash 的
            keccak256。
          </P>
        </SubSection>
      </Section>

      <Section title="EIP712Domain 欄位（以及哪些可以省略）">
        <Table
          head={["欄位", "型別", "意義"]}
          rows={[
            [<C key="c">name</C>, "string", "應用程式或協定的名稱"],
            [<C key="c">version</C>, "string", "簽署 domain 目前的主要版本"],
            [<C key="c">chainId</C>, "uint256", "EIP-155 鏈 id"],
            [<C key="c">verifyingContract</C>, "address", "驗證簽章的合約"],
            [<C key="c">salt</C>, "bytes32", "用於區分的 salt，作為最後手段"],
          ]}
        />
        <P>
          這五個欄位都是選用的：規格指出，協定設計者只需要納入對其 domain 有意義的欄位。domain
          型別必須剛好列出合約所雜湊的欄位，因為{" "}
          <C>EIP712Domain(string name,string version,uint256 chainId)</C>{" "}
          與四個欄位的版本，即使值相同也會得到不同的 separator。當工具推導 domain 型別時，會依照上表的順序使用你的
          domain JSON 中存在的欄位；如果你的合約使用其他順序，請在 types JSON 中明確寫出{" "}
          <C>EIP712Domain</C>。工具會顯示它所使用的 domain 型別，方便你比較。
        </P>
        <P>
          若要查看合約使用的是甚麼，請呼叫它的 <C>DOMAIN_SEPARATOR()</C> view 函式並與步驟 1
          比較；如果它實作了{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>，則可以從{" "}
          <C>eip712Domain()</C> 讀取欄位。並非每個合約都有這個函式：主網上的 USDC 呼叫{" "}
          <C>eip712Domain()</C> 時會 revert，但有提供 <C>DOMAIN_SEPARATOR()</C>。
        </P>
      </Section>

      <Section title="會破壞簽章的編碼規則">
        <SubSection title="巢狀 struct 與型別字串">
          <P>
            參照其他 struct 的 struct，會把那些 struct 的定義依名稱排序後附加到自己的型別字串後面。點選{" "}
            <strong>載入 EIP-712 範例</strong> 即可載入規格中的 Mail 範例，其中 <C>Mail</C> 有兩個{" "}
            <C>Person</C> 欄位。工具會顯示：
          </P>
          <Pre label="Mail 範例（EIP-712）">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            這些值與 EIP 隨附的參考實作一致。巢狀 struct 的值會被編碼成它自己的 <C>hashStruct</C>
            ，所以深層中只要有一個欄位錯誤，它上方的每個雜湊都會改變。
          </P>
        </SubSection>
        <SubSection title="string、bytes 與陣列">
          <P>
            <C>string</C> 與 <C>bytes</C> 的值會被編碼成其內容的 keccak256，而不是 ABI
            編碼的資料。陣列會被編碼成其元素 encodeData 串接結果的 keccak256，對 struct 陣列來說，就是它們的
            struct hash。像 <C>uint256[3]</C> 這樣的固定長度陣列，項目數量必須剛好相符。
          </P>
        </SubSection>
        <SubSection title="整數、位址與布林值">
          <P>
            整數會經符號延伸至 256 位元，位址會編碼為 <C>uint160</C>，布林值則編碼為 0 或 1，每個都佔一個 32
            位元組的 word。如果 JSON 中某個欄位的型別是 <C>uint256</C>，而 Solidity struct 中寫的是{" "}
            <C>uint64</C>，即使值相同，型別字串也會改變，type hash 因此也會不同。
          </P>
        </SubSection>
      </Section>

      <Section title="實際範例：ERC-2612 permit">
        <P>
          下面的 domain 是從合約讀取的主網 USDC（<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>
          ）：<C>name()</C> 回傳 <C>USD Coin</C>，<C>version()</C> 回傳 <C>2</C>。owner、spender、value、nonce
          與 deadline 僅為示範：1 USDC（6 位小數）、nonce 0，以及 2027-01-01 00:00 UTC 的 deadline。
        </P>
        <Pre label="輸入">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="輸出">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          這個 domain separator 等於合約 <C>DOMAIN_SEPARATOR()</C> 的回傳值，type hash 也等於它的{" "}
          <C>PERMIT_TYPEHASH()</C>，所以 domain 是正確的。若把 <C>version</C> 設為 <C>1</C>，或把{" "}
          <C>chainId</C> 設為測試網，struct hash 會保持不變，但 domain separator
          與摘要會改變，代幣就會拒絕這個簽章。真正的 permit 請從 <C>nonces(owner)</C> 讀取 owner
          目前的 nonce。若要設定 Permit 欄位，請參考{" "}
          <ToolLink id="erc20-permit-generator" locale="zh-Hant">ERC-20 Permit 產生器</ToolLink>
          ，然後把 domain 與 message 貼到這裡檢查雜湊。
        </P>
      </Section>

      <Section title="除錯無法通過驗證的簽章">
        <P>由外而內逐一檢查雜湊：如果 domain separator 不同，問題出在 domain；如果只有 struct hash 不同，問題就出在 types 或 message。</P>
        <List>
          <Item>
            <strong>chainId 錯誤。</strong>在測試網上產生的簽章無法在主網上通過驗證，而連到錯誤網路的錢包會簽署錯誤的 domain。
          </Item>
          <Item>
            <strong>verifyingContract 錯誤。</strong>在代理之後時，請使用代理的位址（使用者呼叫的那個），而不是實作合約的位址。
          </Item>
          <Item>
            <strong>version 或 name 不一致。</strong>請使用合約所雜湊的確切字串；主網上的 USDC 是{" "}
            <C>USD Coin</C> 與 <C>2</C>，而不是 <C>USDC</C> 與 <C>1</C>。
          </Item>
          <Item>
            <strong>domain 欄位缺少或多餘。</strong>含有 <C>salt</C>，或缺少{" "}
            <C>verifyingContract</C> 的 domain，其 domain 型別字串會不同。
          </Item>
          <Item>
            <strong>欄位順序或型別與 Solidity struct 不同。</strong>型別字串必須與合約的 type hash
            逐字元相符。
          </Item>
          <Item>
            <strong>nonce 已被使用或 deadline 已過。</strong>雜湊可能都正確，但呼叫仍然會 revert。
          </Item>
        </List>
        <P>
          一旦摘要相符，簽章的問題就出在簽章本身。你可以{" "}
          <ToolLink id="ecdsa-signature" locale="zh-Hant">將簽章拆解為 r、s、v</ToolLink>{" "}
          來檢查它的各個部分，或用{" "}
          <ToolLink id="keccak-hash" locale="zh-Hant">Keccak-256 雜湊</ToolLink> 工具單獨計算 type hash。
        </P>
      </Section>

      <Section title="在程式碼中計算">
        <P>viem 接收與本工具相同的四個部分：</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          在 ethers v6 中，<C>TypedDataEncoder.hash(domain, types, value)</C> 會回傳摘要。傳入的 types
          請不要包含 <C>EIP712Domain</C>：ethers 會從 domain 物件建立 domain 型別，並自行判斷 primary type。
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          在鏈上，OpenZeppelin 的 <C>EIP712</C> 合約會以 <C>name</C>、<C>version</C>、目前的鏈 id 與{" "}
          <C>address(this)</C> 建立 domain，而 <C>_hashTypedDataV4(structHash)</C> 會回傳摘要：
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          更多簽章與合約相關的工具，請見{" "}
          <PageLink href="/?category=web3" locale="zh-Hant">Web3 開發者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何為 signTypedData 計算 EIP-712 摘要？",
      answer:
        "將 signTypedData payload 的 domain、types、message 與 primary type 貼到上方的計算器，然後按下「計算雜湊」。摘要是 0x1901、domain separator 與 message 的 struct hash 串接後的 keccak256；在程式碼中，viem 的 hashTypedData 或 ethers 的 TypedDataEncoder.hash 會回傳相同的值。",
    },
    {
      question: "甚麼是 EIP-712 domain separator？",
      answer:
        "它是 EIP712Domain struct 的 hashStruct，包含應用程式名稱、版本、鏈 id、驗證合約以及選用的 salt。它把簽章綁定到單一鏈上的單一合約，因此無法在其他地方被重放。合約通常會以 DOMAIN_SEPARATOR() 提供它。",
    },
    {
      question: "為甚麼我的 EIP-712 簽章無法在鏈上通過驗證？",
      answer:
        "通常是 domain 與合約的不同：chainId 錯誤、使用了實作合約位址而不是代理位址、name 或 version 字串不同，或是 domain 欄位多了或少了。如果 domain separator 相符，請比較型別字串與 struct hash，接著檢查 nonce 與 deadline。",
    },
    {
      question: "0x1901 前綴是甚麼意思？",
      answer:
        "0x19 是 ERC-191 前綴，讓簽署資料不會成為有效的 Ethereum 交易，而 0x01 是結構化資料的版本位元組，表示接下來的 32 個位元組是 domain separator。後面接著的是 message 的 struct hash。",
    },
    {
      question: "哪些 EIP712Domain 欄位是必要的？",
      answer:
        "沒有任何單一欄位是必要的：規格讓每個協定只從 name、version、chainId、verifyingContract 與 salt 中納入對它有意義的欄位。重要的是簽署者與合約必須使用完全相同的欄位組合，而且順序相同。",
    },
    {
      question: "EIP-712 中的巢狀 struct 與陣列是如何雜湊的？",
      answer:
        "巢狀 struct 欄位會被編碼成該 struct 的 hashStruct，而它的定義會依名稱排序後附加到父層的型別字串後面。陣列會被編碼成其元素編碼串接後的 keccak256，string 與 bytes 的值則編碼成其內容的 keccak256。",
    },
  ],
};
