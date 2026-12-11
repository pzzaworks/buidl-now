import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "1 ether"],
  ["0.01", "10000000", "10000000000000000", "少額の送金"],
  ["0.00000002", "20", "20000000000", "20 gwei の gas 価格"],
  ["0.000021", "21000", "21000000000000", "1 gwei での 21,000 gas。通常の送金の手数料"],
  ["0.000000000000000001", "0.000000001", "1", "存在する最小の量"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "ETH 単位変換：Wei、Gwei、Ether",
  features: [
    "入力と同時に wei、gwei、ETH を双方向に変換",
    "bigint の値による正確な整数演算で、浮動小数点の丸めなし",
    "厳密な入力チェック：無効な値や 1 wei より小さい端数はエラーを表示",
    "上限なし。uint256 の最大値やそれ以上にも対応",
    "各フィールドのコピーボタンとリセットボタン",
  ],
  body: (
    <>
      <Section title="wei、gwei、ETH を変換する">
        <P>
          コンバーターには <strong>Wei</strong>、<strong>Gwei (Shannon)</strong>、<strong>ETH (Ether)</strong>{" "}
          の 3 つのフィールドがあります。どれかに金額を入力すると、キーを押すたびに残りの 2 つが更新されます。変換ボタンはありません。各フィールドにはコピーボタンがあり、<strong>リセット</strong>を押すと 3 つとも <C>0</C>{" "}
          に戻ります。フィールドを空にしても同じです。
        </P>
        <P>
          計算には、viem の <C>parseUnits</C> を小数点以下 18 桁と 9 桁で使うもの（<C>parseEther</C> と <C>parseGwei</C>{" "}
          が行う処理）と、<C>formatEther</C> と <C>formatGwei</C> を使っています。これらは wei の <C>bigint</C>{" "}
          整数を扱います。入力は先にチェックされるので、viem が丸める必要はありません。結果はどんな大きさでも正確で、浮動小数点の誤差が入り込むことはありません。すべての処理はネットワークリクエストなしでブラウザ内で行われます。
        </P>
      </Section>

      <Section title="Ethereum の単位">
        <P>
          wei は ether の最小単位で、プロトコルが知っている唯一の単位です。残高、送金額、手数料はすべて wei の整数として保存されます。gwei と ether は表示用の単位で、
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          で 10 のべき乗として定義されています：
        </P>
        <Table
          head={["単位", "wei 換算", "ETH 換算", "主な用途"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "トランザクション、コントラクト、RPC レスポンスの生の値"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "gas 価格と手数料"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "人に見せる残高や金額"],
          ]}
        />
        <P>
          szabo（10^12 wei）や finney（10^15 wei）といった古い名前もありますが、現在はほとんど使われておらず、このツールでは上の 3 つの単位だけを扱います。
        </P>
        <SubSection title="よく使う換算">
          <P>どれか 1 つの列の値を入力すると、ツールが残りの 2 つを埋めます：</P>
          <Table head={["ETH", "Gwei", "Wei", "内容"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="フィールドに入力できる値">
        <List>
          <Item>
            <strong>普通の 0 以上の 10 進数。</strong>ETH と Gwei のフィールドは数字と最大 1 つの小数点を受け付け、入力途中の <C>1.</C> や <C>.5</C>{" "}
            のような値も受け付けます。1 wei より小さいものは存在しないので、Wei のフィールドは数字だけを受け付けます。
          </Item>
          <Item>
            <strong>無効な入力はエラーになります。</strong>指数表記（<C>1e18</C>）、桁区切りや小数点としてのカンマ（<C>1,5</C>）、マイナス記号（<C>-0.5</C>）、先頭のスペースを入力すると、テキストはフィールドに残ったまま無効としてマークされ、その下に{" "}
            <C>数字と小数点 1 つまでを使った 0 以上の 10 進数を入力してください。</C>{" "}
            と表示されます。値が再び有効になるまで、残りの 2 つのフィールドは空になります。Wei のフィールドでは、小数点、符号、<C>0x</C>{" "}
            の hex を入力すると <C>Wei は数字のみの 0 以上の整数で入力してください。</C>{" "}
            と表示されます。RPC レスポンスの hex 値を変換するには、まず<ToolLink id="number-base" locale="ja">基数変換</ToolLink>で 10 進数にしてください。
          </Item>
          <Item>
            <strong>小数点以下の桁数が多すぎるとエラーになり、丸められません。</strong>ETH は小数点以下 18 桁、gwei は 9 桁までで、1 wei より小さいものは存在しません。<C>0.0000000000000000015</C>{" "}
            ETH（19 桁）と入力すると、ツールは結果の代わりに{" "}
            <C>小数点以下の桁数が多すぎます。ETH は最大 18 桁です。それより小さい量は wei で表せません。</C>{" "}
            と表示します。<C>0.0000000005</C>{" "}
            gwei の場合も、Gwei について最大 9 桁とする同じメッセージが表示されます。viem の <C>parseEther</C> と <C>parseGwei</C>{" "}
            なら、これらを黙って 2 wei と 1 wei に丸めてしまいます。末尾のゼロは数えないので、<C>1.0000000000</C> gwei は{" "}
            <C>1000000000</C> wei です。
          </Item>
          <Item>
            <strong>上限はありません。</strong>最大の <C>uint256</C> である 2^256 - 1 wei も、1 桁も失わずに{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH
            に変換されます。
          </Item>
        </List>
      </Section>

      <Section title="wei の計算に浮動小数点ではなく整数が必要な理由">
        <P>
          JavaScript の <C>number</C> は 64 ビットの浮動小数点数です。整数を正確に保持できるのは 2^53 - 1（<C>9007199254740991</C>）までで、これは wei に換算すると約 0.009 ETH です。それを超えると桁が失われます。たとえば{" "}
          <C>Number(&quot;1000000000000000001&quot;)</C> は <C>1000000000000000000</C>{" "}
          になります。10 進数の小数も正確ではないので、先に掛け算をしてから変換すると wei の金額が間違ってしまいます：
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          金額は入力と表示では文字列として、それ以外ではすべて <C>bigint</C>（Solidity では <C>uint256</C>）として扱いましょう。このコンバーターもこの方法を取っているので、出力はそのままトランザクションやテストに貼り付けても安全です。
        </P>
      </Section>

      <Section title="コードで単位を変換する">
        <P>
          <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext>{" "}
          を使うと、ツールと同じ変換ができます：
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity には数値リテラル用の{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            ether 単位のサフィックス
          </Ext>{" "}
          があります：<C>1 ether == 1e18</C>、<C>1 gwei == 1e9</C>、<C>1 wei == 1</C>。サフィックスの <C>finney</C> と <C>szabo</C>{" "}
          は Solidity 0.7.0 で削除されました。Foundry では、<C>cast to-wei 0.01 ether</C> と <C>cast from-wei 21000000000000</C>{" "}
          でコマンドラインから同じ変換ができます。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            ERC-20 トークンには独自の decimals があり、18 でないことも多くあります（USDC は 6）。それには<ToolLink id="token-decimals-converter" locale="ja">トークン小数点変換</ToolLink>を使ってください。
          </Item>
          <Item>
            gwei 単位の gas 価格を ETH と USD の手数料に換算するには{" "}
            <ToolLink id="gas-estimator" locale="ja">ガス価格見積もりツール</ToolLink>を使ってください。
          </Item>
          <Item>
            生のトランザクションから hex の <C>value</C> や <C>gasPrice</C> を読み取るには<ToolLink id="transaction-decoder" locale="ja">トランザクションデコーダー</ToolLink>か<ToolLink id="number-base" locale="ja">基数変換</ToolLink>を使ってください。
          </Item>
        </List>
        <P>
          ほかのツールは<PageLink href="/?category=web3" locale="ja">すべての Web3 開発者ツール</PageLink>をご覧ください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "1 ETH は何 wei ですか?",
      answer:
        "1 ETH は 10^18 wei、つまり 1,000,000,000,000,000,000 wei です。wei は ether の最小単位で、オンチェーンの金額はすべて wei の整数として保存されます。",
    },
    {
      question: "1 ETH は何 gwei ですか?",
      answer:
        "1 ETH は 10^9 gwei、つまり 1,000,000,000 gwei で、1 gwei は 10^9 wei です。gas 価格は通常 gwei 単位で表示されます。",
    },
    {
      question: "単位が許す桁数より多くの小数を入力するとどうなりますか?",
      answer:
        "1 wei より小さいものは存在しないので、コンバーターは丸めずにエラーを表示します。ETH は小数点以下 18 桁まで、gwei は 9 桁までなので、0.0000000000000000015 ETH や 0.0000000005 gwei は拒否されます。viem の parseEther と parseGwei なら、これらを 2 wei と 1 wei に丸めます。",
    },
    {
      question: "このコンバーターは ERC-20 トークンにも使えますか?",
      answer:
        "DAI や WETH のように decimals が 18 のトークンにだけ使えます。USDC（decimals 6）や WBTC（decimals 8）のようなトークンには、トークン小数点変換のように decimals を設定できるコンバーターが必要です。",
    },
  ],
};
