import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["なりすまし", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "次の呼び出し、または stopPrank までの msg.sender (と tx.origin) を設定"],
  ["残高", "vm.deal, hoax", "ETH 残高を設定。hoax は prank も行う"],
  ["時間", "vm.warp, skip, rewind", "block.timestamp を設定または移動"],
  ["ブロック", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "block.number、block.basefee、block.chainid、block.coinbase を設定"],
  ["モック", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "呼び出しの戻り値を偽装する、または呼び出しが行われることをアサート"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Foundry チートコードジェネレーター",
  features: [
    "5 つのカテゴリに分かれた 17 個の Foundry チートコードと forge-std ヘルパーを閲覧",
    "名前または説明で検索",
    "各項目の構文、パラメーターの型、サンプルコード",
    "自分の引数から 1 行の呼び出しを生成し、必須項目とリテラルをチェック",
    "生成した行や使用例をワンクリックでコピー",
  ],
  body: (
    <>
      <Section title="チートコードの呼び出しを生成する">
        <P>
          カテゴリ (<strong>すべて</strong>、<strong>なりすまし</strong>、<strong>残高</strong>、
          <strong>時間</strong>、<strong>ブロック</strong>、<strong>モック</strong>) を選ぶか、
          <strong>チートコードを検索...</strong> に入力します。検索は名前と説明の両方に一致するので、<C>timestamp</C>{" "}
          で検索すると <C>vm.warp</C>、<C>skip</C>、<C>rewind</C> が見つかります。項目をクリックすると、その{" "}
          <strong>構文</strong>、パラメーターごとの入力欄、<strong>使用例</strong>{" "}
          ブロックが表示されます。パラメーターを入力して <strong>コードを生成</strong> を押してください。
        </P>
        <P>
          ジェネレーターは、呼び出す関数、入力した値 (順番どおり)、閉じの <C>);</C>{" "}
          を書き出します。値は入力したとおりに貼り込まれるので、Solidity の変数、単位付きリテラル、<C>abi.encode</C>{" "}
          の呼び出しも使えます。すべての欄が必須で、空の欄は補完されずにエラーとして報告されます。
        </P>
        <Pre label="生成されたコード">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(both fields empty)                      ->  すべてのパラメーターを入力してください: account, newBalance
(no parameters)                          ->  vm.stopPrank();
`}</Pre>
        <P>行がコンパイルできるように、2 種類のリテラルは書き換えられます。</P>
        <List>
          <Item>
            <C>address</C> 欄の 16 進数アドレスには EIP-55 チェックサムが付けられます。Solidity
            はチェックサムのないアドレスリテラルを受け付けないためです。<C>ab</C> を 40 桁並べた値は{" "}
            <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>{" "}
            になります。大文字と小文字が混在していてチェックサムが一致しないアドレスは入力ミスの可能性が高いとして拒否され、16 進数 40
            桁でない <C>0x</C> の値も拒否されます。
          </Item>
          <Item>
            <C>bytes</C> 欄の <C>0x</C> 付き 16 進数は hex 文字列リテラルになります。Solidity では裸の{" "}
            <C>0x70a08231</C> は数値になるためです。<C>0x70A08231</C> は{" "}
            <C>hex&quot;70a08231&quot;</C> と書き出されます。16 進数の桁数が奇数の場合はエラーです。
          </Item>
        </List>
        <P>
          それ以外はチェックされないので、変数名のつづりを間違えても、<C>forge build</C>{" "}
          を実行するまで失敗しません。文脈を確認できるよう、使用例ブロックを手元に置いておきましょう。
        </P>
      </Section>

      <Section title="17 個の項目の内容">
        <P>
          チートコードは、forge-std の <C>Test</C> コントラクトが公開する <C>vm</C>{" "}
          インスタンスの関数です。Foundry はチートコードアドレスへの呼び出しを横取りし、コードを実行する代わりにテスト用 EVM
          の状態を変更します。完全な一覧は{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">Foundry のチートコードリファレンス</Ext>{" "}
          と forge-std の{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>{" "}
          にあります。
        </P>
        <Table caption="ジェネレーターのチートコードカテゴリ" head={["カテゴリ", "項目", "役割"]} rows={entryRows} />
        <P>
          <C>vm.prank</C> の効果はちょうど 1 回の外部呼び出しだけ続き、<C>vm.startPrank</C> の効果は{" "}
          <C>vm.stopPrank</C> まで続きます。<C>vm.expectCall</C> は呼び出しを行うコードより前に置く必要があり、
          <C>vm.mockCall</C> は <C>vm.clearMockedCalls</C> を呼ぶかテストが終わるまで有効です。
        </P>
      </Section>

      <Section title="チートコード、オーバーロード、forge-std ヘルパー">
        <P>
          2 つの項目は直前のチートコードのオーバーロードで、そのチートコードの呼び出しを生成します。
          <strong>vm.prank with origin</strong> は <C>prank(address msgSender, address txOrigin)</C> を使って{" "}
          <C>vm.prank(alice, bob);</C> を書き出し、<strong>vm.mockCall with value</strong> は{" "}
          <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C> を使って{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>{" "}
          を書き出します。
        </P>
        <P>
          <C>skip</C>、<C>rewind</C>、<C>hoax</C> はチートコードではなく、forge-std の{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>{" "}
          にあるヘルパーで、<C>Test</C> に継承されています。そのためジェネレーターは <C>vm.</C>{" "}
          プレフィックスなしで呼び出します (<C>skip(1 days);</C>、<C>rewind(3600);</C>、<C>hoax(alice, 10 ether);</C>)。
          <C>vm.</C> を手で付けないでください。<C>vm.hoax</C> は存在せず、<C>vm.skip</C> は別のチートコード{" "}
          <C>vm.skip(bool)</C> で、現在のテストをスキップ扱いにします。
        </P>
      </Section>

      <Section title="テストでよくある間違い">
        <List>
          <Item>
            <strong>prank が早く消費される。</strong> <C>vm.prank</C>{" "}
            は次の外部呼び出しに適用されます。引数を作るために呼んだ getter も含まれます。引数を先に計算しておくか、
            <C>vm.startPrank</C> を使ってください。
          </Item>
          <Item>
            <strong>単位の間違い。</strong> <C>vm.deal</C> と <C>vm.fee</C> は wei を受け取ります。欄に{" "}
            <C>100 ether</C> や <C>20 gwei</C> と入力するほうが、ゼロを数えるよりわかりやすくなります。
          </Item>
          <Item>
            <strong>skip のつもりで warp を使う。</strong> <C>vm.warp(86400)</C> はタイムスタンプを 86400
            に設定するので、1970 年付近になります。現在から先に進めるには <C>skip(1 days)</C> または{" "}
            <C>vm.warp(block.timestamp + 1 days)</C> を使ってください。実際のタイムスタンプを調べるには、
            <ToolLink id="block-timestamp-converter" locale="ja">ブロック番号 ⇔ タイムスタンプ</ToolLink>{" "}
            を使います。
          </Item>
          <Item>
            <strong>一致しないモックデータ。</strong> <C>vm.mockCall</C> は calldata で照合するので、
            <C>abi.encodeWithSelector</C> で作るか、<ToolLink id="function-selector" locale="ja">関数セレクター</ToolLink>{" "}
            でセレクターを確認してください。生の引数は <ToolLink id="abi-encoder" locale="ja">ABI エンコーダー/デコーダー</ToolLink>{" "}
            で作れます。
          </Item>
          <Item>
            <strong>トークンに対する deal。</strong> <C>vm.deal(address, uint256)</C> が設定するのは ETH だけです。ERC-20
            の残高には、forge-std に別の <C>deal(token, to, amount)</C> ヘルパーがあります。
          </Item>
        </List>
      </Section>

      <Section title="プライバシー">
        <P>
          このジェネレーターは、ブラウザ内で動く静的な一覧と文字列ビルダーです。入力した内容はどこにも送信されず、ノードや Foundry
          インスタンスを呼び出すこともありません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "vm.prank と vm.startPrank の違いは何ですか?",
      answer:
        "vm.prank は次の外部呼び出しに限り msg.sender を設定します。vm.startPrank は vm.stopPrank までのすべての呼び出しで msg.sender を設定します。どちらにも、2 つ目のアドレスで tx.origin も設定するオーバーロードがあります。",
    },
    {
      question: "テストで vm.skip がコンパイルできないのはなぜですか?",
      answer:
        "skip(uint256) は Test から継承される forge-std のヘルパーで、vm. プレフィックスなしで呼び出します。vm.skip は bool を受け取ってテストをスキップ扱いにする別のチートコードです。rewind と hoax も同様で、vm. 付きのバージョンはありません。ジェネレーターはこの 3 つをすべて vm. なしで書き出します。",
    },
    {
      question: "Foundry で msg.sender と tx.origin の両方を設定するにはどうすればよいですか?",
      answer:
        "1 回の呼び出しなら vm.prank(sender, origin)、複数の呼び出しなら vm.startPrank(sender, origin) を呼びます。ジェネレーターの「vm.prank with origin」項目は 1 回の呼び出し用のバージョンを生成します。",
    },
    {
      question: "ETH を送る呼び出しをモックするにはどうすればよいですか?",
      answer:
        "4 引数のオーバーロード vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData) を使います。これはその送金額とまったく同じ呼び出しにだけ一致します。ジェネレーターの「vm.mockCall with value」項目がこれを生成します。",
    },
    {
      question: "ジェネレーターは引数をチェックしますか?",
      answer:
        "一部だけです。すべての欄が必須で、16 進数のアドレスにはチェックサムが付けられ (大文字と小文字が混在した誤ったチェックサムは拒否されます)、bytes パラメーターの 0x 付き 16 進数は hex\"...\" リテラルになります。その他の値は入力したとおりに貼り込まれるので、変数名や式を最初にチェックするのはコンパイラーです。",
    },
  ],
};
