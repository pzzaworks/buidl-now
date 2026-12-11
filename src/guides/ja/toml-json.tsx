import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "TOML から JSON へ、JSON から TOML へ変換",
  features: [
    "入力に合わせて TOML をスペース 2 つでインデントした JSON に変換",
    "入力に合わせて JSON をテーブルとテーブルの配列を含む TOML に変換",
    "型が混在する配列、ローカル時刻、64 ビット整数を含む TOML 1.0 の解析",
    "問題のある行を引用し、問題箇所の下にキャレットを示すパーサーエラー",
    "入れ替えボタンで 2 つの欄の内容を交換",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title="TOML と JSON を双方向に変換する">
        <P>
          <strong>TOML</strong> 欄に TOML を貼り付けると、入力に合わせて下の <strong>JSON</strong> 欄がスペース 2 つのインデントで埋まります。逆方向にも動作し、JSON を編集すると TOML が書き換えられます。丸い <strong>入れ替え</strong> ボタンは、変換せずに 2 つのテキストを交換します。入力中のテキストが解析できない場合は、2 つの欄の間にエラーが表示され、もう一方の欄には最後に成功した結果が残ります。
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          各 <C>[table]</C> ヘッダーはネストした JSON オブジェクトになり、<C>{"{ version = \"1.0\" }"}</C> のようなインラインテーブルもオブジェクトになります。<C>[[servers]]</C> ヘッダーを繰り返して書くテーブルの配列は、オブジェクトの JSON 配列になります。
        </P>
      </Section>

      <Section title="JSON から TOML へ">
        <P>
          単純な値が先に来て、その後にネストしたオブジェクトごとに 1 つの <C>[section]</C> が続き、オブジェクトの配列は <C>[[array]]</C> ブロックになります。
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          数値は素の数字で書き出されるので、<C>8080</C> は <C>8080</C> のままです。TOML には null がないため、JSON のどこかに <C>null</C> があると、それを示すメッセージとともに変換が止まります。たとえば <C>TOML には null 値がありません。servers[0].ip を削除するか、値を設定してください。</C> です。そのキーを削除するか、空文字列などの値を設定してください。
        </P>
      </Section>

      <Section title="TOML の型と JSON の対応">
        <P>
          TOML には JSON より多くの型があるため、出力の際に形が変わる値もあります。パーサーは <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext> で、<C>{`a = [1, "x"]`}</C> のような型が混在する配列を含め、<Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext> を実装しています。
        </P>
        <Table
          caption="TOML の値と、このツールが出力する JSON"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          日付と時刻は、元の形を保った文字列になります。オフセット付きの日時はオフセットを保ち、ローカルの日時、日付、時刻はローカルのまま、ミリ秒が追加されます。<C>inf</C> と <C>nan</C> には JSON での表現がないため、<C>null</C> として出力されます。
        </P>
        <P>
          TOML の整数は 64 ビットなので、<C>-9223372036854775808</C> のような値もすべての桁が JSON に書き出されます。JavaScript の <C>JSON.parse</C> を含む多くの JSON リーダーは 2^53 を超える整数を丸めてしまうため、そのような値は大きな整数を保持できるパーサーで読むか、テキストとして扱ってください。
        </P>
      </Section>

      <Section title="エラーとエッジケース">
        <P>
          TOML のエラーは、まず問題を示し、その周辺の行を行番号付きで引用して、該当する列の下にキャレットを表示します。
        </P>
        <Pre label="TOML のエラー">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          <C>a = 1</C> の後に <C>a = 2</C> を書くように同じキーを 2 回定義すると、{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C> になります。
        </P>
        <List>
          <Item>
            <strong>トップレベル。</strong> TOML ドキュメントは常にテーブルなので、JSON はオブジェクトである必要があります。<C>[1,2]</C> では{" "}
            <C>TOML ドキュメントはテーブルなので、JSON はオブジェクトである必要があります。</C> と表示されます。
          </Item>
          <Item>
            <strong>整数に見える浮動小数点数。</strong> JSON は 1.0 と 1 の違いを保持しないため、<C>{`{"n":1.0}`}</C> は整数の <C>n = 1</C> になります。
          </Item>
          <Item>
            <strong>ドット付きのキー。</strong> <C>a.b.c = 1</C> はネストしたオブジェクトに展開されます：<C>{`{"a": {"b": {"c": 1}}}`}</C>。
          </Item>
        </List>
        <P>
          不正な JSON では、ブラウザ自身のパーサーのメッセージが表示されます。たとえば{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C> です。問題の箇所を見つけるには <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink> が役立ちます。
        </P>
      </Section>

      <Section title="TOML が使われる場所">
        <P>
          Rust の <C>Cargo.toml</C>、Python の <C>pyproject.toml</C>、Foundry の <C>foundry.toml</C>、Hugo や Netlify の設定は、すべて TOML です。JSON に変換すると、実際の構造を手早く確認したり、<C>a.b.c = 1</C> のようなドット付きのキーが何に展開されるかを確かめたり、JSON しか読めないスクリプトに値を渡したりできます。YAML の設定には <ToolLink id="json-yaml" locale="ja">JSON から YAML へ変換</ToolLink> を使うか、<ToolLink id="yaml-validator" locale="ja">YAML バリデーター</ToolLink> で構文を確認してください。
        </P>
      </Section>

      <Section title="プライバシー">
        <P>
          解析と変換はブラウザ内で実行されます。ツールはネットワークに何も送信せず、何も保持しないので、ホスト名や鍵を含む設定ファイルもデバイスの外に出ません。自分で管理していない場所に設定を貼り付ける前には、本物の秘密情報を取り除いてください。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "TOML を JSON に変換するにはどうすればよいですか?",
      answer:
        "TOML 欄に TOML を貼り付けます。入力に合わせて下に JSON が表示され、テーブルはネストしたオブジェクトに、テーブルの配列はオブジェクトの配列になります。",
    },
    {
      question: "コンバーターはどの TOML バージョンに対応していますか?",
      answer:
        "TOML 1.0 です。[1, \"x\"] のような型が混在する配列、07:32:00 のようなローカル時刻、64 ビット整数をすべて読み取り、2^53 を超える整数も JSON ですべての桁を保持します。",
    },
    {
      question: "JSON を TOML に変換するとき、null 値はどうなりますか?",
      answer:
        "TOML には null がないため、最初の null の位置（servers[0].ip など）を示すメッセージとともに変換が止まります。そのキーを削除するか値を設定すると、TOML が表示されます。",
    },
    {
      question: "TOML の日付はどのように JSON に変換されますか?",
      answer:
        "元の形を保った文字列になります。1979-05-27T00:32:00-07:00 のようなオフセット付きの日時は 1979-05-27T00:32:00.000-07:00 になり、単なる日付は 1979-05-27 のままです。",
    },
    {
      question: "設定ファイルはサーバーに送信されますか?",
      answer: "いいえ。変換はブラウザ内で実行され、ツールは入力をアップロードも保存もしません。",
    },
  ],
};
