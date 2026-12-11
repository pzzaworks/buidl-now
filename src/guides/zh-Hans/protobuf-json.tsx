import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Protobuf 转 JSON Schema 转换器",
  features: [
    "将 proto2、proto3 和 editions 版本的 .proto 文件转换为 JSON Schema（draft-07）",
    "支持嵌套 message 和 enum、map 字段以及 oneof 组",
    "标量类型映射为 JSON 类型，并附带 format 提示",
    "将 google.protobuf.Timestamp 等知名类型映射为对应的 JSON 形式",
    "报告语法错误并给出行号",
    "内置示例 schema",
    "在你的浏览器中运行",
  ],
  body: (
    <>
      <Section title="把 .proto 文件转换为 JSON Schema">
        <P>
          把 .proto 文件粘贴到 <strong>Protobuf Schema (.proto)</strong> 中，然后点击<strong>转换为 JSON Schema</strong>。结果会显示在 <strong>JSON Schema 输出</strong>中，并带有复制按钮。<strong>加载示例</strong>会填入一个包含 <C>Person</C>、<C>Address</C> 和 <C>Status</C> enum 的示例，<strong>重置</strong>会清空所有内容。在字段为空时点击转换，会显示<strong>请输入 protobuf schema</strong>。
        </P>
        <P>
          输出是一个 <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext> 文档。每个 message 和 enum 都按它们在文件中出现的顺序放入 <C>definitions</C>，第一个顶层 message 成为根：它的名称作为 <C>title</C>，并有一个顶层 <C>$ref</C> 指向它。
        </P>
        <Pre label="Protobuf Schema (.proto)">{`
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
        <Pre label="JSON Schema 输出">{`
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

      <Section title="字段是如何映射的">
        <Table
          caption="Protobuf 字段类型以及本工具生成的 JSON Schema"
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
            [<C key="p">enum 或 message 名称</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          数值字段还会带上一个表示位宽的 <C>format</C>，例如 <C>int32</C>、<C>uint64</C> 或 <C>double</C>。enum 按值名称列出，数字则保留在 <C>description</C> 中。
        </P>
        <P>
          只有标记为 <C>required</C> 的 proto2 字段才会进入 <C>required</C> 列表。在 proto3 和 editions 文件中，每个字段在传输层面都是可选的，而 ProtoJSON 会省略保持默认值的字段，所以无论是否带有 <C>optional</C> 关键字，都没有字段是必填的：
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

      <Section title="嵌套类型、map、oneof 和 package">
        <P>
          输入由真正的解析器读取，所以完整的服务定义文件可以一次转换完成。在 message 内部声明的 message 和 enum 会得到带点号的名称，例如 <C>Order.Line</C>，类型名按 protobuf 的作用域规则解析：先查找最内层的 message，再依次查找每个外层作用域。<C>package</C> 名称不会出现在定义名称中。<C>syntax</C>、<C>import</C>、<C>option</C>、<C>reserved</C>、<C>service</C> 以及 <C>[deprecated = true]</C> 这样的字段选项会被读取并跳过。
        </P>
        <Pre label="Protobuf Schema (.proto)">{`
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
        <Pre label="JSON Schema 输出">{`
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
            <strong>map 字段</strong>会变成对象，其值遵循值类型。JSON 对象的键始终是字符串，所以整数和 bool 类型的键也会写成字符串。
          </Item>
          <Item>
            <strong>oneof 成员</strong>是普通的可选属性。<C>dependencies</C> 块表示一旦某个成员存在，其他成员就必须不存在，这与 protobuf 对 oneof 的处理一致：最多只设置一个成员。
          </Item>
        </List>
      </Section>

      <Section title="import 和知名类型">
        <P>
          工具只读取你粘贴的文本，不会获取被 import 的文件。来自 Google 知名类型文件 <C>google/protobuf/*.proto</C> 的类型已经内置，并按 ProtoJSON 格式的输出方式书写：
        </P>
        <Table
          caption="知名类型及其 JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`}，带有类似 1.5s 的 pattern</C>],
            [<C key="p">google.protobuf.StringValue 及其他包装类型</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`}（任意 JSON 值）</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">带有必填 @type 的对象</C>],
          ]}
        />
        <P>
          输入中未定义的其他任何类型，例如上面的 <C>Money</C>，都会保持不受约束，并带有一个注明其名称的 <C>$comment</C>，输出下方的提示也会列出它：<strong>以下类型未在输入中定义，因此在架构中不受约束：Money</strong>。把被 import 的 message 粘贴到同一个输入中，即可为它们生成完整的 schema。
        </P>
      </Section>

      <Section title="错误">
        <P>
          不符合 .proto 语法的输入会停止转换，并显示一条注明行号的提示。缺少结尾分号的字段，即第 2 行的 <C>string name = 1</C> 后面紧跟 <C>{"}"}</C>，会得到<strong>第 3 行 &quot;{"}"}&quot; 附近有语法错误</strong>。缺少右大括号的 message 会得到<strong>在代码块或语句闭合之前，架构就已结束</strong>，只有 <C>syntax = &quot;proto3&quot;;</C> 的文件会得到<strong>未找到任何 message 或 enum 定义</strong>。
        </P>
        <P>
          有两种很少使用的结构不会被转换：proto2 的 <C>group</C> 字段会因语法错误而停止，<C>extend</C> 块会被跳过，因此扩展字段不会出现在 schema 中。
        </P>
      </Section>

      <Section title="与 protobuf JSON 格式的差异">
        <P>
          schema 描述的是 message 的结构，但它与 Google 的 <Ext href="https://protobuf.dev/programming-guides/json/">ProtoJSON 映射</Ext>并不相同，后者才是 <C>protoc</C> 生成的代码实际输出的格式。在用它校验真实数据之前，请记住以下差异：
        </P>
        <List>
          <Item>
            <strong>字段名。</strong>schema 保留原始写法，例如 <C>created_at</C>。ProtoJSON 会以 lowerCamelCase 形式输出，即 <C>createdAt</C>，除非让序列化器保留原始名称。<C>json_name</C> 选项会被忽略。
          </Item>
          <Item>
            <strong>64 位整数。</strong>ProtoJSON 会把 <C>int64</C>、<C>uint64</C> 及其 fixed 变体写成 JSON 字符串，因为 JavaScript 数字在超过 2^53 后会丢失精度。而 schema 写的是 <C>integer</C>。
          </Item>
          <Item>
            <strong>enum。</strong>ProtoJSON 解析器也接受 enum 的数值，但 schema 只列出了名称。
          </Item>
        </List>
      </Section>

      <Section title="相关工具">
        <P>
          可以用 <ToolLink id="json-formatter" locale="zh-Hans">JSON 格式化工具</ToolLink>格式化生成的 schema 或示例数据，用 <ToolLink id="json-path" locale="zh-Hans">JSON 路径查找器</ToolLink>探索数据，或者在 OpenAPI 文件需要 YAML 时用 <ToolLink id="json-yaml" locale="zh-Hans">JSON 转 YAML</ToolLink> 转换。二进制的 <C>bytes</C> 字段在 JSON 中以 base64 形式传输；可以用 <ToolLink id="base64-text" locale="zh-Hans">Base64 文本</ToolLink>解码。
        </P>
      </Section>

      <Section title="隐私">
        <P>
          .proto 文本由你浏览器中的 JavaScript 解析。不会上传或存储任何内容，所以内部服务定义都会留在你的机器上。
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "如何把 protobuf schema 转换为 JSON Schema？",
      answer:
        "把 .proto 文件粘贴到「Protobuf Schema (.proto)」字段中，然后点击「转换为 JSON Schema」。每个 message 和 enum（包括嵌套的）都会成为 definitions 中的一项，第一个顶层 message 用作根。",
    },
    {
      question: "protobuf enum 在 JSON Schema 中如何表示？",
      answer:
        "表示为 string 类型，并带有由值名称组成的 enum 列表。数值保留在 description 中，例如 Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1。",
    },
    {
      question: "转换器支持 map、oneof 和嵌套 message 吗？",
      answer:
        "支持。map 字段会变成对象，用 additionalProperties 描述值类型；oneof 成员会变成可选属性，并带有一个最多只允许其中一个存在的 dependencies 块；嵌套的 message 和 enum 会得到 Order.Line 这样带点号的名称。",
    },
    {
      question: "为什么我的 proto3 schema 中没有必填字段？",
      answer:
        "在 proto3 中，每个字段在传输层面都是可选的，ProtoJSON 也会省略保持默认值的字段，所以有效的数据可以省略任何字段。只有标记为 required 的 proto2 字段才会列在 required 中。",
    },
    {
      question: "被 import 的 .proto 文件中的类型会怎样处理？",
      answer:
        "google.protobuf.Timestamp 等知名类型是内置的。其他被 import 的类型会保持不受约束，并列在输出下方的提示中；把它们的定义粘贴到同一个输入中即可包含它们。",
    },
    {
      question: "为什么我的 int64 字段在校验真实的 protobuf JSON 时失败？",
      answer:
        "schema 把 int64 标记为 integer，但官方的 protobuf JSON 映射会把 64 位整数写成字符串。字段名也不同：ProtoJSON 默认使用 lowerCamelCase。",
    },
  ],
};
