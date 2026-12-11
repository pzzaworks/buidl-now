import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "メソッド ID 検索: 4 バイトのセレクターから関数シグネチャへ",
  features: [
    "4 バイトのメソッド ID を 4byte.directory で新しいタブに検索",
    "0x または 0X プレフィックスの有無、大文字小文字を問わず ID を受け付け",
    "検索前に ID がちょうど 8 文字の 16 進数かどうかをチェック",
    "ERC-20 の transfer、approve、transferFrom をワンクリックで検索できる例",
  ],
  body: (
    <>
      <Section title="4 バイトのメソッド ID を調べる">
        <P>
          メソッド ID を <strong>メソッド ID (4 バイト)</strong> フィールドに貼り付け、{" "}
          <strong>4byte.directory で検索</strong> を押します。ブラウザの新しいタブで、その ID に対する{" "}
          <Ext href="https://www.4byte.directory/">4byte.directory</Ext> の検索結果が開き、その ID に
          登録されている関数シグネチャが一覧表示されます。ツール自体は結果を取得も表示もしません。結果は
          開いたページにあります。
        </P>
        <P>
          ID は <C>0x</C> または <C>0X</C> プレフィックスの有無、大文字小文字を問わず入力でき、前後の
          空白は除去されます。ツールは常に小文字の形で検索するので、<C>0xa9059cbb</C>、<C>a9059cbb</C>、
          <C>0XA9059CBB</C> はいずれも{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C> を開きます。
          <strong>よくある例</strong> の下のボタンは、ERC-20 の <C>transfer</C>、<C>approve</C>、
          <C>transferFrom</C> の ID をフィールドに入力し、すぐに同じ検索を実行します。
          <strong>リセット</strong> はフィールドとエラーをクリアします。
        </P>
        <SubSection title="入力エラー">
          <Table
            caption="ツールが拒否する入力"
            head={["入力", "メッセージ"]}
            rows={[
              ["空のフィールド", "メソッド ID を入力してください"],
              [<C key="i">0xa9059cb</C>, "無効なメソッド ID 形式です。4 バイト（8 文字の hex）である必要があります"],
              ["calldata 全体 (8 文字を超える 16 進数)", "無効なメソッド ID 形式です。4 バイト（8 文字の hex）である必要があります"],
              [<C key="i">0x0xa9059cbb</C>, "同じメッセージ: 除去されるプレフィックスは 1 つだけ"],
              [<C key="i">transfer(address,uint256)</C>, "同じメッセージ: この方向には関数セレクターのツールを使う"],
            ]}
          />
          <P>
            トランザクションの入力データ全体をコピーした場合は、最初の 10 文字 (<C>0x</C> と 8 桁の
            16 進数) だけを残してください。
          </P>
        </SubSection>
      </Section>

      <Section title="何が誰に送信されるか">
        <P>
          入力中にページから何かが送信されることはありません。検索ボタンや例を押すと、ブラウザがアドレスに
          メソッド ID を含めて 4byte.directory を開くので、そのサイトは ID を受け取り、通常のページ読み込みと
          同じようにアクセスを確認できます。それ以外のページの情報は含まれません。
        </P>
      </Section>

      <Section title="メソッド ID の出どころ">
        <P>
          メソッド ID (関数セレクター) は、コントラクト呼び出しの calldata の最初の 4 バイトです。
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI 仕様
          </Ext>
          で定義されているとおり、関数の正規シグネチャの Keccak-256 ハッシュの先頭部分です。ハッシュは
          逆算できないため、ID からシグネチャを見つけるには、誰かがすでにハッシュ化したシグネチャの
          コレクションから探すことになります。よく見かける ID は次のとおりです。
        </P>
        <Table
          caption="よく使われる ERC-20 のメソッド ID"
          head={["メソッド ID", "シグネチャ"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          ブロックエクスプローラーはトランザクションの入力データを表示します。代わりに署名済みの生の
          トランザクションがある場合は、
          <ToolLink id="transaction-decoder" locale="ja">トランザクションデコーダー</ToolLink>{" "}
          でその data フィールドを取り出せます。
        </P>
      </Section>

      <Section title="結果の読み方: 衝突と偽のエントリー">
        <P>
          4byte.directory はユーザーが投稿する公開データベースで、4 バイトで表せる値は約 43 億通りしか
          ありません。そのため 1 つの ID に複数のシグネチャが対応することがあります。
          <C>burn(uint256)</C> と <C>collate_propagate_storage(bytes16)</C> はどちらもハッシュが{" "}
          <C>0x42966c68</C> になります。また、既知の ID に一致させて呼び出しを無害に見せるために、
          意図的に作られたシグネチャもあります。結果は候補として扱い、次の方法で確認してください。
        </P>
        <List ordered>
          <Item>
            <ToolLink id="function-selector" locale="ja">関数セレクター</ToolLink>{" "}
            の計算ツールで、候補から ID を計算し直します。
          </Item>
          <Item>
            候補のパラメーター型で引数をデコードします (次のセクション)。誤った候補では、たいていデコードに
            失敗するか、先頭にゼロバイトがあるアドレスのような意味をなさない値になります。
          </Item>
          <Item>
            コントラクトがブロックエクスプローラーで検証済みなら、データベースではなくそのソースコードや
            ABI が正解です。
          </Item>
        </List>
        <P>
          結果がなくても呼び出しが無効というわけではなく、誰もそのシグネチャを投稿していないだけです。
          また、手元にあるのがどの種類のハッシュかも確認してください。revert データは 4 バイトのエラー
          セレクターで始まり (<ToolLink id="revert-reason-decoder" locale="ja">revert 理由デコーダー</ToolLink>{" "}
          を試してください)、32 バイトのログトピックはイベントハッシュです
          (<ToolLink id="event-topic" locale="ja">イベントトピック計算</ToolLink> を参照してください)。
        </P>
      </Section>

      <Section title="シグネチャが分かったら引数をデコードする">
        <P>
          calldata は、メソッド ID の後に ABI エンコードされた引数が続いたものです。次の{" "}
          <C>transfer</C> 呼び出しを例にとります。
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          最初の 4 バイトを取り除き、残りの先頭に <C>0x</C> を付けて、
          <ToolLink id="abi-encoder" locale="ja">ABI デコーダー</ToolLink> で型 <C>address,uint256</C>{" "}
          としてデコードします。
        </P>
        <Pre label="デコード済みの値">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          メソッド ID を残したままにすると、デコーダーはすべてのワードを 4 バイトずれた位置で読み、
          エラーを出さずに意味のない値を返します。この例ではアドレス{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> と 77 桁の数値になります。
        </P>
        <P>
          コードでは、ABI があれば viem の <C>decodeFunctionData</C> が ID の照合と引数のデコードを
          一度に行います。
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          トランザクションを読み解くためのその他のツールは{" "}
          <PageLink href="/?category=web3" locale="ja">Web3 開発者ツール</PageLink> にあります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "4 バイトのメソッド ID に対応する関数はどう見つけますか?",
      answer:
        "ID (たとえば 0xa9059cbb) をツールに貼り付け、「4byte.directory で検索」を押してください。新しいタブでその ID に一致するデータベースの結果が開きます。この例では transfer(address,uint256) です。コントラクトの検証済みソースがある場合は、それと照らし合わせて一致を確認してください。",
    },
    {
      question: "1 つのメソッド ID に複数のシグネチャがあるのはなぜですか?",
      answer:
        "メソッド ID は Keccak-256 ハッシュのわずか 4 バイトなので、異なるシグネチャが衝突することがあります。またデータベースは、既知の関数を模倣するために作られたものも含め、その ID にハッシュされるシグネチャなら何でも受け付けます。burn(uint256) と collate_propagate_storage(bytes16) はどちらも 0x42966c68 になります。",
    },
    {
      question: "このツールはデータをどこかに送信しますか?",
      answer:
        "検索ボタンや例を押したときだけです。ブラウザが URL にメソッド ID を含めて 4byte.directory を開くので、そのサイトが ID を受け取ります。検証はページ上で行われ、入力中に何かが送信されることはありません。",
    },
    {
      question: "4byte.directory に一致するものがない場合は?",
      answer:
        "そのシグネチャがまだ投稿されていないだけです。ブロックエクスプローラーでコントラクトの検証済みソースや ABI を探すか、その 4 バイトが関数ではなく revert データのエラーセレクターでないかを確認するか、シグネチャを推測して、関数セレクターの計算ツールでそのセレクターと比較してください。",
    },
  ],
};
