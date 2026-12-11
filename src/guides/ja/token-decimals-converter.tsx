import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "トークン小数点変換: 人間が読める金額と Raw 単位の相互変換",
  features: [
    "人間が読める形式のトークン量を Raw の整数単位に変換",
    "Raw 単位を人間が読める金額に戻す変換",
    "0 から 77 までの任意の decimals 値",
    "viem の parseUnits と formatUnits による、浮動小数点を使わない正確な bigint 変換",
    "無効な入力や、トークンの decimals より多い小数桁にはわかりやすいエラーを表示",
    "両方の結果にコピーボタン",
  ],
  body: (
    <>
      <Section title="トークン量を Raw 単位に変換し、また元に戻す">
        <P>
          <strong>小数桁数</strong> をトークンの <C>decimals()</C>{" "}
          の値 (デフォルトは 18) に設定し、2 つの方向のどちらかを使います。
        </P>
        <List ordered>
          <Item>
            <strong>人間が読める形式 → 生の値</strong>: <strong>金額（人間が読める形式）</strong>{" "}
            に金額を入力して <strong>生の値に変換</strong> を押します。結果は{" "}
            <strong>生の金額 (Wei 形式)</strong> に表示されます。
          </Item>
          <Item>
            <strong>生の値 → 人間が読める形式</strong>: <strong>人間が読める形式に変換</strong>{" "}
            を押します。<strong>生の金額 (Wei 形式)</strong> 欄の値を読み取り (この欄には <C>balanceOf</C>{" "}
            の結果などを直接入力したり貼り付けたりもできます)、結果を <strong>人間が読める形式の金額</strong>{" "}
            に書き出します。
          </Item>
        </List>
        <P>
          decimals を変えても結果は自動では更新されないので、もう一度ボタンを押してください。
          <strong>リセット</strong> は金額を空にし、decimals を 18 に戻します。変換には viem の <C>parseUnits</C> と{" "}
          <C>formatUnits</C> を <C>bigint</C>{" "}
          の値に対して使うので、どんなに長い数値でも正確です。無効な入力では、結果の代わりにボタンの下にエラーメッセージが表示されます。ブラウザ内で動作し、ネットワークリクエストは行いません。
        </P>
      </Section>

      <Section title="トークンの decimals とは">
        <P>
          ERC-20 コントラクトは、すべての残高と送金額を符号なし整数で保存します。
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> の任意の <C>decimals()</C>{" "}
          関数は、ウォレットやアプリがその整数を表示するときに小数点をどこに置くかを示します。標準ではこれは任意で、使いやすさのためのものとされています。
          <C>balanceOf</C>、<C>transfer</C>、<C>approve</C> は常に Raw の整数を受け取り、返します。
        </P>
        <Pre label="計算式">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="主なトークンの decimals">
          <P>
            Ethereum メインネットの主なコントラクトの decimals と、それぞれについてツールが出す変換例です。
          </P>
          <Table head={["トークン", "decimals", "人間が読める金額", "Raw 金額"]} rows={tokenRows} />
          <P>
            逆方向では、decimals 6 の Raw <C>1234567</C> は <C>1.234567</C>、decimals 18 の Raw <C>1</C> は{" "}
            <C>0.000000000000000001</C>{" "}
            です。他のチェーンにブリッジされたり再デプロイされたりしたトークンは、元のトークンと decimals
            が異なることがあるので、実際に扱うコントラクトから <C>decimals()</C> を読み取ってください。
          </P>
        </SubSection>
      </Section>

      <Section title="エッジケースの扱い">
        <List>
          <Item>
            <strong>受け付けるのは負でない普通の 10 進数だけ。</strong> 数字と、最大 1 つのドットを使ってください。
            <C>1.</C> や <C>.5</C> のような省略形も使えます。<C>1,5</C>、<C>1e3</C>、<C>1.2.3</C>、<C>-0.5</C>{" "}
            のようなそれ以外の入力では、<C>数字と小数点 1 つまでを使った 0 以上の 10 進数を入力してください (例: 1.5)。</C>{" "}
            というエラーが表示され、結果は空のままです。Raw 欄は数字しか受け付けないので、そこに <C>1.5</C>、<C>-1</C>、
            <C>0x10</C> を入力すると <C>生の金額は数字のみの 0 以上の整数で入力してください。</C> と表示されます。
          </Item>
          <Item>
            <strong>余分な小数桁はエラーになり、黙って切り捨てられることはない。</strong> decimals 6 で{" "}
            <C>1.2345678</C> を入力すると、結果の代わりに{" "}
            <C>小数点以下の桁数が多すぎます。このトークンの decimals は 6 です。余分な桁を削除してください。このコンバーターは丸めを行いません。</C>{" "}
            と表示されます。decimals 0 での <C>1.9</C> も同様です。viem の <C>parseUnits</C>{" "}
            なら同じ入力を <C>1234568</C>{" "}
            に丸めますが、このコンバーターでは桁を自分で決める必要があります。末尾のゼロは数えないので、decimals 6 の{" "}
            <C>1.50000000</C> は <C>1500000</C> です。
          </Item>
          <Item>
            <strong>ゼロは取り除かれる。</strong>{" "}
            人間が読める形式に変換すると、小数部の末尾のゼロと Raw 値の先頭のゼロは削除されます。decimals 6 の Raw{" "}
            <C>1000000</C> は <C>1</C>、decimals 2 の Raw <C>000123</C> は <C>1.23</C> です。
          </Item>
          <Item>
            <strong>decimals は 0 から 77 までの整数。</strong> <C>6.5</C>{" "}
            のような小数を含め、それ以外の値では <C>無効な小数桁数 (0-77)</C> と表示されます。77 という上限は{" "}
            <C>uint256</C> から来ています。その最大値 2^256 - 1 は 78 桁 (約 1.16 × 10^77) なので、decimals が 77
            のトークンが保持できるのは最大でも約 1.16 トークンです。
          </Item>
        </List>
      </Section>

      <Section title="decimals に関するよくある間違い">
        <List>
          <Item>
            <strong>18 だと決めつける。</strong> USDC の送金に <C>parseEther(&quot;100&quot;)</C>{" "}
            を渡すと、100 × 10^12 USDC を要求することになります。必ずそのトークン自身の decimals を使ってください。
          </Item>
          <Item>
            <strong>異なるトークンの Raw 量を比較する。</strong> Raw の <C>1000000</C> は 1 USDC ですが、WETH
            ではわずか 0.000000000001 です。比較や割り算をする前に、両方を人間が読める単位にそろえるか、同じ decimals
            にスケールしてください。
          </Item>
          <Item>
            <strong>浮動小数点。</strong> JavaScript の <C>number</C> で <C>amount * 10 ** decimals</C>{" "}
            を計算すると、decimals が 18 のトークンでは精度が失われます。このツールや viem と同じように、金額は文字列と{" "}
            <C>bigint</C> で扱ってください。
          </Item>
          <Item>
            <strong>Solidity で早すぎる割り算。</strong>{" "}
            整数の割り算は切り捨てられるので、decimals の異なる単位間で金額をスケールするときは、割る前に掛けてください。
          </Item>
        </List>
      </Section>

      <Section title="コードで変換する">
        <P>
          <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext> では、コントラクトから decimals
          を読み取り、<C>parseUnits</C> と <C>formatUnits</C> に渡します。
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>Solidity では、トークンの decimals を使って、先に掛け算をしてスケールします。</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            ETH そのものを wei や gwei と並べて扱うには{" "}
            <ToolLink id="eth-unit-converter" locale="ja">Ether 単位変換</ToolLink> を使います。
          </Item>
          <Item>
            <C>transfer(address,uint256)</C> などの calldata に Raw 量を入れるには{" "}
            <ToolLink id="abi-encoder" locale="ja">ABI エンコーダー/デコーダー</ToolLink>{" "}
            を、トランザクションから読み戻すには{" "}
            <ToolLink id="transaction-decoder" locale="ja">トランザクションデコーダー</ToolLink> を使います。
          </Item>
        </List>
        <P>
          その他のツールは <PageLink href="/?category=web3" locale="ja">すべての Web3 開発者ツール</PageLink>{" "}
          を参照してください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ERC-20 トークンの decimals とは何ですか?",
      answer:
        "decimals は、ウォレットに小数点をどこに置くかを伝えます。トークンは金額を整数で保存しており、decimals が 6 なら Raw 値 1000000 は 1 トークンと表示されます。decimals() 関数が影響するのは表示だけで、コントラクトの計算は常に Raw の整数を使います。",
    },
    {
      question: "USDC、WBTC、DAI の decimals はいくつですか?",
      answer:
        "Ethereum メインネットでは、USDC と USDT が 6、WBTC が 8、DAI と WETH が 18 です。他のチェーンのバージョンでは異なることがあるので、使うコントラクトから decimals() を読み取ってください。",
    },
    {
      question: "トークン量を Raw 値に変換するにはどうすればよいですか?",
      answer:
        "金額に 10 のトークンの decimals 乗を掛けます。decimals 6 の 100 USDC は 100000000、decimals 18 の 1.5 DAI は 1500000000000000000 です。上のコンバーターは、浮動小数点の誤差なしにこれを正確に行います。",
    },
    {
      question: "トークンの decimals より多い小数桁を入力するとどうなりますか?",
      answer:
        "このコンバーターは結果の代わりにエラーを表示します。そのため decimals 6 で 1.2345678 を入力すると、1234567 に切り捨てられたり丸められたりせずに拒否されます。viem の parseUnits は同じ入力を黙って 1234568 に丸めるので、変換する前に桁を確認してください。",
    },
  ],
};
