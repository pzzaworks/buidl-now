import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "URL kodlayıcı ve kod çözücü (yüzde kodlaması)",
  features: [
    "Metni bir URL bileşeninde kullanmak için yüzde kodlamasıyla kodlama",
    "Yüzde kodlamalı metni yeniden okunabilir karakterlere çözme",
    "Aksanlı harfler, CJK karakterleri ve emojiler için UTF-8 kodlaması",
    "Düzenlenebilir iki kutu; her iki yönde kodlama ve kod çözme",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir URL bileşenini kodlayın veya çözün">
        <P>
          <strong>Çözümlenmiş metin</strong> alanına yazın ve <strong>URL kodlanmış metin</strong>{" "}
          alanını doldurmak için <strong>Kodla</strong> düğmesine basın. Kodlanmış bir değeri alttaki
          kutuya yapıştırıp <strong>Çöz</strong> düğmesine basarak okunabilir metni üstteki kutuda
          alın. İki kutu da düzenlenebilir kalır; <strong>Sıfırla</strong> ikisini de temizler.
        </P>
        <Table
          caption="URL kodlama örnekleri"
          head={["Çözümlenmiş", "Kodlanmış"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          Araç, JavaScript&apos;in{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          ve{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>{" "}
          fonksiyonlarını kullanır. Bir URL&apos;nin tek seferde tek bir parçası için
          tasarlanmıştır: bir sorgu parametresi değeri, bir yol segmenti veya bir fragment.
        </P>
      </Section>

      <Section title="Yüzde kodlaması nasıl çalışır?">
        <P>
          Bir URL yalnızca sınırlı bir ASCII karakter kümesi içerebilir ve bunların bazıları,
          örneğin <C>?</C>, <C>&amp;</C>, <C>=</C>, <C>/</C> ve <C>#</C>, URL&apos;ye yapısını
          verir.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>&apos;da
          tanımlanan yüzde kodlaması, diğer her baytı <C>%</C> ve ardından iki hex basamak olarak
          yazar. Metin önce UTF-8 baytlarına dönüştürülür; böylece <C>é</C> (2 bayt){" "}
          <C>%C3%A9</C>, <C>😀</C> emojisi (4 bayt) ise <C>%F0%9F%98%80</C> olur.
        </P>
        <P>
          Olduğu gibi bırakılanlar: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C> ve{" "}
          <C>{"- _ . ! ~ * ' ( )"}</C>. Yapısal olanların hepsi dahil diğer her karakter kodlanır;
          amaç da budur: <C>a+b=c&amp;d</C> gibi bir değer birkaç parçaya bölünmek yerine tek bir
          parametre olarak korunur.
        </P>
        <P>
          RFC 3986, her zaman güvenli olarak yalnızca <C>- _ . ~</C> karakterlerini listeler. Ek
          beş karakter olan <C>{"! * ' ( )"}</C> çoğu yerde kullanılabilir, ancak bazı şemalarda
          ayrılmış bir anlamları vardır. Bir API, OAuth 1.0 ve AWS Signature Version 4&apos;ün
          yaptığı gibi istekleri katı RFC 3986 kodlamasıyla imzalıyorsa bu beşini de kodlayın.
        </P>
      </Section>

      <Section title="Boşluklar: %20 mi, + mı?">
        <P>
          Bu araç boşluğu <C>%20</C> olarak yazar ve <C>+</C> işaretini düz bir artı işareti olarak
          çözer: <C>a+b%20c</C>, <C>a+b c</C> olarak çözülür. Bu, yollar ve çoğu API için
          doğrudur.
        </P>
        <P>
          HTML formları ve <C>URLSearchParams</C> farklı bir biçim kullanır:{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          ; bu biçimde boşluk <C>+</C> olarak yazılır. Bir form gönderiminden kopyalanan bir sorgu
          dizesini çözmek için önce her <C>+</C> işaretini boşlukla değiştirin ya da kodda çözün:
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>URL&apos;nin tamamını kodlamak.</strong> Araç <C>:</C>, <C>/</C> ve <C>?</C>{" "}
            karakterlerini de kodladığı için <C>https://example.com/a b?q=1</C>,{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C> olur ve artık çalışan bir bağlantı
            değildir. Yalnızca eklediğiniz değerleri kodlayın, ardından URL&apos;yi birleştirin.
          </Item>
          <Item>
            <strong>Kod çözerken hatalı biçimlendirilmiş girdi.</strong> <C>100%</C> içindeki gibi
            tek başına bir <C>%</C>, <C>%E0%A4%A</C> gibi yarıda kesilmiş bir dizi ya da eski
            Latin-1 biçimi <C>caf%E9</C> gibi geçerli UTF-8 olmayan bir bayt çözülemez. Bu durumda
            Çözümlenmiş metin kutusu bir hata göstermek yerine temizlenir.
          </Item>
          <Item>
            <strong>Çift kodlama.</strong> Zaten kodlanmış bir değeri yeniden kodlamak{" "}
            <C>%20</C> değerini <C>%2520</C> yapar. Bir URL&apos;de <C>%25</C> görürseniz bir kez
            çözün ve iki kez kodlanıp kodlanmadığını kontrol edin.
          </Item>
        </List>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Kodlama ve kod çözme, tarayıcınızda yerleşik JavaScript fonksiyonlarıyla çalışır. Araç
          ağ üzerinden hiçbir şey göndermez ve hiçbir şey saklamaz; URL token, imzalı parametre
          veya e-posta adresi içerdiğinde bu önemlidir.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="html-encoder" locale="tr">
              HTML varlık kodlayıcı
            </ToolLink>
            : URL yerine HTML içine yerleştirilen metinler için.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="tr">
              Base64 kodlayıcı
            </ToolLink>
            : ikili veriye karşı güvenli metin için.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="tr">
              Punycode dönüştürücü
            </ToolLink>
            : yüzde kodlaması yerine kendi kodlamalarını kullanan uluslararası alan adları için.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="tr">
              Slug oluşturucu
            </ToolLink>
            : hiç kodlama gerektirmeyen okunabilir URL yolları için.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir dize URL kodlamasıyla nasıl kodlanır?",
      answer:
        "Dizeyi Çözümlenmiş metin alanına yazın ve Kodla düğmesine basın. Harfler, rakamlar ve - _ . ! ~ * ' ( ) dışındaki her karakter, % ve UTF-8 baytlarının hex değeriyle değiştirilir; böylece boşluk %20 olur.",
    },
    {
      question: "Kod çözerken + neden + olarak kalıyor?",
      answer:
        "Yüzde kodlamasında + düz bir artı işaretidir. Boşluk için + kullanan yalnızca HTML form kodlamasıdır. Form verisini çözmeden önce + işaretini boşlukla değiştirin ya da kodda URLSearchParams kullanın.",
    },
    {
      question: "Bu araçla URL'nin tamamını kodlamalı mıyım?",
      answer:
        "Hayır. Araç : / ? & = ve # karakterlerini de kodlar, bu da URL yapısını bozar. Her parametre değerini veya yol segmentini ayrı ayrı kodlayın, ardından URL'yi oluşturun.",
    },
    {
      question: "Çözülen sonuç neden boş?",
      answer:
        "Girdi geçerli bir yüzde kodlaması değildir: ardından iki hex basamak gelmeyen bir %, yarıda kesilmiş bir dizi veya geçerli UTF-8 olmayan baytlar. Girdiyi düzeltin ve Çöz düğmesine yeniden basın.",
    },
  ],
};
