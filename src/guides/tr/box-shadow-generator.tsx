import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Katmanlı gölgelerle CSS box-shadow üretici",
  features: [
    "En fazla 5 katmanlı gölge",
    "Her gölge için yatay ve dikey öteleme, bulanıklık, yayılma, renk ve opaklık",
    "İç gölgeler (inset)",
    "Altı hazır ayar: İnce, Orta, Büyük, XL, İç gölge ve Dış çizgi",
    "Seçtiğiniz arka plan renginde canlı önizleme",
    "CSS olarak veya Tailwind keyfi değeri olarak kopyalama",
  ],
  body: (
    <>
      <Section title="Bir box shadow tasarlayın">
        <P>
          Bir hazır ayardan veya varsayılan iki katmanlı gölgeden başlayın, ardından her gölgeyi{" "}
          <strong>Gölgeler</strong> altında ayarlayın. Her gölgenin <strong>Yatay</strong> ve{" "}
          <strong>Dikey</strong> öteleme (-50 ile 50px arası), <strong>Bulanıklık</strong> (0 ile
          100px arası) ve <strong>Yayılma</strong> (-50 ile 50px arası) kaydırıcıları, metin
          alanlı bir <strong>Renk</strong> seçicisi, bir <strong>Opaklık</strong> kaydırıcısı ve
          bir <strong>İç gölge</strong> onay kutusu vardır. <strong>Gölge ekle</strong> en fazla
          beşe kadar yeni bir katman ekler; <strong>Kaldır</strong> ise birden fazla gölge kaldığı
          sürece bir gölgeyi siler.
        </P>
        <P>
          <strong>Önizleme</strong>, <strong>Önizleme arka planı</strong> alanında ayarlanan
          renk üzerinde beyaz, köşeleri yuvarlatılmış bir kare gösterir; böylece bir gölgenin sayfa
          renginizde nasıl göründüğünü kontrol edebilirsiniz. Bunun altında{" "}
          <strong>CSS kodu</strong> bildirimi, <strong>Tailwind keyfi değer</strong> ise aynı
          gölgeyi bir Tailwind sınıfı olarak içerir:
        </P>
        <Pre label="Varsayılan gölge">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="Hazır ayarlar">
        <P>
          Bir hazır ayara tıklamak mevcut tüm gölgeleri değiştirir. Yükseltme hazır ayarları, biri
          daha büyük ve bulanık, diğeri daha sıkı olmak üzere iki yumuşak siyah katmanı üst üste
          koyar; bu da tek bir gölgeden daha doğal görünür.
        </P>
        <Table
          caption="box-shadow hazır ayarları ve CSS değerleri"
          head={["Hazır ayar", "box-shadow değeri"]}
          rows={[
            ["İnce", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["Orta", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["Büyük", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["İç gölge", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["Dış çizgi", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          Dış çizgi&apos;nin ötelemesi ve bulanıklığı yoktur, yalnızca yayılması vardır; bu yüzden
          öğenin yuvarlatılmış köşelerini izleyen düz bir halka çizer. Bu da onu yaygın bir odak
          göstergesi yapar. <C>border</C>&apos;ın aksine bir gölge düzende yer kaplamaz; bu yüzden
          eklemek komşu öğeleri asla kaydırmaz.
        </P>
      </Section>

      <Section title="box-shadow değerleri nasıl çalışır?">
        <P>
          Söz dizimi{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>{" "}
          içinde tanımlanır. Her gölge <C>[inset] offset-x offset-y blur spread color</C> olarak
          yazılır ve birden çok gölge virgüllerle ayrılır.
        </P>
        <List>
          <Item>
            <strong>Ötelemeler</strong> gölgeyi sağa ve aşağı taşır; negatif değerler onu sola ve
            yukarı taşır.
          </Item>
          <Item>
            <strong>Bulanıklık</strong> kenarı yumuşatır. Negatif olamaz; kaydırıcının 0&apos;da
            durmasının nedeni budur.
          </Item>
          <Item>
            <strong>Yayılma</strong> gölgeyi bulanıklaştırmadan önce büyütür; negatif bir yayılma
            onu küçültür, bu da yumuşak bir gölgenin öğenin yanlarında görünmesini engeller.
          </Item>
          <Item>
            <strong>İç gölge</strong>, gölgeyi kenarlığın içine, öğe içeri bastırılmış gibi çizer.
          </Item>
          <Item>
            <strong>Sıra</strong> önemlidir: listedeki ilk gölge en üste boyanır. Araçtaki Gölge 1,
            CSS&apos;teki ilk gölgedir.
          </Item>
        </List>
        <P>
          Renk ve opaklık tek bir <C>rgba()</C> değerinde birleştirilir; böylece %10 opaklıktaki
          siyah bir gölge <C>rgba(0, 0, 0, 0.1)</C> olur. Gölge ekle ile eklenen yeni bir gölge{" "}
          <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C> değeriyle başlar.
        </P>
      </Section>

      <Section title="Renk biçimleri">
        <P>
          Renk alanı, baştaki <C>#</C> ile veya onsuz dört CSS HEX biçimini kabul eder:{" "}
          <C>#rgb</C>, <C>#rgba</C>, <C>#rrggbb</C> ve <C>#rrggbbaa</C>. Kısa kodlar genişletilir;
          bu yüzden Dış çizgi hazır ayarında <C>#f00</C>, <C>#ff0000</C> ile aynı şekilde{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C> verir. Koddaki alfa değeri Opaklık
          kaydırıcısıyla çarpılır: %50 opaklıkta <C>#ff000080</C> (yaklaşık %50 alfa){" "}
          <C>rgba(255, 0, 0, 0.251)</C> verir.
        </P>
        <P>
          <C>red</C> gibi bir renk adı veya bir <C>rgb()</C> değeri gibi başka herhangi bir şey,
          alanın altında bir hata gösterir ve renk düzeltilene kadar CSS kodu ve Tailwind
          alanlarını boş bırakır; böylece asla yanlış renkte bir gölge kopyalamazsınız. Diğer
          biçimleri{" "}
          <ToolLink id="color-converter" locale="tr">
            renk dönüştürücü
          </ToolLink>{" "}
          ile HEX&apos;e dönüştürün. Önizleme arka planı alanı da aynı biçimleri kabul eder.
        </P>
      </Section>

      <Section title="Tailwind değerini kullanmak">
        <P>
          Tailwind sınıf adları boşluk içeremez; bu yüzden araç her boşluğu bir alt çizgiyle
          değiştirir ve Tailwind CSS&apos;i oluştururken alt çizgileri yeniden boşluğa çevirir. Bu,{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            keyfi değer
          </Ext>{" "}
          söz dizimidir; bu yüzden sınıf, Tailwind temanıza bir gölge eklemeden çalışır. Sınıfı
          olduğu gibi yapıştırın: alt çizgileri yeniden boşluğa çevirmek onu birkaç bozuk sınıfa
          böler.
        </P>
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>Kirli görünen gölgeler.</strong> Yüksek opaklık ve büyük bulanıklık gri bir
            pusa dönüşür. Hazır ayarlardaki gibi düşük opaklıkta iki katman, genellikle tek bir güçlü
            gölgeden daha temiz görünür.
          </Item>
          <Item>
            <strong>Kırpılan gölgeler.</strong> <C>overflow: hidden</C> olan bir üst öğe, gölgenin
            kendi dışına taşan kısmını keser. Üst öğeye padding verin veya gölgeyi üst öğeye taşıyın.
          </Item>
          <Item>
            <strong>Metin üzerindeki gölgeler.</strong> <C>box-shadow</C> öğenin gliflerini değil,
            kutusunu izler. Metin için <C>text-shadow</C> gerekir.
          </Item>
        </List>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Gölgeler <C>border-radius</C> değerini izler; bu yüzden köşeleri önce{" "}
          <ToolLink id="border-radius-generator" locale="tr">
            border-radius üretici
          </ToolLink>{" "}
          ile şekillendirin. Kartı{" "}
          <ToolLink id="gradient-generator" locale="tr">
            gradyan üretici
          </ToolLink>
          &apos;den bir arka planla eşleştirin, renkli bir halka için{" "}
          <ToolLink id="color-palette-generator" locale="tr">
            renk paleti oluşturucu
          </ToolLink>{" "}
          ile bir marka rengi seçin ve son stil dosyasını{" "}
          <ToolLink id="css-formatter" locale="tr">
            CSS biçimlendirici
          </ToolLink>{" "}
          ile düzenleyin.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Gölge dizesi tarayıcınızda oluşturulur ve önizlenir. Araç hiçbir ağ isteği yapmaz ve
          hiçbir şey saklamaz; sayfayı yeniden yüklemek varsayılan gölgeyi geri getirir.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Birden fazla box shadow nasıl eklenir?",
      answer:
        "Başka bir katman eklemek için Gölge ekle düğmesine basın; en fazla beş katman eklenebilir. Araç bunları virgülle ayrılmış tek bir box-shadow değeri olarak yazar ve listedeki ilk gölge en üste boyanır.",
    },
    {
      question: "box-shadow'da yayılma (spread) ne işe yarar?",
      answer:
        "Yayılma, gölgeyi bulanıklaştırılmadan önce her yönde büyütür; negatif bir yayılma ise onu küçültür. Öteleme ve bulanıklık olmadan, yalnızca yayılma, Dış çizgi hazır ayarındaki gibi düz bir halka çizer.",
    },
    {
      question: "Gölge Tailwind CSS'te nasıl kullanılır?",
      answer:
        "Tailwind keyfi değer alanını kopyalayın; örneğin Dış çizgi hazır ayarı için shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)]. Alt çizgiler boşlukları temsil eder ve Tailwind CSS'i oluştururken onları yeniden boşluğa çevirir.",
    },
    {
      question: "Bir gölge için hangi renk biçimlerini yazabilirim?",
      answer:
        "Herhangi bir CSS HEX biçimini: # ile veya onsuz #rgb, #rgba, #rrggbb ya da #rrggbbaa. Koddaki alfa değeri Opaklık kaydırıcısıyla çarpılır. Renk adları ve rgb() değerleri bir hata gösterir ve siz bir HEX kodu girene kadar CSS alanları boş kalır.",
    },
  ],
};
