import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Yuvarlak köşeler için CSS border-radius üretici",
  features: [
    "Her köşe için ayrı bir kaydırıcı ya da dört köşe birbirine bağlı",
    "px, % ve rem birimleri, birim değiştirdiğinizde dönüştürülür",
    "Kare köşelerden blob ve yaprak şekillerine kadar 12 hazır ayar",
    "Birden dörde kadar değerle en kısa border-radius kısaltması",
    "Bağımsız köşe özellikleri ve bir Tailwind sınıfı",
    "Rengi ve boyutu ayarlanabilen canlı önizleme",
  ],
  body: (
    <>
      <Section title="Bir öğenin köşelerini yuvarlayın">
        <P>
          Bir <strong>Birim</strong> (px, % veya rem) seçin ve <strong>Sol üst</strong>,{" "}
          <strong>Sağ üst</strong>, <strong>Sol alt</strong> ve <strong>Sağ alt</strong>{" "}
          kaydırıcılarını sürükleyin. <strong>Tüm köşeleri bağla</strong> işaretliyken herhangi
          bir kaydırıcıyı oynatmak dört köşeyi de o değere ayarlar; her köşeyi ayrı ayrı
          şekillendirmek için işareti kaldırın. Kaydırıcılar px ve % için tam sayılarla 100&apos;e
          kadar, rem için 0.125rem adımlarla 10&apos;a kadar gider; böylece <C>0.375rem</C> ve{" "}
          <C>0.5rem</C> gibi değerler kaydırıcıda yer alır.
        </P>
        <P>
          <strong>Önizleme</strong>, <strong>Önizleme rengi</strong> renginde,{" "}
          <strong>Önizleme boyutu</strong> ayarına göre 50 ile 250px arasında genişliğe sahip bir
          kare gösterir. Sonuç üç biçimde gelir. Her köşede başlangıç değeri olan 12px ile:
        </P>
        <Pre label="CSS kodu / Bağımsız köşe özellikleri / Tailwind sınıfı">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="Kısaltma nasıl yazılır">
        <P>
          <C>border-radius</C>,{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>{" "}
          içinde tanımlandığı üzere bir ile dört arasında değer alır. Eksik değerler karşı
          köşeden kopyalanır ve araç her zaman aynı şekli veren en kısa biçimi yazar:
        </P>
        <Table
          caption="border-radius kısaltma biçimleri"
          head={["Değer sayısı", "Köşeler", "Araçtan örnek"]}
          rows={[
            ["1", "Dördü de", <C key="e">12px</C>],
            ["2", "Sol üst ve sağ alt, ardından sağ üst ve sol alt", <C key="e">30px 70px</C>],
            ["3", "Sol üst, ardından sağ üst ve sol alt, ardından sağ alt", <C key="e">20px 12px 4px</C>],
            ["4", "Sol üst, sağ üst, sağ alt, sol alt (saat yönünde)", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          Sıraya dikkat edin. Dört değerli biçim sol üstten başlayarak saat yönünde ilerler, ama
          ekrandaki kaydırıcılar bir ızgara şeklinde dizilidir ve Sol alt, Sağ alt&apos;tan önce
          gelir. Bunları CSS ile karşılaştırırken kaydırıcının konumuna değil, köşe adlarına
          bakın.
        </P>
        <P>
          Köşeler birbirinden farklı olduğunda Tailwind alanı her köşe için bir sınıf listeler,
          örneğin <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>.
        </P>
      </Section>

      <Section title="Hazır ayarlar">
        <Table
          caption="Hazır ayarlar ve ürettikleri CSS"
          head={["Hazır ayar", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          Her hazır ayar, daha önce hangi birim seçilmiş olursa olsun değerlerinin yanı sıra kendi
          birimini de ayarlar; bu yüzden ticket her zaman <C>8px 8px 0px 0px</C> verir. Blob ve
          leaf şekilleri, her öğe boyutunda oranlarını korumak için % kullanır; diğerleri px
          kullanır. Full ve pill aynı CSS&apos;i verir: full, Tailwind&apos;in{" "}
          <C>rounded-full</C> sınıfının adıyla eşleşir, pill ise geniş bir öğede oluşturduğu
          şekli adlandırır.
        </P>
        <P>
          Dört köşesi eşit olan hazır ayarlar <strong>Tüm köşeleri bağla</strong> seçeneğini sizin
          bıraktığınız gibi bırakır. Blob-1, blob-2, ticket ve leaf köşeleri eşit olmadığı için bu
          işareti kaldırır: böylece bir sonraki kaydırıcı hareketi şekli tek bir değere
          düzleştirmek yerine yalnızca o köşeyi değiştirir. Ticket&apos;tan sonra Sol üst&apos;ü
          16&apos;ya getirmek <C>16px 8px 0px 0px</C> sonucunu verir.
        </P>
      </Section>

      <Section title="Hap, daire ve yüzdeler">
        <P>
          Yüzde cinsinden bir yarıçap, öğenin kendi boyutuna göre ölçülür: yatayda genişliğine,
          dikeyde yüksekliğine göre. Kare önizlemede <C>50%</C> bir daire oluşturur, ama geniş bir
          düğmede hap değil elips oluşturur. Kenarları düz ve uçları yuvarlak gerçek bir hap şekli
          için pill hazır ayarı çok büyük bir uzunluk kullanır: <C>9999px</C>. Bitişik köşelerin
          eğrileri üst üste bineceği zaman tarayıcılar, spesifikasyonun{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">köşe çakışması</Ext>{" "}
          kurallarında anlatıldığı gibi tüm yarıçapları sığana kadar küçültür; böylece her uç bir
          yarım daireye dönüşür.
        </P>
      </Section>

      <Section title="Birim değiştirme">
        <P>
          Birimi değiştirmek, köşe boyutunu koruyacak şekilde yarıçapı dönüştürür. px ve rem,
          varsayılan 16px kök yazı tipi boyutuyla dönüştürülür: başlangıçtaki <C>12px</C>{" "}
          <C>0.75rem</C> olur ve geri dönünce yine aynı değeri alır. Yüzde, aracın bilemeyeceği
          öğe boyutuna bağlıdır; bu yüzden % önizleme karesine göre dönüştürülür: <C>12px</C>,
          varsayılan 150px önizlemenin <C>8%</C>&apos;idir, <strong>Önizleme boyutu</strong>{" "}
          200px olduğunda ise <C>6%</C>&apos;sı. Tam bir eşleşme istiyorsanız %&apos;ye geçmeden
          ya da %&apos;den çıkmadan önce Önizleme boyutu&apos;nu öğenizin boyutuna ayarlayın.
        </P>
        <P>
          Yüzdeler kaydırıcının en yüksek değeri olan %100 ile sınırlıdır; bu yüzden pill hazır
          ayarının <C>9999px</C> değeri <C>100%</C> olur ve hap yerine bir daire ya da elips
          çizer. Hapları px ya da rem olarak tutun.
        </P>
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>rem ve özel bir kök boyutu.</strong> px ve rem dönüşümü 16px&apos;lik bir kök
            yazı tipi boyutu varsayar. Siteniz <C>html</C> üzerinde farklı bir <C>font-size</C>{" "}
            ayarlıyorsa, rem cinsinden bir yarıçap türetildiği px değerinden daha büyük ya da daha
            küçük olur.
          </Item>
          <Item>
            <strong>Eliptik köşeler.</strong> <C>50% / 30%</C> gibi eğik çizgi sözdizimi farklı
            yatay ve dikey yarıçaplar ayarlar. Geçerli bir CSS&apos;tir ama bu araç onu üretmez.
          </Item>
          <Item>
            <strong>Taşan içerik.</strong> Yuvarlak köşeler görseller gibi alt öğeleri kırpmaz.
            Yuvarlatılmış öğeye <C>overflow: hidden</C> ekleyin ya da alt öğeyi de yuvarlayın.
          </Item>
        </List>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Bir <C>box-shadow</C> yuvarlak köşeleri takip eder; bu yüzden sonraki adımda{" "}
          <ToolLink id="box-shadow-generator" locale="tr">box-shadow üretici</ToolLink> ile
          derinlik katın. Şekli{" "}
          <ToolLink id="gradient-generator" locale="tr">gradyan üretici</ToolLink> ile doldurun ya
          da kendi köşe yarıçapı kaydırıcısı olan{" "}
          <ToolLink id="favicon-generator" locale="tr">favicon üretici</ToolLink> ile köşeleri
          yuvarlak bir site simgesi oluşturun.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          CSS tarayıcınızda oluşturulur ve önizlenir. Araç hiçbir ağ isteği yapmaz ve hiçbir şey
          saklamaz; sayfayı yeniden yüklemek onu 12px&apos;e sıfırlar.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Yalnızca bazı köşeleri nasıl yuvarlarım?",
      answer:
        "Tüm köşeleri bağla seçeneğinin işaretini kaldırın ve yuvarlamak istediğiniz her köşenin kaydırıcısını oynatın. CSS kodu alanı bu durumda en kısa border-radius kısaltmasını gösterir; örneğin yalnızca üst köşeleri yuvarlak olan bir öğe için 8px 8px 0px 0px.",
    },
    {
      question: "Dört border-radius değeri hangi sırayı izler?",
      answer:
        "Sol üstten başlayarak saat yönünde: sol üst, sağ üst, sağ alt, sol alt. İki değer olduğunda birincisi sol üst ve sağ alt, ikincisi sağ üst ve sol alt içindir.",
    },
    {
      question: "border-radius ile hap şeklinde bir düğmeyi nasıl yaparım?",
      answer:
        "9999px gibi çok büyük bir uzunluk kullanın; pill hazır ayarının verdiği değer de budur. Tarayıcılar üst üste binecek yarıçapları küçültür, böylece uçlar yarım daireye dönüşür. 50% geniş bir öğede hap değil elips verir.",
    },
    {
      question: "Border radius'u bir Tailwind sınıfı olarak kopyalayabilir miyim?",
      answer:
        "Evet. Tailwind sınıfı alanı, tüm köşeler aynı olduğunda rounded-[12px] gibi rastgele değerli (arbitrary value) bir sınıf, köşeler farklı olduğunda ise her köşe için bir rounded-tl, rounded-tr, rounded-br ve rounded-bl sınıfı gösterir.",
    },
  ],
};
