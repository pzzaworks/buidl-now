import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "LLM prompt'ları için JSON'dan TOON'a dönüştürücü",
  features: [
    "TOON spesifikasyonuna uygun olarak, siz yazarken JSON'u TOON'a dönüştürür",
    "Aynı anahtarlara sahip nesne dizilerini tek bir başlık ve veri satırları olarak yazar",
    "Uzunluk ve satır kontrolleriyle herhangi bir TOON belgesini JSON'a geri dönüştürür",
    "Anahtar sırasını korur ve \"007\" gibi tırnaklı değerleri string olarak tutar",
    "Çıktıyı girdiye çevirip ters yönde dönüştürmek için değiştirme düğmesi",
  ],
  body: (
    <>
      <Section title="JSON'u TOON'a dönüştürün">
        <P>
          JSON&apos;u <strong>JSON</strong> alanına yapıştırın; aşağıdaki <strong>TOON</strong>{" "}
          alanı siz yazarken dolar. Tersi de çalışır: alttaki alana TOON yazın, JSON 2 boşlukla
          biçimlendirilmiş olarak yeniden oluşturulur. Yuvarlak <strong>Değiştir</strong> düğmesi
          yönü çevirir: TOON girdi olarak üste taşınır ve altındaki JSON o TOON&apos;dan yeniden
          dönüştürülür. Alanların altındaki <strong>TOON formatı hakkında</strong> bölümü formatın
          arkasındaki fikri özetler.
        </P>
        <P>
          En büyük tasarruf, hepsi aynı anahtarları paylaşan nesne dizilerinden gelir. Her
          anahtarı her nesnede tekrarlamak yerine anahtarlar bir kez tanımlanır, ardından her nesne
          için bir değer satırı gelir:
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> satır sayısıdır, <C>{`{id,name,role}`}</C> ise alanları listeler. Yukarıdaki
          JSON küçültülmüş hâliyle bile 84 karakterdir; TOON sürümü 50 karakterdir. Token&apos;lar
          karakter değildir, ama bir dil modeli için JSON&apos;un tekrarlanan anahtarları,
          tırnakları ve süslü parantezleri her satırda token tüketir; TOON&apos;un ortadan
          kaldırdığı da budur.
        </P>
      </Section>

      <Section title="TOON nedir">
        <P>
          TOON (Token-Oriented Object Notation), yapılandırılmış veriyi büyük dil modellerine
          iletmek için tasarlanmış, JSON veri modelinin metin tabanlı bir kodlamasıdır. Nesneler
          için YAML benzeri girintiyi tekdüze diziler için CSV benzeri satırlarla birleştirir.
          Format{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">TOON spesifikasyonunda</Ext>{" "}
          tanımlanır ve bu araç, spesifikasyonun 4.4 sürümünü izleyen referans uygulaması{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext> ile dönüştürme
          yapar.
        </P>
        <P>
          Tasarruf, verinin yapısına bağlıdır. Aynı anahtarlara sahip düz kayıtlardan oluşan uzun
          diziler en çok küçülür. Derin iç içe nesneler ya da her öğesinin farklı anahtarları olan
          diziler pek az kazanç sağlar; bunlar için düz küçültülmüş JSON da aynı derecede kompakt
          olabilir.
        </P>
      </Section>

      <Section title="JSON nasıl TOON'a dönüşür">
        <P>
          Spesifikasyonun gerektirdiği gibi, her değerin biçimi yapısından çıkar. Anahtarlar
          JSON&apos;daki sıralarını korur, tablo sütunları da ilk nesnenin anahtar sırasını izler:
        </P>
        <Pre label="Üst düzey dizi">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="JSON yapıları ve bu aracın yazdığı TOON"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: ardından - a: 1 ve - b: 2`}</C>],
          ]}
        />
        <P>
          İç içe nesneler YAML&apos;daki gibi 2 boşlukla girintilenir. Nesneleri farklı anahtarlara
          sahip bir dizi, her öğe için bir <C>- </C> maddesi olan bir listeye dönüşür; ilk alan
          tire satırında yer alır:
        </P>
        <Pre label="Farklı anahtarlara sahip nesneler">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          İki tablo biçimi daha yapılandırılmış kayıtlarda yer kazandırır. Bir sütun, hepsi aynı
          anahtarlara sahip nesneler içerdiğinde bu anahtarlar başlığa girer ve satır düz kalır.
          Değerleri tekdüze nesneler olan bir nesne, <C>[2:]</C> içindeki iki nokta üst üste ile
          işaretlenen ve her satırın başında girdi anahtarının yer aldığı anahtarlı bir tabloya
          dönüşür:
        </P>
        <Pre label="İç içe alanlar ve anahtarlı satırlar">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            String&apos;ler yalnızca aksi hâlde başka bir şey olarak okunacaklarsa tırnak içine
            alınır: boş string&apos;ler, sayıya benzeyen string&apos;ler, <C>true</C>,{" "}
            <C>false</C> veya <C>null</C>, virgül, iki nokta üst üste, tırnak, köşeli parantez ya
            da süslü parantez içeren string&apos;ler ve <C>-</C> veya <C>#</C> ile başlayan
            string&apos;ler. Bu yüzden{" "}
            <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C>{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> ve <C>&quot;008&quot;,&quot;&quot;</C>{" "}
            satırlarını verir, <C>{`{"flag":"true"}`}</C> ise{" "}
            <C>flag: &quot;true&quot;</C> verir.
          </Item>
          <Item>
            Spesifikasyonun gerektirdiği gibi, boş bir JSON nesnesi boş bir TOON belgesi verir.
          </Item>
        </List>
      </Section>

      <Section title="TOON'u JSON'a geri dönüştürme">
        <P>
          TOON alanı her TOON belgesini okur: <C>name: Ada</C> gibi anahtar-değer satırları, iç
          içe nesneler, satır içi diziler, listeler ve iki tablo biçimi. Tırnaksız sayılar,{" "}
          <C>true</C>, <C>false</C> ve <C>null</C> kendi JSON türlerine dönüşür; geri kalan her
          şey string olarak kalır.
        </P>
        <Pre label="TOON'dan JSON'a">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            Tırnaklı değerler string olarak kalır, başında sıfır olan sayılar da öyle:{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> ve <C>008,</C> satırları{" "}
            <C>{`{"id": "007", "note": "a, b"}`}</C> ve <C>{`{"id": "008", "note": ""}`}</C>{" "}
            verir.
          </Item>
          <Item>
            Okuyucu, spesifikasyonun varsayılan olarak gerektirdiği gibi katıdır. Satırlar 2
            boşluklu girintiye dayanır; tanımlanan uzunluklar ve satır genişlikleri kontrol edilir.
          </Item>
        </List>
        <Table
          caption="Başarısız olan TOON girdileri ve verdikleri mesajlar"
          head={["Girdi", "Mesaj"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: ve 2 satır</C>,
              <C key="m">TOON ayrıştırılamadı: Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">users[2]{"{id,name}"}: altında 1,Ada,x</C>,
              <C key="m">TOON ayrıştırılamadı: Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada ardından name: Bob</C>,
              <C key="m">TOON ayrıştırılamadı: Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Dönüştürme tarayıcınızda çalışır ve hiçbir ağ isteği yapmaz; bu yüzden bir prompt için
          hazırladığınız veri, siz onu bir modele kendiniz yapıştırana kadar hiçbir yere
          gönderilmez.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="tr">JSON biçimlendirici</ToolLink>, JSON&apos;u
            doğrular ve küçültür; TOON&apos;u karşılaştıracağınız temel çizgi budur.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="tr">CSV&apos;den JSON&apos;a</ToolLink>, tablo
            dışa aktarımlarını TOON&apos;un en iyi sıkıştırdığı nesne dizilerine dönüştürür.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="tr">JSON&apos;dan YAML&apos;a</ToolLink>, iç içe
            veriler için girinti tabanlı alternatiftir.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="tr">Metin analizcisi</ToolLink>, sonuçtaki
            karakterleri ve kelimeleri sayar.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "TOON nedir?",
      answer:
        "TOON (Token-Oriented Object Notation), dil modeli prompt'ları için JSON verisinin kompakt bir metin kodlamasıdır. Aynı anahtarlara sahip nesne dizilerini, users[2]{id,name,role}: gibi alanları listeleyen tek bir başlık ve ardından her nesne için virgülle ayrılmış bir satır olarak yazar.",
    },
    {
      question: "TOON, JSON'dan ne kadar küçüktür?",
      answer:
        "Veriye bağlıdır. Aynı anahtarlara sahip düz nesnelerden oluşan büyük diziler en çok küçülür, çünkü anahtarlar yalnızca bir kez yazılır. Bu sayfadaki örnekte 84 karakterlik küçültülmüş JSON, 50 karakterlik TOON'a dönüşür. İç içe ya da düzensiz veriler çok daha az tasarruf sağlar.",
    },
    {
      question: "TOON'u JSON'a geri dönüştürebilir miyim?",
      answer:
        "Evet. TOON'u TOON alanına yazın ya da yapıştırın; JSON onun üstünde görünür. Okuyucu TOON spesifikasyonunu katı modda izler; bu yüzden yanlış bir satır sayısı, fazla hücreli bir satır ya da tekrarlanan bir anahtar, satır numarasıyla birlikte bir hata gösterir.",
    },
    {
      question: "Çıktı diğer TOON ayrıştırıcılarıyla uyumlu mu?",
      answer:
        "Evet. Araç, TOON spesifikasyonunun 4.4 sürümünün referans uygulamasını kullanır; bu yüzden çıktı standart başlık biçimini kullanır, anahtar sırasını korur ve düz değerlerden oluşan dizileri tags[2]: math,poetry gibi satır içi yazar.",
    },
  ],
};
