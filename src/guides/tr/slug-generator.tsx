import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Slug oluşturucu: bir başlığı URL slug'ına dönüştürün",
  features: [
    "Siz yazarken oluşturulan URL dostu slug",
    "Tire veya alt çizgi ayırıcı",
    "İsteğe bağlı küçük harfe dönüştürme",
    "Aksanlı Latin harflerinin harf çevirisi (é'den e'ye, ő'den o'ya, İ'den I'ya, ß'den ss'ye, ł'den l'ye)",
    "Noktalama işaretleri ve semboller kaldırılır, tekrarlanan ayırıcılar birleştirilir",
    "Slug'ı tek tıklamayla kopyalama",
  ],
  body: (
    <>
      <Section title="Bir slug oluşturun">
        <P>
          <strong>Metin girdisi</strong> alanına bir başlık yazın veya yapıştırın. Slug, siz
          yazarken bir kopyalama düğmesiyle birlikte <strong>Oluşturulan slug</strong> alanında
          görünür; basılacak bir düğme yoktur. <C>Hello World!</C>, <C>hello-world</C> olur.
        </P>
        <P>Üç seçenek sonucu değiştirir ve birini değiştirdiğiniz anda slug güncellenir:</P>
        <List>
          <Item>
            <strong>Küçük harfe dönüştür</strong> (varsayılan olarak açık). Orijinal büyük
            harfleri korumak için kapatın: <C>Hello-World</C>.
          </Item>
          <Item>
            <strong>Özel karakterleri harf çevirisiyle dönüştür</strong> (varsayılan olarak açık).
            Başka herhangi bir işlemden önce aksanlı Latin harflerini düz harflerle değiştirir.
          </Item>
          <Item>
            <strong>Ayırıcı</strong>: <strong>Tire (-)</strong> veya{" "}
            <strong>Alt çizgi (_)</strong>. Alt çizgiyle <C>Hello World!</C>,{" "}
            <C>hello_world</C> olur.
          </Item>
        </List>
        <P>
          <strong>Sıfırla</strong> metni temizler ve seçeneklerinizi olduğu gibi bırakır.
        </P>
      </Section>

      <Section title="Slug nasıl oluşturulur?">
        <List ordered>
          <Item>
            Bu seçenek açıksa aksanlı harflerin harf çevirisi yapılır: <C>é</C>, <C>e</C> olur;{" "}
            <C>ş</C>, <C>s</C>; <C>İ</C>, <C>I</C>; <C>ß</C>, <C>ss</C>; <C>æ</C>,{" "}
            <C>ae</C>; <C>ł</C> ise <C>l</C> olur. Büyük harfler büyük kalır.
          </Item>
          <Item>Bu seçenek açıksa metin küçük harfe dönüştürülür.</Item>
          <Item>
            ASCII harf, rakam, alt çizgi, kısa çizgi veya boşluk olmayan her karakter silinir.
            Kesme işaretleri boşluk bırakmadan kaybolur, bu yüzden <C>Don&apos;t</C>,{" "}
            <C>dont</C> olur.
          </Item>
          <Item>
            Art arda gelen her boşluk, kısa çizgi ve alt çizgi dizisi tek bir ayırıcıya dönüşür;
            baştaki ve sondaki ayırıcılar kaldırılır.
          </Item>
        </List>
        <Table
          caption="Varsayılan seçeneklerle örnek slug'lar"
          head={["Girdi", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="Aksanlar, diğer yazı sistemleri ve semboller">
        <P>
          Harf çevirisi önce Unicode kanonik ayrıştırmasını (
          <Ext href="https://unicode.org/reports/tr15/">NFD</Ext>) uygular; bu, <C>é</C>,{" "}
          <C>ő</C> veya <C>İ</C> gibi bir harfi temel harfine ve aksan işaretlerine ayırır,
          ardından işaretleri atar. Bu, Unicode&apos;un ayrıştırabildiği her aksanlı Latin harfini,
          hangi dilde olursa olsun kapsar: <C>Szőlő és bor</C>, <C>szolo-es-bor</C> olur.
          Ayrıştırması olmayan harfler küçük bir tablodan gelir: <C>æ</C>, <C>œ</C>, <C>ß</C>,{" "}
          <C>ð</C>, <C>đ</C>, <C>þ</C>, <C>ø</C>, <C>ł</C>, <C>ı</C> ve daha nadir birkaç harf;
          bu yüzden <C>Đorđe Łódź</C>, <C>dorde-lodz</C> olur. Her harf tek bir düz biçime
          eşlenir, bu yüzden Almanca umlaut&apos;lu harfler bir <C>e</C> kazanmak yerine
          noktalarını kaybeder: <C>Ärger über Straße</C>, <C>aerger-ueber-strasse</C> değil,{" "}
          <C>arger-uber-strasse</C> olur.
        </P>
        <P>Gözden kaçması kolay birkaç sonuç:</P>
        <List>
          <Item>
            <strong>Büyük harfler harf çevirisinden sonra da korunur.</strong>{" "}
            <strong>Küçük harfe dönüştür</strong> kapalıyken{" "}
            <C>İstanbul&apos;da Şehir Gezisi</C>, <C>Istanbulda-Sehir-Gezisi</C> olur;{" "}
            <C>Ærø Øl Straße</C> ise <C>Aero-Ol-Strasse</C> olur.
          </Item>
          <Item>
            <strong>Latin dışı yazı sistemleri tamamen kaybolur.</strong> Kiril, Yunan, Arap, Çin
            ve diğer yazı sistemlerinin harf çevirisi yapılmaz; bu yüzden <C>Привет мир</C>{" "}
            geride hiçbir şey bırakmaz ve slug gösterilmez. Bu sayfalar için Latin harfli bir
            başlık yazın veya yerel yazı sistemini koruyup tarayıcının onu yüzde kodlamasıyla
            kodlamasına izin verin.
          </Item>
          <Item>
            <strong>Semboller anlam taşımaz.</strong> <C>C++</C> ve <C>C#</C> ikisi de{" "}
            <C>c</C> olur; <C>&amp;</C> ise yazıyla ifade edilmek yerine kaldırılır. Fark
            önemliyse başlığa <C>and</C>, <C>plus</C> veya <C>sharp</C> yazın.
          </Item>
          <Item>
            <strong>Harf çevirisini kapatmak aksanlı harfleri siler.</strong> Bu durumda{" "}
            <C>Crème Brûlée &amp; Café</C>, <C>crme-brle-caf</C> verir; bu yüzden girdiniz düz
            ASCII değilse seçeneği açık tutun.
          </Item>
        </List>
      </Section>

      <Section title="Tire mi, alt çizgi mi?">
        <P>
          URL&apos;ler için tire kullanın. Google&apos;ın{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            URL yapısı yönergeleri
          </Ext>{" "}
          kelimeleri ayırmak için alt çizgi yerine kısa çizgiyi önerir ve blogların, CMS&apos;lerin
          ve framework&apos;lerin çoğu tireli slug&apos;lar oluşturur. Alt çizgiler dosya adları,
          veritabanı anahtarları veya ortam değişkeni tarzı adlar gibi URL olmayan tanımlayıcılar
          için kullanışlıdır.
        </P>
        <P>
          İki ayırıcı da ASCII harfler, rakamlar, nokta ve tilde ile birlikte{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>&apos;nın
          ayrılmamış karakterleri arasındadır. Bu araçtan çıkan bir slug yalnızca bu karakterleri
          içerdiği için hiçbir zaman yüzde kodlaması gerektirmez ve adres çubuğunda, loglarda ve
          bağlantılarda aynı şekilde okunur.
        </P>
        <P>
          Araç slug&apos;ları kısaltmaz veya <C>a</C> ya da <C>the</C> gibi kelimeleri kaldırmaz,
          bu yüzden uzun bir başlık uzun bir slug verir. Kompakt bir URL istiyorsanız başlığı
          kısaltın veya slug&apos;ı elle düzenleyin.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Slug, siz yazarken tarayıcınızda hesaplanır. Hiçbir şey bir sunucuya gönderilmez veya
          saklanmaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Kod tanımlayıcıları için{" "}
            <ToolLink id="case-converter" locale="tr">
              camelCase, snake_case ve kebab-case arasında dönüştürün
            </ToolLink>
            .
          </Item>
          <Item>
            Bir slug&apos;ın atacağı karakterleri korumanız gerektiğinde{" "}
            <ToolLink id="url-encoder" locale="tr">
              metni URL kodlamasıyla kodlayın
            </ToolLink>
            .
          </Item>
          <Item>
            <ToolLink id="punycode" locale="tr">
              Uluslararasılaştırılmış bir alan adını
            </ToolLink>{" "}
            <C>xn--</C> biçimine dönüştürün.
          </Item>
          <Item>
            Kaynak metindeki{" "}
            <ToolLink id="whitespace-remover" locale="tr">
              boşlukları temizleyin
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "URL slug'ı nedir?",
      answer:
        "Slug, bir URL'nin bir sayfayı adlandıran okunabilir kısmıdır; örneğin example.com/blog/hello-world içindeki hello-world. Genellikle yalnızca küçük harfler, rakamlar ve kısa çizgiler içerir.",
    },
    {
      question: "Slug'larda kısa çizgi mi yoksa alt çizgi mi kullanılmalı?",
      answer:
        "Kısa çizgi. Google, URL'lerde kelimeleri ayırmak için alt çizgi yerine kısa çizgiyi önerir. Bu araç varsayılan olarak tire kullanır ve URL olmayan tanımlayıcılar için bir alt çizgi seçeneği sunar.",
    },
    {
      question: "Aksanlı karakterler nasıl işlenir?",
      answer:
        "Özel karakterleri harf çevirisiyle dönüştür açıkken aksanlar Unicode ayrıştırmasıyla kaldırılır; böylece é, e olur, ő, o olur ve İ, I olur. Ayrıştırması olmayan harfler küçük bir tablodan gelir; örneğin ß, ss olur ve ł, l olur. Latin dışı yazı sistemleri kaldırılır.",
    },
    {
      question: "Slug'ım neden boş?",
      answer:
        "ASCII harf, rakam, boşluk, kısa çizgi veya alt çizgi olmayan her şey kaldırılır. Yalnızca Kiril, Çin veya başka bir Latin dışı yazı sistemiyle ya da yalnızca sembollerle yazılmış bir başlık geride hiçbir şey bırakmaz.",
    },
  ],
};
