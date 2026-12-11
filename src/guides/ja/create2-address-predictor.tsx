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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 バイトのゼロ)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 バイトのゼロ)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "CREATE2 アドレス計算ツール",
  features: [
    "デプロイヤー、salt、init コードから CREATE2 のコントラクトアドレスを計算 (EIP-1014)",
    "init コード、または事前に計算した init コードハッシュに対応",
    "salt は 32 バイトの 16 進数、または 32 バイトにゼロ埋めされる 10 進数",
    "番号付きの計算ステップ: init コードハッシュ、85 バイトのパック済み入力、keccak256、末尾 20 バイト",
    "EIP-55 チェックサム付きの結果",
    "salt 0 から 99,999 までを対象にした Vanity プレフィックス検索",
  ],
  body: (
    <>
      <Section title="CREATE2 アドレスを計算する">
        <P>
          3 つの値を入力して<strong>アドレスを計算</strong>を押します。<strong>デプロイヤー</strong>は <C>CREATE2</C> を実行するコントラクトで、通常はファクトリーです。トランザクションを送信するウォレットではありません。<strong>salt</strong>は 32 バイトの 16 進数 (<C>0x</C> と 64 桁) または 10 進数で、10 進数の場合はツールが左側をゼロで埋めて 32 バイトにします。これは <C>bytes32(uint256(n))</C> と同じです。3 つ目の入力は <strong>init コード</strong> (作成用バイトコード) で、<strong>init コードハッシュを持っています</strong>にチェックを入れた場合はその keccak256 ハッシュになります。
        </P>
        <P>
          結果として、<ToolLink id="address-checksum" locale="ja">EIP-55 アドレスチェックサム</ToolLink>形式の予測アドレスと、すべての中間値の番号付きリストが表示されます。中間値は init コードハッシュ、デプロイヤー、ゼロ埋めした salt、85 バイトのパック済み入力、その keccak256 ハッシュ、末尾 20 バイトです。各ステップは <ToolLink id="keccak-hash" locale="ja">Keccak-256 ハッシュ計算ツール</ToolLink>で手作業で確認できます。計算はネットワーク通信なしでブラウザ内で行われ、ツールが入力を送信したり保存したりすることはありません。
        </P>
      </Section>

      <Section title="CREATE2 アドレスの計算方法">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> はアドレスを次のように定義しています。
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="計算式をバイト単位で見る">
          <Table
            head={["要素", "バイト数", "内容"]}
            rows={[
              [<C key="c">0xff</C>, "1", "固定のプレフィックス"],
              ["address", "20", "デプロイヤー (CREATE2 を実行するコントラクト)"],
              ["salt", "32", "デプロイヤーが選ぶ任意の 32 バイトの値"],
              [<C key="c">keccak256(init_code)</C>, "32", "作成用バイトコードのハッシュ"],
              ["ハッシュ対象の合計", "85", "keccak256 は 32 バイトを返し、アドレスはその末尾 20 バイト"],
            ]}
          />
          <P>
            EIP の例 4 は、デプロイヤー <C>0x00000000000000000000000000000000deadbeef</C>、salt <C>3405691582</C> (10 進数で入力すると <C>0x...cafebabe</C> になる)、init コード <C>0xdeadbeef</C> を使い、ツールが表示するすべてのステップを示しています。
          </P>
          <Pre label="計算ステップ">{`
Init code hash        0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt                  0x00000000000000000000000000000000000000000000000000000000cafebabe
パック済み (85 B)     0xff 00000000000000000000000000000000deadbeef
                         00000000000000000000000000000000000000000000000000000000cafebabe
                         d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256             0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
末尾 20 バイトを取得  0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="init コードと init コードハッシュ">
          <P>
            init コードは作成用バイトコードです。コンストラクターのロジックと、それが返すランタイムコードで構成され、末尾に ABI エンコードされたコンストラクター引数が付加されています。デプロイ後にブロックエクスプローラーで見るランタイムバイトコードではありません。スクリプトやライブラリがすでに <C>keccak256(initCode)</C> を出力している場合は、代わりにそのハッシュを貼り付けてください。結果は同じで、長いバイトコード文字列を貼り付ける手間が省けます。
          </P>
        </SubSection>
        <SubSection title="なぜ 0xff なのか">
          <P>
            CREATE は <C>[sender, nonce]</C> の RLP エンコーディングをハッシュします。EIP-1014 の説明によると、<C>0xff</C> で始まる RLP エンコーディングは何ペタバイトもの長さのデータに限られるため、CREATE2 の入力が CREATE の入力と衝突することはなく、2 つの方式が同じアドレスを生成することはありません。
          </P>
        </SubSection>
      </Section>

      <Section title="計算例: EIP-1014 のテストベクターを確認する">
        <P>
          任意の行をツールに貼り付けて比較してください。これらは EIP の例 0、1、2 で、ツールはまさにこれらのアドレスを返します。
        </P>
        <Table head={["#", "デプロイヤー", "Salt", "Init コード", "アドレス"]} rows={vectorRows} />
        <P>
          どの入力も単独で結果を変えます。行 0 と 1 はデプロイヤーだけが、行 1 と 2 は salt だけが異なります。EIP の例 3 は行 0 のデプロイヤーと salt をそのまま使い、init コードを <C>0xdeadbeef</C> にしたもので、アドレスは <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C> になります。
        </P>
      </Section>

      <Section title="CREATE と CREATE2 の比較">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "アドレスの算出元",
              <>
                <C>keccak256(rlp([sender, nonce]))</C> の末尾 20 バイト
              </>,
              <>
                <C>0xff</C>、デプロイヤー、salt、<C>keccak256(init_code)</C>
              </>,
            ],
            ["デプロイ順序への依存", "あり (nonce を通じて)", "なし"],
            ["デプロイ前に分かるか", "将来の nonce が分かる場合のみ", "はい、入力だけから分かる"],
            ["同じ入力で同じアドレスになるか", "いいえ、nonce は増える一方", "はい (すでにコードが存在する間はデプロイに失敗する)"],
          ]}
        />
        <P>このページが計算するのは CREATE2 アドレスだけです。nonce ベースの CREATE アドレスは計算しません。</P>
      </Section>

      <Section title="間違ったアドレスになるよくあるミス">
        <List>
          <Item>
            <strong>自分のウォレットをデプロイヤーにしている。</strong>ファクトリーがデプロイする場合、ハッシュに入るのはトランザクションに署名したアドレスではなく、ファクトリーのアドレスです。
          </Item>
          <Item>
            <strong>作成用コードではなくランタイムバイトコードを使っている。</strong><C>deployedBytecode</C> やチェーンから読み取ったコードではなく、コンパイラの <C>bytecode</C> 出力を使ってください。
          </Item>
          <Item>
            <strong>コンストラクター引数が抜けている。</strong>引数は init コードの一部なので、<ToolLink id="abi-encoder" locale="ja">コンストラクター引数を ABI エンコード</ToolLink>してバイトコードの末尾に付加してください。引数が違えばアドレスも変わります。
          </Item>
          <Item>
            <strong>salt が 32 バイトではない。</strong><C>0x1234</C> は拒否されます。数値を 10 進数で入力するか、自分で 64 桁の 16 進数にゼロ埋めしてください。<C>0x00...01</C> (左側をゼロ埋め) と <C>0x01...00</C> は別の salt である点に注意してください。
          </Item>
          <Item>
            <strong>アドレスがすべてのチェーンで同じだと思い込んでいる。</strong>同じになるのは、同じファクトリーが同じアドレスに存在し、init コードがバイト単位で同一 (同じコンパイラ設定、同じコンストラクター引数) の場合だけです。
          </Item>
          <Item>
            <strong>独自の VM を持つチェーン。</strong><Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">ZKsync のドキュメント</Ext>によると、ZKsync Era では EraVM 向けにコンパイルされたコントラクトのアドレスは別の計算式で決まります (<C>zksyncCreate2</C> プレフィックスとコンストラクターの入力もハッシュします)。このツールが実装しているのは Ethereum の計算式だけです。
          </Item>
        </List>
        <P>
          init コードが非常に大きいと、そもそもデプロイできないこともあります。<ToolLink id="contract-size-calculator" locale="ja">コントラクトサイズを 24 KB の制限と照らし合わせて確認</ToolLink>できます。
        </P>
      </Section>

      <Section title="決定論的デプロイ用ファクトリー">
        <P>
          デプロイヤーはハッシュの一部なので、多くのチェーンで同じアドレスを得るには、それぞれのチェーンで同じアドレスに同じファクトリーが必要です。よく使われるファクトリーは 2 つあります。
        </P>
        <List>
          <Item>
            <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C> にある <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">deterministic deployment proxy</Ext>。calldata は 32 バイトの salt の後に init コードが続く形です。これは Foundry のデフォルトの <C>create2_deployer</C> で、ブロードキャストする <C>forge script</C> は <C>new Contract{"{salt: ...}"}()</C> をこれ経由で実行し、<C>cast create2</C> も <C>--deployer</C> を指定しない場合にこれを使います。
          </Item>
          <Item>
            <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C> にある <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext> のシングルトンファクトリー。<C>deploy(bytes _initCode, bytes32 _salt)</C> を持ちます。この EIP のステータスは Stagnant です。
          </Item>
        </List>
        <P>
          どちらかに頼る前に、対象のチェーンでそのアドレスにコードが存在することを確認してください。このツールはチェーンを確認せず、何もデプロイしません。
        </P>
      </Section>

      <Section title="salt 検索で Vanity アドレスを見つける">
        <P>
          <strong>バニティモード</strong>に切り替え、デプロイヤー、init コード (またはそのハッシュ)、16 進数のプレフィックスを入力して<strong>バニティ Salt を検索</strong>を押します。ツールはブラウザ内で salt を 0、1、2 と順に 99,999 まで試し、プレフィックスで始まる最初のアドレスで止まります (大文字と小文字は区別しません)。一致した salt が表示されて salt フィールドにコピーされるので、通常モードに戻れば計算の全体を確認できます。deterministic deployment proxy をデプロイヤーにし、init コード <C>0x00</C>、プレフィックス <C>cafe</C> とすると、salt 22486 (<C>0x...57d6</C>) と <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C> が見つかります。
        </P>
        <P>
          16 進数の文字が 1 つ増えるごとに、一致する確率は 16 分の 1 になります。4 文字のプレフィックスには平均 65,536 回、5 文字には 1,048,576 回の試行が必要です。100,000 個の salt では、3 文字のプレフィックスはほぼ確実に、4 文字は約 78% の確率で、5 文字は約 9% の確率で見つかります。一致を調べるのはプレフィックスだけです。より長いパターンやサフィックスには、後述の <C>cast create2</C> のような、マルチスレッドや GPU に対応した専用の salt マイナーを使ってください。
        </P>
      </Section>

      <Section title="コードで計算する">
        <P>Solidity では、ファクトリーが自分のデプロイ先を予測できます (ツールが表示するのと同じコードです)。</P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext> では、<C>bytecode</C> か <C>bytecodeHash</C> のどちらかを渡します。
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          Foundry では、<C>cast compute-address</C> が <C>--salt</C> と、<C>--init-code</C> または <C>--init-code-hash</C> を受け取ります。<C>cast create2</C> は <C>--starts-with</C>、<C>--ends-with</C>、<C>--matching</C> で salt をマイニングします。
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          このような計算ツールをもっと探すなら、<PageLink href="/?category=web3" locale="ja">Web3 開発者向けツールの一覧</PageLink>をご覧ください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CREATE2 のコントラクトアドレスはどう計算しますか?",
      answer:
        "0xff、20 バイトのデプロイヤーアドレス、32 バイトの salt、init コードの keccak256 をつなげたもの (85 バイト) を keccak256 でハッシュし、末尾 20 バイトを取り出します。上の計算ツールは、デプロイヤー、salt、init コード (またはそのハッシュ) からこれを行い、すべての中間値を一覧表示します。",
    },
    {
      question: "CREATE と CREATE2 の違いは何ですか?",
      answer:
        "CREATE は送信者とその nonce からアドレスを導くため、それまでにいくつのコントラクトがデプロイされたかに依存します。CREATE2 はデプロイヤー、salt、init コードハッシュを使うので、アドレスはデプロイ前に分かり、同じ入力を使えば毎回同じになります。",
    },
    {
      question: "コンストラクター引数は CREATE2 アドレスを変えますか?",
      answer:
        "はい。ABI エンコードされたコンストラクター引数は作成用バイトコードの末尾に付加され、その init コード全体がハッシュされます。引数を 1 つ変えると init コードハッシュが変わり、それに伴ってアドレスも変わります。",
    },
    {
      question: "CREATE2 アドレスはすべてのチェーンで同じですか?",
      answer:
        "各チェーンで同じファクトリーが同じアドレスにデプロイされていて、init コードがバイト単位で同一の場合だけです。EraVM コントラクトの ZKsync Era のように独自の VM を持つチェーンでは導出方法が異なるため、アドレスも異なります。",
    },
    {
      question: "CREATE2 の salt とは何で、どのくらいの長さが必要ですか?",
      answer:
        "salt はデプロイヤーが選ぶ 32 バイトの値で、これにより 1 つのファクトリーが同じコードを多くの異なるアドレスに置けます。ちょうど 32 バイトである必要があります。このツールは 10 進数も受け付けて左側をゼロで埋めるので、1 は 0x00...01 になります。",
    },
    {
      question: "CREATE2 で Vanity コントラクトアドレスを作れますか?",
      answer:
        "はい。アドレスが望みのパターンになるまで salt を試せば作れます。ツールの バニティモードは 16 進数のプレフィックスに対して salt 0 から 99,999 までを試し、3 文字なら十分で、4 文字でも多くの場合見つかります。1 文字増えるごとに 16 倍の試行が必要になるので、より長いプレフィックスには専用の salt マイナーが必要です。",
    },
  ],
};
