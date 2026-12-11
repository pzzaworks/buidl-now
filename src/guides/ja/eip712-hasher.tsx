import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "EIP-712 型付きデータのハッシュ計算ツール",
  features: [
    "EIP-712 のドメインセパレーター、struct ハッシュ、最終的な 0x1901 ダイジェストを計算",
    "ドメインの型文字列、プライマリ型の型文字列とその型ハッシュを表示",
    "types に EIP712Domain がない場合は、ドメインのフィールドから導出",
    "ネストした struct、配列、string、bytes、bytesN、整数、address、bool に対応",
    "不足しているフィールドや型を誤ったフィールドを名指しするエラーメッセージ",
    "仕様にある EIP-712 の Mail の例をワンクリックで読み込み",
  ],
  body: (
    <>
      <Section title="EIP-712 型付きデータをハッシュする">
        <P>
          <C>signTypedData</C> ペイロードの 4 つの部分を貼り付けます。<strong>Domain</strong> の
          JSON、<strong>Types</strong> の JSON、<strong>Message</strong> の JSON、そして{" "}
          <strong>プライマリ型</strong> (<C>Permit</C> や <C>Mail</C> など、署名対象の struct) です。
          <strong>ハッシュを計算</strong> を押すと、ドメインセパレーター (ステップ 1)、メッセージの
          struct ハッシュ (ステップ 2)、ウォレットが署名する最終ダイジェスト (ステップ 3) に加え、
          ドメインの型文字列、プライマリ型の型文字列とその型ハッシュが得られます。それぞれの値を
          コントラクトが計算する値と比べれば、署名がどこで食い違っているかを特定できます。
        </P>
        <P>
          types から <C>EIP712Domain</C> を省略してもかまいません。その場合、ツールは入力されたドメインの
          フィールドからそれを組み立てます。整数は JSON の数値、10 進数の文字列、0x 付きの 16 進数文字列の
          いずれでも指定できます (2^53 を超える値には文字列を使ってください)。ハッシュ計算は{" "}
          <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext> を使ってブラウザ内で行われ、
          ネットワーク呼び出しは発生しません。ツールはデータを送信も保存もしません。行うのはハッシュ計算だけで、
          署名や署名者の復元は行いません。
        </P>
      </Section>

      <Section title="EIP-712 ダイジェストの組み立て方">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712 仕様</Ext>{" "}
          は、入れ子になった 3 つのステップを定義しています。
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="ステップ 1: ドメインセパレーター">
          <P>
            ドメイン自体も <C>EIP712Domain</C> という struct で、<C>hashStruct</C> でハッシュされます。
            これにより署名が 1 つのアプリ、バージョン、チェーン、コントラクトに結び付けられるため、
            テストネット用や別のコントラクト用の署名をリプレイすることはできません。
          </P>
        </SubSection>
        <SubSection title="ステップ 2: typeHash と encodeData">
          <P>
            型ハッシュは型文字列の keccak256 で、たとえば{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>{" "}
            のような文字列が対象です。次に encodeData が各フィールドを、型に列挙された順に 32 バイトの
            ワード 1 つずつとして書き出し、型ハッシュとそれらのワードを連結した keccak256 が struct
            ハッシュになります。
          </P>
        </SubSection>
        <SubSection title="ステップ 3: 0x1901 プレフィックスと最終ダイジェスト">
          <P>
            EIP-712 は{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext> 署名データ標準の 1 バージョンです。
            <C>0x19</C> は有効な RLP トランザクションになり得ない署名データであることを示し、バージョン
            バイト <C>0x01</C> は続く 32 バイトがドメインセパレーターであることを示します。ダイジェストは、
            これら 66 バイトに 32 バイトの struct ハッシュを加えたものの keccak256 です。
          </P>
        </SubSection>
      </Section>

      <Section title="EIP712Domain のフィールド (と省略できるもの)">
        <Table
          head={["フィールド", "型", "意味"]}
          rows={[
            [<C key="c">name</C>, "string", "アプリまたはプロトコルの名前"],
            [<C key="c">version</C>, "string", "署名ドメインの現在のメジャーバージョン"],
            [<C key="c">chainId</C>, "uint256", "EIP-155 の chain id"],
            [<C key="c">verifyingContract</C>, "address", "署名を検証するコントラクト"],
            [<C key="c">salt</C>, "bytes32", "最後の手段として使う、区別のための salt"],
          ]}
        />
        <P>
          5 つともすべて任意です。仕様では、プロトコル設計者は自分のドメインにとって意味のあるフィールド
          だけを含めればよいとされています。ドメイン型にはコントラクトがハッシュするフィールドを過不足なく
          列挙する必要があります。<C>EIP712Domain(string name,string version,uint256 chainId)</C>{" "}
          と 4 フィールド版とでは、同じ値でも異なるセパレーターになるからです。ツールがドメイン型を導出する
          場合は、ドメイン JSON に含まれるフィールドを上の表の順序で使います。コントラクトが別の順序を
          使っている場合は、types の JSON に <C>EIP712Domain</C> を明示的に記述してください。ツールは
          使用したドメイン型を表示するので、比較に使えます。
        </P>
        <P>
          コントラクトが何を使っているかを確認するには、その <C>DOMAIN_SEPARATOR()</C> view を呼び出して
          ステップ 1 と比較するか、
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext> を実装していれば{" "}
          <C>eip712Domain()</C> からフィールドを読み取ってください。すべてのコントラクトが実装しているわけでは
          ありません。メインネットの USDC は <C>eip712Domain()</C> で revert しますが、
          <C>DOMAIN_SEPARATOR()</C> は公開しています。
        </P>
      </Section>

      <Section title="署名を壊すエンコードのルール">
        <SubSection title="ネストした struct と型文字列">
          <P>
            他の struct を参照する struct は、参照先の定義を名前順に並べて自身の型文字列の後ろに付け加えます。
            <strong>EIP-712 の例を読み込む</strong> をクリックすると、<C>Mail</C> が 2 つの{" "}
            <C>Person</C> フィールドを持つ、仕様の Mail の例が読み込まれます。ツールの表示は次のとおりです。
          </P>
          <Pre label="Mail の例 (EIP-712)">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            これらは EIP に付属するリファレンス実装と一致します。ネストした struct の値はそれ自身の{" "}
            <C>hashStruct</C> としてエンコードされるため、深い階層にあるフィールドが 1 つ違うだけで、
            その上のすべてのハッシュが変わります。
          </P>
        </SubSection>
        <SubSection title="string、bytes、配列">
          <P>
            <C>string</C> と <C>bytes</C> の値は、ABI エンコードしたデータではなく、内容の keccak256 として
            エンコードされます。配列は各要素の encodeData を連結したものの keccak256 としてエンコードされ、
            struct の配列であれば各要素の struct ハッシュを連結することになります。<C>uint256[3]</C> の
            ような固定長配列は、ちょうどその数の要素を持つ必要があります。
          </P>
        </SubSection>
        <SubSection title="整数、アドレス、真偽値">
          <P>
            整数は 256 ビットに符号拡張され、アドレスは <C>uint160</C> として、真偽値は 0 または 1 として、
            それぞれ 32 バイトのワード 1 つにエンコードされます。JSON での型が <C>uint256</C> なのに
            Solidity の struct では <C>uint64</C> になっているフィールドがあると、値が同じでも型文字列が
            変わり、その結果型ハッシュも変わります。
          </P>
        </SubSection>
      </Section>

      <Section title="計算例: ERC-2612 permit">
        <P>
          以下のドメインは、コントラクトから読み取ったメインネットの USDC
          (<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>) のものです。<C>name()</C> は{" "}
          <C>USD Coin</C> を、<C>version()</C> は <C>2</C> を返します。owner、spender、value、nonce、
          deadline は説明用の値で、1 USDC (小数点以下 6 桁)、nonce 0、期限は 2027-01-01 00:00 UTC です。
        </P>
        <Pre label="入力">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="出力">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          ドメインセパレーターはコントラクトの <C>DOMAIN_SEPARATOR()</C> が返す値と等しく、型ハッシュは
          その <C>PERMIT_TYPEHASH()</C> と等しいので、ドメインは正しいことが分かります。
          <C>version</C> を <C>1</C> にしたり <C>chainId</C> をテストネットにしたりすると、struct ハッシュは
          変わりませんが、ドメインセパレーターとダイジェストが変わり、トークンは署名を拒否します。実際の
          permit では、owner の現在の nonce を <C>nonces(owner)</C> から読み取ってください。Permit の
          フィールドを準備するには{" "}
          <ToolLink id="erc20-permit-generator" locale="ja">ERC-20 permit (EIP-2612) ジェネレーター</ToolLink>{" "}
          を使い、その後ドメインとメッセージをここに貼り付けてハッシュを確認してください。
        </P>
      </Section>

      <Section title="検証に通らない署名をデバッグする">
        <P>ハッシュは外側から内側へ順に確認します。ドメインセパレーターが違えば問題はドメインに、struct ハッシュだけが違えば問題は types か message にあります。</P>
        <List>
          <Item>
            <strong>chainId が誤っている。</strong> テストネットで作った署名はメインネットでは検証に通らず、
            誤ったネットワークに接続したウォレットは誤ったドメインに署名します。
          </Item>
          <Item>
            <strong>verifyingContract が誤っている。</strong> プロキシの背後にある場合は、実装ではなく
            プロキシのアドレス (ユーザーが呼び出すアドレス) を使ってください。
          </Item>
          <Item>
            <strong>version や name が一致しない。</strong> コントラクトがハッシュするのとまったく同じ文字列を
            使ってください。メインネットの USDC は <C>USD Coin</C> と <C>2</C> で、<C>USDC</C> と{" "}
            <C>1</C> ではありません。
          </Item>
          <Item>
            <strong>ドメインのフィールドが不足または過剰。</strong> <C>salt</C> を含むドメインや{" "}
            <C>verifyingContract</C> を含まないドメインは、ドメインの型文字列が異なります。
          </Item>
          <Item>
            <strong>フィールドの順序や型が Solidity の struct と異なる。</strong> 型文字列は
            コントラクトの型ハッシュと 1 文字単位で一致していなければなりません。
          </Item>
          <Item>
            <strong>nonce が使用済み、または期限切れ。</strong> ハッシュが正しくても、呼び出しが
            revert することがあります。
          </Item>
        </List>
        <P>
          ダイジェストが一致したら、問題は署名そのものにあります。
          <ToolLink id="ecdsa-signature" locale="ja">署名を r、s、v に分割</ToolLink> して各部分を確認したり、{" "}
          <ToolLink id="keccak-hash" locale="ja">keccak256 ハッシュ</ToolLink> ツールで型ハッシュだけを
          計算したりできます。
        </P>
      </Section>

      <Section title="コードで計算する">
        <P>viem はツールと同じ 4 つの部分を受け取ります。</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          ethers v6 では <C>TypedDataEncoder.hash(domain, types, value)</C> がダイジェストを返します。
          types は <C>EIP712Domain</C> を含めずに渡してください。ethers はドメインオブジェクトから
          ドメイン型を組み立て、プライマリ型も自動で判定します。
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          オンチェーンでは、OpenZeppelin の <C>EIP712</C> コントラクトが <C>name</C>、<C>version</C>、
          現在の chain id、<C>address(this)</C> からドメインを組み立て、
          <C>_hashTypedDataV4(structHash)</C> がダイジェストを返します。
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          署名やコントラクト開発に役立つその他のツールは{" "}
          <PageLink href="/?category=web3" locale="ja">Web3 開発者ツール</PageLink> にあります。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "signTypedData 用の EIP-712 ダイジェストはどう計算しますか?",
      answer:
        "signTypedData ペイロードの domain、types、message、プライマリ型を上の計算ツールに貼り付け、「ハッシュを計算」を押してください。ダイジェストは 0x1901、ドメインセパレーター、メッセージの struct ハッシュを連結したものの keccak256 です。コードでは、viem の hashTypedData や ethers の TypedDataEncoder.hash が同じ値を返します。",
    },
    {
      question: "EIP-712 のドメインセパレーターとは何ですか?",
      answer:
        "EIP712Domain struct (アプリ名、バージョン、chain id、検証コントラクト、任意の salt) の hashStruct です。署名を 1 つのチェーン上の 1 つのコントラクトに結び付けるため、他の場所でリプレイできなくなります。コントラクトは通常これを DOMAIN_SEPARATOR() として公開しています。",
    },
    {
      question: "EIP-712 の署名がオンチェーンで検証に通らないのはなぜですか?",
      answer:
        "多くの場合、ドメインがコントラクトのものと異なっています。chainId の誤り、プロキシではなく実装のアドレス、name や version の文字列の違い、ドメインのフィールドの過不足などです。ドメインセパレーターが一致するなら、型文字列と struct ハッシュを比較し、次に nonce と deadline を確認してください。",
    },
    {
      question: "0x1901 プレフィックスは何を意味しますか?",
      answer:
        "0x19 は署名データが有効な Ethereum トランザクションにならないようにする ERC-191 のプレフィックスで、0x01 は構造化データ用のバージョンバイトです。これは続く 32 バイトがドメインセパレーターであることを意味します。その後にメッセージの struct ハッシュが続きます。",
    },
    {
      question: "EIP712Domain のどのフィールドが必須ですか?",
      answer:
        "個別に必須のものはありません。仕様では、name、version、chainId、verifyingContract、salt のうち、各プロトコルにとって意味のあるフィールドだけを含めればよいとされています。重要なのは、署名者とコントラクトがまったく同じフィールドの組を同じ順序で使うことです。",
    },
    {
      question: "EIP-712 ではネストした struct や配列はどうハッシュされますか?",
      answer:
        "ネストした struct のフィールドはその struct の hashStruct としてエンコードされ、その定義は名前順に並べて親の型文字列の後ろに付け加えられます。配列は各要素のエンコードを連結したものの keccak256 として、string と bytes の値は内容の keccak256 としてエンコードされます。",
    },
  ],
};
