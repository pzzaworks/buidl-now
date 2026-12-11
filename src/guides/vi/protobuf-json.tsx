import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình chuyển đổi Protobuf sang JSON Schema",
  features: [
    "Chuyển tệp .proto proto2, proto3 và editions sang JSON Schema (draft-07)",
    "Message và enum lồng nhau, trường map và nhóm oneof",
    "Kiểu vô hướng được ánh xạ sang kiểu JSON kèm gợi ý format",
    "Các well-known type như google.protobuf.Timestamp được ánh xạ sang dạng JSON của chúng",
    "Lỗi cú pháp được báo kèm số dòng",
    "Có sẵn schema ví dụ",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Biến tệp .proto thành JSON Schema">
        <P>
          Dán một tệp .proto vào <strong>Schema Protobuf (.proto)</strong> và nhấn{" "}
          <strong>Chuyển sang JSON Schema</strong>. Kết quả hiện trong{" "}
          <strong>Kết quả JSON Schema</strong> kèm nút sao chép. <strong>Tải ví dụ</strong> điền
          sẵn một mẫu gồm <C>Person</C>, <C>Address</C> và enum <C>Status</C>, còn{" "}
          <strong>Đặt lại</strong> xóa mọi thứ. Nhấn chuyển đổi khi ô còn trống sẽ hiện{" "}
          <strong>Vui lòng nhập một schema protobuf</strong>.
        </P>
        <P>
          Kết quả là một tài liệu{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext>. Mọi
          message và enum được đưa vào <C>definitions</C> theo thứ tự xuất hiện trong tệp, và
          message cấp cao nhất đầu tiên trở thành gốc: tên của nó là <C>title</C> và một{" "}
          <C>$ref</C> ở cấp cao nhất trỏ tới nó.
        </P>
        <Pre label="Schema Protobuf (.proto)">{`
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
        <Pre label="Kết quả JSON Schema">{`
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

      <Section title="Cách các trường được ánh xạ">
        <Table
          caption="Các kiểu trường Protobuf và JSON Schema mà công cụ này tạo ra"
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
            [<C key="p">tên enum hoặc message</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          Các trường số còn có thêm <C>format</C> cho biết độ rộng, chẳng hạn <C>int32</C>,{" "}
          <C>uint64</C> hoặc <C>double</C>. Enum được liệt kê theo tên giá trị, còn các con số
          được giữ trong <C>description</C>.
        </P>
        <P>
          Chỉ các trường proto2 được đánh dấu <C>required</C> mới vào danh sách <C>required</C>.
          Trong tệp proto3 và editions, mọi trường đều là tùy chọn trên đường truyền và ProtoJSON
          bỏ qua những trường đang giữ giá trị mặc định, nên không trường nào là bắt buộc, dù có
          hay không có từ khóa <C>optional</C>:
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

      <Section title="Kiểu lồng nhau, map, oneof và package">
        <P>
          Đầu vào được đọc bằng một trình phân tích cú pháp thực thụ, nên cả một tệp định nghĩa
          service đầy đủ cũng được chuyển đổi trong một lần. Message và enum khai báo bên trong
          một message sẽ có tên nối bằng dấu chấm như <C>Order.Line</C>, và tên kiểu được phân
          giải theo quy tắc phạm vi của protobuf: message trong cùng trước, rồi lần lượt từng phạm
          vi bao ngoài. Tên <C>package</C> không được đưa vào tên định nghĩa. <C>syntax</C>,{" "}
          <C>import</C>, <C>option</C>, <C>reserved</C>, <C>service</C> và các tùy chọn trường
          như <C>[deprecated = true]</C> được đọc rồi bỏ qua.
        </P>
        <Pre label="Schema Protobuf (.proto)">{`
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
        <Pre label="Kết quả JSON Schema">{`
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
            <strong>Trường map</strong> trở thành object có giá trị theo kiểu giá trị. Khóa của
            object JSON luôn là chuỗi, nên khóa kiểu số nguyên và bool cũng được ghi thành chuỗi.
          </Item>
          <Item>
            <strong>Thành viên oneof</strong> là các thuộc tính tùy chọn bình thường. Khối{" "}
            <C>dependencies</C> nói rằng khi một thành viên đã có mặt thì các thành viên khác phải
            vắng mặt, đúng như cách protobuf xử lý oneof: tối đa một thành viên được gán giá trị.
          </Item>
        </List>
      </Section>

      <Section title="Import và well-known type">
        <P>
          Công cụ chỉ đọc văn bản bạn dán vào; nó không tải các tệp được import. Các kiểu từ những
          tệp well-known <C>google/protobuf/*.proto</C> của Google được tích hợp sẵn và được ghi
          theo đúng cách định dạng ProtoJSON in chúng ra:
        </P>
        <Table
          caption="Các well-known type và JSON Schema của chúng"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`} với pattern như 1.5s</C>],
            [<C key="p">google.protobuf.StringValue và các wrapper khác</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`} (bất kỳ giá trị JSON nào)</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">một object có @type bắt buộc</C>],
          ]}
        />
        <P>
          Mọi kiểu khác mà đầu vào không định nghĩa, như <C>Money</C> ở trên, được để không ràng
          buộc với một <C>$comment</C> ghi tên nó, và một ghi chú bên dưới kết quả liệt kê nó ra:{" "}
          <strong>
            Không được định nghĩa trong dữ liệu nhập nên không bị ràng buộc trong lược đồ: Money
          </strong>
          . Hãy dán các message được import vào cùng ô nhập để có schema đầy đủ cho chúng.
        </P>
      </Section>

      <Section title="Lỗi">
        <P>
          Đầu vào không đúng cú pháp .proto sẽ dừng lại với một thông báo nêu rõ dòng. Một trường
          thiếu dấu chấm phẩy đóng, <C>string name = 1</C> ở dòng 2 rồi tới <C>{"}"}</C>, cho ra{" "}
          <strong>Lỗi cú pháp ở dòng 3 gần &quot;{"}"}&quot;</strong>. Một message thiếu dấu ngoặc
          nhọn đóng cho ra{" "}
          <strong>Lược đồ kết thúc trước khi một khối hoặc câu lệnh được đóng</strong>, còn một
          tệp chỉ có <C>syntax = &quot;proto3&quot;;</C> cho ra{" "}
          <strong>Không tìm thấy định nghĩa message hoặc enum nào</strong>.
        </P>
        <P>
          Hai cấu trúc hiếm khi dùng không được chuyển đổi: trường <C>group</C> của proto2 dừng
          lại với lỗi cú pháp, còn các khối <C>extend</C> bị bỏ qua, nên các trường mở rộng không
          xuất hiện trong schema.
        </P>
      </Section>

      <Section title="Khác biệt so với định dạng JSON của protobuf">
        <P>
          Schema mô tả hình dạng các message của bạn, nhưng nó không giống với{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">ánh xạ ProtoJSON</Ext> của
          Google, tức định dạng mà mã do <C>protoc</C> sinh ra thực sự in ra. Hãy lưu ý những
          khác biệt này trước khi kiểm tra payload thật với nó:
        </P>
        <List>
          <Item>
            <strong>Tên trường.</strong> Schema giữ nguyên tên như khi viết, chẳng hạn{" "}
            <C>created_at</C>. ProtoJSON in chúng theo lowerCamelCase, <C>createdAt</C>, trừ khi
            bộ tuần tự hóa được yêu cầu giữ tên gốc. Tùy chọn <C>json_name</C> bị bỏ qua.
          </Item>
          <Item>
            <strong>Số nguyên 64 bit.</strong> ProtoJSON ghi <C>int64</C>, <C>uint64</C> và các
            biến thể fixed của chúng thành chuỗi JSON, vì số trong JavaScript mất độ chính xác khi
            vượt quá 2^53. Schema thì ghi <C>integer</C>.
          </Item>
          <Item>
            <strong>Enum.</strong> Trình phân tích ProtoJSON cũng chấp nhận giá trị số của enum,
            nhưng schema chỉ liệt kê các tên.
          </Item>
        </List>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Định dạng schema được tạo ra hoặc một payload mẫu bằng{" "}
          <ToolLink id="json-formatter" locale="vi">
            trình định dạng JSON
          </ToolLink>
          , khám phá payload bằng{" "}
          <ToolLink id="json-path" locale="vi">
            trình tìm JSON Path
          </ToolLink>
          , hoặc chuyển đổi nó bằng{" "}
          <ToolLink id="json-yaml" locale="vi">
            JSON sang YAML
          </ToolLink>{" "}
          khi một tệp OpenAPI cần YAML. Các trường nhị phân <C>bytes</C> được truyền dưới dạng
          base64 trong JSON; hãy giải mã chúng bằng{" "}
          <ToolLink id="base64-text" locale="vi">
            Văn bản Base64
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Văn bản .proto được phân tích bằng JavaScript ngay trong trình duyệt của bạn. Không có gì
          được tải lên hay lưu trữ, nên các định nghĩa service nội bộ vẫn nằm trên máy của bạn.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để chuyển schema protobuf sang JSON Schema?",
      answer:
        "Dán tệp .proto của bạn vào ô Schema Protobuf (.proto) và nhấn Chuyển sang JSON Schema. Mỗi message và enum, kể cả loại lồng nhau, trở thành một mục trong definitions, và message cấp cao nhất đầu tiên được dùng làm gốc.",
    },
    {
      question: "Enum của protobuf được biểu diễn thế nào trong JSON Schema?",
      answer:
        "Dưới dạng kiểu string với danh sách enum gồm các tên giá trị. Các giá trị số được giữ trong description, ví dụ Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1.",
    },
    {
      question: "Trình chuyển đổi có hỗ trợ map, oneof và message lồng nhau không?",
      answer:
        "Có. Trường map trở thành object với additionalProperties cho kiểu giá trị, thành viên oneof trở thành thuộc tính tùy chọn kèm khối dependencies chỉ cho phép tối đa một trong số chúng, còn message và enum lồng nhau có tên nối bằng dấu chấm như Order.Line.",
    },
    {
      question: "Tại sao schema proto3 của tôi không có trường bắt buộc nào?",
      answer:
        "Trong proto3, mọi trường đều là tùy chọn trên đường truyền và ProtoJSON bỏ qua những trường đang giữ giá trị mặc định, nên một payload hợp lệ có thể thiếu bất kỳ trường nào. Chỉ các trường proto2 được đánh dấu required mới được liệt kê trong required.",
    },
    {
      question: "Điều gì xảy ra với các kiểu từ tệp .proto được import?",
      answer:
        "Các well-known type như google.protobuf.Timestamp được tích hợp sẵn. Những kiểu được import khác được để không ràng buộc và liệt kê trong một ghi chú bên dưới kết quả; hãy dán định nghĩa của chúng vào cùng ô nhập để đưa chúng vào.",
    },
    {
      question: "Tại sao trường int64 của tôi không qua được kiểm tra với JSON protobuf thật?",
      answer:
        "Schema đánh dấu int64 là integer, nhưng ánh xạ JSON chính thức của protobuf ghi số nguyên 64 bit thành chuỗi. Tên trường cũng khác: ProtoJSON mặc định dùng lowerCamelCase.",
    },
  ],
};
