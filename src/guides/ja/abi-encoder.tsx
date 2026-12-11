import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "ABI エンコーダー/デコーダー",
  features: [
    "値を ABI hex にエンコード（Solidity の abi.encode と同じバイト列）",
    "ABI hex を値にデコードし、JSON で表示",
    "静的型と動的型に対応：address、bool、intN、uintN、bytesN、bytes、string",
    "配列、固定長配列、タプルを任意の組み合わせでネスト可能",
    "値は 1 つの JSON 配列で入力し、どんな大きさの整数も正確に読み取り",
    "型リストにパラメーター名を書くことも可能",
    "デコード入力は前後の空白を除去し、0x プレフィックスがなければ補完",
    "不正なアドレス、範囲外の数値、長さの誤りに対するエラーメッセージ",
  ],
  body: (
    <>
      <Section title="ABI パラメーターのエンコードとデコード">
        <P>ページには互いに独立した 2 つのパネルがあります。</P>
        <List>
          <Item>
            <strong>ABI パラメーターをエンコード</strong>：<strong>型 (カンマ区切り)</strong> に Solidity の型を、<strong>値 (JSON 配列形式)</strong> に値を入力し、<strong>エンコード</strong> を押します。結果はコピーボタン付きで <strong>エンコード済みデータ</strong> の下に表示されます。
          </Item>
          <Item>
            <strong>ABI パラメーターをデコード</strong>：型を入力し、hex を <strong>エンコード済みデータ (hex)</strong> に貼り付けて <strong>デコード</strong> を押します。値は <strong>デコード済みの値</strong> の下に JSON で表示されます。
          </Item>
        </List>
        <P>
          パネルごとに <strong>リセット</strong> があります。エンコードとデコードは viem の{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> と{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext> を使ってブラウザ内で実行され、ネットワークリクエストは一切発生しません。出力はパラメーターだけの標準エンコーディングで、Solidity の <C>abi.encode</C> が返すものと同じです。先頭に関数セレクターは付かず、<C>abi.encodePacked</C> のパックドエンコーディングでもありません。
        </P>
      </Section>

      <Section title="型と値の書き方">
        <P>
          型は Solidity と同じように書き、カンマで区切ります。スペースやパラメーター名も使えます（<C>address to, uint256 amount</C> は <C>address,uint256</C> と同じエンコード結果になります）。タプルは <C>(address,uint256)</C> のように括弧で囲み、配列は角括弧を使います：<C>uint256[]</C>、<C>bytes32[3]</C>、<C>(address,uint256)[]</C>。
        </P>
        <P>
          値は型ごとに 1 要素を持つ 1 つの JSON 配列で、型と同じ順序で並べます。<C>address,uint256</C> なら{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>{" "}
          です。外側の角括弧がないと、ツールは{" "}
          <C>値は型ごとに 1 要素を持つ JSON 配列にしてください。例: [&quot;0x...&quot;, 1]</C>{" "}
          と表示します。文字列にはダブルクォートが必要で、シングルクォートは有効な JSON ではありません。配列やタプルの値はそれ自体が外側の配列の中の JSON 配列になるため、<C>uint256[]</C> を 1 つだけ渡す場合は <C>[[1, 2, 3]]</C> と書きます。
        </P>
        <Table
          caption="各値の書き方"
          head={["型", "値", "備考"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "チェックサム付き、またはすべて小文字。大文字小文字が混在していてチェックサムが誤っているアドレスは拒否されます。"],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "JSON の数値（どんな大きさでも正確）、または 10 進数か 0x hex の文字列。1.5 のような小数は拒否されます。"],
            [<C key="t">bool</C>, <C key="v">true</C>, "true または false（クォートなし）"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "UTF-8 としてエンコード"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "任意の長さの hex 文字列"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "ちょうど N バイトの hex 文字列"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "JSON 配列。固定長配列はちょうど k 個の要素が必要"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "各コンポーネントを順に並べた JSON 配列"],
          ]}
        />
        <SubSection title="大きな整数も正確に読み取る">
          <P>
            普通の <C>JSON.parse</C> はすべての数値を JavaScript の double に変換し、これは 2^53 までしか正確ではないため、<C>123456789012345678901</C> は何の警告もなく <C>123456789012345683968</C> になってしまいます。このツールは数値リテラルを自前で読み取り、すべての桁を保持します。<C>uint256</C> に対する <C>[123456789012345678901]</C> はまさにその値としてエンコードされ、クォートで囲んだ <C>[&quot;123456789012345678901&quot;]</C> と同じ結果になります。指数表記の整数も使えます（<C>1e18</C> は 10^18）。小数部を持つ数値は丸められずに拒否され、<C>[1.5]</C> では <C>1.5 は ABI の整数型に収まる整数ではありません。</C> と表示されます。wei やトークン量については、<ToolLink id="eth-unit-converter" locale="ja">Ether 単位変換</ToolLink> で貼り付ける整数を求められます。
          </P>
        </SubSection>
      </Section>

      <Section title="エンコーディングの構造">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            Solidity ABI 仕様
          </Ext>{" "}
          では、すべての値を 32 バイトのワード単位でエンコードします。静的型（<C>address</C>、<C>uintN</C>、<C>bool</C>、<C>bytesN</C>、およびそれらのタプルや固定長配列）はその場に置かれ、数値とアドレスは左側に、<C>bytesN</C> は右側にパディングされます。型 <C>address,uint256</C>、値{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>{" "}
          の場合：
        </P>
        <Pre label="エンコード済みデータ（ワードごとに分割）">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          動的型（<C>string</C>、<C>bytes</C>、<C>T[]</C>）はヘッドにオフセットを置き、それが長さと内容を格納したテールを指します。型 <C>string,uint256</C>、値 <C>[&quot;Hello&quot;, 42]</C> の場合：
        </P>
        <Pre label="エンコード済みデータ（ワードごとに分割）">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          符号付き整数は 2 の補数を使うため、<C>int256</C> の <C>-1</C> は 32 バイトすべてが <C>ff</C> になります。<C>uint</C> 型に負の値を渡すとエラーになります。
        </P>
      </Section>

      <Section title="関数呼び出しの calldata を組み立てる">
        <P>
          calldata は 4 バイトの関数セレクターの後にエンコード済みの引数を続けたもので、<C>abi.encodeWithSelector</C> や <C>abi.encodeWithSignature</C> が返すものです。セレクターを <ToolLink id="function-selector" locale="ja">関数セレクター</ToolLink> で求め（<C>transfer(address,uint256)</C> なら <C>0xa9059cbb</C>）、上の例のエンコード済みデータを <C>0x</C> を除いて後ろに付けます。
        </P>
        <Pre label="transfer の calldata">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="デコード：何を貼り付けるか">
        <P>
          uint と int の値は 10 進数の文字列で、アドレスは EIP-55 チェックサム付きで、タプルと配列はネストした JSON 配列で返ります。最初の例をデコードすると{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>{" "}
          になります。
        </P>
        <List>
          <Item>
            <strong>セレクターを取り除く。</strong> 先頭 4 バイトが付いたままの calldata を貼り付けると、エラーは出ずにすべてのワードが 4 バイトずれてデコードされます。上のアドレスは <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> として返ってきます。先に <C>0x</C> の後の 16 進数 8 桁を削除してください。revert データも同様で、<C>0x08c379a0</C> を取り除けば、<C>Error(string)</C> のペイロードを型 <C>string</C> でデコードしてメッセージを得られます。
          </Item>
          <Item>
            <strong>hex は手元にある形のまま貼り付ける。</strong> 前後のスペースや改行は除去され、<C>0x</C> がなければ補われるので、<C>000000...0000</C> は <C>0x000000...0000</C> と同じようにデコードされます。
          </Item>
          <Item>
            <strong>十分なデータを渡す。</strong> 型に対してバイト数が足りないと失敗します。たとえば <C>uint256</C> と <C>0x1234</C> では{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C> になります。
          </Item>
          <Item>
            <strong>デコードできても型が正しいとは限らない。</strong> どんな 64 バイトでも <C>address,uint256</C> としてデコードできます。値が妥当かどうかを確認するか、<ToolLink id="method-id-finder" locale="ja">スマートコントラクトメソッド ID 検索</ToolLink> でシグネチャを確かめてください。
          </Item>
        </List>
      </Section>

      <Section title="エンコードエラー">
        <Table
          caption="よくあるエンコードエラーとその原因"
          head={["型", "値", "メッセージ（1 行目）"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          1 行目は値の数が型の数と一致しないケースで、たいていは値の入れ忘れです。シングルクォートやクォートなしの <C>0x10</C> のような不正な JSON では、解析が止まった文字の位置が示されます。<C>[0x10]</C> では{" "}
          <C>値が有効な JSON ではありません（3 文字目に問題があります）。文字列とアドレスにはダブルクォートが必要です。</C>{" "}
          となります。信頼できるはずのアドレスでチェックサムエラーが出る場合は、たいてい打ち直したときの誤りです。<ToolLink id="address-checksum" locale="ja">アドレスチェックサム</ToolLink> で正しい形式を得られます。
        </P>
      </Section>

      <Section title="コードで同じことをする">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          ethers v6 では、<C>AbiCoder.defaultAbiCoder().encode(types, values)</C> と <C>.decode(types, data)</C> が型文字列の配列を使って同じことを行います。Solidity では <C>abi.encode(to, amount)</C> と <C>abi.decode(data, (address, uint256))</C> です。<C>keccak256(abi.encode(...))</C> のようにエンコード済みバイト列をハッシュするには、<ToolLink id="keccak-hash" locale="ja">keccak256 ハッシュ</ToolLink> に Hex モードで貼り付けてください。ほかのツールは <PageLink href="/?category=web3" locale="ja">Web3 開発者向けツール</PageLink> にあります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ABI エンコーダーにはどうやって値を入力しますか?",
      answer:
        "型ごとに 1 つの値を、型と同じ順序で並べた 1 つの JSON 配列を入力します。address,uint256 なら [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000] と入力します。文字列とアドレスにはダブルクォートが必要で、配列とタプルの値はネストした JSON 配列で書きます。整数はどんな大きさでもクォートなしで書けます。",
    },
    {
      question: "これは abi.encode ですか、abi.encodePacked ですか?",
      answer:
        "abi.encode です。すべての値は少なくとも 32 バイトのワードを 1 つ占め、動的型はオフセットと長さを持ちます。abi.encodePacked はパディングなしで値を連結するもので、このツールではサポートしていません。",
    },
    {
      question: "calldata をデコードするとおかしな値になるのはなぜですか?",
      answer:
        "calldata の先頭にまだ 4 バイトの関数セレクターが付いているためです。その場合デコーダーはすべてのワードを 4 バイトずれた位置から読み取り、エラーを出さずに先頭にゼロバイトが並んだアドレスのような値を返します。0x の後の 16 進数 8 桁を削除して、もう一度デコードしてください。",
    },
    {
      question: "大きな整数は正確にエンコードされますか?",
      answer:
        "はい。このツールは JSON.parse を使わずに数値リテラルを自前で読み取るため、クォートなしの 123456789012345678901 も double の 123456789012345683968 にならず正確なままです。クォートで囲んだ 10 進数や 0x hex の文字列も使えます。小数部を持つ数値は丸められずに拒否されます。",
    },
    {
      question: "コントラクト呼び出しの calldata はどう組み立てますか?",
      answer:
        "ここで引数をエンコードし、エンコード済みの hex の前に関数の 4 バイトのセレクターを付けます。transfer(address,uint256) のセレクターは 0xa9059cbb で、関数セレクターのツールで計算できます。",
    },
  ],
};
