import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SVG görüntüleyici: SVG kodunu çevrimiçi önizleyin",
  features: [
    "Yapıştırılan SVG işaretlemesinin canlı önizlemesi",
    "Ayarlanabilir önizleme genişliği ve yüksekliği",
    "Satır numaralı, sözdizimi vurgulamalı kod görünümü",
    "Karakter cinsinden kod uzunluğu ve KB cinsinden dosya boyutu",
    "Güvenli önizleme: SVG bir görsel olarak gösterilir, bu yüzden betikler çalışmaz",
    "Başlangıç için örnek SVG",
  ],
  body: (
    <>
      <Section title="SVG kodunu önizleyin">
        <P>
          SVG işaretlemesini <strong>SVG kodu</strong> alanına yapıştırın. Metin bir{" "}
          <C>{"<svg"}</C> etiketi içerdiği anda araç şunları gösterir:
        </P>
        <List>
          <Item>
            <strong>SVG önizlemesi</strong>: en boy oranı korunarak{" "}
            <strong>Önizleme genişliği (px)</strong> ve <strong>Önizleme yüksekliği (px)</strong>{" "}
            ile belirlenen kutuya (varsayılan olarak 300&apos;e 300) sığacak şekilde ölçeklenen
            çizim;
          </Item>
          <Item>
            kodun satır numaralı, sözdizimi vurgulamalı bir kopyası ve bir kopyalama düğmesi;
          </Item>
          <Item>
            karakter cinsinden <strong>Kod uzunluğu</strong> ve UTF-8 bayt olarak ölçülen, KB
            cinsinden <strong>Dosya boyutu</strong>.
          </Item>
        </List>
        <P>
          <strong>Örnek SVG yükle</strong>, aracı denemeniz için küçük bir gülen yüz yükler: 351
          karakter, 0.34 KB olarak gösterilir. <strong>Sıfırla</strong> kodu temizler ve önizleme
          boyutunu 300&apos;e 300&apos;e geri döndürür.
        </P>
        <P>
          Alan yalnızca boşluk içeriyorsa araç sizden SVG kodu girmenizi ister. Bir{" "}
          <C>{"<svg>"}</C> etiketi yoksa önizleme yerine{" "}
          <strong>Geçersiz SVG: &lt;svg&gt; etiketi içermelidir</strong> gösterir. SVG, etiket
          adlarının büyük/küçük harfe duyarlı olduğu bir XML&apos;dir; bu yüzden büyük harfli bir{" "}
          <C>{"<SVG>"}</C> veya <C>{"<Svg>"}</C> çizilmez: bunlar için araç{" "}
          <strong>
            Geçersiz SVG: etiket adları büyük/küçük harfe duyarlıdır, bu yüzden &lt;svg&gt;
            etiketini küçük harfle yazın
          </strong>{" "}
          der.
        </P>
      </Section>

      <Section title="Önizleme neden bir görsel">
        <P>
          Önizleme, işaretleme sayfaya eklenerek değil, bir <C>{"<img>"}</C> etiketinin bir SVG
          dosyasını çizdiği şekilde çizilir. Tarayıcılar, görsel olarak kullanılan SVG&apos;ye katı
          kurallar uygular:
        </P>
        <List>
          <Item>
            <C>{"<script>"}</C> öğeleri ve <C>onload</C> gibi olay işleyicileri çalışmaz; bu yüzden
            yapıştırılan bir dosya bu sitenin içinde işlem yapamaz.
          </Item>
          <Item>
            Harici kaynaklar yüklenmez: URL ile başvurulan görseller, yazı tipleri ve stil sayfaları
            boş kalır. Görünmeleri gerekiyorsa onları data URL olarak gömün.
          </Item>
          <Item>
            Dosyanın içinde SMIL veya CSS ile yazılmış animasyonlar yine de oynatılır.
          </Item>
        </List>
        <P>
          Bu da bilinmeyen kaynaklardan gelen SVG dosyalarını burada açmayı güvenli kılar. Ayrıca
          önizlemenin, dosyanın bir web sayfasında <C>{"<img>"}</C> veya CSS{" "}
          <C>background-image</C> ile nasıl görüneceğiyle eşleştiği anlamına gelir. SVG&apos;de,
          HTML içindeki satır içi SVG&apos;nin ihtiyaç duymadığı <C>xmlns</C> özniteliği yoksa araç,
          tarayıcının onu yine de SVG olarak okuyabilmesi için önizlemeye{" "}
          <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C> ekler. Kodunuz değiştirilmez.
        </P>
      </Section>

      <Section title="Önizleme boş kaldığında veya yanlış göründüğünde">
        <List>
          <Item>
            <strong>Bozuk XML.</strong> Araç yalnızca <C>{"<svg"}</C> etiketini kontrol eder;
            işaretlemeyi ayrıştırmaz. Kapatılmamış bir etiket, escape edilmemiş bir{" "}
            <C>&amp;</C> veya başıboş bir tırnak, görselin tamamının çizilememesine yol açar.
          </Item>
          <Item>
            <strong>viewBox yok.</strong> <C>viewBox</C> olmadan bir SVG içeriğini önizleme
            kutusuna göre ölçekleyemez; bu yüzden çizim kendi boyutunda görünür veya kesilir.
            Koordinat sistemine uyan bir <C>viewBox</C> ekleyin; örneğin 24 piksellik bir simge için{" "}
            <C>viewBox=&quot;0 0 24 24&quot;</C>.
          </Item>
          <Item>
            <strong>viewBox dışında çizim.</strong> Koordinatları <C>viewBox</C> dışına düşen
            şekiller kırpılır.
          </Item>
          <Item>
            <strong>currentColor dolguları.</strong> <C>fill=&quot;currentColor&quot;</C> kullanan
            simgeler rengini çevredeki metinden alır; bir görselin ise çevresinde metin yoktur, bu
            yüzden siyah olarak çizilirler.
          </Item>
        </List>
        <Pre label="Minimal, geçerli bir SVG">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          Öğeler ve öznitelikler{" "}
          <Ext href="https://www.w3.org/TR/SVG2/">SVG 2 spesifikasyonunda</Ext> tanımlanır;{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            MDN&apos;deki viewBox referansı
          </Ext>{" "}
          koordinat sistemini açıklar.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Önizleme, tarayıcınızda bir data URL&apos;den oluşturulur. SVG yüklenmez, saklanmaz ve
          paylaşım bağlantısı yoktur; bu yüzden şirket içi simgeler ve yayımlanmamış çizimler
          makinenizde kalır.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Bir görsel dosyasını data URL&apos;ye dönüştürmek için{" "}
            <ToolLink id="image-base64" locale="tr">
              Görselden Base64&apos;e
            </ToolLink>
            .
          </Item>
          <Item>
            Site simgeleri oluşturmak için{" "}
            <ToolLink id="favicon-generator" locale="tr">
              Favicon Oluşturucu
            </ToolLink>
            .
          </Item>
          <Item>
            SVG işaretlemesini girintilemek ve iyi biçimli (well-formed) olup olmadığını kontrol
            etmek için{" "}
            <ToolLink id="xml-formatter" locale="tr">
              XML Biçimlendirici
            </ToolLink>
            .
          </Item>
          <Item>
            Dolgu (fill) ve çizgi (stroke) renkleri için{" "}
            <ToolLink id="color-converter" locale="tr">
              Renk Dönüştürücü
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "SVG kodunu nasıl önizlerim?",
      answer:
        "SVG işaretlemesini SVG kodu alanına yapıştırın. Önizleme, metin bir <svg> etiketi içerdiği anda kodun vurgulanmış bir kopyası ve boyutuyla birlikte görünür.",
    },
    {
      question: "Bilinmeyen bir kaynaktan gelen SVG'yi burada açmak güvenli mi?",
      answer:
        "Evet. Önizleme bir görsel olarak çizilir ve tarayıcılar SVG görsellerinde betikleri veya olay işleyicilerini çalıştırmaz, harici kaynakları da yüklemez. Dosya ayrıca hiçbir yere yüklenmez.",
    },
    {
      question: "SVG'm neden görünmüyor?",
      answer:
        "Yaygın nedenler; kapatılmamış bir etiket veya escape edilmemiş bir ve işareti (&) gibi bozuk XML, eksik bir <svg> etiketi ya da çizimin önizleme kutusuna göre ölçeklenmesini engelleyen eksik bir viewBox'tır.",
    },
    {
      question: "Simgem neden siyah görünüyor?",
      answer:
        "Muhtemelen rengini çevredeki metinden alan fill=\"currentColor\" kullanıyor. Görsel olarak gösterilen bir SVG'nin çevresinde metin rengi yoktur; bu yüzden siyaha düşer.",
    },
  ],
};
