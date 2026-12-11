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

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Solidity ストレージスロット計算ツール",
  features: [
    "マッピングの値のストレージスロット: keccak256(h(k) . p)",
    "マッピングのキー: address、uintN、intN、bytes1 から bytes32、bool、string、bytes",
    "任意の数のキーを持つネストしたマッピングに対応し、各キーの後のスロットを表示",
    "動的配列の要素に対応し、32 バイト以下の要素はパッキングを考慮",
    "複数スロットにまたがる配列要素 (64 または 96 バイト)",
    "ベーススロットは 10 進数、または前の計算結果の 0x 値で指定",
  ],
  body: (
    <>
      <Section title="マッピングのストレージスロットを計算する">
        <P>
          <strong>マッピング</strong> モードでは、マッピング自体のスロット番号を入力し、キーの型を選んでキーを入力してから{" "}
          <strong>計算</strong> を押します。結果は値が格納されている 32 バイトのスロットです。ネストしたマッピングの場合は、追加の階層ごとに{" "}
          <strong>ネストしたキーを追加</strong> を 1 回押します。ツールは各キーの後のスロットを表示し、最後に最終的なスロットを表示します。
          <strong>動的配列</strong> モードでは、配列のスロット、要素のインデックス、要素のバイトサイズを入力すると、要素のスロットとそのスロット内でのバイトオフセットが得られます。
        </P>
        <P>
          計算はネットワーク通信なしでブラウザー内で行われ、ツールは入力を送信も保存もしません。チェーンを読み取ることもありません: スロットの値を確認するには、後述のように{" "}
          <C>eth_getStorageAt</C> を使ってください。
        </P>
      </Section>

      <Section title="Solidity のストレージレイアウト">
        <P>
          コントラクトのストレージは、32 バイトのスロット番号から 32 バイトのワードへのマップです。状態変数は宣言順に、0 から始まるスロットを割り当てられます (継承元のコントラクトが先)。{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity のストレージレイアウトに関するドキュメント
          </Ext>
          のルールは次のとおりです:
        </P>
        <List>
          <Item>スロット内の最初の項目は下位側 (右端) に揃えて格納されます。</Item>
          <Item>値型は必要なバイト数だけを使用します。</Item>
          <Item>値がスロットの残りに収まらない場合は、次のスロットに移ります。</Item>
          <Item>構造体と配列のデータは常に新しいスロットから始まり、その次の項目も新しいスロットから始まります。</Item>
          <Item>
            マッピングと動的配列はその位置でスロットを 1 つ使いますが、中身はそこから計算されたハッシュのスロットに格納されます。
          </Item>
        </List>
        <SubSection title="変数のベーススロットを調べる">
          <P>
            できるだけ手で数えないでください。Foundry では{" "}
            <C>forge inspect MyContract storageLayout</C>{" "}
            で、すべての変数をスロット、バイトオフセット、型とともに出力できます。solc では、standard JSON の{" "}
            <C>outputSelection</C> で <C>storageLayout</C>{" "}
            を指定します。どちらも同じコンパイラー出力を読み取り、継承された変数もカバーします。
          </P>
        </SubSection>
        <SubSection title="小さな値のパッキング">
          <P>
            WETH9 は <C>string name</C>、<C>string symbol</C>、<C>uint8 decimals</C> を宣言し、続いて{" "}
            <C>mapping balanceOf</C> と <C>mapping allowance</C> を宣言しています。各文字列はスロットを丸ごと 1 つ使うので、
            <C>decimals</C> はスロット 2 に単独で置かれ (ワードは <C>0x12</C>、つまり 18 で終わります)、{" "}
            <C>balanceOf</C> はスロット 3 になります。隣り合って宣言された 2 つの <C>uint128</C>{" "}
            変数は 1 つのスロットを共有し、最初の変数が下位 16 バイトに入ります。
          </P>
        </SubSection>
      </Section>

      <Section title="マッピングのスロットの式">
        <P>
          スロット <C>p</C> にあるマッピングについて、ドキュメントではキー <C>k</C> の値の位置を次のように示しています:
        </P>
        <Pre label="Solidity ドキュメント">{`keccak256(h(k) . p)`}</Pre>
        <P>
          ここで <C>.</C> は連結を表し、<C>p</C> は 32 バイトで表記されます。値型の場合、{" "}
          <C>h</C> はキーをメモリーに格納されるときと同じ方法で 32 バイトにパディングします: アドレスと符号なし整数は左側をゼロで埋め、負の整数は符号拡張し、{" "}
          <C>bytesN</C> は右側を埋め、<C>bool</C> は 0 または 1 になります。Solidity では{" "}
          <C>keccak256(abi.encode(key, slot))</C> です。値型のキーに <C>abi.encodePacked</C>{" "}
          を使ってはいけません: パディングしないため、異なるバイト列をハッシュしてしまいます。
        </P>
        <SubSection title="address と uint のキー">
          <P>
            スロット 0 の <C>mapping(address =&gt; uint256) balances</C> とキー{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> の場合、スロットは{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C> です。同じキーは WETH9 の{" "}
            <C>balanceOf</C> (スロット 3) では{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>{" "}
            にあります。<C>uint</C> のキーは 10 進数でも 16 進数でも入力でき、<C>0x01</C> と <C>1</C>{" "}
            は同じスロットになります。
          </P>
        </SubSection>
        <SubSection title="string と bytes のキー (パディングなし)">
          <P>
            <C>string</C> と <C>bytes</C> のキーでは、<C>h(k)</C>{" "}
            はパディングも長さもない生のデータなので、ハッシュの入力はキーのバイト列の後に 32 バイトのスロットが続いたものになります。スロット 1 の{" "}
            <C>mapping(string =&gt; uint256)</C> では、キー <C>alice</C> は{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>{" "}
            にあります。キーの型に <C>string</C> を選んでテキストをそのまま入力してください。0x の16進データには{" "}
            <C>bytes</C> を選びます。
          </P>
        </SubSection>
      </Section>

      <Section title="ネストしたマッピング">
        <P>
          ネストしたマッピングでは、キーごとに外側から順に式を 1 回ずつ適用します: 最初のキーで求めたスロットが、2 番目のキーの{" "}
          <C>p</C> になります。ドキュメントの例では、スロット 0 に <C>uint x</C>、スロット 1 に{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C> を宣言しており、{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>{" "}
          です。スロットを 1、最初のキーを <C>uint</C> の 4 に設定し、ネストした <C>uint</C>{" "}
          キー 9 を追加すると、ツールは次のように表示します:
        </P>
        <Table
          head={["ステップ", "スロット"]}
          rows={[
            [<>キー 1 の後: <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>キー 2 の後: <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          ツールが返すのは構造体の最初のスロットです。構造体のメンバーはそこからパッキングのルールに従います: <C>a</C> と <C>b</C>{" "}
          は最初のスロットを共有するので、<C>c</C>{" "}
          はその 1 つ後のスロットになります。メンバーのスロットオフセットは自分で加算してください。{" "}
          <C>mapping(address =&gt;
          mapping(address =&gt; uint256)) allowance</C>{" "}
          も、2 つの address キー (先に owner、次に spender) で同じように計算できます。
        </P>
      </Section>

      <Section title="動的配列、bytes、string">
        <P>
          スロット <C>p</C> にある動的配列は、<C>p</C> に長さを格納します。データは{" "}
          <C>keccak256(p)</C>{" "}
          から始まり、静的配列と同じように配置されます: 要素が順に並び、要素が 16 バイト以下ならスロットを共有します。スロット 2 の{" "}
          <C>uint256[]</C> の場合、データは{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C>{" "}
          から始まり、要素 5 は <C>...5ad3</C> (開始位置 + 5) にあります。
        </P>
        <Table
          head={["要素サイズ", "スロットあたり", "例: スロット 2 の配列のインデックス 40"]}
          rows={[
            ["32 バイト (uint256, bytes32)", "1", "開始位置 + 40、オフセット 0"],
            ["20 バイト (address)", "1", "開始位置 + 40、オフセット 0"],
            ["16 バイト (uint128)", "2", "開始位置 + 20、オフセット 0"],
            ["1 バイト (uint8, bool)", "32", "開始位置 + 1、オフセット 8"],
            ["64 バイト (2 スロットの struct)", "2 スロットに 1 要素", "開始位置 + 80、オフセット 0"],
          ]}
        />
        <P>
          オフセットはスロットの右端 (下位側) からのバイト数で数えるので、オフセット 8 の{" "}
          <C>uint8</C>{" "}
          は右から 9 番目のバイトです。ツールで要素サイズを選んでください。構造体の場合は、2 つまたは 3 つのスロットを丸ごと埋める構造体に 64 または 96 を使います。
        </P>
        <P>
          <C>bytes</C> と <C>string</C>{" "}
          の状態変数についてはここで説明しますが、ツールでは計算しません。31 バイトまでは、データは変数自身のスロットに左詰めで置かれ、最下位バイトに{" "}
          <C>length * 2</C> が入ります。WETH9 のスロット 0 には{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>{" "}
          が入っています: テキスト <C>Wrapped Ether</C> と <C>0x1a</C> (13 * 2) です。32 バイト以上では、スロットには{" "}
          <C>length * 2 + 1</C> が入り、データは <C>keccak256(p)</C>{" "}
          から始まるので、最下位ビットで短い場合と長い場合を見分けられます。
        </P>
      </Section>

      <Section title="eth_getStorageAt で値を読み取る">
        <P>
          スロットがわかれば、どのノードでも生の 32 バイトのワードを返してくれます。viem の場合 (ツールが生成するスニペット):
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry ではコマンドラインで同じ手順を実行できます: <C>cast index</C>{" "}
          がマッピングのスロットを計算し、<C>cast storage</C> がそれを読み取ります。テストでは、{" "}
          <C>vm.store(target, slot, value)</C>{" "}
          でスロットに直接書き込めます。たとえばアカウントにトークン残高を持たせる場合などです。{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="ja">vm.store チートコードを生成</ToolLink>{" "}
          することもできます。
        </P>
        <Pre label="シェル (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          ハッシュのステップを手で確認するには、キーのバイト列の後に 32 バイトのスロットを続けたものを{" "}
          <ToolLink id="keccak-hash" locale="ja">Keccak-256 ハッシュ</ToolLink> ツールに入力してください。
        </P>
      </Section>

      <Section title="アップグレード可能なコントラクト: 固定スロットと名前空間付きスロット">
        <P>
          プロキシとその実装は 1 つのストレージ空間を共有するため、プロキシは自身のデータをスロット 0 から遠く離れたハッシュのスロットに保持します。{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext>{" "}
          は実装アドレスを{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>{" "}
          に置きます。これは <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>{" "}
          です。デプロイ済みのプロキシの{" "}
          <ToolLink id="proxy-implementation-checker" locale="ja">EIP-1967 プロキシスロットを読み取る</ToolLink>{" "}
          ことができ、アップグレード前に{" "}
          <ToolLink id="delegatecall-analyzer" locale="ja">ストレージレイアウトの互換性を確認</ToolLink>{" "}
          することもできます。
        </P>
        <P>
          新しいパターンでは、変数のグループ全体をスロット 0 から遠ざけます: ERC-7201 の名前空間付きストレージ (
          <C>cast index-erc7201 &lt;id&gt;</C> でベーススロットを計算できます) や、{" "}
          <C>contract C is A, B layout at 42</C>{" "}
          のように使う Solidity の <C>layout at</C>{" "}
          指定子で、これはコントラクトの状態変数のスロットをずらします。このツールは ERC-7201 のスロットを計算しませんが、ベーススロットがわかれば、ここに 16 進数で入力して、そこからマッピングや配列のスロットを計算できます。その他のツールは{" "}
          <PageLink href="/?category=web3" locale="ja">Web3 開発者ツール</PageLink> をご覧ください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Solidity でマッピングのストレージスロットを計算するにはどうすればよいですか?",
      answer:
        "マッピング自体のスロット p とキー k を用意し、キーを 32 バイトにパディングして (string や bytes のキーを除く)、keccak256(abi.encode(k, p)) でハッシュします。スロット 0 の mapping(address => uint256) とキー 0xd8dA...6045 なら、0xfca351f4...4a33 になります。上の計算ツールは、すべてのキーの型についてこれを行います。",
    },
    {
      question: "ネストしたマッピングはどのように格納されますか?",
      answer:
        "各階層は、1 つ上の階層のスロットに対してマッピングの式を外側のキーから順に適用します: data[a][b] は keccak256(b . keccak256(a . p)) にあります。ツールで階層ごとにネストしたキーを 1 つ追加すると、各キーの後のスロットが表示されます。",
    },
    {
      question: "動的配列の要素はどこに格納されますか?",
      answer:
        "配列のスロット p には長さが入り、要素は keccak256(p) から始まります。uint256[] の要素 i は keccak256(p) + i にあります。小さな要素はスロットを共有するので、32 個の uint8 値が 1 つのスロットに収まります。動的配列モードはスロットとバイトオフセットを返します。",
    },
    {
      question: "状態変数がどのスロットを使っているか調べるにはどうすればよいですか?",
      answer:
        "コンパイラーに尋ねてください: forge inspect MyContract storageLayout、または solc の standard JSON の storageLayout 出力が、すべての変数をスロットとオフセットとともに一覧表示します。単純なコントラクトなら手で数えることもできますが、継承やパッキングがあると間違えやすくなります。",
    },
    {
      question: "eth_getStorageAt でマッピングの値を読み取るにはどうすればよいですか?",
      answer:
        "スロットを計算してから、コントラクトアドレス、スロット、ブロックタグを指定して eth_getStorageAt を呼び出すか、viem の getStorageAt や cast storage を使います。結果は生の 32 バイトのワードなので、パッキングされた値はオフセットとサイズに基づいて切り出す必要があります。",
    },
    {
      question: "計算したストレージスロットが間違っているのはなぜですか?",
      answer:
        "よくある原因は、ベーススロットの誤り (継承やパッキング)、値型のキーに abi.encode ではなく abi.encodePacked を使っていること、キーの型の誤り、プロキシではなくプロキシの実装を読み取っていることです。値が構造体の中にある場合は、構造体メンバーのオフセットを加算したかどうかも確認してください。",
    },
  ],
};
