import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: ".gitignore ジェネレーター",
  features: [
    "言語、フレームワーク、OS、エディター、ツール向けの 16 個のテンプレート",
    "任意の数のテンプレートを 1 つの .gitignore にまとめる",
    "テンプレート間で重複するルールを除去",
    "すべて選択とすべて解除のショートカット",
    "各テンプレートには出どころを示すコメントの見出しを残す",
    "ワンクリックで結果をコピー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title=".gitignore ファイルを生成する">
        <P>
          <strong>テンプレートを選択</strong> でプロジェクトに合うテンプレートにチェックを入れ、<strong>.gitignore を生成</strong> を押します。結果はコピーボタン付きで <strong>生成された .gitignore</strong> に表示されます。リポジトリのルートに <C>.gitignore</C> という名前のファイルとして保存してください。ページを開いたときには Node.js、macOS、VS Code にチェックが入っており、Mac での一般的な JavaScript プロジェクトをカバーします。
        </P>
        <P>
          各テンプレートは <C># Node.js</C> のようなコメントで始まり、テンプレート同士は空行で区切られるので、それぞれのルールがどこから来たのかがわかります。テンプレートは画面上の順序ではなく、チェックを入れた順に並びます。すべて解除の後に VS Code、続いて Linux を選ぶと次のようになります。
        </P>
        <Pre label="生成された .gitignore">{`
# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*
`}</Pre>
        <P>
          出力はチェックボックスの変更にリアルタイムでは追従しません。選択を変えた後は、もう一度 .gitignore を生成を押してください。何もチェックしていない場合、出力はクリアされます。
        </P>
      </Section>

      <Section title="利用できるテンプレート">
        <Table
          caption="カテゴリ別のテンプレート"
          head={["カテゴリ", "テンプレート"]}
          rows={[
            ["言語", "Node.js, Python, Java, Go, Rust"],
            ["フレームワーク", "React, Vue, Next.js"],
            ["OS", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["ツール", "Docker, Terraform"],
          ]}
        />
        <P>
          テンプレートは GitHub の <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> コレクションの考え方に沿って厳選した短いリストで、そのコピーではありません。何を追跡対象に残すかについても同コレクションの選択に従っています。Rust は <C>Cargo.lock</C> を無視せず、Go は <C>vendor/</C> を無視しません。おすすめの組み合わせは、言語を 1 つ、使っていればフレームワーク、チームが使う OS とそのエディターです。OS やエディターのファイルはグローバルな ignore ファイル（後述）にも向いているので、すべてのリポジトリに置く必要はありません。
        </P>
      </Section>

      <Section title="コミットする前に結果を確認する">
        <P>
          生成されたファイルは出発点です。いくつかのルールはプロジェクトに合わない可能性があるので、一度目を通してください。
        </P>
        <List>
          <Item>
            <strong>Rust はビルド出力だけを無視する。</strong> <C>/target/</C> と <C>/debug/</C> は <C>cargo new</C> が書き出すのと同じくリポジトリのルートに固定されているため、<C>src/debug</C> のモジュールフォルダーは対象になりません。<C>Cargo.lock</C> は追跡対象のままです。{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              Cargo FAQ
            </Ext>{" "}
            は、ライブラリでもアプリケーションでも、デフォルトでコミットすることを推奨しています。ワークスペースの外にあって独自の <C>target</C> フォルダーを持つクレートには、専用のルールが必要です。
          </Item>
          <Item>
            <strong>Docker はローカルの Compose オーバーライドだけを無視する</strong>：<C>compose.override.yaml</C>、<C>docker-compose.override.yml</C>、およびそれぞれの <C>.yml</C>/<C>.yaml</C> 版です。Compose はオーバーライドファイルを自動的に <C>compose.yaml</C> にマージするため、開発者ごとのポートやマウントを置く場所として一般的です。<C>compose.yaml</C> や <C>docker-compose.yml</C> は追跡対象のままです。チームで共有のオーバーライドをコミットしている場合は、これらの行を削除してください。
          </Item>
          <Item>
            <strong>Python は <C>lib/</C>、<C>build/</C>、<C>dist/</C> を無視する。</strong> ソースコードが <C>lib</C> という名前のフォルダーにある場合、それらのファイルは知らないうちに Git の管理外になります。
          </Item>
          <Item>
            <strong>Java はアーカイブを無視する</strong>：<C>*.jar</C>、<C>*.zip</C>、<C>*.tar.gz</C> などですが、Gradle ラッパーに必要な <C>gradle-wrapper.jar</C> は再び含めます。
          </Item>
          <Item>
            <strong>重なり合うテンプレートは重複が除去される。</strong> 前のテンプレートがすでに追加したルールは省かれ、ルールがすべて重複していたコメントブロックも省かれます。各テンプレートの <C># Name</C> 見出しは残ります。すべて選択では、<C>.idea/</C>、<C>/build</C>、<C>.DS_Store</C>、<C>*~</C> はそれぞれ 1 回だけ現れます。Git は最後に一致したルールを適用するため、2 つのコピーの間にある <C>!</C> ルールが同じファイルに一致しうる場合は、重複も残されます。Vue の後に VS Code を選ぶと、<C>.vscode/*</C> と <C>!.vscode/extensions.json</C> がどちらも 2 回現れ、結果はすべての行を残した場合と同じになります。
          </Item>
        </List>
        <P>
          Node.js と Python のテンプレートは <C>.env</C> ファイルを無視し、Node.js はさらに <C>.env.local</C> と環境ごとの <C>.local</C> 版も無視します。これらの行は残してください。認証情報が履歴に入るのを防ぎます。<C>.env.example</C> のようなテンプレートを共有する場合、それはこれらのパターンに一致しないのでコミットされます。
        </P>
      </Section>

      <Section title=".gitignore のパターンの仕組み">
        <P>
          ルールは <Ext href="https://git-scm.com/docs/gitignore">gitignore のドキュメント</Ext> で定義されています。生成されたファイルで目にするのは次のパターンです。
        </P>
        <Table
          caption="gitignore のパターン構文"
          head={["パターン", "意味", "テンプレートでの例"]}
          rows={[
            [<C key="p">*</C>, "/ 以外の任意の文字列", <C key="e">*.log</C>],
            [<C key="p">**</C>, "任意の数のディレクトリ", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "/ 以外のちょうど 1 文字", "なし。log?.txt のような名前に便利"],
            [<C key="p">[abc]</C>, "集合または範囲内の 1 文字", <C key="e">*.py[cod]</C>],
            ["末尾の /", "ディレクトリにだけ一致", <C key="e">node_modules/</C>],
            ["先頭の /", ".gitignore のあるフォルダーに固定", <C key="e">/build</C>],
            [<C key="p">!</C>, "前のルールで除外したファイルを再び含める", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "コメント行", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          Git は除外されたディレクトリの中を見ないので、親ディレクトリが無視されているファイルを <C>!</C> ルールで戻すことはできません。そのため VS Code のテンプレートは <C>.vscode/</C>（フォルダー）ではなく <C>.vscode/*</C>（中身）を無視しています。こうすることで、共有する設定ファイルを再び含められます。
        </P>
      </Section>

      <Section title="すでに追跡されているファイル">
        <P>
          <C>.gitignore</C> は追跡されていないファイルにしか影響しません。ルールを追加する前にコミットされたファイルは、引き続き Git に追跡されます。ディスク上には残したままインデックスから削除し、コミットしてください。
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          ファイルに秘密情報が含まれていた場合、今削除しても履歴からは消えません。その秘密情報はローテーションしてください。どのリポジトリにも入れるべきでない個人用のファイルには、<C>git config --global core.excludesFile ~/.gitignore_global</C> でグローバルな ignore ファイルを設定し、1 つのリポジトリで自分だけが必要なルールには <C>.git/info/exclude</C> を使ってください。
        </P>
      </Section>

      <Section title="プライベートでオフライン">
        <P>
          テンプレートはページに同梱されており、ブラウザ内の JavaScript で結合されます。選択内容がサーバーに送信されることはありません。新しいリポジトリを準備するなら、<ToolLink id="readme-generator" locale="ja">README ジェネレーター</ToolLink> と <ToolLink id="license-generator" locale="ja">ライセンスジェネレーター</ToolLink> も役に立つでしょう。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: ".gitignore ファイルはどうやって作りますか?",
      answer:
        "使っている言語、フレームワーク、OS、エディターのテンプレートにチェックを入れ、.gitignore を生成を押し、結果をコピーしてリポジトリのルートに .gitignore として保存します。",
    },
    {
      question: ".gitignore に追加したのにファイルがまだ追跡されているのはなぜですか?",
      answer:
        ".gitignore は追跡されていないファイルにしか適用されません。そのファイルに git rm --cached を（フォルダーなら git rm -r --cached を）実行してコミットしてください。ファイルはディスク上に残りますが、Git は追跡をやめます。",
    },
    {
      question: ".env ファイルはコミットすべきですか?",
      answer:
        "いいえ。たいてい認証情報が含まれています。Node.js と Python のテンプレートは .env を無視し、Node.js はさらに .env.local とその派生も無視します。代わりにダミーの値を入れた .env.example をコミットしてください。",
    },
    {
      question: "複数のテンプレートを組み合わせられますか?",
      answer:
        "はい。必要なだけチェックを入れてください。テンプレートはチェックを入れた順に、それぞれ専用のコメント見出し付きで結合されます。前のテンプレートがすでに追加したルールは、間にある否定ルールのせいで重複に意味がある場合を除き、省かれます。",
    },
  ],
};
