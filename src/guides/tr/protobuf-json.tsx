import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The schema output, the messages and every limitation below are asserted in
// src/tools/__tests__/protobuf-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Protobuf'tan JSON Schema'ya dönüştürücü",
  features: [
    "proto2, proto3 ve editions .proto dosyalarını JSON Schema'ya (draft-07) dönüştürme",
    "İç içe message'lar ve enum'lar, map alanları ve oneof grupları",
    "Skaler tipler, bir format ipucuyla JSON tiplerine eşlenir",
    "google.protobuf.Timestamp gibi well-known tipler JSON biçimlerine eşlenir",
    "Söz dizimi hataları satır numarasıyla bildirilir",
    "Yerleşik örnek şema",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir .proto dosyasını JSON Schema'ya dönüştürün">
        <P>
          Bir .proto dosyasını <strong>Protobuf Şeması (.proto)</strong> alanına yapıştırın ve{" "}
          <strong>JSON Schema&apos;ya dönüştür</strong> düğmesine basın. Sonuç, kopyalama
          düğmesiyle birlikte <strong>JSON Schema çıktısı</strong> alanında görünür.{" "}
          <strong>Örnek yükle</strong>, bir <C>Person</C>, bir <C>Address</C> ve bir <C>Status</C>{" "}
          enum&apos;ı içeren bir örnek doldurur; <strong>Sıfırla</strong> ise her şeyi temizler.
          Alan boşken dönüştür düğmesine basmak{" "}
          <strong>Lütfen bir protobuf şeması girin</strong> mesajını gösterir.
        </P>
        <P>
          Çıktı bir{" "}
          <Ext href="https://json-schema.org/draft-07/schema">JSON Schema draft-07</Ext> belgesidir.
          Her message ve enum, dosyada göründükleri sırayla <C>definitions</C> içine girer ve en
          üst düzeydeki ilk message kök olur: adı <C>title</C> olur ve en üst düzeydeki bir{" "}
          <C>$ref</C> ona işaret eder.
        </P>
        <Pre label="Protobuf Şeması (.proto)">{`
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
        <Pre label="JSON Schema çıktısı">{`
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

      <Section title="Alanlar nasıl eşlenir?">
        <Table
          caption="Protobuf alan tipleri ve bu aracın yazdığı JSON Schema"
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
            [<C key="p">enum veya message adı</C>, <C key="j">{`"$ref": "#/definitions/Name"`}</C>],
          ]}
        />
        <P>
          Sayısal alanlar ayrıca <C>int32</C>, <C>uint64</C> veya <C>double</C> gibi genişliği
          belirten bir <C>format</C> alır. Enum&apos;lar değer adlarıyla listelenir, sayılar ise{" "}
          <C>description</C> içinde tutulur.
        </P>
        <P>
          Yalnızca <C>required</C> olarak işaretlenmiş proto2 alanları <C>required</C> listesine
          girer. proto3 ve editions dosyalarında her alan wire üzerinde isteğe bağlıdır ve
          ProtoJSON varsayılan değerini taşıyan alanları dışarıda bırakır; bu yüzden{" "}
          <C>optional</C> anahtar kelimesi olsun ya da olmasın hiçbir alan zorunlu değildir:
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

      <Section title="İç içe tipler, map'ler, oneof'lar ve paketler">
        <P>
          Girdi gerçek bir ayrıştırıcı tarafından okunur; bu yüzden eksiksiz bir servis tanımı
          dosyası tek seferde dönüştürülür. Bir message içinde bildirilen message&apos;lar ve
          enum&apos;lar <C>Order.Line</C> gibi noktalı bir ad alır ve tip adları protobuf&apos;un
          kapsam kurallarıyla çözülür: önce en içteki message, ardından onu kapsayan her kapsam.{" "}
          <C>package</C> adı tanım adlarına eklenmez. <C>syntax</C>, <C>import</C>, <C>option</C>,{" "}
          <C>reserved</C>, <C>service</C> ve <C>[deprecated = true]</C> gibi alan seçenekleri okunur
          ve atlanır.
        </P>
        <Pre label="Protobuf Şeması (.proto)">{`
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
        <Pre label="JSON Schema çıktısı">{`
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
            <strong>Map alanları</strong>, değerleri değer tipini izleyen nesnelere dönüşür. JSON
            nesne anahtarları her zaman dizedir; bu yüzden tam sayı ve bool anahtarlar da dize olarak
            yazılır.
          </Item>
          <Item>
            <strong>oneof üyeleri</strong> sıradan isteğe bağlı özelliklerdir.{" "}
            <C>dependencies</C> bloğu, bir üye mevcut olduğunda diğerlerinin bulunmaması gerektiğini
            söyler; protobuf da bir oneof&apos;u böyle ele alır: en fazla bir üye ayarlanır.
          </Item>
        </List>
      </Section>

      <Section title="Import'lar ve well-known tipler">
        <P>
          Araç yalnızca yapıştırdığınız metni okur; import edilen dosyaları getirmez.
          Google&apos;ın well-known <C>google/protobuf/*.proto</C> dosyalarındaki tipler yerleşiktir
          ve ProtoJSON biçiminin onları yazdırdığı şekilde yazılır:
        </P>
        <Table
          caption="Well-known tipler ve JSON Schema karşılıkları"
          head={["Protobuf", "JSON Schema"]}
          rows={[
            [<C key="p">google.protobuf.Timestamp</C>, <C key="j">{`"type": "string", "format": "date-time"`}</C>],
            [<C key="p">google.protobuf.Duration</C>, <C key="j">{`"type": "string"`}, 1.5s gibi bir desenle</C>],
            [<C key="p">google.protobuf.StringValue ve diğer sarmalayıcılar</C>, <C key="j">{`"type": ["string", "null"]`}</C>],
            [<C key="p">google.protobuf.Struct</C>, <C key="j">{`"type": "object"`}</C>],
            [<C key="p">google.protobuf.Value</C>, <C key="j">{`{}`} (herhangi bir JSON değeri)</C>],
            [<C key="p">google.protobuf.Any</C>, <C key="j">zorunlu bir @type içeren bir nesne</C>],
          ]}
        />
        <P>
          Yukarıdaki <C>Money</C> gibi girdinin tanımlamadığı başka herhangi bir tip, onu adlandıran
          bir <C>$comment</C> ile kısıtsız bırakılır ve çıktının altındaki bir not onu listeler:{" "}
          <strong>Girdide tanımlı olmadığı için şemada kısıtsız bırakılan tipler: Money</strong>.
          Bunlar için tam bir şema elde etmek üzere import edilen message&apos;ları aynı girdiye
          yapıştırın.
        </P>
      </Section>

      <Section title="Hatalar">
        <P>
          Geçerli .proto söz dizimi olmayan bir girdi, satırı belirten bir mesajla durur. Kapanış
          noktalı virgülü olmayan bir alan, yani 2. satırda <C>string name = 1</C> ve ardından{" "}
          <C>{"}"}</C>, <strong>3. satırda &quot;{"}"}&quot; yakınında söz dizimi hatası</strong>{" "}
          verir. Kapanış süslü parantezi eksik bir message{" "}
          <strong>Şema, bir blok veya ifade kapanmadan bitiyor</strong>, yalnızca{" "}
          <C>syntax = &quot;proto3&quot;;</C> içeren bir dosya ise{" "}
          <strong>Hiç message veya enum tanımı bulunamadı</strong> verir.
        </P>
        <P>
          Nadiren kullanılan iki yapı dönüştürülmez: proto2 <C>group</C> alanları bir söz dizimi
          hatasıyla durur, <C>extend</C> blokları ise atlanır; bu yüzden extension alanları şemada
          görünmez.
        </P>
      </Section>

      <Section title="Protobuf JSON biçiminden farklar">
        <P>
          Şema message&apos;larınızın yapısını tanımlar, ancak Google&apos;ın{" "}
          <Ext href="https://protobuf.dev/programming-guides/json/">ProtoJSON eşlemesi</Ext>, yani{" "}
          <C>protoc</C> ile üretilen kodun gerçekte yazdırdığı biçimle aynı değildir. Gerçek
          payload&apos;ları buna göre doğrulamadan önce şu farkları aklınızda tutun:
        </P>
        <List>
          <Item>
            <strong>Alan adları.</strong> Şema adları <C>created_at</C> gibi yazıldığı şekliyle
            korur. ProtoJSON ise serileştiriciye orijinal adları koruması söylenmedikçe onları
            lowerCamelCase olarak, <C>createdAt</C> şeklinde yazdırır. <C>json_name</C> seçeneği
            yok sayılır.
          </Item>
          <Item>
            <strong>64 bit tam sayılar.</strong> ProtoJSON, JavaScript sayıları 2^53&apos;ün
            üzerinde hassasiyet kaybettiği için <C>int64</C>, <C>uint64</C> ve bunların fixed
            varyantlarını JSON dizeleri olarak yazar. Şema ise <C>integer</C> der.
          </Item>
          <Item>
            <strong>Enum&apos;lar.</strong> ProtoJSON ayrıştırıcıları bir enum&apos;ın sayısal
            değerini de kabul eder, ancak şema yalnızca adları listeler.
          </Item>
        </List>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Oluşturulan şemayı veya örnek bir payload&apos;ı{" "}
          <ToolLink id="json-formatter" locale="tr">
            JSON biçimlendirici
          </ToolLink>{" "}
          ile biçimlendirin, bir payload&apos;ı{" "}
          <ToolLink id="json-path" locale="tr">
            JSON path bulucu
          </ToolLink>{" "}
          ile inceleyin ya da bir OpenAPI dosyası YAML gerektirdiğinde onu{" "}
          <ToolLink id="json-yaml" locale="tr">
            JSON&apos;dan YAML&apos;a
          </ToolLink>{" "}
          ile dönüştürün. İkili <C>bytes</C> alanları JSON&apos;da base64 olarak taşınır; birini{" "}
          <ToolLink id="base64-text" locale="tr">
            Base64 metin
          </ToolLink>{" "}
          aracıyla çözün.
        </P>
      </Section>

      <Section title="Gizlilik">
        <P>
          .proto metni tarayıcınızda JavaScript ile ayrıştırılır. Hiçbir şey yüklenmez veya
          saklanmaz; böylece dahili servis tanımları makinenizde kalır.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir protobuf şeması JSON Schema'ya nasıl dönüştürülür?",
      answer:
        ".proto dosyanızı Protobuf Şeması (.proto) alanına yapıştırın ve JSON Schema'ya dönüştür düğmesine basın. İç içe olanlar dahil her message ve enum, definitions içinde bir girdiye dönüşür ve en üst düzeydeki ilk message kök olarak kullanılır.",
    },
    {
      question: "Protobuf enum'ları JSON Schema'da nasıl temsil edilir?",
      answer:
        "Değer adlarından oluşan bir enum listesiyle bir string tipi olarak. Sayısal değerler description içinde tutulur; örneğin Enum values: STATUS_UNSPECIFIED=0, STATUS_ACTIVE=1.",
    },
    {
      question: "Dönüştürücü map, oneof ve iç içe message'ları destekliyor mu?",
      answer:
        "Evet. Map alanları, değer tipi için additionalProperties içeren nesnelere dönüşür; oneof üyeleri, en fazla birine izin veren bir dependencies bloğuyla isteğe bağlı özelliklere dönüşür; iç içe message'lar ve enum'lar ise Order.Line gibi noktalı adlar alır.",
    },
    {
      question: "proto3 şemamda neden hiçbir alan zorunlu değil?",
      answer:
        "proto3'te her alan wire üzerinde isteğe bağlıdır ve ProtoJSON varsayılan değerini taşıyan alanları atlar; bu yüzden geçerli bir payload herhangi bir alanı dışarıda bırakabilir. required listesinde yalnızca required olarak işaretlenmiş proto2 alanları yer alır.",
    },
    {
      question: "Import edilen .proto dosyalarındaki tiplere ne olur?",
      answer:
        "google.protobuf.Timestamp gibi well-known tipler yerleşiktir. Import edilen diğer tipler kısıtsız bırakılır ve çıktının altındaki bir notta listelenir; onları dahil etmek için tanımlarını aynı girdiye yapıştırın.",
    },
    {
      question: "int64 alanım neden gerçek protobuf JSON'una karşı doğrulamada başarısız oluyor?",
      answer:
        "Şema int64'ü integer olarak işaretler, ancak resmi protobuf JSON eşlemesi 64 bit tam sayıları dize olarak yazar. Alan adları da farklıdır: ProtoJSON varsayılan olarak lowerCamelCase kullanır.",
    },
  ],
};
