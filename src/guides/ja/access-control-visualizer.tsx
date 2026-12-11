import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00（bytes32 のゼロ）" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "スマートコントラクトのアクセス制御ビジュアライザー",
  features: [
    "関数名から ABI を AccessControl、Ownable、ロールベースのいずれかに分類",
    "特権関数を OWNER、DEFAULT_ADMIN_ROLE、慣習的なロールごとにグループ化",
    "単一ステップの所有権移転、renounceOwnership、保護されていない関数を警告",
    "ABI も API キーもなしでデプロイ済みコントラクトを解析し、プロキシから実装までたどる",
    "所有者、保留中の所有者、デフォルト管理者、一時停止状態、ロール管理者、ロールのメンバーをオンチェーンで読み取り",
  ],
  body: (
    <>
      <Section title="コントラクトを誰が制御しているかを解析する">
        <P>
          このツールには 2 つの入力モードがあります。<strong>直接 ABI</strong> では、コントラクトの ABI を <strong>コントラクト ABI (JSON)</strong> に貼り付けます。<strong>コントラクトアドレス</strong> では、アドレスを入力し、<strong>RPC URL</strong> はそのままにするか別のものに置き換えます。その後{" "}
          <strong>アクセス制御を解析</strong> を押します。
        </P>
        <P>結果には次の内容が表示されます。</P>
        <List>
          <Item>
            <strong>アクセス制御の種類</strong>：関数に <C>hasRole</C> と <C>getRoleAdmin</C> があれば <C>AccessControl</C>、<C>owner</C> と{" "}
            <C>transferOwnership</C> があれば <C>Ownable</C>、<C>hasRole</C> だけなら <C>Roles</C>、それ以外は{" "}
            <C>Unknown</C>。
          </Item>
          <Item><strong>セキュリティ警告</strong>（該当するものがある場合）。</Item>
          <Item>
            <strong>ロール階層</strong>：各ロールがその管理者ロールの下にインデントされて表示されます。
          </Item>
          <Item>
            <strong>ロールと関数</strong>：各ロールの下にグループ化された関数。
          </Item>
          <Item>
            <strong>状態変更関数</strong>：名前に <C>set</C>、<C>change</C>、<C>update</C>、<C>withdraw</C>、<C>transfer</C>、<C>grant</C>、<C>revoke</C> のいずれかを含む関数で、手作業で確認するためのチェックリストです。
          </Item>
        </List>
        <P>
          ABI モードは完全にブラウザ内で動作します。アドレスモードでは、ブラウザから入力欄の RPC URL へ読み取り専用の JSON-RPC リクエストを送信します。初期値は公開の Ethereum メインネットのエンドポイント（<C>https://ethereum-rpc.publicnode.com</C>）なので、そのプロバイダーにはアドレスが見えます。別の EVM チェーンの場合は、そのチェーンの RPC URL を貼り付けてください。
        </P>
      </Section>

      <Section title="ABI の読み取り：Ownable の例">
        <P>
          ABI の解析はコードではなく、関数名と mutability をもとに行われます。<C>owner</C>、<C>transferOwnership</C>、<C>renounceOwnership</C>、<C>mint</C>、<C>setFee</C>、<C>withdraw</C> を含む ABI では次の結果になります。
        </P>
        <Pre label="結果">{`
アクセス制御の種類     Ownable
セキュリティ警告       単一ステップの所有権移転が検出されました - 二段階移転の使用を検討してください
                       renounceOwnership() が存在します - コントラクトの放棄を許可することが意図的であることを確認してください
ロールと関数           OWNER: transferOwnership(), renounceOwnership()
                       MINTER_ROLE: mint()
状態変更関数           transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          ここでの <C>MINTER_ROLE</C> はラベルであり、オンチェーンのロールではありません。名前に <C>mint</C>、<C>pause</C>、<C>burn</C>、<C>upgrade</C> を含む関数は、対応する慣習的なロール名の下にグループ化されます。それらのロールが <C>DEFAULT_ADMIN_ROLE</C> を管理者とみなされ、階層でその 1 つ下に置かれるのは、<C>AccessControl</C> コントラクトの場合だけです。名前に <C>role</C> を含む引数を取る関数は、<C>ROLE_BASED_ACCESS</C> グループにもまとめられます。
        </P>
        <P>
          名前ベースの判定なので、ABI モードでは <C>setFee</C> が本当に <C>onlyOwner</C> で保護されているかはわからず、ERC-20 の <C>transfer</C> のような普通の関数も状態変更関数の一覧に表示されます。1 つずつソースを読んで確認してください。ABI は JSON 配列である必要があります。<C>{`{"abi": [...]}`}</C> のようなビルド成果物全体は拒否されるので、その <C>abi</C> の値だけを貼り付けてください。
        </P>
      </Section>

      <Section title="デプロイ済みコントラクトをアドレスで解析する">
        <P>
          アドレスモードには ABI もエクスプローラーの API キーも不要です。まずアドレスがプロキシかどうか（ERC-1167 クローン、EIP-1967 の実装スロットまたはビーコンスロット、EIP-1822 スロット、<C>implementation()</C> 関数、古い OpenZeppelin の{" "}
          <C>org.zeppelinos.proxy.implementation</C> スロット）を調べ、次に実装のコードを読み取ります。Solidity の関数ディスパッチャーは呼び出しの 4 バイトのセレクターをスタックに積まれた定数と比較するため、ツールはバイトコードから既知の関数の固定リストのセレクターを探します。対象は Ownable と Ownable2Step の関数、enumerable のゲッターを含む AccessControl の関数、<C>defaultAdmin</C>、<C>DEFAULT_ADMIN_ROLE</C>・<C>MINTER_ROLE</C>・<C>PAUSER_ROLE</C>・<C>BURNER_ROLE</C>・<C>UPGRADER_ROLE</C> のゲッター、<C>paused</C>、<C>pause</C>、<C>unpause</C>、<C>mint</C>、<C>burn</C>、<C>burnFrom</C>、<C>upgradeTo</C>、<C>upgradeToAndCall</C> です。
        </P>
        <P>
          次に、見つかった読み取り関数をプロキシ経由で呼び出し、結果を <strong>オンチェーンの状態</strong> に表示します。表示されるのは、プロキシの種類と実装、プロキシ管理者、<C>owner()</C>・<C>pendingOwner()</C>・<C>defaultAdmin()</C> のアドレス、<C>paused()</C> の値、そして既知の各ロールについて <C>getRoleAdmin</C> から得た管理者と、AccessControlEnumerable コントラクトの場合はメンバー数と最大 10 件のメンバーです。チェーンから読み取った管理者は、階層内の推定上の管理者を置き換えます。
        </P>
        <P>
          それ以外の名前の関数や、パラメーターの型が異なる関数はリストに含まれないため報告されず、別の名前のカスタムロールも読み取られません。全体像を把握するには、直接 ABI モードで検証済みの ABI も貼り付けてください。
        </P>
      </Section>

      <Section title="ロール ID">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>{" "}
          では、ロールは <C>bytes32</C> で、通常はその名前の keccak256 ハッシュです。すべてのロールには管理者ロールがあり、その保有者がロールを付与・取り消しできます。<C>DEFAULT_ADMIN_ROLE</C> は自分自身を含むすべてのロールのデフォルト管理者です。ツールが使う ID は次のとおりです。
        </P>
        <Table caption="ビジュアライザーが使うロール ID" head={["ロール", "導出方法", "ID"]} rows={roleRows} />
        <P>
          ほかのロール名の ID を計算するには、<ToolLink id="keccak-hash" locale="ja">keccak256 ハッシュ</ToolLink> でその名前をハッシュしてください。
        </P>
      </Section>

      <Section title="警告の意味">
        <List>
          <Item>
            <strong>単一ステップの所有権移転</strong>：コントラクトに <C>transferOwnership</C> はあるが <C>acceptOwnership</C> がありません。新しい所有者のアドレスを打ち間違えると、誰も制御できないアドレスにコントラクトを渡してしまいます。OpenZeppelin の Ownable2Step では、新しい所有者が先に受け入れる必要があります。
          </Item>
          <Item>
            <strong>renounceOwnership() が存在します</strong>：所有者は所有権を永久に放棄でき、そうするとすべての <C>onlyOwner</C> 関数も使えなくなります。
          </Item>
          <Item>
            <strong>特権関数が検出されましたが、アクセス制御が見つかりません</strong>：名前に <C>mint</C>、<C>burn</C>、<C>pause</C>、<C>upgrade</C>、<C>withdraw</C> のいずれかを含む関数があるのに、それを保護するものがありません。<C>owner</C>、<C>hasRole</C>、<C>getRoleAdmin</C>、<C>defaultAdmin</C> のいずれもなく、ロールを引数に取る関数も、<C>onlyX</C> ヘルパーも、<C>isMinter</C> のような OpenZeppelin 2.x のロール関数もない状態です。慣習的なロールのグループ（<C>mint</C> に対する MINTER_ROLE など）は名前によるグループ分けにすぎずアクセス制御とはみなされないため、<C>mint</C> だけを持つ ABI ではこの警告が出ます。ERC20Burnable の標準的な <C>burn(uint256)</C> と <C>burnFrom(address,uint256)</C> は、呼び出し元自身のトークンか承認済みのトークンしかバーンしないため、特権関数には数えられません。
          </Item>
          <Item>
            <strong>状態変更関数</strong>：名前に <C>set</C>、<C>change</C>、<C>update</C> のいずれかを含む関数が 5 個を超えています。
          </Item>
        </List>
        <P>
          所有者や管理者がわかったら、それが何であるかを確認してください。普通のアカウントなら 1 つの鍵がコントラクトを制御しています。マルチシグやタイムロックなら署名者や遅延が加わります。プロキシについては <ToolLink id="proxy-implementation-checker" locale="ja">プロキシ実装チェッカー</ToolLink> が実装スロットと管理者スロットを表示し、<ToolLink id="timelock-transaction-builder" locale="ja">タイムロックトランザクションビルダー</ToolLink> はタイムロックを経由する管理者呼び出しの準備に役立ちます。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "スマートコントラクトの所有者はどうやって調べられますか?",
      answer:
        "owner() 関数を呼び出すか、このツールのコントラクトアドレスモードを使ってください。このモードはバイトコード内の owner()、pendingOwner()、defaultAdmin() を検出し、指定した RPC URL 経由で呼び出してアドレスを表示します。プロキシの場合は先に実装までたどります。",
    },
    {
      question: "DEFAULT_ADMIN_ROLE とは何ですか?",
      answer:
        "OpenZeppelin AccessControl で ID が 0x00 のロールです。自分自身を含むすべてのロールのデフォルト管理者なので、その保有者は、ほかの管理者が設定されていないすべてのロールを付与・取り消しできます。",
    },
    {
      question: "デプロイ済みコントラクトを解析するのに ABI は必要ですか?",
      answer:
        "いいえ。アドレスモードはデプロイ済みのバイトコードから既知のアクセス制御関数のセレクターを探し、オンチェーンの状態を読み取ります。それ以外の名前の関数は見つからないため、直接 ABI モードで検証済みの ABI を貼り付けると、より完全な一覧が得られます。",
    },
    {
      question: "コントラクトにないロールが表示されるのはなぜですか?",
      answer:
        "ABI モードでは、ロールは関数名から推定されます。mint を含む関数は、ロールを持たない Ownable コントラクトであっても MINTER_ROLE の下にグループ化されます。ロール名は特権関数のグループとして扱い、実際のチェックはソースで確認してください。",
    },
    {
      question: "ビジュアライザーはデータをどこかに送信しますか?",
      answer:
        "直接 ABI モードはブラウザ内だけで動作します。コントラクトアドレスモードは、ブラウザからフォームの RPC URL（デフォルトでは公開の Ethereum メインネットのエンドポイント）へ読み取り専用の JSON-RPC リクエストを送信します。",
    },
  ],
};
