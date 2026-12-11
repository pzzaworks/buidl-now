import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "テキストと16進数 (hex) の相互変換ツール",
  features: [
    "テキストを UTF-8 バイト列の小文字16進数にエンコード (1 バイトあたり 2 桁)",
    "16進数を UTF-8 テキストにデコードし、無効な入力にはわかりやすいエラーメッセージを表示",
    "0x または 0X のプレフィックスと、バイト間のスペースや改行を受け付け",
    "ワンクリックで結果をコピー",
    "ブラウザー内で動作",
  ],
  body: (
    <>
      <Section title="テキストを16進数に変換し、元に戻す">
        <P>
          <strong>エンコード (テキスト → Hex)</strong> または <strong>デコード (Hex → テキスト)</strong>{" "}
          を選び、入力を貼り付けて <strong>Hex にエンコード</strong> または{" "}
          <strong>テキストにデコード</strong>{" "}
          を押します。結果はコピーボタン付きで下に表示されます。モードを切り替えると結果がクリアされ、<strong>リセット</strong>{" "}
          で両方のボックスがクリアされます。
        </P>
        <Table
          caption="16進数変換の例"
          head={["モード", "入力", "結果"]}
          rows={[
            ["エンコード", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["エンコード", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["デコード", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["デコード", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["デコード", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          エンコード結果は小文字で、区切り文字も <C>0x</C>{" "}
          プレフィックスも付きません。デコード時は、まずスペース、タブ、改行が取り除かれるので、バイトのペアや行ごとに分割された16進ダンプも同じようにデコードされ、先頭の{" "}
          <C>0x</C> または <C>0X</C> も受け付けられます。
        </P>
      </Section>

      <Section title="16進数エンコードのしくみ">
        <P>
          16進数は 16 を基数とする表記で、数字 <C>0-9</C> と文字 <C>a-f</C>{" "}
          を使います。16進数の 1 桁は 4 ビットを表すので、2 桁で 1 バイト (<C>00</C> から{" "}
          <C>ff</C>) を表します。ASCII ではどの文字も 1 バイトです: <C>H</C> は 72 で16進数では{" "}
          <C>48</C>、<C>e</C> は 101 で <C>65</C> です。これらのバイトを順に並べると、<C>Hello</C>{" "}
          は <C>48656c6c6f</C> になります。スペースは <C>20</C>、改行 (ラインフィード) は{" "}
          <C>0a</C> です。
        </P>
        <P>
          完全な対応表は <ToolLink id="ascii-table" locale="ja">ASCII テーブル</ToolLink>{" "}
          にあり、<Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>{" "}
          はネットワークで使うための元祖 ASCII 規格です。
        </P>
      </Section>

      <Section title="アクセント記号、他の文字体系、絵文字">
        <P>
          テキストは16進数で書き出される前に UTF-8 のバイト列に変換されるため、出力は{" "}
          <C>xxd</C>、Node.js、viem と一致します。ASCII 文字は 1 バイトのままで、その他の文字は 2 から 4 バイトを使います。デコード時はバイト列を UTF-8 として読み戻します:
        </P>
        <Table
          caption="ASCII 以外の文字の UTF-8 16進数"
          head={["テキスト", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="デコーダーが拒否する入力">
        <P>次の場合、デコードはエラーメッセージを表示し、結果は空のままになります:</P>
        <List>
          <Item>
            <C>48656c6c6</C>{" "}
            のように16進数の桁数が奇数の場合。多くは先頭のゼロが抜けているか、コピーが途中で切れています。
          </Item>
          <Item>
            <C>48:65</C> のコロンや <C>4G</C> の <C>G</C>{" "}
            のように、16進数の数字、空白、先頭の <C>0x</C> または <C>0X</C>{" "}
            以外のものが含まれている場合。
          </Item>
          <Item>
            <C>e9</C> (Latin-1 での <C>é</C>) や <C>d83d</C>{" "}
            (UTF-16 の絵文字の半分) のように、バイト列が有効な UTF-8 テキストでない場合。
          </Item>
        </List>
      </Section>

      <Section title="Web3 での16進文字列">
        <P>
          Ethereum のツールはバイト列を <C>0x</C>{" "}
          プレフィックス付きの16進数で表記するため、短いテキストは calldata、イベントデータ、ストレージスロット、{" "}
          <C>bytes32</C> の値の中で16進数として現れることがよくあります。ここに{" "}
          <C>0x48656c6c6f</C> を貼り付けると <C>Hello</C> と表示されます。Solidity では、
          <C>bytes(&quot;Hello&quot;)</C> がまさにその <C>0x48656c6c6f</C> です。
        </P>
        <P>
          <C>bytes32</C>{" "}
          の値は右側がゼロバイトでパディングされており、デコードすると目に見えない NUL 文字になります。先に末尾の{" "}
          <C>00</C> のペアを取り除いてください。コードでは UTF-8 に対応したヘルパーを使います:
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          revert メッセージはプレーンな16進テキストではなく ABI エンコードされています。{" "}
          <ToolLink id="revert-reason-decoder" locale="ja">revert 理由デコーダー</ToolLink>{" "}
          でデコードしてください。
        </P>
      </Section>

      <Section title="デフォルトでプライベート">
        <P>
          変換はブラウザー内で行われます。ツールはネットワーク経由で何も送信せず、何も保存しません。
        </P>
      </Section>

      <Section title="関連ツール">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="ja">バイナリとテキストの変換</ToolLink>{" "}
            は同じバイト列を 0 と 1 で表示し、UTF-8 にも対応しています。
          </Item>
          <Item>
            <ToolLink id="number-base" locale="ja">基数変換</ToolLink>{" "}
            は単一の数値を16進数、10進数、2進数で扱えます。
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="ja">Base64 エンコーダー</ToolLink>{" "}
            は、よりコンパクトにバイト列をテキスト化するエンコード方式です。
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="ja">Keccak-256 ハッシュ</ToolLink>{" "}
            はテキストまたは16進数の入力をハッシュ化します。
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "16進数をテキストに変換するにはどうすればよいですか?",
      answer:
        "デコード (Hex → テキスト) を選び、16進数を貼り付けてテキストにデコードを押します。スペース、改行、先頭の 0x は受け付けられるので、0x48656c6c6f も 48 65 6c 6c 6f もどちらも Hello にデコードされます。",
    },
    {
      question: "Hello を16進数で表すと何になりますか?",
      answer: "48656c6c6f です。ASCII の各文字は 1 バイトで、16進数 2 桁で表記されます: 48 65 6c 6c 6f。",
    },
    {
      question: "アクセント記号や絵文字も扱えますか?",
      answer:
        "はい。テキストは UTF-8 のバイト列としてエンコードされるので、é は c3a9、€ は e282ac、😀 は f09f9880 になり、xxd、Node.js、viem と同じ結果になります。デコード時はバイト列を UTF-8 として読み戻します。",
    },
    {
      question: "デコードでエラーが表示されるのはなぜですか?",
      answer:
        "入力の16進数の桁数が奇数である、0-9、a-f、空白、先頭の 0x 以外の文字が含まれている、またはバイト列が有効な UTF-8 テキストでない、のいずれかです。ボタンの下のメッセージでどれに当たるかがわかります。",
    },
  ],
};
