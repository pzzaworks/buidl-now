import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Metni Base64 ile kodlayın ve çözün",
  features: [
    "Metni UTF-8 olarak standart Base64'e kodlar",
    "Base64'ü aksanlı harfler, CJK karakterleri ve emoji dahil UTF-8 metne geri çözer",
    "Dolgusuz, boşluk ya da satır sonu içeren Base64'ü kabul eder",
    "Geçersiz Base64 ve ikili veri için anlaşılır hata mesajları",
    "Sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Base64 kodlama veya çözme">
        <P>
          Üstten <strong>Kodla</strong> ya da <strong>Çöz</strong> seçeneğini seçin, girdinizi
          yapıştırın ve alanın altındaki aynı adı taşıyan düğmeye basın. Sonuç, kopyalama
          düğmesiyle birlikte alttaki kutuda görünür. Mod değiştirmek sonucu temizler;{" "}
          <strong>Sıfırla</strong> ise iki kutuyu da temizler.
        </P>
        <Table
          caption="Base64 örnekleri"
          head={["Mod", "Girdi", "Sonuç"]}
          rows={[
            ["Kodla", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["Çöz", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["Çöz, dolgusuz", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["Çöz, boşluklu", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          Çözme işlemi hoşgörülüdür: boşluklar ve satır sonları yok sayılır, eksik <C>=</C>{" "}
          dolgusu da kabul edilir. Bu sayede bir e-postadan ya da PEM dosyasından gelen satırlara
          bölünmüş Base64 olduğu gibi çözülür.
        </P>
      </Section>

      <Section title="Base64 nasıl çalışır">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>{" "}
          ile tanımlanan Base64, ikili veriyi 64 güvenli karakterle yazar: <C>A-Z</C>,{" "}
          <C>a-z</C>, <C>0-9</C>, <C>+</C> ve <C>/</C>. Girdiyi her seferinde 3 bayt (24 bit)
          olarak alır ve bunları 6&apos;şar bitlik 4 karakter olarak yazar. Girdi uzunluğu 3&apos;ün
          katı olmadığında son grup bir ya da iki <C>=</C> işaretiyle doldurulur.
        </P>
        <P>
          Bu yüzden çıktı, girdiden yaklaşık üçte bir daha büyüktür. <C>Hello, World!</C> 13
          bayttır ve 20 karaktere dönüşür: 3 baytlık dört tam grup, ardından 2 karakter artı{" "}
          <C>==</C> olarak yazılan bir artık bayt.
        </P>
        <P>
          Base64 bir kodlamadır, şifreleme değildir. Herkes onu çözebilir, dolayısıyla parolaları,
          API anahtarlarını ya da kişisel verileri gizlemez. Varlık sebebi, baytları metin için
          tasarlanmış kanallardan taşımaktır: e-posta ekleri (MIME), data URL&apos;leri, JSON
          alanları, HTTP Basic auth başlıkları ve PEM sertifikaları.
        </P>
      </Section>

      <Section title="Aksanlı harfler, diğer alfabeler ve emoji">
        <P>
          Base64 baytları kodlar, bu yüzden metnin önce baytlara dönüştürülmesi gerekir. Araç,
          JavaScript&apos;in TextEncoder&apos;ı, Python, Node.js ve <C>base64</C> komutuyla aynı
          şekilde UTF-8 kullanır; dolayısıyla çıktısı onlarınkiyle birebir aynıdır:
        </P>
        <Table
          caption="UTF-8 örnekleri"
          head={["Metin", "UTF-8 bayt sayısı", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          Çözme işlemi baytları yeniden UTF-8 olarak okur; böylece <C>Y2Fmw6k=</C>{" "}
          <C>café</C> olarak, <C>8J+YgA==</C> ise <C>😀</C> olarak çözülür. Aynı dönüşüm kodda
          şöyle yapılır:
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="Hatalar">
        <List>
          <Item>
            <strong>URL güvenli Base64.</strong> JWT&apos;lerde ve birçok URL&apos;de kullanılan
            base64url varyantı (
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 bölüm 5</Ext>
            ), <C>+</C> ve <C>/</C> yerine <C>-</C> ve <C>_</C> yazar. Bu araç yalnızca standart
            alfabeyi kabul eder; bu yüzden <C>PDw_Pz8-Pg==</C> &quot;Geçersiz Base64&quot;
            hatası gösterirken <C>PDw/Pz8+Pg==</C> <C>{"<<???>>"}</C> olarak çözülür. Önce bu
            iki karakteri değiştirin ya da token&apos;lar için{" "}
            <ToolLink id="jwt-decoder" locale="tr">JWT kod çözücüyü</ToolLink> kullanın.
          </Item>
          <Item>
            <strong>Geçersiz karakterler veya uzunluk.</strong> <C>$</C> gibi alfabe dışındaki
            karakterler ya da <C>A</C> gibi tek bir karakteri açıkta bırakan bir uzunluk, aynı
            &quot;Geçersiz Base64&quot; mesajını gösterir.
          </Item>
          <Item>
            <strong>İkili veri.</strong> Base64, bir PNG başlığı (<C>iVBORw0KGgo=</C>) ya da
            Latin-1 metin (<C>6Q==</C>, tek bayt olarak <C>é</C>&apos;dir) gibi UTF-8 metin
            olmayan baytlar içeriyorsa, araç bozuk karakterler göstermek yerine baytların geçerli
            UTF-8 metin olmadığını söyler. Görseller için{" "}
            <ToolLink id="image-base64" locale="tr">görselden Base64&apos;e dönüştürücüyü</ToolLink>{" "}
            kullanın.
          </Item>
        </List>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Kodlama ve çözme tarayıcınızda çalışır. Araç ağ üzerinden hiçbir şey göndermez ve
          hiçbir şey saklamaz. Base64 genellikle Basic auth başlıkları gibi kimlik bilgilerini
          sarar; bu yüzden, bulunduğunuz cihaza güvendiğiniz sürece bunları burada çözmenin
          onları açığa çıkarmadığını bilmekte fayda var.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="tr">Metinden hex&apos;e</ToolLink> ve{" "}
            <ToolLink id="binary-text" locale="tr">metinden ikiliye</ToolLink> araçları aynı
            baytları başka gösterimlerle sunar.
          </Item>
          <Item>
            Sorgu değerlerini yüzde kodlaması için{" "}
            <ToolLink id="url-encoder" locale="tr">URL kodlayıcı</ToolLink>.
          </Item>
          <Item>
            base64url segmentlerinden oluşan token&apos;lar için{" "}
            <ToolLink id="jwt-decoder" locale="tr">JWT kod çözücü</ToolLink>.
          </Item>
          <Item>
            Geri çevrilebilir bir kodlama yerine bir parmak izine ihtiyacınız olduğunda{" "}
            <ToolLink id="hash-generator" locale="tr">hash üretici</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir Base64 dizesini nasıl çözerim?",
      answer:
        "Çöz'ü seçin, Base64'ü yapıştırın ve Çöz düğmesine basın. Örneğin SGVsbG8sIFdvcmxkIQ== dizesi Hello, World! olarak çözülür. Boşluklar, satır sonları ve eksik dolgu kabul edilir.",
    },
    {
      question: "Base64 bir şifreleme midir?",
      answer:
        "Hayır. Base64, anahtarı olmayan, geri çevrilebilir bir kodlamadır. Herkes onu çözebilir, bu yüzden gizli bilgileri korumak için kullanılmamalıdır.",
    },
    {
      question: "Base64 neden = veya == ile biter?",
      answer:
        "Base64, 3 baytı 4 karakter olarak kodlar. Girdi uzunluğu 3'ün katı olmadığında son grup bir ya da iki = işaretiyle doldurulur.",
    },
    {
      question: "Aksanlı harfleri ve emojiyi destekliyor mu?",
      answer:
        "Evet. Metin UTF-8 olarak kodlanır; böylece é w6k= olur, 😀 de 8J+YgA== olur. Bu, Node.js, Python ve base64 komutunun sonucuyla aynıdır. Çözme işlemi baytları yeniden UTF-8 olarak okur; geçerli UTF-8 değillerse araç bozuk karakterler göstermek yerine bunu belirtir.",
    },
    {
      question: "Bu araç URL güvenli Base64'ü destekliyor mu?",
      answer:
        "Hayır. + ve / içeren standart alfabeyi kabul eder. base64url girdisini çözmeden önce - karakterini + ile, _ karakterini de / ile değiştirin.",
    },
  ],
};
