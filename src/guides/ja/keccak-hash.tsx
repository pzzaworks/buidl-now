import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Keccak-256 ハッシュ計算ツール",
  features: [
    "Ethereum と Solidity の keccak256 で使われる Keccak-256 ハッシュ",
    "テキストモードは、入力が 16 進数に見える場合でも、入力の UTF-8 バイトをハッシュ",
    "Hex モードは 0x プレフィックスの有無を問わず生のバイトをハッシュし、無効な 16 進数は拒否",
    "入力に合わせてハッシュを更新し、モードを切り替えると同じ入力を再ハッシュ",
    "32 バイトのハッシュをワンクリックでコピー",
  ],
  body: (
    <>
      <Section title="テキストや 16 進数を Keccak-256 でハッシュする">
        <P>
          上部で<strong>テキスト</strong>か <strong>Hex</strong> を選び、<strong>入力</strong>ボックスに入力または貼り付けます。入力に合わせて、<strong>Keccak-256 ハッシュ</strong>フィールドに 32 バイトのハッシュが <C>0x</C> プレフィックス付きの 16 進数文字列としてコピーボタン付きで表示されます。<strong>ハッシュ化</strong>は再計算を行い、<strong>リセット</strong>は入力と出力をクリアします。テキストと Hex を切り替えると、ボックスにすでにある内容が新しいモードで再ハッシュされます。
        </P>
        <P>
          ハッシュは、Ethereum のライブラリが使うのと同じ関数である <Ext href="https://viem.sh/docs/utilities/keccak256">viem の keccak256</Ext> を使ってブラウザ内で計算されます。ネットワーク経由で何も送信されないので、バックエンドのある Web サイトには貼り付けたくないデータでも安全にハッシュできます。
        </P>
      </Section>

      <Section title="テキストモードと Hex モード">
        <P>
          ハッシュはバイトに対して計算されるので、入力がどのバイトを表すかはモードによって決まります。テキストモードは文字の UTF-8 エンコーディングを使い、Hex モードは入力を 1 バイトにつき 2 桁の 16 進数として読みます。同じ 8 文字でも 2 つの異なるハッシュになります。
        </P>
        <Table
          caption="入力例とその Keccak-256 ハッシュ"
          head={["モード", "入力", "Keccak-256"]}
          rows={[
            ["テキスト", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["テキスト", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["テキスト", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          2 行目は関数セレクターの由来を示しています。先頭の 4 バイト <C>0xa9059cbb</C> が <C>transfer(address,uint256)</C> のセレクターです。
        </P>
        <SubSection title="16 進数パーサーの詳細">
          <List>
            <Item>
              <C>0x</C> プレフィックスは任意です。<C>deadbeef</C> と <C>0xdeadbeef</C> は同じハッシュになり、大文字の桁も受け付けます。
            </Item>
            <Item>
              16 進数の前後にあるスペースと改行は無視されますが、途中にあるものは無視されません。
            </Item>
            <Item>
              無効な 16 進数はエラーで拒否され、ハッシュは表示されません。<C>zz</C> や <C>0xde ad</C> (スペースを含む) のような入力では、<em>無効な 16 進数です。0-9 と a-f の数字だけを使い、0x プレフィックスは任意、空白は入れないでください。文字列としてハッシュするには「テキスト」に切り替えてください。</em> と表示されます。
            </Item>
            <Item>
              桁数が奇数の場合も、整数個のバイトにならないため拒否されます。<C>0xabc</C> では <em>無効な 16 進数です。桁数が奇数のため、バイト単位になりません。意図した値なら先頭に 0 を付けてください。</em> と表示されます。バイト <C>0a bc</C> をハッシュするには <C>0x0abc</C> と入力してください。
            </Item>
          </List>
        </SubSection>
        <SubSection title="16 進数に見えるテキスト">
          <P>
            テキストモードは常に入力した文字をハッシュします。テキストの <C>0xdeadbeef</C> は 10 文字なので、Hex モードで得られる 4 バイトのハッシュ <C>0xd4fd4e18...</C> ではなく、<C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C> になります。コードではこの点に注意してください。viem の <C>toBytes</C> は <C>0x</C> で始まる文字列を 16 進数として読むので、テキストには <C>stringToBytes</C> を使ってください。
          </P>
        </SubSection>
        <SubSection title="空の入力をハッシュする">
          <P>
            ボックスが空のときはハッシュは表示されません。0 バイトのハッシュを得るには、空のデータとして解釈される <C>0x</C> を入力してください。
          </P>
          <Pre label="空の入力の keccak256">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            この値はオンチェーンで目にすることがあります。存在するがコードを持たないアカウントのコードハッシュで、<C>EXTCODEHASH</C> が返す値です。
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 は SHA3-256 ではない">
        <P>
          Ethereum は、NIST が SHA-3 標準を完成させる前に Keccak を採用しました。最終的な SHA-3 である <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext> は <Ext href="https://keccak.team/keccak.html">Keccak の置換関数</Ext>を維持しつつパディングを変更したため、SHA3-256 と Keccak-256 は同じ入力に対して異なるハッシュを返します。どちらも 256 ビットなので、取り違えに気づきにくくなっています。
        </P>
        <Table
          caption="Keccak-256 と SHA3-256 の比較"
          head={["入力", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["空", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          Solidity の <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">keccak256</Ext> と EVM の <C>KECCAK256</C> オペコード (以前は <C>SHA3</C> と呼ばれていた) は Keccak-256 です。<C>sha3_256</C> という名前のライブラリ関数や Node の <C>crypto.createHash(&quot;sha3-256&quot;)</C> は FIPS 版なので、Ethereum とは一致しません。
        </P>
      </Section>

      <Section title="Ethereum で Keccak-256 が使われる場面">
        <List>
          <Item>
            <strong>関数セレクターとエラーセレクター</strong>: シグネチャのハッシュの先頭 4 バイトです。<ToolLink id="function-selector" locale="ja">関数セレクター計算ツール</ToolLink>が切り出しを代わりに行います。
          </Item>
          <Item>
            <strong>イベントトピック</strong>: ログの topic0 はイベントシグネチャのハッシュ全体です。<ToolLink id="event-topic" locale="ja">イベントトピック計算</ToolLink>を参照してください。
          </Item>
          <Item>
            <strong>アドレス</strong>: アカウントのアドレスは公開鍵のハッシュの末尾 20 バイトで (<ToolLink id="private-key-to-address" locale="ja">秘密鍵からアドレスへ変換</ToolLink>)、EIP-55 チェックサムは小文字のアドレスのハッシュに基づいて文字を大文字にします (<ToolLink id="address-checksum" locale="ja">アドレスチェックサム</ToolLink>)。
          </Item>
          <Item>
            <strong>ストレージスロット</strong>: mapping の値は、キーと mapping のスロットのハッシュの位置に格納されます (<ToolLink id="contract-storage-slot" locale="ja">コントラクトストレージスロット計算</ToolLink>)。
          </Item>
          <Item>
            <strong>署名とデプロイ</strong>: EIP-712 の型付きデータ (<ToolLink id="eip712-hasher" locale="ja">EIP-712 メッセージハッシャー</ToolLink>) と CREATE2 アドレス (<ToolLink id="create2-address-predictor" locale="ja">CREATE2 アドレス予測</ToolLink>) は、入れ子になった Keccak-256 ハッシュから作られます。
          </Item>
        </List>
      </Section>

      <Section title="keccak256(abi.encode(...)) を再現する">
        <P>
          Solidity はバイトをハッシュするので、<C>keccak256(abi.encode(a, b))</C> と一致させるには、コントラクトと同じバイトをハッシュする必要があります。まず値をエンコードし、その結果を Hex モードでハッシュします。たとえば、スロット 0 にある <C>mapping(address =&gt; uint256)</C> の <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C> のストレージスロットは次のように求めます。
        </P>
        <List ordered>
          <Item>
            <ToolLink id="abi-encoder" locale="ja">ABI エンコーダー</ToolLink>で、型 <C>address,uint256</C> と値 <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C> をエンコードします。
          </Item>
          <Item>エンコードされたデータをここに Hex モードで貼り付けます。</Item>
        </List>
        <Pre label="エンコードしたキーとスロット、そしてハッシュ">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> はパディングなしで値を連結するので、そのバイトとハッシュは <C>abi.encode</C> とは異なります。パックされたバイトは手作業で組み立て (<C>string</C> の場合はテキストモードで同じバイトになります)、衝突に注意してください。<C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> と <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> は同じバイトで、同じハッシュになります。
        </P>
      </Section>

      <Section title="よくある間違い">
        <List>
          <Item>
            <strong>16 進数をテキストとしてハッシュする。</strong>テキストモードでは <C>deadbeef</C> と <C>0xdeadbeef</C> は 4 バイトではなく、8 文字と 10 文字です。すでにバイトであるデータには Hex モードを使ってください。
          </Item>
          <Item>
            <strong>見えない文字。</strong>大文字と小文字、スペース、末尾の改行はすべてハッシュを変えます。<C>hello</C> は <C>0x1c8aff95...</C>、<C>Hello</C> は <C>0x06b3dfae...</C> になります。
          </Item>
        </List>
      </Section>

      <Section title="コードで計算する">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          ethers v6 では、<C>id(text)</C> は <C>keccak256(toUtf8Bytes(text))</C> で、<C>keccak256(bytesLike)</C> はバイトをハッシュします。Solidity では次のとおりです。
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          MD5、SHA-1、SHA-256 のチェックサムには <ToolLink id="hash-generator" locale="ja">ハッシュ / チェックサム</ToolLink>を使ってください。コントラクト開発向けのツールは <PageLink href="/?category=web3" locale="ja">Web3 開発者向けツール</PageLink>にもっとあります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Keccak-256 は SHA-3 と同じですか?",
      answer:
        "いいえ。Ethereum はオリジナルの Keccak-256 を使い、FIPS 202 の SHA3-256 は異なるパディングを使うので、同じ入力でも 2 つのハッシュは異なります。たとえば空の入力のハッシュは、Keccak-256 では 0xc5d24601...5d85a470、SHA3-256 では a7ffc6f8...80f8434a です。",
    },
    {
      question: "入力はテキストと 16 進数のどちらでハッシュすべきですか?",
      answer:
        "関数シグネチャやメッセージのような文字列には、UTF-8 としてハッシュされるテキストを使ってください。ABI エンコードされた値やアドレスのように、すでにバイトであるデータには Hex を使ってください。その場合、16 進数の桁は文字ではなくバイトを表すからです。",
    },
    {
      question: "空文字列の Keccak-256 ハッシュは何ですか?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470 です。このツールではボックスが空だと何も表示されないので、0 バイトをハッシュするには 0x を入力してください。同じ値は、コードを持たない既存のアカウントのコードハッシュでもあります。",
    },
    {
      question: "Solidity の keccak256(abi.encode(...)) とここで一致させるには?",
      answer:
        "コントラクトと同じ型を使って ABI エンコーダーで値をエンコードし、エンコードされた 16 進数をこのツールに Hex モードで貼り付けます。abi.encodePacked の場合は、パックされたエンコーディングと標準のエンコーディングではハッシュが異なるので、代わりにパディングなしのバイトを組み立ててください。",
    },
  ],
};
