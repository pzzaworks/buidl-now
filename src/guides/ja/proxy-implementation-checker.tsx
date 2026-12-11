import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["実装", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["管理者", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["ビーコン", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["EIP-1822 ロジック (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "プロキシ実装アドレスチェッカー",
  features: [
    "任意の EVM RPC 経由で EIP-1967 の実装、管理者、ビーコンの各スロットを読み取り",
    "ビーコンプロキシをたどって実装を特定",
    "バイトコードから ERC-1167 ミニマルプロキシを検出",
    "レガシーな EIP-1822 PROXIABLE スロットと implementation() 関数にフォールバック",
    "読み取ったすべてのストレージスロットを生の値とともに表示",
    "Ethereum、Sepolia、OP Mainnet、Base、Arbitrum One、Polygon、BNB Smart Chain の エクスプローラーリンク",
  ],
  body: (
    <>
      <Section title="プロキシの実装を確認する">
        <P>
          プロキシのアドレスを貼り付け、RPC URL はそのままにするか置き換えて、<strong>プロキシを確認</strong>{" "}
          を押します。RPC 欄の初期値は <C>https://eth.llamarpc.com</C>{" "}
          で、キー不要の公開 Ethereum メインネットエンドポイントです。他の EVM チェーンでは、そのチェーンの RPC URL
          を貼り付けてください。読み取りはブラウザからその URL に直接送られるので、確認するアドレスは RPC プロバイダーに知られます。
        </P>
        <P>結果には次の内容が表示されます。</P>
        <List>
          <Item>ツールが検出したプロキシタイプと、RPC が報告したチェーン ID</Item>
          <Item>実装アドレスと、スロットが設定されている場合は管理者とビーコン</Item>
          <Item>読み取ったすべてのストレージスロットと、その生の 32 バイト値</Item>
          <Item>
            チェーン ID から選ばれる Ethereum、Sepolia、OP Mainnet、Base、Arbitrum One、Polygon、BNB Smart Chain の
            エクスプローラーリンク (その他のチェーンにはリンクなし)
          </Item>
          <Item>このプロキシの実装スロットを読み取る viem のスニペット</Item>
        </List>
        <P>
          <ToolLink id="contract-storage-slot" locale="ja">コントラクトストレージスロット計算</ToolLink>{" "}
          などのその他のコントラクト用ツールは、<PageLink href="/?category=web3" locale="ja">Web3 ツール</PageLink>{" "}
          カテゴリを参照してください。
        </P>
      </Section>

      <Section title="EIP-1967 のストレージスロット">
        <P>
          プロキシは自身の状態を保持し、すべての呼び出しを <C>delegatecall</C>{" "}
          で実装コントラクトに転送します。実装アドレスはプロキシ自身のストレージの、実装側の変数が決して使わないスロットに置く必要があります。
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext>{" "}
          はそれらのスロットを固定しているので、どのツールでも見つけられます。
        </P>
        <Table
          caption="EIP-1967 と EIP-1822 のプロキシストレージスロット"
          head={["スロット", "導出方法", "値"]}
          rows={slotRows}
        />
        <P>
          <C>- 1</C> があるのは、ハッシュに既知の原像がないようにするためです。単純な{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C> は <C>...bbc</C> ではなく{" "}
          <C>...bbd</C>{" "}
          で終わる値になりますが、これだと理論上は細工したマッピングキーがそのスロットに当たる可能性があります。各スロットには 32
          バイトに左詰めでパディングされたアドレスが入っているので、アドレスは最後の 20
          バイトです。ビーコンスロットは、実装スロットが空の場合にのみ使われることを想定しています。
        </P>
        <P>
          EIP-1967 は変更を記録するイベントも定義しています。<C>Upgraded(address indexed
          implementation)</C>、<C>BeaconUpgraded(address indexed beacon)</C>、
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>{" "}
          です。このチェッカーが読み取るのは現在の状態だけです。アップグレードの履歴が必要なら、プロキシの <C>Upgraded</C>{" "}
          ログ (topic <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>) を{" "}
          <C>eth_getLogs</C> やブロックエクスプローラーで検索してください。
        </P>
      </Section>

      <Section title="プロキシのパターンとそれぞれの検出方法">
        <P>チェッカーは次の手順を順に実行し、最初に一致したところで止まります。</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>: コードがなければ、そのアドレスはこのチェーン上のコントラクトではありません。コードが ERC-1167
            ミニマルプロキシそのものであれば、バイトコードから実装を返します。
          </Item>
          <Item>EIP-1967 の実装スロットと管理者スロット。</Item>
          <Item>
            EIP-1967 のビーコンスロット。続いてビーコンの <C>implementation()</C> を呼び出します。
          </Item>
          <Item>EIP-1822 の <C>PROXIABLE</C> スロット。</Item>
          <Item>
            この関数を公開しているカスタムプロキシ向けに、コントラクト自体の <C>implementation()</C>{" "}
            を呼び出します。
          </Item>
        </List>
        <P>どの手順でもアドレスが見つからなければ、ツールはそのコントラクトはプロキシではないようだと表示します。</P>
        <SubSection title="トランスペアレントプロキシ">
          <P>
            OpenZeppelin の <C>TransparentUpgradeableProxy</C> は、実装を EIP-1967
            のスロットに、管理者を管理者スロットに保存します。アップグレードできるのは管理者だけで、管理者からの呼び出しは実装に転送されません。OpenZeppelin
            Contracts 5.x では、プロキシが自身の <C>ProxyAdmin</C>{" "}
            コントラクトをデプロイするので、管理者スロットにはそのコントラクトが入り、その <C>owner()</C>{" "}
            がアップグレードできる人になります。
          </P>
        </SubSection>
        <SubSection title="UUPS (ERC-1967 スロット、ERC-1822 レガシースロット)">
          <P>
            UUPS プロキシでは、アップグレード関数はプロキシではなく実装側にあります。OpenZeppelin の{" "}
            <C>UUPSUpgradeable</C> はアドレスを EIP-1967 の実装スロットに保存し、ERC-1822 の{" "}
            <C>proxiableUUID()</C>{" "}
            はアップグレード時の互換性チェックにだけ使うので、ツールは手順 2 でこれを見つけます。元の{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext>{" "}
            ドラフト (ステータス: Stagnant) に基づいて作られた古いプロキシは、アドレスを{" "}
            <C>keccak256(&quot;PROXIABLE&quot;)</C> に保存しており、手順 4 でこれを読み取ります。
          </P>
          <P>
            EIP-1967 プロキシについては、ツールは管理者スロットからヒントを加えます。設定されていれば通常はトランスペアレントプロキシ、空なら
            UUPS
            によく見られる状態です。これはヒューリスティックであって証明ではありません。アップグレードがどう認可されるかは、実装のコードを読んで確認してください。
          </P>
        </SubSection>
        <SubSection title="ビーコンプロキシ">
          <P>
            <C>BeaconProxy</C>{" "}
            はビーコンコントラクトのアドレスを保存し、呼び出しのたびにそのビーコンに実装を問い合わせます。ビーコンを 1
            回アップグレードすると、それを指すすべてのプロキシが切り替わります。ツールはビーコンのアドレスと、その{" "}
            <C>implementation()</C> 関数が返す実装を表示します。
          </P>
        </SubSection>
        <SubSection title="ミニマルプロキシ (ERC-1167 クローン): アップグレード不可、実装はバイトコード内">
          <P>
            <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext>{" "}
            のクローンは、実装アドレスが書き込まれた 45 バイトのコードです。
          </P>
          <Pre label="ERC-1167 のランタイムコード">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            中央の 20 バイト (標準では <C>bebebebe...</C>)
            が実装です。これは誰にも変更できないので、クローンはアップグレード不可であり、ツールはクローンについてストレージを読み取りません。認識されるのはこの
            45 バイトの形式そのものだけで、ERC-1167 に記載されている、より短いバニティアドレス版は他のチェックに回されます。
          </P>
        </SubSection>
        <SubSection title="チェッカーが検出しないもの">
          <List>
            <Item>関数ごとに別の facet へ振り分ける Diamond (EIP-2535)。</Item>
            <Item>
              シングルトンのアドレスをストレージスロット 0 に保持する Safe のプロキシ。<C>cast storage $PROXY 0</C>{" "}
              で自分で読み取ってください。
            </Item>
            <Item>EIP-1967 以前の、独自のスロットを使う古い OpenZeppelin プロキシ。</Item>
            <Item>アップグレードの履歴と、実装のソースコードの検証。</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="スロットを自分で読み取る">
        <P>
          どのノードも、プロキシのアドレス、スロット、ブロックタグを指定した <C>eth_getStorageAt</C>{" "}
          に応答します。まず <C>PROXY</C> にプロキシのアドレスを設定してください。
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          応答は 32 バイトのワードです。結果が{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> なら、実装は{" "}
          <C>0x1234567890AbcdEF1234567890aBcdef12345678</C> です。12
          バイトのゼロを取り除き、残りにチェックサムを適用します。すべてゼロのワードは、スロットが空であることを意味します。viem では次のようになります。
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext>{" "}
          にはショートカットがあります。<C>cast implementation</C> は EIP-1967 の実装スロットを読み取り (<C>--beacon</C>{" "}
          を付けると代わりにビーコンスロットを読み取ります)、<C>cast admin</C> は管理者スロットを、<C>cast storage</C>{" "}
          は任意のスロットを読み取ります。
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            OpenZeppelin Upgrades プラグイン
          </Ext>{" "}
          を入れた Hardhat プロジェクトでは、<C>upgrades.erc1967.getImplementationAddress(proxy)</C>、
          <C>getAdminAddress</C>、<C>getBeaconAddress</C> が同じことを行い、
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> がビーコンをたどります。
        </P>
      </Section>

      <Section title="なぜ重要か: アップグレードのリスク">
        <P>
          アップグレードを管理する者は、トークンを動かすロジックも含め、そのアドレスの裏にあるコードを置き換えられます。プロキシと連携したり
          approve したりする前に、それが誰なのかを確認してください。
        </P>
        <List>
          <Item>
            <strong>トランスペアレント</strong>: 管理者スロット。それが <C>ProxyAdmin</C>{" "}
            コントラクトなら、その <C>owner()</C> をたどります。
          </Item>
          <Item>
            <strong>UUPS</strong>: 実装のアップグレード関数にあるチェック。多くは <C>owner()</C>{" "}
            かロールです。ロールや owner 関数から
            <ToolLink id="access-control-visualizer" locale="ja">誰がアップグレードできるかを確認</ToolLink>
            できます。
          </Item>
          <Item>
            <strong>ビーコン</strong>: ビーコンを変更できる者。通常はビーコンの <C>owner()</C> です。
          </Item>
        </List>
        <P>
          次に、そのアドレスが何なのかを調べます。外部所有アカウント (コードなし) なら、1
          つの鍵でいつでもアップグレードできます。マルチシグなら複数の署名者が必要で、タイムロックなら変更が反映される前に遅延が入るので、ユーザーは対応する時間を得られます。自分がアップグレードする側なら、
          <ToolLink id="timelock-transaction-builder" locale="ja">タイムロック付きのアップグレードを作成</ToolLink>
          したり、<ToolLink id="safe-batch-builder" locale="ja">Safe バッチトランザクションビルダー</ToolLink>{" "}
          でマルチシグ用に呼び出しをバッチにまとめたりできます。
        </P>
        <P>
          プロキシを新しいコードに向ける前に、
          <ToolLink id="delegatecall-analyzer" locale="ja">アップグレード前にストレージレイアウトを確認</ToolLink>
          してください。新しい実装は、既存の変数を同じスロットに保たなければなりません。アップグレード後は、このチェッカーで実装をもう一度読み取り、新旧のアドレス間で
          <ToolLink id="bytecode-differ" locale="ja">実装のバイトコードを比較</ToolLink>してください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "プロキシコントラクトの実装アドレスはどうやって調べますか?",
      answer:
        "eth_getStorageAt で EIP-1967 の実装スロット 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc を読み取り、最後の 20 バイトを取り出します。上のチェッカーはこれを行うほか、ビーコンプロキシ、ERC-1167 クローン、レガシーな EIP-1822 スロット、implementation() 関数を持つコントラクトにも対応しています。",
    },
    {
      question: "EIP-1967 の実装スロットとは何ですか?",
      answer:
        "ストレージスロット bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1) のことで、値は 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc です。標準的なプロキシは、ロジックコントラクトのアドレスを 32 バイトに左詰めでパディングしてここに保存します。",
    },
    {
      question: "トランスペアレント、UUPS、ビーコンの各プロキシの違いは何ですか?",
      answer:
        "トランスペアレントプロキシはアップグレード関数をプロキシ自体に持ち、管理者だけが呼び出せます。UUPS プロキシはアップグレード関数を実装側に置きます。ビーコンプロキシは別のビーコンコントラクトに実装を問い合わせるので、ビーコンを 1 回アップグレードすれば多数のプロキシが一度に切り替わります。",
    },
    {
      question: "プロキシを誰がアップグレードできるかはどうやって調べますか?",
      answer:
        "トランスペアレントプロキシなら管理者スロットを読み取り、ProxyAdmin コントラクトが入っていればその owner() を確認します。UUPS なら、実装のアップグレード関数のアクセス制御 (多くは owner() かロール) を確認します。ビーコンプロキシなら、ビーコンの所有者を確認します。そのうえで、そのアドレスが単一の鍵か、マルチシグか、タイムロックかを調べてください。",
    },
    {
      question: "チェッカーがコントラクトをプロキシではないと表示するのはなぜですか?",
      answer:
        "どのチェックでもアドレスが見つからなかったからです。EIP-1967 の実装スロットとビーコンスロット、EIP-1822 のスロットが空で、コードは ERC-1167 クローンではなく、コントラクトに implementation() 関数もありません。通常のコントラクトか、Diamond、Safe のプロキシ、古いカスタムプロキシなど、ツールが読み取らないパターンである可能性があります。RPC URL がコントラクトのあるチェーンのものかどうかも確認してください。",
    },
    {
      question: "Ethereum 以外のチェーンでも使えますか?",
      answer:
        "はい、任意の EVM チェーンで使えます。デフォルトの Ethereum メインネットの RPC URL を、そのチェーンの RPC URL に置き換えてください。スロットはどこでも同じです。エクスプローラーリンクは Ethereum、Sepolia、OP Mainnet、Base、Arbitrum One、Polygon、BNB Smart Chain で表示され、その他のチェーンではリンクなしでアドレスが表示されます。",
    },
  ],
};
