import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Protobuf to JSON Schema converter",
  features: [
    "Convert proto2, proto3 and editions .proto files to a JSON Schema (draft-07)",
    "Nested messages and enums, map fields and oneof groups",
    "Scalar types mapped to JSON types with a format hint",
    "Well-known types such as google.protobuf.Timestamp mapped to their JSON form",
    "Syntax errors reported with the line number",
    "Built-in example schema",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Turn a .proto file into JSON Schema">
        <P>
          Paste a .proto file into <strong>Protobuf Schema (.proto)</strong> and press{" "}
          <strong>Convert to JSON Schema</strong>. The result appears in{" "}
          <strong>JSON Schema Output</strong> with a copy button. <strong>Load Example</strong>{" "}
          fills in a sample with a <C>Person</C>, an <C>Address</C> and a <C>Status</C> enum, and{" "}
          <strong>Reset</strong> clears everything. Pressing convert on an empty field shows{" "}
          <strong>Please enter a protobuf schema</strong>.
        </P>
        <P>
          The output is a{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext> document.
          Every message and enum goes into <C>definitions</C> in the order they appear in the file,
          and the first top-level message becomes the root: its name is the <C>title</C> and a
          top-level <C>$ref</C> points to it.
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
        <Pre label="JSON Schema Output">{`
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

      <Section title="How fields are mapped">
        <Table
          caption="Protobuf field types and the JSON Schema this tool writes"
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
            [<C key="p">enum or message name</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          Numeric fields also get a <C>format</C> naming the width, such as <C>int32</C>,{" "}
          <C>uint64</C> or <C>double</C>. Enums are listed by value name, and the numbers are kept
          in the <C>description</C>.
        </P>
        <P>
          Only proto2 fields marked <C>required</C> go into the <C>required</C> list. In proto3 and
          editions files every field is optional on the wire and ProtoJSON leaves out fields that
          hold their default value, so no field is required, with or without the{" "}
          <C>optional</C> keyword:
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

      <Section title="Nested types, maps, oneofs and packages">
        <P>
          The input is read by a real parser, so a full service definition file converts in one
          go. Messages and enums declared inside a message get a dotted name such as{" "}
          <C>Order.Line</C>, and type names are resolved with protobuf&apos;s scoping rules: the
          innermost message first, then each enclosing scope. The <C>package</C> name is left out
          of the definition names. <C>syntax</C>, <C>import</C>, <C>option</C>, <C>reserved</C>,{" "}
          <C>service</C> and field options such as <C>[deprecated = true]</C> are read and
          skipped.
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
        <Pre label="JSON Schema Output">{`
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
            <strong>Map fields</strong> become objects whose values follow the value type. JSON
            object keys are always strings, so integer and bool keys are written as strings too.
          </Item>
          <Item>
            <strong>oneof members</strong> are ordinary optional properties. The{" "}
            <C>dependencies</C> block says that once one member is present the others must be
            absent, which is how protobuf treats a oneof: at most one member is set.
          </Item>
        </List>
      </Section>

      <Section title="Imports and well-known types">
        <P>
          The tool reads only the text you paste; it does not fetch imported files. Types from
          Google&apos;s well-known <C>google/protobuf/*.proto</C> files are built in and written
          the way the ProtoJSON format prints them:
        </P>
        <Table
          caption="Well-known types and their JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`} with a pattern such as 1.5s</C>],
            [<C key="p">google.protobuf.StringValue and other wrappers</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`} (any JSON value)</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">an object with a required @type</C>],
          ]}
        />
        <P>
          Any other type that the input does not define, such as <C>Money</C> above, is left
          unconstrained with a <C>$comment</C> naming it, and a note under the output lists it:{" "}
          <strong>Not defined in the input, so left unconstrained in the schema: Money</strong>.
          Paste the imported messages into the same input to get a full schema for them.
        </P>
      </Section>

      <Section title="Errors">
        <P>
          Input that is not valid .proto syntax stops with a message that names the line. A field
          without its closing semicolon, <C>string name = 1</C> on line 2 followed by <C>{"}"}</C>,
          gives <strong>Syntax error on line 3 near &quot;{"}"}&quot;</strong>. A message whose
          closing brace is missing gives{" "}
          <strong>The schema ends before a block or statement is closed</strong>, and a file with
          only <C>syntax = &quot;proto3&quot;;</C> gives{" "}
          <strong>No message or enum definitions found</strong>.
        </P>
        <P>
          Two rarely used constructs are not converted: proto2 <C>group</C> fields stop with a
          syntax error, and <C>extend</C> blocks are skipped, so extension fields do not appear in
          the schema.
        </P>
      </Section>

      <Section title="Differences from the protobuf JSON format">
        <P>
          The schema describes the shape of your messages, but it is not the same as Google&apos;s{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">ProtoJSON mapping</Ext>, the
          format that <C>protoc</C>-generated code actually prints. Keep these gaps in mind before
          validating real payloads against it:
        </P>
        <List>
          <Item>
            <strong>Field names.</strong> The schema keeps names as written, such as{" "}
            <C>created_at</C>. ProtoJSON prints them in lowerCamelCase, <C>createdAt</C>, unless the
            serializer is told to keep the original names. A <C>json_name</C> option is ignored.
          </Item>
          <Item>
            <strong>64-bit integers.</strong> ProtoJSON writes <C>int64</C>, <C>uint64</C> and
            their fixed variants as JSON strings, because JavaScript numbers lose precision above
            2^53. The schema says <C>integer</C>.
          </Item>
          <Item>
            <strong>Enums.</strong> ProtoJSON parsers also accept the numeric value of an enum, but
            the schema lists only the names.
          </Item>
        </List>
      </Section>

      <Section title="Related tools">
        <P>
          Format the generated schema or a sample payload with the{" "}
          <ToolLink id="json-formatter">JSON formatter</ToolLink>, explore a payload with the{" "}
          <ToolLink id="json-path">JSON path finder</ToolLink>, or convert it with{" "}
          <ToolLink id="json-yaml">JSON to YAML</ToolLink> when an OpenAPI file needs YAML. Binary{" "}
          <C>bytes</C> fields travel as base64 in JSON; decode one with{" "}
          <ToolLink id="base64-text">Base64 text</ToolLink>.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          The .proto text is parsed by JavaScript in your browser. Nothing is uploaded or stored,
          so internal service definitions stay on your machine.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "How do I convert a protobuf schema to JSON Schema?",
      answer:
        "Paste your .proto file into the Protobuf Schema (.proto) field and press Convert to JSON Schema. Each message and enum, nested ones included, becomes an entry in definitions, and the first top-level message is used as the root.",
    },
    {
      question: "How are protobuf enums represented in JSON Schema?",
      answer:
        "As a string type with an enum list of the value names. The numeric values are kept in the description, for example Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1.",
    },
    {
      question: "Does the converter support map, oneof and nested messages?",
      answer:
        "Yes. Map fields become objects with additionalProperties for the value type, oneof members become optional properties with a dependencies block that allows at most one of them, and nested messages and enums get dotted names such as Order.Line.",
    },
    {
      question: "Why are no fields required in my proto3 schema?",
      answer:
        "In proto3 every field is optional on the wire and ProtoJSON omits fields that hold their default value, so a valid payload can leave any field out. Only proto2 fields marked required are listed in required.",
    },
    {
      question: "What happens to types from imported .proto files?",
      answer:
        "Well-known types such as google.protobuf.Timestamp are built in. Other imported types are left unconstrained and listed in a note under the output; paste their definitions into the same input to include them.",
    },
    {
      question: "Why does my int64 field fail validation against real protobuf JSON?",
      answer:
        "The schema marks int64 as an integer, but the official protobuf JSON mapping writes 64-bit integers as strings. Field names also differ: ProtoJSON uses lowerCamelCase by default.",
    },
  ],
};
