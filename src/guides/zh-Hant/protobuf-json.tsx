import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Protobuf 轉 JSON Schema 轉換器",
  features: [
    "將 proto2、proto3 與 editions 的 .proto 檔轉換為 JSON Schema（draft-07）",
    "支援巢狀 message 與 enum、map 欄位與 oneof 群組",
    "純量型別對應到 JSON 型別，並附上 format 提示",
    "google.protobuf.Timestamp 等 well-known 型別對應到其 JSON 形式",
    "回報語法錯誤時附上行號",
    "內建範例 schema",
    "在你的瀏覽器中執行",
  ],
  body: (
    <>
      <Section title="把 .proto 檔轉成 JSON Schema">
        <P>
          把 .proto 檔貼到<strong>Protobuf 結構描述（.proto）</strong>，然後按下<strong>轉換為 JSON Schema</strong>
          。結果會顯示在附有複製按鈕的<strong>JSON Schema 輸出</strong>中。<strong>載入範例</strong>
          會填入一個含有 <C>Person</C>、<C>Address</C> 與 <C>Status</C> enum 的範例，<strong>重設</strong>
          則會清除所有內容。在欄位空白時按下轉換，會顯示<strong>請輸入 protobuf schema</strong>。
        </P>
        <P>
          輸出是一份 <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext>{" "}
          文件。每個 message 與 enum 都會依它們在檔案中出現的順序放進 <C>definitions</C>
          ，而第一個頂層 message 會成為根：它的名稱就是 <C>title</C>，並由頂層的 <C>$ref</C> 指向它。
        </P>
        <Pre label="Protobuf 結構描述（.proto）">{`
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
        <Pre label="JSON Schema 輸出">{`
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

      <Section title="欄位的對應方式">
        <Table
          caption="Protobuf 欄位型別與這個工具寫出的 JSON Schema"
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
            [<C key="p">enum 或 message 名稱</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          數值欄位還會加上標示寬度的 <C>format</C>，例如 <C>int32</C>、<C>uint64</C> 或 <C>double</C>
          。Enum 以值的名稱列出，數字則保留在 <C>description</C> 中。
        </P>
        <P>
          只有標示為 <C>required</C> 的 proto2 欄位會放進 <C>required</C> 清單。在 proto3 與 editions
          檔案中，每個欄位在線路格式上都是選用的，而 ProtoJSON 會省略存放預設值的欄位，所以不論有沒有{" "}
          <C>optional</C> 關鍵字，都沒有任何欄位是必填的：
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

      <Section title="巢狀型別、map、oneof 與 package">
        <P>
          輸入由真正的解析器讀取，所以完整的服務定義檔可以一次轉換。在 message 內宣告的 message 與 enum
          會得到以點號連接的名稱，例如 <C>Order.Line</C>，型別名稱則依照 protobuf 的作用域規則解析：先找最內層的
          message，再逐層往外找。<C>package</C> 名稱不會出現在定義名稱中。<C>syntax</C>、<C>import</C>、
          <C>option</C>、<C>reserved</C>、<C>service</C> 以及 <C>[deprecated = true]</C>{" "}
          這類欄位選項都會被讀取並略過。
        </P>
        <Pre label="Protobuf 結構描述（.proto）">{`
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
        <Pre label="JSON Schema 輸出">{`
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
            <strong>Map 欄位</strong>會變成物件，其值遵循值的型別。JSON 物件的鍵一律是字串，所以整數與 bool
            鍵也會寫成字串。
          </Item>
          <Item>
            <strong>oneof 成員</strong>是一般的選用屬性。<C>dependencies</C>{" "}
            區塊規定只要其中一個成員存在，其他成員就必須不存在，這正是 protobuf 對待 oneof 的方式：最多只會設定一個成員。
          </Item>
        </List>
      </Section>

      <Section title="Import 與 well-known 型別">
        <P>
          工具只讀取你貼上的文字，不會擷取被 import 的檔案。Google 的 well-known{" "}
          <C>google/protobuf/*.proto</C> 檔案中的型別已內建，並以 ProtoJSON 格式輸出它們的方式寫出：
        </P>
        <Table
          caption="Well-known 型別及其 JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`}，並帶有像 1.5s 這樣的 pattern</C>],
            [<C key="p">google.protobuf.StringValue 與其他 wrapper</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`}（任何 JSON 值）</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">含有必填 @type 的物件</C>],
          ]}
        />
        <P>
          輸入中沒有定義的其他型別，例如上面的 <C>Money</C>，會保持不受限制，並附上一個註明其名稱的{" "}
          <C>$comment</C>，輸出下方的提示也會列出它：
          <strong>以下型別未在輸入中定義，因此在結構描述中不受限制：Money</strong>。把被 import 的 message
          貼到同一個輸入中，就能為它們取得完整的 schema。
        </P>
      </Section>

      <Section title="錯誤">
        <P>
          不符合 .proto 語法的輸入會停止處理，並顯示指出行號的訊息。缺少結尾分號的欄位，例如第 2 行的{" "}
          <C>string name = 1</C> 後面接著 <C>{"}"}</C>，會得到
          <strong>第 3 行 &quot;{"}"}&quot; 附近有語法錯誤</strong>。缺少右大括號的 message 會得到
          <strong>在區塊或陳述式關閉之前，結構描述就已結束</strong>，而只有 <C>syntax = &quot;proto3&quot;;</C>{" "}
          的檔案則會得到<strong>找不到任何 message 或 enum 定義</strong>。
        </P>
        <P>
          有兩個很少用的語法不會被轉換：proto2 的 <C>group</C> 欄位會以語法錯誤中止，<C>extend</C>{" "}
          區塊則會被略過，所以擴充欄位不會出現在 schema 中。
        </P>
      </Section>

      <Section title="與 protobuf JSON 格式的差異">
        <P>
          Schema 描述的是 message 的結構，但它與 Google 的{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">ProtoJSON 對應</Ext>
          ，也就是 <C>protoc</C> 產生的程式碼實際輸出的格式，並不相同。用它驗證真實的 payload 之前，請留意以下差異：
        </P>
        <List>
          <Item>
            <strong>欄位名稱。</strong>Schema 保留原本的寫法，例如 <C>created_at</C>。ProtoJSON 則以
            lowerCamelCase 輸出，也就是 <C>createdAt</C>，除非序列化器被設定為保留原始名稱。<C>json_name</C>{" "}
            選項會被忽略。
          </Item>
          <Item>
            <strong>64 位元整數。</strong>ProtoJSON 會把 <C>int64</C>、<C>uint64</C> 及其 fixed 變體寫成 JSON
            字串，因為 JavaScript 的數字超過 2^53 就會失去精度。Schema 則標示為 <C>integer</C>。
          </Item>
          <Item>
            <strong>Enum。</strong>ProtoJSON 解析器也接受 enum 的數值，但 schema 只列出名稱。
          </Item>
        </List>
      </Section>

      <Section title="相關工具">
        <P>
          用{" "}
          <ToolLink id="json-formatter" locale="zh-Hant">
            JSON 格式化工具
          </ToolLink>{" "}
          格式化產生的 schema 或範例 payload，用{" "}
          <ToolLink id="json-path" locale="zh-Hant">
            JSON 路徑查找器
          </ToolLink>{" "}
          探索 payload，或在 OpenAPI 檔案需要 YAML 時用{" "}
          <ToolLink id="json-yaml" locale="zh-Hant">
            JSON 轉 YAML
          </ToolLink>{" "}
          轉換。二進位的 <C>bytes</C> 欄位在 JSON 中以 base64 傳輸；可以用{" "}
          <ToolLink id="base64-text" locale="zh-Hant">
            Base64 文字
          </ToolLink>{" "}
          解碼。
        </P>
      </Section>

      <Section title="隱私">
        <P>.proto 文字由你瀏覽器中的 JavaScript 解析。不會上傳或儲存任何東西，所以內部的服務定義都會留在你的電腦上。</P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 protobuf schema 轉換成 JSON Schema？",
      answer:
        "把 .proto 檔貼到「Protobuf 結構描述（.proto）」欄位，然後按下「轉換為 JSON Schema」。每個 message 與 enum（包含巢狀的）都會成為 definitions 中的一個項目，第一個頂層 message 則作為根。",
    },
    {
      question: "Protobuf enum 在 JSON Schema 中如何表示？",
      answer:
        "以 string 型別表示，並附上由值的名稱組成的 enum 清單。數值則保留在 description 中，例如 Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1。",
    },
    {
      question: "轉換器支援 map、oneof 與巢狀 message 嗎？",
      answer:
        "支援。Map 欄位會變成以 additionalProperties 描述值型別的物件，oneof 成員會變成選用屬性，並以 dependencies 區塊限制最多只能有一個，巢狀的 message 與 enum 則會得到以點號連接的名稱，例如 Order.Line。",
    },
    {
      question: "為甚麼我的 proto3 schema 中沒有任何必填欄位？",
      answer:
        "在 proto3 中，每個欄位在線路格式上都是選用的，而 ProtoJSON 會省略存放預設值的欄位，所以有效的 payload 可以省略任何欄位。只有標示為 required 的 proto2 欄位會列在 required 中。",
    },
    {
      question: "從其他 .proto 檔 import 的型別會怎麼處理？",
      answer:
        "google.protobuf.Timestamp 等 well-known 型別已內建。其他被 import 的型別會保持不受限制，並列在輸出下方的提示中；把它們的定義貼到同一個輸入中即可納入。",
    },
    {
      question: "為甚麼我的 int64 欄位在驗證真實的 protobuf JSON 時失敗？",
      answer:
        "Schema 把 int64 標示為 integer，但官方的 protobuf JSON 對應會把 64 位元整數寫成字串。欄位名稱也不同：ProtoJSON 預設使用 lowerCamelCase。",
    },
  ],
};
