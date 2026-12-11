import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "TOML'dan JSON'a dönüştürücü ve JSON'dan tekrar TOML'a",
  features: [
    "Siz yazarken TOML'dan 2 boşlukla girintilenmiş JSON'a",
    "Siz yazarken tablolar ve tablo dizileriyle JSON'dan TOML'a",
    "Karışık türlü diziler, yerel zamanlar ve 64 bitlik tamsayılar dahil TOML 1.0 ayrıştırma",
    "Hatalı satırı alıntılayan ve sorunun altını bir şapka işaretiyle gösteren ayrıştırıcı hataları",
    "İki alanın içeriğini birbiriyle değiştiren değiştirme düğmesi",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="TOML ve JSON'u iki yönde dönüştürün">
        <P>
          TOML&apos;u <strong>TOML</strong> alanına yapıştırın; aşağıdaki <strong>JSON</strong>{" "}
          alanı siz yazarken 2 boşlukla girintilenmiş olarak dolar. Ters yönde de çalışır:
          JSON&apos;u düzenlediğinizde TOML yeniden yazılır. Yuvarlak <strong>Değiştir</strong>{" "}
          düğmesi iki metni dönüştürmeden yer değiştirir. Yazdığınız metin ayrıştırılamadığında
          hata iki alanın arasında görünür ve diğer taraf son geçerli sonucunu korur.
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          Her <C>[table]</C> başlığı iç içe bir JSON nesnesine dönüşür;{" "}
          <C>{"{ version = \"1.0\" }"}</C> gibi satır içi tablolar da nesne olur. Tekrarlanan{" "}
          <C>[[servers]]</C> başlıklarıyla yazılan bir tablo dizisi, nesnelerden oluşan bir JSON
          dizisine dönüşür.
        </P>
      </Section>

      <Section title="JSON'dan TOML'a">
        <P>
          Önce basit değerler gelir, ardından her iç içe nesne için bir <C>[section]</C> yazılır;
          nesne dizileri ise <C>[[array]]</C> bloklarına dönüşür:
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          Sayılar düz rakamlar olarak yazılır, yani <C>8080</C>, <C>8080</C> olarak kalır.
          TOML&apos;da null yoktur; bu yüzden JSON&apos;un herhangi bir yerindeki <C>null</C>,
          dönüşümü onu adıyla belirten bir mesajla durdurur, örneğin{" "}
          <C>TOML&apos;da null değeri yoktur. servers[0].ip alanını kaldırın veya ona bir değer verin.</C>{" "}
          Anahtarı kaldırın ya da ona boş bir string gibi bir değer verin.
        </P>
      </Section>

      <Section title="TOML türleri JSON'a nasıl eşlenir">
        <P>
          TOML&apos;un JSON&apos;dan daha fazla türü vardır; bu yüzden bazı değerler dönüşüm
          sırasında biçim değiştirir. Ayrıştırıcı,{" "}
          <C>{`a = [1, "x"]`}</C> gibi türleri karıştıran diziler dahil{" "}
          <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>&apos;ı uygulayan{" "}
          <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>&apos;dur.
        </P>
        <Table
          caption="TOML değerleri ve bu aracın ürettiği JSON"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          Tarihler ve zamanlar özgün biçimlerini koruyan string&apos;lere dönüşür: offset&apos;li bir
          tarih-saat offset&apos;ini korur; yerel tarih-saatler, tarihler ve saatler ise milisaniye
          eklenerek yerel kalır. <C>inf</C> ve <C>nan</C> değerlerinin JSON karşılığı yoktur ve{" "}
          <C>null</C> olarak çıkar.
        </P>
        <P>
          TOML tamsayıları 64 bittir; bu yüzden <C>-9223372036854775808</C> gibi değerler
          JSON&apos;a tüm basamaklarıyla yazılır. JavaScript&apos;in <C>JSON.parse</C> fonksiyonu
          dahil birçok JSON okuyucusu 2^53&apos;ün üzerindeki tamsayıları yuvarlar; bu yüzden bu tür
          değerleri büyük tamsayıları koruyan bir ayrıştırıcıyla okuyun ya da metin olarak ele
          alın.
        </P>
      </Section>

      <Section title="Hatalar ve uç durumlar">
        <P>
          TOML hataları önce sorunu belirtir, ardından çevresindeki satırları satır numaralarıyla
          alıntılar ve ilgili sütunun altına bir şapka işareti koyar:
        </P>
        <Pre label="TOML hatası">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          <C>a = 1</C> ve ardından <C>a = 2</C> örneğindeki gibi aynı anahtarı iki kez tanımlamak{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>{" "}
          hatasını verir.
        </P>
        <List>
          <Item>
            <strong>Üst düzey.</strong> Bir TOML belgesi her zaman bir tablodur, bu yüzden JSON bir
            nesne olmalıdır. <C>[1,2]</C> şunu verir:{" "}
            <C>Bir TOML belgesi bir tablodur, bu yüzden JSON bir nesne olmalıdır.</C>
          </Item>
          <Item>
            <strong>Tam sayı gibi görünen ondalıklı sayılar.</strong> <C>{`{"n":1.0}`}</C>, bir
            tamsayı olan <C>n = 1</C> olur, çünkü JSON 1.0 ile 1 arasındaki farkı korumaz.
          </Item>
          <Item>
            <strong>Noktalı anahtarlar.</strong> <C>a.b.c = 1</C> iç içe nesnelere açılır:{" "}
            <C>{`{"a": {"b": {"c": 1}}}`}</C>.
          </Item>
        </List>
        <P>
          Geçersiz JSON, tarayıcının kendi ayrıştırıcı mesajını gösterir; örneğin{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>.{" "}
          <ToolLink id="json-formatter" locale="tr">JSON biçimlendirici</ToolLink> hatanın yerini
          bulmanıza yardımcı olur.
        </P>
      </Section>

      <Section title="TOML nerelerde karşınıza çıkar">
        <P>
          Rust&apos;ın <C>Cargo.toml</C>, Python&apos;ın <C>pyproject.toml</C>, Foundry&apos;nin{" "}
          <C>foundry.toml</C> dosyaları ile Hugo ve Netlify yapılandırmalarının hepsi TOML&apos;dur.
          Birini JSON&apos;a dönüştürmek, gerçek yapısını görmenin, <C>a.b.c = 1</C> gibi noktalı
          bir anahtarın neye açıldığını kontrol etmenin ya da değerleri yalnızca JSON okuyan bir
          script&apos;e vermenin hızlı bir yoludur. YAML yapılandırmaları için{" "}
          <ToolLink id="json-yaml" locale="tr">JSON&apos;dan YAML&apos;a</ToolLink> aracını kullanın ya
          da sözdizimini <ToolLink id="yaml-validator" locale="tr">YAML doğrulayıcı</ToolLink> ile
          kontrol edin.
        </P>
      </Section>

      <Section title="Gizlilik">
        <P>
          Ayrıştırma ve dönüştürme tarayıcınızda çalışır. Araç ağ üzerinden hiçbir şey göndermez
          ve hiçbir şey saklamaz; bu yüzden sunucu adları veya anahtarlar içeren yapılandırma
          dosyaları cihazınızda kalır. Bir yapılandırmayı kontrol etmediğiniz herhangi bir yere
          yapıştırmadan önce içindeki gerçek gizli bilgileri kaldırın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "TOML'u JSON'a nasıl dönüştürürüm?",
      answer:
        "TOML'u TOML alanına yapıştırın. JSON, siz yazarken aşağıda görünür; tablolar iç içe nesneler, tablo dizileri ise nesne dizileri olur.",
    },
    {
      question: "Dönüştürücü hangi TOML sürümünü destekler?",
      answer:
        "TOML 1.0. [1, \"x\"] gibi türleri karıştıran diziler, 07:32:00 gibi yerel zamanlar ve 64 bitlik tamsayıların hepsi okunur; 2^53'ün üzerindeki tamsayılar JSON'da tüm basamaklarını korur.",
    },
    {
      question: "JSON'u TOML'a dönüştürürken null değerlere ne olur?",
      answer:
        "TOML'da null yoktur; bu yüzden dönüşüm, servers[0].ip gibi ilk null'ı adıyla belirten bir mesajla durur. O anahtarı kaldırın veya ona bir değer verin, ardından TOML görünür.",
    },
    {
      question: "TOML tarihleri JSON'a nasıl dönüştürülür?",
      answer:
        "Özgün biçimlerini koruyan string'lere dönüşürler. 1979-05-27T00:32:00-07:00 gibi offset'li bir tarih-saat 1979-05-27T00:32:00.000-07:00 sonucunu verir, düz bir tarih ise 1979-05-27 olarak kalır.",
    },
    {
      question: "Yapılandırma dosyam bir sunucuya gönderiliyor mu?",
      answer: "Hayır. Dönüştürme tarayıcınızda çalışır; araç girdinizi yüklemez veya saklamaz.",
    },
  ],
};
