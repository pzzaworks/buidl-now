import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "デフォルト。最初のアドレス（Hardhat の account #0）"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "2 番目のアドレス（account #1）"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "3 番目のアドレス（account #2）"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "2 番目のアカウント、最初のアドレス"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "4 階層の旧式レイアウト"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "マルチチェーン EVM アドレス導出ツール",
  features: [
    "12、15、18、21、24 語のニーモニックまたは秘密鍵から EVM アドレスを導出",
    "導出の前に、フレーズを BIP-39 の英語単語リストとチェックサムで検証",
    "フレーズの大文字と小文字、余分なスペースや改行は無視",
    "BIP-32 の導出パスを自由に指定可能（デフォルトは m/44'/60'/0'/0/0）",
    "よく使われる Ethereum のパスをワンクリックで設定",
    "Ethereum、BSC、Polygon、Arbitrum、Optimism、Avalanche、Base のアドレスをエクスプローラーへのリンクつきで表示",
    "秘密鍵のフィールドはマスク表示",
    "ネットワークリクエストなしでブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="シードフレーズや鍵から EVM アドレスを導出する">
        <P>
          <strong>入力タイプ</strong>で<strong>ニーモニックフレーズ</strong>（デフォルト）か<strong>秘密鍵</strong>を選びます。フレーズの場合は単語を入力し、必要に応じて<strong>導出パス</strong>を変更します。鍵の場合は、マスクされたフィールドに 64 文字の hex を <C>0x</C>{" "}
          つきまたはなしで貼り付けます。<strong>アドレスを導出</strong>を押します。
        </P>
        <P>
          <strong>チェーン全体のアドレス</strong>の下に、Ethereum（チェーン ID 1）、BSC（56）、Polygon（137）、Arbitrum（42161）、Optimism（10）、Avalanche C-Chain（43114）、Base（8453）が一覧表示されます。各カードにはコピーボタンと<strong>エクスプローラーで表示</strong>のリンクがあります。その下の<strong>一般的な導出パス</strong>では、4 つのパスが<strong>使用</strong>ボタンつきで表示されます。このボタンはパスのフィールドを埋めるだけなので、新しいアドレスを見るにはもう一度<strong>アドレスを導出</strong>を押してください。<strong>リセットしてデータを消去</strong>を押すと、入力と結果が消去されます。
        </P>
        <P>
          7 つのカードには常に同じアドレスが表示されます。ツールは Ethereum 形式のアドレスを 1 つ導出し、それを使うチェーンを一覧にしているだけで、Bitcoin、Solana、Cosmos などの EVM 以外のアドレスは生成しません。アカウントはどのチェーンでも同じですが、残高、nonce、コントラクトの状態はそれぞれ別です。
        </P>
      </Section>

      <Section title="公開テストフレーズを使った例">
        <P>
          次のフレーズは Hardhat と Anvil のデフォルトです。あらゆる場所で公開されており、パブリックネットワーク上でそのアドレスに送られたものは数秒で持ち去られるので、学習とテストにだけ使ってください。
        </P>
        <Pre label="公開テスト用ニーモニック">{testPhrase}</Pre>
        <Table head={["パス", "アドレス", "メモ"]} rows={pathRows} />
        <P>
          このフレーズは単語リストとチェックサムのチェックを通過します。<strong>秘密鍵</strong>に切り替え、Hardhat と Anvil が起動時に最初に表示する account #0 の秘密鍵を貼り付けると、デフォルトのパスと同じ{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>{" "}
          になります。その鍵はそのパスでフレーズから導出されたものだからです。
        </P>
      </Section>

      <Section title="フレーズがアドレスになるまで">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            は、PBKDF2-HMAC-SHA512 を 2048 ラウンド、ソルトを <C>mnemonic</C>{" "}
            と任意のパスフレーズとして、フレーズを 64 バイトのシードに引き伸ばします。
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            はシードをマスターキーに変換し、パスを 1 階層ずつたどります。アポストロフィは強化（hardened）された階層を表します。
          </Item>
          <Item>
            パスの末端の鍵からアドレスが得られます。secp256k1 の公開鍵を Keccak-256 でハッシュし、最後の 20 バイトを取ります。
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          は各階層の意味を <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>{" "}
          と定めています。purpose は 44 で、coin type 60 は{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>{" "}
          のレジストリで Ether を表します。BSC や Polygon などの EVM ネットワークは coin type 60 を流用しているので、1 つのフレーズからどのネットワークでも同じアドレスが得られます。
        </P>
        <SubSection title="ウォレットはどのパスを使っているか">
          <P>
            MetaMask や Hardhat と Anvil のテストアカウントを含め、ほとんどのウォレットは最後の階層でアドレスを数えます：<C>m/44&apos;/60&apos;/0&apos;/0/i</C>。Ledger Live は代わりに 3 番目の階層でアカウントを数えます：<C>m/44&apos;/60&apos;/i&apos;/0/0</C>。古い Ledger や MyEtherWallet の環境では 4 階層の <C>m/44&apos;/60&apos;/0&apos;/i</C>{" "}
            が使われていました。復元したウォレットで空のアカウントが表示される場合は、フレーズが間違っていると決めつける前に、これらのレイアウトを試してください。
          </P>
          <P>
            フィールドは、ほかの coin type を含むあらゆる BIP-32 パスを受け付けます。<C>m/44&apos;/0&apos;/0&apos;/0/0</C>（Bitcoin の coin type）を指定しても、ツールが表示するのは Bitcoin のアドレスではなく Ethereum のアドレスで、テストフレーズの場合は{" "}
            <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C> です。
          </P>
        </SubSection>
      </Section>

      <Section title="入力のルールとエラーメッセージ">
        <List>
          <Item>
            <strong>12、15、18、21、24 語。</strong>それ以外の語数では、たとえば{" "}
            <C>ニーモニックは 12、15、18、21、24 語のいずれかである必要があります (3 語)</C>{" "}
            と表示されます。
          </Item>
          <Item>
            <strong>大文字と小文字、スペースは関係ありません。</strong>フレーズは Unicode の NFKD で正規化されて小文字になり、スペース、タブ、改行の連続はすべて 1 つの区切りとして扱われます。T が大文字の <C>Test test test ... junk</C>、すべて大文字のフレーズ、1 行に 1 語ずつのフレーズ、末尾にスペースがあるフレーズは、どれも account #0 の{" "}
            <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>{" "}
            を導出します。最初の単語を自動で大文字にするスマートフォンのキーボードでも問題ありません。
          </Item>
          <Item>
            <strong>すべての単語が BIP-39 の英語単語リストにある必要があります。</strong>不明な単語はエラーに列挙されるので、<C>junk</C> の代わりに <C>junky</C>{" "}
            と入力すると <C>BIP-39 英語単語リストにない単語: junky</C> と表示されます。
          </Item>
          <Item>
            <strong>チェックサムが一致する必要があります。</strong>最後の単語には、ほかの単語に対する SHA-256 チェックサムの数ビットが含まれており、入れ替わった単語や間違った単語のほとんどを検出できます。<C>test</C>{" "}
            を 12 回並べたものは有効な単語だけでできていますが、このチェックに失敗します：{" "}
            <C>BIP-39 チェックサムが無効です。すべての単語は単語リストにありますが、フレーズとして整合しません。打ち間違い、順序の入れ替わり、抜けている単語を確認してください。</C>{" "}
            チェックサムを通過してしまう打ち間違い（12 語の場合は約 16 分の 1）では別のウォレットが導出されるので、結果を想定しているアドレスと比較してください。
          </Item>
          <Item>
            <strong>パスフレーズには非対応。</strong>BIP-39 のパスフレーズ（「25 番目の単語」）で保護されたウォレットは別のアドレスを導出するので、このツールでは再現できません。
          </Item>
          <Item>
            <strong>パスのエラー。</strong><C>m</C> で始まらないパスでは{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>{" "}
            と表示されます。秘密鍵モードではパスは無視されます。
          </Item>
          <Item>
            <strong>秘密鍵のエラー。</strong>フィールドが空なら <C>秘密鍵が必要です</C>、長さが違えば{" "}
            <C>無効な秘密鍵の長さです（64 文字の hex である必要があります）</C>、hex 以外の文字が含まれていればライブラリの{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C> が表示されます。
          </Item>
        </List>
      </Section>

      <Section title="安全性とプライバシー">
        <P>
          ツールは viem の <C>mnemonicToAccount</C> と <C>privateKeyToAccount</C>{" "}
          を使って、すべてをブラウザ内で導出します。ネットワークリクエストは行わず、何も保存しません。<strong>エクスプローラーで表示</strong>のリンクは、クリックしたときにだけ新しいタブでエクスプローラーを開き、送るのはアドレスだけで、フレーズや鍵は決して送りません。
        </P>
        <P>
          シードフレーズは、すべてのパス、すべてのチェーンのすべてのアドレスを支配します。実際の資金があるフレーズは、このサイトを含め、自分で監査していない Web サイトには絶対に入力しないでください。拡張機能やマルウェアがページを読み取れるからです。ここではテスト用のフレーズを使い、実際のアドレスはハードウェアウォレット上か、ライブラリを使ってオフラインで導出してください。Web ページに貼り付けたことのあるフレーズは、漏洩したものとして扱うべきです。
        </P>
        <P>
          関連ツール：1 つの鍵だけなら<ToolLink id="private-key-to-address" locale="ja">秘密鍵からアドレスへ変換</ToolLink>
          、コピーしたアドレスを確認するなら<ToolLink id="address-checksum" locale="ja">アドレスチェックサム</ToolLink>変換ツール。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "アドレスはどの EVM チェーンでも同じですか?",
      answer:
        "はい。Ethereum、BSC、Polygon、Arbitrum、Optimism、Avalanche C-Chain、Base は同じ鍵から同じ方法でアドレスを導出するので、1 つの鍵やフレーズからすべてのチェーンで同じ 1 つのアドレスが得られます。ただし、残高、nonce、コントラクトの状態はチェーンごとに別です。",
    },
    {
      question: "MetaMask はどの導出パスを使っていますか?",
      answer:
        "MetaMask は m/44'/60'/0'/0/i を使います。i は最初のアドレスなら 0、2 番目なら 1 というように増えていきます。これはこのツールのデフォルトのパスでもあります。Ledger Live は代わりに m/44'/60'/i'/0/0 を使います。",
    },
    {
      question: "シードフレーズからウォレットと違うアドレスが出るのはなぜですか?",
      answer:
        "たいていは、ウォレットが別の導出パスを使っているか、BIP-39 のパスフレーズを設定しています。ツールは不明な単語や BIP-39 のチェックサムに失敗するフレーズを拒否しますが、たまたまチェックサムを通過する打ち間違いでは、有効そうに見える別のウォレットが導出されます。大文字と小文字やスペースは結果に影響しません。",
    },
    {
      question: "このツールで Bitcoin や Solana のアドレスを導出できますか?",
      answer:
        "いいえ。導出するのは 1 つの EVM アドレスで、それを 7 つの EVM チェーン向けに一覧表示します。パスの coin type を変えても、生成されるのは Ethereum 形式のアドレスです。",
    },
    {
      question: "ここにニーモニックを入力しても安全ですか?",
      answer:
        "ツールはブラウザ内で動作し、ネットワークリクエストは行いませんが、実際の資金があるフレーズは決して Web サイトに入力すべきではありません。ここではテスト用のフレーズを使い、実際のアドレスはハードウェアウォレット上かオフラインで導出してください。",
    },
  ],
};
