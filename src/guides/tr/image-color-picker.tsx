import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "Görsel renk seçici: bir görselden HEX ve RGB alın",
  features: [
    "Rengini okumak için görselin herhangi bir noktasına tıklayın",
    "Seçilen renk HEX, RGB ve HSL olarak",
    "Benzer tonlar gruplanmış ve saydamlık atlanmış şekilde en fazla 5 baskın renk çıkarma",
    "Her değeri tek tıkla kopyalama",
    "Tarayıcınızda okunan ve asla yüklenmeyen, 5MB'a kadar görseller",
  ],
  body: (
    <>
      <Section title="Bir görselden renk seçin">
        <List ordered>
          <Item>
            <strong>Görsel seç</strong> altında cihazınızdan bir ekran görüntüsü, logo, fotoğraf
            veya mockup seçin. Tarayıcınızın gösterebildiği her görsel türü 5MB&apos;a kadar
            çalışır.
          </Item>
          <Item>
            Görsel, artı işareti biçiminde bir imleçle{" "}
            <strong>Renk seçmek için görsele tıklayın</strong> altında görünür. İstediğiniz noktaya
            tıklayın.
          </Item>
          <Item>
            <strong>Seçilen renk</strong>, bir renk örneğini ve rengi <strong>HEX</strong>,{" "}
            <strong>RGB</strong> ve <strong>HSL</strong> olarak, her biri bir kopyalama düğmesiyle
            gösterir. Değiştirmek için herhangi bir yere yeniden tıklayın.
          </Item>
        </List>
        <P>
          Kırmızısı 98, yeşili 126 ve mavisi 234 olan bir piksel şöyle okunur:
        </P>
        <Pre label="Seçilen renk">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          Görsel olmayan bir dosya <strong>Lütfen geçerli bir görsel dosyası seçin</strong>, sınırı
          aşan bir dosya ise <strong>Görsel boyutu 5MB&apos;tan küçük olmalıdır</strong> mesajını
          gösterir. <strong>Sıfırla</strong> görseli ve tüm sonuçları kaldırır.
        </P>
      </Section>

      <Section title="Seçici bir pikseli nasıl okur">
        <P>
          Görsel tam çözünürlükte gizli bir canvas&apos;a çizilir ve araç tek bir pikseli
          canvas&apos;ın{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          API&apos;siyle okur. Tıkladığınız konum, görüntülenen boyuttan görselin gerçek boyutuna
          ölçeklenir; böylece ekranda daha küçük gösterilen büyük bir görsel de imlecinizin
          altındaki pikseli verir.
        </P>
        <P>
          Ortalama almadan tam olarak bir piksel okur. Bu, logolardaki, arayüz ekran
          görüntülerindeki ve simgelerdeki düz renkler için kesin sonuç verir; ancak fotoğraflarda
          ve JPEG dosyalarında komşu pikseller gürültü ve sıkıştırma nedeniyle çoğu zaman birkaç
          adım farklıdır. Bölgedeki birkaç noktaya tıklayıp karşılaştırın ya da daha geniş bir
          bakış için aşağıdaki baskın renkleri kullanın.
        </P>
      </Section>

      <Section title="Baskın renkleri çıkarın">
        <P>
          Görselin tamamındaki en sık görülen renklerden en fazla beşini, en sık görülen başta
          olmak üzere <strong>Baskın renkler</strong> altında listelemek için{" "}
          <strong>Baskın renkleri çıkar</strong> düğmesine basın. Her girdi bir renk örneği, HEX
          ve RGB değerleri ve HEX kodunu kopyalayan bir kopyalama düğmesi gösterir.
        </P>
        <P>Listenin nasıl oluşturulduğunu bilmek, onu doğru okumanıza yardımcı olur:</P>
        <Table
          caption="Baskın renkler nasıl hesaplanır"
          head={["Adım", "Sonuç için anlamı"]}
          rows={[
            [
              "250.000 piksele kadar olan görsellerde her piksel okunur",
              "Daha büyük görseller düzenli bir ızgara üzerinden okunur, örneğin 1000×1000'de her iki yönde de her 2. piksel; böylece sonuç hızlı kalır",
            ],
            [
              "Büyük ölçüde saydam pikseller atlanır",
              <span key="t">
                Alfa değeri 128&apos;in (255 üzerinden) altında olan pikseller sayılmaz, böylece
                bir logonun saydam arka planı siyah olarak görünmez. Görünür pikseli olmayan bir
                görsel{" "}
                <strong>
                  Görselde görünür piksel yok: tamamen veya neredeyse tamamen saydam.
                </strong>{" "}
                mesajını gösterir
              </span>,
            ],
            [
              "Benzer tonlar gruplanır",
              <span key="e">
                RGB&apos;de birbirine 24 mesafe içinde olan renkler tek renk sayılır ve ortalamaları
                gösterilir. Bu yüzden gürültü, kenar yumuşatma (anti-aliasing) ve JPEG artefaktları
                tek bir rengi birbirine çok yakın kopyalara bölmez
              </span>,
            ],
          ]}
        />
        <P>
          Örneğin 50 saydam piksel, 30 adet <C>#627EEA</C>, kenar yumuşatma tonu olan 10 adet{" "}
          <C>#637EEA</C>, 6 adet <C>#FF5733</C> ve 4 beyaz piksel içeren 10×10&apos;luk bir logo,{" "}
          <C>#627EEA</C>, <C>#FF5733</C> ve <C>#FFFFFF</C> renklerini bu sırayla listeler. İki
          mavi tek bir girdide birleşir ve saydam alan dışarıda bırakılır.
        </P>
        <P>
          Gruplanan renkler ortalama olduğundan, bir girdi tek tek piksellerin hiçbirinden bir iki
          adım farklı olabilir. Kesin marka renkleri için ana adayları bulmak üzere baskın renk
          listesini kullanın, ardından kesin değeri okumak için o bölgeye tıklayın. Tarayıcı
          görselin piksellerini okuyamazsa araç{" "}
          <strong>
            Tarayıcınız görselin piksellerini okuyamadı. Tekrar deneyin veya başka bir tarayıcı
            kullanın.
          </strong>{" "}
          mesajını gösterir.
        </P>
      </Section>

      <Section title="HEX, RGB ve HSL">
        <P>
          Üç çıktı da aynı sRGB rengini tanımlar. HEX kırmızı, yeşil ve maviyi ikişer onaltılık
          basamakla yazar, RGB bunları 0 ile 255 arasında yazar, HSL ise tam sayılara yuvarlanmış
          ton açısını, doygunluğu ve açıklığı verir. Üçü de doğrudan CSS&apos;e yazılabilir;{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>&apos;te
          tanımlanmışlardır. Seçilen pikselin alfa değeri raporlanmaz.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Görsel tarayıcının FileReader&apos;ı ile yüklenir ve sayfadaki bir canvas üzerinde analiz
          edilir. Hiçbir şey yüklenmez ve hiçbir şey saklanmaz; böylece yayımlanmamış tasarımlar
          ve gizli veri içeren ekran görüntüleri cihazınızda kalır.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Seçilen HEX&apos;i HSV&apos;ye çevirmek veya başka bir biçimi kontrol etmek için{" "}
            <ToolLink id="color-converter" locale="tr">renk dönüştürücüyü</ToolLink> kullanın.
          </Item>
          <Item>
            Seçilen bir temel renkten tam bir paleti{" "}
            <ToolLink id="color-palette-generator" locale="tr">renk paleti üreticisiyle</ToolLink>,
            bir CSS arka planını ise{" "}
            <ToolLink id="gradient-generator" locale="tr">gradyan üreticisiyle</ToolLink>{" "}
            oluşturun.
          </Item>
          <Item>
            Görselin kendisini{" "}
            <ToolLink id="image-base64" locale="tr">görselden Base64&apos;e</ToolLink> ile HTML veya
            CSS&apos;e gömün.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir görseldeki rengin HEX kodunu nasıl alırım?",
      answer:
        "Görsel seç altında görseli seçin ve istediğiniz noktaya tıklayın. Seçilen renk paneli, her biri bir kopyalama düğmesiyle birlikte HEX, RGB ve HSL değerlerini gösterir.",
    },
    {
      question: "Görselim yükleniyor mu?",
      answer:
        "Hayır. Görsel tarayıcının FileReader'ı ile okunur ve sayfadaki bir canvas üzerinde analiz edilir. Araç hiçbir ağ isteği yapmaz ve hiçbir şey saklamaz.",
    },
    {
      question: "Yakın noktalara tıkladığımda neden biraz farklı renkler alıyorum?",
      answer:
        "Seçici ortalama almadan tam olarak bir piksel okur. Fotoğraflarda ve JPEG dosyalarında gürültü ve sıkıştırma artefaktları bulunur, bu yüzden komşu pikseller birkaç adım farklı olabilir. Logolar ve arayüz ekran görüntüleri gibi düz grafikler tutarlı değerler verir.",
    },
    {
      question: "Saydam bir arka plan baskın renk sayılır mı?",
      answer:
        "Hayır. Alfa değeri 255 üzerinden 128'in altında olan pikseller atlanır, bu yüzden bir logonun etrafındaki saydam alan siyah veya beyaz olarak listelenmez. Yalnızca görünür renkler sayılır.",
    },
  ],
};
