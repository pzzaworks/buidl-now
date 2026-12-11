import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "空白文字除去: スペースをトリム、圧縮、削除",
  features: [
    "各行の先頭と末尾の空白をトリム",
    "タブや改行を含むすべての空白を削除",
    "正規化: 連続する空白を 1 つにまとめ、空行を削除",
    "タブとノーブレークスペースにも対応",
    "結果をワンクリックでコピー",
    "ブラウザ内で実行",
  ],
  body: (
    <>
      <Section title="空白を整理する 3 つの方法">
        <P>
          テキストを <strong>入力テキスト</strong> に貼り付け、3 つのボタンのいずれかを押します。
          どのボタンも元の入力から処理を始めるので、順番に試して比較できます。結果は{" "}
          <strong>出力</strong> にコピーボタン付きで表示され、<strong>リセット</strong> を押すとすべて
          クリアされます。
        </P>
        <Table
          caption="各ボタンの動作"
          head={["ボタン", "変更されるもの", "保持されるもの"]}
          rows={[
            [
              <strong key="b">行をトリム</strong>,
              "各行の先頭と末尾のスペースとタブを削除",
              "改行、空行、行内のスペース",
            ],
            [
              <strong key="b">すべて削除</strong>,
              "スペース、タブ、改行を含むすべての空白文字を削除",
              "目に見える文字だけが、つながった状態で残る",
            ],
            [
              <strong key="b">正規化</strong>,
              "各行をトリムし、連続する空白を 1 つのスペースにし、空行を削除",
              "空でない入力行ごとに 1 行、スペースは 1 つずつ",
            ],
          ]}
        />
      </Section>

      <Section title="各モードの例">
        <P>
          下の入力には、単語間の 4 つ連続したスペース、末尾のスペース、空行、そして 3 行目の先頭と途中の
          タブが含まれています。見えない文字を見えるようにするため、<C>·</C> はスペースを、<C>→</C> は
          タブを表します。
        </P>
        <Pre label="入力">{visible(whitespaceExample.input)}</Pre>
        <Pre label="行をトリム">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="すべて削除">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="正規化">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          「行をトリム」は 4 つのスペースと行内のタブをそのままにし、空行も残しました。「正規化」は
          その両方を 1 つのスペースに置き換え、空行を削除しました。「すべて削除」はすべてを 1 つの単語に
          つなげました。
        </P>
      </Section>

      <Section title="空白文字とみなされる文字">
        <P>
          ツールは JavaScript 自身の定義を使います。行の両端には <C>trim()</C> を、それ以外には正規表現の{" "}
          <C>\s</C> クラスを使います。どちらも、スペース、タブ、ラインフィード、キャリッジリターン、
          フォームフィード、垂直タブ、ノーブレークスペース (U+00A0)、その他の Unicode のスペース区切り
          文字をカバーします。完全な一覧は{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">ECMAScript の空白文字の表</Ext>{" "}
          と{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            MDN の文字クラスのページ
          </Ext>
          にあります。
        </P>
        <P>
          Web ページやワープロからコピーしたテキストが一致しない原因としてよくあるのが、ノーブレーク
          スペースです。通常のスペースのように見えますが、別の文字です。3 つのモードはいずれもこれを
          空白として扱うので、「正規化」は連続する 2 つのノーブレークスペースを 1 つの通常のスペースに
          変えます。
        </P>
        <P>
          ゼロ幅スペース (U+200B) は JavaScript では空白文字<strong>ではない</strong>ため、どのモードでも
          そのまま残ります。整理した後も値が一致しない場合は、このような見えない文字が原因である可能性が
          高いでしょう。<ToolLink id="unicode-escape" locale="ja">Unicode エスケープエンコーダー</ToolLink>{" "}
          を使うと、それが <C>​</C> として見えるようになります。
        </P>
      </Section>

      <Section title="使い分け">
        <List>
          <Item>
            <strong>行をトリム</strong> は、余分なインデントや末尾のスペースが付いたままコピーされた
            リストや設定値に使います。行の構造をそのまま保つ必要がある場合に適しています。
          </Item>
          <Item>
            <strong>正規化</strong> は、文章やコピーした段落に使います。二重スペース、タブ、空行は
            なくなりますが、単語どうしは離れたままです。
          </Item>
          <Item>
            <strong>すべて削除</strong> は、16 進数文字列、Base64 のデータ、複数行に分かれたウォレット
            アドレスなど、空白を含むべきでない値に使います。単語がつながってしまうので、文には使わないで
            ください。
          </Item>
        </List>
        <P>
          どのモードもコードのインデントを賢く扱うわけではありません。「正規化」と「行をトリム」は先頭の
          インデントを削除するので、Python や YAML が壊れます。コードにはフォーマッターを使ってください。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          3 つの操作はすべてブラウザ内で実行されます。ツールはテキストを使ってネットワークリクエストを
          行わず、保存もしません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            トリムした後に <ToolLink id="remove-duplicates" locale="ja">重複行を削除</ToolLink> すれば、
            末尾のスペースだけが違っていた行が 1 つにまとまります。
          </Item>
          <Item>
            整理の前後で <ToolLink id="text-analyzer" locale="ja">文字数と単語数を数える</ToolLink>。
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="ja">タイトルを URL スラッグに変換</ToolLink>
            すると、スペースも置き換えられます。
          </Item>
          <Item>
            整理したテキストの <ToolLink id="case-converter" locale="ja">大文字小文字を変更</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "単語間の余分なスペースを削除するにはどうすればよいですか?",
      answer:
        "テキストを貼り付けて「正規化」を押してください。連続するスペースやタブはすべて 1 つのスペースになり、各行がトリムされ、空行は削除されます。",
    },
    {
      question: "改行を含むすべての空白を削除するにはどうすればよいですか?",
      answer:
        "「すべて削除」を押してください。スペース、タブ、改行、ノーブレークスペースを含むすべての空白文字を削除し、残りを 1 行につなげます。",
    },
    {
      question: "「行をトリム」は空行を削除しますか?",
      answer:
        "いいえ。「行をトリム」は各行の先頭と末尾の空白を削除するだけで、空行は残します。空行を削除するのは「正規化」です。",
    },
    {
      question: "整理した後もテキストに見えない文字が残っているのはなぜですか?",
      answer:
        "おそらくゼロ幅スペース (U+200B) や、それに類する書式文字です。JavaScript はそれらを空白文字とみなさないので、どのモードでも削除されません。",
    },
  ],
};
