import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SVG ビューアー：SVG コードをオンラインでプレビュー",
  features: [
    "貼り付けた SVG マークアップをライブプレビュー",
    "プレビューの幅と高さを調整可能",
    "行番号つきでシンタックスハイライトされたコード表示",
    "コードの文字数と KB 単位のファイルサイズ",
    "安全なプレビュー：SVG は画像として表示されるので、スクリプトは実行されません",
    "すぐに試せるサンプル SVG",
  ],
  body: (
    <>
      <Section title="SVG コードをプレビューする">
        <P>
          SVG マークアップを<strong>SVG コード</strong>に貼り付けます。テキストに <C>{"<svg"}</C>{" "}
          タグが含まれた時点で、ツールは次のものを表示します：
        </P>
        <List>
          <Item>
            <strong>SVG プレビュー</strong>：<strong>プレビュー幅 (px)</strong>と<strong>プレビュー高さ (px)</strong>{" "}
            で決まるボックス（デフォルトは 300 x 300）に、縦横比を保ったまま収まるように拡大縮小された描画。
          </Item>
          <Item>
            行番号とコピーボタンつきで、シンタックスハイライトされたコードのコピー。
          </Item>
          <Item>
            文字数で表した<strong>コードの長さ</strong>と、UTF-8 のバイト数で測った KB 単位の<strong>ファイルサイズ</strong>。
          </Item>
        </List>
        <P>
          <strong>サンプル SVG を読み込む</strong>を押すと、ツールを試すための小さなスマイルマークが入力されます。351 文字で、0.34 KB と表示されます。<strong>リセット</strong>を押すとコードが消去され、プレビューのサイズが 300 x 300 に戻ります。
        </P>
        <P>
          フィールドにスペースしかない場合、ツールは SVG コードを入力するよう求めます。<C>{"<svg>"}</C>{" "}
          タグがない場合は、プレビューの代わりに<strong>無効な SVG: &apos;&lt;svg&gt;&apos; タグを含む必要があります</strong>と表示されます。SVG は XML であり、タグ名は大文字と小文字が区別されるので、大文字の <C>{"<SVG>"}</C> や <C>{"<Svg>"}</C>{" "}
          は描画されません。その場合ツールは<strong>無効な SVG: タグ名は大文字と小文字が区別されるため、&apos;&lt;svg&gt;&apos; は小文字で書いてください</strong>と表示します。
        </P>
      </Section>

      <Section title="プレビューが画像である理由">
        <P>
          プレビューはマークアップをページに挿入するのではなく、<C>{"<img>"}</C>{" "}
          タグが SVG ファイルを描画するのと同じ方法で描画されます。ブラウザは画像として使われる SVG に厳しいルールを適用します：
        </P>
        <List>
          <Item>
            <C>{"<script>"}</C> 要素や <C>onload</C>{" "}
            のようなイベントハンドラーは実行されないので、貼り付けたファイルがこのサイト内で何かを実行することはできません。
          </Item>
          <Item>
            外部リソースは読み込まれません。URL で参照している画像、フォント、スタイルシートは空白のままです。表示する必要がある場合はデータ URL として埋め込んでください。
          </Item>
          <Item>
            ファイル内に SMIL や CSS で書かれたアニメーションは再生されます。
          </Item>
        </List>
        <P>
          そのため、出所のわからない SVG ファイルもここでは安全に開けます。また、プレビューは <C>{"<img>"}</C>{" "}
          や CSS の <C>background-image</C>{" "}
          を通して Web ページに表示したときの見た目と一致します。SVG に <C>xmlns</C>{" "}
          属性がない場合（HTML のインライン SVG では不要です）、ブラウザが SVG として読み込めるように、ツールはプレビュー用に{" "}
          <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C>{" "}
          を追加します。コード自体は変更されません。
        </P>
      </Section>

      <Section title="プレビューが空のまま、または表示がおかしいとき">
        <List>
          <Item>
            <strong>壊れた XML。</strong>ツールがチェックするのは <C>{"<svg"}</C>{" "}
            タグの有無だけで、マークアップは解析しません。閉じられていないタグ、エスケープされていない <C>&amp;</C>、余計な引用符が 1 つあるだけで、画像全体が描画されなくなります。
          </Item>
          <Item>
            <strong>viewBox がない。</strong><C>viewBox</C>{" "}
            がないと SVG は中身をプレビューのボックスに合わせて拡大縮小できないので、描画が元のサイズで表示されたり、切れたりします。座標系に合った <C>viewBox</C>{" "}
            を追加してください。たとえば 24 ピクセルのアイコンなら <C>viewBox=&quot;0 0 24 24&quot;</C>{" "}
            です。
          </Item>
          <Item>
            <strong>viewBox の外側への描画。</strong>座標が <C>viewBox</C>{" "}
            の外側にある図形は切り取られます。
          </Item>
          <Item>
            <strong>currentColor の塗り。</strong><C>fill=&quot;currentColor&quot;</C>{" "}
            を使うアイコンは周囲のテキストから色を受け継ぎますが、画像には周囲のテキストがないので、黒で描画されます。
          </Item>
        </List>
        <Pre label="最小限の有効な SVG">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          要素と属性は <Ext href="https://www.w3.org/TR/SVG2/">SVG 2 仕様</Ext>で定義されています。座標系については{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            MDN の viewBox リファレンス
          </Ext>{" "}
          で解説されています。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          プレビューはブラウザ内でデータ URL から作られます。SVG はアップロードも保存もされず、共有リンクもないので、社内のアイコンや未公開のアートワークがマシンの外に出ることはありません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            画像ファイルをデータ URL にするなら<ToolLink id="image-base64" locale="ja">画像から Base64 へ変換</ToolLink>。
          </Item>
          <Item>
            サイトのアイコンを作るなら{" "}
            <ToolLink id="favicon-generator" locale="ja">ファビコンジェネレーター</ToolLink>。
          </Item>
          <Item>
            SVG マークアップをインデントし、整形式かどうかをチェックするなら{" "}
            <ToolLink id="xml-formatter" locale="ja">XML フォーマッター</ToolLink>。
          </Item>
          <Item>
            塗りと線の色には<ToolLink id="color-converter" locale="ja">カラーコンバーター</ToolLink>。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "SVG コードをプレビューするには?",
      answer:
        "SVG マークアップを「SVG コード」フィールドに貼り付けます。テキストに <svg> タグが含まれた時点で、ハイライトされたコードのコピーとそのサイズと一緒にプレビューが表示されます。",
    },
    {
      question: "出所のわからない SVG をここで開いても安全ですか?",
      answer:
        "はい。プレビューは画像として描画され、ブラウザは SVG 画像の中のスクリプトやイベントハンドラーを実行せず、外部リソースも読み込みません。ファイルがどこかにアップロードされることもありません。",
    },
    {
      question: "SVG が表示されないのはなぜですか?",
      answer:
        "よくある原因は、閉じられていないタグやエスケープされていないアンパサンドといった不正な XML、<svg> タグがないこと、そして描画をプレビューのボックスに合わせて拡大縮小できなくなる viewBox の欠落です。",
    },
    {
      question: "アイコンが黒く描画されるのはなぜですか?",
      answer:
        "おそらく fill=\"currentColor\" を使っています。これは周囲のテキストから色を受け継ぎます。画像として表示される SVG には周囲のテキストの色がないので、黒になります。",
    },
  ],
};
