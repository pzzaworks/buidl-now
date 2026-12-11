import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertidor de Protobuf a JSON Schema",
  features: [
    "Convierte archivos .proto de proto2, proto3 y editions a JSON Schema (draft-07)",
    "Mensajes y enums anidados, campos map y grupos oneof",
    "Tipos escalares mapeados a tipos JSON con una indicación de formato",
    "Tipos conocidos como google.protobuf.Timestamp mapeados a su forma JSON",
    "Errores de sintaxis indicados con el número de línea",
    "Esquema de ejemplo integrado",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Convierte un archivo .proto en JSON Schema">
        <P>
          Pega un archivo .proto en <strong>Esquema Protobuf (.proto)</strong> y pulsa{" "}
          <strong>Convertir a JSON Schema</strong>. El resultado aparece en{" "}
          <strong>Salida de JSON Schema</strong> con un botón para copiarlo.{" "}
          <strong>Cargar ejemplo</strong> rellena un ejemplo con un <C>Person</C>, un{" "}
          <C>Address</C> y un enum <C>Status</C>, y <strong>Restablecer</strong> lo borra todo.
          Si pulsas convertir con el campo vacío, aparece{" "}
          <strong>Introduce un esquema protobuf</strong>.
        </P>
        <P>
          La salida es un documento{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext>. Cada
          mensaje y cada enum van a <C>definitions</C> en el orden en que aparecen en el archivo,
          y el primer mensaje de nivel superior se convierte en la raíz: su nombre es el{" "}
          <C>title</C> y un <C>$ref</C> de nivel superior apunta a él.
        </P>
        <Pre label="Esquema Protobuf (.proto)">{`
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
        <Pre label="Salida de JSON Schema">{`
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

      <Section title="Cómo se mapean los campos">
        <Table
          caption="Tipos de campo de Protobuf y el JSON Schema que escribe esta herramienta"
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
            [<C key="p">nombre de enum o de mensaje</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          Los campos numéricos reciben además un <C>format</C> que indica el ancho, como{" "}
          <C>int32</C>, <C>uint64</C> o <C>double</C>. Los enums se listan por el nombre de cada
          valor, y los números se conservan en la <C>description</C>.
        </P>
        <P>
          Solo los campos de proto2 marcados como <C>required</C> entran en la lista{" "}
          <C>required</C>. En los archivos proto3 y editions todos los campos son opcionales en el
          formato de transmisión y ProtoJSON omite los campos que tienen su valor por defecto, así
          que ningún campo es obligatorio, con o sin la palabra clave <C>optional</C>:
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

      <Section title="Tipos anidados, maps, oneofs y paquetes">
        <P>
          La entrada la lee un parser de verdad, así que un archivo completo de definición de
          servicio se convierte de una vez. Los mensajes y enums declarados dentro de un mensaje
          reciben un nombre con puntos, como <C>Order.Line</C>, y los nombres de tipo se resuelven
          con las reglas de ámbito de protobuf: primero el mensaje más interno y después cada
          ámbito que lo contiene. El nombre del <C>package</C> no se incluye en los nombres de las
          definiciones. <C>syntax</C>, <C>import</C>, <C>option</C>, <C>reserved</C>,{" "}
          <C>service</C> y las opciones de campo como <C>[deprecated = true]</C> se leen y se
          omiten.
        </P>
        <Pre label="Esquema Protobuf (.proto)">{`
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
        <Pre label="Salida de JSON Schema">{`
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
            <strong>Los campos map</strong> se convierten en objetos cuyos valores siguen el tipo
            del valor. Las claves de un objeto JSON siempre son cadenas, así que las claves
            enteras y booleanas también se escriben como cadenas.
          </Item>
          <Item>
            <strong>Los miembros de un oneof</strong> son propiedades opcionales normales. El
            bloque <C>dependencies</C> indica que, en cuanto hay un miembro, los demás deben estar
            ausentes, que es como protobuf trata un oneof: como mucho hay un miembro definido.
          </Item>
        </List>
      </Section>

      <Section title="Imports y tipos conocidos">
        <P>
          La herramienta solo lee el texto que pegas; no descarga los archivos importados. Los
          tipos de los archivos <C>google/protobuf/*.proto</C> de tipos conocidos de Google vienen
          integrados y se escriben tal como los imprime el formato ProtoJSON:
        </P>
        <Table
          caption="Tipos conocidos y su JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`} con un patrón como 1.5s</C>],
            [<C key="p">google.protobuf.StringValue y otros wrappers</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`} (cualquier valor JSON)</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">un objeto con un @type obligatorio</C>],
          ]}
        />
        <P>
          Cualquier otro tipo que la entrada no defina, como <C>Money</C> en el ejemplo anterior,
          queda sin restricciones con un <C>$comment</C> que lo nombra, y una nota bajo la salida
          lo indica:{" "}
          <strong>
            No están definidos en la entrada, así que quedan sin restricciones en el esquema:
            Money
          </strong>
          . Pega los mensajes importados en la misma entrada para obtener un esquema completo de
          ellos.
        </P>
      </Section>

      <Section title="Errores">
        <P>
          Una entrada que no tenga una sintaxis .proto válida se detiene con un mensaje que indica
          la línea. Un campo sin su punto y coma final, <C>string name = 1</C> en la línea 2
          seguido de <C>{"}"}</C>, da{" "}
          <strong>Error de sintaxis en la línea 3 cerca de &quot;{"}"}&quot;</strong>. Un mensaje
          al que le falta la llave de cierre da{" "}
          <strong>El esquema termina antes de cerrar un bloque o una instrucción</strong>, y un
          archivo con solo <C>syntax = &quot;proto3&quot;;</C> da{" "}
          <strong>No se encontraron definiciones message ni enum</strong>.
        </P>
        <P>
          Dos construcciones poco habituales no se convierten: los campos <C>group</C> de proto2
          se detienen con un error de sintaxis, y los bloques <C>extend</C> se omiten, así que los
          campos de extensión no aparecen en el esquema.
        </P>
      </Section>

      <Section title="Diferencias con el formato JSON de protobuf">
        <P>
          El esquema describe la forma de tus mensajes, pero no es lo mismo que el{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">mapeo ProtoJSON</Ext> de
          Google, el formato que imprime realmente el código generado con <C>protoc</C>. Ten en
          cuenta estas diferencias antes de validar payloads reales con él:
        </P>
        <List>
          <Item>
            <strong>Nombres de campo.</strong> El esquema conserva los nombres tal como están
            escritos, como <C>created_at</C>. ProtoJSON los imprime en lowerCamelCase,{" "}
            <C>createdAt</C>, salvo que se indique al serializador que conserve los nombres
            originales. La opción <C>json_name</C> se ignora.
          </Item>
          <Item>
            <strong>Enteros de 64 bits.</strong> ProtoJSON escribe <C>int64</C>, <C>uint64</C> y
            sus variantes fixed como cadenas JSON, porque los números de JavaScript pierden
            precisión por encima de 2^53. El esquema dice <C>integer</C>.
          </Item>
          <Item>
            <strong>Enums.</strong> Los parsers de ProtoJSON también aceptan el valor numérico de
            un enum, pero el esquema solo lista los nombres.
          </Item>
        </List>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Da formato al esquema generado o a un payload de ejemplo con el{" "}
          <ToolLink id="json-formatter" locale="es">
            formateador JSON
          </ToolLink>
          , explora un payload con el{" "}
          <ToolLink id="json-path" locale="es">
            buscador de JSON Path
          </ToolLink>{" "}
          o conviértelo con{" "}
          <ToolLink id="json-yaml" locale="es">
            JSON a YAML
          </ToolLink>{" "}
          cuando un archivo OpenAPI necesite YAML. Los campos binarios <C>bytes</C> viajan como
          base64 en JSON; decodifica uno con{" "}
          <ToolLink id="base64-text" locale="es">
            Texto Base64
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privacidad">
        <P>
          El texto .proto lo analiza JavaScript en tu navegador. No se sube ni se guarda nada, así
          que las definiciones de servicios internos se quedan en tu equipo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto un esquema protobuf a JSON Schema?",
      answer:
        "Pega tu archivo .proto en el campo Esquema Protobuf (.proto) y pulsa Convertir a JSON Schema. Cada mensaje y cada enum, incluidos los anidados, se convierten en una entrada de definitions, y el primer mensaje de nivel superior se usa como raíz.",
    },
    {
      question: "¿Cómo se representan los enums de protobuf en JSON Schema?",
      answer:
        "Como un tipo string con una lista enum de los nombres de los valores. Los valores numéricos se conservan en la description, por ejemplo Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1.",
    },
    {
      question: "¿El convertidor admite map, oneof y mensajes anidados?",
      answer:
        "Sí. Los campos map se convierten en objetos con additionalProperties para el tipo del valor, los miembros de un oneof se convierten en propiedades opcionales con un bloque dependencies que permite como mucho uno de ellos, y los mensajes y enums anidados reciben nombres con puntos como Order.Line.",
    },
    {
      question: "¿Por qué ningún campo es obligatorio en mi esquema proto3?",
      answer:
        "En proto3 todos los campos son opcionales en el formato de transmisión y ProtoJSON omite los campos que tienen su valor por defecto, así que un payload válido puede omitir cualquier campo. Solo los campos de proto2 marcados como required aparecen en required.",
    },
    {
      question: "¿Qué pasa con los tipos de archivos .proto importados?",
      answer:
        "Los tipos conocidos como google.protobuf.Timestamp vienen integrados. Los demás tipos importados quedan sin restricciones y se listan en una nota bajo la salida; pega sus definiciones en la misma entrada para incluirlos.",
    },
    {
      question: "¿Por qué mi campo int64 no pasa la validación con JSON real de protobuf?",
      answer:
        "El esquema marca int64 como integer, pero el mapeo JSON oficial de protobuf escribe los enteros de 64 bits como cadenas. Los nombres de campo también cambian: ProtoJSON usa lowerCamelCase por defecto.",
    },
  ],
};
