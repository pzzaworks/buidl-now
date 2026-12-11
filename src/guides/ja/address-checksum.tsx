import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["すべて大文字", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["すべて大文字", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["すべて小文字", "0xde709f2102306220921060314715629080e2fb77"],
  ["すべて小文字", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["大小混在", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["大小混在", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["大小混在", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["大小混在", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "EIP-55 アドレスチェックサム変換ツール",
  features: [
    "有効な Ethereum アドレスを EIP-55 の大文字小文字混在のチェックサム形式に変換",
    "貼り付けたアドレスがすでに正しくチェックサム化されているかを判定",
    "チェックサムが誤っている大文字小文字混在のアドレス (タイプミスの兆候) を警告",
    "小文字、大文字、大小混在の入力に対応し、前後の空白は自動で除去",
    "0x と 40 文字の 16 進数以外の入力は拒否",
    "チェックサム化した結果にコピーボタン付き",
    "viem の getAddress を使ってブラウザ内で実行し、ネットワークリクエストは発生しない",
  ],
  body: (
    <>
      <Section title="Ethereum アドレスをチェックサム化する">
        <P>
          アドレスを <strong>Ethereum アドレス</strong> に貼り付け、{" "}
          <strong>チェックサムに変換</strong> を押します。ツールは次の 4 つのメッセージのいずれかを返します。
        </P>
        <List>
          <Item>
            <strong>すでに正しいチェックサム形式 (EIP-55) です</strong>: 貼り付けた内容が、1 文字単位で
            チェックサム形式とまったく同じです。
          </Item>
          <Item>
            <strong>チェックサム形式 (EIP-55) に変換しました</strong>: 貼り付けたのはすべて小文字、または
            すべて大文字のアドレスで、チェックサムを含んでいません。チェックサム形式は{" "}
            <strong>チェックサムアドレス (EIP-55)</strong> にコピーボタン付きで表示されます。
          </Item>
          <Item>
            <strong>チェックサムが無効です: 大文字と小文字の並びが EIP-55 と一致しません</strong>:
            大文字小文字混在のアドレスを貼り付けましたが、その大文字小文字の並びが EIP-55 の形式になっていません。
            ツールは入力した文字の EIP-55 形式も表示しますが、使用前にアドレスを確認するよう警告を添えます。
          </Item>
          <Item>
            <strong>無効な Ethereum アドレス</strong>: 入力が <C>0x</C> にちょうど 40 文字の
            16 進数が続く形になっていません。
          </Item>
        </List>
        <P>
          アドレス前後の空白や改行は除去されます。それ以外については、入力は小文字の <C>0x</C> に
          40 文字の 16 進数が続く形でなければなりません。プレフィックスがない場合、大文字の{" "}
          <C>0X</C> の場合、途中で切れたアドレス、<C>vitalik.eth</C> のような ENS 名は、いずれも{" "}
          <strong>無効な Ethereum アドレス</strong> になります。フィールドを編集すると前回の結果は消え、
          <strong>リセット</strong> を押すとすべてが空になります。
        </P>
      </Section>

      <Section title="結果の読み方: チェックサムなしとチェックサム誤り">
        <P>
          次の 3 つの入力はどれも同じ 20 バイトで、いずれも EIP-55 形式として{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> を表示します。違いを見分けるのは
          メッセージです。
        </P>
        <Table
          head={["入力", "メッセージ"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "チェックサム形式 (EIP-55) に変換しました"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "チェックサム形式 (EIP-55) に変換しました"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "チェックサムが無効です: 大文字と小文字の並びが EIP-55 と一致しません"],
          ]}
        />
        <P>
          最初の 2 つはチェックサムをまったく含まないため、変換するのが通常のケースです。EIP-55 では
          これらは有効なアドレスで、単に保護されていないだけです。3 つ目は大文字小文字混在で最後の文字だけが
          反転しており、これこそチェックサムが検出するためのものです。アドレスにタイプミスがあるか、
          手で編集された可能性があります。元の入手元で確認するまで資金を送らないでください。また、警告の下に
          表示される EIP-55 形式を修正版としてコピーしないでください。これは入力した文字の大文字小文字を
          付け直しただけのものです。
        </P>
      </Section>

      <Section title="EIP-55 の仕組み">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext> は 16 進数アドレスの
          大文字小文字にチェックサムを埋め込みます。そのためアドレスの長さは変わらず、大文字小文字を
          区別しないソフトウェアとの互換性も保たれます。
        </P>
        <List ordered>
          <Item><C>0x</C> を除いた 40 文字の 16 進数を小文字で書きます。</Item>
          <Item>そのテキスト (20 バイトではなく ASCII 文字) を Keccak-256 でハッシュします。</Item>
          <Item>
            各位置について、アドレスの文字が <C>a</C> から <C>f</C> の英字で、同じ位置のハッシュの
            ニブルが 8 以上であれば、その文字を大文字にします。数字は変わりません。
          </Item>
        </List>
        <P>EIP のテストベクター <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> の場合:</P>
        <Pre label="最初の 10 文字">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          アドレスには平均 15 文字の英字が含まれるため、チェックビットは 15 ビットになります。EIP では、
          打ち間違えたアドレスがチェックを通過してしまう確率を 0.0247% としています。チェックを担うのは
          英字だけなので、ハッシュの結果たまたま英字がすべて小文字、またはすべて大文字になるアドレスも
          正しくチェックサム化されています。EIP 自身のテストベクターにもそうした例が含まれており、
          ツールはそれらをすべてチェックサム化済みと判定します。
        </P>
        <Table head={["種類", "EIP-55 テストベクター"]} rows={vectors} />
      </Section>

      <Section title="よくある間違い">
        <List>
          <Item>
            <strong>小文字を誤りとみなす。</strong> すべて小文字のアドレスは有効です。保護するための
            チェックサムがないだけです。変換すれば、次にコピーする人のために保護が加わります。
          </Item>
          <Item>
            <strong>大文字小文字がアドレスの一部だと考える。</strong> チェックサムはチェーン上では何も
            変えません。<C>0x5aaeb6...</C> と <C>0x5aAeb6...</C> は同じアカウントです。
          </Item>
          <Item>
            <strong>ハードコードしたアドレスをそのまま Solidity に貼り付ける。</strong> コンパイラは
            チェックサム形式でないアドレスリテラルを拒否するので、先にここで変換してください。
          </Item>
          <Item>
            <strong>検証に誤ったライブラリ関数を使う。</strong> viem では{" "}
            <C>isAddress</C> はデフォルトで厳格で、壊れた大文字小文字混在のチェックサムには false を
            返します。一方 <C>getAddress</C> は修正した形式を黙って返します。このツールは入力を{" "}
            <C>getAddress</C> の結果と比較し、不一致を警告します。ethers v6 の <C>getAddress</C> は、
            チェックサムが誤っている大文字小文字混在の入力に対して例外を投げます。
          </Item>
          <Item>
            <strong>チェーン固有のチェックサム。</strong> 一部のネットワークは{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext> を使い、ハッシュに
            chain id を混ぜます。このツールが計算するのは素の EIP-55 だけです。
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="プライバシーと関連ツール">
        <P>
          変換は viem の <C>getAddress</C> を使ってブラウザ内で実行されます。ツールはネットワーク
          リクエストを行わず、貼り付けた内容も保存しません。そのため、アドレスが存在するか、資金を
          保有しているかを確認することはありません。
        </P>
        <P>
          Keccak-256 ハッシュを自分で計算するには{" "}
          <ToolLink id="keccak-hash" locale="ja">keccak256 ハッシュ</ToolLink> ツールを使ってください。
          鍵に対応するアドレスを求めるには{" "}
          <ToolLink id="private-key-to-address" locale="ja">秘密鍵からアドレスへ変換</ToolLink>
          、ENS 名をアドレスに変換するには{" "}
          <ToolLink id="ens-resolver" locale="ja">ENS 名リゾルバー</ToolLink> を使ってください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "EIP-55 チェックサムアドレスとは何ですか?",
      answer:
        "大文字小文字を混在させて書いた Ethereum アドレスで、各英字の大文字小文字がチェックサムを表しています。小文字にしたアドレスの Keccak-256 ハッシュで対応するニブルが 8 以上のとき、その英字は大文字になります。ウォレットは送金前のタイプミス検出にこれを使います。",
    },
    {
      question: "Ethereum アドレスのチェックサムが有効かどうかはどう確認できますか?",
      answer:
        "ツールに貼り付けて「チェックサムに変換」を押してください。「すでに正しいチェックサム形式 (EIP-55) です」は大文字小文字が正しいことを意味します。「チェックサムが無効です」は大文字小文字混在のアドレスの並びが誤っていることを意味するので、入手元で確認してください。「チェックサム形式 (EIP-55) に変換しました」は、入力がすべて小文字またはすべて大文字で、確認すべきチェックサムがなかったことを意味します。",
    },
    {
      question: "小文字の Ethereum アドレスは有効ですか?",
      answer:
        "はい。小文字の形式とチェックサム形式は同じアカウントを指します。小文字にはチェックサムがないだけなので、タイプミスがあっても検出できません。ツールはそれをチェックサム形式に変換します。",
    },
    {
      question: "アドレスが無効と表示されるのはなぜですか?",
      answer:
        "ツールが受け付けるのは、小文字の 0x プレフィックスにちょうど 40 文字の 16 進数が続く形式です。アドレス前後の空白は除去されますが、プレフィックスがない、または大文字の 0X プレフィックス、短縮されたアドレス、ENS 名は拒否されます。",
    },
  ],
};
