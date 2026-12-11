import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Favicon üretici: metin ve emoji favicon'ları PNG olarak",
  features: [
    "Bir veya iki harften ya da bir emojiden favicon",
    "Harf, emoji ve renk hazır ayarları",
    "Özel arka plan ve metin renkleri, yazı tipi ailesi, yazı tipi boyutu ve köşe yuvarlaklığı",
    "64, 32 ve 16 piksellik boyutlarda ve bir tarayıcı sekmesinde önizleme",
    "16, 32, 48, 64, 128, 180, 192 ve 512 piksel PNG indirmeleri",
    "128px simgenin Base64 data URL'i ve yapıştırmaya hazır bir link etiketi",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Metinden veya emojiden favicon oluşturun">
        <P>
          <strong>Metin veya emoji</strong> alanına bir veya iki karakter yazın ya da{" "}
          <strong>Harf hazır ayarları</strong> (B, A, X, N, S, D) veya{" "}
          <strong>Emoji hazır ayarları</strong> arasından birini seçin.{" "}
          <strong>Renk hazır ayarları</strong> altındaki bir renk örneği, arka plan ve metin
          rengini birlikte ayarlar; <strong>Arka plan rengi</strong> ve{" "}
          <strong>Metin rengi</strong> ise bunları bir renk seçiciyle ya da HEX koduyla tek tek
          ayarlar. Ardından bir <strong>Yazı tipi ailesi</strong>, bir{" "}
          <strong>Yazı tipi boyutu</strong> ve köşeler için bir <strong>Kenar yuvarlaklığı</strong>{" "}
          seçin.
        </P>
        <P>
          <strong>Önizleme</strong>, simgeyi 64, 32 ve 16 pikselde, temsili bir tarayıcı
          sekmesinin yanında gösterir; iki harfin 16px&apos;te hâlâ okunabilir olup olmadığını
          burada anlarsınız. <strong>İndir</strong> altındaki her boyut düğmesi, boyutuna göre
          adlandırılmış bir PNG kaydeder, örneğin <C>favicon-32x32.png</C>.
        </P>
      </Section>

      <Section title="Simge nasıl çizilir">
        <P>
          Araç simgeyi tarayıcının{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext> API&apos;siyle
          çizer: önce arka plan renginde köşeleri yuvarlatılmış bir kare, ardından üstüne
          ortalanmış metin. Önizleme ve <strong>Base64 data URL</strong>, 128 x 128 piksellik bir
          canvas&apos;tan gelir. Her indirme düğmesi önizlemeyi yeniden boyutlandırmak yerine
          simgeyi kendi boyutunda yeniden çizer, bu yüzden 512px&apos;lik bir simge de keskin
          kalır.
        </P>
        <Table
          caption="Favicon ayarları ve nasıl ölçeklendikleri"
          head={["Ayar", "Aralık", "Etkisi"]}
          rows={[
            [
              "Yazı tipi boyutu",
              "24 ile 96px arası",
              "128px'lik canvas üzerinde ölçülür ve simgeyle birlikte ölçeklenir: 32x32 indirmede 64px, 16px olur",
            ],
            [
              "Kenar yuvarlaklığı",
              "%0 ile %100 arası",
              "Simge genişliğinin yarısına oranla: %20, 128px'te 12.8px, 32px'te 3.2px köşe verir",
            ],
          ]}
        />
        <P>
          %100&apos;de köşeler her kenarın ortasında birleşir ve simge bir daireye yakın olur ama
          tam olarak daire olmaz, çünkü köşeler dairesel yaylar yerine eğriler olarak çizilir.
          Yuvarlatılan köşeler PNG&apos;de saydamdır.
        </P>
      </Section>

      <Section title="Hangi boyutları indirmelisiniz">
        <Table
          caption="Yaygın favicon boyutları ve kullanım alanları"
          head={["Boyut", "Tipik kullanım"]}
          rows={[
            ["16x16, 32x32, 48x48", "Normal ve yüksek piksel yoğunluğunda tarayıcı sekmeleri, yer imleri ve adres çubuğu"],
            ["180x180", "iOS ana ekranları için Apple touch icon"],
            ["192x192, 512x512", "Android ve yüklenmiş web uygulamaları için web uygulaması manifestinde listelenen simgeler"],
            ["64x64, 128x128", "Sayfa içinde daha büyük kullanım ya da başka araçlar için kaynak"],
          ]}
        />
        <P>
          Tarayıcılar simgeyi sayfanızın head bölümündeki <C>link</C> öğelerinden seçer.{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            HTML standardındaki rel=&quot;icon&quot;
          </Ext>{" "}
          birden fazla boyut listelemenize izin verir;{" "}
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">web uygulaması manifestinin</Ext>{" "}
          de kendi simge listesi vardır. İndirilen dosyalar sitenizin kök dizinindeyken tipik bir
          head bölümü şöyle görünür:
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS ana ekran simgelerini kendisi yuvarlatır, bu yüzden 180x180 dosyasını indirmeden
          önce Kenar yuvarlaklığı&apos;nı 0 yapın. Araç yalnızca PNG üretir; <C>.ico</C> dosyası,
          SVG simge ya da manifest dosyası oluşturmaz.
        </P>
      </Section>

      <Section title="Link etiketi ve data URL alanları">
        <P>
          <strong>HTML link etiketi</strong> alanı, data URL&apos;in tamamını içeren eksiksiz bir
          etiketi{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C> biçiminde
          tutar. Bunu sayfanızın head bölümüne kopyaladığınızda simge hiçbir dosyaya gerek
          kalmadan çalışır. <strong>Base64 data URL</strong> alanı ise aynı data URL&apos;i tek
          başına tutar.
        </P>
        <P>
          Bir data URL 128px&apos;lik PNG&apos;yi HTML&apos;inize gömer, böylece simge ek bir
          istek gerektirmez. Bunun bedeli, tarayıcıların ayrıca önbelleğe alamadığı daha uzun bir
          HTML dosyasıdır; bu, prototipler ve dahili araçlar için sorun değildir ama herkese açık
          bir site için genellikle bir dosyadan daha kötüdür. Mevcut bir görseli data URL&apos;e
          dönüştürmek için{" "}
          <ToolLink id="image-base64" locale="tr">görselden Base64&apos;e dönüştürücüyü</ToolLink>{" "}
          kullanın.
        </P>
      </Section>

      <Section title="Sık karşılaşılan tuzaklar">
        <List>
          <Item>
            <strong>Emojiler başka sistemlerde farklı görünür.</strong> Emoji, işletim
            sisteminizin emoji yazı tipiyle çizilir; bu yüzden indirilen PNG, gördüğünüz emojinin
            Apple, Windows veya Google tasarımını gösterir. Sitenizi ziyaret eden herkes de aynı
            görseli görür.
          </Item>
          <Item>
            <strong>Yazı tiplerinin yüklü olması gerekir.</strong> Canvas yalnızca cihazınızdaki
            yazı tiplerini kullanabilir. Listelenen yazı tiplerinden biri eksikse tarayıcı hiçbir
            uyarı vermeden başka bir yazı tipine geçer, bu yüzden indirmeden önce önizlemeyi
            kontrol edin.
          </Item>
          <Item>
            <strong>En fazla iki karakter.</strong> Alan, gördüğünüz haliyle iki karakter tutar.
            Bayrak, ten rengi varyantı ya da aile emojisi gibi birden fazla kod noktasından oluşan
            bir emoji tek karakter sayılır; böylece bunlardan ikisini ya da bir harfle bir emojiyi
            birleştirebilirsiniz. Daha fazlasını yazarsanız veya yapıştırırsanız yalnızca ilk ikisi
            kalır.
          </Item>
          <Item>
            <strong>16px&apos;te düşük kontrast.</strong> İnce yazı tipleri ve birbirine yakın
            renkler sekmede birbirine karışır. Küçük boyutlarda en iyi kalın harfler ve güçlü
            kontrastlı renkler dayanır.
          </Item>
        </List>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Marka renklerini{" "}
          <ToolLink id="color-palette-generator" locale="tr">renk paleti üreticisiyle</ToolLink>{" "}
          seçin ya da bir renk kodunu{" "}
          <ToolLink id="color-converter" locale="tr">renk dönüştürücüyle</ToolLink> dönüştürün.
          Logonuz bir SVG ise önce onu{" "}
          <ToolLink id="svg-viewer" locale="tr">SVG görüntüleyiciyle</ToolLink> inceleyin.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Simge tarayıcınızdaki bir canvas üzerine çizilir ve indirmeler bu canvas&apos;tan yerel
          olarak oluşturulur. Araç hiçbir ağ isteği yapmaz ve hiçbir şey yüklemez.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir harften veya emojiden nasıl favicon yaparım?",
      answer:
        "Metin veya emoji alanına en fazla iki karakter yazın ya da bir harf veya emoji hazır ayarı seçin, ardından renkleri, yazı tipini, yazı tipi boyutunu ve kenar yuvarlaklığını belirleyin. Bayraklar, ten rengi varyantları ve birden fazla parçadan oluşan diğer emojiler tek karakter sayılır. İhtiyacınız olan boyutları PNG dosyası olarak indirin.",
    },
    {
      question: "Hangi favicon boyutlarına ihtiyacım var?",
      answer:
        "Genellikle tarayıcı sekmeleri için 16x16 ve 32x32, Apple touch icon için 180x180, web uygulaması manifesti için de 192x192 ve 512x512. Araç bunların hepsini PNG dosyası olarak indirir.",
    },
    {
      question: "HTML link etiketini doğrudan kopyalayabilir miyim?",
      answer:
        "Evet. HTML link etiketi alanı 128px simgenin data URL'inin tamamını içerir, böylece etiketi olduğu gibi sayfanızın head bölümüne yapıştırabilirsiniz. Herkese açık bir site için indirilen PNG dosyalarına bağlantı vermek genellikle daha iyidir, çünkü tarayıcılar bunları önbelleğe alabilir.",
    },
    {
      question: "Favicon üretici .ico dosyası oluşturuyor mu?",
      answer:
        "Hayır. Yalnızca PNG dosyaları oluşturur. Güncel tüm tarayıcılar PNG favicon'ları link rel=\"icon\" etiketiyle kabul eder.",
    },
    {
      question: "Favicon'um herhangi bir yere yükleniyor mu?",
      answer:
        "Hayır. Simge tarayıcınızdaki bir canvas üzerine çizilir ve PNG dosyaları cihazınızda oluşturulur.",
    },
  ],
};
