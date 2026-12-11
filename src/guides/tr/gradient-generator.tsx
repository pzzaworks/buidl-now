import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS gradyan üretici: doğrusal ve radyal gradyanlar",
  features: [
    "0 ile 360 derece arasında açıya sahip doğrusal gradyanlar",
    "Ortalanmış dairesel radyal gradyanlar",
    "Renk seçici, metin alanı ve konum kaydırıcısıyla 2 ila 5 renk durağı",
    "Rastgele açılı, rastgele iki renkli gradyan",
    "Canlı önizleme",
    "background bildirimi, yalın değer veya background-image bildirimi olarak kopyalama",
  ],
  body: (
    <>
      <Section title="Bir CSS gradyanı oluşturun">
        <P>
          <strong>Gradyan türü</strong> altında <strong>Doğrusal</strong> veya{" "}
          <strong>Radyal</strong> seçin. Doğrusal bir gradyan için yönü ayarlamak üzere{" "}
          <strong>Açı</strong> kaydırıcısını sürükleyin. <strong>Renk durakları</strong> altında
          her durağın bir renk seçicisi, renk için bir metin alanı ve %0 ile %100 arasındaki
          konumu için bir kaydırıcısı vardır. <strong>Gradyan önizlemesi</strong> siz herhangi
          bir şeyi değiştirdikçe güncellenir.
        </P>
        <P>
          <strong>Renk durağı ekle</strong> %50 konumuna rastgele bir renk ekler (en fazla beş
          durak); ikiden fazla durak olduğu sürece her durakta <strong>Kaldır</strong> görünür.{" "}
          <strong>Rastgele gradyan oluştur</strong> tüm durakları %0 ve %100 konumlarında iki
          rastgele renkle değiştirir ve rastgele bir açı seçer; gradyan türünü değiştirmez.
        </P>
        <P>Araç, kopyalanmaya hazır üç biçimde gösterilen şu gradyanla başlar:</P>
        <Pre label="CSS kodu / CSS özellik değeri / Arka plan görseli">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="Hangi çıktıyı kopyalamalı">
        <Table
          caption="Üç çıktı alanı"
          head={["Alan", "Ne zaman kullanılır"]}
          rows={[
            [
              "CSS kodu",
              <>
                Eksiksiz bir kural gövdesi istediğinizde. <C>background</C> bir kısaltma
                özelliğidir; bu yüzden öğede daha önce ayarlanmış <C>background-color</C>,{" "}
                <C>background-size</C> ve diğer arka plan özelliklerini de sıfırlar.
              </>,
            ],
            [
              "CSS özellik değeri",
              "Yalın değere ihtiyacınız olduğunda: bir custom property, JavaScript'te bir stil nesnesi ya da bir mask veya border-image.",
            ],
            [
              "Arka plan görseli",
              <>
                Aynı öğede yedek bir <C>background-color</C> veya diğer arka plan ayarlarını
                korumak istediğinizde.
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="Açılar, duraklar ve radyal şekil">
        <P>
          Gradyanlar{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>{" "}
          içinde tanımlanır. <C>linear-gradient</C> için <C>0deg</C> yukarıyı gösterir ve açılar
          saat yönünde döner; yani <C>90deg</C> soldan sağa, <C>180deg</C> yukarıdan aşağıya ve{" "}
          <C>270deg</C> sağdan sola ilerler. <C>360deg</C>, <C>0deg</C> ile aynı yöndür.
        </P>
        <P>
          Duraklar, listedeki sıraları ne olursa olsun konum sırasına göre yazılır. Bir durak
          ekleyip ardından ilk durağı %80&apos;e taşımak şunu verir:
        </P>
        <Pre label="Konuma göre sıralanmış duraklar">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          İki durak arasında tarayıcı renkleri harmanlar. İki durak aynı konumu paylaştığında
          geçiş harmanlama olmadan tam orada gerçekleşir; şeritler ve keskin kenarlar bu şekilde
          yapılır.
        </P>
        <P>
          Radyal tür her zaman <C>radial-gradient(circle, ...)</C> yazar: öğenin ortasına
          yerleşen ve CSS&apos;in varsayılan boyutu olan en uzak köşeye kadar büyüyen bir daire.
          Varsayılan duraklarla bu <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>{" "}
          olur. Elips, merkez dışı bir başlangıç noktası veya farklı bir boyut için kopyalanan
          değeri düzenleyin, örneğin <C>radial-gradient(ellipse at top left, ...)</C>.
        </P>
      </Section>

      <Section title="Renk yazma">
        <P>
          Her durağın metin alanı dört CSS HEX biçimini kabul eder: <C>#rgb</C>, <C>#rgba</C>,{" "}
          <C>#rrggbb</C> ve <C>#rrggbbaa</C>. Kod CSS&apos;e yazıldığı gibi aktarılır; yani{" "}
          <C>#f00</C>, <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C> sonucunu verir ve
          eksik bir <C>#</C> sizin için eklenir. Alfa içeren biçimler saydam duraklar oluşturur:{" "}
          <C>#667eea00</C>, ilk varsayılan rengin tamamen saydam halidir ve bir görseli sayfaya
          doğru soldurmak için kullanışlıdır.
        </P>
        <P>
          Bunların dışındaki her şey, örneğin <C>#66eea</C> gibi beş haneli bir kod,{" "}
          <C>tomato</C> gibi bir renk adı ya da bir <C>rgb()</C> değeri, ilgili durağın altında
          bir hata gösterir ve düzeltilene kadar üç çıktı alanını boş bırakır. Tek bir geçersiz
          renk tarayıcının tüm bildirimi yok saymasına yol açacağından araç bu CSS&apos;i hiçbir
          zaman kopyalamaya sunmaz. Diğer biçimleri{" "}
          <ToolLink id="color-converter" locale="tr">renk dönüştürücü</ToolLink> ile HEX&apos;e
          dönüştürün. Renk seçici, kodun RGB kısmını gösterir ve alfasını yok sayar.
        </P>
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong><C>background-color</C> üzerinde gradyan.</strong> Gradyan bir görseldir; bu
            yüzden yalnızca <C>background</C> veya <C>background-image</C> içinde (ve diğer
            görsel özelliklerinde) çalışır, <C>background-color</C> içinde asla çalışmaz.
          </Item>
          <Item>
            <strong>Gradyan üzerinde metin.</strong> Kontrast gradyan boyunca değişir. Metnin
            yalnızca ortada değil, iki uç renge karşı da okunabilir kaldığını kontrol edin.
          </Item>
          <Item>
            <strong>Daha fazla kontrol beklemek.</strong> Tekrarlanan veya konik seçenekler yoktur
            ve radyal gradyanlar için açı ayarı da yoktur. Bunlar geçerli CSS&apos;tir, ancak
            kopyalanan değeri elle düzenlemeniz gerekir.
          </Item>
        </List>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Birbirine uyan renklere mi ihtiyacınız var?{" "}
          <ToolLink id="color-palette-generator" locale="tr">renk paleti oluşturucu</ToolLink>{" "}
          ile başlayın ya da bir rengi{" "}
          <ToolLink id="color-converter" locale="tr">renk dönüştürücü</ToolLink> ile HEX, RGB ve
          HSL arasında dönüştürün. Bir kartı veya düğmeyi tamamlamak için{" "}
          <ToolLink id="box-shadow-generator" locale="tr">box-shadow üretici</ToolLink> ile
          derinlik katın ve{" "}
          <ToolLink id="border-radius-generator" locale="tr">border-radius üretici</ToolLink> ile
          köşelerini yuvarlayın.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Gradyan bir string olarak oluşturulur ve tarayıcınız tarafından önizlenir. Araç hiçbir
          ağ isteği yapmaz ve hiçbir şey saklamaz; sayfayı yeniden yüklemek varsayılan gradyanı
          geri getirir.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir CSS gradyanı nasıl oluştururum?",
      answer:
        "Doğrusal veya Radyal seçin, doğrusal bir gradyan için açıyı ayarlayın, ardından renk duraklarının renklerini ve konumlarını seçin. Sonucu CSS kodu, CSS özellik değeri veya Arka plan görseli alanından kopyalayın.",
    },
    {
      question: "Burada bir gradyanın kaç renk durağı olabilir?",
      answer:
        "2 ile 5 arası. Renk durağı ekle %50 konumuna rastgele bir renk ekler ve ikiden fazla durak olduğu sürece her durak kaldırılabilir.",
    },
    {
      question: "CSS gradyan açısı hangi yönü gösterir?",
      answer:
        "0deg yukarıyı gösterir ve açılar saat yönünde döner; yani 90deg soldan sağa, 180deg ise yukarıdan aşağıya ilerler.",
    },
    {
      question: "Gradyan için background mı yoksa background-image mı kullanmalıyım?",
      answer:
        "İkisi de çalışır. background, background-color gibi diğer arka plan özelliklerini de sıfırlayan bir kısaltmadır. Öğede yedek bir renk veya diğer arka plan ayarlarını korumak istediğinizde background-image kullanın.",
    },
    {
      question: "Bir renk durağına hangi renk biçimlerini yazabilirim?",
      answer:
        "Dört CSS biçiminden herhangi birindeki HEX kodları: #rgb, #rgba, #rrggbb veya #rrggbbaa. Renk adları veya beş haneli bir HEX kodu gibi diğer değerler bir hata gösterir ve renk düzeltilene kadar çıktı alanları boş kalır; böylece tarayıcının yok sayacağı bir gradyanı asla kopyalamazsınız.",
    },
  ],
};
