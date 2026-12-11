import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "ABI 編碼器與解碼器",
  features: [
    "把值編碼成 ABI hex，位元組與 Solidity 的 abi.encode 完全相同",
    "把 ABI hex 解碼回值，以 JSON 顯示",
    "支援靜態與動態型別：address、bool、intN、uintN、bytesN、bytes、string",
    "支援陣列、固定長度陣列與 tuple，可任意組合巢狀",
    "值以單一 JSON 陣列輸入，任意大小的整數都能精確讀取",
    "型別清單中可選擇性加上參數名稱",
    "解碼輸入會自動去除前後空白，缺少的 0x 前綴也會補上",
    "針對無效地址、超出範圍的數字與長度錯誤顯示錯誤訊息",
  ],
  body: (
    <>
      <Section title="編碼與解碼 ABI 參數">
        <P>這個頁面有兩個彼此獨立的面板：</P>
        <List>
          <Item>
            <strong>編碼 ABI 參數</strong>：在 <strong>型別（以逗號分隔）</strong>{" "}
            輸入 Solidity 型別，在 <strong>值（JSON 陣列格式）</strong> 輸入值，然後按{" "}
            <strong>編碼</strong>。結果會出現在 <strong>已編碼資料</strong> 下方，並附有複製按鈕。
          </Item>
          <Item>
            <strong>解碼 ABI 參數</strong>：輸入型別，把 hex 貼到{" "}
            <strong>已編碼資料（hex）</strong>，然後按 <strong>解碼</strong>。值會以 JSON 形式出現在{" "}
            <strong>已解碼的值</strong> 下方。
          </Item>
        </List>
        <P>
          每個面板都有自己的 <strong>重設</strong>。編碼與解碼都在你的瀏覽器中以 viem 的{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> 和{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext>{" "}
          執行，不會發出任何網路請求。輸出只是參數的標準編碼，也就是 Solidity 的{" "}
          <C>abi.encode</C> 回傳的內容。前面沒有函式選擇器，也不是{" "}
          <C>abi.encodePacked</C> 的緊密（packed）編碼。
        </P>
      </Section>

      <Section title="撰寫型別與值">
        <P>
          型別照 Solidity 的寫法撰寫，並以逗號分隔。允許空格與參數名稱（
          <C>address to, uint256 amount</C> 的編碼結果與 <C>address,uint256</C>{" "}
          相同）。Tuple 放在小括號中，例如 <C>(address,uint256)</C>，陣列則使用中括號：
          <C>uint256[]</C>、<C>bytes32[3]</C>、<C>(address,uint256)[]</C>。
        </P>
        <P>
          值是單一 JSON 陣列，每個型別對應一個元素，順序與型別相同：例如{" "}
          <C>address,uint256</C> 對應{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>。少了外層的中括號，工具會顯示{" "}
          <C>值必須是一個 JSON 陣列，每個型別對應一個元素，例如 [&quot;0x...&quot;, 1]。</C>{" "}
          字串需要使用雙引號；單引號不是有效的 JSON。陣列或 tuple 的值本身就是外層陣列裡的一個 JSON 陣列，所以單一的{" "}
          <C>uint256[]</C> 要寫成 <C>[[1, 2, 3]]</C>。
        </P>
        <Table
          caption="各種值的寫法"
          head={["型別", "值", "說明"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "可使用校驗碼格式或全小寫。大小寫混合但校驗碼錯誤的地址會被拒絕。"],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "JSON 數字（任意大小都精確），或十進位、0x 十六進位字串。像 1.5 這樣的小數會被拒絕。"],
            [<C key="t">bool</C>, <C key="v">true</C>, "true 或 false，不加引號"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "以 UTF-8 編碼"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "任意長度的 hex 字串"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "剛好 N 個位元組的 hex 字串"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "一個 JSON 陣列；固定長度陣列必須剛好有 k 個元素"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "依序列出各元件的 JSON 陣列"],
          ]}
        />
        <SubSection title="大整數會被精確讀取">
          <P>
            單純的 <C>JSON.parse</C> 會把每個數字轉成 JavaScript 的 double，而 double 只在 2^53 以內是精確的，所以{" "}
            <C>123456789012345678901</C> 會悄悄變成 <C>123456789012345683968</C>。本工具自行讀取數字字面值並保留每一位數：
            <C>uint256</C> 的 <C>[123456789012345678901]</C>{" "}
            會精確編碼為該值，與加上引號的 <C>[&quot;123456789012345678901&quot;]</C>{" "}
            相同。指數形式的整數也可以使用（<C>1e18</C> 就是 10^18）。帶有小數部分的數字會被拒絕而不是四捨五入：
            <C>[1.5]</C> 會顯示 <C>1.5 不是能放入 ABI 整數型別的整數。</C>{" "}
            如果是 wei 和代幣數量，可以用{" "}
            <ToolLink id="eth-unit-converter" locale="zh-Hant">
              ETH 單位轉換器
            </ToolLink>{" "}
            算出要貼上的整數。
          </P>
        </SubSection>
      </Section>

      <Section title="編碼的排列方式">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            Solidity ABI 規格
          </Ext>{" "}
          以 32 位元組的 word 為單位編碼每個值。靜態型別（<C>address</C>、<C>uintN</C>、
          <C>bool</C>、<C>bytesN</C>，以及由它們組成的 tuple 或固定長度陣列）直接放在原位：數字和地址在左側補零，
          <C>bytesN</C> 則在右側補零。型別 <C>address,uint256</C> 搭配值{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>：
        </P>
        <Pre label="已編碼資料，依 word 拆開">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          動態型別（<C>string</C>、<C>bytes</C>、<C>T[]</C>）會在 head 放一個指向 tail 的偏移量，長度與內容則存放在 tail。型別{" "}
          <C>string,uint256</C> 搭配值 <C>[&quot;Hello&quot;, 42]</C>：
        </P>
        <Pre label="已編碼資料，依 word 拆開">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          有號整數使用二補數，所以 <C>int256</C> 的 <C>-1</C> 是 32 個位元組的{" "}
          <C>ff</C>。對 <C>uint</C> 型別給負值會產生錯誤。
        </P>
      </Section>

      <Section title="為函式呼叫建立 calldata">
        <P>
          Calldata 是 4 位元組的函式選擇器，後面接著編碼後的參數，也就是{" "}
          <C>abi.encodeWithSelector</C> 和 <C>abi.encodeWithSignature</C>{" "}
          回傳的內容。用{" "}
          <ToolLink id="function-selector" locale="zh-Hant">
            函式選擇器
          </ToolLink>{" "}
          工具取得選擇器（<C>transfer(address,uint256)</C> 為 <C>0xa9059cbb</C>），再把上面範例的已編碼資料去掉{" "}
          <C>0x</C> 後接在後面：
        </P>
        <Pre label="transfer calldata">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="解碼：要貼上甚麼">
        <P>
          Uint 和 int 值會以十進位字串回傳，地址會帶有 EIP-55 校驗碼，tuple 與陣列則是巢狀的 JSON 陣列。解碼第一個範例會得到{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>。
        </P>
        <List>
          <Item>
            <strong>去掉選擇器。</strong>貼上仍帶有前 4 個位元組的 calldata 時，每個 word 都會偏移 4 個位元組來解碼，而且不會出現錯誤：上面的地址會變成{" "}
            <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>。請先刪掉 <C>0x</C>{" "}
            後面的 8 個 hex 位數。revert 資料也是一樣：移除 <C>0x08c379a0</C> 之後，
            <C>Error(string)</C> 的 payload 以型別 <C>string</C> 解碼即可得到訊息。
          </Item>
          <Item>
            <strong>hex 照原樣貼上即可。</strong>前後的空格和換行會被移除，缺少的 <C>0x</C>{" "}
            也會補上，所以 <C>000000...0000</C> 的解碼結果與 <C>0x000000...0000</C> 相同。
          </Item>
          <Item>
            <strong>提供足夠的資料。</strong>位元組數不足以對應型別時會失敗，例如{" "}
            <C>uint256</C> 搭配 <C>0x1234</C> 會顯示{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C>
          </Item>
          <Item>
            <strong>解碼成功不代表型別正確。</strong>任何 64 個位元組都能解碼成{" "}
            <C>address,uint256</C>。請確認值是否合理，或用{" "}
            <ToolLink id="method-id-finder" locale="zh-Hant">
              智慧合約方法 ID 查找器
            </ToolLink>{" "}
            確認簽章。
          </Item>
        </List>
      </Section>

      <Section title="編碼錯誤">
        <Table
          caption="常見的編碼錯誤及其原因"
          head={["型別", "值", "訊息（第一行）"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          第一列是值的數量與型別的數量不同，通常是少了一個值。無效的 JSON（例如單引號或沒加引號的{" "}
          <C>0x10</C>）會指出解析停止的字元位置：<C>[0x10]</C> 會顯示{" "}
          <C>值不是有效的 JSON（第 3 個字元處有問題）。字串和位址需要使用雙引號。</C>{" "}
          如果你信任的地址出現校驗碼錯誤，通常代表它曾被手動重打過；
          <ToolLink id="address-checksum" locale="zh-Hant">
            位址校驗和
          </ToolLink>{" "}
          工具可以給出正確的形式。
        </P>
      </Section>

      <Section title="在程式碼中做同樣的事">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          在 ethers v6 中，<C>AbiCoder.defaultAbiCoder().encode(types, values)</C> 和{" "}
          <C>.decode(types, data)</C> 以型別字串陣列做同樣的事。在 Solidity 中則是{" "}
          <C>abi.encode(to, amount)</C> 和 <C>abi.decode(data, (address, uint256))</C>。要對編碼後的位元組計算雜湊（如{" "}
          <C>keccak256(abi.encode(...))</C>），把它們貼到{" "}
          <ToolLink id="keccak-hash" locale="zh-Hant">
            Keccak-256 雜湊
          </ToolLink>{" "}
          工具並使用 Hex 模式。更多工具請見{" "}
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
      question: "在 ABI 編碼器中要如何輸入值？",
      answer:
        "輸入單一 JSON 陣列，每個型別對應一個值，順序與型別相同：address,uint256 就輸入 [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000]。字串和地址需要使用雙引號，陣列與 tuple 的值則是巢狀的 JSON 陣列。任意大小的整數都可以不加引號。",
    },
    {
      question: "這是 abi.encode 還是 abi.encodePacked？",
      answer:
        "是 abi.encode。每個值至少占用一個 32 位元組的 word，動態型別會帶有偏移量與長度。abi.encodePacked 會把值直接串接而不補零，本工具不支援。",
    },
    {
      question: "為甚麼解碼 calldata 會得到奇怪的值？",
      answer:
        "因為 calldata 開頭仍然是 4 位元組的函式選擇器。解碼器會讓每個 word 都偏移 4 個位元組來讀取，得到像是開頭帶有零位元組的地址這類值，而且不會回報錯誤。請移除 0x 後面的前 8 個 hex 位數再重新解碼。",
    },
    {
      question: "大整數會被精確編碼嗎？",
      answer:
        "會。本工具自行讀取數字字面值，而不是使用 JSON.parse，所以沒加引號的 123456789012345678901 會保持精確，不會變成 double 的 123456789012345683968。加引號的十進位或 0x 十六進位字串也可以使用。帶有小數部分的數字會被拒絕而不是四捨五入。",
    },
    {
      question: "要如何為合約呼叫建立 calldata？",
      answer:
        "在這裡編碼參數，再把函式的 4 位元組選擇器放在編碼後的 hex 前面。transfer(address,uint256) 的選擇器是 0xa9059cbb，可以用函式選擇器工具計算。",
    },
  ],
};
