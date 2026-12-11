import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON'dan YAML'a dönüştürücü ve YAML'dan tekrar JSON'a",
  features: [
    "Siz yazarken JSON'u blok stili YAML'a dönüştürür",
    "YAML'ı 2 boşluk girintiyle tekrar JSON'a dönüştürür",
    "İki yönlü düzenleme: iki alandan herhangi birine yazın",
    "Aksi halde sayı, boolean, null veya tarih olarak okunacak string'leri tırnağa alır",
    "Tam YAML 1.2 okuma: mapping listeleri, flow stili, yorumlar, blok string'ler, anchor'lar ve merge key'ler",
    "Satır ve sütun bilgisi içeren hata mesajları",
    "Yönü çevirip dönüştüren değiştirme düğmesi",
  ],
  body: (
    <>
      <Section title="JSON ile YAML arasında dönüştürün">
        <P>
          Sayfada iki alan vardır: üstte <strong>JSON</strong>, altta <strong>YAML</strong>.
          Herhangi birine yazın veya yapıştırın; siz yazdıkça diğeri güncellenir. JSON, her seviye
          için 2 boşluk girintiyle YAML&apos;a; YAML ise 2 boşlukla okunaklı biçimlendirilmiş
          JSON&apos;a dönüşür.
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          Nesneler girintili <C>key: value</C> bloklarına, diziler ise <C>- </C> öğeli listelere
          dönüşür. Bir dizinin içindeki nesne tire satırında başlar:
        </P>
        <Pre label="Nesnelerden oluşan dizi">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          Alanların arasındaki yuvarlak düğme, <strong>Değiştir</strong>, yönü çevirir: YAML alanı
          üste geçer ve altındaki JSON, o YAML&apos;dan yeniden dönüştürülür. JSON&apos;u tekrar
          üste almak için yeniden basın. İki alan da her iki durumda düzenlenebilir kalır.
        </P>
      </Section>

      <Section title="Kısaca JSON ve YAML">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext> süslü parantezler, köşeli
          parantezler ve tırnaklı string&apos;ler kullanır.{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext> aynı veriyi girintiyle tanımlar ve
          JSON&apos;un bir üst kümesi olarak tasarlanmıştır; bu yüzden çoğu YAML ayrıştırıcısı
          JSON&apos;u da okur. Blok stili YAML, insanların yapılandırma dosyalarında genellikle
          elle yazdığı biçimdir. Tablo, ana parçaların nasıl eşleştiğini gösterir:
        </P>
        <Table
          caption="JSON ve bu aracın yazdığı YAML"
          head={["JSON", "Aracın yazdığı YAML"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="String'ler türlerini korur">
        <P>
          Düz string&apos;ler tırnaksız yazılır. Bir YAML ayrıştırıcısının başka bir şey olarak
          okuyacağı ya da YAML söz dizimi içeren bir string ise, YAML geri okunduğunda string olarak
          kalması için tek tırnak içinde yazılır:
        </P>
        <Pre label="Tırnak gerektiren string'ler">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            <C>&apos;1.0&apos;</C> aksi halde 1 sayısı olurdu; <C>&apos;yes&apos;</C> ve{" "}
            <C>&apos;2024-01-01&apos;</C> ise hâlâ birçok aracın kullandığı YAML 1.1
            ayrıştırıcıları bunları bir boolean ve bir tarih olarak okuduğu için tırnağa alınır.
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> tırnağa alınır, çünkü ardından boşluk gelen bir iki nokta yeni
            bir mapping başlatırdı.
          </Item>
          <Item>
            Boş string&apos;ler, diziler ve nesneler <C>&apos;&apos;</C>, <C>[]</C> ve{" "}
            <C>{`{}`}</C> olarak yazılır; böylece <C>null</C>&apos;a dönüşmezler.
          </Item>
        </List>
        <P>Satır sonu içeren bir string, literal bir bloğa dönüşür:</P>
        <Pre label="Çok satırlı string">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          Geçersiz JSON, tarayıcının ayrıştırıcı mesajını gösterir; örneğin Chromium tabanlı
          tarayıcılarda <C>{`{"name": "Ada",}`}</C> için{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>.
        </P>
      </Section>

      <Section title="YAML okuma">
        <P>
          YAML&apos;dan JSON&apos;a yönü, eksiksiz bir YAML 1.2 ayrıştırıcısı (core şemasıyla
          js-yaml) kullanır. Mapping listeleri, flow koleksiyonları ve bir değerden sonra gelen
          yorumların hepsi çalışır:
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="Blok string'ler, anchor'lar ve merge key'ler">
          <P>
            <C>|</C> satır sonlarını korur, <C>&gt;</C> ise satırları tek satırda birleştirir; bu
            yüzden <C>one</C> ve <C>two</C> satırları üzerinde <C>folded: &gt;</C>,{" "}
            <C>&quot;one two\n&quot;</C> verirken <C>literal: |</C>,{" "}
            <C>&quot;one\ntwo\n&quot;</C> verir. Docker Compose ve CI dosyalarında yaygın olan
            anchor&apos;lar, alias&apos;lar ve <C>&lt;&lt;</C> merge key&apos;leri çözümlenir:
          </P>
          <Pre label="Merge key">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="Değerlerin türü nasıl belirlenir">
          <List>
            <Item>
              Tırnaklar yalnızca bütün bir değerin etrafındaysa kaldırılır; bu yüzden{" "}
              <C>title: &quot;It&apos;s fine&quot;</C>, <C>&quot;It&apos;s fine&quot;</C> verir.
            </Item>
            <Item>
              Tırnaksız sayılar sayıdır: <C>version: 1.10</C>, <C>1.1</C> verir. Metni korumak için
              onu tırnağa alın: <C>&quot;1.10&quot;</C>.
            </Item>
            <Item>
              YAML 1.2 core şeması kullanılır; bu yüzden <C>yes</C>, <C>no</C>, <C>on</C> ve{" "}
              <C>off</C> string olarak kalır, <C>2024-01-01</C> gibi tarihler de zaman damgasına
              dönüştürülmek yerine string olarak kalır.
            </Item>
            <Item>
              <C>.inf</C> ve <C>.nan</C> değerlerinin JSON karşılığı yoktur ve <C>null</C> olur.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Hatalar">
          <P>
            Söz dizimi hataları satırı ve sütunu belirtir; sorunlu satırlar da altında yazdırılır.
            YAML spesifikasyonunun gerektirdiği gibi, aynı mapping içinde tekrarlanan bir anahtar
            hatadır: <C>a: 1</C> ve ardından gelen <C>a: 2</C>,{" "}
            <C>Satır 2, sütun 1: duplicated mapping key</C> verir. JSON alanı tek bir değer tutar;
            bu yüzden <C>---</C> ile ayrılmış birkaç belge içeren bir dosya{" "}
            <C>expected a single document in the stream, but found more</C> verir;{" "}
            <ToolLink id="yaml-validator" locale="tr">
              YAML doğrulayıcı
            </ToolLink>{" "}
            bu tür dosyaları bir dizi olarak okur.
          </P>
        </SubSection>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          İki yön de tarayıcınızda çalışır. Araç girdinizle hiçbir ağ isteği yapmaz ve onu
          saklamaz; bu yüzden ana makine adları veya iç ayarlar içeren yapılandırma dosyaları
          cihazınızda kalır. Yine de paylaşılan bir bilgisayarda bir dosyayı herhangi bir yere
          yapıştırmadan önce API anahtarları gibi gizli bilgileri dosyadan çıkarın.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="tr">
              JSON Biçimlendirici
            </ToolLink>{" "}
            JSON tarafını doğrular ve okunaklı biçimde düzenler.
          </Item>
          <Item>
            <ToolLink id="yaml-validator" locale="tr">
              YAML Doğrulayıcı
            </ToolLink>{" "}
            birkaç belge içeren dosyalar dahil bir YAML dosyasını kontrol eder.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="tr">
              TOML&apos;dan JSON&apos;a
            </ToolLink>{" "}
            diğer yaygın yapılandırma biçimini kapsar.
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="tr">
              XML&apos;den JSON&apos;a
            </ToolLink>{" "}
            ve{" "}
            <ToolLink id="csv-json" locale="tr">
              CSV&apos;den JSON&apos;a
            </ToolLink>{" "}
            başka biçimlerdeki verileri dönüştürür.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="tr">
              Metin Karşılaştırıcı
            </ToolLink>{" "}
            bir yapılandırmanın iki sürümü arasında neyin değiştiğini gösterir.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSON'u YAML'a nasıl dönüştürürüm?",
      answer:
        "JSON'u JSON alanına yapıştırın. YAML alanı siz yazdıkça; 2 boşluk girinti, key: value blokları halinde nesneler ve tireli listeler halinde dizilerle dolar. \"1.0\" veya \"yes\" gibi türü değişecek string'ler tırnağa alınır.",
    },
    {
      question: "Bu araçla YAML'ı JSON'a dönüştürebilir miyim?",
      answer:
        "Evet. YAML'ı YAML alanına yazın veya yapıştırın ya da onu üste almak için Değiştir düğmesine basın. Araç tam bir YAML 1.2 ayrıştırıcısı kullanır; bu yüzden mapping listeleri, [a, b] gibi flow stili, yorumlar, | ve > blok string'leri, anchor'lar ve merge key'lerin hepsi çalışır. Yinelenen anahtarlar ve söz dizimi hataları satır ve sütunlarıyla birlikte bildirilir.",
    },
    {
      question: "String'im YAML'da neden tırnak içinde?",
      answer:
        "Tırnaklar olmadan bir YAML ayrıştırıcısı onu başka bir tür veya YAML söz dizimi olarak okurdu: \"1.0\" bir sayı, \"yes\" YAML 1.1'de bir boolean, \"2024-01-01\" bir tarih, \"a: b\" ise iç içe bir mapping olarak. Tırnaklar, YAML geri okunduğunda onun string olarak kalmasını sağlar.",
    },
    {
      question: "YAML, JSON'un bir üst kümesi mi?",
      answer:
        "YAML 1.2, geçerli JSON'un aynı zamanda geçerli YAML olacağı şekilde tasarlandı; bu yüzden çoğu YAML ayrıştırıcısı JSON'u doğrudan okuyabilir. Blok stili YAML'a dönüştürmek esas olarak okunabilirlikle ilgilidir.",
    },
  ],
};
