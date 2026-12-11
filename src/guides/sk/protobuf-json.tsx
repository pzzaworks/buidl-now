import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Prevodník Protobuf na JSON Schema",
  features: [
    "Prevod súborov .proto vo verziách proto2, proto3 a editions na JSON Schema (draft-07)",
    "Vnorené správy a enumy, polia typu map a skupiny oneof",
    "Skalárne typy namapované na typy JSON s nápovedou format",
    "Známe typy ako google.protobuf.Timestamp namapované na ich podobu v JSON",
    "Syntaktické chyby hlásené s číslom riadku",
    "Vstavaná ukážková schéma",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Premena súboru .proto na JSON Schema">
        <P>
          Vložte súbor .proto do poľa <strong>Schéma Protobuf (.proto)</strong> a stlačte{" "}
          <strong>Previesť na JSON Schema</strong>. Výsledok sa zobrazí v poli{" "}
          <strong>Výstup JSON Schema</strong> s tlačidlom na kopírovanie.{" "}
          <strong>Načítať príklad</strong> vyplní ukážku so správou <C>Person</C>, správou{" "}
          <C>Address</C> a enumom <C>Status</C> a <strong>Obnoviť</strong> všetko vymaže. Ak
          stlačíte prevod pri prázdnom poli, zobrazí sa <strong>Zadajte schému protobuf</strong>.
        </P>
        <P>
          Výstupom je dokument{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext>. Každá
          správa a každý enum sa dostane do <C>definitions</C> v poradí, v akom sa objavujú v
          súbore, a prvá správa na najvyššej úrovni sa stane koreňom: jej názov je v <C>title</C>{" "}
          a odkazuje na ňu <C>$ref</C> na najvyššej úrovni.
        </P>
        <Pre label="Schéma Protobuf (.proto)">{`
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
        <Pre label="Výstup JSON Schema">{`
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

      <Section title="Ako sa mapujú polia">
        <Table
          caption="Typy polí Protobuf a JSON Schema, ktorú tento nástroj zapíše"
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
            [<C key="p">názov enumu alebo message</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          Číselné polia dostanú aj <C>format</C> s uvedením šírky, napríklad <C>int32</C>,{" "}
          <C>uint64</C> alebo <C>double</C>. Enumy sa uvádzajú podľa názvov hodnôt a čísla sa
          zachovajú v <C>description</C>.
        </P>
        <P>
          Do zoznamu <C>required</C> sa dostanú iba polia proto2 označené ako <C>required</C>. V
          súboroch proto3 a editions je každé pole pri prenose voliteľné a ProtoJSON vynecháva
          polia, ktoré majú predvolenú hodnotu, takže žiadne pole nie je povinné, či už s kľúčovým
          slovom <C>optional</C>, alebo bez neho:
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

      <Section title="Vnorené typy, mapy, oneof a balíky">
        <P>
          Vstup číta skutočný parser, takže celý súbor s definíciou služby sa prevedie naraz.
          Správy a enumy deklarované vnútri správy dostanú názov s bodkou, napríklad{" "}
          <C>Order.Line</C>, a názvy typov sa rozlišujú podľa pravidiel rozsahu platnosti v
          protobufe: najprv najvnútornejšia správa, potom každý nadradený rozsah. Názov z{" "}
          <C>package</C> sa do názvov definícií nepridáva. <C>syntax</C>, <C>import</C>,{" "}
          <C>option</C>, <C>reserved</C>, <C>service</C> a voľby polí ako{" "}
          <C>[deprecated = true]</C> sa načítajú a preskočia.
        </P>
        <Pre label="Schéma Protobuf (.proto)">{`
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
        <Pre label="Výstup JSON Schema">{`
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
            <strong>Polia typu map</strong> sa stanú objektmi, ktorých hodnoty zodpovedajú typu
            hodnoty. Kľúče objektov v JSON sú vždy reťazce, takže aj celočíselné a booleovské kľúče
            sa zapíšu ako reťazce.
          </Item>
          <Item>
            <strong>Členy oneof</strong> sú bežné voliteľné vlastnosti. Blok <C>dependencies</C>{" "}
            hovorí, že keď je prítomný jeden člen, ostatné musia chýbať, čo zodpovedá tomu, ako
            protobuf zaobchádza s oneof: nastavený je najviac jeden člen.
          </Item>
        </List>
      </Section>

      <Section title="Importy a známe typy">
        <P>
          Nástroj číta iba text, ktorý vložíte; importované súbory nesťahuje. Typy zo známych
          súborov Google <C>google/protobuf/*.proto</C> sú vstavané a zapisujú sa tak, ako ich
          vypisuje formát ProtoJSON:
        </P>
        <Table
          caption="Známe typy a ich JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`} so vzorom, napríklad 1.5s</C>],
            [<C key="p">google.protobuf.StringValue a ďalšie wrappery</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`} (ľubovoľná hodnota JSON)</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">objekt s povinným @type</C>],
          ]}
        />
        <P>
          Akýkoľvek iný typ, ktorý vstup nedefinuje, napríklad <C>Money</C> vyššie, zostane bez
          obmedzení s <C>$comment</C>, ktorý ho pomenúva, a uvedie ho aj poznámka pod výstupom:{" "}
          <strong>Nie sú definované vo vstupe, preto zostali v schéme bez obmedzení: Money</strong>.
          Ak chcete pre importované správy úplnú schému, vložte ich do toho istého vstupu.
        </P>
      </Section>

      <Section title="Chyby">
        <P>
          Vstup, ktorý nie je platnou syntaxou .proto, skončí hlásením s uvedením riadku. Pole bez
          koncovej bodkočiarky, <C>string name = 1</C> na riadku 2, za ktorým nasleduje{" "}
          <C>{"}"}</C>, vyvolá <strong>Syntaktická chyba na riadku 3 pri &quot;{"}"}&quot;</strong>.
          Správa, ktorej chýba uzatváracia zložená zátvorka, vyvolá{" "}
          <strong>Schéma končí skôr, než sa uzavrie blok alebo príkaz</strong> a súbor iba s{" "}
          <C>syntax = &quot;proto3&quot;;</C> vyvolá{" "}
          <strong>Nenašli sa žiadne definície message ani enum</strong>.
        </P>
        <P>
          Dve zriedka používané konštrukcie sa neprevádzajú: polia <C>group</C> z proto2 skončia
          syntaktickou chybou a bloky <C>extend</C> sa preskočia, takže polia rozšírení sa v schéme
          neobjavia.
        </P>
      </Section>

      <Section title="Rozdiely oproti formátu JSON v protobufe">
        <P>
          Schéma opisuje tvar vašich správ, nie je to však to isté ako{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">mapovanie ProtoJSON</Ext> od
          Google, teda formát, ktorý skutočne vypisuje kód vygenerovaný cez <C>protoc</C>. Skôr ako
          podľa nej budete validovať skutočné dáta, majte na pamäti tieto rozdiely:
        </P>
        <List>
          <Item>
            <strong>Názvy polí.</strong> Schéma zachováva názvy tak, ako sú zapísané, napríklad{" "}
            <C>created_at</C>. ProtoJSON ich vypisuje v lowerCamelCase, <C>createdAt</C>, pokiaľ
            serializéru nepoviete, aby zachoval pôvodné názvy. Voľba <C>json_name</C> sa ignoruje.
          </Item>
          <Item>
            <strong>64-bitové celé čísla.</strong> ProtoJSON zapisuje <C>int64</C>, <C>uint64</C>{" "}
            a ich varianty fixed ako reťazce JSON, pretože čísla v JavaScripte nad 2^53 strácajú
            presnosť. Schéma uvádza <C>integer</C>.
          </Item>
          <Item>
            <strong>Enumy.</strong> Parsery ProtoJSON prijímajú aj číselnú hodnotu enumu, schéma
            však uvádza iba názvy.
          </Item>
        </List>
      </Section>

      <Section title="Súvisiace nástroje">
        <P>
          Vygenerovanú schému alebo ukážkové dáta naformátujete pomocou{" "}
          <ToolLink id="json-formatter" locale="sk">
            JSON formátovača
          </ToolLink>
          , dáta preskúmate pomocou{" "}
          <ToolLink id="json-path" locale="sk">
            vyhľadávača JSON Path
          </ToolLink>{" "}
          alebo ich prevediete nástrojom{" "}
          <ToolLink id="json-yaml" locale="sk">
            JSON na YAML
          </ToolLink>
          , keď súbor OpenAPI potrebuje YAML. Binárne polia <C>bytes</C> sa v JSON prenášajú ako
          base64; dekódujete ich nástrojom{" "}
          <ToolLink id="base64-text" locale="sk">
            Base64 text
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Súkromie">
        <P>
          Text .proto spracúva JavaScript vo vašom prehliadači. Nič sa nenahráva ani neukladá,
          takže interné definície služieb zostávajú na vašom počítači.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako previesť schému protobuf na JSON Schema?",
      answer:
        "Vložte svoj súbor .proto do poľa Schéma Protobuf (.proto) a stlačte Previesť na JSON Schema. Každá správa a každý enum, vrátane vnorených, sa stane položkou v definitions a ako koreň sa použije prvá správa na najvyššej úrovni.",
    },
    {
      question: "Ako sú enumy protobuf vyjadrené v JSON Schema?",
      answer:
        "Ako typ string so zoznamom enum obsahujúcim názvy hodnôt. Číselné hodnoty sa zachovajú v description, napríklad Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1.",
    },
    {
      question: "Podporuje prevodník map, oneof a vnorené správy?",
      answer:
        "Áno. Polia typu map sa stanú objektmi s additionalProperties pre typ hodnoty, členy oneof sa stanú voliteľnými vlastnosťami s blokom dependencies, ktorý povoľuje najviac jeden z nich, a vnorené správy a enumy dostanú názvy s bodkou, napríklad Order.Line.",
    },
    {
      question: "Prečo v mojej schéme proto3 nie sú žiadne povinné polia?",
      answer:
        "V proto3 je každé pole pri prenose voliteľné a ProtoJSON vynecháva polia s predvolenou hodnotou, takže platné dáta môžu ktorékoľvek pole vynechať. Do required sa dostanú iba polia proto2 označené ako required.",
    },
    {
      question: "Čo sa stane s typmi z importovaných súborov .proto?",
      answer:
        "Známe typy ako google.protobuf.Timestamp sú vstavané. Ostatné importované typy zostanú bez obmedzení a uvedie ich poznámka pod výstupom; ak ich chcete zahrnúť, vložte ich definície do toho istého vstupu.",
    },
    {
      question: "Prečo moje pole int64 neprejde validáciou voči skutočnému JSON z protobufu?",
      answer:
        "Schéma označuje int64 ako integer, oficiálne mapovanie protobufu na JSON však zapisuje 64-bitové celé čísla ako reťazce. Líšia sa aj názvy polí: ProtoJSON predvolene používa lowerCamelCase.",
    },
  ],
};
