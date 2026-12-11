import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON path bulucu: JSONPath ile değerleri çıkarın",
  features: [
    "Özellikler için nokta ve köşeli parantez gösterimi",
    "Sondan sayılan negatif indeksler dahil dizi indeksleri",
    "Her öğe veya özellik için joker karakterler",
    ".. ile özyinelemeli iniş",
    "[start:end:step] ile dizi dilimleri ve [0,2] gibi birleşimler",
    "[?@.price < 10] gibi RFC 9535 filtre ifadeleri ve fonksiyonları",
    "Geçersiz yollar için boş sonuç yerine anlaşılır hatalar",
    "Eşleşme sayısı ve biçimlendirilmiş JSON olarak sonuçlar",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="JSON'dan değer çıkarın">
        <P>
          <strong>JSON verisi</strong> alanına bir belge yapıştırın, <strong>Yol ifadesi</strong>{" "}
          alanına bir ifade yazın ve <strong>Değerleri çıkar</strong>&apos;a basın. Araç kaç
          değerin eşleştiğini bildirir, örneğin <strong>3 eşleşme bulundu</strong>, ve bunları{" "}
          <strong>Çıkarılan değerler</strong> altında bir kopyalama düğmesiyle gösterir. Tek bir
          eşleşme değerin kendisi olarak, birden fazla eşleşme ise bir JSON dizisi olarak
          yazdırılır. <strong>Sıfırla</strong> her şeyi temizler.
        </P>
        <P>Bu sayfadaki örneklerin hepsi şu belgeyi kullanır:</P>
        <Pre label="JSON verisi">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="Desteklenen yol sözdizimi">
        <P>
          JSONPath, Stefan Goessner&apos;ın gayriresmî bir önerisi olarak başladı ve{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext> ile standartlaştırıldı.
          Araç yolları, birleşimler, adımlı dilimler, filtreler ve standart filtre fonksiyonları
          dahil standardın tamamını uygulayan{" "}
          <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext> ile değerlendirir:
        </P>
        <Table
          caption="JSONPath sözdizimi ve örnek belge için sonuçlar"
          head={["Sözdizimi", "Anlamı", "Örnek", "Sonuç"]}
          rows={[
            [<C key="s">$</C>, "Kök; başta isteğe bağlıdır", <C key="e">$</C>, "Belgenin tamamı"],
            [<C key="s">.name</C>, "Bir özellik", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "Köşeli parantez gösteriminde bir özellik", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "0'dan sayılan bir dizi öğesi", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "Sondan sayılan bir öğe", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "Her öğe veya özellik değeri", <C key="e">$.store.books[*].title</C>, "3 eşleşme"],
            [<C key="s">[start:end]</C>, "Bir dilim; end dahil değildir", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "Sona kadar bir dilim", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "Her step'inci öğeyi alan bir dilim", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "Negatif adım geriye doğru ilerler", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "Birkaç seçicinin birleşimi", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "Özelliklerin birleşimi", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "Herhangi bir derinlikteki özellik", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "Filtrenin doğru olduğu öğeler", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          Nokta, boşluk veya aksi hâlde adı sonlandıracak başka karakterler içeren anahtarlar için
          köşeli parantez gösterimini kullanın, örneğin <C>$[&apos;content-type&apos;]</C>.
          Özyinelemeli iniş, <C>$..price</C> için önce üç kitap fiyatını, ardından bisikletinkini
          listeler.
        </P>
      </Section>

      <Section title="Filtre ifadeleri">
        <P>
          Bir filtre, koşulunun doğru olduğu dizi öğelerini veya nesne üyesi değerlerini tutar.
          Filtrenin içinde <C>@</C>, test edilen öğedir. Koşullar <C>==</C>, <C>!=</C>,{" "}
          <C>&lt;</C>, <C>&lt;=</C>, <C>&gt;</C> ve <C>&gt;=</C> ile karşılaştırır,{" "}
          <C>&amp;&amp;</C>, <C>||</C> ve <C>!</C> ile birleştirilir ve parantez içine
          alınabilir; bu yüzden eski <C>[?(@.price &lt; 10)]</C> biçimi de çalışır.
        </P>
        <Table
          caption="Örnek belge üzerinde filtre örnekleri"
          head={["Yol", "Sonuç"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          Standart fonksiyonlar <C>length()</C>, <C>count()</C>, <C>match()</C> (dizenin tamamı
          düzenli ifadeyle eşleşmelidir), <C>search()</C> (herhangi bir kısmı eşleşebilir) ve{" "}
          <C>value()</C>&apos;dur. JavaScript ifadeleri değerlendirilmez, bu yüzden bir yol
          sayfada kod çalıştıramaz.
        </P>
      </Section>

      <Section title="Hatalar ve boş sonuçlar">
        <P>
          RFC 9535&apos;e uymayan bir yol, sessizce hiçbir şey döndürmek yerine{" "}
          <strong>Geçersiz yol ifadesi:</strong> ve nedeniyle birlikte reddedilir. Dizi indeksleri
          için nokta gösterimi buna bir örnektir; <C>$.store.books.0</C> yerine{" "}
          <C>$.store.books[0]</C> yazın, çünkü ilki şunu gösterir:
        </P>
        <Pre label="Hata">{`Geçersiz yol ifadesi: expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          <C>first()</C> gibi bilinmeyen fonksiyonlar &quot;unknown function
          &apos;first&apos;&quot; hatasını verir; <C>[?count(@.price)]</C> gibi doğru veya yanlış
          bir yanıt gereken yerde kullanılan bir fonksiyon ise &quot;result of count() must be
          compared&quot; hatasını verir.
        </P>
        <P>
          JSON, tarayıcının <C>JSON.parse</C> fonksiyonuyla ayrıştırılır, bu yüzden geçersiz
          girdi ayrıştırıcının kendi mesajını gösterir. Örneğin tek tırnaklar, Chromium tabanlı
          tarayıcılarda şunu verir:
        </P>
        <Pre label="Hata">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          JSON ayrıştırılamıyorsa önce{" "}
          <ToolLink id="json-formatter" locale="tr">
            JSON biçimlendirici
          </ToolLink>{" "}
          ile düzeltin. Boş bir JSON alanı <strong>Lütfen JSON verisi girin</strong>, boş bir yol
          ise <strong>Lütfen bir yol ifadesi girin</strong> mesajını gösterir. <C>$.missing</C>{" "}
          gibi hiçbir şeye işaret etmeyen geçerli bir yol hata değildir:{" "}
          <strong>0 eşleşme bulundu</strong> gösterir. Özellik adları büyük/küçük harfe duyarlıdır,
          bu yüzden <C>$.Store</C> örnekte hiçbir şey bulmaz.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Ayrıştırma ve yol değerlendirme tarayıcınızda çalışır. Araç JSON&apos;unuzla hiçbir ağ
          isteği yapmaz ve onu saklamaz; bu yüzden token&apos;lar, kullanıcı kayıtları veya dahili
          tanımlayıcılar içeren API yanıtları cihazınızda kalır.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Bir nesne dizisini satırlar ve sütunlar olarak görmek için{" "}
          <ToolLink id="json-to-table" locale="tr">
            JSON&apos;dan tabloya
          </ToolLink>{" "}
          aracını kullanın. Çıkarılan veriyi{" "}
          <ToolLink id="json-yaml" locale="tr">
            JSON&apos;dan YAML&apos;a
          </ToolLink>{" "}
          veya{" "}
          <ToolLink id="csv-json" locale="tr">
            CSV&apos;den JSON&apos;a
          </ToolLink>{" "}
          dönüştürün ya da iki yanıtı{" "}
          <ToolLink id="text-comparer" locale="tr">
            metin karşılaştırıcı
          </ToolLink>{" "}
          ile karşılaştırın. Kontrat metadata&apos;sı için{" "}
          <ToolLink id="nft-metadata-validator" locale="tr">
            NFT metadata doğrulayıcı
          </ToolLink>{" "}
          pazar yerlerinin okuduğu alanları kontrol eder.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSON'dan bir değer almak için JSONPath'i nasıl kullanırım?",
      answer:
        "JSON'u yapıştırın, $.store.books[0].title gibi bir yol girin ve Değerleri çıkar'a basın. Araç eşleşme sayısını ve eşleşen değerleri biçimlendirilmiş JSON olarak gösterir.",
    },
    {
      question: "JSONPath'te $.. ne anlama gelir?",
      answer:
        "İki nokta özyinelemeli iniştir: $..price, belgenin herhangi bir derinliğindeki her price özelliğini bulur. Örnek belgede önce üç kitap fiyatını, ardından bisikletinkini listeler.",
    },
    {
      question: "Bu araç JSONPath filtre ifadelerini destekliyor mu?",
      answer:
        "Evet. Filtreler RFC 9535'i izler: $.store.books[?@.price < 10].title, Dune ve Neuromancer'ı döndürür; parantezli eski [?(@.price < 10)] biçimi de çalışır. length, count, match, search ve value standart fonksiyonları kullanılabilir. Geçersiz filtreler boş sonuç yerine bir hata gösterir.",
    },
    {
      question: "Yola $ ile başlamam gerekiyor mu?",
      answer:
        "Hayır. Baştaki $ isteğe bağlıdır, bu yüzden store.bicycle.color ve $.store.bicycle.color aynı sonucu verir.",
    },
    {
      question: "JSON'um bir sunucuya gönderiliyor mu?",
      answer: "Hayır. JSON tarayıcınızda ayrıştırılır ve sorgulanır; yüklenmez veya saklanmaz.",
    },
  ],
};
