import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Protobuf to JSON Schema converter",
  features: [
    "Convert .proto message definitions to a JSON Schema (draft-07)",
    "Scalar types mapped to JSON types with a format hint",
    "Repeated fields as arrays, enums as string enums",
    "Message and enum fields as $ref links to definitions",
    "Built-in example schema",
    "Runs in your browser",
  ],
  body: (
    <>
      <Section title="Turn a .proto file into JSON Schema">
        <P>
          Paste one or more message and enum definitions into{" "}
          <strong>Protobuf Schema (.proto)</strong> and press <strong>Convert to JSON Schema</strong>.
          The result appears in <strong>JSON Schema Output</strong> with a copy button.{" "}
          <strong>Load Example</strong> fills in a sample with a <C>Person</C>, an{" "}
          <C>Address</C> and a <C>Status</C> enum, and <strong>Reset</strong> clears everything.
          Pressing convert on an empty field shows <strong>Please enter a protobuf schema</strong>.
        </P>
        <P>
          The output is a{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext> document.
          Every message and enum goes into <C>definitions</C>, and the first message in the file
          becomes the root: its name is the <C>title</C> and a top-level <C>$ref</C> points to it.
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
    "Status": {
      "type": "string",
      "enum": [
        "STATUS_UNSPECIFIED",
        "STATUS_ACTIVE"
      ],
      "description": "Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1"
    },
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
      },
      "required": [
        "id",
        "status",
        "created_at"
      ]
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
            [<C key="p">enum or message name</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          Numeric fields also get a <C>format</C> naming the width, such as <C>int32</C>,{" "}
          <C>uint64</C> or <C>double</C>. Enums are listed by value name, and the numbers are kept
          in the <C>description</C>. Every plain field is listed in <C>required</C>; fields marked{" "}
          <C>optional</C> and <C>repeated</C> fields are not.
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
            serializer is told to keep the original names.
          </Item>
          <Item>
            <strong>64-bit integers.</strong> ProtoJSON writes <C>int64</C>, <C>uint64</C> and
            their fixed variants as JSON strings, because JavaScript numbers lose precision above
            2^53. The schema says <C>integer</C>.
          </Item>
          <Item>
            <strong>Required fields.</strong> In proto3 every field is optional on the wire and
            missing fields take their default value, and ProtoJSON omits fields that hold the
            default. The <C>required</C> list here is stricter than that.
          </Item>
        </List>
      </Section>

      <Section title="What the parser does not support">
        <P>
          The converter reads the file with pattern matching, not a full protobuf compiler, so
          some constructs are skipped or misread without an error. These results come from the
          tool itself:
        </P>
        <List>
          <Item>
            <strong>map fields</strong> such as <C>{"map<string, int32> quantities = 1;"}</C> are
            dropped from the output.
          </Item>
          <Item>
            <strong>Nested messages</strong> break the outer message: a message declared inside
            another one ends it early, so the outer definition shows only the inner message&apos;s
            fields.
          </Item>
          <Item>
            <strong>oneof blocks</strong> end the message at their closing brace. Fields after the
            block are lost and the oneof members are listed as required.
          </Item>
          <Item>
            <strong>Imported or qualified types</strong> such as{" "}
            <C>google.protobuf.Timestamp</C> become <C>{`"$ref": "#/definitions/Timestamp"`}</C>, a
            reference to a definition that does not exist.
          </Item>
          <Item>
            Text with no <C>message</C> or <C>enum</C> gives an empty schema with the title{" "}
            <C>Schema</C> rather than an error.
          </Item>
        </List>
        <P>
          For files that use these features, flatten them first: move nested messages to the top
          level, replace maps with a repeated entry message, and paste imported messages into the
          same input. Then review the output by hand.
        </P>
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
        "Paste your message and enum definitions into the Protobuf Schema (.proto) field and press Convert to JSON Schema. Each message and enum becomes an entry in definitions, and the first message is used as the root.",
    },
    {
      question: "How are protobuf enums represented in JSON Schema?",
      answer:
        "As a string type with an enum list of the value names. The numeric values are kept in the description, for example Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1.",
    },
    {
      question: "Does the converter support map, oneof and nested messages?",
      answer:
        "No. Map fields are dropped, and nested messages and oneof blocks cut the enclosing message short. Move nested types to the top level and replace maps and oneofs before converting.",
    },
    {
      question: "Why does my int64 field fail validation against real protobuf JSON?",
      answer:
        "The schema marks int64 as an integer, but the official protobuf JSON mapping writes 64-bit integers as strings. Field names also differ: ProtoJSON uses lowerCamelCase by default.",
    },
  ],
};
