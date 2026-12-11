import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "README.md dosyaları için README üretici",
  features: [
    "Üç şablon stili: Minimal, Standart ve Detaylı",
    "Proje adı, yazar, açıklama ve özellik listesi alanları",
    "Özel kurulum ve kullanım komutları",
    "Lisans seçimi: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, ISC ya da Unlicense",
    "Detaylı stilde içindekiler tablosu ve lisans rozeti",
    "Markdown'ı tek tıkla kopyalama",
  ],
  body: (
    <>
      <Section title="Bir README.md oluşturun">
        <P>
          Bir <strong>Şablon stili</strong> seçin, alanları doldurun ve{" "}
          <strong>README oluştur</strong> düğmesine basın. Markdown, bir kopyalama düğmesiyle
          birlikte <strong>Oluşturulan README.md</strong> alanında görünür; bunu deponuzun kök
          dizinine <C>README.md</C> olarak kaydedin. Tek zorunlu alan <strong>Proje Adı</strong>
          &apos;dır. Bu alan boşsa README oluştur&apos;a basmak bir dosya üretmek yerine çıktıyı
          temizler.
        </P>
        <P>
          <strong>Kurulum komutu</strong> ve <strong>Kullanım komutu</strong> <C>npm install</C>{" "}
          ve <C>npm start</C> olarak, <strong>Lisans</strong> ise MIT olarak başlar.{" "}
          <strong>Özellikler</strong> alanına her satıra bir özellik yazın: her satır bir Markdown
          madde işareti olur, baştaki ve sondaki boşluklar kırpılır ve boş satırlar atlanır. İşte
          küçük bir indeksleyici için Minimal stil:
        </P>
        <Pre label="Minimal">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          Çıktı bir anlık görüntüdür. Stili değiştirmek ya da bir alanı düzenlemek, README
          oluştur&apos;a yeniden basana kadar onu değiştirmez. <strong>Sıfırla</strong> alanları
          varsayılan değerlerine döndürür ve çıktıyı temizler, ama seçili stili korur.
        </P>
      </Section>

      <Section title="Minimal, Standart ya da Detaylı">
        <Table
          caption="Her şablon stilindeki bölümler"
          head={["Stil", "Başlık ve açıklamadan sonraki bölümler", "Yazar ve özellikleri kullanır"]}
          rows={[
            ["Minimal", "Installation, Usage, License", "Hayır"],
            ["Standart", "Features, Installation, Usage, Contributing, License, Author", "Evet"],
            [
              "Detaylı",
              "License rozeti, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "Evet",
            ],
          ]}
        />
        <P>
          Minimal, betiklere ve küçük paketlere uyar. Standart, çoğu açık kaynak proje için makul
          bir varsayılandır. Detaylı ise eksiksiz bir iskelettir: proje adından oluşturulan clone
          ve <C>cd</C> adımlarını (küçük harfe çevrilir, boşluklar kısa çizgiye dönüşür; böylece
          &quot;Transfer Indexer&quot;, <C>transfer-indexer</C> olur), her başlığa bağlantı veren
          bir Table of Contents (içindekiler) bölümünü ve numaralı bir katkı iş akışını ekler.
        </P>
      </Section>

      <Section title="Değiştirilmesi gereken yer tutucular">
        <P>
          Standart ve Detaylı stiller, yapı eksiksiz olsun diye boşlukları örnek metinle doldurur.
          Yayımlamadan önce çıktıda bunları arayın:
        </P>
        <List>
          <Item>
            Özellikler alanı boşsa <C>- Feature 1</C>, <C>- Feature 2</C>, <C>- Feature 3</C>;
            Yazar boşsa <C>Your Name</C>.
          </Item>
          <Item>
            Detaylı stilde: clone URL&apos;sindeki <C>github.com/username/...</C>, GitHub ve
            Twitter kullanıcı adları <C>@username</C>, <C>Node.js &gt;= 18.0.0</C> ve{" "}
            <C>npm &gt;= 9.0.0</C> ön koşulları, örnek <C>.env</C> değişkenleri ve örnek{" "}
            <C>GET /api/example</C> uç noktası. Geçerli olmayan bölümleri silin; HTTP API&apos;si
            olmayan bir kütüphanenin API Reference bölümüne ihtiyacı yoktur.
          </Item>
          <Item>
            Testing bölümü, kurulum ve kullanım komutlarınız ne olursa olsun her zaman{" "}
            <C>npm test</C> der.
          </Item>
        </List>
        <P>
          Alan değerleri kaçışlanmadan yazıldığı gibi eklenir; bu yüzden açıklamanızdaki Markdown
          (bağlantılar, <C>**bold**</C>, satır içi kod) README görüntülendiğinde işlenir. Bu
          kullanışlıdır, ama satır başındaki başıboş bir <C>#</C> ya da <C>*</C> bir başlığa ya da
          madde işaretine dönüşür.
        </P>
      </Section>

      <Section title="Detaylı stildeki lisans rozeti">
        <P>
          Detaylı stil, lisans adından oluşturulan bir{" "}
          <Ext href="https://shields.io/badges/static-badge">Shields.io statik rozeti</Ext> ile
          başlar:
        </P>
        <Pre label="Apache 2.0 seçili">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields, yolu tek kısa çizgilerle ayrılmış <C>label-message-color</C> olarak okur; bu
          yüzden lisans adının içindeki bir kısa çizgi <C>--</C> olarak (alt çizgi de{" "}
          <C>__</C> olarak) yazılmalıdır. Üretici bunu sizin için yapar: <C>Apache-2.0</C>,{" "}
          <C>Apache--2.0</C>; <C>BSD-3-Clause</C> ise <C>BSD--3--Clause</C> olur ve rozette yine
          &quot;license: Apache-2.0&quot; yazar. MIT, ISC ve Unlicense kısa çizgi içermez ve
          olduğu gibi kullanılır.
        </P>
      </Section>

      <Section title="Bir README'yi faydalı kılan nedir?">
        <P>
          GitHub, README&apos;yi depo sayfasında gösterir ve{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            bir README&apos;nin neleri kapsaması gerektiğini anlatır
          </Ext>
          : projenin ne yaptığı, neden faydalı olduğu, nasıl başlanacağı, nereden yardım
          alınabileceği ve kimin bakımını yaptığı. Üretilen bölümler bu listeye karşılık gelir.
          Şablonların bilemeyeceği ve sizin eklemeniz gereken birkaç şey var: gerçek çıktının tek
          satırlık bir örneği, desteklenen sürümler ya da zincirler ve projenin durumu.
        </P>
        <P>
          Dosya,{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext>&apos;a tablolar ve çitli kod
          blokları ekleyen{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext> biçimindedir.
          Push etmeden önce nasıl görüneceğini görmek için onu{" "}
          <ToolLink id="markdown-preview" locale="tr">
            Markdown önizlemeye
          </ToolLink>{" "}
          yapıştırın ya da{" "}
          <ToolLink id="markdown-html" locale="tr">
            Markdown&apos;dan HTML&apos;e
          </ToolLink>{" "}
          aracıyla HTML&apos;e dönüştürün.
        </P>
      </Section>

      <Section title="Bir LICENSE ve .gitignore ile tamamlayın">
        <P>
          README yalnızca lisansın adını verir. Yasal metin, Detaylı stilin zaten bağlantı verdiği
          ayrı bir <C>LICENSE</C> dosyasında yer almalıdır: onu{" "}
          <ToolLink id="license-generator" locale="tr">
            lisans üreticiyle
          </ToolLink>{" "}
          oluşturun. Yeni bir depo için{" "}
          <ToolLink id="gitignore-generator" locale="tr">
            .gitignore üretici
          </ToolLink>
          , çoğu projenin başladığı üçüncü dosyayı karşılar.
        </P>
        <P>
          Her şey tarayıcınızda JavaScript ile üretilir. Yazdığınız proje bilgileri bir sunucuya
          gönderilmez ya da saklanmaz; sekmeyi kapatmak onları siler.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir README.md dosyası nasıl oluştururum?",
      answer:
        "Bir şablon stili seçin, en azından bir proje adı girin, bir açıklama, özellikler ve komutlar ekleyin ve README oluştur düğmesine basın. Markdown'ı kopyalayın ve deponuzun kök dizinine README.md olarak kaydedin.",
    },
    {
      question: "Hangi README stilini seçmeliyim?",
      answer:
        "Minimal yalnızca kurulum, kullanım ve lisans verir. Standart; özellikler, katkı ve yazar bölümlerini ekler. Detaylı ise bir rozet, içindekiler tablosu, ön koşullar, yapılandırma, API referansı ve test bölümlerini, değiştirmeniz gereken yer tutucu metinlerle birlikte ekler.",
    },
    {
      question: "Rozet URL'si neden Apache--2.0 içeriyor?",
      answer:
        "Shields.io rozet etiketini, mesajını ve rengini tek kısa çizgilerle ayırır; bu yüzden lisans adının içindeki bir kısa çizgi iki katına çıkarılmalıdır. Üretici Apache-2.0'ı Apache--2.0, GPL-3.0'ı GPL--3.0, BSD-3-Clause'u ise BSD--3--Clause olarak yazar; rozet adı tek kısa çizgilerle gösterir.",
    },
    {
      question: "README üretici LICENSE dosyasını da oluşturuyor mu?",
      answer:
        "Hayır. Lisansı yalnızca README içinde anar. LICENSE dosyasının kendisini oluşturmak için lisans üreticiyi kullanın.",
    },
  ],
};
