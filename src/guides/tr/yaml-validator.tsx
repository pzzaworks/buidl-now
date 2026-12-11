import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx (the "Satır ..., sütun ..." prefix is
// the Turkish catalog string toolUI.yaml-validator.errorAt; the reason stays in English).

export const guide: ToolGuide = {
  heading: "YAML doğrulayıcı: YAML'ı kontrol edin ve JSON olarak görün",
  features: [
    "YAML 1.2'yi kontrol eder ve ayrıştırılmış sonucu JSON olarak gösterir",
    "Eşlemeler, listeler, eşleme listeleri ve flow koleksiyonları",
    "Literal ve katlanmış blok dizeleri (| ve >)",
    "Anchor'lar, alias'lar ve << birleştirme anahtarları",
    "--- ile ayrılmış birden çok doküman, bir JSON dizisi olarak gösterilir",
    "Yinelenen anahtarlar ve söz dizimi hataları satır ve sütun bilgisiyle bildirilir",
    "JSON'u tek tıkla kopyalama",
  ],
  body: (
    <>
      <Section title="YAML'ı doğrulayın">
        <P>
          YAML&apos;ı <strong>YAML girdisi</strong> alanına yapıştırın ve{" "}
          <strong>YAML doğrula</strong> düğmesine basın. Yeşil bir <strong>Geçerli YAML</strong>{" "}
          bandı metnin ayrıştırıldığı anlamına gelir; sonuç aşağıda{" "}
          <strong>JSON olarak ayrıştırıldı</strong> başlığıyla, 2 boşlukla girintilenmiş ve
          kopyalanmaya hazır olarak görünür. Kırmızı bir <strong>Geçersiz YAML</strong> bandı ise
          satırı ve sütunu belirten bir mesajla ve sorunun çevresindeki satırlarla birlikte gelir.{" "}
          <strong>Sıfırla</strong> her şeyi temizler.
        </P>
        <Pre label="YAML girdisi">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="JSON olarak ayrıştırıldı">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          JSON&apos;u görmek, YAML&apos;ın düşündüğünüz anlama geldiğini doğrulamanın en hızlı
          yoludur: burada <C>8080</C> bir sayıya, <C>true</C> bir boolean&apos;a ve <C>~</C> bir
          null&apos;a dönüştü; girinti de <C>host</C>, <C>port</C> ve <C>debug</C> anahtarlarını{" "}
          <C>server</C>&apos;ın alt öğeleri yaptı.
        </P>
      </Section>

      <Section title="Doğrulayıcı neleri anlar?">
        <P>
          Araç,{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2 spesifikasyonunun</Ext> eksiksiz bir
          uygulaması olan js-yaml ile, core şemayı ve ek olarak <C>&lt;&lt;</C> birleştirme
          anahtarlarını kullanarak ayrıştırır. Bu, Kubernetes manifestlerinin, GitHub Actions iş
          akışlarının ve Docker Compose dosyalarının kullandığı her şeyi kapsar:
        </P>
        <List>
          <Item>
            <strong>Listeler</strong>: <C>hobbies:</C> ve ardından gelen <C>{"  - reading"}</C> ile{" "}
            <C>{"  - coding"}</C>, <C>{`"hobbies": ["reading", "coding"]`}</C> verir. Eşleme
            listeleri, en üst düzey listeler ve anahtarlarıyla aynı girintide yazılan listeler de
            çalışır.
          </Item>
          <Item>
            <strong>Flow koleksiyonları</strong>: <C>tags: [a, b]</C> bir dizi,{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> ise bir nesne verir.
          </Item>
          <Item>
            <strong>Yorumlar</strong>: bir boşluktan sonra gelen <C>#</C> işaretinden satır sonuna
            kadar her şey atlanır; böylece <C>port: 8080 # comment</C>, <C>8080</C> sayısını verir.
          </Item>
          <Item>
            <strong>Blok dizeleri</strong>: <C>|</C> satır sonlarını korur, <C>&gt;</C> ise
            satırları tek satırda birleştirir; böylece <C>line one</C> ve <C>line two</C>{" "}
            satırlarına uygulanan <C>&gt;</C>, <C>&quot;line one line two\n&quot;</C> verir.
          </Item>
          <Item>
            <strong>Anchor&apos;lar ve birleştirme anahtarları</strong>: <C>&lt;&lt;: *base</C>,{" "}
            <C>&amp;base</C> ile işaretlenen eşlemenin anahtarlarını kopyalar ve yanına yazılan
            anahtarlar önceliklidir.
          </Item>
          <Item>
            <strong>Birden çok doküman</strong>: bir <C>---</C> satırı yeni bir doküman başlatır.
            Tek bir doküman kendi JSON değeri olarak gösterilir; <C>a: 1</C>, <C>---</C>,{" "}
            <C>b: 2</C> ise <C>{`[{"a": 1}, {"b": 2}]`}</C> olarak ve{" "}
            <C>2 doküman, JSON dizisi olarak gösteriliyor</C> notuyla gösterilir.
          </Item>
        </List>
        <P>
          Her YAML değeri geçerli bir dokümandır; bu yüzden <C>just text</C> gibi düz bir cümle
          geçerlidir ve <C>&quot;just text&quot;</C> dizesi olarak ayrıştırılır.
        </P>
      </Section>

      <Section title="Hata mesajları">
        <P>
          Hatalar ayrıştırıcıdan gelir ve 1&apos;den başlayan satır ve sütun numarasıyla, ardından
          sorunun çevresindeki satırlar ve tam noktanın altında bir şapka işaretiyle gösterilir.{" "}
          <C>a: 1</C> ve ardından <C>a: 2</C> için:
        </P>
        <Pre label="Geçersiz YAML">{`Satır 2, sütun 1: duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="Yaygın hata mesajları ve nedenleri"
          head={["Girdi", "Mesaj"]}
          rows={[
            [
              <>
                <C>a: 1</C>, ardından <C>a: 2</C>
              </>,
              <C key="m">Satır 2, sütun 1: duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">Satır 1, sütun 5: bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>, <C>{"  b: 1"}</C>, ardından <C>{" c: 2"}</C>
              </>,
              <C key="m">Satır 3, sütun 2: bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">Satır 2, sütun 1: unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                Satır 2, sütun 1: unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">Satır 1, sütun 12: unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          Yinelenen anahtarlar, YAML spesifikasyonu bunları yasakladığı için reddedilir; birçok
          ayrıştırıcı ise sessizce son değeri tutar ve bu da uzun yapılandırma dosyalarındaki
          hataları gizler. Girdinin sonunu aşan bir yeri gösteren mesaj, örneğin tek satırlık bir
          dosyanın 2. satırı, ayrıştırıcının bir şey hâlâ açıkken (genellikle bir köşeli parantez
          veya tırnak) sona ulaştığı anlamına gelir.
        </P>
      </Section>

      <Section title="Dikkat edilmesi gereken tip sürprizleri">
        <P>
          YAML tipleri bir değerin nasıl göründüğüne bakarak tahmin eder ve JSON çıktısı bu
          tahminleri görünür kılar. Sayıya benzeyen tırnaksız değerler sayı olur; bu da aslında
          metin olan değerlerde insanları şaşırtır:
        </P>
        <Table
          caption="Tipi değişen değerler"
          head={["YAML", "Ayrıştırılan değer", "Çözüm"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          <C>yes</C>, <C>no</C>, <C>on</C> ve <C>off</C> gibi kelimeler burada YAML 1.2&apos;de
          olduğu gibi dize olarak kalır; <C>2024-01-01</C> gibi tarihler de dize olarak kalır. Bazı
          araçlarda hâlâ yaygın olan eski YAML 1.1 ayrıştırıcıları bunları boolean ve tarih olarak
          okur; bu yüzden bir dosya araçlar arasında paylaşılıyorsa bunları tırnak içine alın.
          Tırnaklar yalnızca bir değerin tamamını çevrelediğinde kaldırılır:{" "}
          <C>title: &quot;It&apos;s fine&quot;</C>, <C>&quot;It&apos;s fine&quot;</C> verir.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Ayrıştırma tarayıcınızda çalışır. YAML yüklenmez veya saklanmaz; böylece ana makine
          adları, portlar veya kimlik bilgileri içeren yapılandırmalar makinenizde kalır. Yine de
          bir yapılandırmayı herhangi bir yere yapıştırmadan önce gerçek sırları kaldırın.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="json-yaml" locale="tr">
              JSON&apos;dan YAML&apos;a dönüştürücü
            </ToolLink>
            : siz yazdıkça her iki yönde dönüştürmek için.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="tr">
              JSON biçimlendirici
            </ToolLink>
            : JSON çıktısını doğrulamak ve biçimlendirmek için.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="tr">
              TOML&apos;dan JSON&apos;a dönüştürücü
            </ToolLink>
            : TOML yapılandırma dosyaları için.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="tr">
              XML biçimlendirici
            </ToolLink>
            : XML yapılandırmaları için.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="tr">
              Metin karşılaştırıcı
            </ToolLink>
            : bir yapılandırmanın iki sürümünü karşılaştırmak için.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "YAML çevrimiçi olarak nasıl doğrulanır?",
      answer:
        "YAML'ı yapıştırın ve YAML doğrula düğmesine basın. Ayrıştırma başarılı olursa araç Geçerli YAML mesajını ve sonucu JSON olarak gösterir; aksi halde sorunun satırı ve sütunuyla, çevresindeki satırlarla birlikte Geçersiz YAML gösterir.",
    },
    {
      question: "Doğrulayıcı YAML listelerini destekliyor mu?",
      answer:
        "Evet. Tirelerle yazılan blok listeler, eşleme listeleri, en üst düzey listeler ve [a, b] gibi flow listelerin hepsi ayrıştırılır ve JSON dizileri olarak gösterilir.",
    },
    {
      question: "Yinelenen anahtarları yakalıyor mu?",
      answer:
        "Evet. Aynı eşlemede tekrarlanan bir anahtar, YAML spesifikasyonu buna izin vermediği için satırı ve sütunuyla birlikte duplicated mapping key olarak bildirilir.",
    },
    {
      question: "Sürüm numaram neden 1.10'dan 1.1'e değişti?",
      answer:
        "Tırnaksız bir 1.10 sayıya benzer, bu yüzden 1.1 sayısı olarak ayrıştırılır. Sürümler, posta kodları ve hex dizeleri gibi aslında metin olan değerleri tırnak içine alın.",
    },
    {
      question: "Birden çok YAML dokümanı içeren bir dosyayı doğrulayabilir miyim?",
      answer:
        "Evet. --- ile ayrılmış dokümanların hepsi ayrıştırılır ve sonuç, her doküman için bir öğe içeren bir JSON dizisi olarak gösterilir.",
    },
  ],
};
