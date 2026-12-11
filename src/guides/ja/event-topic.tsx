import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "イベントトピック計算ツール (topic0)",
  features: [
    "イベントシグネチャまたは Solidity の完全な宣言から 32 バイトの topic0 ハッシュ全体を計算",
    "ハッシュ化された正規シグネチャを表示",
    "入力に合わせて自動更新、再計算用の計算ボタンも搭載",
    "タプルや配列のパラメーターを含むあらゆるイベントに対応",
    "ワンクリックでトピックをコピー",
  ],
  body: (
    <>
      <Section title="イベントトピックを計算する">
        <P>
          <C>Transfer(address,address,uint256)</C>{" "}
          のようなイベントシグネチャを入力するか、{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>{" "}
          のようなコントラクトの宣言を <strong>イベントシグネチャ</strong>{" "}
          欄に貼り付けます。入力に合わせて、<strong>正規シグネチャ</strong>{" "}
          欄にはハッシュ化される文字列が、<strong>イベントトピック (Topic0 - 32 bytes)</strong>{" "}
          欄にはトピックが表示され、それぞれにコピーボタンがあります。<strong>計算</strong>{" "}
          で再計算し、<strong>リセット</strong> ですべてをクリアします。
        </P>
        <P>
          解析できない入力では、トピックの代わりにエラーが表示されます。<C>Transfer</C>{" "}
          のように名前だけを入力すると、{" "}
          <em>
            有効なイベントシグネチャではありません。Transfer(address,address,uint256) や event
            Transfer(address indexed from, address indexed to, uint256 value) の形式で入力してください。
          </em>{" "}
          と表示されます。シグネチャはブラウザー内で{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem の parseAbiItem</Ext> で解析され、{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext>{" "}
          でハッシュ化されます。ネットワークリクエストは一切行われません。
        </P>
      </Section>

      <Section title="topic0 とは">
        <P>
          EVM コントラクトが出力する各ログは、最大 4 つの 32 バイトの <strong>トピック</strong> と{" "}
          <strong>データ</strong> フィールドを持ちます。通常の (anonymous ではない) Solidity イベントでは、{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            ABI 仕様
          </Ext>{" "}
          に従い、topic0 にイベントシグネチャの Keccak-256 ハッシュ、トピック 1 から 3 に{" "}
          <C>indexed</C>{" "}
          パラメーターが入り、その他のパラメーターは ABI エンコードされてデータに入ります。{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> から{" "}
          <C>0x1111111111111111111111111111111111111111</C>{" "}
          への 10^18 ベース単位の ERC-20 送金は、次のようになります:
        </P>
        <Pre label="ERC-20 Transfer ログ">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          ノードはトピックをインデックス化しているため、すべてのログを読まなくても、topic0 を使って「すべての Transfer イベント」を問い合わせられます。最初の 4 バイトだけを使う関数セレクターとは異なり、トピックは 32 バイトのハッシュ全体です。
        </P>
        <SubSection title="indexed パラメーターと anonymous イベント">
          <List>
            <Item>
              anonymous ではないイベントは、最大 3 つの <C>indexed</C> パラメーターを持てます。{" "}
              <C>anonymous</C>{" "}
              イベントには topic0 がまったくなく、4 つまでインデックス化できますが、それはシグネチャでフィルタリングできないことも意味します。
            </Item>
            <Item>
              インデックス化された値型 (<C>address</C>、<C>uint256</C>、<C>bool</C>、<C>bytes32</C>...)
              は、上の topics[1] のように 32 バイトに左パディングされて格納されます。
            </Item>
            <Item>
              インデックス化された参照型 (<C>string</C>、<C>bytes</C>、配列、構造体) は値の Keccak-256 ハッシュとして格納されるため、ログから元の値を読み戻すことはできません。<C>hello</C>{" "}
              を保持するインデックス化された <C>string</C> はトピック{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>{" "}
              になり、これは <ToolLink id="keccak-hash" locale="ja">Keccak-256 ツール</ToolLink>{" "}
              がそのテキストに対して出す値と同じです。
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="よく使われるトークンイベントのトピック">
        <Table
          caption="ERC-20、ERC-721、ERC-1155 イベントの topic0"
          head={["イベントシグネチャ", "規格", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          ERC-20 と ERC-721 の <C>Transfer</C>{" "}
          は同じシグネチャを持つため、topic0 も同じです。違いはインデックス化される内容にあります: ERC-721 はトークン ID をインデックス化するので、その Transfer ログは 4 つのトピックと空のデータを持ちますが、ERC-20 のものは 3 つのトピックを持ち、金額はデータに入ります。topic0 だけで一致させたログをデコードする前に、トピックの数を確認してください。
        </P>
      </Section>

      <Section title="ABI がハッシュ化する正規シグネチャ">
        <P>
          topic0 は正規シグネチャのハッシュです: イベント名とカンマ区切りのパラメーター型からなり、<C>event</C>{" "}
          キーワード、<C>indexed</C>、パラメーター名、スペースはいずれも含みません。宣言を生のテキストのままハッシュ化すると、別の役に立たないハッシュになります。テキスト{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>{" "}
          のハッシュは <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>{" "}
          です。そのためツールは入力を解析し、まず正規シグネチャを組み立て直します。したがって、次のどれを入力しても{" "}
          <C>Transfer(address,address,uint256)</C> と正しいトピック{" "}
          <C>0xddf252ad...523b3ef</C> が得られます:
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C> (<C>uint</C> は{" "}
            <C>uint256</C> に展開されるため)
          </Item>
        </List>
        <P>
          インラインのタプルも展開されます: <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          は <C>OrderFilled((address,uint256)[],bytes32)</C> になり、トピックは{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C> です。
        </P>
        <P>
          ツールはあなたの型定義を参照できないため、<C>event Deposited(Order order)</C>{" "}
          のように名前で書いた構造体は{" "}
          <em>
            不明な型「Order」です。構造体は (address,uint256) のようにメンバーの型のタプルとして、enum は uint8 として書いてください。
          </em>{" "}
          というエラーになります。コントラクト型も <C>address</C> と書いてください。<C>function</C> や <C>error</C>{" "}
          の宣言は、関数セレクターツールへの案内とともに拒否されます。名前の大文字と小文字は区別されたままです。
        </P>
      </Section>

      <Section title="トピックでログをフィルタリングする">
        <P>
          生の JSON-RPC では、トピックを位置ごとに{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>{" "}
          に渡します。<C>null</C>{" "}
          は何にでも一致し、アドレスのトピックは 32 バイトにパディングしたアドレスです。次のフィルターは、送信者が{" "}
          <C>0xd8dA...6045</C> である Transfer ログを返します:
        </P>
        <Pre label="eth_getLogs のパラメーター">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>
          viem はトピックを自動で計算してくれます。また <C>toEventSelector</C>{" "}
          は完全な宣言も受け付け、ハッシュ化する前に正規化します:
        </P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          Solidity では、anonymous ではないイベントはそのトピックを <C>bytes32</C> 型の{" "}
          <C>Transfer.selector</C> として公開します。ethers v6 では、{" "}
          <C>id(&quot;Transfer(address,address,uint256)&quot;)</C>{" "}
          が同じハッシュを返しますが、テキストをそのままハッシュ化するため正規形が必要です。<strong>正規シグネチャ</strong>{" "}
          欄からコピーしてください。
        </P>
        <P>
          ログのデータに含まれるインデックス化されていない値をデコードするには、その型とともに{" "}
          <ToolLink id="abi-encoder" locale="ja">ABI デコーダー</ToolLink>{" "}
          に貼り付けてください。関数やエラーの 4 バイトセレクターには、{" "}
          <ToolLink id="function-selector" locale="ja">関数セレクター計算ツール</ToolLink>{" "}
          を使います。その他のツールは <PageLink href="/?category=web3" locale="ja">Web3 開発者ツール</PageLink>{" "}
          にあります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum のログにおける topic0 とは何ですか?",
      answer:
        "anonymous ではない Solidity イベントでは、topic0 は Transfer(address,address,uint256) のようなイベントの正規シグネチャの Keccak-256 ハッシュです。ログがどのイベントかを識別するため、これでログをフィルタリングできます。indexed パラメーターはその後のトピック 1 から 3 に続きます。",
    },
    {
      question: "ERC-20 の Transfer イベントのトピックは何ですか?",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef で、Transfer(address,address,uint256) の keccak256 ハッシュです。ERC-721 の Transfer も同じシグネチャと同じ topic0 を持ちますが、トークン ID をインデックス化するため、そのログのトピックは 3 つではなく 4 つになります。",
    },
    {
      question: "イベントトピックがログと一致しないのはなぜですか?",
      answer:
        "ツールが表示する正規シグネチャを確認してください。コントラクト内のイベントと異なる場合は、型が間違っています: 構造体はメンバーの型のタプルとして、コントラクト型は address として書く必要があります。自分のコードでトピックを計算する場合は、その正規文字列をそのままハッシュ化しなければなりません。event キーワード、indexed、パラメーター名、スペースはどれもハッシュを変えてしまいます。",
    },
    {
      question: "ログからインデックス化された string を読み取れないのはなぜですか?",
      answer:
        "string、bytes、配列、構造体などのインデックス化された参照型は、トピックが 32 バイトしかないため、値の Keccak-256 ハッシュとして格納されます。既知の値をハッシュ化すればログがその値と一致するかどうかは確認できますが、トピックから値を復元することはできません。",
    },
    {
      question: "anonymous イベントには topic0 がありますか?",
      answer:
        "いいえ。anonymous イベントはシグネチャのハッシュを格納しないため、すべてのトピックが indexed パラメーターになり、3 つではなく 4 つまでインデックス化できます。イベントシグネチャでフィルタリングすることはできません。",
    },
  ],
};
