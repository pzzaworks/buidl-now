import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "スマートコントラクトのサイズ計算 (EIP-170 の 24 KB 制限)",
  features: [
    "16 進数のバイトコードのバイトサイズを計算 (0x プレフィックスの有無を問わない)",
    "24,576 バイトの EIP-170 制限に対する割合と残りのバイト数",
    "3 段階のステータスと、制限に近い場合の最適化のヒント",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="コントラクトのバイトコードサイズを測る">
        <P>
          <strong>コントラクトのバイトコード (Hex)</strong>に 16 進数を貼り付けて<strong>サイズを計算</strong>を押します。ツールは先頭の <C>0x</C> を取り除き、残りが偶数桁の 16 進数であることを確認して、16 進数 2 桁を 1 バイトとして数えます。結果として、バイトと KB 単位のサイズ、24,576 バイトの制限に対するプログレスバー、<strong>現在のサイズ</strong>、<strong>残り</strong>のバイト数が表示されます。
        </P>
        <P>
          小さくて検証しやすい例として、ERC-1167 ミニマルプロキシのランタイムコードは 45 バイトです。
        </P>
        <Pre label="入力と結果">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

コントラクトサイズは安全な範囲内です
45 バイト (0.04 KB)   サイズ制限の進捗 0.2%   残り 24531 バイト
`}</Pre>
        <P>
          すべての計算はブラウザ内で行われます。バイトコードがどこかに送信されることはなく、何も保存されません。このツールが測るのはコンパイル済みのバイトコードだけです。実際のサイズはコンパイラのバージョン、オプティマイザー、継承するすべてのコントラクトとライブラリによって決まるため、Solidity のソースからサイズを推定することはしません。
        </P>
      </Section>

      <Section title="EIP-170 の制限と対象になるもの">
        <P>
          Spurious Dragon フォーク以降 Ethereum で有効な <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext> は、コントラクト作成時に返されるコードが <C>0x6000</C> バイト (24,576 バイト) を超えると、作成を失敗させます。この返されるコードがランタイムコード、つまりコントラクトアドレスに最終的に置かれるバイト列です。ちょうど 24,576 バイトのコントラクトはデプロイできますが、1 バイトでも多いとデプロイできません。
        </P>
        <P>
          コンストラクターを実行する作成コード (initcode) には、Shanghai 以降、より大きな独自の制限があります。<Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext> は、その上限をコード制限の 2 倍である 49,152 バイトに定めています。このツールは 24,576 とだけ比較するので、意味のある結果を得るにはランタイムコードを貼り付けてください。
        </P>
        <Table
          caption="ランタイムバイトコードの入手先"
          head={["ソース", "フィールドまたはコマンド"]}
          rows={[
            ["Hardhat のアーティファクト", <C key="h">deployedBytecode</C>],
            ["Foundry のアーティファクト (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["デプロイ済みのコントラクト", <><C>eth_getCode</C>、または Foundry の <C>cast code</C></>],
          ]}
        />
        <P>
          アーティファクトの <C>bytecode</C> フィールドは作成コードです。コンストラクターとランタイムコードのコピーも含むためランタイムコードより長く、これを測ると EIP-170 がチェックするサイズを過大に見積もることになります。<Ext href="https://docs.soliditylang.org/en/latest/metadata.html">Solidity のドキュメント</Ext>で説明されている、ランタイムコードの末尾に付加される Solidity のメタデータは、デプロイされるコードの一部なので制限に含まれます。
        </P>
      </Section>

      <Section title="ステータスの決まり方">
        <Table
          caption="計算ツールが使うステータスのしきい値"
          head={["サイズ (バイト)", "表示されるステータス"]}
          rows={[
            ["20,480 未満", "コントラクトサイズは安全な範囲内です"],
            ["20,480 から 24,576", "コントラクトがサイズ制限に近づいています - 最適化を検討してください"],
            ["24,577 以上", "コントラクトが 24KB の上限を超えているため、デプロイに失敗します!"],
          ]}
        />
        <P>
          制限は上限値を含むので、赤のステータスはコントラクトをデプロイできないことを意味します。24,576 バイトでは 100.0% と残り 0 バイトの黄色のステータスが表示され、赤で表示される最初のサイズは 24,577 バイトです。安全な範囲を外れると、ツールは最適化のヒントと短いコードサンプルも表示します。その中には、アーティファクトから <C>deployedBytecode</C> を読み取り、<C>0x</C> を取り除いてから長さを半分にする Hardhat のスニペットも含まれます。
        </P>
      </Section>

      <Section title="よくある間違い">
        <List>
          <Item>
            <strong>16 進数の中のスペースや改行。</strong>前後の空白だけが取り除かれ、それ以外の空白があると <C>バイトコードは有効な 16 進数である必要があります</C> が返ります。
          </Item>
          <Item>
            <strong>リンクされていないライブラリ。</strong><C>__$...$__</C> のリンク用プレースホルダーが残っているバイトコードは 16 進数ではないため、同じエラーになります。先にライブラリをリンクするか、プレースホルダーを同じ長さの 20 バイトのアドレスに置き換えてください。
          </Item>
          <Item>
            <strong>途中で切れたコピー。</strong><C>0x123</C> のような奇数桁の 16 進数は、バイトコードの一部が欠けている可能性が高いため、<C>バイトコードの 16 進数の桁数が奇数です</C> というメッセージで拒否されます。
          </Item>
          <Item>
            <strong>ローカルでのテスト実行を過信すること。</strong>開発用ネットワークでは制限を解除できます。たとえば Hardhat の <C>allowUnlimitedContractSize</C> オプションや Anvil の <C>--disable-code-size-limit</C> です。そこでデプロイできたコントラクトでも、パブリックチェーンでは失敗することがあります。
          </Item>
        </List>
      </Section>

      <Section title="制限内に収めるには">
        <P>
          オプティマイザーを低い <C>runs</C> 値で有効にすると、呼び出しの安さよりコードの小ささが優先されます。<C>require</C> の文字列の代わりにカスタムエラーを使うと、バイトコードから文字列がなくなります。コードを外部ライブラリの関数や別のコントラクト (たとえばプロキシの背後やファセットとして) に移すと、サイズが複数のデプロイに分散されます。変更のたびに測り直してください。Foundry では、<C>forge build --sizes</C> がプロジェクト内のすべてのコントラクトのランタイムと initcode のサイズを表示します。
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          2 つのビルド間でどのバイトが変わったかを見るには、<ToolLink id="bytecode-differ" locale="ja">2 つのバイトコードを比較</ToolLink>できます。コントラクトをプロキシの背後に分割した場合は、プロキシと実装の<ToolLink id="delegatecall-analyzer" locale="ja">ストレージレイアウトを確認</ToolLink>し、実際に実行されるコードを測るために<ToolLink id="proxy-implementation-checker" locale="ja">デプロイ済みプロキシの実装を調べて</ToolLink>ください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum のスマートコントラクトの最大サイズはどれくらいですか?",
      answer:
        "EIP-170 で定められたランタイムコードの 24,576 バイト (0x6000) です。ちょうど 24,576 バイトのコントラクトはデプロイでき、それより長いと作成に失敗します。Shanghai 以降は、EIP-3860 により作成コード (initcode) も 49,152 バイトに制限されています。",
    },
    {
      question: "貼り付けるのは bytecode と deployedBytecode のどちらですか?",
      answer:
        "ランタイムコードを貼り付けてください。Hardhat のアーティファクトなら deployedBytecode、Foundry のアーティファクトなら deployedBytecode.object、デプロイ済みのコントラクトなら eth_getCode の結果です。bytecode フィールドはコンストラクターも含む作成コードなので、EIP-170 がチェックするサイズを過大に見積もってしまいます。",
    },
    {
      question: "計算ツールはどのようにバイト数を数えますか?",
      answer:
        "先頭の 0x を取り除き、残りが偶数桁の 16 進数であることを確認してから、16 進数の桁数を 2 で割ります。その結果を 24,576 バイトと比較して、割合と残りのバイト数を求めます。",
    },
    {
      question: "Solidity のソースからサイズを推定できますか?",
      answer:
        "いいえ。コンパイル済みコードのサイズはコンパイラのバージョン、オプティマイザーの設定、インポート、継承によって変わるため、ソースの行数からの推定は誤解を招きます。コントラクトをコンパイルしてランタイムバイトコードを貼り付けるか、Foundry で forge build --sizes を実行してください。",
    },
    {
      question: "コントラクトのサイズを減らすには?",
      answer:
        "オプティマイザーを低い runs 値で有効にし、revert の文字列をカスタムエラーに置き換え、未使用のコードを削除し、ロジックを外部ライブラリやプロキシの背後にある別のコントラクトに移します。変更のたびに測り直してください。",
    },
  ],
};
