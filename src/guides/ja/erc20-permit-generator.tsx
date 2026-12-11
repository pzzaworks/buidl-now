import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "ERC-20 permit (EIP-2612) 型付きデータジェネレーター",
  features: [
    "EIP-2612 の Permit 型付きデータを eth_signTypedData_v4 の JSON で生成",
    "ドメインセパレーター、Permit 構造体ハッシュ、EIP-712 ダイジェストを計算",
    "アドレス (EIP-55 チェックサムを含む)、uint256 の値、チェーン ID をフィールドごとに検証",
    "Ethereum 上の USDC の例をワンクリックで読み込み",
    "期限を現在から 24 時間後に設定",
    "ウォレットで署名して permit() を呼び出す viem のスニペット",
    "秘密鍵を求めることは一切ない",
  ],
  body: (
    <>
      <Section title="署名する permit を組み立てる">
        <P>
          トークンのドメイン (<strong>トークン名</strong>、<strong>バージョン</strong>、<strong>チェーン ID</strong>、<strong>トークンコントラクトアドレス (verifyingContract)</strong>) と承認内容 (<strong>所有者アドレス</strong>、<strong>spender アドレス</strong>、<strong>数量 (生の単位)</strong>、<strong>Nonce</strong>、<strong>期限 (Unix 秒)</strong>) を入力し、<strong>型付きデータとダイジェストを生成</strong>を押します。<strong>USDC の例を読み込む</strong>は、Uniswap の Permit2 への承認を設定した Ethereum 上の USDC の値を入力し、すぐに生成します。
        </P>
        <P>ツールは次のものを返します。</P>
        <List>
          <Item>
            <strong>EIP-712 ダイジェスト (所有者が署名する値)</strong>: ウォレットが署名する 32 バイトの値
          </Item>
          <Item>
            <strong>ドメインセパレーター</strong>: トークンの <C>DOMAIN_SEPARATOR()</C> と比較するための値
          </Item>
          <Item>
            <strong>Permit 構造体ハッシュ</strong>: 承認内容そのもののハッシュ
          </Item>
          <Item>
            <strong>型付きデータ (eth_signTypedData_v4 JSON)</strong>: そのままウォレットへのリクエストに使えるデータ
          </Item>
          <Item>接続したウォレットに署名を求め、その後 <C>permit()</C> を呼び出す viem のスニペット</Item>
        </List>
        <P>
          ツールは何にも署名せず、秘密鍵の入力欄もありません。所有者は自分のウォレットで型付きデータに署名し、スニペットはコントラクト呼び出しのために署名を <C>v</C>、<C>r</C>、<C>s</C> に分割します。
        </P>
      </Section>

      <Section title="EIP-2612 の permit の仕組み">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> は ERC-20 に <C>permit(owner, spender, value, deadline, v, r, s)</C> を追加します。所有者は <C>approve</C> トランザクションを送る代わりに <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext> メッセージに署名し、それは誰でも送信できます。トークンはダイジェストを再構築して署名者を復元し、それが所有者であること、期限を確認し、nonce を消費して allowance を設定します。ダイジェストは次のとおりです。
        </P>
        <Pre label="EIP-2612 ダイジェスト">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          <strong>USDC の例を読み込む</strong> (名前 <C>USD Coin</C>、バージョン <C>2</C>、チェーン 1、所有者 <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>、spender <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>、数量 <C>1000000000</C> (1,000 USDC)、nonce 0、期限 <C>1893456000</C>) では、ツールは次の値を表示します。
        </P>
        <Table
          caption="USDC の例のハッシュ"
          head={["出力", "値"]}
          rows={[
            ["Permit 型ハッシュ", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["ドメインセパレーター", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Permit 構造体ハッシュ", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["EIP-712 ダイジェスト", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          このドメインセパレーターは、Ethereum メインネット上で USDC 自身の <C>DOMAIN_SEPARATOR()</C> が返す値です。任意の構造体について EIP-712 の各ステップを確認するには、<ToolLink id="eip712-hasher" locale="ja">EIP-712 メッセージハッシャー</ToolLink>を使ってください。
        </P>
      </Section>

      <Section title="ドメインを正確に指定する">
        <P>
          名前とバージョンはバイト単位でそのままハッシュされ、ツールは前後の空白を取り除きません。1 文字でも違えばドメインセパレーターが変わり、署名から別のアドレスが復元されて、<C>permit()</C> は revert します。USDC の例では次のようになります。
        </P>
        <Table
          caption="誤った USDC ドメイン値でのドメインセパレーター"
          head={["変更点", "ドメインセパレーター"]}
          rows={[
            ["正しい値 (USD Coin、2、チェーン 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["バージョンが 2 ではなく 1", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["名前が USD Coin ではなく USDC", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["チェーン ID が 1 ではなく 8453", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          値はトークンリストからではなく、コントラクトから読み取ってください。<C>name()</C>、トークンにあれば <C>version()</C>、または最近の OpenZeppelin のトークンが実装している <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext> の <C>eip712Domain()</C> です。OpenZeppelin の <C>ERC20Permit</C> トークンの多くはバージョン <C>1</C> を使い、USDC は <C>2</C> を使います。ツールのドメインセパレーターがトークンの <C>DOMAIN_SEPARATOR()</C> と一致すれば、ドメインは正しいということです。
        </P>
      </Section>

      <Section title="フィールドのルールとエラーメッセージ">
        <List>
          <Item>
            <strong>数量</strong>はトークンの最小単位で指定します。1 USDC (小数点以下 6 桁) は <C>1000000</C> です。人が読む金額は <ToolLink id="token-decimals-converter" locale="ja">トークンの小数点以下桁数の変換ツール</ToolLink>で変換してください。最大値 <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C> (2^256 - 1) は無制限の承認になります。
          </Item>
          <Item>
            <strong>Nonce</strong>は、現時点でのトークンの <C>nonces(owner)</C> と等しくなければなりません。permit が成功するたびに増えるので、古い nonce の署名はもう使えません。
          </Item>
          <Item>
            <strong>期限</strong>は秒単位の Unix 時刻です。<strong>現在から 24 時間後に設定</strong>で値を入力できます。ミリ秒の値も受け付けられますが、はるか未来の日付を意味することになります。<ToolLink id="epoch-converter" locale="ja">エポックタイムスタンプ変換</ToolLink>で確認してください。
          </Item>
          <Item>
            <strong>アドレス</strong>は小文字 (ツールがチェックサムを付けます) か、有効な EIP-55 チェックサムを持つ大文字・小文字混在の形式で入力できます。チェックサムが壊れているアドレスは拒否されます。
          </Item>
        </List>
        <P>各エラーはフィールド名を示します。たとえば次のとおりです。</P>
        <Pre label="エラーメッセージ">{`
spender アドレス: 有効なアドレスを入力してください (0x の後に 16 進数 40 桁。大文字と小文字が混在する場合は正しいチェックサムが必要です)。
数量 (生の単位): 0 から 2^256 - 1 までの整数を入力してください。
チェーン ID: 正の整数を入力してください (例: Ethereum は 1)。
`}</Pre>
      </Section>

      <Section title="EIP-2612 に従わないトークン">
        <P>
          すべての ERC-20 に <C>permit</C> があるわけではなく、別のメッセージを使うものもあります。Ethereum メインネットの DAI は <C>Permit(holder, spender, nonce, expiry, allowed)</C> に署名し、UNI のドメインにはバージョンのフィールドがありません。このツールはどちらも生成しません。permit のないトークンについては、Uniswap の Permit2 は Permit2 コントラクトへの通常の approve を 1 回行い、その後は独自の署名付きメッセージを使います。permit に頼る前に、トークンのソースを確認してください。
        </P>
      </Section>

      <Section title="プライバシーと安全性">
        <P>
          すべての計算はブラウザ内で行われ、ツールはネットワークリクエストを送らず、チェーンから何も読み取りません。つまり nonce やドメインを代わりに確認することもできないので、自分でコントラクトと照合してください。
        </P>
        <P>
          permit の署名は approve トランザクションと同じ効力を持ち、しかも所有者は費用をかけずに署名できるため、フィッシングのよくある標的になります。署名する前に、ウォレットの確認画面で spender、数量、期限を確認してください。後から署名を調べるには、<ToolLink id="ecdsa-signature" locale="ja">r、s、v に分割</ToolLink>するか、<ToolLink id="signature-verifier" locale="ja">誰が署名したかを検証</ToolLink>してください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "EIP-2612 の permit 署名には何が含まれていますか?",
      answer:
        "所有者は、トークンのドメイン (名前、バージョン、チェーン ID、アドレス) における Permit(owner, spender, value, nonce, deadline) の EIP-712 ダイジェストに署名します。トークンの permit 関数はこのダイジェストを再構築して署名者を復元し、署名者が所有者で、nonce が一致し、期限が過ぎていなければ allowance を設定します。",
    },
    {
      question: "permit() が無効な署名で revert するのはなぜですか?",
      answer:
        "たいていはドメインか nonce が間違っています。ツールのドメインセパレーターをトークンの DOMAIN_SEPARATOR() と比較してください。異なる場合は、名前、バージョン、チェーン ID、トークンアドレスのいずれかが間違っています。次に、nonce が nonces(owner) と等しいこと、期限がまだ未来であることを確認してください。",
    },
    {
      question: "USDC は permit にどのバージョンを使っていますか?",
      answer:
        "Ethereum 上の USDC は名前 USD Coin とバージョン 2 を使います。チェーン ID 1 と USDC のアドレスを組み合わせると、ドメインセパレーターは 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335 になり、USDC の DOMAIN_SEPARATOR() が返す値と同じです。",
    },
    {
      question: "このツールに秘密鍵は必要ですか?",
      answer:
        "いいえ。ツールは型付きデータとダイジェストを組み立てるだけです。所有者は eth_signTypedData_v4 で自分のウォレットで署名し、付属の viem スニペットがその署名を要求して permit() を送信する方法を示します。",
    },
    {
      question: "DAI の permit にも使えますか?",
      answer:
        "Ethereum メインネットの DAI には使えません。DAI は holder、spender、nonce、expiry と真偽値の allowed を持つ古い形式の permit を使うため、型付きデータとダイジェストが EIP-2612 とは異なります。",
    },
  ],
};
