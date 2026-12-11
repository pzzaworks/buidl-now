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

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "タイムロックトランザクションビルダー",
  features: [
    "Compound Timelock (queueTransaction) と OpenZeppelin TimelockController (schedule) に対応",
    "関数シグネチャとカンマ区切りのパラメーターからターゲットへの呼び出しを ABI エンコード",
    "タイムロックコントラクト向けの、そのまま送信できる queue/schedule と execute の calldata",
    "安全マージンを設定できる ETA を Unix タイムスタンプとローカル時刻で表示",
    "ETH 単位の値を wei に変換し、すべての入力をわかりやすいエラーメッセージ付きで検証",
  ],
  body: (
    <>
      <Section title="タイムロックの queue と execute の calldata を作成する">
        <P>
          <strong>タイムロックの種類</strong> を選び、<strong>ターゲットコントラクトアドレス</strong>{" "}
          (タイムロックが呼び出すコントラクト)、<strong>関数シグネチャ</strong> (たとえば{" "}
          <C>transfer(address,uint256)</C>)、<strong>パラメータ（カンマ区切り）</strong>、{" "}
          <strong>値 (ETH)</strong>、そして <strong>遅延（日）</strong> と{" "}
          <strong>遅延（時間）</strong> に遅延を入力して、<strong>Timelock データを生成</strong>{" "}
          を押します。ツールは次の内容を表示します:
        </P>
        <List>
          <Item>
            <strong>関数 Calldata</strong>: セレクターと ABI エンコードされたパラメーターで、タイムロックがターゲットに対して行う呼び出しです。
          </Item>
          <Item>
            queue (または schedule) 関数と execute 関数の引数を JSON で表示し、同じ呼び出しを ABI エンコードしたものを{" "}
            <strong>queueTransaction の calldata</strong> と{" "}
            <strong>executeTransaction の calldata</strong> (または <strong>schedule の calldata</strong>{" "}
            と <strong>execute の calldata</strong>) として表示します。これらを、たとえば Safe やガバナーの提案からタイムロックのアドレスに送信します。
          </Item>
          <Item>
            最も早い実行時刻を、Unix タイムスタンプと、ブラウザーのロケールとタイムゾーンでの時刻で表示します。
          </Item>
        </List>
        <P>
          すべての計算は viem を使ってブラウザー内で行われ、ツールはネットワークリクエストを一切行いません。ウォレットに接続することも、チェーンに何かを送信することもありません。無効な入力の場合は、出力の代わりに結果の上にメッセージが表示されます。
        </P>
      </Section>

      <Section title="パラメーターの構文">
        <P>
          シグネチャにはパラメーター名や先頭の <C>function</C>{" "}
          キーワードを含めても構いません。<C>function transfer(address to, uint256 amount)</C>{" "}
          は、セレクターを計算する前に <C>transfer(address,uint256)</C>{" "}
          に正規化されます。パラメーターはシグネチャの順にカンマで区切ります:
        </P>
        <Table
          head={["型", "書き方", "例"]}
          rows={[
            [<C key="t">address</C>, "0x と 40 文字の16進数。大文字小文字が混在する場合は有効なチェックサムである必要がある", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "10 進数または 0x 付きの16進数。指数表記や区切り文字は不可。bigint として正確に保持", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> または <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "0x 付きの偶数長の16進数。bytesN はちょうど N バイトである必要がある", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "プレーンテキスト。カンマを含む場合はダブルクォートで囲む", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "角括弧", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "丸括弧", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>値 (ETH)</strong> は <C>0.5</C>{" "}
          のような単純な10進数で、wei (<C>500000000000000000</C>) に変換されます。<C>1,5</C>、<C>1e3</C>{" "}
          、負の数、小数点以下 18 桁を超える値は拒否されます。遅延の欄には日と時間を整数で入力します。
        </P>
      </Section>

      <Section title="Compound 形式のタイムロックのしくみ">
        <P>
          <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>{" "}
          (多くの Governor Alpha や Governor Bravo のフォークでも使われています) では、通常はガバナーコントラクトである{" "}
          <C>admin</C> だけが呼び出しをキューに入れ、後で実行できます:
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["ルール", "Compound の Timelock での値"]}
          rows={[
            ["キュー: eta の最小値", <C key="v">block.timestamp + delay</C>],
            ["実行: これより前は不可", <C key="v">eta</C>],
            ["実行: これより後は不可", <><C>eta + GRACE_PERIOD</C> (14 日)。過ぎると呼び出しは失効 (stale)</>],
            ["許容される遅延", "MINIMUM_DELAY 2 日から MAXIMUM_DELAY 30 日まで"],
          ]}
        />
        <P>
          タイムロックは <C>txHash</C>{" "}
          で呼び出しを照合するため、実行時にはキューに入れたときとまったく同じ 5 つの引数を使う必要があります。queue と execute の JSON が同一なのはそのためです。また、タイムロックが値を転送するため、execute の呼び出しには <C>value</C>{" "}
          wei を付ける必要があります。
        </P>
        <SubSection title="signature と data">
          <P>
            signature が空でない場合、タイムロックは呼び出しを{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C>{" "}
            として組み立てます。そのため <C>data</C> には ABI エンコードされた引数だけを入れる必要があります。<C>data</C>{" "}
            にセレクターを入れると、セレクターが 2 回現れてしまいます。ツールは <C>data</C> に{" "}
            <strong>data 引数(エンコード済みパラメーター)</strong> を、<C>signature</C>{" "}
            に正規シグネチャを入れます。
          </P>
        </SubSection>
        <SubSection title="ETA の安全マージン">
          <P>
            ETA は、現在時刻に遅延と <strong>ETA の安全マージン(分)</strong>{" "}
            (デフォルトは 10 分) を加えたものです。マージンがないと、queue トランザクションは ETA を計算してから数秒後にマイニングされるため、{" "}
            <C>Estimated execution block must satisfy delay.</C>{" "}
            でリバートします。queue トランザクションに先にマルチシグの署名やガバナンス投票が必要な場合は、マージンを大きくしてください。ちょうど現在時刻 + 遅延にしたい場合は{" "}
            <C>0</C> に設定します。
          </P>
        </SubSection>
      </Section>

      <Section title="実例: トークン送金をキューに入れる">
        <P>
          タイムロックの種類は <strong>Compound Timelock</strong>、ターゲットはメインネットの USDC (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>)、シグネチャは{" "}
          <C>transfer(address,uint256)</C>、パラメーターは{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C>{" "}
          (公開テストアドレスへの 1 USDC)、値は <C>0</C>、遅延は 2 日、マージンはデフォルトの 10 分とします。Unix 時刻{" "}
          <C>1767225600</C> に生成すると、ETA は <C>1767399000</C>{" "}
          (172,800 秒 + 600) となり、ツールは次の結果を出します:
        </P>
        <Pre label="関数 Calldata">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="キュー用トランザクションデータ">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          <C>data</C> は、関数 calldata からセレクター <C>0xa9059cbb</C>{" "}
          を除いたものです。ツールはタイムロックへの呼び出しもエンコードします。これは{" "}
          <C>queueTransaction</C> のセレクター <C>0x3a66f901</C> で始まります:
        </P>
        <Pre label="queueTransaction の calldata">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">OpenZeppelin の TimelockController</Ext>{" "}
          は動作が異なります: <C>schedule(target, value, data, predecessor, salt, delay)</C>{" "}
          は完全な calldata (セレクターを含む) と秒単位の相対的な <C>delay</C>{" "}
          を受け取り、コントラクトが schedule トランザクションのブロックから実行可能時刻を計算するので、安全マージンは必要ありません。{" "}
          <C>execute(target, value, payload, predecessor, salt)</C>{" "}
          には同じ値を繰り返し渡します。<strong>Predecessor (bytes32)</strong> と{" "}
          <strong>Salt (bytes32)</strong>{" "}
          のデフォルトはゼロです。猶予期間はありません: 実行可能になった操作は、実行またはキャンセルされるまで実行可能なままです。
        </P>
        <P>
          同じ送金を種類 <strong>OpenZeppelin TimelockController</strong> で作成すると、{" "}
          <strong>実行可能タイムスタンプ(Unix)</strong> は <C>1767398400</C> となり、次の結果になります:
        </P>
        <Pre label="schedule トランザクションデータ">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          <strong>schedule の calldata</strong> は <C>0x01d5062a</C> で、{" "}
          <strong>execute の calldata</strong> は <C>0x134008d3</C> で始まります。
        </P>
      </Section>

      <Section title="検証メッセージ">
        <Table
          head={["メッセージ", "原因"]}
          rows={[
            ["無効なターゲットアドレス", "ターゲットが有効なアドレスではない (またはチェックサムが間違っている)。"],
            [<C key="m">シグネチャのパラメーターは 2 個ですが、1 個入力されています</C>, "パラメーターの数がシグネチャと一致しない。"],
            [<C key="m">パラメーター 2 (uint256) が無効です: 1e6</C>, "値が型に合わない。整数は省略せずに書く。"],
            [<C key="m">値 (ETH) は小数点以下 18 桁までの 0 以上の10進数で入力してください。例: 0.5</C>, <>たとえば <C>1,5</C> や <C>1e3</C>。</>],
            ["遅延の日数と時間は 0 以上の整数で入力してください", <>たとえば <C>1.5</C> 日。余りの 12 は時間の欄に入れる。</>],
            ["遅延は 0 より大きい必要があります", "遅延の両方の欄が空またはゼロ。"],
          ]}
        />
      </Section>

      <Section title="よくある間違い">
        <List>
          <Item>
            <strong>タイムロックの種類の間違い。</strong> Compound の <C>data</C>{" "}
            にはセレクターがなく、<C>eta</C> は絶対時刻です。TimelockController の <C>data</C>{" "}
            は完全な calldata で、<C>delay</C>{" "}
            は相対値です。混同すると、呼び出しが失敗するか、別の動作をしてしまいます。
          </Item>
          <Item>
            <strong>コントラクトの最小値を下回る遅延。</strong> 先に <C>delay()</C>{" "}
            (Compound) または <C>getMinDelay()</C> (TimelockController){" "}
            を読み取ってください。短い遅延はリバートします。
          </Item>
          <Item>
            <strong>小さすぎるマージン。</strong>{" "}
            queue トランザクションがマルチシグの署名を 1 時間待つ場合、10 分のマージンでは足りません。ETA は{" "}
            <strong>Timelock データを生成</strong> を押した時点で確定します。
          </Item>
          <Item>
            <strong>ローカル時刻を UTC と読み違える。</strong>{" "}
            人間が読める形式の時刻はブラウザーのタイムゾーンを使います。チェーンに送られるのは Unix タイムスタンプの値です。{" "}
            <ToolLink id="epoch-converter" locale="ja">エポックタイムスタンプ変換</ToolLink>{" "}
            を使えば UTC で表示できます。
          </Item>
          <Item>
            <strong>実行が遅すぎる (Compound)。</strong> <C>eta</C>{" "}
            に 14 日の猶予期間を加えた時刻を過ぎると、呼び出しは実行できなくなり、もう一度キューに入れる必要があります。
          </Item>
        </List>
        <P>
          calldata を確認するには、{" "}
          <ToolLink id="abi-encoder" locale="ja">ABI エンコーダー</ToolLink>{" "}
          でデコードするか、<ToolLink id="function-selector" locale="ja">関数セレクター計算ツール</ToolLink>{" "}
          でセレクターを調べてください。Safe のマルチシグがタイムロックの admin や proposer である場合は、{" "}
          <ToolLink id="safe-batch-builder" locale="ja">Safe バッチビルダー</ToolLink>{" "}
          で queue の calldata を Transaction Builder のファイルに変換できます。その他のツールは{" "}
          <PageLink href="/?category=web3" locale="ja">Web3 開発者ツール</PageLink> にあります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "タイムロックの ETA はどのように計算されますか?",
      answer:
        "Compound 形式のタイムロックでは、ETA は Unix タイムスタンプで、現在時刻にタイムロックの遅延と安全マージン (このツールではデフォルトで 10 分) を加えたものです。コントラクトは eta が block.timestamp + delay より前の queue 呼び出しを拒否し、呼び出しは eta から eta + 14 日の猶予期間まで実行できます。OpenZeppelin の TimelockController は代わりに相対的な遅延を受け取るため、ETA の引数はありません。",
    },
    {
      question: "queueTransaction の data フィールドには何を入れますか?",
      answer:
        "signature が設定されている場合は、ABI エンコードされた引数だけです: Timelock は bytes4(keccak256(signature)) を自分で先頭に付けるため、data にセレクターを入れると 2 回現れてしまいます。ツールはこれを data 引数(エンコード済みパラメーター)として表示し、queue と execute の calldata で使用します。",
    },
    {
      question: "queueTransaction が 'Estimated execution block must satisfy delay' でリバートするのはなぜですか?",
      answer:
        "eta が現在のブロックタイムスタンプにタイムロックの遅延を加えた値より小さいためです。多くの場合、queue トランザクションが予定より遅くマイニングされたことが原因です。ETA の安全マージンを大きくして、もう一度生成してください。",
    },
    {
      question: "このツールは OpenZeppelin TimelockController に対応していますか?",
      answer:
        "はい。OpenZeppelin TimelockController を選ぶと、data は完全な calldata になり、遅延は秒単位で渡され、predecessor と salt のデフォルトはゼロになり、ツールは schedule と execute の呼び出しをエンコードします。",
    },
  ],
};
