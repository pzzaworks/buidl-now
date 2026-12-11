import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "秘密鍵から Ethereum アドレスへの変換",
  features: [
    "secp256k1 の秘密鍵から、チェックサム付きの Ethereum アドレスを導出",
    "0x プレフィックスの有無を問わず 64 文字の 16 進数を受け付け",
    "秘密鍵の入力欄はマスク表示",
    "crypto.getRandomValues で 32 バイトのランダムな秘密鍵を生成",
    "形式が無効な秘密鍵や範囲外の秘密鍵について理由を説明",
    "ネットワークリクエストなしでブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="秘密鍵のアドレスを求める">
        <P>
          <strong>秘密鍵 (hex)</strong>に秘密鍵を貼り付けて<strong>アドレスに変換</strong>を押します。アドレスは EIP-55 チェックサム形式で、コピーボタン付きで<strong>パブリックアドレス</strong>に表示されます。秘密鍵の入力欄はパスワード欄なので、画面上ではマスクされます。
        </P>
        <P>
          <strong>ランダム生成</strong>は、ブラウザの <C>crypto.getRandomValues</C> による 32 バイトのランダムな値を入力欄に入れます。変換は行わないので、アドレスを見るには<strong>アドレスに変換</strong>を押してください。<strong>リセット</strong>は秘密鍵と結果をクリアします。
        </P>
        <P>
          最小の有効な秘密鍵であるデモ用の鍵 1 で試してみてください。これは簡単に推測できるデモ用の鍵です。誰でもこの鍵で署名でき、そのアドレスに送られた資金はボットによって数秒で抜き取られるので、絶対に資金を置かないでください。学習とテストにだけ使ってください。
        </P>
        <Pre label="デモ用の鍵 1 (絶対に資金を送らないこと)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="アドレスの導出方法">
        <P>
          Ethereum の秘密鍵は <C>1 ≤ k &lt; n</C> を満たす 256 ビットの数 <C>k</C> で、<C>n</C> は <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> 曲線 (SEC 2) の位数です。アドレスは 3 つのステップで求められます。
        </P>
        <List ordered>
          <Item>
            <strong>公開鍵。</strong>曲線の生成点に <C>k</C> を掛けます。結果は点 (x, y) で、通常は <C>0x04</C> の後に 32 バイトの x と 32 バイトの y を続けた非圧縮形式で書かれます。
          </Item>
          <Item>
            <strong>ハッシュ。</strong><C>0x04</C> プレフィックスを除いた x と y の 64 バイトの Keccak-256 を計算します。
          </Item>
          <Item>
            <strong>アドレス。</strong>ハッシュの末尾 20 バイトを残し、<ToolLink id="address-checksum" locale="ja">EIP-55 チェックサム</ToolLink>付きで書きます。
          </Item>
        </List>
        <Pre label="鍵 1 のステップごとの計算">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          <C>k = 1</C> の場合、公開鍵は生成点そのものです。そのため、その x 座標 <C>79be667e...</C> は secp256k1 の仕様書に載っています。
        </P>
        <P>
          どのステップも一方向です。鍵からアドレスへは進めますが、逆には戻れません。アドレスからは、公開鍵 (アカウントが何かに署名するまで) も秘密鍵もわかりません。ツールは viem の <C>privateKeyToAddress</C> で 3 つのステップすべてを実行します。
        </P>
      </Section>

      <Section title="ツールが受け付ける入力と表示されるエラー">
        <Table
          head={["入力", "結果"]}
          rows={[
            ["64 文字の 16 進数 (0x の有無、桁の大文字・小文字を問わない)", "アドレス"],
            ["空の入力欄", <C key="e">エラー: 秘密鍵を入力してください</C>],
            [
              "長さが違う、16 進数以外の文字がある、大文字の 0X プレフィックス、先頭のスペース",
              <C key="e">
                エラー: 無効な秘密鍵形式です。64 文字の hex である必要があります（0x プレフィックスの有無は問いません）
              </C>,
            ],
            ["0、または曲線の位数 n 以上の数", "ライブラリの範囲エラー (下記)"],
          ]}
        />
        <P>
          64 文字の 16 進数文字列がすべて鍵になるわけではありません。すべてゼロの値や、<C>n</C> から <C>0xff...ff</C> までの値は、内部で使っている secp256k1 ライブラリのエラーで拒否されます。このエラーは n を 10 進数で表示します。
        </P>
        <Pre label="鍵 0x00...00">{`
エラー: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          16 進数では、n は <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C> です。ランダムな 32 バイトの値が範囲外になる確率は約 2<sup>128</sup> 分の 1 なので、実際にこのエラーになるのは手で作った値だけです。
        </P>
        <SubSection title="受け付けないもの">
          <P>
            ツールが受け付けるのは生の秘密鍵だけです。シードフレーズは先に BIP-32 の導出を経る必要があるので、それには <ToolLink id="multi-chain-address-deriver" locale="ja">マルチチェーンアドレス導出</ToolLink>を使ってください。暗号化されたキーストアの JSON ファイル、Bitcoin の WIF 鍵、拡張鍵 (<C>xprv</C>) には対応しておらず、ツールが表示するのはアドレスだけで、公開鍵は表示しません。
          </P>
        </SubSection>
      </Section>

      <Section title="秘密鍵の安全性">
        <List>
          <Item>
            鍵を持つ人は、すべての EVM チェーンでそのアカウントを支配します。リセットもサポート窓口もありません。
          </Item>
          <Item>
            実際の資金がある鍵は、このサイトも含め、自分で監査していない Web サイトには絶対に貼り付けないでください。ツールはブラウザ内で動作して何も送信しませんが、ブラウザ拡張機能、クリップボードマネージャー、マルウェアは貼り付けた内容を読み取れます。
          </Item>
          <Item>
            本物の鍵のアドレスはオフラインで導出してください。信頼できるマシン上で viem などのライブラリを使ったコードで行い、鍵はソースに書かずに環境から読み込みます。
          </Item>
          <Item>
            Web ページ、チャット、スクリーンショット、git のコミットに入力した鍵は、漏洩したものとして扱い、資金を新しいアカウントに移してください。
          </Item>
          <Item>
            <strong>ランダム生成</strong>で作った鍵はテスト用アカウントには問題ありませんが、このページの中にしか存在せず、どこにも保存されません。
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="プライバシーと関連ツール">
        <P>
          導出はすべてブラウザ内で行われます。ツールはネットワークリクエストを送らず、鍵を保存せず、どのチェーンでもアドレスを照会しません。
        </P>
        <P>
          テスト用アカウントでメッセージに署名して確認するには、<ToolLink id="signature-verifier" locale="ja">署名検証</ToolLink>を参照してください。テスト用のシードフレーズを作るには、<ToolLink id="mnemonic-generator" locale="ja">BIP39 ニーモニックジェネレーター</ToolLink>を使ってください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "秘密鍵から Ethereum アドレスを求めるには?",
      answer:
        "秘密鍵の secp256k1 公開鍵を計算し、その 64 バイトを Keccak-256 でハッシュして、末尾 20 バイトを残します。64 文字の 16 進数の鍵を貼り付けてアドレスに変換を押すと、ツールがこれを行い、結果を EIP-55 チェックサム形式で書き出します。",
    },
    {
      question: "このツールに秘密鍵を貼り付けても安全ですか?",
      answer:
        "ツールはブラウザ内で動作してネットワークリクエストを送りませんが、それでも実際の資金がある鍵を、自分で監査していない Web サイトに貼り付けるべきではありません。ここではテスト用の鍵を使い、本物のアドレスは信頼できるマシン上でライブラリを使ってオフラインで導出してください。",
    },
    {
      question: "秘密鍵が拒否されるのはなぜですか?",
      answer:
        "ツールは、任意の小文字の 0x プレフィックスが付いた、スペースを含まないちょうど 64 文字の 16 進数を想定しています。すべてゼロの鍵や、secp256k1 曲線の位数以上の値も、有効な秘密鍵ではないため拒否されます。",
    },
    {
      question: "アドレスから秘密鍵を取り戻せますか?",
      answer:
        "いいえ。アドレスは、楕円曲線の乗算と Keccak-256 ハッシュという一方向のステップの連鎖の終点です。どちらも実質的に逆算できません。",
    },
  ],
};
