import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "トランザクショントレースビジュアライザー",
  features: [
    "callTracer の JSON を貼り付けるか、トランザクションハッシュからトレースを取得",
    "CALL、DELEGATECALL、STATICCALL、CREATE、CREATE2 のフレームを含む折りたたみ可能な呼び出しツリー",
    "フレームごとに関数セレクター、gas 使用量と gas 上限、値、エラーを表示",
    "失敗したフレームには「失敗」の印を表示",
    "ETH 建ての値、総呼び出し数、最大呼び出し深度、トランザクションの実行 gas",
    "アドレス、入力データ、出力データをコピー",
  ],
  body: (
    <>
      <Section title="呼び出しトレースを可視化する">
        <P>
          <strong>入力方法</strong> で、手元にあるトレースを貼り付けるなら <strong>トレース JSON</strong>{" "}
          を、トレースを取得するなら <strong>トランザクションハッシュ</strong>{" "}
          を選びます。JSON モードでは、<C>callTracer</C>{" "}
          トレースの結果を貼り付けて <strong>解析して可視化</strong>{" "}
          を押します。ハッシュモードでは、ハッシュと、<C>debug_traceTransaction</C>{" "}
          に応答するノードの RPC URL を入力してから <strong>取得して可視化</strong>{" "}
          を押します。ツールは次のリクエストを送信します:
        </P>
        <Pre label="JSON-RPC リクエスト">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          結果は呼び出しフレームごとに 1 つのボックスを持つツリーで、最初はすべて展開されています。子を持つフレームをクリックすると折りたたみ・展開できます。ツリーの上にある{" "}
          <strong>更新</strong>{" "}
          を押すと、どちらの入力モードでもすべてのフレームが再び展開されます。各ボックスには、呼び出しの種類、関数セレクターとしての入力の最初の 4 バイト、コピーボタン付きの短縮された{" "}
          <strong>送信元:</strong> と <strong>宛先:</strong>{" "}
          のアドレス、10 進数の gas 使用量 / gas 上限としての <strong>ガス:</strong>、ゼロでない場合は ETH 建ての値 (カーソルを合わせると生の16進数の wei が表示されます)、入力データと出力データが表示されます。<C>error</C>{" "}
          フィールドを持つフレームは赤くなり、<strong>失敗</strong> バッジが付いて、エラーテキストが表示されます。
        </P>
      </Section>

      <Section title="callTracer の形式">
        <P>
          Geth に組み込まれている{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          は、呼び出しフレームごとに 1 つのオブジェクトを返し、ネストしたフレームは <C>calls</C>{" "}
          に入ります。数値は16進文字列です。<C>callTracer</C>{" "}
          を実装している他のクライアントやプロバイダーも同じ形を返します。3 つのネストしたフレームを持つ短縮例:
        </P>
        <Pre label="callTracer の出力 (短縮版)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="ツリー内の呼び出しの種類"
          head={["種類", "意味"]}
          rows={[
            [<C key="t">CALL</C>, "通常の呼び出し。ターゲットのコードをターゲットのストレージで実行し、ETH を送ることができる"],
            [<C key="t">STATICCALL</C>, "読み取り専用の呼び出し。その中での状態変更はすべてリバートする"],
            [<C key="t">DELEGATECALL</C>, "ターゲットのコードを呼び出し元のストレージで、呼び出し元の msg.sender と msg.value を使って実行する"],
            [<C key="t">CREATE / CREATE2</C>, "コントラクトのデプロイ。to のアドレスが新しいコントラクト"],
          ]}
        />
        <P>
          このサンプルでは、ルートのボックスに <C>0xa9059cbb</C>、<C>ガス: 50000 / 200000</C>、{" "}
          <C>値: 1 ETH</C> と表示されます。16進数の wei 量 <C>0xde0b6b3a7640000</C>{" "}
          は丸めなしで正確に変換されるので、非常に大きな量や非常に小さな量でもすべての桁が保たれます。他の単位には{" "}
          <ToolLink id="eth-unit-converter" locale="ja">Ether 単位変換</ToolLink>{" "}
          を使ってください。セレクターの名前を知るには{" "}
          <ToolLink id="method-id-finder" locale="ja">メソッド ID 検索</ToolLink>{" "}
          で調べ、引数を読むには最初の 4 バイトより後の入力を{" "}
          <ToolLink id="abi-encoder" locale="ja">ABI デコーダー</ToolLink> でデコードします。
        </P>
      </Section>

      <Section title="統計を正しく読む">
        <P>
          ツリーの上には 3 つの数値があります。サンプルのトレースでは次のとおりです:
        </P>
        <Table
          caption="サンプルのトレースの統計"
          head={["統計", "値", "計算方法"]}
          rows={[
            ["総呼び出し数", "4", "ルートを含むすべてのフレーム"],
            ["最大深度", "2", "最も深いフレームのネストの深さ。ルートは深さ 0"],
            ["総ガス", "50,000", "ルートフレームの gasUsed"],
          ]}
        />
        <P>
          総ガスはルートフレームの <C>gasUsed</C>{" "}
          で、トランザクション全体で使われた gas です。フレームの <C>gasUsed</C>{" "}
          にはそのフレームが行った呼び出しの gas がすでに含まれているので、ツールはネストしたフレームを再度加算しません: ここで合計すると 50000 + 2600 + 10000 + 5000 となり、ネストした gas を二重に数えてしまいます。Geth では、ルートの値はレシートの{" "}
          <C>gasUsed</C>{" "}
          です。ネストした 1 つの呼び出しのコストを知るには、そのボックスの <strong>ガス:</strong>{" "}
          行を見てください。
        </P>
      </Section>

      <Section title="よくある問題">
        <List>
          <Item>
            <strong>メソッドが存在しない。</strong> 多くの公開 RPC エンドポイントは{" "}
            <C>debug</C> 名前空間を無効にしています。ノードのメッセージは <C>RPC エラー:</C>{" "}
            の後に表示されます。トレースを提供しているプロバイダーか、ローカルノードや Anvil のフォークを使ってください。古いトランザクションのトレースには、アーカイブノードか、それを再実行できるノードが必要です。
          </Item>
          <Item>
            <strong>ネットワークエラーで取得に失敗する。</strong>{" "}
            リクエストはブラウザーから送られるので、RPC はクロスオリジンリクエストを許可している必要があります。ローカルノードでは CORS を有効にする必要があることがよくあります。
          </Item>
          <Item>
            <strong>トレーサーの間違い。</strong> 貼り付けるのは <C>callTracer</C>{" "}
            の出力だけにしてください。デフォルトの struct logger (オペコード単位) や <C>prestateTracer</C>{" "}
            は形が異なり、空のツリーや壊れたツリーになります。
          </Item>
          <Item>
            <strong>無効な JSON。</strong> ブラウザーのパーサーのメッセージが{" "}
            <C>エラー:</C> の後に表示されます。JSON-RPC のレスポンス全体ではなく、<C>result</C>{" "}
            オブジェクトを貼り付けてください。
          </Item>
          <Item>
            <strong>revert 理由がデコードされない。</strong> 失敗したフレームには、{" "}
            <C>execution reverted</C> のようなトレーサーの <C>error</C>{" "}
            テキストが表示されます。メッセージやカスタムエラーを読むには、その <strong>出力:</strong> を{" "}
            <ToolLink id="revert-reason-decoder" locale="ja">revert 理由デコーダー</ToolLink>{" "}
            にコピーしてください。
          </Item>
        </List>
      </Section>

      <Section title="プライバシー">
        <P>
          トレース JSON モードではすべてがブラウザー内で動作し、何も送信されません。トランザクションハッシュモードでは、ブラウザーがハッシュを含む{" "}
          <C>debug_traceTransaction</C>{" "}
          を入力した RPC URL に直接送るので、そのプロバイダーにはどのトランザクションをトレースしたかがわかります。Buidl Now! のサーバーは一切関与しません。トレースで見つけた{" "}
          <C>DELEGATECALL</C> については、{" "}
          <ToolLink id="delegatecall-analyzer" locale="ja">delegatecall アナライザー</ToolLink>{" "}
          でストレージレイアウトを確認できます。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "トランザクションのトレースはどうやって取得しますか?",
      answer:
        "debug 名前空間を公開しているノードで、トランザクションハッシュと {\"tracer\":\"callTracer\"} を指定して debug_traceTransaction を呼び出します。たとえば cast rpc や curl を使います。結果のオブジェクトをツールに貼り付けるか、トランザクションハッシュモードでツールにリクエストさせてください。",
    },
    {
      question: "RPC で debug_traceTransaction が使えないと言われるのはなぜですか?",
      answer:
        "トレースは負荷が高いため、多くの公開エンドポイントは debug 名前空間を無効にしています。トレースを含むプロバイダーのプランを使うか、debug を有効にした自分のノードを動かすか、ローカルのフォークでトレースしてください。古いトランザクションには、アーカイブノードか過去のブロックを再実行できるノードも必要です。",
    },
    {
      question: "総ガスはトランザクションが使った gas ですか?",
      answer:
        "はい。総ガスはルートフレームの gasUsed で、すでにネストしたすべての呼び出しの gas を含んでいるため、ネストした gas が二重に数えられることはありません。Geth ではレシートの gasUsed と等しくなります。各ボックスのガス行には、その呼び出しとその子が使った gas が表示されます。",
    },
    {
      question: "赤い「失敗」のフレームは何を意味しますか?",
      answer:
        "callTracer がそのフレームに execution reverted や out of gas などのエラーを付けたことを意味します。内部の呼び出しが失敗しても、トランザクション全体が失敗するとは限りません: 呼び出し元がそれを捕捉して処理を続けることができます。ルートフレームにも失敗の印が付いているかどうかを確認してください。",
    },
  ],
};
