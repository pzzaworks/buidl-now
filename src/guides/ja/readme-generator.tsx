import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "README.md ファイルを作る README ジェネレーター",
  features: [
    "3 つのテンプレートスタイル: 最小限、標準、詳細",
    "プロジェクト名、作者、説明、機能リストの入力欄",
    "インストールと使用方法のコマンドを自由に指定",
    "ライセンスの選択: MIT、Apache 2.0、GPL 3.0、BSD 3-Clause、ISC、Unlicense",
    "詳細スタイルでは目次とライセンスバッジを追加",
    "ワンクリックで Markdown をコピー",
  ],
  body: (
    <>
      <Section title="README.md を生成する">
        <P>
          <strong>テンプレートスタイル</strong> を選び、各欄を入力して{" "}
          <strong>README を生成</strong> を押します。Markdown はコピーボタン付きで{" "}
          <strong>生成された README.md</strong> に表示されます。リポジトリのルートに <C>README.md</C>{" "}
          として保存してください。必須の欄は <strong>プロジェクト名</strong>{" "}
          だけです。空のまま README を生成を押すと、ファイルは作られず出力がクリアされます。
        </P>
        <P>
          <strong>インストールコマンド</strong> と <strong>使用コマンド</strong> の初期値は{" "}
          <C>npm install</C> と <C>npm start</C> で、<strong>ライセンス</strong> の初期値は MIT です。{" "}
          <strong>機能</strong>{" "}
          には 1 行に 1 つずつ機能を書きます: 各行が Markdown の箇条書きになり、前後のスペースは除去され、空行はスキップされます。次は小さなインデクサーの最小限スタイルの例です:
        </P>
        <Pre label="最小限">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          出力はスナップショットです。スタイルを切り替えたり欄を編集したりしても、もう一度 README を生成を押すまで出力は変わりません。<strong>リセット</strong>{" "}
          は各欄をデフォルト値に戻して出力をクリアしますが、選択中のスタイルはそのまま残ります。
        </P>
      </Section>

      <Section title="最小限、標準、詳細">
        <Table
          caption="各テンプレートスタイルのセクション"
          head={["スタイル", "タイトルと説明の後に続くセクション", "作者と機能を使用"]}
          rows={[
            ["最小限", "Installation、Usage、License", "いいえ"],
            ["標準", "Features、Installation、Usage、Contributing、License、Author", "はい"],
            [
              "詳細",
              "ライセンスバッジ、Table of Contents、Features、Prerequisites、Installation、Usage、Configuration、API Reference、Contributing、Testing、License、Author",
              "はい",
            ],
          ]}
        />
        <P>
          最小限はスクリプトや小さなパッケージに向いています。標準はほとんどのオープンソースプロジェクトにとって妥当なデフォルトです。詳細は完全な骨組みです: プロジェクト名から作った clone と <C>cd</C>{" "}
          の手順 (小文字に変換し、スペースをハイフンに置き換えるので、「Transfer
          Indexer」は <C>transfer-indexer</C>{" "}
          になります)、各見出しへのリンクを含む Table of Contents、番号付きのコントリビューション手順が追加されます。
        </P>
      </Section>

      <Section title="置き換えるべきプレースホルダー">
        <P>
          標準と詳細のスタイルでは、構造が完全になるよう空いた部分をサンプルテキストで埋めます。公開する前に、出力の中から次のものを探してください:
        </P>
        <List>
          <Item>
            機能の欄が空のときの <C>- Feature 1</C>、<C>- Feature 2</C>、<C>- Feature 3</C>、作者が空のときの{" "}
            <C>Your Name</C>。
          </Item>
          <Item>
            詳細スタイルでは: clone URL の <C>github.com/username/...</C>、GitHub と Twitter のハンドル{" "}
            <C>@username</C>、前提条件の <C>Node.js &gt;= 18.0.0</C> と <C>npm &gt;= 9.0.0</C>、{" "}
            サンプルの <C>.env</C> 変数、例の{" "}
            <C>GET /api/example</C>{" "}
            エンドポイント。当てはまらないセクションは削除してください。HTTP API を持たないライブラリに API Reference は必要ありません。
          </Item>
          <Item>
            Testing セクションは、インストールや使用方法のコマンドが何であっても常に <C>npm test</C>{" "}
            と書かれます。
          </Item>
        </List>
        <P>
          欄の値はエスケープされずに書いたとおりに挿入されるので、説明に含まれる Markdown (リンク、<C>**bold**</C>、インラインコード) は README を表示したときにレンダリングされます。これは便利ですが、行頭にうっかり <C>#</C> や <C>*</C>{" "}
          があると、見出しや箇条書きになってしまいます。
        </P>
      </Section>

      <Section title="詳細スタイルのライセンスバッジ">
        <P>
          詳細スタイルは、ライセンス名から作った{" "}
          <Ext href="https://shields.io/badges/static-badge">Shields.io の静的バッジ</Ext>{" "}
          で始まります:
        </P>
        <Pre label="Apache 2.0 を選択した場合">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields はパスを単一のハイフンで区切られた <C>label-message-color</C>{" "}
          として読み取るため、ライセンス名の中のハイフンは <C>--</C> と書く必要があります (アンダースコアは{" "}
          <C>__</C>)。ジェネレーターがこれを自動で行います: <C>Apache-2.0</C> は{" "}
          <C>Apache--2.0</C> に、<C>BSD-3-Clause</C> は <C>BSD--3--Clause</C>{" "}
          になり、バッジには「license: Apache-2.0」と表示されます。MIT、ISC、Unlicense にはハイフンがないので、そのまま使われます。
        </P>
      </Section>

      <Section title="役に立つ README の条件">
        <P>
          GitHub はリポジトリのページに README を表示し、{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            README が扱うべき内容を説明しています
          </Ext>
          : プロジェクトが何をするのか、なぜ役に立つのか、どう始めればよいか、どこで助けを得られるか、誰がメンテナンスしているか、です。生成されるセクションはこのリストに対応しています。テンプレートでは知り得ないため自分で追加すべきものもあります: 実際の出力を示す 1 行の例、対応するバージョンやチェーン、プロジェクトのステータスです。
        </P>
        <P>
          このファイルは{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>{" "}
          で、<Ext href="https://spec.commonmark.org/">CommonMark</Ext>{" "}
          にテーブルとフェンスで囲んだコードブロックを追加したものです。プッシュする前にどうレンダリングされるかを確認するには、{" "}
          <ToolLink id="markdown-preview" locale="ja">Markdown プレビュー</ToolLink>{" "}
          に貼り付けるか、<ToolLink id="markdown-html" locale="ja">Markdown から HTML へ変換</ToolLink>{" "}
          で HTML に変換してください。
        </P>
      </Section>

      <Section title="LICENSE と .gitignore を組み合わせる">
        <P>
          README はライセンスの名前を記載するだけです。法的な文面は別の <C>LICENSE</C>{" "}
          ファイルに入れるべきもので、詳細スタイルはすでにそのファイルへリンクしています:{" "}
          <ToolLink id="license-generator" locale="ja">ライセンスジェネレーター</ToolLink>{" "}
          で作成してください。新しいリポジトリでは、{" "}
          <ToolLink id="gitignore-generator" locale="ja">.gitignore ジェネレーター</ToolLink>{" "}
          で、ほとんどのプロジェクトが最初に用意する 3 つ目のファイルを作れます。
        </P>
        <P>
          すべてブラウザー内の JavaScript で生成されます。入力したプロジェクトの詳細はサーバーに送信も保存もされず、タブを閉じると破棄されます。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "README.md ファイルを作成するにはどうすればよいですか?",
      answer:
        "テンプレートスタイルを選び、少なくともプロジェクト名を入力して、説明、機能、コマンドを追加し、README を生成を押します。Markdown をコピーして、リポジトリのルートに README.md として保存してください。",
    },
    {
      question: "どの README スタイルを選べばよいですか?",
      answer:
        "最小限はインストール、使用方法、ライセンスだけです。標準は機能、コントリビューション、作者のセクションを追加します。詳細はバッジ、目次、前提条件、設定、API リファレンス、テストを追加し、置き換えが必要なプレースホルダーテキストも含みます。",
    },
    {
      question: "バッジの URL に Apache--2.0 が含まれているのはなぜですか?",
      answer:
        "Shields.io はバッジのラベル、メッセージ、色を単一のハイフンで区切るため、ライセンス名の中のハイフンは二重にする必要があります。ジェネレーターは Apache-2.0 を Apache--2.0、GPL-3.0 を GPL--3.0、BSD-3-Clause を BSD--3--Clause と書き、バッジには単一のハイフンで名前が表示されます。",
    },
    {
      question: "README ジェネレーターは LICENSE ファイルも作成しますか?",
      answer:
        "いいえ。README の中でライセンスに触れるだけです。LICENSE ファイル自体はライセンスジェネレーターで作成してください。",
    },
  ],
};
