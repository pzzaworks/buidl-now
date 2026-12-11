import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0 (偶数) / 1 (奇数)", "personal_sign、EIP-712、そして Solidity の ecrecover が期待する形式"],
  ["00 / 01", "0 / 1", "0 (偶数) / 1 (奇数)", "型付き（EIP-2930、EIP-1559）トランザクションと同じ、生の y パリティ"],
  ["25 / 26", "37 / 38", "0 (チェーン ID: 1) / 1 (チェーン ID: 1)", "チェーン 1 上の EIP-155 レガシートランザクション"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "ECDSA 署名パーサー：r、s、v に分割",
  features: [
    "65 バイトの Ethereum 署名を r、s、v に分割",
    "v が 27/28 と 0/1 の場合は y パリティを、35 以上の EIP-155 の v の場合はチェーン ID を表示",
    "それ以外の v の値はチェーン ID を推測せず、無効として警告",
    "64 バイトの EIP-2098 コンパクト署名を r、s、v、y パリティにデコード",
    "high-s（EIP-2）の署名を警告し、等価な low-s の署名を表示",
    "0x プレフィックスは省略可能で、前後の空白は無視",
    "ネットワークリクエストなしで、入力と同時に解析",
  ],
  body: (
    <>
      <Section title="署名を r、s、v に分割する">
        <P>
          署名を<strong>署名 (hex 文字列)</strong>に貼り付けます。ツールは入力と同時に解析し（<strong>解析</strong>ボタンを押すと同じ処理がもう一度実行されます）、4 つのフィールドを表示します。それぞれ hex 表記の<strong>コンポーネント: r</strong>、<strong>コンポーネント: s</strong>、<strong>コンポーネント: v</strong>{" "}
          と、<strong>Y パリティ</strong>です。<strong>リセット</strong>を押すとすべて消去されます。
        </P>
        <P>
          次の例は、デモ用の秘密鍵 <C>{demoKey}</C>（アドレス <C>{demoAddress}</C>）で <C>Hello World!</C> を{" "}
          <C>personal_sign</C>{" "}
          で署名したものです。このような鍵は簡単に推測できるデモ用の鍵で、誰でもこれを使って署名できます。そのアドレスには絶対に資金を送らないでください。
        </P>
        <Pre label="入力">{signature}</Pre>
        <Pre label="出力">{`
コンポーネント: r  ${r}
コンポーネント: s  ${s}
コンポーネント: v  0x1c (28)
Y パリティ         1 (奇数)
`}</Pre>
        <P>
          <C>0x</C>{" "}
          プレフィックスは省略可能で、前後のスペースや改行は無視されます。大文字の <C>0X</C> や hex 以外の文字が含まれると <C>無効な hex 文字列</C>{" "}
          になり、長さが 128 または 130 の hex 文字以外だと{" "}
          <C>署名は 64 または 65 bytes (128 または 130 hex 文字) である必要があります</C>{" "}
          になります。ツールは r と s が 1 から n - 1 の範囲にあるかを確認し、s が大きい場合は警告しますが、署名がどのメッセージに対応するかは確認しません。
        </P>
      </Section>

      <Section title="r、s、v とは">
        <P>
          Ethereum は <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext>{" "}
          曲線上の ECDSA で署名します。署名者は使い捨ての数 k を選び、点 k·G を計算して、その x 座標（mod n）を<strong>r</strong>とします。<strong>s</strong>{" "}
          は r をメッセージハッシュと秘密鍵に結びつけます。それぞれ 32 バイトです。r と s だけでは、その署名を作った可能性のある公開鍵が 2 つあります。<strong>v</strong>{" "}
          は k·G の y 座標が偶数か奇数か（y パリティ）を記録することで、そのどちらなのかを示します。これにより、<C>ecrecover</C>{" "}
          はハッシュと署名からアドレスを返せるのです。
        </P>
        <P>65 バイト形式は r、s、そして 1 バイトの v の順に並びます。v バイトには 3 つのスタイルがあります：</P>
        <Table head={["v バイト", "10 進数", "表示される Y パリティ", "使われる場所"]} rows={vRows} />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> はレガシートランザクションに対して{" "}
          <C>v = chainId × 2 + 35 + yParity</C>{" "}
          と定めているので、チェーン ID を持つのは 35 以上の v だけです。<C>chainId = (v - 35) &gt;&gt; 1</C>{" "}
          で、y パリティは <C>v - 35</C>{" "}
          の最下位ビットです。1 バイトに収まるチェーン ID は 110（v = 255）までなので、ほとんどのネットワークの EIP-155 の値は 65 バイトの署名には現れません。それ以外の v（2 から 26、29 から 34）は有効なリカバリー値ではありません。ツールは Y パリティを{" "}
          <C>不明（無効な v）</C> と表示し、v = 29 の場合は次のように警告します：{" "}
          <C>
            v = 29 は有効なリカバリー値ではありません。27 または 28、0 または 1、あるいは 35 以上の EIP-155 の値（chainId × 2 + 35 + Y パリティ）が必要です。
          </C>{" "}
          メッセージ署名にこのような v があるのは、たいてい署名が壊れているか、組み立て方を間違えているためです。
        </P>
      </Section>

      <Section title="64 バイトのコンパクト署名（EIP-2098）">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>{" "}
          は、正規の（low-s の）署名では常に 0 になる s の最上位ビットに y パリティを格納することで、v バイトを省きます。このとき、後半の 32 バイトは <C>yParityAndS</C>{" "}
          と呼ばれます。v が 0 または 1 の場合と混同しないでください。そちらは生の y パリティを持つ 65 バイトの署名であり、コンパクト署名ではありません。例の署名のコンパクト形式は、r の後に次の値が続きます：
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          ツールは 64 バイトの入力を EIP-2098 としてデコードします。2 番目のワードの最上位ビットが y パリティで、それをクリアすると s になります。ここでは先頭の hex 桁 <C>d</C> が <C>5</C>{" "}
          になるので、<strong>コンポーネント: s</strong>には <C>{s}</C>、<strong>コンポーネント: v</strong>には <C>0x1c (28)</C>（コンパクト署名は v を持たないので 27 + y パリティ）、<strong>Y パリティ</strong>には <C>1 (奇数)</C>{" "}
          が表示されます。65 バイトの署名と同じ値です。フィールドの上の注記には、元の <C>yParityAndS</C>{" "}
          ワードがもう一度表示されます。
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="low-s と malleability（展性）">
        <P>
          有効な署名 (r, s) にはそれぞれ、パリティが逆の 2 つ目の署名 (r, n − s) が存在し、同じアドレスが復元されます。
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext>{" "}
          以降、トランザクションでは小さいほうの値、つまり s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>{" "}
          を使う必要があり、OpenZeppelin の <C>ECDSA</C>{" "}
          などのライブラリは大きい s を拒否します。素の <C>ecrecover</C> は拒否しません。
        </P>
        <P>
          ツールは大きい s を警告します。例の署名を反転させた対の署名 <C>{highS}</C> では、s が{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>、v が{" "}
          <C>0x1b (27)</C>、Y パリティが <C>0 (偶数)</C> と表示され、次の警告が出ます：{" "}
          <C>
            高い s: s が n/2 より大きいです。EIP-2 はトランザクションでこの形式を拒否し、OpenZeppelin の ECDSA などのライブラリも拒否します。low-s の対になる署名（n - s と反対の Y パリティ）でも同じ署名者が復元されます。
          </C>{" "}
          フィールドの下にある<strong>正規化された low-s 署名</strong>には、対になる署名が入力と同じ形式で表示されます。この例では元の署名に戻ります。v バイトはそのスタイルの中で反転します。27 と 28 が入れ替わり、0 と 1 が入れ替わり、EIP-155 の v は 1 だけずれます。v が無効な場合はパリティが不明なので、警告だけが表示されます。
        </P>
      </Section>

      <Section title="よくあるミスと関連ツール">
        <List>
          <Item>
            <strong>ecrecover に 0/1 を渡す。</strong>Solidity の <C>ecrecover</C>{" "}
            は 27 または 28 を期待します。生の y パリティには先に 27 を足してください。
          </Item>
          <Item>
            <strong>バイト順の間違い。</strong>Ethereum の 65 バイトのレイアウトは r、s、v の順です。3 つを別々のフィールドで返す API もあり、Bitcoin 形式のメッセージ署名ではリカバリーバイトが先頭に来ます。貼り付ける前に r、s、v の順にバイトを組み直してください。
          </Item>
          <Item>
            <strong>分割位置の間違い。</strong>r は <C>0x</C>{" "}
            の後の hex 文字の 1 から 64 文字目、s は 65 から 128 文字目、v は 129 から 130 文字目です。どこかに余分なバイトが 1 つあるだけですべてのフィールドがずれるので、ツールはそれ以外の長さを拒否します。
          </Item>
          <Item>
            <strong>パーサーに検証を期待する。</strong>解析はバイトを分割するだけです。メッセージに誰が署名したかを確認するには<ToolLink id="signature-verifier" locale="ja">署名検証</ToolLink>を、EIP-712 のダイジェストを計算するには{" "}
            <ToolLink id="eip712-hasher" locale="ja">EIP-712 メッセージハッシャー</ToolLink>を使ってください。
          </Item>
        </List>
        <P>
          このツールはブラウザ内で動作し、ネットワークリクエストを送りません。署名は秘密鍵を明かさない公開データなので、ここで解析しても安全です。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum の署名を r、s、v に分割するには?",
      answer:
        "65 バイトの hex 署名を使います。r は最初の 32 バイト、s は次の 32 バイト、v は最後の 1 バイトです。ツールに貼り付けると、3 つの部分と y パリティが表示されます。viem では parseSignature が同じ処理を行います。",
    },
    {
      question: "v = 27/28 と v = 0/1 の違いは何ですか?",
      answer:
        "どちらも同じ y パリティのビットを表します。27 と 28 は personal_sign、EIP-712、Solidity の ecrecover で使われる慣習で、0 と 1 は型付きトランザクションで使われる生のパリティです。変換するには 27 を足すか引きます。",
    },
    {
      question: "EIP-2098 のコンパクト署名とは何ですか?",
      answer:
        "v バイトを別に持つ代わりに、s の最上位ビットに y パリティを格納する 64 バイトの署名です。ツールはこれをデコードします。最上位ビットから y パリティが得られ、それをクリアすると s になり、v は 27 にパリティを足した値として表示されます。65 バイトの署名で v が 0 または 1 なのは生の y パリティであり、EIP-2098 ではありません。",
    },
    {
      question: "このツールは high-s や無効な署名をチェックしますか?",
      answer:
        "一部はチェックします。s が n/2 を超える場合（EIP-2 で禁止）は警告して等価な low-s の署名を表示し、r や s が 1 から n - 1 の範囲外ならそれを指摘し、v が 0、1、27、28、35 以上のいずれでもない場合も指摘します。署名がどのメッセージに対応するかは確認しないので、それには署名検証ツールを使ってください。",
    },
  ],
};
