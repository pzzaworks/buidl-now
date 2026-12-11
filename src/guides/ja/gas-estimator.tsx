import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["ETH 転送 (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["ERC20 転送 (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["DEX スワップ (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["コントラクト操作 (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Ethereum gas 手数料計算ツール",
  features: [
    "gas limit、gas 価格、ETH 価格からトランザクション手数料を gwei、ETH、USD で算出",
    "ETH 転送、ERC-20 転送、DEX スワップ、NFT 転送、コントラクト呼び出しの gas limit プリセット",
    "10、20、50、100 gwei の gas 価格プリセット",
    "任意のカスタム gas limit",
    "bigint による正確な計算で、ごく小さな L2 手数料もゼロと表示されない",
    "入力に合わせて結果を更新",
  ],
  body: (
    <>
      <Section title="トランザクション手数料を見積もる">
        <P>トランザクションの種類を選び、gas 価格と ETH 価格を入力して、結果を読み取ります。</P>
        <List ordered>
          <Item>
            <strong>トランザクションの種類</strong> は一般的な gas limit を設定します。
            <strong>ETH 転送</strong> は 21,000、<strong>ERC20 転送</strong> は 65,000、
            <strong>NFT 転送</strong> は 100,000、<strong>DEX スワップ</strong> は 150,000、
            <strong>コントラクト操作</strong> は 200,000 です。
          </Item>
          <Item>
            <strong>ガス価格 (Gwei)</strong> は gas 1 単位あたりの価格です。その下のボタンで{" "}
            <strong>低</strong> (10)、<strong>中</strong> (20)、<strong>高</strong> (50)、
            <strong>非常に高い</strong> (100) を入力できます。
          </Item>
          <Item>
            <strong>ETH 価格 (USD)</strong> は手数料をドルに換算します。
          </Item>
          <Item>
            <strong>カスタムガスリミット (任意)</strong> は、<C>eth_estimateGas</C> や過去の
            トランザクションなどから実際の値が分かっている場合に、プリセットの limit を置き換えます。
            プレースホルダーには、置き換えるプリセットが <C>デフォルト: 21,000</C> のように表示されます。
          </Item>
        </List>
        <P>
          <strong>ガスリミット</strong>、<strong>合計 Gwei</strong>、<strong>合計 ETH</strong>、
          <strong>合計 USD</strong> は入力に合わせて更新されます。<strong>リセット</strong> を押すと、
          カスタム limit なしで 20 gwei、$2,500 の ETH 転送に戻ります。
        </P>
        <P>
          ツールは何も参照しません。gas 価格と ETH 価格は自分で入力する数値で、初期値の 20 gwei と
          $2,500 は単なるデフォルトであり、現在のネットワークや市場のデータではありません。計算は
          ネットワークリクエストなしでブラウザ内で実行されます。
        </P>
      </Section>

      <Section title="手数料の計算方法">
        <Pre label="計算式">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="計算例">
          <P>次の入力例では、ツールは以下のように表示します。</P>
          <Table
            head={["トランザクションの種類", "Gwei", "ETH 価格", "合計 Gwei", "合計 ETH", "合計 USD"]}
            rows={exampleRows}
          />
          <P>
            20 gwei での通常の ETH 転送は、ETH の価値にかかわらず 420,000 gwei、つまり 0.00042 ETH
            かかります。入力した ETH 価格に依存するのはドルの列だけです。
          </P>
        </SubSection>
      </Section>

      <Section title="EIP-1559 における gas 価格">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext> 以降、トランザクションは
          単一の gas 価格を設定しません。<C>maxFeePerGas</C> と <C>maxPriorityFeePerGas</C> を設定し、
          実際に支払う gas あたりの価格は、ブロックの base fee に priority fee (チップ) を加えたもので、
          <C>maxFeePerGas</C> を超えることはありません。base fee はバーンされ、チップはブロック提案者に
          支払われます。
        </P>
        <P>
          このツールには <strong>ガス価格 (Gwei)</strong> フィールドが 1 つしかありません。
          トランザクションにかかる費用を見積もるには、base fee に支払う予定のチップを加えた値を入力して
          ください。最大でいくらかかるかを見るには、<C>maxFeePerGas</C> を入力してください。
          <Ext href="https://ethereum.org/en/developers/docs/gas/">ethereum.org の gas に関するページ</Ext>{" "}
          で手数料市場がより詳しく説明されています。
        </P>
        <SubSection title="gas limit と gas used の違い">
          <P>
            支払うのはトランザクションが実際に使用した gas で、limit ではありません。使われなかった分は
            請求されません。limit は消費できる量の上限にすぎず、gas が尽きたトランザクションは revert
            しますが、使用した分の gas は支払います。ツールは limit を掛けて計算するため、余裕のある
            カスタム limit を指定すると、見込みの手数料ではなく上限を表示することになります。
          </P>
          <P>
            固定なのは、コードを持たないアドレスへの通常の ETH 転送の 21,000 gas だけです。その他の
            プリセットは大まかな一般値です。実際の ERC-20 転送、スワップ、NFT 転送は、コントラクト、
            ルート、ストレージの状態によって多くも少なくもなります。ゼロだったストレージスロットへの書き込み
            (新しい保有者への初回転送など) は、すでに値を持つスロットの更新よりもコストがかかります。
          </P>
        </SubSection>
      </Section>

      <Section title="精度と制限">
        <List>
          <Item>
            <strong>すべての合計は wei 単位の正確な手数料から算出されます。</strong> ツールは viem の{" "}
            <C>parseGwei</C> と同様に、gas limit と gas 価格を <C>bigint</C> の wei として掛け合わせ、
            表示用に数値を整形するときにだけ丸めます。そのため、ETH と USD の合計は常に同じ金額を表します。
            0.5 gwei の転送は <C>0.0000105</C> ETH と表示され、$2,500 ではそれが $0.02625 となり、
            <C>$0.03</C> と表示されます。
          </Item>
          <Item>
            <strong>合計 ETH は正確です。</strong> wei の桁まですべて表示するので、L2 でよく見られる
            非常に低い gas 価格でも丸めて消えることはありません。0.1 gwei の転送は 2,100 gwei で{" "}
            <C>0.0000021</C> ETH と表示され、0.001 gwei では <C>0.000000021</C> ETH と表示されます。
          </Item>
          <Item>
            <strong>合計 USD はセント単位、1 セント未満は有効数字 3 桁に丸められます。</strong>{" "}
            $2,000 での 0.1 gwei の転送は $0.00 ではなく <C>$0.0042</C> と表示され、$2,500 での
            0.001 gwei の転送は <C>$0.0000525</C> と表示されます。1 セント以上の金額は小数点以下 2 桁に
            四捨五入されます。
          </Item>
          <Item>
            <strong>合計 Gwei は小数をすべて保持します。</strong> 桁区切りはブラウザの数値形式に従います。
            0.123456 gwei × 21,000 は、英語では <C>2,592.576</C> と表示されます。小数点以下 9 桁を超える
            gas 価格は、<C>parseGwei</C> と同様に最も近い wei に丸められます。
          </Item>
          <Item>
            <strong>カスタム gas limit は整数です。</strong> 小数部分は切り捨てられ (
            <C>21000.9</C> は 21,000 として扱われます)、空、ゼロ、負の値の場合はプリセットに戻ります。
          </Item>
          <Item>
            <strong>空の価格はゼロとして扱われます。</strong> gas 価格や ETH 価格を消去すると、エラーでは
            なく合計 0 になります。負の値や不正な形式の価格もゼロとして扱われます。
          </Item>
          <Item>
            <strong>L1 のデータ手数料は含まれません。</strong> Optimism、Arbitrum、Base などのロールアップは、
            L2 の実行 gas に加えて、トランザクションデータを Ethereum に投稿する費用も請求します。ツールが
            計算するのは gas と gas 価格の積だけです。
          </Item>
        </List>
      </Section>

      <Section title="コードで実際の値を取得する">
        <P>
          正確な見積もりには、呼び出しに必要な gas と現在の推奨手数料をノードに問い合わせます。
          <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext> の場合:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          Foundry では、<C>cast gas-price</C> と <C>cast base-fee</C> が現在の価格を読み取り、
          <C>cast estimate</C> が呼び出しで使われる gas を返します。それらの数値をツールに貼り付ければ、
          ETH と USD に換算できます。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            gas 価格や手数料を wei、gwei、ETH の間で変換するには{" "}
            <ToolLink id="eth-unit-converter" locale="ja">Ether 単位変換</ToolLink> を使います。
          </Item>
          <Item>
            署名済みトランザクションの gas limit や手数料のフィールドを読むには{" "}
            <ToolLink id="transaction-decoder" locale="ja">トランザクションデコーダー</ToolLink> を使います。
          </Item>
        </List>
        <P>
          ほかのツールは <PageLink href="/?category=web3" locale="ja">Web3 開発者ツール一覧</PageLink> を
          ご覧ください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum のトランザクション手数料はどう計算されますか?",
      answer:
        "トランザクションが使用する gas に gas あたりの価格を掛けます。20 gwei の場合、21,000 gas の通常の ETH 転送は 420,000 gwei、つまり 0.00042 ETH かかります。EIP-1559 では、gas あたりの価格は base fee と priority fee の合計です。",
    },
    {
      question: "ETH 転送ではどれくらいの gas を使いますか?",
      answer:
        "コードを持たないアドレスへの通常の ETH 転送は、ちょうど 21,000 gas を使います。コントラクトへの転送、ERC-20 転送、スワップはそれより多く使い、その量はコントラクトによって異なります。",
    },
    {
      question: "この gas 見積もりツールはリアルタイムの gas 価格や ETH 価格を使いますか?",
      answer:
        "いいえ。gas 価格と ETH 価格は自分で入力します。デフォルトの 20 gwei と 2,500 USD は初期値にすぎません。ツールはネットワークリクエストを行いません。",
    },
    {
      question: "gas limit の全額を支払うのですか?",
      answer:
        "いいえ。支払うのは実際に使用した gas で、limit の残りは請求されません。gas が尽きたトランザクションは revert しますが、消費した分の gas は支払います。",
    },
  ],
};
