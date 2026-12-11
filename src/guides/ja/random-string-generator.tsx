import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "ランダム文字列ジェネレーター: トークン、16 進数、API キー",
  features: [
    "英数字、Hex、数字、カスタムの文字セット",
    "小文字、大文字、数字、記号から組み立てるカスタムセット",
    "長さは 1 から 512 文字、デフォルトは 32",
    "一度に 1 から 100 個の文字列を一括生成",
    "crypto.getRandomValues による、剰余バイアスのない一様なランダム文字",
  ],
  body: (
    <>
      <Section title="ランダムな文字列を生成する">
        <P>
          <strong>文字の種類</strong> を選び、<strong>長さ (1-512)</strong> と{" "}
          <strong>文字列の数 (1-100)</strong> を設定して、<strong>文字列を生成</strong>{" "}
          を押します (2 つ以上を指定した場合も <strong>文字列を生成</strong>{" "}
          です)。文字列が 1 つなら、コピーボタン付きの 1 つの欄に表示されます。複数なら 1 行に 1 つずつ表示され、コピーボタンですべてをまとめてコピーできます。
        </P>
        <P>
          長さの初期値は 32 です。どちらの欄も整数しか受け付けません。長さが 0、空欄、または 512 を超える値の場合は、欄の下に{" "}
          <strong>長さは 1 から 512 までの整数で入力してください。</strong>{" "}
          と表示され、数の欄でも同じように{" "}
          <strong>文字列の数は 1 から 100 までの整数で入力してください。</strong>{" "}
          と表示されます。欄が無効な間はボタンを押しても何も生成されず、以前の出力もクリアされます。
        </P>
      </Section>

      <Section title="文字セット">
        <Table
          caption="文字の種類、含まれる文字、1 文字あたりのエントロピー"
          head={["文字の種類", "文字", "プールの文字数", "1 文字あたりのビット数"]}
          rows={[
            ["英数字 (デフォルト)", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["数字", <C key="c">0-9</C>, "10", "3.32"],
            ["カスタム (4 つすべてにチェック)", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>カスタム</strong> を選ぶと、<strong>含める文字</strong>{" "}
          の下に 4 つのチェックボックスが表示されます。小文字、大文字、数字は最初からチェックが入っており、記号は入っていません。記号セットは{" "}
          <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C> の 26 文字です。Hex の出力は小文字で、<C>0x</C>{" "}
          プレフィックスは付きません。
        </P>
        <P>
          各文字は{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          で選ばれ、一部の文字が他より出やすくなってしまう値は棄却して引き直すので、セット内のすべての文字はまったく同じ確率で選ばれます。これは{" "}
          <ToolLink id="password-generator" locale="ja">パスワードジェネレーター</ToolLink>{" "}
          と同じ生成器です。
        </P>
      </Section>

      <Section title="トークンの長さはどれくらい必要か">
        <P>
          エントロピーは長さ × 1 文字あたりのビット数です。推測されてはならないトークンでは 128
          ビットが一般的な目標で、
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          はセッション ID に少なくとも 64 ビットを求めています。
        </P>
        <Table
          caption="よく使われる長さとそのエントロピー"
          head={["設定", "エントロピー", "主な用途"]}
          rows={[
            ["数字、6 文字", "約 19.9 ビット", "ワンタイムコード (レート制限がある場合のみ)"],
            ["Hex、32 文字", "128 ビット (16 バイト)", "リクエスト ID、CSRF トークン"],
            ["英数字、22 文字", "約 131 ビット", "128 ビットを超える最短の英数字文字列"],
            ["英数字、32 文字 (デフォルト)", "約 190.5 ビット", "API キー、セッショントークン"],
            ["Hex、64 文字", "256 ビット (32 バイト)", "署名用シークレット、設定ファイル内の暗号鍵"],
          ]}
        />
        <P>
          16 進数の 2 文字で 1 バイトになるので、ライブラリが 16 進数で 32 バイトのシークレットを求める場合は、Hex
          で 64 文字を生成してください。
        </P>
      </Section>

      <Section title="エッジケース">
        <List>
          <Item>
            <strong>先頭のゼロ。</strong> 数字と Hex の文字列は <C>0</C>{" "}
            で始まることがあります。テキストとして保存してください。<C>000123</C>{" "}
            を整数型の列やスプレッドシートに保存すると <C>123</C> になってしまいます。
          </Item>
          <Item>
            <strong>設定ファイル内の記号。</strong> <C>$</C>、<C>#</C>、<C>&amp;</C> は、シェル、<C>.env</C>{" "}
            ファイル、URL の中で変数、コメント、区切り文字として解釈されることがあります。英数字か Hex を使えばこれを避けられます。
          </Item>
          <Item>
            <strong>空のカスタムセット。</strong> すべてのチェックを外すと選ぶ文字がなくなるので、ツールは{" "}
            <strong>文字列を生成するには、文字セットを 1 つ以上選択してください。</strong>{" "}
            と表示し、チェックを入れるまで何も生成しません。
          </Item>
          <Item>
            <strong>仕組み上の一意性はない。</strong> ランダムな文字列が一意なのは事実上の話にすぎず、短い文字列は思ったより早く重複します。ID
            に使う場合は一意制約を加えるか、<ToolLink id="uuid-generator" locale="ja">UUID ジェネレーター</ToolLink>{" "}
            や <ToolLink id="nanoid-generator" locale="ja">NanoID ジェネレーター</ToolLink> を使ってください。
          </Item>
        </List>
      </Section>

      <Section title="コードで同じことをする">
        <P>
          スクリプトやデプロイパイプラインでシークレットが必要な場合は、Web ページからコピーするのではなく、使う場所で作成してください。
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>どちらも、長さ 64 の Hex タイプと同じく 64 文字の 16 進数を出力します。</P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          文字列はブラウザ内で生成され、サーバーに送信されたり保存されたりすることはありません。ページを再読み込みすると破棄されるので、必要なものは先にコピーしてください。新しい値を作るのではなく既存の値のフィンガープリントを取るには、
          <ToolLink id="hash-generator" locale="ja">ハッシュ / チェックサム</ToolLink> を使ってください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ランダムな API キーを生成するにはどうすればよいですか?",
      answer:
        "英数字を選び、長さを 32 のままにして文字列を生成を押します。約 190 ビットのエントロピーが得られます。システムが 16 進数で 32 バイトのキーを求める場合は、Hex を選んで長さを 64 にしてください。",
    },
    {
      question: "生成される文字列は暗号論的に安全ですか?",
      answer:
        "はい。各文字はブラウザの暗号論的に安全な乱数源である crypto.getRandomValues で選ばれ、棄却サンプリングによってセット内のすべての文字が等しい確率になります。",
    },
    {
      question: "記号を含めるにはどうすればよいですか?",
      answer:
        "カスタムを選び、記号にチェックを入れます。記号セットは !@#$%^&*()_+-=[]{}|;:,.<>? で、小文字、大文字、数字と組み合わせられます。",
    },
    {
      question: "一度にいくつの文字列を生成できますか?",
      answer:
        "最大 100 個で、それぞれ最大 512 文字です。1 行に 1 つずつ表示され、1 つのコピーボタンですべてをまとめてコピーできます。",
    },
  ],
};
