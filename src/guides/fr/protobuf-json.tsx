import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx (English messages); the French
// messages are the fr catalog strings of toolUI.protobuf-json.

export const guide: ToolGuide = {
  heading: "Convertisseur Protobuf vers JSON Schema",
  features: [
    "Convertit les fichiers .proto proto2, proto3 et editions en JSON Schema (draft-07)",
    "Messages et enums imbriqués, champs map et groupes oneof",
    "Types scalaires convertis en types JSON avec une indication de format",
    "Types well-known comme google.protobuf.Timestamp convertis dans leur forme JSON",
    "Erreurs de syntaxe signalées avec le numéro de ligne",
    "Schéma d'exemple intégré",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Transformer un fichier .proto en JSON Schema">
        <P>
          Collez un fichier .proto dans <strong>Schéma Protobuf (.proto)</strong> et cliquez sur{" "}
          <strong>Convertir en schéma JSON</strong>. Le résultat apparaît dans{" "}
          <strong>Sortie du schéma JSON</strong> avec un bouton de copie.{" "}
          <strong>Charger un exemple</strong> insère un exemple avec un <C>Person</C>, un{" "}
          <C>Address</C> et un enum <C>Status</C>, et <strong>Réinitialiser</strong> efface tout.
          Lancer la conversion sur un champ vide affiche{" "}
          <strong>Veuillez saisir un schéma protobuf</strong>.
        </P>
        <P>
          La sortie est un document{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext>. Chaque
          message et chaque enum va dans <C>definitions</C>, dans leur ordre d&apos;apparition
          dans le fichier, et le premier message de premier niveau devient la racine : son nom
          sert de <C>title</C> et un <C>$ref</C> de premier niveau pointe vers lui.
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
        <Pre label="Sortie du schéma JSON">{`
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

      <Section title="Comment les champs sont convertis">
        <Table
          caption="Types de champs Protobuf et le JSON Schema que cet outil écrit"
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
            [<C key="p">nom d&apos;enum ou de message</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          Les champs numériques reçoivent aussi un <C>format</C> qui indique la largeur, comme{" "}
          <C>int32</C>, <C>uint64</C> ou <C>double</C>. Les enums sont listés par nom de valeur,
          et les nombres sont conservés dans la <C>description</C>.
        </P>
        <P>
          Seuls les champs proto2 marqués <C>required</C> entrent dans la liste{" "}
          <C>required</C>. Dans les fichiers proto3 et editions, chaque champ est facultatif sur
          le fil et ProtoJSON omet les champs qui contiennent leur valeur par défaut : aucun champ
          n&apos;est donc obligatoire, avec ou sans le mot-clé <C>optional</C> :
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

      <Section title="Types imbriqués, maps, oneofs et packages">
        <P>
          L&apos;entrée est lue par un vrai parseur : un fichier complet de définition de service
          se convertit donc en une seule fois. Les messages et enums déclarés à l&apos;intérieur
          d&apos;un message reçoivent un nom pointé comme <C>Order.Line</C>, et les noms de types
          sont résolus selon les règles de portée de protobuf : d&apos;abord le message le plus
          interne, puis chaque portée englobante. Le nom du <C>package</C> n&apos;apparaît pas
          dans les noms des définitions. <C>syntax</C>, <C>import</C>, <C>option</C>,{" "}
          <C>reserved</C>, <C>service</C> et les options de champ comme{" "}
          <C>[deprecated = true]</C> sont lus puis ignorés.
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
        <Pre label="Sortie du schéma JSON">{`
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
            <strong>Les champs map</strong> deviennent des objets dont les valeurs suivent le
            type de valeur. Les clés d&apos;objet JSON sont toujours des chaînes : les clés
            entières et booléennes sont donc elles aussi écrites comme des chaînes.
          </Item>
          <Item>
            <strong>Les membres d&apos;un oneof</strong> sont des propriétés facultatives
            ordinaires. Le bloc <C>dependencies</C> indique que dès qu&apos;un membre est présent,
            les autres doivent être absents, ce qui correspond à la façon dont protobuf traite un
            oneof : au plus un membre est défini.
          </Item>
        </List>
      </Section>

      <Section title="Imports et types well-known">
        <P>
          L&apos;outil ne lit que le texte que vous collez ; il ne récupère pas les fichiers
          importés. Les types des fichiers well-known <C>google/protobuf/*.proto</C> de Google
          sont intégrés et écrits comme le format ProtoJSON les affiche :
        </P>
        <Table
          caption="Types well-known et leur JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`} avec un motif comme 1.5s</C>],
            [<C key="p">google.protobuf.StringValue et les autres wrappers</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`} (toute valeur JSON)</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">un objet avec un @type obligatoire</C>],
          ]}
        />
        <P>
          Tout autre type que l&apos;entrée ne définit pas, comme <C>Money</C> ci-dessus, est
          laissé sans contrainte avec un <C>$comment</C> qui le nomme, et une note sous la sortie
          le liste :{" "}
          <strong>
            Non définis dans l’entrée, donc sans contrainte dans le schéma : Money
          </strong>
          . Collez les messages importés dans la même entrée pour obtenir un schéma complet pour
          eux.
        </P>
      </Section>

      <Section title="Erreurs">
        <P>
          Une entrée dont la syntaxe .proto n&apos;est pas valide s&apos;arrête sur un message qui
          indique la ligne. Un champ sans son point-virgule final, <C>string name = 1</C> à la
          ligne 2 suivi de <C>{"}"}</C>, donne{" "}
          <strong>Erreur de syntaxe ligne 3 près de &quot;{"}"}&quot;</strong>. Un message dont
          l&apos;accolade fermante manque donne{" "}
          <strong>Le schéma se termine avant la fermeture d’un bloc ou d’une instruction</strong>
          , et un fichier ne contenant que <C>syntax = &quot;proto3&quot;;</C> donne{" "}
          <strong>Aucune définition message ou enum trouvée</strong>.
        </P>
        <P>
          Deux constructions rarement utilisées ne sont pas converties : les champs{" "}
          <C>group</C> de proto2 s&apos;arrêtent sur une erreur de syntaxe, et les blocs{" "}
          <C>extend</C> sont ignorés, si bien que les champs d&apos;extension n&apos;apparaissent
          pas dans le schéma.
        </P>
      </Section>

      <Section title="Différences avec le format JSON de protobuf">
        <P>
          Le schéma décrit la forme de vos messages, mais il n&apos;est pas identique au{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">mapping ProtoJSON</Ext> de
          Google, le format qu&apos;affiche réellement le code généré par <C>protoc</C>. Gardez
          ces écarts en tête avant de valider de vrais payloads avec ce schéma :
        </P>
        <List>
          <Item>
            <strong>Noms de champs.</strong> Le schéma conserve les noms tels qu&apos;ils sont
            écrits, comme <C>created_at</C>. ProtoJSON les affiche en lowerCamelCase,{" "}
            <C>createdAt</C>, sauf si le sérialiseur est configuré pour garder les noms
            d&apos;origine. Une option <C>json_name</C> est ignorée.
          </Item>
          <Item>
            <strong>Entiers 64 bits.</strong> ProtoJSON écrit <C>int64</C>, <C>uint64</C> et
            leurs variantes fixed sous forme de chaînes JSON, car les nombres JavaScript perdent
            en précision au-delà de 2^53. Le schéma indique <C>integer</C>.
          </Item>
          <Item>
            <strong>Enums.</strong> Les parseurs ProtoJSON acceptent aussi la valeur numérique
            d&apos;un enum, mais le schéma ne liste que les noms.
          </Item>
        </List>
      </Section>

      <Section title="Outils associés">
        <P>
          Formatez le schéma généré ou un exemple de payload avec le{" "}
          <ToolLink id="json-formatter" locale="fr">
            formateur JSON
          </ToolLink>
          , explorez un payload avec le{" "}
          <ToolLink id="json-path" locale="fr">
            chercheur de chemin JSON
          </ToolLink>
          , ou convertissez-le avec{" "}
          <ToolLink id="json-yaml" locale="fr">
            JSON vers YAML
          </ToolLink>{" "}
          quand un fichier OpenAPI doit être en YAML. Les champs binaires <C>bytes</C> circulent
          en base64 dans le JSON ; décodez-en un avec{" "}
          <ToolLink id="base64-text" locale="fr">
            Texte Base64
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Confidentialité">
        <P>
          Le texte .proto est analysé par JavaScript dans votre navigateur. Rien n&apos;est
          téléversé ni enregistré : vos définitions de services internes restent sur votre
          machine.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir un schéma protobuf en JSON Schema ?",
      answer:
        "Collez votre fichier .proto dans le champ Schéma Protobuf (.proto) et cliquez sur Convertir en schéma JSON. Chaque message et chaque enum, imbriqués compris, devient une entrée de definitions, et le premier message de premier niveau sert de racine.",
    },
    {
      question: "Comment les enums protobuf sont-ils représentés en JSON Schema ?",
      answer:
        "Sous forme de type string avec une liste enum des noms de valeurs. Les valeurs numériques sont conservées dans la description, par exemple Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1.",
    },
    {
      question: "Le convertisseur prend-il en charge map, oneof et les messages imbriqués ?",
      answer:
        "Oui. Les champs map deviennent des objets avec additionalProperties pour le type de valeur, les membres d'un oneof deviennent des propriétés facultatives avec un bloc dependencies qui en autorise au plus un, et les messages et enums imbriqués reçoivent des noms pointés comme Order.Line.",
    },
    {
      question: "Pourquoi aucun champ n'est-il obligatoire dans mon schéma proto3 ?",
      answer:
        "En proto3, chaque champ est facultatif sur le fil et ProtoJSON omet les champs qui contiennent leur valeur par défaut : un payload valide peut donc omettre n'importe quel champ. Seuls les champs proto2 marqués required sont listés dans required.",
    },
    {
      question: "Que deviennent les types issus de fichiers .proto importés ?",
      answer:
        "Les types well-known comme google.protobuf.Timestamp sont intégrés. Les autres types importés sont laissés sans contrainte et listés dans une note sous la sortie ; collez leurs définitions dans la même entrée pour les inclure.",
    },
    {
      question: "Pourquoi mon champ int64 échoue-t-il à la validation face à du vrai JSON protobuf ?",
      answer:
        "Le schéma marque int64 comme un entier, mais le mapping JSON officiel de protobuf écrit les entiers 64 bits sous forme de chaînes. Les noms de champs diffèrent aussi : ProtoJSON utilise le lowerCamelCase par défaut.",
    },
  ],
};
