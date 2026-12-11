import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Ethereum 署名検証 (personal_sign)",
  features: [
    "EIP-191 personal_sign メッセージ署名から署名者アドレスを復元",
    "期待される署名者アドレスとの比較 (任意)",
    "v が 27/28 または 0/1 の 65 バイト署名と、64 バイトの EIP-2098 コンパクト署名に対応",
    "不正な形式の署名や無効な期待アドレスにはわかりやすいエラーメッセージを表示",
    "Sign-In with Ethereum のテキストのような複数行のメッセージにも対応",
    "viem の recoverMessageAddress を使い、ネットワークリクエストなしでブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="署名されたメッセージを検証する">
        <P>
          署名されたテキストをそのまま <strong>元のメッセージ</strong> に、署名を{" "}
          <strong>署名（65 または 64 バイトの hex）</strong> に貼り付けて、<strong>署名を検証</strong>{" "}
          を押します。ツールは署名を作成したアドレスを復元し、<strong>復元された署名者アドレス</strong>{" "}
          に表示します。
        </P>
        <P>
          <strong>期待される署名者アドレス（任意）</strong>{" "}
          も入力すると、ツールはそれが有効なアドレスかどうかを確認し、大文字と小文字を区別せずに 2 つを比較して、
          <strong>署名は期待されるアドレスと一致します</strong> または{" "}
          <strong>署名は期待されるアドレスと一致しません</strong>{" "}
          と表示します。結果はもう一度ボタンを押したときにだけ変わります。<strong>リセット</strong>{" "}
          はすべての欄をクリアします。
        </P>
        <P>
          デモ用の秘密鍵{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>{" "}
          で作った署名で試してみてください。これは誰でも署名に使える、簡単に推測できるデモ用の鍵なので、そのアドレスに資金を置いてはいけません。
        </P>
        <Pre label="例">{`
Message    Hello, Ethereum!
Signature  ${signature}
Recovered  ${signer}
`}</Pre>
      </Section>

      <Section title="何が署名されるのか: EIP-191 personal_sign">
        <P>
          このツールは <C>personal_sign</C> (viem では <C>signMessage</C>、ethers では{" "}
          <C>signer.signMessage</C>) で作られた署名をチェックします。これらは{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext> のバージョン <C>0x45</C>{" "}
          に従います。ウォレットはテキストを直接署名するのではなく、プレフィックスを付けたテキストの Keccak-256
          ハッシュに署名します。
        </P>
        <Pre label="EIP-191 バージョン 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" is 16 bytes, so the wallet hashes
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          長さは UTF-8 のバイト数を 10
          進数で書いたものです。このプレフィックスにより、署名されたメッセージが有効なトランザクションになることはありません。ハッシュと署名から、
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> 上の ECDSA
          リカバリーによって公開鍵が得られ、そこからアドレスが得られます。
        </P>
        <SubSection title="リカバリーは常にアドレスを返す">
          <P>
            ECDSA リカバリーは、メッセージが間違っていても失敗せず、別のアドレスを返します。末尾のスペース 1
            つや小文字 1 文字だけで十分です。
          </P>
          <Table
            head={["メッセージ", "復元されたアドレス"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (末尾にスペース)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            つまり、復元されたアドレスだけでは何も証明できません。必ず期待されるアドレスを入力するか、結果を期待するアカウントと自分で比較してください。
          </P>
        </SubSection>
      </Section>

      <Section title="受け付ける形式とエラーメッセージ">
        <List>
          <Item>
            <strong>署名:</strong> 65 バイト、つまり 130 文字の 16 進数で、r、s、v の順です。v は 27/28 (<C>1b</C>/<C>1c</C>)
            または 0/1 です。high-s の署名も受け付けて同じ署名者を復元しますが、多くのコントラクトはこれを拒否します。
            <C>0x</C> プレフィックスは省略可能で、署名の前後のスペースや改行は無視されます。
          </Item>
          <Item>
            <strong>コンパクト署名:</strong> 64 バイト (128 文字の 16 進数) は{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>{" "}
            のコンパクト署名として読み取られます。r の後に <C>yParityAndS</C>{" "}
            が続き、2 つ目のワードの最上位ビットが y パリティです。復元されたアドレスの下に、ツールは{" "}
            <C>64 バイトの EIP-2098 コンパクト署名として読み取りました。Y パリティは後半 32 バイトの最上位ビットから取得しています。</C>{" "}
            と表示します。デモ用の鍵で署名した <C>Hello World!</C> のコンパクト形式は{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>{" "}
            で、<C>{signer}</C> が復元されます。
          </Item>
          <Item>
            <strong>期待されるアドレス:</strong> 有効なアドレスでなければなりません。小文字は使えますが、EIP-55
            チェックサムが壊れている大文字・小文字混在のアドレスや、その他の無効なテキストは{" "}
            <C>期待される署名者アドレスが有効なアドレスではありません。0x と 40 文字の hex を使用し、大文字と小文字が混在する場合は正しい EIP-55 チェックサムが必要です。</C>{" "}
            として拒否されます。
          </Item>
        </List>
        <P>それ以外の場合は、結果の代わりにエラーが表示されます。</P>
        <Table
          head={["入力", "エラー"]}
          rows={[
            ["空のメッセージ", <C key="e">署名されたメッセージを入力してください。</C>],
            ["空の署名", <C key="e">署名を入力してください。</C>],
            [<C key="i">0x1234zz</C>, <C key="e">署名が hex 文字列ではありません。</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                署名は 65 バイト（130 hex 文字）か、64 バイトの EIP-2098 コンパクト署名（128 hex 文字）である必要がありますが、4 hex 文字あります。
              </C>,
            ],
            [
              "v = 37 (EIP-155 のトランザクションの値)",
              <C key="e">サポートされていない v の値 37: メッセージ署名では 27 または 28（もしくは 0 または 1）を使います。</C>,
            ],
            [
              "r または s が曲線の位数の範囲外",
              <span key="e">
                <C>署名者を復元できませんでした:</C> の後に理由
              </span>,
            ],
          ]}
        />
        <P>
          署名の各部分を見るには、<ToolLink id="ecdsa-signature" locale="ja">ECDSA 署名パーサー</ToolLink>{" "}
          で r、s、v に分割できます。
        </P>
        <SubSection title="メッセージは常にテキスト">
          <P>
            メッセージ欄は改行も含めて 1 バイトずつ UTF-8 テキストとしてハッシュ化されます。<C>0x1234</C>{" "}
            のようなメッセージは 2 バイトではなく 6 文字として扱われます。アプリが生のバイト列に署名した場合 (viem の{" "}
            <C>signMessage({"{ message: { raw } }"})</C>)、ツールは別のアドレスを復元します。デモ用の鍵で署名したバイト列{" "}
            <C>0x1234</C> では <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C> が表示されます。
          </P>
        </SubSection>
      </Section>

      <Section title="このツールで検証しないもの">
        <List>
          <Item>
            <strong>EIP-712 の型付きデータ</strong> (<C>eth_signTypedData_v4</C>、permit、注文)。ハッシュの作り方が異なります。
            <ToolLink id="eip712-hasher" locale="ja">EIP-712 メッセージハッシャー</ToolLink> で計算してください。
          </Item>
          <Item>
            <strong>EIP-191 プレフィックスなしの、生の 32 バイトハッシュに対する署名</strong>。
          </Item>
          <Item>
            <strong>Safe などのスマートコントラクトウォレット</strong>。これらはオンチェーンで{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext> の{" "}
            <C>isValidSignature</C>{" "}
            を使ってチェックされ、RPC 呼び出しが必要です。このツールはオフラインで動作するので、コントラクトウォレットの署名からウォレットのアドレスは復元されません。
          </Item>
          <Item>
            <strong>Sign-In with Ethereum のルール。</strong> SIWE メッセージはただの <C>personal_sign</C>{" "}
            テキストなので、改行を含めてメッセージ全体を貼り付ければツールは署名者を復元できますが、ドメイン、nonce、有効期限はチェックしません。
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="プライバシー">
        <P>
          リカバリーは viem の <C>recoverMessageAddress</C>{" "}
          を使ってブラウザ内で行われます。ツールはネットワークリクエストを行わず、何も保存しません。署名からは署名者の公開鍵はわかりますが秘密鍵はわからないので、ここで署名をチェックしても秘密が漏れることはありません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum の署名付きメッセージを検証するにはどうすればよいですか?",
      answer:
        "メッセージをそのままと 65 バイトの署名 (または 64 バイトの EIP-2098 コンパクト署名) を貼り付け、期待するアドレスを入力して署名を検証を押します。ツールは EIP-191 personal_sign のハッシュから署名者を復元し、期待されるアドレスと一致するかどうかを表示します。",
    },
    {
      question: "復元されたアドレスが一致しないのはなぜですか?",
      answer:
        "最も多いのは、メッセージが 1 文字、スペース、改行の違いで異なっている場合で、リカバリーは別のアドレスを返します。その他の原因としては、EIP-712 の型付きデータや生のバイト列に対する署名、スマートコントラクトウォレットが考えられますが、いずれもこのツールでは検証しません。",
    },
    {
      question: "このツールが受け付ける署名形式は何ですか?",
      answer:
        "v が 27、28、0、1 のいずれかである 65 バイトの r、s、v 署名か、64 バイトの EIP-2098 コンパクト署名です。0x プレフィックスは省略可能で、前後の空白は無視されます。その他の長さ、16 進数以外の文字、その他の v の値では、何が問題かを示すエラーが表示されます。",
    },
    {
      question: "このツールで EIP-712 やスマートコントラクトウォレットの署名を検証できますか?",
      answer:
        "いいえ。扱えるのは通常のアカウントによる personal_sign (EIP-191) の署名だけです。型付きデータは別のハッシュを使い、コントラクトウォレットはオンチェーンで EIP-1271 を通じて検証されます。",
    },
  ],
};
