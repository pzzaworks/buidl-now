import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSV から JSON へ、JSON から CSV へ変換",
  features: [
    "入力に合わせて CSV をオブジェクトの JSON 配列に変換",
    "オブジェクトの JSON 配列を CSV に戻す変換",
    "カンマ、セミコロン、タブの区切り文字",
    "先頭行をヘッダーとして使うか、column1、column2 という名前を自動生成",
    "区切り文字、二重の引用符、改行を含む引用符付きフィールドに対応",
    "入れ替えボタンで変換の向きを反転",
  ],
  body: (
    <>
      <Section title="CSV を JSON に変換する">
        <P>
          <strong>CSV</strong> 欄に CSV を貼り付けると、入力に合わせて <strong>JSON</strong> 欄に JSON 配列が表示されます。1 行が 1 つのオブジェクトになり、スペース 2 つのインデントで整形されます。JSON 欄を編集すると逆方向に変換されます。入力欄の上には 2 つのオプショングループがあります。
        </P>
        <List>
          <Item>
            <strong>区切り文字</strong>：<strong>カンマ (,)</strong>、<strong>セミコロン (;)</strong>、<strong>タブ</strong> のいずれか。両方向の変換に適用されます。
          </Item>
          <Item>
            <strong>先頭行</strong>：<strong>ヘッダーを含む</strong> では最初の行をプロパティ名として使います。<strong>ヘッダーなし</strong> では最初の行もデータとして扱い、列に <C>column1</C>、<C>column2</C> のような名前を付けます。
          </Item>
        </List>
        <P>
          オプションを変更すると、最後に編集した欄から変換し直します。丸い <strong>入れ替え</strong> ボタンは変換の向きを反転します。下にあった欄が変換元として上に移動して再変換されるので、下の欄は常に上の欄と一致します。<C>{`name,note`}</C> と <C>{`Ada," hi, there "`}</C> を入れ替えると、JSON 配列が上に来て、その下に同じ 2 行の CSV が書き戻されます。
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="CSV の引用符のルール">
        <P>
          CSV には厳密な標準はありませんが、ほとんどのツールは{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext> に従っています。区切り文字やダブルクォートを含むフィールドはダブルクォートで囲み、その中の引用符は 2 回続けて書きます。上の例のとおり、コンバーターはこの方法でフィールドを読み書きします。<C>&quot;Turing, Alan&quot;</C> は 1 つの値のままで、<C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> は <C>says &quot;hi&quot;</C> になります。
        </P>
        <P>
          セミコロンのオプションは、小数点にカンマを使うロケールのスプレッドシートから出力したファイル向けです。<strong>セミコロン (;)</strong> を選ぶと、小数点のカンマは値の中に残ります。
        </P>
        <Pre label="セミコロン (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="エッジケース">
        <Table
          caption="特殊な CSV に対するコンバーターの動作"
          head={["入力", "結果"]}
          rows={[
            ["すべての値", <span key="s">数値も含めて文字列：<C>&quot;1815&quot;</C></span>],
            ["引用符で囲まれていない値の前後のスペース", "除去される"],
            ["引用符で囲まれた値の中のスペース", <span key="q">保持される：<C>&quot; Ada &quot;</C> は <C>&quot; Ada &quot;</C> のまま</span>],
            ["ヘッダーよりセルが少ない行", <span key="f">足りないセルは <C>&quot;&quot;</C> になる</span>],
            ["ヘッダーよりセルが多い行", <span key="m">位置に応じて <C>column3</C>、<C>column4</C> などの名前で保持される</span>],
            ["引用符付きフィールド内の改行", "値の中に保持される"],
            ["空行と Windows（CRLF）の改行コード", "空行はスキップされ、CRLF は LF と同じように扱われる"],
            ["閉じられていない引用符", <C key="u">引用符が閉じられていません: 2 行目で始まる引用符付きフィールドが終わっていません</C>],
            ["空、または空白だけの入力", <C key="e">CSV 入力が空です</C>],
          ]}
        />
        <P>
          改行は、コメントや住所のような自由記述の列を含むエクスポートで重要になります。引用符付きのフィールドは複数行にまたがっていても 1 つの値になります。
        </P>
        <Pre label="引用符内の改行">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          ヘッダーを超えるセルは捨てられません。ヘッダー <C>a,b</C> の下の行 <C>1,2,3</C> は <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C> になるので、引用符で囲まれていない区切り文字を含む行は、データが黙って失われることなく目立ちます。引用符でフィールドが始まって閉じられない場合、コンバーターはファイルの残りを 1 つの値として読み込むのではなく、引用符が始まった行を示して停止します。
        </P>
      </Section>

      <Section title="JSON を CSV に変換する">
        <P>
          JSON 欄にオブジェクトの JSON 配列を貼り付けます。ヘッダー行には、いずれかのオブジェクトにあるすべてのキーが最初に現れた順に並び、そのキーを持たないオブジェクトのセルは空になります。区切り文字、ダブルクォート、改行、または前後のスペースを含む値は引用符で囲まれるので、CSV を読み戻すと同じ文字列が得られます。
        </P>
        <Pre label="JSON から CSV へ">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          ネストした配列やオブジェクトはコンパクトな JSON テキストとして 1 つのセルに書き込まれるので、データは失われません。その CSV を読み戻すと、JSON テキストは文字列として得られます。<C>[1,&quot;two&quot;,null]</C> のようにオブジェクトでない配列要素は、1 要素 1 行で <C>value</C> 列に入ります。また、1 列だけのファイルの空の値は、その行が空行と間違われないように <C>&quot;&quot;</C> として書き込まれます。<strong>タブ</strong> を選ぶと、<C>{`[{"name":"Ada","born":1815}]`}</C> からはタブ区切りのヘッダー <C>name</C>、<C>born</C> と行 <C>Ada</C>、<C>1815</C> が得られ、スプレッドシートのセルにそのまま貼り付けられます。
        </P>
        <P>
          配列でない JSON の値では <C>JSON はオブジェクトの配列である必要があります</C>、空の配列では <C>JSON 配列が空です</C> と表示され、不正な JSON ではブラウザのパーサーのメッセージが表示されます。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          解析と変換はブラウザ内で実行されます。ツールはデータをアップロードも保存もしないので、信頼できるデバイスであれば、顧客の記録や社内の数値を含むエクスポートにも使えます。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="ja">JSON からテーブル/CSV へ変換</ToolLink> は、変換ボタンを押してカンマ区切りで出力する一方向のコンバーターです。
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink> で変換前に JSON を検証でき、<ToolLink id="json-path" locale="ja">JSON パスファインダー</ToolLink> で大きなレスポンスから配列を取り出せます。
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="ja">JSON から YAML へ変換</ToolLink> と{" "}
            <ToolLink id="json-toon" locale="ja">JSON から TOON へ変換</ToolLink> は、同じレコードを別の形式で書き出します。
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="ja">重複削除</ToolLink> と{" "}
            <ToolLink id="line-sorter" locale="ja">行ソート</ToolLink> で値の列を整理できます。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CSV を JSON に変換するにはどうすればよいですか?",
      answer:
        "CSV 欄に CSV を貼り付けます。ヘッダーを含むを選んでいると、最初の行がプロパティ名になり、それ以降の各行が JSON 配列内の 1 つのオブジェクトになります。ファイルが別の区切り文字を使っている場合は、セミコロン (;) かタブを選んでください。",
    },
    {
      question: "JSON の出力で数値が文字列になるのはなぜですか?",
      answer:
        "CSV にはデータ型がないため、コンバーターはすべての値を文字列として保持します。たとえば \"1815\" です。必要なフィールドは自分のコードで数値に変換してください。",
    },
    {
      question: "CSV にヘッダー行がない場合はどうすればよいですか?",
      answer:
        "ヘッダーなしを選んでください。最初の行もデータとして扱われ、プロパティには最も長い行の列数まで column1、column2 のような名前が付きます。",
    },
    {
      question: "値の中のカンマや引用符も扱えますか?",
      answer:
        "はい。ダブルクォートで囲まれた値には区切り文字を含めることができ、その中で 2 つ続いたダブルクォートは 1 つを表します。引用符で囲まれた値は複数行にまたがっていても 1 つの値のままです。",
    },
    {
      question: "ここで JSON を CSV に変換することもできますか?",
      answer:
        "はい。JSON 欄にオブジェクトの JSON 配列を貼り付けてください。ヘッダーにはいずれかのオブジェクトにあるすべてのキーが並び、欠けている値は空になり、ネストした配列やオブジェクトは JSON テキストとして書き込まれ、選択した区切り文字が使われます。入れ替えを押すと JSON 欄が上に来ます。",
    },
  ],
};
