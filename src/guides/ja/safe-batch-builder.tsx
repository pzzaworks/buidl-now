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

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Safe バッチトランザクションビルダー",
  features: [
    "任意の数のトランザクションを追加し、それぞれに to アドレス、wei 単位の値、16 進数の calldata を指定",
    "chainId 用のネットワーク選択、または任意のカスタムチェーン ID",
    "Safe Transaction Builder 形式のバッチファイルを、アプリが書き込むのと同じ meta.checksum 付きで出力",
    "Transaction Builder にドロップする .json ファイルとしてダウンロード、または JSON をコピー",
    "生成前にすべてのアドレス、値、calldata をチェック",
  ],
  body: (
    <>
      <Section title="Safe のトランザクションバッチを作る">
        <P>
          Safe の <strong>ネットワーク</strong> を選びます (<strong>その他(チェーン ID を入力)</strong>{" "}
          を選ぶと <strong>チェーン ID</strong>{" "}
          を入力できます)。各カードが 1 つのトランザクションです。<strong>宛先アドレス</strong>、
          <strong>値 (Wei)</strong>、<strong>データ (Hex)</strong> を入力し、次のトランザクションには{" "}
          <strong>+ トランザクションを追加</strong> を押します (カードが 2 つ以上あるときは <strong>削除</strong>{" "}
          でカードを消せます)。<strong>バッチを生成</strong> を押すと <strong>バッチ JSON 出力</strong>{" "}
          が得られます。
        </P>
        <P>
          出力は Safe の{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          アプリ用のバッチファイルです。Transaction Builder が取り込むのは貼り付けたテキストではなくファイルです。
          <strong>JSON ファイルをダウンロード</strong> を押して <C>safe-batch-1.json</C>{" "}
          として保存し (数字はチェーン ID です)、Safe で Transaction Builder を開いてファイルをドラッグ&ドロップするか、ドロップ領域をクリックしてファイルを選んでください。すると
          Safe は、すべてのトランザクションをオーナーが一度だけ署名する 1
          つのマルチシグトランザクションとして提案します。バッチ内のいずれかの呼び出しがリバートすると、バッチ全体がリバートします。
        </P>
        <P>
          このツールはブラウザ内で動作し、ネットワークリクエストは行いません。Safe やウォレットには接続せず、calldata
          が意図したとおりに動作するかもチェックしません。
        </P>
      </Section>

      <Section title="実例: ETH と USDC を 1 つのバッチで送る">
        <P>
          ネットワークは Ethereum (チェーン ID 1) です。トランザクション 1 は空のデータで 0.01 ETH (
          <C>10000000000000000</C> wei) を送ります。トランザクション 2 は値 <C>0</C> でメインネットの USDC を呼び出し、calldata は <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>{" "}
          のものです。USDC の小数点以下の桁数は 6 なので、これは 1 USDC です。どちらの受取人も公開されている Hardhat/Anvil
          のテストアカウントです。
        </P>
        <Pre label="バッチ JSON 出力">{exampleJson}</Pre>
        <P>
          calldata は、セレクター <C>0xa9059cbb</C> の後に受取人と金額をそれぞれ 32
          バイトにパディングして続けたものです。<C>createdAt</C> は <strong>バッチを生成</strong>{" "}
          を押した瞬間のミリ秒なので、生成するたびにチェックサムが変わります。
        </P>
      </Section>

      <Section title="バッチファイルの形式">
        <Table
          head={["フィールド", "ツールが書き込む値", "備考"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "バッチファイル形式のバージョン"],
            [<C key="f">chainId</C>, "選択したネットワーク (文字列)", "10 進数のチェーン ID"],
            [<C key="f">createdAt</C>, "現在時刻 (ミリ秒)", "情報用"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "この形式が準拠する Transaction Builder のバージョン"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "ツールは Safe やオーナーを知らない"],
            [<C key="f">meta.checksum</C>, "バッチの keccak256", "下記を参照"],
            [<C key="f">transactions[].to</C>, "入力したとおりのアドレス", "チェックサム付き、またはすべて小文字"],
            [<C key="f">transactions[].value</C>, "入力した値 (文字列)", "wei 単位の整数"],
            [<C key="f">transactions[].data</C>, "入力した calldata", <>単純な送金なら <C>0x</C></>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "ツールは ABI を受け取らない"],
          ]}
        />
        <P>
          <C>operation</C> フィールドはありません。この形式には存在せず、Transaction Builder
          はすべてのエントリを通常の call として提案します。
        </P>
        <SubSection title="チェックサム">
          <P>
            取り込み時に Transaction Builder は <C>meta.checksum</C>{" "}
            を再計算し、それがない場合や一致しない場合は、バッチに変更されたプロパティが含まれていると警告します。このツールはアプリの{" "}
            <C>checksum.ts</C> とまったく同じ方法で計算します。<C>meta.checksum</C> を除き、<C>meta.name</C> を{" "}
            <C>null</C>{" "}
            にしたバッチをキーをソートしてシリアライズし、その文字列の keccak256 ハッシュをチェックサムとします。テストスイートでは、アプリ自身のテストにあるチェックサムのフィクスチャと実装を照合しています。
            <C>meta.name</C>{" "}
            は除外されるので、ファイル内でバッチの名前を変えても警告は出ません。それ以外の値を変えると警告が出ます。
          </P>
        </SubSection>
        <SubSection title="正しいネットワークを選ぶ">
          <P>
            Transaction Builder は <C>chainId</C> を開いている Safe
            のネットワークと比較し、異なる場合はバッチが別のチェーンのものだと警告します。リストには <C>10</C> (OP
            Mainnet)、<C>137</C> (Polygon)、<C>8453</C> (Base)、<C>42161</C> (Arbitrum One)、
            <C>11155111</C> (Sepolia) などのネットワークが含まれます。その他のチェーン ID も正の整数として入力できます。
          </P>
        </SubSection>
      </Section>

      <Section title="検証とよくある間違い">
        <Table
          head={["メッセージ", "原因"]}
          rows={[
            ["すべてのトランザクションに 'to' アドレスが必要です", "宛先アドレスが空のカードがある。"],
            [<C key="m">無効なアドレス: 0x1234</C>, "0x と 40 文字の 16 進数になっていない、または大文字・小文字が混在していてチェックサムが誤っている。"],
            [<C key="m">無効な値: 0.5</C>, "値が wei の整数になっていない (1e18、-1、1,000 も同様)。"],
            [<C key="m">データは 0x に続く偶数桁の hex である必要があります: 0xzz</C>, "calldata が 16 進数でない、0x がない、または長さが奇数。"],
            [<C key="m">無効なチェーン ID: 0。正の整数を入力してください。例: 11155111</C>, "カスタムチェーン ID が空、ゼロ、または整数でない。"],
          ]}
        />
        <List>
          <Item>
            <strong>wei ではなく ETH で値を入力している。</strong> 値は wei 単位です。
            <ToolLink id="eth-unit-converter" locale="ja">Ether 単位変換</ToolLink> を使えば 0.01 ETH を{" "}
            <C>10000000000000000</C> に変換できます。
          </Item>
          <Item>
            <strong>小数点以下の桁を考慮していないトークン量。</strong> トークンの量は calldata
            の中に、そのトークンの最小単位で入れます。1 USDC は <C>1000000</C>、1 DAI は{" "}
            <C>1000000000000000000</C> です。変換には{" "}
            <ToolLink id="token-decimals-converter" locale="ja">トークン小数点変換</ToolLink> を使ってください。
          </Item>
          <Item>
            <strong>16 進数としては有効だが中身が間違っている calldata。</strong>{" "}
            ツールがチェックするのは形式であって意味ではありません。calldata は{" "}
            <ToolLink id="function-selector" locale="ja">関数セレクター</ToolLink> と{" "}
            <ToolLink id="abi-encoder" locale="ja">ABI エンコード</ToolLink>{" "}
            した引数から作り、<ToolLink id="method-id-finder" locale="ja">スマートコントラクトメソッド ID 検索</ToolLink>{" "}
            で確認してください。
          </Item>
          <Item>
            <strong>トークンコントラクトに ETH を送っている。</strong> トークンの送金では値は <C>0</C>{" "}
            です。ETH の値は、ETH を受け取るべきトランザクションにだけ設定します。
          </Item>
        </List>
      </Section>

      <Section title="同じバッチをコードで作る">
        <P>viem を使えば、ツールがデータ欄に期待する calldata を作れます。</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          Safe App の中では、Safe Apps SDK の <C>sdk.txs.send({"{ txs }"})</C>{" "}
          がこのような配列を 1 つのバッチとして提案します。Transaction Builder
          も取り込み後にこれを呼び出しています。遅延を伴うガバナンスのフローについては{" "}
          <ToolLink id="timelock-transaction-builder" locale="ja">タイムロックトランザクションビルダー</ToolLink>{" "}
          を参照してください。その他のツールは <PageLink href="/?category=web3" locale="ja">Web3 開発者ツール</PageLink>{" "}
          にあります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Safe Transaction Builder にバッチを取り込むにはどうすればよいですか?",
      answer:
        "Safe のネットワークを選んでバッチを生成し、JSON ファイルをダウンロードを押します。Safe で Transaction Builder アプリを開き、ファイルをドラッグ&ドロップするか、ドロップ領域をクリックしてファイルを選びます。一覧表示されたトランザクションを確認してからバッチを作成し、オーナーに署名してもらいます。",
    },
    {
      question: "Transaction Builder が変更されたプロパティや別のチェーンについて警告するのはなぜですか?",
      answer:
        "変更されたプロパティの警告は、meta.checksum がファイルと一致しないことを意味します。生成後にファイルを編集した場合に起こります (meta.name の変更は例外です)。チェーンの警告は、chainId が Safe のネットワークと異なる場合に表示されます。正しいネットワークで生成し直してください。",
    },
    {
      question: "値は ETH 単位ですか、wei 単位ですか?",
      answer:
        "wei 単位で、10 進数の文字列で書いた整数です。0.01 ETH は 10000000000000000 です。トークンの量はここでは設定しません。トークンの量は calldata の一部で、そのトークンの最小単位で指定します。",
    },
    {
      question: "Transaction Builder で DelegateCall はできますか?",
      answer:
        "いいえ。そのバッチファイル形式には operation フィールドがなく、すべてのエントリが通常の call として提案されるので、このツールにも DelegateCall のオプションはありません。delegatecall は Safe 自身のストレージでコードを実行し、オーナーを変更することもできます。監査済みのコントラクトと、それ専用に作られたフローでのみ使ってください。",
    },
    {
      question: "Safe のバッチ内の 1 つのトランザクションが失敗するとどうなりますか?",
      answer:
        "バッチは Safe の MultiSend を通じて実行され、いずれか 1 つが失敗するとすべてのトランザクションがリバートされます。バッチ内のどれも反映されませんが、実行者はガス代を支払います。",
    },
  ],
};
