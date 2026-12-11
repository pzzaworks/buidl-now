import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Protobuf から JSON Schema への変換ツール",
  features: [
    "proto2、proto3、editions の .proto ファイルを JSON Schema（draft-07）に変換",
    "ネストした message と enum、map フィールド、oneof グループに対応",
    "スカラー型を format ヒントつきの JSON の型にマッピング",
    "google.protobuf.Timestamp などの well-known type を JSON の表現にマッピング",
    "構文エラーを行番号つきで表示",
    "組み込みのサンプルスキーマ",
    "ブラウザ内で動作",
  ],
  body: (
    <>
      <Section title=".proto ファイルを JSON Schema にする">
        <P>
          .proto ファイルを<strong>Protobuf スキーマ (.proto)</strong>に貼り付け、<strong>JSON Schema に変換</strong>を押します。結果はコピーボタンつきで<strong>JSON Schema 出力</strong>に表示されます。<strong>例を読み込む</strong>を押すと、<C>Person</C>、<C>Address</C>、<C>Status</C>{" "}
          enum を含むサンプルが入力され、<strong>リセット</strong>を押すとすべて消去されます。フィールドが空のまま変換を押すと<strong>protobuf スキーマを入力してください</strong>と表示されます。
        </P>
        <P>
          出力は{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext>{" "}
          のドキュメントです。すべての message と enum がファイル内に現れる順に <C>definitions</C>{" "}
          に入り、最初のトップレベルの message がルートになります。その名前が <C>title</C>{" "}
          になり、トップレベルの <C>$ref</C> がそれを指します。
        </P>
        <Pre label="Protobuf スキーマ (.proto)">{`
syntax = "proto3";

message User {
  string id = 1;
  optional string nickname = 2;
  repeated string roles = 3;
  Status status = 4;
  int64 created_at = 5;
}

enum Status {
  STATUS_UNSPECIFIED = 0;
  STATUS_ACTIVE = 1;
}
`}</Pre>
        <Pre label="JSON Schema 出力">{`
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "User",
  "$ref": "#/definitions/User",
  "definitions": {
    "User": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "nickname": {
          "type": "string"
        },
        "roles": {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "status": {
          "$ref": "#/definitions/Status"
        },
        "created_at": {
          "type": "integer",
          "format": "int64"
        }
      }
    },
    "Status": {
      "type": "string",
      "enum": [
        "STATUS_UNSPECIFIED",
        "STATUS_ACTIVE"
      ],
      "description": "Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1"
    }
  }
}
`}</Pre>
      </Section>

      <Section title="フィールドのマッピング">
        <Table
          caption="Protobuf のフィールド型と、このツールが出力する JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">double, float</C>, <C key="j">{`"type": "number"`}</C>],
            [
              <C key="p">int32, int64, uint32, uint64, sint*, fixed*, sfixed*</C>,
              <C key="j">{`"type": "integer"`}</C>,
            ],
            [<C key="p">bool</C>, <C key="j">{`"type": "boolean"`}</C>],
            [<C key="p">string</C>, <C key="j">{`"type": "string"`}</C>],
            [<C key="p">bytes</C>, <C key="j">{`"type": "string", "format": "byte"`}</C>],
            [<C key="p">repeated T</C>, <C key="j">{`"type": "array", "items": T`}</C>],
            [<C key="p">{"map<K, V>"}</C>, <C key="j">{`"type": "object", "additionalProperties": V`}</C>],
            [<C key="p">enum または message の名前</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          数値のフィールドには、<C>int32</C>、<C>uint64</C>、<C>double</C>{" "}
          のように幅を示す <C>format</C>{" "}
          も付きます。enum は値の名前で列挙され、数値は <C>description</C> に残されます。
        </P>
        <P>
          <C>required</C> リストに入るのは、<C>required</C>{" "}
          が付いた proto2 のフィールドだけです。proto3 と editions のファイルでは、ワイヤー上ですべてのフィールドが省略可能で、ProtoJSON はデフォルト値のフィールドを出力しないので、<C>optional</C>{" "}
          キーワードの有無にかかわらず、必須になるフィールドはありません：
        </P>
        <Pre label="proto2">{`
syntax = "proto2";

message Point {
  required int32 x = 1;
  required int32 y = 2;
  optional string label = 3;
}

"required": ["x", "y"]
`}</Pre>
      </Section>

      <Section title="ネストした型、map、oneof、package">
        <P>
          入力は本物のパーサーで読み込まれるので、サービス定義ファイル全体を一度に変換できます。message の中で宣言された message や enum には <C>Order.Line</C>{" "}
          のようなドット区切りの名前が付き、型名は protobuf のスコープ規則に従って解決されます。まず最も内側の message、次にそれを囲む各スコープの順です。<C>package</C>{" "}
          の名前は定義名に含まれません。<C>syntax</C>、<C>import</C>、<C>option</C>、<C>reserved</C>、<C>service</C>{" "}
          と、<C>[deprecated = true]</C>{" "}
          のようなフィールドオプションは、読み込まれたうえでスキップされます。
        </P>
        <Pre label="Protobuf スキーマ (.proto)">{`
syntax = "proto3";
package shop.v1;

import "google/protobuf/timestamp.proto";
import "shop/v1/money.proto";

message Order {
  message Line {
    string sku = 1;
    uint32 quantity = 2;
  }
  enum State {
    STATE_UNSPECIFIED = 0;
    STATE_PAID = 1;
  }

  string id = 1;
  repeated Line lines = 2;
  map<string, string> labels = 3;
  oneof payment {
    string card_token = 4;
    string iban = 5;
  }
  State state = 6;
  google.protobuf.Timestamp placed_at = 7;
  Money total = 8;
}
`}</Pre>
        <Pre label="JSON Schema 出力">{`
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "Order",
  "$ref": "#/definitions/Order",
  "definitions": {
    "Order": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "lines": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/Order.Line"
          }
        },
        "labels": {
          "type": "object",
          "additionalProperties": {
            "type": "string"
          }
        },
        "card_token": {
          "type": "string"
        },
        "iban": {
          "type": "string"
        },
        "state": {
          "$ref": "#/definitions/Order.State"
        },
        "placed_at": {
          "type": "string",
          "format": "date-time"
        },
        "total": {
          "$comment": "Unresolved type Money: define it in the input to describe it"
        }
      },
      "dependencies": {
        "card_token": {
          "not": {
            "required": [
              "iban"
            ]
          }
        },
        "iban": {
          "not": {
            "required": [
              "card_token"
            ]
          }
        }
      }
    },
    "Order.Line": {
      "type": "object",
      "properties": {
        "sku": {
          "type": "string"
        },
        "quantity": {
          "type": "integer",
          "format": "uint32"
        }
      }
    },
    "Order.State": {
      "type": "string",
      "enum": [
        "STATE_UNSPECIFIED",
        "STATE_PAID"
      ],
      "description": "Enum values: STATE_UNSPECIFIED=0, STATE_PAID=1"
    }
  }
}
`}</Pre>
        <List>
          <Item>
            <strong>map フィールド</strong>は、値が値の型に従うオブジェクトになります。JSON のオブジェクトのキーは常に文字列なので、整数や bool のキーも文字列として書かれます。
          </Item>
          <Item>
            <strong>oneof のメンバー</strong>は普通の省略可能なプロパティになります。<C>dependencies</C>{" "}
            ブロックは、あるメンバーが存在するならほかのメンバーは存在してはならないことを表します。これは protobuf の oneof の扱い、つまりメンバーは最大 1 つしか設定されないという動作と同じです。
          </Item>
        </List>
      </Section>

      <Section title="import と well-known type">
        <P>
          ツールが読み込むのは貼り付けたテキストだけで、import されたファイルは取得しません。Google の well-known な <C>google/protobuf/*.proto</C>{" "}
          ファイルの型は組み込まれており、ProtoJSON 形式が出力するとおりの形で書かれます：
        </P>
        <Table
          caption="well-known type とその JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`}（1.5s のような pattern つき）</C>],
            [<C key="p">google.protobuf.StringValue とその他のラッパー</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`}（任意の JSON 値）</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">必須の @type を持つオブジェクト</C>],
          ]}
        />
        <P>
          上の <C>Money</C>{" "}
          のように入力内で定義されていないその他の型は、その名前を記した <C>$comment</C>{" "}
          つきで制約なしのまま残され、出力の下の注記に一覧表示されます：
          <strong>入力内で定義されていないため、スキーマでは制約なしになっています: Money</strong>
          。それらの完全なスキーマを得るには、import している message を同じ入力に貼り付けてください。
        </P>
      </Section>

      <Section title="エラー">
        <P>
          .proto の構文として正しくない入力では、行番号を示すメッセージが出て処理が止まります。閉じのセミコロンがないフィールド、たとえば 2 行目の <C>string name = 1</C>{" "}
          の後に <C>{"}"}</C>{" "}
          が続く場合は、<strong>3 行目の &quot;{"}"}&quot; 付近に構文エラーがあります</strong>と表示されます。閉じ波かっこのない message では<strong>ブロックまたは文が閉じられる前にスキーマが終わっています</strong>、<C>syntax = &quot;proto3&quot;;</C>{" "}
          だけのファイルでは<strong>message または enum の定義が見つかりません</strong>と表示されます。
        </P>
        <P>
          めったに使われない 2 つの構文は変換されません。proto2 の <C>group</C>{" "}
          フィールドは構文エラーで止まり、<C>extend</C>{" "}
          ブロックはスキップされるので、拡張フィールドはスキーマに現れません。
        </P>
      </Section>

      <Section title="protobuf の JSON 形式との違い">
        <P>
          このスキーマは message の形を表しますが、<C>protoc</C>{" "}
          で生成されたコードが実際に出力する形式である Google の{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">ProtoJSON マッピング</Ext>とは同じではありません。実際のペイロードをこのスキーマで検証する前に、次の違いに注意してください：
        </P>
        <List>
          <Item>
            <strong>フィールド名。</strong>スキーマは <C>created_at</C>{" "}
            のように書かれたとおりの名前を保持します。ProtoJSON は、シリアライザーに元の名前を保持するよう指定しない限り、<C>createdAt</C>{" "}
            のように lowerCamelCase で出力します。<C>json_name</C> オプションは無視されます。
          </Item>
          <Item>
            <strong>64 ビット整数。</strong>JavaScript の数値は 2^53 を超えると精度が失われるので、ProtoJSON は <C>int64</C>、<C>uint64</C>{" "}
            とその fixed 系の型を JSON の文字列として書きます。スキーマでは <C>integer</C> になっています。
          </Item>
          <Item>
            <strong>enum。</strong>ProtoJSON のパーサーは enum の数値も受け付けますが、スキーマには名前しか列挙されません。
          </Item>
        </List>
      </Section>

      <Section title="関連ツール">
        <P>
          生成したスキーマやサンプルのペイロードは{" "}
          <ToolLink id="json-formatter" locale="ja">JSON フォーマッター</ToolLink>で整形し、<ToolLink id="json-path" locale="ja">JSON パスファインダー</ToolLink>でペイロードを探索できます。OpenAPI ファイルに YAML が必要なら{" "}
          <ToolLink id="json-yaml" locale="ja">JSON から YAML へ変換</ToolLink>で変換しましょう。バイナリの <C>bytes</C>{" "}
          フィールドは JSON では base64 として扱われます。デコードするには{" "}
          <ToolLink id="base64-text" locale="ja">Base64 テキスト</ToolLink>を使ってください。
        </P>
      </Section>

      <Section title="プライバシー">
        <P>
          .proto のテキストはブラウザ内の JavaScript で解析されます。何もアップロードも保存もされないので、内部のサービス定義がマシンの外に出ることはありません。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "protobuf スキーマを JSON Schema に変換するには?",
      answer:
        ".proto ファイルを「Protobuf スキーマ (.proto)」フィールドに貼り付け、「JSON Schema に変換」を押します。ネストしたものも含め、各 message と enum が definitions のエントリになり、最初のトップレベルの message がルートとして使われます。",
    },
    {
      question: "protobuf の enum は JSON Schema でどう表されますか?",
      answer:
        "値の名前を enum リストに並べた string 型として表されます。数値は description に残され、たとえば Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1 のようになります。",
    },
    {
      question: "変換ツールは map、oneof、ネストした message に対応していますか?",
      answer:
        "はい。map フィールドは値の型を additionalProperties に持つオブジェクトになり、oneof のメンバーは、そのうち最大 1 つだけを許す dependencies ブロックつきの省略可能なプロパティになり、ネストした message や enum には Order.Line のようなドット区切りの名前が付きます。",
    },
    {
      question: "proto3 のスキーマで必須のフィールドがないのはなぜですか?",
      answer:
        "proto3 ではワイヤー上ですべてのフィールドが省略可能で、ProtoJSON はデフォルト値のフィールドを出力しないので、有効なペイロードはどのフィールドも省略できます。required に列挙されるのは、required が付いた proto2 のフィールドだけです。",
    },
    {
      question: "import した .proto ファイルの型はどうなりますか?",
      answer:
        "google.protobuf.Timestamp などの well-known type は組み込まれています。それ以外の import された型は制約なしのまま残され、出力の下の注記に一覧表示されます。含めたい場合は、その定義を同じ入力に貼り付けてください。",
    },
    {
      question: "int64 のフィールドが実際の protobuf JSON に対する検証に失敗するのはなぜですか?",
      answer:
        "スキーマは int64 を integer としていますが、公式の protobuf JSON マッピングは 64 ビット整数を文字列として書きます。フィールド名も異なり、ProtoJSON はデフォルトで lowerCamelCase を使います。",
    },
  ],
};
