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

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Ethereum トランザクションデコーダー",
  features: [
    "署名済み・未署名のシリアライズされた Ethereum トランザクションを viem の parseTransaction でデコード",
    "legacy (EIP-155 の chain id あり・なし)、EIP-2930、EIP-1559、EIP-4844、EIP-7702 のエンベロープに対応",
    "署名済みトランザクションの送信者 (送信元アドレス) を復元し、トランザクションハッシュを計算",
    "タイプ、chain id、EIP-55 チェックサム付きの受信者、wei と ETH での値、calldata、nonce、gas limit を表示",
    "legacy と EIP-2930 では gas price を wei と gwei で、EIP-1559 以降では max fee と priority fee を gwei で表示 (ゼロの手数料も表示)",
    "入力が有効なトランザクションでない場合は viem の解析エラーを表示",
  ],
  body: (
    <>
      <Section title="生のトランザクションをデコードする">
        <P>
          シリアライズされたトランザクション (<C>eth_sendRawTransaction</C>{" "}
          に渡す <C>0x</C>{" "}
          の16進文字列、またはブロックエクスプローラーやウォレットがエクスポートする生のトランザクション) を{" "}
          <strong>生のトランザクション (Hex)</strong> に貼り付けて{" "}
          <strong>トランザクションをデコード</strong> を押します。<strong>デコードされたトランザクションフィールド</strong>{" "}
          の下に、トランザクションハッシュ、タイプ、チェーン ID、送信者、受信者、wei と ETH での値、calldata、nonce、gas limit、そしてトランザクションのタイプに応じた手数料フィールドが表示されます。
        </P>
        <P>
          ウォレットやスクリプトがブロードキャストしようとしている内容を送信前に確認したり、16進数でしか持っていないトランザクションを読み戻したりするのに使えます。デコードは{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">viem の parseTransaction</Ext>{" "}
          を使ってブラウザー内で行われます。ツールはネットワークリクエストを行わないので、トランザクションがマイニングされたかどうかや、成功するかどうかはわかりません。
        </P>
        <P>
          シリアライズされたトランザクションには送信者のフィールドがありません。署名済みトランザクションの場合、ツールは署名から送信者を復元して{" "}
          <strong>送信元アドレス</strong> として表示し、署名済みバイト列の Keccak-256 ハッシュである{" "}
          <strong>トランザクションハッシュ</strong>{" "}
          も表示します (後述)。未署名のトランザクションにはどちらもないので、ツールは{" "}
          <C>未署名のトランザクションです。署名がないため、復元できる送信者もトランザクションハッシュもありません。</C>{" "}
          と表示します。calldata は関数呼び出しにデコードされず、生の16進数で表示されます。
        </P>
      </Section>

      <Section title="実例: EIP-155 のテストトランザクション">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155 の仕様</Ext>{" "}
          の最後には署名済みの例があります: nonce 9、gas price 20 gwei、21,000 gas で、チェーン 1 上の{" "}
          <C>0x3535...3535</C> に 1 ETH を送るものです。
        </P>
        <Pre label="入力">{eip155Tx}</Pre>
        <Pre label="デコード結果">{`
トランザクションハッシュ  0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
タイプ                    legacy
チェーン ID               1
送信元アドレス            0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
宛先アドレス              0x3535353535353535353535353535353535353535
値 (Wei)                  1000000000000000000
値 (ETH)                  1
データ                    0x
Nonce                     9
ガスリミット              21000
ガス価格 (Wei)            20000000000
ガス価格 (Gwei)           20
`}</Pre>
        <P>
          デモ用の秘密鍵{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>{" "}
          (簡単に推測できるデモ用の鍵なので、絶対に資金を入れてはいけません) で署名した 0.01 ETH の EIP-1559 送金は、タイプ <C>eip1559</C>、値{" "}
          <C>10000000000000000</C> wei、<strong>ガスあたりの最大手数料</strong> <C>30 gwei</C>、{" "}
          <strong>最大優先手数料</strong> <C>1.5 gwei</C>{" "}
          としてデコードされます。送信者はデモ用の鍵のアドレスで、受信者は EIP-55 チェックサム付きで表示されます:
        </P>
        <Pre label="EIP-1559 の入力">{eip1559Tx}</Pre>
        <Pre label="デコード結果 (抜粋)">{`
トランザクションハッシュ  0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
送信元アドレス            0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
宛先アドレス              0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="トランザクションのタイプとエンコード">
        <P>
          legacy トランザクションは単純な{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>{" "}
          リストなので、最初のバイトは <C>0xc0</C> 以上です (例は <C>0xf8</C>{" "}
          で始まります)。<Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext>{" "}
          以降、新しいトランザクションはタイプバイトの後にそのタイプの RLP ペイロードが続く形になっています。ツールはタイプを viem が使う名前で表示します:
        </P>
        <Table
          head={["最初のバイト", "表示されるタイプ", "表示される手数料フィールド", "仕様"]}
          rows={[
            ["0xc0 から 0xff", <C key="t">legacy</C>, "ガス価格 (Wei), ガス価格 (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "ガス価格 (Wei), ガス価格 (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "ガスあたりの最大手数料, 最大優先手数料", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "ガスあたりの最大手数料, 最大優先手数料", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "ガスあたりの最大手数料, 最大優先手数料", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          表示されるのはすべてのタイプに共通するフィールドだけです。アクセスリスト (EIP-2930 以降)、blob の手数料と blob ハッシュ (EIP-4844)、authorization リスト (EIP-7702)、署名の値 <C>v</C>、<C>r</C>、<C>s</C>{" "}
          は解析されますが表示されません。署名は送信者の復元に使われます。
        </P>
        <SubSection title="チェーン ID と EIP-155">
          <P>
            型付きトランザクションは chain id をフィールドとして持ちます。legacy トランザクションは、それを署名の <C>v</C>{" "}
            値にエンコードします: <C>v = chainId * 2 + 35</C> または <C>+ 36</C> です。例は{" "}
            <C>v = 0x25</C> (37) なのでチェーン 1 です。EIP-155 以前に署名された legacy トランザクションは{" "}
            <C>v</C> が 27 または 28 で、chain id を持ちません。そのようなトランザクションをまだ受け付けるすべてのチェーンで有効であり、<strong>チェーン ID</strong>{" "}
            フィールドは空のままです。
          </P>
        </SubSection>
      </Section>

      <Section title="特殊なケースとエラー">
        <List>
          <Item>
            <strong>ゼロの手数料も表示されます。</strong>{" "}
            viem は解析したトランザクションからゼロの手数料を省きますが、ツールはそのタイプのすべての手数料フィールドを表示します: priority fee が 0 なら{" "}
            <C>0 gwei</C>、legacy の gas price が 0 なら <C>0</C> と表示されます。
          </Item>
          <Item>
            <strong>コントラクトの作成。</strong>{" "}
            受信者のないトランザクションはコントラクトをデプロイします: <strong>宛先アドレス</strong>{" "}
            は空になり、<strong>データ</strong> には init code が入ります。
          </Item>
          <Item>
            <strong>チェックサム付きの受信者。</strong>{" "}
            受信者は小文字でエンコードされていますが、ツールは{" "}
            <ToolLink id="address-checksum" locale="ja">アドレスチェックサムツール</ToolLink>{" "}
            と同じく EIP-55 チェックサム付きの形で表示します。
          </Item>
          <Item>
            <strong>トランザクションではない。</strong>{" "}
            解析できない入力では、viem 自身のメッセージが <C>エラー:</C> の後に表示されます。<C>0x1234</C>{" "}
            の場合は <C>0x12</C> が既知のタイプバイトではないため、{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>{" "}
            となります。途中で切れたトランザクションでは、不足している属性が一覧表示されます。
          </Item>
          <Item>
            <strong>トランザクションハッシュはトランザクションではない。</strong>{" "}
            エクスプローラーに表示される 32 バイトのハッシュはデコードできません。シリアライズされた完全なバイト列が必要です。
          </Item>
          <Item>
            <strong>サイドカー付きの blob トランザクション。</strong>{" "}
            ネットワーク形式の EIP-4844 トランザクションは、署名済みペイロードの後に blob、コミットメント、プルーフを持ちます。ハッシュは署名済みトランザクションだけを対象とするので、ツールはサイドカーを除いてハッシュ化します。
          </Item>
          <Item>
            <strong>無効な署名。</strong>{" "}
            曲線の位数の範囲外にある <C>r</C>{" "}
            など、署名の値から復元できない場合でもハッシュは表示され、<strong>送信元アドレス</strong>{" "}
            は空のまま、<C>送信者を復元できませんでした:</C> の後に理由が表示されます。
          </Item>
        </List>
      </Section>

      <Section title="送信者とハッシュの導き方">
        <P>
          トランザクションハッシュは、シリアライズされた署名済みバイト列の keccak256 です。Hex モードの{" "}
          <ToolLink id="keccak-hash" locale="ja">Keccak-256 ハッシュ</ToolLink>{" "}
          ツールでも、EIP-155 の例に対して同じ値{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>{" "}
          が得られます。送信者は未署名ペイロードに対する署名から復元されます。これはツールが viem で行っていることです:
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          ethers v6 では、<C>Transaction.from(raw)</C>{" "}
          がバイト列を解析し、署名済みトランザクションについて <C>from</C> と <C>hash</C>{" "}
          を公開します。
        </P>
      </Section>

      <Section title="関連ツール">
        <P>
          calldata の最初の 4 バイトに対応する関数は{" "}
          <ToolLink id="method-id-finder" locale="ja">メソッド ID 検索</ToolLink>{" "}
          で調べ、その後に続く引数は{" "}
          <ToolLink id="abi-encoder" locale="ja">ABI エンコーダー/デコーダー</ToolLink>{" "}
          でデコードできます。wei や gwei の量は{" "}
          <ToolLink id="eth-unit-converter" locale="ja">Ether 単位変換</ToolLink>{" "}
          で変換できます。トランザクションがオンチェーンで失敗した場合は、{" "}
          <ToolLink id="revert-reason-decoder" locale="ja">revert 理由デコーダー</ToolLink>{" "}
          がその理由を説明します。その他のツールは{" "}
          <PageLink href="/?category=web3" locale="ja">Web3 開発者ツール</PageLink> にあります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "生の Ethereum トランザクションをデコードするにはどうすればよいですか?",
      answer:
        "0x の16進文字列をデコーダーに貼り付けて、トランザクションをデコードを押します。viem の parseTransaction で RLP または型付きエンベロープを解析し、タイプ、chain id、受信者、値、calldata、nonce、gas limit、手数料フィールドに加えて、署名済みトランザクションでは送信者とトランザクションハッシュを表示します。コードでは、viem の parseTransaction や ethers の Transaction.from が同じことを行います。",
    },
    {
      question: "デコーダーはどうやって送信元アドレスを知るのですか?",
      answer:
        "シリアライズされたトランザクションには from フィールドがありません: 送信者は viem の recoverTransactionAddress で署名から復元されます。これは ethers の Transaction.from(raw).from と同じです。未署名のトランザクションには署名がないため、デコーダーは送信者もハッシュも表示しません。",
    },
    {
      question: "生のトランザクションがどのタイプかはどうやって見分けますか?",
      answer:
        "最初のバイトを見てください。0x01 は EIP-2930、0x02 は EIP-1559、0x03 は EIP-4844、0x04 は EIP-7702 です。最初のバイトが 0xc0 以上なら legacy の RLP リストです。デコーダーはタイプを legacy、eip2930、eip1559、eip4844、eip7702 として表示します。",
    },
    {
      question: "生のトランザクションの16進数からトランザクションハッシュを得るにはどうすればよいですか?",
      answer:
        "ハッシュは、シリアライズされた署名済みトランザクション全体の keccak256 です。デコーダーは署名済みトランザクションであればトランザクションハッシュとして表示します。コードでは viem の keccak256(raw) を呼び出します。",
    },
    {
      question: "トランザクションデコーダーはトランザクションをどこかに送信しますか?",
      answer:
        "いいえ。解析はブラウザー内で行われ、ツールはネットワークリクエストを行いません。また、トランザクションをブロードキャストしたり、マイニングされたかどうかを確認したりすることもできません。",
    },
  ],
};
