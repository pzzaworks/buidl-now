import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JavaScript のフォーマッターと圧縮ツール",
  features: [
    "JavaScript、TypeScript、JSX を Prettier のデフォルトスタイルで整形",
    "Terser で JavaScript を圧縮: コメントと空白を削除し、ローカル名を短縮",
    "文字列、テンプレートリテラル、コメント、セミコロンなしのコードを正しく処理",
    "構文エラーを行と列付きで報告",
    "ワンクリックで結果をコピー",
    "ブラウザー内で動作",
  ],
  body: (
    <>
      <Section title="JavaScript を整形または圧縮する">
        <P>
          <strong>整形</strong> または <strong>圧縮</strong> を選び、コードを{" "}
          <strong>JavaScript / TypeScript 入力</strong> に貼り付けて <strong>コードを整形</strong>{" "}
          または <strong>コードを圧縮</strong> を押します。結果はコピーボタン付きで{" "}
          <strong>整形済みコード</strong> または <strong>圧縮済みコード</strong>{" "}
          に表示されます。モードを切り替えると結果がクリアされ、<strong>リセット</strong>{" "}
          で両方のボックスがクリアされます。
        </P>
        <Pre label="入力">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="整形済みコード">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="圧縮済みコード">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="整形のしくみ">
        <P>
          整形では <Ext href="https://prettier.io/">Prettier</Ext>{" "}
          でコードを解析し、Prettier のデフォルトスタイルで出力し直します: 2 スペースのインデント、ダブルクォート、文末のセミコロン、使える場所での末尾カンマ、80 文字での折り返しです。1 行に収まるコードは 1 行のままで、長いチェーンは分割されます:
        </P>
        <Pre label="整形済みコード">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="整形済みコード">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          コードは解析されるので、文字列、テンプレートリテラル、正規表現の中のテキストは引用符のスタイルを除いて変更されることはなく、コメントも書いた場所に残ります。セミコロンを省略したコードは JavaScript エンジンと同じように読み取られるため、整形後のコードには正しい位置にセミコロンが追加されます:
        </P>
        <Pre label="入力">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="整形済みコード">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          TypeScript と JSX も整形できます。TypeScript パーサーは素の JavaScript も読み取り、Flow の型やパイプライン演算子のような提案段階の構文など、Babel だけが知っている構文は Babel が引き受けます。
        </P>
        <Pre label="整形済みコード">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="圧縮のしくみ">
        <P>
          圧縮では <Ext href="https://terser.org/">Terser</Ext>{" "}
          をデフォルト設定で実行します。コメントと空白を削除し、ローカル変数とパラメーターを短い名前に変更し、宣言をまとめたり 1 回しか使われない定数をインライン化したりして、単純なコードを同等の短いコードに書き換えます。トップレベルで宣言された名前は保持されるので、他のスクリプトから引き続き呼び出せます。{" "}
          <C>{"/*!"}</C> で始まるブロックコメントや、<C>@license</C>、<C>@preserve</C>、<C>@copyright</C>{" "}
          を含むブロックコメントは保持されます。
        </P>
        <Pre label="圧縮済みコード">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          文字列とセミコロンのルールは尊重されるので、上の URL とセミコロンが抜けた例も、正しく動くコードに圧縮されます:
        </P>
        <Pre label="圧縮済みコード">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          圧縮は JavaScript のみを受け付けます。TypeScript の型は構文エラーになるので、TypeScript は整形するか、先に JavaScript にコンパイルしてから、その結果を圧縮してください。
        </P>
      </Section>

      <Section title="構文エラー">
        <P>
          コードを解析できない場合、結果は表示されません。代わりに、問題とその行と列を示すエラーが表示されます。たとえば{" "}
          <C>const x = ;</C> に対しては、整形では <C>Expression expected. (1:11)</C>、圧縮では{" "}
          <C>Unexpected token: punc (;) (1:11)</C> と表示されます。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          Prettier と Terser はブラウザー内で動作します。コードはサーバーに送信されず、実行も保存もされません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>{" "}
            は JSON を解析して検証します。
          </Item>
          <Item>
            ページのその他の部分には <ToolLink id="css-formatter" locale="ja">CSS フォーマッター</ToolLink> と{" "}
            <ToolLink id="html-formatter" locale="ja">HTML フォーマッター</ToolLink> を使えます。
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="ja">差分ビューアー</ToolLink>{" "}
            で出力を元のコードと比較できます。
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="ja">正規表現テスター</ToolLink>{" "}
            でコード内の正規表現を試せます。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "圧縮された JavaScript を整形するにはどうすればよいですか?",
      answer:
        "整形を選び、コードを貼り付けてコードを整形を押します。Prettier がコードを解析し、2 スペースのインデント、ダブルクォート、セミコロン付きで出力し、80 文字で折り返します。構文エラーは行と列付きで報告されます。",
    },
    {
      question: "JavaScript を圧縮するにはどうすればよいですか?",
      answer:
        "圧縮を選び、コードを貼り付けてコードを圧縮を押します。Terser がコメントと空白を削除し、ローカル名を短縮し、単純な式を圧縮します。文字列やセミコロンのないコードも正しく処理されます。",
    },
    {
      question: "フォーマッターは TypeScript に対応していますか?",
      answer:
        "整形は対応しています: Prettier の TypeScript パーサーを使い、JavaScript と JSX も読み取ります。圧縮は JavaScript のみを受け付けるので、TypeScript は圧縮する前に JavaScript にコンパイルしてください。",
    },
    {
      question: "圧縮すると変数名は変更されますか?",
      answer:
        "はい、ローカル変数とパラメーターには短い名前が付けられます。トップレベルの名前は保持されるので、他のスクリプトが使う関数や変数は引き続き動作します。",
    },
  ],
};
