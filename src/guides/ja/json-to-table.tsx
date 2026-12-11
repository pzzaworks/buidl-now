import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON から CSV へ: JSON 配列を表に変換",
  features: [
    "オブジェクトの JSON 配列をカンマ区切りの CSV に変換",
    "いずれかのオブジェクトに含まれるすべてのキーからヘッダー行を作成",
    "存在しないキーと null 値は空のセルとして出力",
    "カンマ、ダブルクォート、改行を含む値は引用符で囲んでエスケープ",
    "ネストした配列やオブジェクトは JSON テキストとして、単純な値は value 列として出力",
    "無効な入力には JSON パーサーのエラーメッセージを表示",
    "ワンクリックで CSV をコピー",
  ],
  body: (
    <>
      <Section title="JSON 配列を CSV に変換する">
        <P>
          オブジェクトの JSON 配列を <strong>JSON 配列</strong> に貼り付けて{" "}
          <strong>CSV に変換</strong>{" "}
          を押します。各オブジェクトが 1 行になり、各キーが 1 列になります。結果はコピーボタン付きで{" "}
          <strong>CSV 出力</strong>{" "}
          に表示され、そのままスプレッドシートやデータベースのインポート、チケットに貼り付けられます。<strong>リセット</strong>{" "}
          で両方の欄がクリアされます。
        </P>
        <P>
          ヘッダー行は、すべてのオブジェクトのキーの和集合を、最初に現れた順に並べたものです。あるキーを持たないオブジェクトはその列が空のセルになるので、形の異なるレコードでも列が揃います:
        </P>
        <Pre label="JSON 配列">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="CSV 出力">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada には <C>field</C> がなく、Alan には <C>languages</C>{" "}
          がないので、どちらの行にも空のセルが 1 つできます。値 <C>English, French</C>{" "}
          にはカンマが含まれているため、1 つの列に収まるようダブルクォートで囲まれます。
        </P>
      </Section>

      <Section title="値の書き出し方">
        <P>
          出力は <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>{" "}
          で説明されている一般的な CSV の慣例に従います: フィールドはカンマで区切られ、カンマ、ダブルクォート、改行、または両端のスペースを含むフィールドはダブルクォートで囲まれ、そのようなフィールド内のダブルクォートは二重にされます。ヘッダー名にも同じルールが適用されます。行は 1 つの改行 (ラインフィード) で区切られます。
        </P>
        <Table
          caption="JSON の値が CSV 出力でどう表示されるか"
          head={["JSON の値", "CSV のセル"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "空のセル"],
            ["オブジェクトにキーがない", "空のセル"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">引用符で囲まれ、改行は引用符の中に保持される</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          数値と真偽値はテキストとして書き出されるので、ファイルをインポートするときにどう読み取るかはスプレッドシート側が決めます。文字列は、必要な場合を除いて引用符で囲まずに書き出されます。
        </P>
      </Section>

      <Section title="エラーと特殊なケース">
        <List>
          <Item>
            <strong>配列ではない。</strong> <C>{`{"name":"Ada"}`}</C>{" "}
            のような単一のオブジェクトでは <C>入力は JSON 配列である必要があります</C>{" "}
            と表示されます。角括弧で囲めば 1 行の表になります。
          </Item>
          <Item>
            <strong>空の配列。</strong> <C>[]</C> では、ヘッダーを作るための行がないため{" "}
            <C>配列が空です</C> と表示されます。
          </Item>
          <Item>
            <strong>無効な JSON。</strong>{" "}
            ツールはブラウザー自身のパーサーのメッセージを表示します。<C>{`[{"name": "Ada",}]`}</C>{" "}
            の場合、Chromium ベースのブラウザーは{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>{" "}
            と報告します。原因がわかりにくい場合は、まず{" "}
            <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>{" "}
            に通してください。
          </Item>
          <Item>
            <strong>ネストしたオブジェクトと配列。</strong>{" "}
            ツールはネストしたデータを追加の列に分割しません。ネストした値はそれぞれコンパクトな JSON テキストとしてセルに書き出されるので、何も失われず、プログラムで解析し直すこともできます。ネストしたフィールドを独立した列にしたい場合は、先に{" "}
            <ToolLink id="json-path" locale="ja">JSON パス</ToolLink> で取り出してください。
          </Item>
          <Item>
            <strong>値の中の改行。</strong>{" "}
            改行を含む文字列は引用符で囲まれるので、スプレッドシートや CSV パーサーがファイルを読み込んだときも改行は 1 つのセル内に収まります。
          </Item>
          <Item>
            <strong>キーの中のカンマ。</strong> ヘッダー名も値と同じように引用符で囲まれるので、{" "}
            <C>{`[{"city, country":"London, UK"}]`}</C> はヘッダー{" "}
            <C>&quot;city, country&quot;</C> と行 <C>&quot;London, UK&quot;</C> になります。
          </Item>
          <Item>
            <strong>単純な値の配列。</strong> <C>[1,2,3]</C>{" "}
            のような配列は、要素ごとに 1 行を持つ 1 つの <C>value</C>{" "}
            列になります。<C>{`[{"name":"Ada"},"Alan"]`}</C>{" "}
            のような混在した配列では、オブジェクトはそれぞれの列を埋め、単純な値は <C>value</C>{" "}
            列に入ります: <C>name,value</C> の後に <C>Ada,</C> と{" "}
            <C>,Alan</C> が続きます。
          </Item>
        </List>
        <Pre label="ネストした値、引用符、改行">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="単純な値の配列">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="スプレッドシートで CSV を開く">
        <P>
          出力は常にカンマ区切りです。ヨーロッパの多くの地域のように小数点にカンマを使うロケールの Excel では、<C>.csv</C>{" "}
          ファイルを直接開くとセミコロン区切りが想定されます。その場合はインポートダイアログ (データ、テキストまたは CSV から) を使ってカンマ区切りを選ぶか、同じ JSON からセミコロン区切りやタブ区切りの出力を作れる{" "}
          <ToolLink id="csv-json" locale="ja">CSV から JSON へ変換</ToolLink> で変換してください。
        </P>
        <P>
          Google Sheets と LibreOffice は、テキストを貼り付けたりインポートしたりするとカンマを自動的に検出します。
        </P>
      </Section>

      <Section title="ブラウザー内で動作">
        <P>
          解析と変換は、組み込みの <C>JSON.parse</C>{" "}
          を使ってブラウザー内で行われます。ツールはデータを使ったネットワークリクエストを行わず、データを保存もしないので、信頼できるデバイス上であれば、顧客レコードや内部フィールドを含むエクスポートにも安心して使えます。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="ja">CSV から JSON へ変換</ToolLink>{" "}
            は双方向に変換でき、カンマ、セミコロン、タブから区切り文字を選べます。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>{" "}
            は変換前に入力を検証し、見やすく整形します。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="ja">JSON から YAML へ変換</ToolLink> と{" "}
            <ToolLink id="json-toon" locale="ja">JSON から TOON へ変換</ToolLink>{" "}
            は、同じデータを他のテキスト形式に変換します。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSON を CSV に変換するにはどうすればよいですか?",
      answer:
        "オブジェクトの JSON 配列を JSON 配列の欄に貼り付けて、CSV に変換を押します。各オブジェクトが 1 行になり、いずれかのオブジェクトに含まれるすべてのキーが列になります。結果は CSV 出力からコピーしてください。",
    },
    {
      question: "ツールに「入力は JSON 配列である必要があります」と表示されるのはなぜですか?",
      answer:
        "入力は JSON として解析できましたが配列ではありません。多くの場合、単一のオブジェクトです。[{\"name\":\"Ada\"}] のように角括弧で囲むか、先に大きなレスポンスから配列を取り出してください。",
    },
    {
      question: "ネストしたオブジェクトや配列はどうなりますか?",
      answer:
        "{\"x\":1} のようなコンパクトな JSON テキストとして 1 つのセルに書き出され、引用符で囲まれて内側の引用符は二重にされます。何も失われませんが、別々の列には分割されません。独立した列として必要な場合は、先にネストしたフィールドを取り出してください。",
    },
    {
      question: "オブジェクトごとにキーが異なる場合はどうなりますか?",
      answer:
        "ヘッダーには、いずれかのオブジェクトに現れるすべてのキーが、最初に現れた順に含まれます。あるキーを持たない行はその列が空のセルになり、null 値も空のセルとして書き出されます。",
    },
  ],
};
