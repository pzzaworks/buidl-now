import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Uniswap V2 のスワップ価格と価格インパクトの計算ツール",
  features: [
    "Uniswap V2 の定数積の式 (x * y = k) でプールのリザーブからスワップの出力を計算",
    "token0 建ての token1 のスポット (中間) 価格",
    "手数料と価格インパクトを別々の値として表示",
    "取引によって生じる価格変動に対する変動損失",
    "0.01%、0.05%、0.3%、1% の手数料ティアに対応し、いずれも V2 の式に適用",
  ],
  body: (
    <>
      <Section title="プールのリザーブからスワップを計算する">
        <P>
          プールの <strong>Token0 のリザーブ</strong> と <strong>Token1 のリザーブ</strong>、売却したい{" "}
          <strong>入力量 (Token0)</strong> を入力し、<strong>プール手数料</strong> (0.01%、0.05%、
          0.3%、1.0% のいずれかで、初期状態では 0.3% が選択されています) を選んで{" "}
          <strong>価格と出力を計算</strong> を押します。ツールは次の値を表示します。
        </P>
        <List>
          <Item>
            <strong>価格 (Token0 あたり Token1)</strong>: 取引前の中間 (スポット) 価格で、
            reserve1 ÷ reserve0 です。
          </Item>
          <Item>
            <strong>出力量 (Token1)</strong>: 手数料を差し引いた後にスワップで得られる量です。
          </Item>
          <Item>
            <strong>手数料 (Token0)</strong>: 入力のうち、プールが流動性提供者のために受け取る分で、
            amountIn × fee です。
          </Item>
          <Item>
            <strong>価格インパクト (%)</strong>: 手数料を除いた約定価格が中間価格をどれだけ下回るかです。
          </Item>
          <Item>
            <strong>変動損失 (%)</strong>: この取引で動いた後の価格にとどまった場合に、流動性提供者が
            被る損失です。
          </Item>
        </List>
        <P>
          スワップは常に token0 から token1 への方向です。逆方向をモデル化するには、2 つのリザーブを
          入れ替えてください。リザーブと量は自分で選んだ単位 (通常はトークン単位) の単なる数値で、
          チェーンからは何も読み取りません。入力を編集しても結果は更新されないので、もう一度ボタンを
          押してください。リザーブや量が空、ゼロ、負の値の場合、結果はメッセージなしで消えます。
          <strong>計算機をリセット</strong> はすべてをクリアします。計算はネットワークリクエストなしで
          ブラウザ内で実行されます。
        </P>
      </Section>

      <Section title="定数積の式">
        <P>
          <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> のプールは、入力から手数料を
          差し引いた後、スワップの前後で 2 つのリザーブの積 <C>x * y = k</C> を一定に保ちます。ツールは
          同じルールを、このルールだけを適用します。
        </P>
        <Pre label="計算式">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          V2 のコントラクトは出力を整数で計算し、0.3% の手数料を 997/1000 として書きます:{" "}
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>。下のプールでは、
          どちらでも出力は 197.4316 トークンになります。
        </P>
        <SubSection title="計算例">
          <P>
            リザーブが token0 10,000、token1 20,000 のとき、0.3% で token0 を 100 スワップすると、
            価格は <C>2.000000</C>、出力は token1 <C>197.431607</C>、手数料は token0{" "}
            <C>0.300000</C>、価格インパクトは <C>0.9872</C>%、変動損失は <C>0.0049</C>% になります。
            手数料もスリッページもなければ、token0 100 で token1 200 を買えるはずです。不足する 2.57 の
            うち、0.60 は手数料 (中間価格 2 での token0 0.3) で、1.97 は曲線に沿った移動分です。後者が
            価格インパクトで測られるもので、プールに届いた token0 99.7 は 2 ではなく 1.980257 で
            買われます。
          </P>
          <P>
            手数料ティアの影響が最も大きいのは、価格インパクトがごく小さい深いプールです。1,000,000 と
            1,000,000 のプールに 1,000 をスワップする場合:
          </P>
          <Table head={["プール手数料", "Amount Out", "手数料 (Token0)", "価格インパクト (%)"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="結果の読み方">
        <SubSection title="手数料と価格インパクトは別物">
          <P>
            手数料は入力に対して課され、<strong>手数料 (Token0)</strong> に表示されます。価格インパクトは
            手数料を含みません。プールに届いた入力の約定価格 amountOut ÷ amountInAfterFee を中間価格と
            比較したものです。上の深いプールでは、手数料が token0 0.1 から 10 へと増えても価格インパクトは
            どのティアでも 0.1% 付近にとどまるので、高いティアで出力が少なくなるのは手数料のためで、
            価格の動きが大きくなるからではありません。中間価格に対する総コストを見るには、手数料の
            パーセンテージを価格インパクトに加えてください。高いティアではプールに届く量がわずかに
            少なくなるので、インパクト自体は少し下がります。
          </P>
        </SubSection>
        <SubSection title="取引による価格変動の変動損失">
          <P>
            スワップ後、プールは reserve0 + amountIn (手数料はプールに残ります) と reserve1 - amountOut
            を保有します。ツールはこの新しい価格と元の価格の比 r を求め、標準的な式{" "}
            <C>2 × √r / (1 + r) - 1</C> を適用して、正のパーセンテージとして表示します。これは価格が
            そこにとどまった場合の、獲得した手数料を考慮する前の、両方のトークンを単に保有していた場合と
            比べた損失です。小さな取引ではほとんど動きません (上の深いプールでは <C>0.0000</C>%)。
            一方、1,000 と 1,000 のプールに 1,000 をスワップすると、手数料 <C>3.000000</C> の後に{" "}
            <C>499.248873</C> が返り、価格インパクトは <C>49.9249</C>% で、価格が大きく動くため変動損失は{" "}
            <C>19.9640</C>% になります。
          </P>
        </SubSection>
      </Section>

      <Section title="計算は V2 のみ、手数料ティアは V3 のもの">
        <P>
          この計算ツールは Uniswap V2 の定数積の計算だけを実装しています。V2 のプールは常に 0.3% を
          課します。0.01%、0.05%、1% は{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext> の手数料ティアで、
          手数料を比較できるように用意していますが、同じ V2 の式に適用されます。V3 と V4 のプールは
          流動性を価格帯に集中させ、V4 のプールではスワップを変更するフックを実行できます。V3 の
          スワップが現在の価格帯の内側にとどまる間は、プールはより大きな「仮想」リザーブを持つ V2 の
          プールのように振る舞いますが、ツールにはその流動性がどこにあるかが分からないので、V3 や V4 の
          プールでは結果を大まかな見積もりとして扱ってください。正確な見積もりには、プールの Quoter
          コントラクトを呼び出すか、スワップをシミュレーションしてください。
        </P>
      </Section>

      <Section title="sqrtPriceX96 と tick から V3 の価格を読む">
        <P>
          計算ツールは V3 プールの状態を読み取りませんが、それを使う前に価格に変換する必要がよくあります。
          V3 のプールは、価格の平方根を Q64.96 固定小数点数で表した <C>sqrtPriceX96</C> と、現在の{" "}
          <C>tick</C> を保存しています。どちらも生の単位での token0 あたりの token1 を表すので、
          トークンの小数点以下桁数をさらに適用する必要があります。
        </P>
        <Pre label="計算式">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          例: USDC/WETH プールでは、アドレスの並び順が小さいため USDC (小数点以下 6 桁) が token0 で、
          WETH (小数点以下 18 桁) が token1 です。1 WETH あたり 2,000 USDC という例の価格では、
          次のようになります。
        </P>
        <Pre label="例の価格での USDC/WETH">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          1 tick は価格の 0.01% の刻みで、USDC が token0 なので、tick が高いほど WETH のドル建て価格は
          低くなります。このようなプールで計算ツールを使うには、まず量をトークン単位に変換してください。
          たとえば <ToolLink id="token-decimals-converter" locale="ja">トークン小数点変換</ToolLink> が
          使えます。
        </P>
      </Section>

      <Section title="よくある間違い">
        <List>
          <Item>
            <strong>トークンの順序。</strong> オンチェーンでは、token0 はインターフェースで最初に表示される
            トークンではなく、アドレスが小さいほうのトークンです。各リザーブを正しいフィールドに入力しないと、
            価格が逆数になってしまいます。
          </Item>
          <Item>
            <strong>単位の混在。</strong> <C>getReserves()</C> は生の整数を返します。生の値を入力しても
            かまいませんが、その場合は Amount In も token0 の生の単位でなければならず、価格と Amount Out も
            生の単位になります。価格インパクトと変動損失は比率なので、どちらの場合も同じ値になります。
          </Item>
          <Item>
            <strong>結果を最小出力として使う。</strong> ツールは JavaScript の浮動小数点数を使います。
            見積もりには十分ですが、実際のスワップの <C>amountOutMin</C> は、最新のオンチェーンの状態から
            整数で、スリッページの余裕を持たせて計算してください。
          </Item>
        </List>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            プールの初期価格、時価総額、FDV を計画するには{" "}
            <ToolLink id="token-launch-calculator" locale="ja">トークンローンチ計算</ToolLink> を使います。
          </Item>
          <Item>
            スワップのトランザクション自体にかかる費用を見積もるには{" "}
            <ToolLink id="gas-estimator" locale="ja">ガス価格見積もりツール</ToolLink> を使います。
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
      question: "Uniswap V2 のスワップの出力はどう計算されますか?",
      answer:
        "入力から手数料を差し引き、amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee) とします。リザーブが 10,000 と 20,000 のとき、0.3% で 100 トークンをスワップすると約 197.43 トークンが返ります。",
    },
    {
      question: "価格インパクトにはプール手数料が含まれますか?",
      answer:
        "いいえ。手数料は token0 の量として別の行に表示され、価格インパクトは手数料を差し引いた後の入力の約定価格 (amountOut を amountInAfterFee で割ったもの) を中間価格と比較します。リザーブが 10,000 と 20,000 のとき、0.3% で 100 トークンをスワップすると、手数料は token0 0.3、価格インパクトは 0.9872% です。",
    },
    {
      question: "この計算ツールは Uniswap V3 のプールに対応していますか?",
      answer:
        "いいえ。V2 の 0.3% の手数料と並んで V3 の 0.01%、0.05%、1% の手数料ティアを選べますが、入力したリザーブには常に V2 の定数積の式を使います。集中流動性、tick、sqrtPriceX96、V4 のフックはモデル化していないので、V3 と V4 のプールの結果は大まかな見積もりです。",
    },
    {
      question: "sqrtPriceX96 を価格に変換するにはどうすればよいですか?",
      answer:
        "sqrtPriceX96 を 2^96 で割って 2 乗すると、生の単位での token0 あたりの token1 が得られます。それに 10^(decimals0 - decimals1) を掛けます。USDC/WETH プールでは、生の価格 500000000 は 1 USDC あたり 0.0005 WETH、つまり 1 WETH あたり 2,000 USDC になります。",
    },
  ],
};
