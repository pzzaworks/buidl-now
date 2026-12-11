import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00（bytes32 零值）" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "智慧合約存取控制視覺化工具",
  features: [
    "依函式名稱將 ABI 判定為 AccessControl、Ownable 或以角色為基礎的存取控制",
    "將特權函式歸類到 OWNER、DEFAULT_ADMIN_ROLE 與慣用角色之下",
    "針對單步驟擁有權移轉、renounceOwnership 與未受保護的函式發出警告",
    "不需 ABI 或 API key 即可分析已部署的合約，並會循著代理找到實作合約",
    "在鏈上讀取擁有者、待定擁有者、預設管理員、暫停狀態、角色管理員與角色成員",
  ],
  body: (
    <>
      <Section title="分析誰控制著一份合約">
        <P>
          本工具有兩種輸入模式。在 <strong>直接輸入 ABI</strong> 模式下，將合約的 ABI 貼到{" "}
          <strong>合約 ABI（JSON）</strong>。在 <strong>合約位址</strong> 模式下，輸入位址，並保留或替換{" "}
          <strong>RPC URL</strong>。接著按下 <strong>分析存取控制</strong>。
        </P>
        <P>結果會顯示：</P>
        <List>
          <Item>
            <strong>存取控制類型</strong>：函式中包含 <C>hasRole</C> 與 <C>getRoleAdmin</C> 時為{" "}
            <C>AccessControl</C>，包含 <C>owner</C> 與 <C>transferOwnership</C> 時為{" "}
            <C>Ownable</C>，只有 <C>hasRole</C> 時為 <C>Roles</C>，否則為 <C>Unknown</C>；
          </Item>
          <Item><strong>安全性警告</strong>，有任何警告適用時才會出現；</Item>
          <Item>
            <strong>角色階層</strong>，每個角色都縮排在其管理員角色之下；
          </Item>
          <Item>
            <strong>角色與函式</strong>，依角色分組列出的函式；
          </Item>
          <Item>
            <strong>會改變狀態的函式</strong>，也就是名稱包含 <C>set</C>、<C>change</C>、
            <C>update</C>、<C>withdraw</C>、<C>transfer</C>、<C>grant</C> 或 <C>revoke</C>{" "}
            的函式，作為需要手動確認的檢查清單。
          </Item>
        </List>
        <P>
          ABI 模式完全在你的瀏覽器中執行。位址模式會從你的瀏覽器向欄位中的 RPC URL 傳送唯讀的 JSON-RPC 請求，該欄位預設為公開的 Ethereum 主網端點（
          <C>https://ethereum-rpc.publicnode.com</C>），因此該服務供應商會看到這個位址。若是其他 EVM 鏈，請貼上該鏈的 RPC URL。
        </P>
      </Section>

      <Section title="解讀 ABI：一個 Ownable 範例">
        <P>
          ABI 分析依據的是函式名稱與可變性（mutability），而不是程式碼。一份包含 <C>owner</C>、
          <C>transferOwnership</C>、<C>renounceOwnership</C>、<C>mint</C>、<C>setFee</C> 與{" "}
          <C>withdraw</C> 的 ABI 會得到：
        </P>
        <Pre label="結果">{`
存取控制類型     Ownable
安全性警告       偵測到單步驟的擁有權移轉 - 建議改用兩步驟移轉
                 存在 renounceOwnership() - 請確認允許放棄合約是刻意設計的
角色與函式       OWNER: transferOwnership(), renounceOwnership()
                 MINTER_ROLE: mint()
會改變狀態的函式 transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          這裡的 <C>MINTER_ROLE</C> 只是一個標籤，並不是鏈上的角色：名稱包含 <C>mint</C>、
          <C>pause</C>、<C>burn</C> 或 <C>upgrade</C> 的函式，會被歸類到對應的慣用角色名稱之下。只有在{" "}
          <C>AccessControl</C> 合約中，這些角色才會被假定以 <C>DEFAULT_ADMIN_ROLE</C>{" "}
          作為管理員，因此在階層中位於它的下一層。帶有名稱包含 <C>role</C> 的參數的函式，也會被收集到{" "}
          <C>ROLE_BASED_ACCESS</C> 群組之下。
        </P>
        <P>
          由於判斷是以名稱為基礎，ABI 模式無法得知 <C>setFee</C> 是否真的受到 <C>onlyOwner</C>{" "}
          保護，而像 ERC-20 的 <C>transfer</C> 這類一般函式也會出現在會改變狀態的清單中。請閱讀原始碼逐一確認。ABI 必須是 JSON 陣列；像{" "}
          <C>{`{"abi": [...]}`}</C> 這樣完整的建置產物會被拒絕，所以請只貼上其中的 <C>abi</C> 值。
        </P>
      </Section>

      <Section title="依位址分析已部署的合約">
        <P>
          位址模式不需要 ABI，也不需要區塊瀏覽器的 API key。它會先判斷該位址是否為代理（ERC-1167
          clone、EIP-1967 的實作或 beacon slot、EIP-1822 slot、<C>implementation()</C>{" "}
          函式，或較舊的 OpenZeppelin <C>org.zeppelinos.proxy.implementation</C>{" "}
          slot），然後讀取實作合約的程式碼。Solidity 的函式分派器會將呼叫的 4 位元組選擇器與推入堆疊的常數相比較，因此本工具會在位元組碼中掃描一份固定的已知函式清單的選擇器：Ownable
          與 Ownable2Step 的函式、AccessControl 的函式以及可列舉（enumerable）的 getter、
          <C>defaultAdmin</C>、<C>DEFAULT_ADMIN_ROLE</C>、<C>MINTER_ROLE</C>、<C>PAUSER_ROLE</C>、
          <C>BURNER_ROLE</C> 與 <C>UPGRADER_ROLE</C> 的 getter、<C>paused</C>、<C>pause</C>、
          <C>unpause</C>、<C>mint</C>、<C>burn</C>、<C>burnFrom</C>、<C>upgradeTo</C> 與{" "}
          <C>upgradeToAndCall</C>。
        </P>
        <P>
          接著它會透過代理呼叫找到的讀取函式，並將結果顯示在 <strong>鏈上狀態</strong>{" "}
          之下：代理類型與實作合約、代理管理員、<C>owner()</C>、<C>pendingOwner()</C> 與{" "}
          <C>defaultAdmin()</C> 的位址、<C>paused()</C> 的值，以及每個已知角色透過{" "}
          <C>getRoleAdmin</C> 取得的管理員；在 AccessControlEnumerable 合約上，還會顯示成員數量與最多 10
          個成員。從鏈上讀到的管理員會取代階層中假定的管理員。
        </P>
        <P>
          其他名稱或參數型別不同的函式不在清單中，因此不會被回報，其他名稱的自訂角色也不會被讀取。若要取得完整的樣貌，也請在直接輸入 ABI 模式中貼上經過驗證的 ABI。
        </P>
      </Section>

      <Section title="角色識別碼">
        <P>
          在{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>{" "}
          中，角色是一個 <C>bytes32</C>，通常是其名稱的 keccak256 雜湊。每個角色都有一個管理員角色，持有該管理員角色的帳戶可以授予與撤銷它，而{" "}
          <C>DEFAULT_ADMIN_ROLE</C> 是每個角色（包括它自己）的預設管理員。以下是本工具使用的 id：
        </P>
        <Table caption="視覺化工具使用的角色 id" head={["角色", "推導方式", "Id"]} rows={roleRows} />
        <P>
          要計算其他任何角色名稱的 id，請用{" "}
          <ToolLink id="keccak-hash" locale="zh-Hant">Keccak-256 雜湊</ToolLink> 對它進行雜湊。
        </P>
      </Section>

      <Section title="警告的意義">
        <List>
          <Item>
            <strong>單步驟的擁有權移轉</strong>：合約有 <C>transferOwnership</C> 但沒有{" "}
            <C>acceptOwnership</C>。新擁有者位址只要打錯一個字，合約就會落入沒有人能控制的位址。OpenZeppelin
            的 Ownable2Step 會要求新擁有者先接受。
          </Item>
          <Item>
            <strong>存在 renounceOwnership()</strong>：擁有者可以永久放棄擁有權，這也會讓所有{" "}
            <C>onlyOwner</C> 函式失效。
          </Item>
          <Item>
            <strong>偵測到特權函式，但找不到存取控制</strong>：存在名稱包含 <C>mint</C>、
            <C>burn</C>、<C>pause</C>、<C>upgrade</C> 或 <C>withdraw</C>{" "}
            的函式，卻沒有任何保護：沒有 <C>owner</C>、<C>hasRole</C>、<C>getRoleAdmin</C> 或{" "}
            <C>defaultAdmin</C>，沒有接收角色參數的函式，沒有 <C>onlyX</C> 輔助函式，也沒有像{" "}
            <C>isMinter</C> 這樣的 OpenZeppelin 2.x 角色函式。慣用的角色群組（<C>mint</C> 對應
            MINTER_ROLE，依此類推）只是依名稱分組，不算是存取控制，所以只有一個 <C>mint</C> 的 ABI
            也會出現這個警告。ERC20Burnable 標準的 <C>burn(uint256)</C> 與{" "}
            <C>burnFrom(address,uint256)</C> 不被視為特權函式，因為它們只會銷毀呼叫者自己的或經過授權的代幣。
          </Item>
          <Item>
            <strong>會改變狀態的函式</strong>：名稱包含 <C>set</C>、<C>change</C> 或{" "}
            <C>update</C> 的函式超過五個。
          </Item>
        </List>
        <P>
          知道擁有者或管理員之後，請確認它是甚麼。一般帳戶代表由一把金鑰控制合約；多簽錢包或 timelock
          則會增加簽署者或延遲。若是代理合約，
          <ToolLink id="proxy-implementation-checker" locale="zh-Hant">代理實作檢查器</ToolLink>{" "}
          會顯示實作與管理員的 slot，而{" "}
          <ToolLink id="timelock-transaction-builder" locale="zh-Hant">Timelock 交易建構器</ToolLink>{" "}
          可以協助準備經由 timelock 執行的管理員呼叫。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何查出智慧合約的擁有者是誰？",
      answer:
        "呼叫它的 owner() 函式，或使用本工具的「合約位址」模式：它會在位元組碼中偵測 owner()、pendingOwner() 與 defaultAdmin()，透過你提供的 RPC URL 呼叫它們並顯示位址，遇到代理時會先循著它找到實作合約。",
    },
    {
      question: "甚麼是 DEFAULT_ADMIN_ROLE？",
      answer:
        "在 OpenZeppelin AccessControl 中，它是 id 為 0x00 的角色。它是每個角色（包括它自己）的預設管理員，因此它的持有者可以授予與撤銷所有未另外設定管理員的角色。",
    },
    {
      question: "分析已部署的合約需要 ABI 嗎？",
      answer:
        "不需要。位址模式會在已部署的位元組碼中尋找已知存取控制函式的選擇器，並讀取鏈上狀態。其他名稱的函式不會被找到，所以在「直接輸入 ABI」模式中貼上經過驗證的 ABI，可以得到更完整的清單。",
    },
    {
      question: "為甚麼工具會顯示合約實際上沒有的角色？",
      answer:
        "在 ABI 模式中，角色是從函式名稱推斷出來的：即使在沒有角色的 Ownable 合約中，名稱包含 mint 的函式也會被歸類到 MINTER_ROLE 之下。請把這些角色名稱當作特權函式的分組，並在原始碼中確認實際的檢查。",
    },
    {
      question: "視覺化工具會把我的資料傳送到任何地方嗎？",
      answer:
        "「直接輸入 ABI」模式只在你的瀏覽器中執行。「合約位址」模式會從你的瀏覽器向表單中的 RPC URL 傳送唯讀的 JSON-RPC 請求，預設是公開的 Ethereum 主網端點。",
    },
  ],
};
