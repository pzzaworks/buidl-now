import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Görselden Base64'e: bir görseli data URL'ye dönüştürün",
  features: [
    "PNG, JPG, GIF, SVG, WebP ve diğer görsel dosyalarını Base64 data URL'ye dönüştürme",
    "Görsel önizlemesi",
    "Orijinal ve kodlanmış boyut yan yana",
    "Data URL'yi tek tıkla kopyalama",
    "5MB'a kadar dosyalar",
    "Dosya tarayıcınızda okunur, asla yüklenmez",
  ],
  body: (
    <>
      <Section title="Bir görseli Base64'e dönüştürün">
        <P>
          <strong>Görsel seç</strong> altında cihazınızdan bir dosya seçin. Araç dosyayı hemen
          okur ve bir <strong>Görsel önizlemesi</strong>, dosyanın{" "}
          <strong>Orijinal boyut</strong> değerini, sonucun <strong>Kodlanmış boyut</strong>{" "}
          değerini ve kopyalama düğmesiyle birlikte tam <strong>Base64 data URL</strong>{" "}
          değerini gösterir. <strong>Sıfırla</strong> her şeyi temizler, böylece başka bir dosya
          seçebilirsiniz.
        </P>
        <P>
          Dosya seçici, tarayıcınızın tanıdığı PNG, JPEG, GIF, SVG ve WebP dahil her görsel
          türünü 5MB&apos;a kadar kabul eder. Görsel olmayan bir dosya{" "}
          <strong>Lütfen geçerli bir görsel dosyası seçin</strong>, daha büyük bir dosya ise{" "}
          <strong>Görsel boyutu 5MB&apos;tan küçük olmalıdır</strong> mesajını gösterir.
        </P>
        <P>70 baytlık, 1×1 piksellik bir PNG şu 118 karakterlik data URL&apos;yi verir:</P>
        <Pre label="Base64 data URL">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="Data URL nedir">
        <P>
          Bir data URL, bir dosyayı işaret etmek yerine dosyanın kendisini URL&apos;nin içinde
          taşır. Biçim <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext>&apos;de
          tanımlanmıştır:
        </P>
        <Pre label="Data URL yapısı">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          Medya türü, tarayıcının okuduğu dosyadan gelir; örneğin <C>image/png</C>,{" "}
          <C>image/jpeg</C> veya <C>image/svg+xml</C>. Veri ise dosyanın baytlarının{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>&apos;deki standart
          Base64 karşılığıdır: her 3 bayt, <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> ve{" "}
          <C>/</C> karakterlerinden 4 karaktere dönüşür ve sona <C>=</C> dolgusu eklenir. Çıktı
          tarayıcının{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>{" "}
          yönteminden gelir; bu yüzden baytlar olduğu gibi kodlanır, görsel yeniden
          boyutlandırılmaz veya yeniden sıkıştırılmaz.
        </P>
      </Section>

      <Section title="Kodlanmış görsel ne kadar büyür">
        <P>
          Base64 veriyi yaklaşık üçte bir oranında büyütür, çünkü 3 bayt 4 karaktere dönüşür.{" "}
          <strong>Kodlanmış boyut</strong>, <C>data:image/png;base64,</C> öneki dahil tüm data
          URL&apos;nin karakterlerini sayar. Boyutlarda KB başına 1024 bayt kullanılır.
        </P>
        <Table
          caption="Orijinal ve kodlanmış boyutlar"
          head={["Dosya", "Orijinal boyut", "Kodlanmış boyut", "Nottaki büyüme"]}
          rows={[
            ["1×1 PNG", "70 bayt", "118 bayt", "%69"],
            ["Küçük SVG simgesi", "110 bayt", "174 bayt", "%58"],
            ["30.000 baytlık PNG", "29.3 KB", "39.08 KB", "%33"],
          ]}
        />
        <P>
          Data URL&apos;nin altındaki bir not, dosyanız için büyüme oranını verir; örneğin{" "}
          <strong>
            Not: data URL, orijinal dosyadan %33 daha büyük. Base64 her dosyaya yaklaşık %33
            ekler, bu yüzden büyük görsellerde dosyaya doğrudan bağlantı vermeyi düşünün.
          </strong>{" "}
          Çok küçük dosyalarda bu oran daha yüksektir, çünkü <C>data:image/png;base64,</C> öneki
          ve dolgu sonucun büyük bir bölümünü oluşturur.
        </P>
      </Section>

      <Section title="Bir görsel ne zaman satır içine gömülmeli">
        <P>
          Satır içine gömmek bir HTTP isteğinden tasarruf sağlar ve dosyayı kendi kendine yeterli
          tutar. URL&apos;yi, URL beklenen her yere yapıştırın:
        </P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>Uygun kullanımlar:</strong> küçük simgeler ve yer tutucular, HTML
            e-postalarındaki veya tek dosyalık raporlardaki görseller, test fixture&apos;ları ve{" "}
            <C>image</C> alanının çoğu zaman bir <C>data:image/svg+xml;base64,</C> URL&apos;si
            tuttuğu zincir üstü NFT metadata&apos;sı.
          </Item>
          <Item>
            <strong>Uygun olmayan kullanımlar:</strong> büyük fotoğraflar ve birçok sayfada
            kullanılan görseller. Satır içine gömülmüş bir görsel tek başına önbelleğe alınamaz,
            onu içeren her sayfa veya stil dosyasıyla yeniden indirilir ve ayrıştırılacak HTML ya
            da CSS&apos;i büyütür.
          </Item>
          <Item>
            <strong>SVG:</strong> araç SVG&apos;yi diğer dosyalar gibi Base64 ile kodlar. SVG metin
            olduğu için CSS&apos;te bunun yerine URL kodlaması da kullanabilirsiniz; bu çoğu zaman
            daha küçük sonuç verir.
          </Item>
        </List>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Dosya tarayıcının FileReader API&apos;siyle okunur ve cihazınızdan hiç çıkmaz: araç
          yükleme veya ağ isteği yapmaz ve hiçbir şey saklamaz. Bu da onu, kullandığınız cihaza
          güvendiğiniz sürece ekran görüntüleri ve henüz yayımlanmamış tasarımlar için uygun
          kılar.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Base64 metni <ToolLink id="base64-text" locale="tr">Base64&apos;ten metne</ToolLink>{" "}
            aracıyla kodlayın veya çözün.
          </Item>
          <Item>
            SVG işaretlemesini{" "}
            <ToolLink id="svg-viewer" locale="tr">SVG görüntüleyici</ToolLink> ile önizleyip
            inceleyin ya da{" "}
            <ToolLink id="favicon-generator" locale="tr">favicon üretici</ToolLink> ile simge
            boyutları oluşturun.
          </Item>
          <Item>
            Data URL&apos;yi NFT metadata&apos;nızın <C>image</C> alanına koyun, metadata&apos;yı{" "}
            <ToolLink id="token-uri-generator" locale="tr">token URI üretici</ToolLink> ile bir
            token URI&apos;ye dönüştürün ve <C>data:</C> görsel URL&apos;lerini kabul eden{" "}
            <ToolLink id="nft-metadata-validator" locale="tr">NFT metadata doğrulayıcı</ToolLink>{" "}
            ile kontrol edin.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir görseli Base64'e nasıl dönüştürürüm?",
      answer:
        "Dosyayı Görsel seç altında seçin. Araç onu tarayıcınızda okur ve kopyalanmaya hazır Base64 data URL değerini bir önizleme, orijinal ve kodlanmış boyutlarla birlikte gösterir.",
    },
    {
      question: "Görselim bir sunucuya yükleniyor mu?",
      answer:
        "Hayır. Görsel tarayıcının FileReader API'siyle okunur ve cihazınızda kodlanır. Araç hiçbir ağ isteği yapmaz ve dosyayı saklamaz.",
    },
    {
      question: "Base64 sürümü neden görselden daha büyük?",
      answer:
        "Base64 her 3 baytı 4 metin karakterine dönüştürür; bu yüzden veri yaklaşık üçte bir oranında büyür, buna bir de data:image/...;base64, öneki eklenir. 30.000 baytlık bir dosya 40.022 karakterlik bir data URL'ye dönüşür.",
    },
    {
      question: "Base64 görseli HTML veya CSS'te nasıl kullanırım?",
      answer:
        "Data URL'nin tamamını URL gelen her yerde kullanın: bir img etiketinin src değeri olarak ya da CSS background-image içinde url(\"...\") içinde. Satır içine gömülen görseller ayrı olarak önbelleğe alınamadığı için bunu küçük görsellerle sınırlı tutun.",
    },
  ],
};
