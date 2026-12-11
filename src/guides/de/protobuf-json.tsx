import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Konverter von Protobuf zu JSON Schema",
  features: [
    ".proto-Dateien in proto2, proto3 und Editions in ein JSON Schema (draft-07) umwandeln",
    "Verschachtelte Messages und Enums, Map-Felder und oneof-Gruppen",
    "Skalare Typen werden JSON-Typen mit einem format-Hinweis zugeordnet",
    "Well-Known Types wie google.protobuf.Timestamp werden ihrer JSON-Form zugeordnet",
    "Syntaxfehler werden mit Zeilennummer gemeldet",
    "Eingebautes Beispielschema",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine .proto-Datei in JSON Schema umwandeln">
        <P>
          Füge eine .proto-Datei in <strong>Protobuf-Schema (.proto)</strong> ein und drücke{" "}
          <strong>In JSON Schema umwandeln</strong>. Das Ergebnis erscheint unter{" "}
          <strong>JSON-Schema-Ausgabe</strong> mit einem Kopier-Button.{" "}
          <strong>Beispiel laden</strong> fügt ein Beispiel mit einer <C>Person</C>, einer{" "}
          <C>Address</C> und einem Enum <C>Status</C> ein, und <strong>Zurücksetzen</strong> leert
          alles. Wenn du bei leerem Feld auf Umwandeln drückst, erscheint{" "}
          <strong>Bitte gib ein Protobuf-Schema ein</strong>.
        </P>
        <P>
          Die Ausgabe ist ein Dokument im Format{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext>. Jede
          Message und jedes Enum landet in <C>definitions</C>, in der Reihenfolge, in der sie in der
          Datei stehen, und die erste Message auf oberster Ebene wird zur Wurzel: Ihr Name ist der{" "}
          <C>title</C>, und ein <C>$ref</C> auf oberster Ebene verweist auf sie.
        </P>
        <Pre label="Protobuf-Schema (.proto)">{`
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
        <Pre label="JSON-Schema-Ausgabe">{`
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

      <Section title="Wie Felder zugeordnet werden">
        <Table
          caption="Protobuf-Feldtypen und das JSON Schema, das dieses Tool schreibt"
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
            [<C key="p">Name eines Enums oder einer Message</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          Numerische Felder erhalten zusätzlich ein <C>format</C>, das die Breite nennt, etwa{" "}
          <C>int32</C>, <C>uint64</C> oder <C>double</C>. Enums werden mit den Namen ihrer Werte
          aufgeführt, und die Zahlen bleiben in der <C>description</C> erhalten.
        </P>
        <P>
          Nur proto2-Felder, die als <C>required</C> markiert sind, kommen in die Liste{" "}
          <C>required</C>. In proto3- und Editions-Dateien ist jedes Feld auf dem Wire optional, und
          ProtoJSON lässt Felder weg, die ihren Standardwert enthalten, daher ist kein Feld
          erforderlich, ob mit oder ohne das Schlüsselwort <C>optional</C>:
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

      <Section title="Verschachtelte Typen, Maps, oneofs und Packages">
        <P>
          Die Eingabe wird von einem echten Parser gelesen, daher lässt sich eine vollständige
          Service-Definitionsdatei in einem Durchgang umwandeln. Messages und Enums, die innerhalb
          einer Message deklariert sind, erhalten einen Namen mit Punkt wie <C>Order.Line</C>, und
          Typnamen werden nach den Scoping-Regeln von Protobuf aufgelöst: zuerst die innerste
          Message, dann jeder umschließende Gültigkeitsbereich. Der <C>package</C>-Name wird in den
          Definitionsnamen weggelassen. <C>syntax</C>, <C>import</C>, <C>option</C>,{" "}
          <C>reserved</C>, <C>service</C> und Feldoptionen wie <C>[deprecated = true]</C> werden
          gelesen und übersprungen.
        </P>
        <Pre label="Protobuf-Schema (.proto)">{`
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
        <Pre label="JSON-Schema-Ausgabe">{`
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
            <strong>Map-Felder</strong> werden zu Objekten, deren Werte dem Werttyp folgen.
            JSON-Objektschlüssel sind immer Strings, daher werden auch Integer- und Bool-Schlüssel
            als Strings geschrieben.
          </Item>
          <Item>
            <strong>oneof-Mitglieder</strong> sind gewöhnliche optionale Properties. Der Block{" "}
            <C>dependencies</C> besagt, dass die anderen fehlen müssen, sobald ein Mitglied
            vorhanden ist. So behandelt Protobuf ein oneof: Höchstens ein Mitglied ist gesetzt.
          </Item>
        </List>
      </Section>

      <Section title="Imports und Well-Known Types">
        <P>
          Das Tool liest nur den Text, den du einfügst; importierte Dateien ruft es nicht ab. Typen
          aus den Well-Known-Dateien <C>google/protobuf/*.proto</C> von Google sind eingebaut und
          werden so geschrieben, wie das ProtoJSON-Format sie ausgibt:
        </P>
        <Table
          caption="Well-Known Types und ihr JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`} mit einem Muster wie 1.5s</C>],
            [<C key="p">google.protobuf.StringValue und andere Wrapper</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`} (beliebiger JSON-Wert)</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">ein Objekt mit erforderlichem @type</C>],
          ]}
        />
        <P>
          Jeder andere Typ, den die Eingabe nicht definiert, etwa <C>Money</C> oben, bleibt mit
          einem <C>$comment</C>, der ihn nennt, uneingeschränkt, und ein Hinweis unter der Ausgabe
          listet ihn auf:{" "}
          <strong>In der Eingabe nicht definiert und daher im Schema nicht eingeschränkt: Money</strong>
          . Füge die importierten Messages in dieselbe Eingabe ein, um für sie ein vollständiges
          Schema zu erhalten.
        </P>
      </Section>

      <Section title="Fehler">
        <P>
          Eingaben, die keine gültige .proto-Syntax sind, brechen mit einer Meldung ab, die die
          Zeile nennt. Ein Feld ohne abschließendes Semikolon, <C>string name = 1</C> in Zeile 2,
          gefolgt von <C>{"}"}</C>, ergibt{" "}
          <strong>Syntaxfehler in Zeile 3 bei &quot;{"}"}&quot;</strong>. Eine Message, deren
          schließende Klammer fehlt, ergibt{" "}
          <strong>Das Schema endet, bevor ein Block oder eine Anweisung geschlossen ist</strong>,
          und eine Datei, die nur <C>syntax = &quot;proto3&quot;;</C> enthält, ergibt{" "}
          <strong>Keine message- oder enum-Definitionen gefunden</strong>.
        </P>
        <P>
          Zwei selten genutzte Konstrukte werden nicht umgewandelt: proto2-Felder vom Typ{" "}
          <C>group</C> brechen mit einem Syntaxfehler ab, und <C>extend</C>-Blöcke werden
          übersprungen, daher erscheinen Extension-Felder nicht im Schema.
        </P>
      </Section>

      <Section title="Unterschiede zum JSON-Format von Protobuf">
        <P>
          Das Schema beschreibt die Form deiner Messages, ist aber nicht dasselbe wie Googles{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">ProtoJSON-Mapping</Ext>, das
          Format, das von <C>protoc</C> generierter Code tatsächlich ausgibt. Behalte diese Lücken
          im Kopf, bevor du echte Payloads damit validierst:
        </P>
        <List>
          <Item>
            <strong>Feldnamen.</strong> Das Schema behält die Namen so, wie sie geschrieben sind,
            etwa <C>created_at</C>. ProtoJSON gibt sie in lowerCamelCase aus, <C>createdAt</C>,
            sofern der Serializer nicht angewiesen wird, die Originalnamen zu behalten. Eine
            Option <C>json_name</C> wird ignoriert.
          </Item>
          <Item>
            <strong>64-Bit-Integer.</strong> ProtoJSON schreibt <C>int64</C>, <C>uint64</C> und
            ihre Fixed-Varianten als JSON-Strings, weil JavaScript-Zahlen oberhalb von 2^53 an
            Genauigkeit verlieren. Das Schema sagt <C>integer</C>.
          </Item>
          <Item>
            <strong>Enums.</strong> ProtoJSON-Parser akzeptieren auch den Zahlenwert eines Enums,
            das Schema listet aber nur die Namen auf.
          </Item>
        </List>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Formatiere das generierte Schema oder eine Beispiel-Payload mit dem{" "}
          <ToolLink id="json-formatter" locale="de">
            JSON-Formatter
          </ToolLink>
          , erkunde eine Payload mit dem{" "}
          <ToolLink id="json-path" locale="de">
            JSON-Path-Finder
          </ToolLink>{" "}
          oder wandle sie mit{" "}
          <ToolLink id="json-yaml" locale="de">
            JSON zu YAML
          </ToolLink>{" "}
          um, wenn eine OpenAPI-Datei YAML braucht. Binäre <C>bytes</C>-Felder werden in JSON als
          Base64 übertragen; dekodiere eines mit{" "}
          <ToolLink id="base64-text" locale="de">
            Base64-Text
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Datenschutz">
        <P>
          Der .proto-Text wird per JavaScript in deinem Browser geparst. Nichts wird hochgeladen
          oder gespeichert, daher bleiben interne Service-Definitionen auf deinem Rechner.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich ein Protobuf-Schema in JSON Schema um?",
      answer:
        "Füge deine .proto-Datei in das Feld Protobuf-Schema (.proto) ein und drücke In JSON Schema umwandeln. Jede Message und jedes Enum, auch verschachtelte, wird zu einem Eintrag in definitions, und die erste Message auf oberster Ebene dient als Wurzel.",
    },
    {
      question: "Wie werden Protobuf-Enums in JSON Schema dargestellt?",
      answer:
        "Als String-Typ mit einer enum-Liste der Wertnamen. Die Zahlenwerte bleiben in der description erhalten, zum Beispiel Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1.",
    },
    {
      question: "Unterstützt der Konverter map, oneof und verschachtelte Messages?",
      answer:
        "Ja. Map-Felder werden zu Objekten mit additionalProperties für den Werttyp, oneof-Mitglieder werden zu optionalen Properties mit einem dependencies-Block, der höchstens eines davon erlaubt, und verschachtelte Messages und Enums erhalten Namen mit Punkt wie Order.Line.",
    },
    {
      question: "Warum ist in meinem proto3-Schema kein Feld erforderlich?",
      answer:
        "In proto3 ist jedes Feld auf dem Wire optional, und ProtoJSON lässt Felder weg, die ihren Standardwert enthalten, daher kann eine gültige Payload jedes Feld weglassen. Nur proto2-Felder, die als required markiert sind, werden in required aufgeführt.",
    },
    {
      question: "Was passiert mit Typen aus importierten .proto-Dateien?",
      answer:
        "Well-Known Types wie google.protobuf.Timestamp sind eingebaut. Andere importierte Typen bleiben uneingeschränkt und werden in einem Hinweis unter der Ausgabe aufgeführt; füge ihre Definitionen in dieselbe Eingabe ein, um sie einzubeziehen.",
    },
    {
      question: "Warum besteht mein int64-Feld die Validierung gegen echtes Protobuf-JSON nicht?",
      answer:
        "Das Schema kennzeichnet int64 als integer, aber das offizielle JSON-Mapping von Protobuf schreibt 64-Bit-Integer als Strings. Auch die Feldnamen unterscheiden sich: ProtoJSON verwendet standardmäßig lowerCamelCase.",
    },
  ],
};
