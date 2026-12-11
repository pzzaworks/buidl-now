import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertitore da Protobuf a JSON Schema",
  features: [
    "Converte file .proto proto2, proto3 ed editions in un JSON Schema (draft-07)",
    "Message ed enum annidati, campi map e gruppi oneof",
    "Tipi scalari mappati sui tipi JSON con un'indicazione di format",
    "Well-known type come google.protobuf.Timestamp mappati sulla loro forma JSON",
    "Errori di sintassi segnalati con il numero di riga",
    "Schema di esempio integrato",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Trasforma un file .proto in JSON Schema">
        <P>
          Incolla un file .proto in <strong>Schema Protobuf (.proto)</strong> e premi{" "}
          <strong>Converti in JSON Schema</strong>. Il risultato compare in{" "}
          <strong>Output JSON Schema</strong> con un pulsante di copia. <strong>Carica esempio</strong>{" "}
          inserisce un campione con un <C>Person</C>, un <C>Address</C> e un enum <C>Status</C>, e{" "}
          <strong>Reimposta</strong> cancella tutto. Se premi converti con il campo vuoto compare{" "}
          <strong>Inserisci uno schema protobuf</strong>.
        </P>
        <P>
          L&apos;output è un documento{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext>.
          Ogni message ed enum finisce in <C>definitions</C> nell&apos;ordine in cui compare nel
          file, e il primo message di primo livello diventa la radice: il suo nome è il{" "}
          <C>title</C> e un <C>$ref</C> di primo livello punta a esso.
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
        <Pre label="Output JSON Schema">{`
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

      <Section title="Come vengono mappati i campi">
        <Table
          caption="Tipi di campo Protobuf e il JSON Schema che scrive questo strumento"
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
            [<C key="p">nome di enum o message</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          I campi numerici ricevono anche un <C>format</C> che ne indica l&apos;ampiezza, come{" "}
          <C>int32</C>, <C>uint64</C> o <C>double</C>. Gli enum sono elencati per nome del valore,
          e i numeri restano nella <C>description</C>.
        </P>
        <P>
          Solo i campi proto2 marcati <C>required</C> finiscono nella lista <C>required</C>. Nei
          file proto3 ed editions ogni campo è opzionale sul wire e ProtoJSON omette i campi che
          contengono il valore predefinito, quindi nessun campo è obbligatorio, con o senza la
          parola chiave <C>optional</C>:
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

      <Section title="Tipi annidati, map, oneof e package">
        <P>
          L&apos;input viene letto da un vero parser, quindi un file completo di definizione di
          servizio si converte in un colpo solo. I message e gli enum dichiarati dentro un message
          ricevono un nome puntato come <C>Order.Line</C>, e i nomi dei tipi vengono risolti con
          le regole di scope di protobuf: prima il message più interno, poi ogni scope che lo
          racchiude. Il nome del <C>package</C> non compare nei nomi delle definizioni.{" "}
          <C>syntax</C>, <C>import</C>, <C>option</C>, <C>reserved</C>, <C>service</C> e le opzioni
          di campo come <C>[deprecated = true]</C> vengono letti e ignorati.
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
        <Pre label="Output JSON Schema">{`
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
            <strong>I campi map</strong> diventano oggetti i cui valori seguono il tipo del valore.
            Le chiavi degli oggetti JSON sono sempre stringhe, quindi anche le chiavi intere e bool
            vengono scritte come stringhe.
          </Item>
          <Item>
            <strong>I membri di un oneof</strong> sono normali proprietà opzionali. Il blocco{" "}
            <C>dependencies</C> dice che, quando un membro è presente, gli altri devono essere
            assenti, che è il modo in cui protobuf tratta un oneof: al massimo un membro è
            impostato.
          </Item>
        </List>
      </Section>

      <Section title="Import e well-known type">
        <P>
          Lo strumento legge solo il testo che incolli; non scarica i file importati. I tipi dei
          file well-known di Google <C>google/protobuf/*.proto</C> sono integrati e vengono scritti
          nel modo in cui li stampa il formato ProtoJSON:
        </P>
        <Table
          caption="Well-known type e il loro JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`} con un pattern come 1.5s</C>],
            [<C key="p">google.protobuf.StringValue e gli altri wrapper</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`} (qualsiasi valore JSON)</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">un oggetto con un @type obbligatorio</C>],
          ]}
        />
        <P>
          Qualsiasi altro tipo che l&apos;input non definisce, come <C>Money</C> qui sopra, resta
          senza vincoli con un <C>$comment</C> che lo nomina, e una nota sotto l&apos;output lo
          elenca:{" "}
          <strong>Non definiti nell&apos;input, quindi senza vincoli nello schema: Money</strong>.
          Incolla i message importati nello stesso input per ottenere uno schema completo anche
          per loro.
        </P>
      </Section>

      <Section title="Errori">
        <P>
          Un input che non è sintassi .proto valida si ferma con un messaggio che indica la riga.
          Un campo senza il punto e virgola di chiusura, <C>string name = 1</C> alla riga 2
          seguito da <C>{"}"}</C>, produce{" "}
          <strong>Errore di sintassi alla riga 3 vicino a &quot;{"}"}&quot;</strong>. Un message
          a cui manca la parentesi graffa di chiusura produce{" "}
          <strong>Lo schema finisce prima che un blocco o un’istruzione sia chiuso</strong>, e un
          file con solo <C>syntax = &quot;proto3&quot;;</C> produce{" "}
          <strong>Nessuna definizione message o enum trovata</strong>.
        </P>
        <P>
          Due costrutti usati di rado non vengono convertiti: i campi <C>group</C> di proto2 si
          fermano con un errore di sintassi, e i blocchi <C>extend</C> vengono ignorati, quindi i
          campi di estensione non compaiono nello schema.
        </P>
      </Section>

      <Section title="Differenze rispetto al formato JSON di protobuf">
        <P>
          Lo schema descrive la forma dei tuoi message, ma non coincide con la{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">mappatura ProtoJSON</Ext> di
          Google, il formato che il codice generato da <C>protoc</C> stampa davvero. Tieni conto
          di queste differenze prima di validare payload reali con esso:
        </P>
        <List>
          <Item>
            <strong>Nomi dei campi.</strong> Lo schema mantiene i nomi come sono scritti, ad
            esempio <C>created_at</C>. ProtoJSON li stampa in lowerCamelCase, <C>createdAt</C>, a
            meno che al serializzatore non venga detto di mantenere i nomi originali.
            L&apos;opzione <C>json_name</C> viene ignorata.
          </Item>
          <Item>
            <strong>Interi a 64 bit.</strong> ProtoJSON scrive <C>int64</C>, <C>uint64</C> e le
            loro varianti fixed come stringhe JSON, perché i numeri JavaScript perdono precisione
            oltre 2^53. Lo schema dice <C>integer</C>.
          </Item>
          <Item>
            <strong>Enum.</strong> I parser ProtoJSON accettano anche il valore numerico di un
            enum, ma lo schema elenca solo i nomi.
          </Item>
        </List>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Formatta lo schema generato o un payload di esempio con il{" "}
          <ToolLink id="json-formatter" locale="it">formattatore JSON</ToolLink>, esplora un payload
          con la <ToolLink id="json-path" locale="it">ricerca di percorsi JSON</ToolLink>, oppure
          convertilo con <ToolLink id="json-yaml" locale="it">Da JSON a YAML</ToolLink> quando un
          file OpenAPI richiede YAML. I campi binari <C>bytes</C> viaggiano in base64 nel JSON;
          decodificane uno con <ToolLink id="base64-text" locale="it">Testo Base64</ToolLink>.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Il testo .proto viene analizzato da JavaScript nel tuo browser. Nulla viene caricato o
          salvato, quindi le definizioni dei servizi interni restano sul tuo computer.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto uno schema protobuf in JSON Schema?",
      answer:
        "Incolla il tuo file .proto nel campo Schema Protobuf (.proto) e premi Converti in JSON Schema. Ogni message ed enum, compresi quelli annidati, diventa una voce in definitions, e il primo message di primo livello viene usato come radice.",
    },
    {
      question: "Come vengono rappresentati gli enum protobuf in JSON Schema?",
      answer:
        "Come tipo string con una lista enum dei nomi dei valori. I valori numerici restano nella description, ad esempio Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1.",
    },
    {
      question: "Il convertitore supporta map, oneof e message annidati?",
      answer:
        "Sì. I campi map diventano oggetti con additionalProperties per il tipo del valore, i membri di un oneof diventano proprietà opzionali con un blocco dependencies che ne consente al massimo uno, e i message e gli enum annidati ricevono nomi puntati come Order.Line.",
    },
    {
      question: "Perché nessun campo è obbligatorio nel mio schema proto3?",
      answer:
        "In proto3 ogni campo è opzionale sul wire e ProtoJSON omette i campi che contengono il valore predefinito, quindi un payload valido può tralasciare qualsiasi campo. Solo i campi proto2 marcati required vengono elencati in required.",
    },
    {
      question: "Cosa succede ai tipi provenienti da file .proto importati?",
      answer:
        "I well-known type come google.protobuf.Timestamp sono integrati. Gli altri tipi importati restano senza vincoli e vengono elencati in una nota sotto l'output; incolla le loro definizioni nello stesso input per includerli.",
    },
    {
      question: "Perché il mio campo int64 non supera la validazione con il JSON protobuf reale?",
      answer:
        "Lo schema marca int64 come integer, ma la mappatura JSON ufficiale di protobuf scrive gli interi a 64 bit come stringhe. Anche i nomi dei campi sono diversi: ProtoJSON usa lowerCamelCase per impostazione predefinita.",
    },
  ],
};
