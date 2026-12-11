import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Solidity 関数セレクター計算ツール",
  features: [
    "シグネチャや完全な Solidity の宣言から 4 バイトの関数セレクターを算出",
    "ハッシュ化された正規シグネチャを表示",
    "入力と同時に更新され、変換ボタンで再計算も可能",
    "解析できない入力や構造体名にはわかりやすいエラーを表示",
    "同じ計算式を使うカスタムエラーのシグネチャにも対応",
    "タプル（構造体）と配列のパラメーター型に対応",
    "ワンクリックでセレクターをコピー",
  ],
  body: (
    <>
      <Section title="関数セレクターを計算する">
        <P>
          <C>transfer(address,uint256)</C>{" "}
          のような関数シグネチャを入力するか、<C>function transfer(address to, uint256 amount) external returns (bool)</C>{" "}
          のような完全な宣言を<strong>関数</strong>フィールドに貼り付けます。入力に合わせて、<strong>正規シグネチャ</strong>フィールドにはハッシュ化される正確な文字列（ここでは <C>transfer(address,uint256)</C>）が、<strong>関数セレクター (4 byte エンコード)</strong>{" "}
          フィールドにはセレクター <C>0xa9059cbb</C>{" "}
          が表示されます。どちらにもコピーボタンがあります。<strong>変換</strong>を押すと現在の入力で再計算し、<strong>リセット</strong>を押すとすべて消去されます。
        </P>
        <P>
          解析できない入力では、セレクターの代わりにエラーが表示されます。<C>transfer</C>{" "}
          のような名前だけを入力すると、
          <em>
            有効な関数シグネチャではありません。transfer(address,uint256) や function transfer(address to, uint256 amount) の形式で入力してください。
          </em>{" "}
          と表示されます。シグネチャは{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem の parseAbiItem</Ext>{" "}
          で解析され、ブラウザ内で <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext>{" "}
          によってハッシュ化されます。ネットワーク経由で送信されるものは何もありません。
        </P>
      </Section>

      <Section title="セレクターの計算方法">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI 仕様
          </Ext>{" "}
          では、セレクターを関数の正規シグネチャの Keccak-256 ハッシュの先頭 4 バイトと定義しています。正規シグネチャとは、関数名と、カンマで区切ったパラメーター型のリストを括弧で囲んだもので、スペースは含みません。戻り値の型は含まれません。
        </P>
        <Pre label="セレクター">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>ツールで計算した、よく使われる ERC-20 と ERC-721 の関数のセレクター：</P>
        <Table
          caption="よく使われる関数セレクター"
          head={["シグネチャ", "セレクター"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          同じ計算式でカスタムエラーのセレクターも得られます。<C>InsufficientBalance(uint256,uint256)</C>{" "}
          は <C>0xcf479181</C> で、<C>require(cond, &quot;message&quot;)</C>{" "}
          が使う組み込みの <C>Error(string)</C> は <C>0x08c379a0</C>{" "}
          です。イベントは異なります。イベントのトピックは 32 バイトのハッシュ全体で、
          <ToolLink id="event-topic" locale="ja">イベントトピック計算</ToolLink>
          で求められます。
        </P>
      </Section>

      <Section title="宣言は正規シグネチャに変換される">
        <P>
          宣言をそのままのテキストとしてハッシュ化すると、正しそうに見えて実は間違ったセレクターになります。フィールドのプレースホルダーでもある <C>function ownerOf(uint256 tokenId)</C>{" "}
          というテキストをハッシュ化すると <C>0xa761a7bb</C> になり、ERC-721 の <C>0x6352211e</C>{" "}
          にはなりません。そのため、ツールは入力を解析し、正規シグネチャを組み立て直してからハッシュ化します。以下の入力はどれも正しいセレクターになります：
        </P>
        <Table
          caption="入力、正規シグネチャ、ツールが返すセレクター"
          head={["入力", "正規シグネチャ", "セレクター"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="パーサーがすること、しないこと">
          <List>
            <Item>
              <C>function</C> や <C>error</C> のキーワード、パラメーター名、<C>memory</C>/<C>calldata</C>、<C>payable</C>、可視性、ミュータビリティ、<C>returns (...)</C>、スペース、末尾のセミコロンを取り除きます。キーワードがない場合、入力は関数として読み取られます。
            </Item>
            <Item>
              <C>uint</C> を <C>uint256</C> に、<C>int</C> を <C>int256</C> に展開します。
            </Item>
            <Item>
              インラインのタプルにも対応しています。<C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              は <C>batch((address,address,uint256,bytes)[])</C> になり、セレクターは <C>0xc16ae7a4</C>{" "}
              です。
            </Item>
            <Item>
              型の定義は参照できません。<C>function deposit(Order order)</C>{" "}
              のように構造体を名前で書くと、
              <em>
                不明な型「Order」です。構造体は (address,uint256) のようにメンバーの型のタプルとして、enum は uint8 として書いてください。
              </em>{" "}
              と表示されます。同様に、コントラクト型やインターフェース型は <C>address</C>{" "}
              として、ユーザー定義値型は元になる型として書いてください。
            </Item>
            <Item>
              イベントはトピックが 32 バイトのハッシュ全体なので拒否されます。コンストラクター、<C>fallback</C>、<C>receive</C>{" "}
              はセレクターを持たないので拒否されます。
            </Item>
            <Item>
              名前の大文字と小文字は区別されます。<C>Transfer(address,uint256)</C> は <C>0x69ca02dd</C>{" "}
              で、<C>0xa9059cbb</C> ではありません。
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="calldata の中のセレクター">
        <P>
          コントラクト呼び出しの calldata は、セレクターの後に ABI エンコードされた引数が続いたものです。
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C>{" "}
          の場合、<ToolLink id="abi-encoder" locale="ja">ABI エンコーダー/デコーダー</ToolLink>で（型 <C>address,uint256</C> として）エンコードした引数が <C>0xa9059cbb</C>{" "}
          の後ろに付きます：
        </P>
        <Pre label="transfer の calldata">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          逆方向、つまり未知の calldata の先頭 4 バイトからシグネチャを求めるには、ハッシュは逆算できないので、既知のシグネチャのデータベースが必要です。
          <ToolLink id="method-id-finder" locale="ja">スマートコントラクトメソッド ID 検索</ToolLink>を使うと、4byte.directory でその検索を開けます。
        </P>
        <SubSection title="衝突">
          <P>
            4 バイトで表せる値は約 43 億通りしかないので、異なるシグネチャが同じセレクターになることがあります。<C>burn(uint256)</C> と <C>collate_propagate_storage(bytes16)</C>{" "}
            はどちらも <C>0x42966c68</C>{" "}
            になります。コンパイラーは 1 つのコントラクト内で同じセレクターを持つ 2 つの関数を拒否しますが、プロキシとその実装は別々にコンパイルされます。プロキシの関数が実装の関数とセレクターを共有していると、実装に向けた呼び出しがプロキシに当たってしまいます。プロキシを書いたり監査したりするときは、両側のセレクターを比較してください。
          </P>
        </SubSection>
      </Section>

      <Section title="コードでセレクターを計算する">
        <P>
          viem の <C>toFunctionSelector</C>{" "}
          も入力を先に解析するので、このツールと同じように完全な関数宣言を受け付けて正規化します：
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          ethers v6 の <C>id(signature).slice(0, 10)</C>{" "}
          はテキストをそのままハッシュ化するので、正規形が必要です。<strong>正規シグネチャ</strong>フィールドからコピーしてください。Solidity では、関数の <C>.selector</C>{" "}
          メンバーを使うか、シグネチャの文字列をハッシュ化します：
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          ほかの文字列や生のバイトをハッシュ化するには{" "}
          <ToolLink id="keccak-hash" locale="ja">keccak256 ハッシュ</ToolLink>ツールを使ってください。revert の先頭にあるセレクターの名前を調べるには{" "}
          <ToolLink id="revert-reason-decoder" locale="ja">revert 理由デコーダー</ToolLink>を使ってください。コントラクト向けのツールはほかにも{" "}
          <PageLink href="/?category=web3" locale="ja">Web3 開発者ツール</PageLink>にあります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Solidity の関数セレクターはどのように計算されますか?",
      answer:
        "正規シグネチャ、つまり関数名とパラメーター型をスペースや名前なしで並べたもの（たとえば transfer(address,uint256)）を用意します。それを Keccak-256 でハッシュ化し、先頭 4 バイトを取り出します。transfer(address,uint256) なら 0xa9059cbb になります。",
    },
    {
      question: "セレクターがトランザクションのものと一致しないのはなぜですか?",
      answer:
        "ほとんどの場合、ハッシュ化したシグネチャが正規形になっていません。テキストをそのままハッシュ化すると、パラメーター名、function キーワード、スペース、uint256 の代わりの uint などはすべてハッシュを変えてしまいます。このツールは宣言を解析し、ハッシュ化した正規シグネチャを表示するので、コードがハッシュ化しているものと比較してください。ツールは構造体の定義を参照できないので、構造体はメンバーの型のタプルとして書く必要があります。",
    },
    {
      question: "戻り値の型は関数セレクターに含まれますか?",
      answer:
        "いいえ。セレクターが対象とするのは関数名とパラメーター型だけです。可視性、状態ミュータビリティ、returns 句は含まれないので、関数の戻り値を変えてもセレクターは変わりません。",
    },
    {
      question: "2 つの関数が同じセレクターを持つことはありますか?",
      answer:
        "はい、4 バイトは衝突することがあります。burn(uint256) と collate_propagate_storage(bytes16) はどちらもセレクターが 0x42966c68 です。Solidity は 1 つのコントラクト内での衝突を拒否しますが、プロキシとその実装の間では衝突が起こりうるため、プロキシパターンではそのチェックを行います。",
    },
    {
      question: "カスタムエラーも同じセレクターの計算式を使いますか?",
      answer:
        "はい。カスタムエラーのセレクターは、正規シグネチャの keccak256 の先頭 4 バイトなので、InsufficientBalance(uint256,uint256) は 0xcf479181 です。calldata が関数のセレクターで始まるのと同じように、revert データはそのセレクターで始まります。",
    },
  ],
};
