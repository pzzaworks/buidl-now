import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "ハッシュ生成ツール: MD5、SHA-1、SHA-256、SHA-512 をオンラインで",
  features: [
    "同じテキストの MD5、SHA-1、SHA-256、SHA-512 を一度に計算",
    "入力に合わせてダイジェストを更新",
    "ハッシュ化の前にテキストを UTF-8 でエンコード",
    "小文字の 16 進数で出力し、アルゴリズムごとにコピーボタンを用意",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="4 つのアルゴリズムでテキストを一度にハッシュ化する">
        <P>
          <strong>入力テキスト</strong> に入力または貼り付けると、<strong>ハッシュ</strong>{" "}
          の下にある 4 つの欄 (MD5、SHA-1、SHA-256、SHA-512) が入力に合わせて埋まります。どれも小文字の 16
          進数で表示され、それぞれにコピーボタンがあります。<strong>生成</strong>{" "}
          は現在のテキストのダイジェストを再計算し、<strong>リセット</strong>{" "}
          はすべてをクリアします。入力が空のときは、ダイジェストは何も表示されません。
        </P>
        <P>
          テキストはハッシュ化の前に UTF-8
          でエンコードされます。これはほとんどのコマンドラインツールやプログラミング言語が文字列に対して行う処理と同じです。このツールがハッシュ化するのはテキストだけで、ファイルのアップロード機能はありません。ダウンロードしたファイルのチェックサムには、後述のコマンドを使ってください。
        </P>
        <Pre label="入力: Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="4 つのアルゴリズムの比較">
        <Table
          caption="このツールで使えるハッシュアルゴリズム"
          head={["アルゴリズム", "ダイジェスト長", "16 進数の文字数", "定義元", "衝突耐性"]}
          rows={[
            [
              "MD5",
              "128 ビット",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "破られている: 一般的なハードウェアで衝突を作れる",
            ],
            [
              "SHA-1",
              "160 ビット",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "破られている: 実用的な衝突が公開されている",
            ],
            ["SHA-256", "256 ビット", "64", "FIPS 180-4 (SHA-2)", "実用的な攻撃は知られていない"],
            ["SHA-512", "512 ビット", "128", "FIPS 180-4 (SHA-2)", "実用的な攻撃は知られていない"],
          ]}
        />
        <P>
          MD5 と SHA-1 は、偶発的なデータ破損を検出するチェックサムとしては今でも問題なく使え、多くのダウンロードページや古いシステムがこれらを公開しています。ただし、署名や証明書のように、誰かが同じハッシュを持つ 2
          つの異なる入力を作り出せてしまう場面では安全ではありません。MD5 の弱点については{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> にまとめられており、NIST はすべての用途で{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            SHA-1 を廃止
          </Ext>{" "}
          しようとしています。新しく使うなら SHA-256 を選び、形式やプロトコルがより長いダイジェストを求める場合は SHA-512
          を選んでください。
        </P>
      </Section>

      <Section title="ハッシュが一致しない理由">
        <P>
          入力が 1
          バイト変わるだけでハッシュはまったく別物になるので、不一致の原因はほぼ必ず、入力がバイト単位で同じでないことです。1
          文字変えるだけで十分です。<C>Hello, world!</C> の SHA-256 は <C>315f5bdb76d0…</C> で、上の{" "}
          <C>Hello, World!</C> の <C>dffd6021bb2b…</C> とはまったく似ていません。よくある原因は次のとおりです。
        </P>
        <List>
          <Item>
            <strong>末尾の改行。</strong> <C>echo</C> は改行を付け加えるので、<C>hello</C> ではなく{" "}
            <C>hello\n</C> をハッシュ化します。コマンドラインでは <C>printf</C> か <C>echo -n</C>{" "}
            を使い、エディターが末尾に改行を加えていないかも確認してください。
          </Item>
          <Item>
            <strong>空白と大文字・小文字。</strong> 先頭や末尾のスペース、スペースの代わりのタブ、大文字と小文字の違いは、すべて別の入力として扱われます。
          </Item>
          <Item>
            <strong>文字エンコーディング。</strong> このツールは UTF-8 でハッシュ化するので、<C>é</C> は{" "}
            <C>c3 a9</C> の 2 バイトです。同じテキストを Latin-1 や UTF-16
            でエンコードするプログラムは別のバイト列をハッシュ化するので、ダイジェストも異なります。
          </Item>
          <Item>
            <strong>16 進数の大文字・小文字。</strong> ツールによっては 16 進数を大文字で表示します。<C>2CF24D…</C> と{" "}
            <C>2cf24d…</C> は同じダイジェストなので、大文字と小文字を区別せずに比較してください。
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          1 つ目の結果は、このツールが <C>hello</C> に対して表示する値と一致します。2 つ目は <C>hello</C>{" "}
          に改行を加えたもののハッシュです。
        </P>
      </Section>

      <Section title="ダウンロードしたファイルを検証する">
        <P>
          ダウンロードしたファイルを公開されたチェックサムと照合するには、ファイルをローカルでハッシュ化して比較します。macOS と
          Linux では <C>shasum -a 256 file.zip</C> (または <C>sha256sum file.zip</C>) を、Windows の PowerShell
          では <C>Get-FileHash file.zip -Algorithm SHA256</C>{" "}
          を実行します。ファイルと同じサーバーから配布されるチェックサムで検出できるのは、ダウンロード時の破損だけです。署名付きのチェックサムや、別の場所で公開されたハッシュなら、改ざんされたサーバーからも守れます。
        </P>
      </Section>

      <Section title="パスワードのハッシュ化には使わないでください">
        <P>
          MD5、SHA-1、SHA-2 系の関数は高速に動くよう設計されていますが、これは保存するパスワードにとってはまさに望ましくない性質です。漏えいしたテーブルを手に入れた攻撃者は毎秒数十億回の推測を試せますし、ソルトなしでハッシュ化されたよくあるパスワードは直接調べ上げられてしまいます。
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>{" "}
          が推奨するとおり、パスワードは Argon2id、scrypt、bcrypt
          のような、低速でソルト付きのパスワードハッシュ関数で保存してください。パスワード自体を作るには{" "}
          <ToolLink id="password-generator" locale="ja">パスワードジェネレーター</ToolLink> を使ってください。
        </P>
      </Section>

      <Section title="Web3 でのハッシュ: Keccak-256 は SHA-256 ではない">
        <P>
          Ethereum は、Keccak の元の提出版である Keccak-256 でハッシュ化します。これは SHA-256 とも、標準化された SHA3-256
          とも異なるので、このページのダイジェストはどれも Ethereum のハッシュとは一致しません。その用途には{" "}
          <ToolLink id="keccak-hash" locale="ja">keccak256 ハッシュ</ToolLink>{" "}
          を使ってください。Solidity のシグネチャの先頭 4 バイトとハッシュ全体が必要なら、
          <ToolLink id="function-selector" locale="ja">関数セレクター</ToolLink> と{" "}
          <ToolLink id="event-topic" locale="ja">イベントトピック計算</ToolLink> が使えます。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          ハッシュは crypto-js ライブラリを使ってブラウザ内で計算されます。入力したテキストがサーバーに送信されたり保存されたりすることはありません。既知の入力のフィンガープリントではなくランダムな値が必要なら、
          <ToolLink id="random-string-generator" locale="ja">ランダム文字列ジェネレーター</ToolLink>{" "}
          で 16 進数や英数字のトークンを作れます。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "オンラインで SHA-256 ハッシュを生成するにはどうすればよいですか?",
      answer:
        "入力テキストにテキストを入力または貼り付けます。入力に合わせて SHA-256 のダイジェストが MD5、SHA-1、SHA-512 と一緒に表示され、それぞれにコピーボタンがあります。",
    },
    {
      question: "ハッシュがターミナルの出力と異なるのはなぜですか?",
      answer:
        "たいていは入力がまったく同じではないからです。echo は末尾に改行を加えるので、printf か echo -n を使ってください。余分なスペース、大文字と小文字の違い、テキストエンコーディングの違いでもハッシュは変わります。このツールはテキストを UTF-8 としてハッシュ化します。",
    },
    {
      question: "MD5 や SHA-1 は今でも安全ですか?",
      answer:
        "どちらも偶発的な破損の検出には問題なく使えますが、どちらにも実用的な衝突攻撃があるので、署名、証明書、攻撃者が改ざんできるものには使わないでください。代わりに SHA-256 か SHA-512 を使ってください。",
    },
    {
      question: "このツールでファイルをハッシュ化できますか?",
      answer:
        "いいえ、ハッシュ化できるのはテキストだけです。ファイルの場合は、macOS と Linux では shasum -a 256 か sha256sum を、Windows の PowerShell では Get-FileHash を実行してください。",
    },
    {
      question: "ハッシュは元に戻せますか?",
      answer:
        "直接は戻せません。ハッシュ関数は一方向だからです。ただし、単純なパスワードのような短い入力やよくある入力は、推測して比較することで見つけられてしまいます。そのため、単なるハッシュはパスワードを保存する安全な方法ではありません。",
    },
  ],
};
