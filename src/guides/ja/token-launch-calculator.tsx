import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/token-launch-calculator-guide.test.tsx
// against the rendered tool. All supplies, ETH amounts and prices are example inputs.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "トークンローンチ計算ツール: 初期価格、時価総額、FDV",
  features: [
    "総供給量と配分から流動性プール向けのトークン数を算出",
    "プール内の ETH とトークンからトークンあたりの初期価格を算出",
    "ETH 建ての初期時価総額と完全希薄化評価額 (FDV)",
    "初期流動性ポジションの総価値",
    "プール配分を示すトークン配分バー (0-100% の範囲外では警告を表示)",
    "任意の目標価格と、その価格でプールを開始するのに必要な ETH",
  ],
  body: (
    <>
      <Section title="トークンローンチの数値を計画する">
        <P>各欄を入力して <strong>ローンチ指標を計算</strong> を押します:</P>
        <List>
          <Item>
            <strong>トークン総供給量</strong>: これまでに存在しうるすべてのトークンの数です。
          </Item>
          <Item>
            <strong>流動性プール配分 (%)</strong>:{" "}
            供給量のうちプールに入れる割合です。入力するとすぐに <strong>トークン配分</strong>{" "}
            バーが内訳を表示します。たとえば <C>流動性プール: 30%</C> と <C>残り: 70.0%</C> です。
          </Item>
          <Item>
            <strong>流動性向け ETH 量</strong>: それらのトークンとペアにする ETH です。
          </Item>
          <Item>
            <strong>希望初期価格（トークンあたり ETH）</strong>: 任意です。下の注記を参照してください。
          </Item>
        </List>
        <P>
          結果は <strong>流動性プール向けトークン</strong>、{" "}
          <strong>実際のトークンあたり価格 (ETH)</strong>、<strong>初期時価総額 (ETH)</strong>、{" "}
          <strong>完全希薄化評価額 (ETH)</strong>、<strong>LP トークン価値 (ETH)</strong>{" "}
          で、その後に使用した計算式と簡単なローンチチェックリストが続きます。欄を編集しても結果は更新されないので、もう一度ボタンを押してください。<strong>計算機をリセット</strong>{" "}
          ですべてがクリアされます。値はすべて ETH 建てです: ツールは ETH の価格を取得せず、ネットワークリクエストなしでブラウザー内で動作します。
        </P>
        <SubSection title="希望価格は任意">
          <P>
            <strong>希望初期価格</strong>{" "}
            は空のままでも構いません。結果はこの値に依存しません。得られる価格は常に ETH 量をプールのトークン数で割ったものです。目標価格を入力すると、結果に{" "}
            <strong>希望価格に必要な ETH</strong> も表示されます。これは逆算して{" "}
            <C>ETH = target price × tokens for pool</C>{" "}
            として求められます。たとえば、300,000,000 のプールトークンを 0.00000005 ETH にするには <C>15.0000</C>{" "}
            ETH が必要で、15 ETH を入力すると価格は <C>0.0000000500</C>{" "}
            と表示されます。目標がゼロまたは負の場合は{" "}
            <C>希望初期価格は正の数で入力してください。他の結果はこの値に依存しません。</C>{" "}
            と表示され、他の結果はそのまま残ります。
          </P>
        </SubSection>
      </Section>

      <Section title="各数値の計算方法">
        <Pre label="計算式">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="計算例">
          <Table
            head={["供給量", "プール %", "ETH", "プールのトークン", "価格 (ETH)", "時価総額", "FDV", "LP 価値"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="結果の前提条件">
        <List>
          <Item>
            <strong>流通するのはプールのトークンだけ。</strong>{" "}
            時価総額はプール内のトークンだけを数えるので、常に追加した ETH と等しくなります。チーム、セール、エアドロップのトークンがローンチ時にアンロックされる場合、実際の流通供給量と時価総額はもっと大きくなります。
          </Item>
          <Item>
            <strong>FDV は配分に応じて変わる。</strong>{" "}
            FDV は ETH 量に 100 を掛けてプールの割合で割ったものです: プールが 30% なら ETH の 3.33 倍、100% なら時価総額と等しくなります。プールの割合が小さいと、わずかな流動性で FDV が高くなります。
          </Item>
          <Item>
            <strong>LP 価値は ETH の 2 倍。</strong>{" "}
            初期価格では、プールのトークン側は ETH 側と同じ価値があります。取引が始まると、ポジションの価値は価格とともに動き、ETH が少ないプールは取引ごとに大きく動きます。{" "}
            <ToolLink id="uniswap-price-calculator" locale="ja">Uniswap 価格計算</ToolLink>{" "}
            で、これらのリザーブに対する特定の取引の価格影響を確認できます。
          </Item>
          <Item>
            <strong>全レンジの定数積プール。</strong> ETH ÷ トークンとしての価格は、Uniswap V2{" "}
            形式のプールで成り立ちます。V3 や V4 のプールでは作成者が初期価格を直接設定し、集中型ポジションでは両側をこの比率にする必要はありません。
          </Item>
        </List>
        <P>
          ツールは計算だけを行います。供給量、配分、価格がプロジェクトにとって妥当かどうかは判断しません。
        </P>
      </Section>

      <Section title="精度と入力の制限">
        <List>
          <Item>
            <strong>価格は小数点以下 10 桁です。</strong>{" "}
            非常に安いトークンはゼロに丸められます: 供給量 1,000,000,000,000、プール 50%、1 ETH の場合、価格は{" "}
            <C>0.0000000000</C> と表示されますが、時価総額 (<C>1.00</C>) と FDV (<C>2.00</C>){" "}
            は正しいままです。より多くの桁が必要な場合は、ETH をプールのトークン数で自分で割ってください。
          </Item>
          <Item>
            <strong>プールのトークン数はブラウザーの数値形式</strong>{" "}
            で、小数点以下 3 桁まで表示されます: 1,000 の 33.3333% は <C>333.333</C> と表示されます。
          </Item>
          <Item>
            <strong>配分は 0 より大きく 100 以下である必要があります。</strong>{" "}
            そうでない場合は結果が表示されず、配分バーに{" "}
            <C>流動性プールへの割り当ては 0% より大きく 100% 以下にしてください。バーは 0-100% に制限されます。</C>{" "}
            と表示されます。バー自体はその範囲に制限されるので、101% は <C>流動性プール: 100%</C>{" "}
            と <C>残り: 0.0%</C>{" "}
            として描かれ、残りが負になることはありません。供給量と ETH は正の数である必要があり、そうでない場合は結果が表示されません。
          </Item>
        </List>
      </Section>

      <Section title="計画からプールへ">
        <P>
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>{" "}
          形式の取引所では、新しいペアに最初の流動性を追加した人が、預け入れた 2 つの量の比率としてその価格を決めます。ペアがすでにリザーブ付きで存在する場合は、ルーターが既存の比率で流動性を追加します。最初の預け入れでは{" "}
          <C>sqrt(amount0 × amount1) - 1000</C> の LP トークンがミントされ、{" "}
          <C>MINIMUM_LIQUIDITY</C> の 1,000 単位は永久にロックされます。
        </P>
        <P>
          コントラクトはトークン量を生の整数として受け取るので、小数点以下 18 桁のトークン 300,000,000 は{" "}
          <C>300000000</C> の後に 0 が 18 個続いたものになります。{" "}
          <ToolLink id="token-decimals-converter" locale="ja">トークン小数点変換</ToolLink>{" "}
          でこの変換を行え、<ToolLink id="gas-estimator" locale="ja">ガス価格見積もりツール</ToolLink>{" "}
          はデプロイや流動性追加のトランザクションに必要な ETH の見積もりに役立ちます。
        </P>
        <P>
          詳しくは <PageLink href="/?category=web3" locale="ja">すべての Web3 開発者ツール</PageLink>{" "}
          をご覧ください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "流動性プールでのトークンの初期価格はどのように決まりますか?",
      answer:
        "Uniswap V2 のような定数積プールでは、最初の流動性が価格を決めます: 価格は預け入れた ETH を預け入れたトークンで割ったものです。10 ETH と 300,000,000 トークンなら、トークンあたり約 0.0000000333 ETH になります。",
    },
    {
      question: "初期時価総額が常に ETH 量と等しくなるのはなぜですか?",
      answer:
        "この計算ツールは、ローンチ時に流通するのはプール内のトークンだけだと仮定しています。時価総額はそれらのトークン数に価格を掛けたもので、価格は ETH を同じトークン数で割ったものなので、結果は ETH 量になります。ローンチ時に他のトークンがアンロックされる場合、実際の時価総額はもっと大きくなります。",
    },
    {
      question: "ここでの時価総額と FDV の違いは何ですか?",
      answer:
        "時価総額はプールのトークンだけを数え、完全希薄化評価額は同じ価格で供給量全体を数えます。供給量の 30% がプールにある場合、FDV は時価総額の 100 / 30、つまり約 3.33 倍です。",
    },
    {
      question: "希望初期価格によって結果は変わりますか?",
      answer:
        "いいえ。これは任意で、表示される価格は常に ETH 量をプールのトークン数で割ったものです。入力すると、その価格で開始するのに必要な ETH も表示されます。これは目標価格にプールのトークン数を掛けたものです: 300,000,000 のプールトークンを 0.00000005 ETH にするには 15 ETH が必要です。",
    },
  ],
};
