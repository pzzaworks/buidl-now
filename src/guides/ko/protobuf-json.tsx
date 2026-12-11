import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Protobuf를 JSON Schema로 변환하는 도구",
  features: [
    "proto2, proto3, editions .proto 파일을 JSON Schema(draft-07)로 변환",
    "중첩된 message와 enum, map 필드, oneof 그룹 지원",
    "스칼라 타입을 format 힌트와 함께 JSON 타입으로 매핑",
    "google.protobuf.Timestamp 같은 well-known 타입을 JSON 형식으로 매핑",
    "구문 오류를 줄 번호와 함께 표시",
    "내장 예시 스키마",
    "브라우저에서 실행",
  ],
  body: (
    <>
      <Section title=".proto 파일을 JSON Schema로 바꾸기">
        <P>
          .proto 파일을 <strong>Protobuf 스키마 (.proto)</strong>에 붙여 넣고{" "}
          <strong>JSON Schema로 변환</strong>을 누르세요. 결과는 복사 버튼이 있는{" "}
          <strong>JSON Schema 출력</strong>에 나타납니다. <strong>예시 불러오기</strong>는{" "}
          <C>Person</C>, <C>Address</C>, <C>Status</C> enum이 들어 있는 샘플을 채우고,{" "}
          <strong>초기화</strong>는 모두 지웁니다. 필드가 빈 상태에서 변환을 누르면{" "}
          <strong>protobuf 스키마를 입력하세요</strong>가 표시됩니다.
        </P>
        <P>
          출력은{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext> 문서입니다.
          모든 message와 enum은 파일에 나온 순서대로 <C>definitions</C>에 들어가고, 첫 번째 최상위
          message가 루트가 됩니다. 그 이름이 <C>title</C>이 되고 최상위 <C>$ref</C>가 이를
          가리킵니다.
        </P>
        <Pre label="Protobuf 스키마 (.proto)">{`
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
        <Pre label="JSON Schema 출력">{`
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

      <Section title="필드를 매핑하는 방식">
        <Table
          caption="Protobuf 필드 타입과 이 도구가 쓰는 JSON Schema"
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
            [<C key="p">enum 또는 message 이름</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          숫자 필드에는 <C>int32</C>, <C>uint64</C>, <C>double</C>처럼 폭을 나타내는{" "}
          <C>format</C>도 붙습니다. enum은 값 이름으로 나열되고, 숫자는 <C>description</C>에
          보존됩니다.
        </P>
        <P>
          <C>required</C> 목록에는 <C>required</C>로 표시된 proto2 필드만 들어갑니다. proto3와
          editions 파일에서는 모든 필드가 와이어상에서 선택 사항이고 ProtoJSON은 기본값을 가진
          필드를 생략하므로, <C>optional</C> 키워드가 있든 없든 필수 필드는 없습니다.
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

      <Section title="중첩 타입, map, oneof, 패키지">
        <P>
          입력은 실제 파서로 읽으므로 서비스 정의 파일 전체도 한 번에 변환됩니다. message 안에
          선언된 message와 enum은 <C>Order.Line</C>처럼 점으로 연결된 이름을 받고, 타입 이름은
          protobuf의 스코프 규칙에 따라 가장 안쪽 message부터 바깥 스코프 순으로 해석됩니다.{" "}
          <C>package</C> 이름은 정의 이름에서 빠집니다. <C>syntax</C>, <C>import</C>,{" "}
          <C>option</C>, <C>reserved</C>, <C>service</C>, 그리고 <C>[deprecated = true]</C> 같은
          필드 옵션은 읽은 뒤 건너뜁니다.
        </P>
        <Pre label="Protobuf 스키마 (.proto)">{`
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
        <Pre label="JSON Schema 출력">{`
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
            <strong>map 필드</strong>는 값 타입을 따르는 값을 가진 객체가 됩니다. JSON 객체의 키는
            항상 문자열이므로 정수와 bool 키도 문자열로 씁니다.
          </Item>
          <Item>
            <strong>oneof 멤버</strong>는 일반적인 선택 속성입니다. <C>dependencies</C> 블록은 한
            멤버가 있으면 나머지 멤버는 없어야 한다고 명시하는데, 이는 protobuf가 oneof를 다루는
            방식, 즉 멤버를 최대 하나만 설정하는 방식과 같습니다.
          </Item>
        </List>
      </Section>

      <Section title="import와 well-known 타입">
        <P>
          도구는 붙여 넣은 텍스트만 읽으며 import한 파일을 가져오지 않습니다. Google의 well-known{" "}
          <C>google/protobuf/*.proto</C> 파일에 있는 타입은 내장되어 있어서 ProtoJSON 형식이
          출력하는 방식대로 작성됩니다.
        </P>
        <Table
          caption="well-known 타입과 그 JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`}, 1.5s 같은 pattern 포함</C>],
            [<C key="p">google.protobuf.StringValue 및 기타 래퍼</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`} (모든 JSON 값)</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">필수 @type이 있는 객체</C>],
          ]}
        />
        <P>
          위의 <C>Money</C>처럼 입력에 정의되지 않은 그 밖의 타입은 이름을 담은 <C>$comment</C>와
          함께 제약 없이 남겨지고, 출력 아래의 안내문에 나열됩니다.{" "}
          <strong>입력에 정의되어 있지 않아 스키마에서 제약 없이 남겨 둔 타입: Money</strong>.
          import한 message에 대한 완전한 스키마를 얻으려면 그 message들을 같은 입력에 붙여
          넣으세요.
        </P>
      </Section>

      <Section title="오류">
        <P>
          유효한 .proto 구문이 아닌 입력은 줄 번호를 알려 주는 메시지와 함께 멈춥니다. 2번째 줄의{" "}
          <C>string name = 1</C> 뒤에 세미콜론 없이 <C>{"}"}</C>가 오면{" "}
          <strong>3번째 줄 &quot;{"}"}&quot; 근처에 구문 오류가 있습니다</strong>가 표시됩니다.
          닫는 중괄호가 빠진 message는{" "}
          <strong>블록이나 문이 닫히기 전에 스키마가 끝납니다</strong>를, <C>syntax = &quot;proto3&quot;;</C>
          만 있는 파일은 <strong>message 또는 enum 정의를 찾을 수 없습니다</strong>를 표시합니다.
        </P>
        <P>
          거의 쓰이지 않는 두 가지 구문은 변환되지 않습니다. proto2 <C>group</C> 필드는 구문
          오류로 멈추고, <C>extend</C> 블록은 건너뛰므로 확장 필드는 스키마에 나타나지 않습니다.
        </P>
      </Section>

      <Section title="protobuf JSON 형식과의 차이">
        <P>
          이 스키마는 message의 형태를 기술하지만, <C>protoc</C>로 생성한 코드가 실제로 출력하는
          형식인 Google의{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">ProtoJSON 매핑</Ext>과는
          같지 않습니다. 실제 페이로드를 이 스키마로 검증하기 전에 다음 차이를 염두에 두세요.
        </P>
        <List>
          <Item>
            <strong>필드 이름.</strong> 스키마는 <C>created_at</C>처럼 작성된 이름을 그대로
            유지합니다. ProtoJSON은 직렬화기에 원래 이름을 유지하라고 지시하지 않는 한
            lowerCamelCase인 <C>createdAt</C>으로 출력합니다. <C>json_name</C> 옵션은 무시됩니다.
          </Item>
          <Item>
            <strong>64비트 정수.</strong> JavaScript 숫자는 2^53을 넘으면 정밀도를 잃으므로
            ProtoJSON은 <C>int64</C>, <C>uint64</C>와 그 fixed 변형을 JSON 문자열로 씁니다.
            스키마는 <C>integer</C>로 표시합니다.
          </Item>
          <Item>
            <strong>enum.</strong> ProtoJSON 파서는 enum의 숫자 값도 받아들이지만, 스키마는 이름만
            나열합니다.
          </Item>
        </List>
      </Section>

      <Section title="관련 도구">
        <P>
          생성된 스키마나 샘플 페이로드는{" "}
          <ToolLink id="json-formatter" locale="ko">
            JSON 포매터
          </ToolLink>
          로 포맷하고,{" "}
          <ToolLink id="json-path" locale="ko">
            JSON Path 찾기
          </ToolLink>
          로 페이로드를 살펴보세요. OpenAPI 파일에 YAML이 필요하다면{" "}
          <ToolLink id="json-yaml" locale="ko">
            JSON을 YAML로 변환
          </ToolLink>
          으로 변환하세요. 바이너리 <C>bytes</C> 필드는 JSON에서 base64로 전달되므로,{" "}
          <ToolLink id="base64-text" locale="ko">
            Base64 텍스트
          </ToolLink>
          로 디코딩하세요.
        </P>
      </Section>

      <Section title="개인정보">
        <P>
          .proto 텍스트는 브라우저의 JavaScript가 파싱합니다. 아무것도 업로드되거나 저장되지
          않으므로 내부 서비스 정의가 기기 밖으로 나가지 않습니다.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "protobuf 스키마를 JSON Schema로 변환하려면 어떻게 하나요?",
      answer:
        ".proto 파일을 Protobuf 스키마 (.proto) 필드에 붙여 넣고 JSON Schema로 변환을 누르세요. 중첩된 것을 포함한 각 message와 enum이 definitions의 항목이 되고, 첫 번째 최상위 message가 루트로 쓰입니다.",
    },
    {
      question: "protobuf enum은 JSON Schema에서 어떻게 표현되나요?",
      answer:
        "값 이름의 enum 목록을 가진 string 타입으로 표현됩니다. 숫자 값은 description에 보존되며, 예를 들면 Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1처럼 나옵니다.",
    },
    {
      question: "변환기가 map, oneof, 중첩 message를 지원하나요?",
      answer:
        "네. map 필드는 값 타입에 대한 additionalProperties를 가진 객체가 되고, oneof 멤버는 그중 최대 하나만 허용하는 dependencies 블록과 함께 선택 속성이 되며, 중첩된 message와 enum은 Order.Line처럼 점으로 연결된 이름을 받습니다.",
    },
    {
      question: "proto3 스키마에 필수 필드가 하나도 없는 이유는 무엇인가요?",
      answer:
        "proto3에서는 모든 필드가 와이어상에서 선택 사항이고 ProtoJSON은 기본값을 가진 필드를 생략하므로, 유효한 페이로드에서 어떤 필드든 빠질 수 있습니다. required로 표시된 proto2 필드만 required에 나열됩니다.",
    },
    {
      question: "import한 .proto 파일의 타입은 어떻게 되나요?",
      answer:
        "google.protobuf.Timestamp 같은 well-known 타입은 내장되어 있습니다. 그 밖의 import한 타입은 제약 없이 남겨지고 출력 아래의 안내문에 나열됩니다. 포함하려면 그 정의를 같은 입력에 붙여 넣으세요.",
    },
    {
      question: "int64 필드가 실제 protobuf JSON에 대한 검증에서 실패하는 이유는 무엇인가요?",
      answer:
        "스키마는 int64를 integer로 표시하지만, 공식 protobuf JSON 매핑은 64비트 정수를 문자열로 씁니다. 필드 이름도 다릅니다. ProtoJSON은 기본적으로 lowerCamelCase를 씁니다.",
    },
  ],
};
