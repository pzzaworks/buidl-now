import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Keccak-256 雜湊計算器",
  features: [
    "Ethereum 與 Solidity 的 keccak256 所使用的 Keccak-256 雜湊",
    "文字模式會雜湊輸入的 UTF-8 位元組，即使它看起來像十六進位",
    "Hex 模式會雜湊原始位元組，可加或不加 0x 前綴，並拒絕無效的十六進位",
    "雜湊會隨著輸入即時更新；切換模式時會重新雜湊同一份輸入",
    "一鍵複製 32 位元組的雜湊",
  ],
  body: (
    <>
      <Section title="以 Keccak-256 雜湊文字或十六進位">
        <P>
          在上方選擇 <strong>文字</strong> 或 <strong>Hex</strong>，然後在 <strong>輸入</strong>{" "}
          方塊中輸入或貼上內容。32 位元組的雜湊會隨著輸入即時出現在 <strong>Keccak-256 雜湊</strong>{" "}
          欄位中，以帶有 <C>0x</C> 前綴的十六進位字串表示，並附有複製按鈕。<strong>雜湊</strong>{" "}
          會重新計算，<strong>重設</strong>{" "}
          會清除輸入與輸出，而在文字與 Hex 之間切換時，會以新的模式重新雜湊方塊中已有的內容。
        </P>
        <P>
          雜湊是在你的瀏覽器中以{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">viem 的 keccak256</Ext>{" "}
          計算的，這也是 Ethereum 函式庫所使用的函式。沒有任何資料會透過網路傳送，所以即使是你不會貼到有後端的網站上的資料，也可以放心雜湊。
        </P>
      </Section>

      <Section title="文字模式與 Hex 模式">
        <P>
          雜湊是針對位元組計算的，所以模式決定了你的輸入代表哪些位元組。文字模式使用字元的 UTF-8
          編碼；Hex 模式則把輸入讀成十六進位數字，每兩個數字代表一個位元組。同樣的八個字元會得到兩個不同的雜湊：
        </P>
        <Table
          caption="範例輸入及其 Keccak-256 雜湊"
          head={["模式", "輸入", "Keccak-256"]}
          rows={[
            ["文字", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["文字", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["文字", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          第二列就是函式選擇器的由來：前 4 個位元組 <C>0xa9059cbb</C> 就是{" "}
          <C>transfer(address,uint256)</C> 的選擇器。
        </P>
        <SubSection title="十六進位解析器的細節">
          <List>
            <Item>
              <C>0x</C> 前綴是選填的：<C>deadbeef</C> 與 <C>0xdeadbeef</C>{" "}
              會得到相同的雜湊，大寫數字也可以接受。
            </Item>
            <Item>
              十六進位前後的空格與換行會被忽略，但中間的不會。
            </Item>
            <Item>
              無效的十六進位會被拒絕，顯示錯誤且不產生雜湊。像 <C>zz</C> 或 <C>0xde ad</C>
              （含有空格）這樣的輸入會顯示{" "}
              <em>
                無效的十六進位。只能使用 0-9 和 a-f，0x 前綴可選，不能有空格。如需以字串計算雜湊，請切換到「文字」。
              </em>
            </Item>
            <Item>
              位數為奇數的輸入也會被拒絕，因為它不是完整的位元組數：<C>0xabc</C> 會顯示{" "}
              <em>
                無效的十六進位：輸入的位數為奇數，無法構成完整的位元組。如果本意如此，請在前面補一個 0。
              </em>{" "}
              輸入 <C>0x0abc</C> 即可雜湊位元組 <C>0a bc</C>。
            </Item>
          </List>
        </SubSection>
        <SubSection title="看起來像十六進位的文字">
          <P>
            文字模式永遠雜湊你輸入的字元。文字 <C>0xdeadbeef</C> 是 10 個字元，所以會得到{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>，而不是 Hex
            模式針對 4 個位元組算出的 <C>0xd4fd4e18...</C>。在程式碼中要特別留意這一點：viem 的{" "}
            <C>toBytes</C> 會把以 <C>0x</C> 開頭的字串當成十六進位讀取，所以文字請使用{" "}
            <C>stringToBytes</C>。
          </P>
        </SubSection>
        <SubSection title="雜湊空的輸入">
          <P>
            方塊為空時不會顯示任何雜湊。若要取得零個位元組的雜湊，請輸入 <C>0x</C>，它會被解析為空資料：
          </P>
          <Pre label="空輸入的 keccak256">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            你會在鏈上遇到這個值：它是一個存在但沒有程式碼的帳戶的 code hash，也就是{" "}
            <C>EXTCODEHASH</C> 所回傳的值。
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 不是 SHA3-256">
        <P>
          Ethereum 在 NIST 完成 SHA-3 標準之前就採用了 Keccak。最終版的 SHA-3，也就是{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>，保留了{" "}
          <Ext href="https://keccak.team/keccak.html">Keccak 置換函式</Ext>
          ，但改變了填充方式，所以 SHA3-256 與 Keccak-256 對相同的輸入會回傳不同的雜湊。兩者的長度都是 256
          位元，因此這種混淆很容易被忽略：
        </P>
        <Table
          caption="Keccak-256 與 SHA3-256 比較"
          head={["輸入", "Keccak-256（Ethereum）", "SHA3-256（FIPS 202）"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["空輸入", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          Solidity 的{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          與 EVM 的 <C>KECCAK256</C> opcode（以前稱為 <C>SHA3</C>）都是 Keccak-256。名為{" "}
          <C>sha3_256</C> 的函式庫函式，或 Node 的{" "}
          <C>crypto.createHash(&quot;sha3-256&quot;)</C>，則是 FIPS 版本，與 Ethereum 的結果不會相符。
        </P>
      </Section>

      <Section title="Ethereum 在哪些地方使用 Keccak-256">
        <List>
          <Item>
            <strong>函式與錯誤選擇器</strong>：簽章雜湊的前 4 個位元組。
            <ToolLink id="function-selector" locale="zh-Hant">函式選擇器</ToolLink>{" "}
            會幫你完成截取。
          </Item>
          <Item>
            <strong>事件 topic</strong>：log 的 topic0 是事件簽章的完整雜湊；請參考{" "}
            <ToolLink id="event-topic" locale="zh-Hant">事件 Topic 計算器</ToolLink>。
          </Item>
          <Item>
            <strong>位址</strong>：帳戶位址是其公鑰雜湊的最後 20 個位元組（
            <ToolLink id="private-key-to-address" locale="zh-Hant">私鑰轉位址</ToolLink>
            ），而 EIP-55 校驗碼會根據小寫位址的雜湊決定哪些字母要大寫（
            <ToolLink id="address-checksum" locale="zh-Hant">位址校驗和</ToolLink>）。
          </Item>
          <Item>
            <strong>Storage slot</strong>：mapping 的值存放在鍵與 mapping slot 的雜湊位置（
            <ToolLink id="contract-storage-slot" locale="zh-Hant">合約儲存槽計算器</ToolLink>）。
          </Item>
          <Item>
            <strong>簽章與部署</strong>：EIP-712 型別資料（
            <ToolLink id="eip712-hasher" locale="zh-Hant">EIP-712 訊息雜湊計算器</ToolLink>）與 CREATE2
            位址（
            <ToolLink id="create2-address-predictor" locale="zh-Hant">CREATE2 位址預測器</ToolLink>
            ）都是由巢狀的 Keccak-256 雜湊建構而成。
          </Item>
        </List>
      </Section>

      <Section title="重現 keccak256(abi.encode(...))">
        <P>
          Solidity 雜湊的是位元組，所以要與 <C>keccak256(abi.encode(a, b))</C>{" "}
          相符，就必須雜湊與合約相同的位元組。先編碼這些值，再以 Hex 模式雜湊結果。例如，位於 slot 0 的{" "}
          <C>mapping(address =&gt; uint256)</C> 中{" "}
          <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C> 的 storage slot：
        </P>
        <List ordered>
          <Item>
            在 <ToolLink id="abi-encoder" locale="zh-Hant">ABI 編碼／解碼器</ToolLink> 中，以值{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C> 編碼型別{" "}
            <C>address,uint256</C>。
          </Item>
          <Item>以 Hex 模式把編碼後的資料貼到這裡。</Item>
        </List>
        <Pre label="編碼後的鍵與 slot，接著是雜湊">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> 會直接串接值而不填充，所以它的位元組與雜湊都和 <C>abi.encode</C>{" "}
          不同。請手動建立 packed 位元組（對 <C>string</C> 而言，文字模式會得到相同的位元組），並留意碰撞：
          <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> 與{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> 是相同的位元組，雜湊也相同。
        </P>
      </Section>

      <Section title="常見錯誤">
        <List>
          <Item>
            <strong>把十六進位當成文字雜湊。</strong>在文字模式中，<C>deadbeef</C> 與{" "}
            <C>0xdeadbeef</C> 分別是 8 個與 10 個字元，而不是 4 個位元組。已經是位元組的資料請使用 Hex 模式。
          </Item>
          <Item>
            <strong>看不見的字元。</strong>大小寫、空格與結尾的換行都會改變雜湊：<C>hello</C> 會得到{" "}
            <C>0x1c8aff95...</C>，<C>Hello</C> 則會得到 <C>0x06b3dfae...</C>。
          </Item>
        </List>
      </Section>

      <Section title="在程式碼中計算">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          在 ethers v6 中，<C>id(text)</C> 就是 <C>keccak256(toUtf8Bytes(text))</C>，而{" "}
          <C>keccak256(bytesLike)</C> 則雜湊位元組。在 Solidity 中：
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          若需要 MD5、SHA-1 與 SHA-256 校驗碼，請使用{" "}
          <ToolLink id="hash-generator" locale="zh-Hant">雜湊／校驗和</ToolLink>{" "}
          工具。更多合約相關工具，請見{" "}
          <PageLink href="/?category=web3" locale="zh-Hant">Web3 開發者工具</PageLink>。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Keccak-256 和 SHA-3 一樣嗎？",
      answer:
        "不一樣。Ethereum 使用原始的 Keccak-256，而 FIPS 202 的 SHA3-256 使用不同的填充方式，所以兩者對相同的輸入會得到不同的雜湊。例如空輸入的雜湊，Keccak-256 是 0xc5d24601...5d85a470，SHA3-256 則是 a7ffc6f8...80f8434a。",
    },
    {
      question: "我的輸入應該以文字還是十六進位雜湊？",
      answer:
        "函式簽章或訊息這類字串請使用「文字」，它們會以 UTF-8 雜湊。ABI 編碼的值或位址這類已經是位元組的資料請使用「Hex」，因為此時十六進位數字代表的是位元組，而不是字元。",
    },
    {
      question: "空字串的 Keccak-256 雜湊是甚麼？",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470。在本工具中，方塊為空時不會顯示任何內容，所以請輸入 0x 來雜湊零個位元組。這個值同時也是一個存在但沒有程式碼的帳戶的 code hash。",
    },
    {
      question: "如何在這裡重現 Solidity 的 keccak256(abi.encode(...))？",
      answer:
        "用 ABI 編碼／解碼器以合約所使用的相同型別編碼這些值，然後以 Hex 模式把編碼後的十六進位貼到本工具中。若是 abi.encodePacked，請改為建立不填充的位元組，因為 packed 編碼與標準編碼的雜湊結果不同。",
    },
  ],
};
