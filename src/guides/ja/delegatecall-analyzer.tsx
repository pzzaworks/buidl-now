import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "delegatecall ストレージ衝突アナライザー",
  features: [
    "Solidity のパッキングルールに従って状態変数にスロットとオフセットを割り当て",
    "mapping、配列、構造体、enum、string、コントラクト型のサイズを算出",
    "スロットを使わない constant、immutable、transient 変数はスキップ",
    "ストレージを共有してしまうプロキシと実装の異なる変数を検出",
    "同じ位置にある変数同士の型の不一致を検出",
    "__gap 配列を検出し、予約されているスロット数を表示",
    "推奨事項つきで安全、警告、危険のいずれかを判定",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="プロキシとその実装のスロット衝突をチェックする">
        <P>
          プロキシの状態変数を<strong>プロキシコントラクトのソース (または ABI)</strong>に、実装の状態変数を<strong>実装コントラクトのソース (または ABI)</strong>に貼り付け、<strong>ストレージレイアウトを解析</strong>を押します。結果には<strong>安全性スコア</strong>、検出された競合、認識できたすべての変数のスロット、オフセット、サイズを並べた<strong>ストレージレイアウトの比較</strong>、そして推奨事項の一覧が表示されます。
        </P>
        <P>
          解析はブラウザ内で動くテキストパーサーによって行われます。ソースはコンパイルされず、どこにも送信されず、保存もされません。
        </P>
      </Section>

      <Section title="delegatecall がストレージを共有する理由">
        <P>
          <C>delegatecall</C> は、別のコントラクトのコードを呼び出し元のストレージに対して、呼び出し元の <C>msg.sender</C> と <C>msg.value</C>{" "}
          のまま実行します。プロキシはこれを使って、実装のコードをプロキシ自身の状態に対して実行します。ストレージは変数名ではなくスロット番号でアドレス指定されます。実装の最初の変数は、プロキシ自身がそこに何を保持していようと、プロキシのスロット 0 に置かれます。各変数がどのスロットに入るかは{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity のストレージレイアウトのルール
          </Ext>{" "}
          で決まります。
        </P>
        <P>
          初期のプロキシは実装アドレスを普通の変数として宣言していたので、それがスロット 0 に置かれ、実装によって上書きされていました。これがツールのチェックするケースです：
        </P>
        <Pre label="入力">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="結果">{`
安全性スコア: 危険
ストレージの競合 (3)
スロット 0  高  スロット 0 でストレージの衝突: _implementation (プロキシ) が _value (実装) と競合しています
スロット 1  高  スロット 1 でストレージの衝突: _owner (プロキシ) が _admin (実装) と競合しています
スロット 0  中  スロット 0 で型の不一致: _implementation (address) と _value (uint256)
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext>{" "}
          は、プロキシ自身のデータを 0 から遠く離れた疑似ランダムなスロットに移すことでこの問題を解決しました。標準的な EIP-1967 プロキシは普通の状態変数を宣言しないので、プロキシのフィールドは空の <C>contract Proxy {"{}"}</C>{" "}
          で構いません。<C>uint256 public total;</C> と <C>uint256[50] private __gap;</C>{" "}
          を持つ実装なら、判定は<strong>安全</strong>になり、「ストレージギャップを検出: 将来の変数用に 50 スロットが予約されています」と表示されます。
        </P>
      </Section>

      <Section title="判定の決まり方">
        <Table
          caption="各安全性スコアの条件"
          head={["安全性スコア", "条件"]}
          rows={[
            ["危険", "プロキシの変数と、それとは異なる実装の変数がストレージのバイトを共有している（高）"],
            ["警告", "同じ位置にある変数同士の型の不一致のみ（中）"],
            ["安全", "競合なし"],
          ]}
        />
        <P>
          両側で同じ変数が同じ名前、同じ型、同じスロットとオフセットで宣言されている場合、それは共有ストレージであって競合ではありません。そのため、まったく同じ 2 つのレイアウトは<strong>安全</strong>になります。<C>__gap</C>{" "}
          がなくても判定は変わりませんが、追加を勧める推奨事項が加わります。
        </P>
      </Section>

      <Section title="スロットの割り当て方">
        <P>
          ツールは貼り付けたコントラクトの状態変数を順番に読み込み、
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity のストレージレイアウトのルール
          </Ext>
          に従います。可視性キーワードの有無にかかわらず宣言は対象になりますが、関数内のローカル変数、コメント、文字列の中身は対象外です。
        </P>
        <List>
          <Item>
            値型は宣言順にパックされます。<C>bool</C> と enum は 1 バイト、<C>address</C>{" "}
            とコントラクト型やインターフェース型は 20 バイト、<C>uintN</C> は N/8 バイト、<C>bytesN</C>{" "}
            は N バイト、ユーザー定義値型は元になる型のサイズを取ります。現在のスロットの残りに収まらない変数は次のスロットから始まるので、<C>uint128 a; uint128 b;</C>{" "}
            はスロット 0 をオフセット 0 と 16 で共有します。
          </Item>
          <Item>
            mapping、動的配列、<C>string</C>、<C>bytes</C> はスロットを 1 つまるごと使います。
          </Item>
          <Item>
            構造体と固定長配列は新しいスロットから始まってスロット単位で領域を占め、その後の変数も新しいスロットから始まります。そのため、スロット 2 にある <C>bool public paused;</C>{" "}
            の後の <C>uint256[49] private __gap</C>{" "}
            はスロット 3 から始まり、「ストレージギャップを検出: 将来の変数用に 49 スロットが予約されています」と表示されます。
          </Item>
          <Item>
            <C>constant</C>、<C>immutable</C>、<C>transient</C>{" "}
            の変数はストレージスロットを使わないので、一覧から除外されます。
          </Item>
        </List>
        <P>
          認識できた宣言については、スロットは solc が出力するレイアウトと一致します。サイズがわかるように、構造体、enum、<C>type ... is ...</C>{" "}
          の定義は変数と一緒に貼り付けてください。貼り付けた内容で定義されていない型名は、コントラクト型またはインターフェース型（20 バイト）として扱われます。import は追跡されないので、基底コントラクトを継承順に先に貼り付けてください。
        </P>
        <P>
          <C>Checkpoints.Trace224 private _history;</C>{" "}
          のようなライブラリの構造体、関数型の変数、長さが数値でも貼り付けた内容の定数でもない配列など、サイズを算出できない宣言は、レイアウトの下に「配置できませんでした: _history。サイズが不明なため、それ以降のスロットは正しくない可能性があります。」と表示されます。ABI にはストレージの情報が含まれないので、ABI を貼り付けた側には「ストレージ変数なし」と表示されます。
        </P>
        <P>
          確実なレイアウトが必要ならコンパイラーに確認しましょう。Foundry の <C>forge inspect MyContract storageLayout</C>{" "}
          や solc の <C>storageLayout</C>{" "}
          出力選択を使うと、すべての変数がスロット、オフセット、型とともに一覧表示されます。
        </P>
      </Section>

      <Section title="実装のバージョン間のアップグレード">
        <P>
          実装のあるバージョンをプロキシのフィールドに、次のバージョンを実装のフィールドに貼り付けることもできます。同じ位置にとどまる変数は共有されるので、まったく同じレイアウトは<strong>安全</strong>になります。既存の変数の前に変数を挿入すると、既存の変数がずれます。<C>address public owner;</C> と <C>uint256 public total;</C>{" "}
          の上に <C>uint256 public fee;</C>{" "}
          を追加すると、ツールは<strong>危険</strong>と判定し、「スロット 0 でストレージの衝突: owner (プロキシ) が fee (実装) と競合しています」と表示します。同じ位置で名前を変えただけの変数も衝突として報告されるので、そうした変数は手動で確認してください。
        </P>
        <P>アップグレードでのルールは次のとおりです：</P>
        <List>
          <Item>既存の変数はすべて同じ順番、同じ型のまま残す。</Item>
          <Item>新しい変数は既存の変数の後にだけ追加するか、ギャップから切り出す。</Item>
          <Item>
            変数を追加したら、それが使うスロットの分だけ <C>__gap</C>{" "}
            を縮め、後続の変数のスロットが変わらないようにする。
          </Item>
        </List>
        <P>
          OpenZeppelin の{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            アップグレード可能なコントラクトの書き方ガイド
          </Ext>{" "}
          がこれらのルールを解説しており、同社の upgrades プラグインはバージョン間でコンパイル済みのレイアウトを比較します。新しいコントラクトでは、
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext>{" "}
          の名前空間付きストレージを使って、順序に依存するレイアウトを完全に避けることもよくあります。特定の変数や mapping のエントリがどこに置かれるかを計算するには<ToolLink id="contract-storage-slot" locale="ja">コントラクトストレージスロット計算</ToolLink>を使ってください。デプロイ済みのプロキシがどの実装を指しているかを確認するには<ToolLink id="proxy-implementation-checker" locale="ja">プロキシ実装チェッカー</ToolLink>を使い、アップグレード後は新旧の実装の
          <ToolLink id="bytecode-differ" locale="ja">バイトコードを比較</ToolLink>
          しましょう。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "プロキシコントラクトにおけるストレージの衝突とは何ですか?",
      answer:
        "プロキシは delegatecall で実装のコードを実行するので、両者はプロキシのストレージを使います。プロキシが自身の変数を実装も使うスロットに置いていると、一方の書き込みがもう一方を上書きしてしまいます。EIP-1967 はプロキシのデータを疑似ランダムなスロットに置くことでこれを回避しています。",
    },
    {
      question: "delegatecall アナライザーは何をチェックしますか?",
      answer:
        "貼り付けた両方のソースの状態変数を読み込み、Solidity のレイアウトルールでスロットとオフセットを割り当てたうえで、ストレージを共有している異なる変数、同じ位置での型の不一致、そして実装に __gap 配列があるかどうかを報告します。",
    },
    {
      question: "実装の 2 つのバージョンの比較にも使えますか?",
      answer:
        "はい、最初のチェックとして使えます。古いバージョンをプロキシのフィールドに、新しいバージョンを実装のフィールドに貼り付けてください。名前、型、位置が変わらない変数は共有とみなされて検出されず、挿入されたり順番が入れ替わったりした変数は衝突として表示されます。名前を変えた変数も検出されること、また継承したコントラクトは貼り付ける必要があることから、forge inspect や OpenZeppelin の upgrades プラグインで確認してください。",
    },
    {
      question: "一部の変数が結果に表示されないのはなぜですか?",
      answer:
        "constant、immutable、transient の変数はストレージスロットを使わないので、意図的に除外しています。ライブラリの構造体のようにサイズが不明な宣言は、配置できなかったものとして一覧表示されます。継承したコントラクトは追跡されないので、基底コントラクトを先に貼り付けてください。",
    },
    {
      question: "ストレージギャップとは何ですか?",
      answer:
        "基底コントラクトの末尾に置く uint256[50] private __gap のような固定長配列です。スロットを予約しておくことで、後のバージョンで変数を追加しても、そのコントラクトを継承するコントラクトのストレージがずれないようにします。変数を追加したら、追加したスロット数だけギャップを縮めます。",
    },
  ],
};
