import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Usual cause and fix for each panic code. The codes and their meaning come from
// the tool's own list (panicCodes, copied from the Solidity docs), so the table
// and the decoder cannot drift apart; src/lib/__tests__/revert-reason-guide.test.ts
// checks that list against the docs.
// The meanings are the tool's Japanese catalog strings (toolUI.revert-reason-decoder.panicDescriptions).
const panicMeanings: Record<number, string> = {
  0x00: "コンパイラが挿入する汎用 panic",
  0x01: "false となる条件で assert が呼び出されました",
  0x11: "unchecked ブロック外での算術オーバーフローまたはアンダーフロー",
  0x12: "ゼロによる除算または剰余演算",
  0x21: "大きすぎる値または負の値の enum 型への変換",
  0x22: "不正にエンコードされたストレージのバイト配列へのアクセス",
  0x31: "空の配列に対する .pop()",
  0x32: "配列、bytesN、または配列スライスのインデックスが範囲外または負です",
  0x41: "メモリの割り当てが多すぎるか、配列が大きすぎます",
  0x51: "ゼロ初期化された internal 関数型変数の呼び出し",
};

const panicFixes: Record<number, string> = {
  0x00: "まれです。より具体的なコードを持たないチェックをコンパイラが挿入しています。コンパイラのバージョンと、その既知のバグの一覧を確認してください。",
  0x01: "assert で表明した不変条件が崩れています。その assert と、それを崩す状態や入力を見つけてください。ユーザー入力の検証には require かカスタムエラーを使ってください。",
  0x11: "減算がゼロを下回ったか、合計が型の最大値を超えました。たとえば残高からそれより大きな額を引いた場合や、uint8 のカウンターが 255 を超えた場合です。計算の前に金額を確認し、わかりやすいエラーで revert してください。",
  0x12: "総供給量、価格、シェア数などの除数がゼロです。除算の前に分母をチェックしてください。",
  0x21: "enum の範囲外の整数が enum に変換されました。変換の前に値を検証してください。",
  0x22: "インラインアセンブリやストレージレイアウトの衝突など、通常の Solidity コード以外からストレージが書き込まれました。",
  0x31: "空の配列に対して pop() が呼び出されました。先に長さを確認してください。",
  0x32: "インデックスが配列の末尾を超えています。ループの境界の 1 つずれや、入力から取ったインデックスが原因であることが多いです。i < array.length を確認してください。",
  0x41: "巨大な n を使った new uint256[](n) のように、入力から配列のサイズを決めています。サイズに上限を設けてください。",
  0x51: "internal 関数ポインターが代入される前に呼び出されました。呼び出す前に代入してください。",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code] ?? description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "revert 理由デコーダー",
  features: [
    "Error(string) の revert メッセージをデコード（ASCII 以外のテキストにも対応）",
    "0x11 のオーバーフローなど、Solidity の Panic(uint256) コードに名前を付けて表示",
    "貼り付けたシグネチャや JSON ABI からカスタムエラーとその引数をデコード",
    "空の revert データを報告",
    "失敗したトランザクションのハッシュを、自分の RPC URL 経由の eth_call で再実行",
    "セレクターと生の revert データを表示",
  ],
  body: (
    <>
      <Section title="revert データや失敗したトランザクションをデコードする">
        <P>デコーダーには 2 つのモードがあります。</P>
        <List ordered>
          <Item>
            <strong>revert データ (Hex)</strong>：失敗した <C>eth_call</C>、ウォレットのエラー、テストの実行から得た hex を貼り付け、<strong>revert データをデコード</strong> を押します。スペースや改行は無視されます。デコードはネットワークリクエストなしにブラウザ内で行われます。
          </Item>
          <Item>
            <strong>トランザクションハッシュ</strong>：失敗したトランザクションのハッシュと、そのチェーンの RPC URL を貼り付けて、<strong>取得してデコード</strong> を押します。ブラウザは <C>eth_getTransactionReceipt</C>、続いて <C>eth_getTransactionByHash</C> を呼び出し、<C>eth_call</C> でトランザクションを再実行して revert データを取得します。これらのリクエストはブラウザから入力した RPC URL へ直接送られるため、そのプロバイダーにはハッシュが見えます。
          </Item>
        </List>
        <P>
          結果にはエラーとそのセレクターが表示されます。<C>Error(string)</C> ならそのメッセージ、<C>Panic(uint256)</C> ならコードとその意味、あるいはカスタムエラーです。任意の <strong>エラーシグネチャまたは ABI</strong> 欄には、カスタムエラーのシグネチャを 1 行に 1 つずつ（<C>error InsufficientBalance(uint256 available, uint256 required)</C>）、または JSON ABI や Foundry/Hardhat のビルド成果物を入力でき、カスタムエラーを引数付きでデコードします。空の revert データは、理由なしの revert として報告されます。ほかのコントラクト用ツールは <PageLink href="/?category=web3" locale="ja">Web3 ツール</PageLink> のカテゴリーにあります。
        </P>
      </Section>

      <Section title="revert データの構造">
        <P>
          revert データは calldata と同じレイアウトです。先頭 4 バイトがセレクター（エラーのシグネチャの keccak256 ハッシュの先頭 4 バイト）で、残りが ABI エンコードされた引数です。次は{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            Solidity のドキュメント
          </Ext>
          にある例 <C>revert(&quot;Not enough Ether provided.&quot;)</C> を、各部分に分けたものです。
        </P>
        <Pre label="Error(string) の revert データ">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          これをツールに貼り付けると、メッセージ <C>Not enough Ether provided.</C> が返ってきます。デコーダーは長さのフィールドを読み取るので、ASCII 以外のメッセージもそのまま得られます。
        </P>
        <SubSection title={'0x08c379a0：require と revert("...") による Error(string)'}>
          <P>
            <C>0x08c379a0</C> は <C>bytes4(keccak256(&quot;Error(string)&quot;))</C> です。Solidity は <C>require(condition, &quot;message&quot;)</C> と <C>revert(&quot;message&quot;)</C> でこれを返します。このセレクターが見えたら、理由はコントラクトの作者が書いた単純な文字列です。
          </P>
        </SubSection>
        <SubSection title="0x4e487b71：assert とチェック付き算術による Panic(uint256)">
          <P>
            <C>0x4e487b71</C> は <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C> です。コンパイラは、失敗した <C>assert</C> の呼び出しや、オーバーフロー、ゼロ除算、範囲外のインデックスなどの実行時チェックに対してこれを挿入します。唯一の引数はコードです。オーバーフローは次のようになり、コード <C>0x11</C> にデコードされます。
          </P>
          <Pre label="Panic(uint256) の revert データ">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="それ以外のセレクター：カスタムエラー">
          <P>
            Solidity 0.8.4 以降、コントラクトは <C>error InsufficientBalance(uint256 available, uint256 required)</C> のようなエラーを宣言し、<C>revert InsufficientBalance(100, 250)</C> のように使えます。データはそのエラー自身のセレクターで始まります。空のデータ（<C>0x</C>）は、引数なしの <C>revert()</C>、メッセージなしの <C>require(condition)</C>、またはデータをまったく返さない失敗を意味します。
          </P>
        </SubSection>
      </Section>

      <Section title="Solidity の panic コード">
        <P>
          Solidity のドキュメントにある完全な一覧で、デコーダーが使うものと同じです。よくある原因と対処法を添えています。
        </P>
        <Table
          caption="Solidity の Panic(uint256) コード"
          head={["コード", "意味", "よくある原因と対処法"]}
          rows={panicRows}
        />
        <P>
          Solidity 0.8.0 以降、算術はデフォルトでチェックされるため、最もよく目にする panic は <C>0x11</C> です。0.8.0 より前は、失敗した <C>assert</C> は代わりに invalid オペコードを使い、残りの gas をすべて消費してデータを返しませんでした。
        </P>
      </Section>

      <Section title="カスタムエラーのデコード">
        <P>
          カスタムエラーのセレクターは、その正規のシグネチャ（名前とパラメーターの型だけで、パラメーター名やスペースは含まない）の keccak256 ハッシュの先頭 4 バイトです。<C>InsufficientBalance(uint256,uint256)</C> なら <C>0xcf479181</C> で、<C>InsufficientBalance(100, 250)</C> の revert は次のようになります。
        </P>
        <Pre label="カスタムエラーの revert データ">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          シグネチャがなければ、ツールは「カスタムエラー」とセレクター <C>0xcf479181</C> を報告することしかできません。シグネチャのデータベースには問い合わせません。任意の欄に <C>error InsufficientBalance(uint256 available, uint256 required)</C> かコントラクトの ABI を貼り付けると、同じデータが <C>available: 100</C> と <C>required: 250</C> を持つ <C>InsufficientBalance</C> にデコードされます。
        </P>
        <P>ABI がない場合は次の方法があります。</P>
        <List>
          <Item>
            ブロックエクスプローラーでコントラクトの検証済みソースを確認し、エラーの宣言をコピーします。
          </Item>
          <Item>
            シグネチャを推測し、<ToolLink id="function-selector" locale="ja">カスタムエラーのセレクターを計算</ToolLink> して一致するかを確かめます。セレクターの計算式は関数の場合と同じです。
          </Item>
          <Item>
            公開されているシグネチャのデータベースで <ToolLink id="method-id-finder" locale="ja">4 バイトのセレクターを検索</ToolLink> します。一致するとは限らず、4 バイトは衝突することもあるので、結果を確認してください。
          </Item>
          <Item>
            パラメーターの型がわかれば、<ToolLink id="abi-encoder" locale="ja">エラーの引数を ABI デコード</ToolLink> することもできます。先頭 4 バイトを取り除いて、残りをデコードしてください。
          </Item>
        </List>
      </Section>

      <Section title="トランザクションハッシュから revert 理由を得る">
        <P>
          マイニングされたトランザクションは revert データを保持しません。レシートには <C>status: 0x0</C> が記録されるだけです。理由を取り戻すため、ツールはトランザクションの <C>from</C>、<C>to</C>、入力、value、gas を使い、マイニングされたブロックの 1 つ前のブロックの状態で <C>eth_call</C> によってトランザクションを再実行し、ノードが返したエラーをデコードします。結果には、どのブロックの状態を使ったかが表示されます。成功したトランザクションは、そのように報告されます。
        </P>
        <P>再実行はシミュレーションなので、実際に起きたこととは異なる場合があります。</P>
        <List>
          <Item>
            再実行は同じブロックのすべてのトランザクションより前の状態で行われます。そのブロック内の先行するトランザクションが失敗の原因だった場合（価格が動いた、nonce が使われた、残高が使われたなど）、再実行は成功することがあります。その場合、ツールは再実行が revert しなかったことを伝えます。
          </Item>
          <Item>
            プロバイダーによっては、<C>eth_call</C> からエラーデータを返さず、「execution reverted」としか返さないものがあります。ツールはプロバイダーのメッセージを表示します。
          </Item>
          <Item>
            古いブロックにはアーカイブノードが必要です。多くの RPC エンドポイントは最近の状態しか保持しておらず、古いブロック番号での呼び出しを拒否します。
          </Item>
          <Item>
            gas 切れで失敗したトランザクションは revert データなしで失敗するため、デコードするものがありません。
          </Item>
        </List>
        <P>
          再実行で失敗が再現しない場合は、実際の実行のトレースのほうが信頼できます。<C>debug_traceTransaction</C> を使って <ToolLink id="trace-visualizer" locale="ja">失敗したトランザクションをトレース</ToolLink> し、どの内部呼び出しが revert したかを確認してください。署名済みの生のトランザクションがあれば、<ToolLink id="transaction-decoder" locale="ja">生のトランザクションをデコード</ToolLink> してフィールドを確認することもできます。
        </P>
      </Section>

      <Section title="コードで revert データを得る">
        <P>
          <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext> では、呼び出しをシミュレートし、エラーチェーンをたどって <C>ContractFunctionRevertedError</C> を見つけます。カスタムエラーを ABI に含めておけば viem がデコードします。<C>Error(string)</C> と <C>Panic(uint256)</C> は列挙しなくても解釈されます。
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext> では、失敗した呼び出しは <C>CallExceptionError</C> を投げます。<C>isCallException(err)</C> で確認してから、<C>err.data</C>（生の revert データ）、<C>err.reason</C>、<C>err.revert</C>（ethers がデコードできた場合の名前、シグネチャ、引数）を読み取ります。独自のエラーについては、<C>contract.interface.parseError(err.data)</C> が <C>ErrorDescription</C> を返し、ABI 内のどのエラーにも一致しない場合は <C>null</C> を返します。
        </P>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> では、<C>cast decode-error</C> がエラーデータをデコードします。シグネチャは <C>--sig</C> で渡します。渡さない場合は、ローカルのキャッシュと公開のシグネチャデータベースを試します。<C>cast run</C> はマイニング済みのトランザクションをローカルで再実行し、そのトレースを表示します。
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "エラーデータから revert 理由をデコードするにはどうすればよいですか?",
      answer:
        "先頭 4 バイトを見てください。0x08c379a0 は Error(string) で、残りは ABI エンコードされたメッセージです。0x4e487b71 はコードを持つ Panic(uint256) です。それ以外はカスタムエラーで、そのシグネチャか ABI が必要です。上のデコーダーに hex を貼り付けると、メッセージ、panic の意味、デコードされたカスタムエラーが得られます。",
    },
    {
      question: "0x08c379a0 はどういう意味ですか?",
      answer:
        "Error(string) のセレクターで、keccak256(\"Error(string)\") の先頭 4 バイトです。Solidity は require(condition, \"message\") と revert(\"message\") でこれを返し、その後に ABI エンコードされたメッセージ（オフセット、長さ、UTF-8 のバイト列）が続きます。",
    },
    {
      question: "Solidity の panic コード 0x11 とは何ですか?",
      answer:
        "Panic(0x11) は、unchecked ブロックの外で算術演算がオーバーフローまたはアンダーフローしたことを意味します。たとえば残高からそれより大きな額を引いた場合です。Solidity 0.8.0 以降、算術はデフォルトでチェックされるため、値が一周する代わりにトランザクションが revert します。関係する値を確認し、計算の前にわかりやすいエラーで revert してください。",
    },
    {
      question: "失敗したトランザクションの revert 理由はどうやって得られますか?",
      answer:
        "レシートには revert データが保存されないため、トランザクションを再実行する必要があります。デコーダーのトランザクションモードにハッシュと RPC URL を貼り付けると、1 つ前のブロックの状態で eth_call により呼び出しを再実行し、結果をデコードします。失敗が同じブロック内の先行するトランザクションに依存していた場合は、代わりにトレース（debug_traceTransaction または cast run）を使ってください。",
    },
    {
      question: "Solidity のカスタムエラーはどうやってデコードしますか?",
      answer:
        "エラーのシグネチャが必要です。たとえば error InsufficientBalance(uint256 available, uint256 required) のようなシグネチャか、コントラクトの ABI を任意の欄に貼り付けると、デコーダーはエラー名とその引数を表示します。それがなければ 4 バイトのセレクターしか得られませんが、シグネチャのデータベースで検索したり、検証済みのソースと照合したりできます。",
    },
    {
      question: "'execution reverted' に理由が表示されないのはなぜですか?",
      answer:
        "コントラクトがデータなしで revert した可能性があります。revert()、メッセージなしの require(condition)、gas 切れによる失敗、古いコンパイラでの invalid オペコードなどです。また、RPC プロバイダーによっては eth_call のレスポンスからエラーデータを取り除くものもあります。別のプロバイダーを試すか、トランザクションをトレースしてどの呼び出しが失敗したかを確認してください。",
    },
  ],
};
