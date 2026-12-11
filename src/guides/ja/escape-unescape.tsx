import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JSON と JavaScript 向けの文字列エスケープ / アンエスケープ",
  features: [
    "JSON 文字列モード：JSON.parse が受け付ける出力で、シングルクォートはそのまま",
    "JavaScript 文字列モード：'...' と \"...\" のどちらのリテラル内でも使える出力",
    "アンエスケープはエスケープの完全な逆変換なので、どんな文字列も往復で元に戻る",
    "両モードで \\uXXXX を、JavaScript モードではさらに \\xHH、\\u{...}、\\0 をアンエスケープ",
    "不正なエスケープシーケンスの位置を示すわかりやすいエラー",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="文字列をエスケープ・アンエスケープする">
        <P>
          上部で <strong>JSON 文字列</strong> か <strong>JavaScript 文字列</strong> を選び、<strong>入力テキスト</strong> にテキストを貼り付けます。特殊文字をバックスラッシュのシーケンスに変えるには <strong>エスケープ</strong> を、そのシーケンスを実際の文字に戻すには <strong>アンエスケープ</strong> を押します。結果はコピーボタン付きで <strong>出力</strong> に表示されます。モードを切り替えると結果はクリアされ、<strong>リセット</strong> を押すと両方の欄がクリアされます。
        </P>
        <P>
          エスケープは、テキストを引用符で囲んだ文字列の中に入れる前に必要になります。JSON のフィクスチャに入れるログの行、JavaScript の定数に入れる複数行のメッセージ、設定値に入れる Windows のパスなどです。アンエスケープはその逆で、JSON ファイル、ソースコード、ログから文字列をコピーして、実際の改行付きで読みたいときに使います。
        </P>
        <Pre label="入力テキスト">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="出力（JSON 文字列、エスケープ）">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="出力（JavaScript 文字列、エスケープ）">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          改行は <C>\n</C> に、タブは <C>\t</C> になり、ダブルクォートにはバックスラッシュが付き、パス内の 1 つのバックスラッシュは 2 つになりました。シングルクォートをエスケープするのは JavaScript モードだけです。JSON には <C>\&apos;</C> というエスケープがなく、JSON パーサーはそれを拒否します。
        </P>
      </Section>

      <Section title="2 つのモード">
        <Table
          caption="各モードがエスケープする文字"
          head={["文字", "JSON 文字列", "JavaScript 文字列"]}
          rows={[
            ["バックスラッシュ", <C key="j">\\</C>, <C key="s">\\</C>],
            ["ダブルクォート", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["シングルクォート", "変更なし", <C key="s">\&apos;</C>],
            ["改行（LF）、復帰（CR）、タブ", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["バックスペース、改ページ", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["垂直タブ", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["その他の制御文字（U+0001 など）", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["行区切り文字と段落区切り文字（U+2028、U+2029）", "変更なし", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          JSON モードは{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext> に従い、前後の引用符を除いた <C>JSON.stringify</C> と同じ結果になります。JavaScript モードは{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext> の文字列リテラルの規則に従い、その出力はシングルクォートとダブルクォートのどちらの中でも使えます。どちらのモードでも、それ以外の文字はすべてそのまま通過します。<C>café 🚀 `tick`</C> をエスケープしてもまったく同じテキストになります。テンプレートリテラル用に、バッククォートや <C>{"${"}</C> がエスケープされることはありません。
        </P>
      </Section>

      <Section title="アンエスケープ">
        <P>
          アンエスケープはテキストを左から右へ 1 回だけ読むので、エスケープされたバックスラッシュは常に 1 つの単位として扱われます。そのため、エスケープの完全な逆変換になります。<C>C:\new</C> は <C>C:\\new</C> にエスケープされ、<C>C:\\new</C> をアンエスケープすると改行ではなく <C>C:\new</C> に戻ります。入力内の実際の改行や、エスケープされていないほかの文字はそのまま残ります。
        </P>
        <Pre label="入力テキスト（アンエスケープ）">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="出力">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          どちらのモードも <C>\uXXXX</C> をデコードするので、<C>caf\u00e9</C> は <C>café</C> に、サロゲートペアの <C>\ud83d\ude80</C> は <C>🚀</C> になります。JavaScript モードではさらに <C>\xHH</C>、<C>{"\\u{...}"}</C>、<C>\v</C>、<C>\0</C>、<C>\&apos;</C> も受け付けます。<C>{"\\x41 \\u00e9 \\u{1F680}"}</C> は <C>A é 🚀</C> になります。
        </P>
        <P>
          選択した構文で定義されていないシーケンスは、推測で処理されずに位置とともに報告されます。JSON モードでは、<C>\x41</C> に対して <C>位置 1 のエスケープシーケンス \x は無効です。</C> と表示され、<C>{"it\\'s"}</C> に対して <C>位置 3 のエスケープシーケンス \&apos; は無効です。</C> と表示されます。不完全な <C>\u00e</C>、末尾の単独のバックスラッシュ、そして JavaScript モードでの <C>\1</C> のようなレガシーな 8 進数エスケープも同様です。
        </P>
      </Section>

      <Section title="制限事項">
        <List>
          <Item>
            <strong>ASCII 以外のテキストはエスケープされない。</strong> どちらのモードもアクセント付きの文字や絵文字をそのまま残します。これは UTF-8 の JSON や JavaScript では有効です。それらを <C>\uXXXX</C> シーケンスに変換するには <ToolLink id="unicode-escape" locale="ja">Unicode エスケープエンコーダー</ToolLink> を使ってください。
          </Item>
          <Item>
            <strong>HTML や URL 向けではない。</strong> バックスラッシュのエスケープはブラウザにとって何の意味もありません。マークアップには <ToolLink id="html-encoder" locale="ja">HTML エンコーダー/デコーダー</ToolLink> を、クエリ文字列には <ToolLink id="url-encoder" locale="ja">URL エンコーダー/デコーダー</ToolLink> を使ってください。
          </Item>
        </List>
      </Section>

      <Section title="関連ツール">
        <P>
          エスケープされた文字列を含む JSON ドキュメントが有効かどうかを確認するには、<ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink> に貼り付けてください。目に見えない文字も含めて文字列の生のバイトを見るには <ToolLink id="hex-text" locale="ja">Hex エンコーダー/デコーダー</ToolLink> で変換し、文字列全体を転送用にエンコードするには <ToolLink id="base64-text" locale="ja">Base64 テキスト</ToolLink> を使ってください。
        </P>
      </Section>

      <Section title="プライバシー">
        <P>
          エスケープとアンエスケープはブラウザ内で実行されます。ツールはテキストを送信も保存もしないので、内部情報を含むログの行や設定値もデバイスの外に出ることはありません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSON 用に文字列をエスケープするにはどうすればよいですか?",
      answer:
        "JSON 文字列を選び、入力テキストにテキストを貼り付けてエスケープを押します。バックスラッシュは 2 つになり、ダブルクォートにはバックスラッシュが付き、改行などの制御文字は \\n や \\uXXXX になります。シングルクォートはそのまま残るので、結果は JSON 文字列の中で有効です。",
    },
    {
      question: "JavaScript 用に文字列をエスケープするにはどうすればよいですか?",
      answer:
        "JavaScript 文字列を選んでエスケープを押します。バックスラッシュ、両方の種類のクォート、制御文字がエスケープされるので、結果はシングルクォートでもダブルクォートでも、囲んだ文字列リテラルの中で使えます。",
    },
    {
      question: "\\n を実際の改行にするにはどうすればよいですか?",
      answer:
        "エスケープされたテキストを貼り付けてアンエスケープを押します。すべてのエスケープシーケンスが対応する文字に置き換えられ、エスケープされたバックスラッシュの後に n が続く場合は、バックスラッシュと文字 n のままになります。",
    },
    {
      question: "アンエスケープで無効なエスケープシーケンスと報告されるのはなぜですか?",
      answer:
        "テキストに、選択したモードで定義されていないバックスラッシュのシーケンス（JSON モードでの \\x41 や \\' など）が含まれているためです。テキストが JavaScript のソースから来たものなら JavaScript 文字列に切り替えるか、報告された位置のシーケンスを修正してください。",
    },
  ],
};
