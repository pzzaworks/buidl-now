import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de Protobuf para JSON Schema",
  features: [
    "Converte arquivos .proto em proto2, proto3 e editions para JSON Schema (draft-07)",
    "Messages e enums aninhados, campos map e grupos oneof",
    "Tipos escalares mapeados para tipos JSON com uma indicação de format",
    "Well-known types como google.protobuf.Timestamp mapeados para a sua forma JSON",
    "Erros de sintaxe informados com o número da linha",
    "Schema de exemplo embutido",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Transforme um arquivo .proto em JSON Schema">
        <P>
          Cole um arquivo .proto em <strong>Schema Protobuf (.proto)</strong> e clique em{" "}
          <strong>Converter para JSON Schema</strong>. O resultado aparece em{" "}
          <strong>Saída de JSON Schema</strong> com um botão de copiar.{" "}
          <strong>Carregar exemplo</strong> preenche um exemplo com um <C>Person</C>, um{" "}
          <C>Address</C> e um enum <C>Status</C>, e <strong>Redefinir</strong> limpa tudo. Clicar
          em converter com o campo vazio mostra <strong>Digite um schema protobuf</strong>.
        </P>
        <P>
          A saída é um documento{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext>. Cada
          message e enum entra em <C>definitions</C> na ordem em que aparece no arquivo, e a
          primeira message de nível superior vira a raiz: o nome dela é o <C>title</C> e um{" "}
          <C>$ref</C> de nível superior aponta para ela.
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
        <Pre label="Saída de JSON Schema">{`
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

      <Section title="Como os campos são mapeados">
        <Table
          caption="Tipos de campo do Protobuf e o JSON Schema que esta ferramenta gera"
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
            [<C key="p">nome de enum ou message</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          Campos numéricos também recebem um <C>format</C> que indica a largura, como{" "}
          <C>int32</C>, <C>uint64</C> ou <C>double</C>. Os enums são listados pelo nome do valor, e
          os números ficam na <C>description</C>.
        </P>
        <P>
          Só os campos proto2 marcados como <C>required</C> entram na lista <C>required</C>. Em
          arquivos proto3 e editions, todo campo é opcional no wire e o ProtoJSON omite campos que
          têm o valor padrão, então nenhum campo é obrigatório, com ou sem a palavra-chave{" "}
          <C>optional</C>:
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

      <Section title="Tipos aninhados, maps, oneofs e packages">
        <P>
          A entrada é lida por um parser de verdade, então um arquivo completo de definição de
          serviço é convertido de uma vez. Messages e enums declarados dentro de uma message
          recebem um nome com ponto, como <C>Order.Line</C>, e os nomes de tipo são resolvidos com
          as regras de escopo do protobuf: primeiro a message mais interna, depois cada escopo
          que a envolve. O nome do <C>package</C> fica fora dos nomes das definições.{" "}
          <C>syntax</C>, <C>import</C>, <C>option</C>, <C>reserved</C>, <C>service</C> e opções
          de campo como <C>[deprecated = true]</C> são lidos e ignorados.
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
        <Pre label="Saída de JSON Schema">{`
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
            <strong>Campos map</strong> viram objetos cujos valores seguem o tipo do valor. Chaves
            de objeto JSON são sempre strings, então chaves inteiras e bool também são escritas
            como strings.
          </Item>
          <Item>
            <strong>Membros de oneof</strong> são propriedades opcionais comuns. O bloco{" "}
            <C>dependencies</C> diz que, quando um membro está presente, os outros precisam estar
            ausentes, que é como o protobuf trata um oneof: no máximo um membro é definido.
          </Item>
        </List>
      </Section>

      <Section title="Imports e well-known types">
        <P>
          A ferramenta lê apenas o texto que você cola; ela não busca os arquivos importados. Os
          tipos dos arquivos well-known <C>google/protobuf/*.proto</C> do Google são embutidos e
          escritos do jeito que o formato ProtoJSON os imprime:
        </P>
        <Table
          caption="Well-known types e o seu JSON Schema"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`} com um padrão como 1.5s</C>],
            [<C key="p">google.protobuf.StringValue e outros wrappers</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`} (qualquer valor JSON)</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">um objeto com @type obrigatório</C>],
          ]}
        />
        <P>
          Qualquer outro tipo que a entrada não define, como <C>Money</C> acima, fica sem
          restrições com um <C>$comment</C> que o nomeia, e uma nota abaixo da saída o lista:{" "}
          <strong>Não definidos na entrada, por isso ficam sem restrições no esquema: Money</strong>.
          Cole as messages importadas na mesma entrada para obter um schema completo delas.
        </P>
      </Section>

      <Section title="Erros">
        <P>
          Uma entrada que não é sintaxe .proto válida para com uma mensagem que indica a linha. Um
          campo sem o ponto e vírgula de fechamento, <C>string name = 1</C> na linha 2 seguido de{" "}
          <C>{"}"}</C>, gera <strong>Erro de sintaxe na linha 3 perto de &quot;{"}"}&quot;</strong>.
          Uma message sem a chave de fechamento gera{" "}
          <strong>O esquema termina antes de um bloco ou instrução ser fechado</strong>, e um
          arquivo só com <C>syntax = &quot;proto3&quot;;</C> gera{" "}
          <strong>Nenhuma definição message ou enum encontrada</strong>.
        </P>
        <P>
          Duas construções raramente usadas não são convertidas: campos <C>group</C> do proto2
          param com um erro de sintaxe, e blocos <C>extend</C> são ignorados, então campos de
          extensão não aparecem no schema.
        </P>
      </Section>

      <Section title="Diferenças em relação ao formato JSON do protobuf">
        <P>
          O schema descreve a forma das suas messages, mas não é igual ao{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">mapeamento ProtoJSON</Ext> do
          Google, o formato que o código gerado pelo <C>protoc</C> realmente imprime. Tenha em
          mente estas diferenças antes de validar payloads reais com ele:
        </P>
        <List>
          <Item>
            <strong>Nomes de campo.</strong> O schema mantém os nomes como foram escritos, como{" "}
            <C>created_at</C>. O ProtoJSON os imprime em lowerCamelCase, <C>createdAt</C>, a menos
            que o serializador seja configurado para manter os nomes originais. Uma opção{" "}
            <C>json_name</C> é ignorada.
          </Item>
          <Item>
            <strong>Inteiros de 64 bits.</strong> O ProtoJSON escreve <C>int64</C>, <C>uint64</C>{" "}
            e as suas variantes fixed como strings JSON, porque números JavaScript perdem precisão
            acima de 2^53. O schema diz <C>integer</C>.
          </Item>
          <Item>
            <strong>Enums.</strong> Parsers de ProtoJSON também aceitam o valor numérico de um
            enum, mas o schema lista apenas os nomes.
          </Item>
        </List>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Formate o schema gerado ou um payload de exemplo com o{" "}
          <ToolLink id="json-formatter" locale="pt-BR">
            formatador de JSON
          </ToolLink>
          , explore um payload com o{" "}
          <ToolLink id="json-path" locale="pt-BR">
            localizador de JSON Path
          </ToolLink>{" "}
          ou converta-o com{" "}
          <ToolLink id="json-yaml" locale="pt-BR">
            JSON para YAML
          </ToolLink>{" "}
          quando um arquivo OpenAPI precisar de YAML. Campos binários <C>bytes</C> trafegam como
          base64 no JSON; decodifique um com{" "}
          <ToolLink id="base64-text" locale="pt-BR">
            Texto Base64
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privacidade">
        <P>
          O texto .proto é analisado por JavaScript no seu navegador. Nada é enviado nem
          armazenado, então definições de serviços internos ficam na sua máquina.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto um schema protobuf para JSON Schema?",
      answer:
        "Cole o seu arquivo .proto no campo Schema Protobuf (.proto) e clique em Converter para JSON Schema. Cada message e enum, incluindo os aninhados, vira uma entrada em definitions, e a primeira message de nível superior é usada como raiz.",
    },
    {
      question: "Como os enums do protobuf são representados no JSON Schema?",
      answer:
        "Como um tipo string com uma lista enum dos nomes dos valores. Os valores numéricos ficam na description, por exemplo Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1.",
    },
    {
      question: "O conversor suporta map, oneof e messages aninhadas?",
      answer:
        "Sim. Campos map viram objetos com additionalProperties para o tipo do valor, membros de oneof viram propriedades opcionais com um bloco dependencies que permite no máximo um deles, e messages e enums aninhados recebem nomes com ponto, como Order.Line.",
    },
    {
      question: "Por que nenhum campo é obrigatório no meu schema proto3?",
      answer:
        "No proto3, todo campo é opcional no wire e o ProtoJSON omite campos que têm o valor padrão, então um payload válido pode deixar qualquer campo de fora. Só os campos proto2 marcados como required são listados em required.",
    },
    {
      question: "O que acontece com os tipos de arquivos .proto importados?",
      answer:
        "Well-known types como google.protobuf.Timestamp são embutidos. Outros tipos importados ficam sem restrições e são listados em uma nota abaixo da saída; cole as definições deles na mesma entrada para incluí-los.",
    },
    {
      question: "Por que o meu campo int64 falha na validação contra o JSON real do protobuf?",
      answer:
        "O schema marca int64 como integer, mas o mapeamento JSON oficial do protobuf escreve inteiros de 64 bits como strings. Os nomes de campo também diferem: o ProtoJSON usa lowerCamelCase por padrão.",
    },
  ],
};
