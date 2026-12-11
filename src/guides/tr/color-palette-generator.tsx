import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every color value below is asserted in
// src/tools/__tests__/color-palette-generator-guide.test.tsx, with Math.random
// fixed so the base color is #3B82F6.

export const guide: ToolGuide = {
  heading: "Renk paleti oluşturucu: rastgele, tamamlayıcı, analog ve tek renkli",
  features: [
    "2 ile 10 renk arası rastgele paletler",
    "Rastgele bir temel renkten tamamlayıcı, analog ve tek renkli paletler",
    "Her renk HEX, RGB ve HSL olarak gösterilir",
    "Tek bir HEX kodunu veya hepsini, her satıra bir tane olacak şekilde kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir renk paleti oluşturun">
        <P>
          Bir <strong>Palet türü</strong> seçin, ardından <strong>Palet oluştur</strong> düğmesine
          basın. Her renk; HEX kodu (büyük harfle), bir <C>rgb()</C> değeri ve bir <C>hsl()</C>{" "}
          değeriyle birlikte bir renk örneği olarak görünür. Bir HEX kodunun yanındaki yuvarlak
          düğme o tek rengi kopyalar; <strong>Tüm hex kodlarını kopyala</strong> ise paletteki her
          HEX kodunu, her satıra bir tane olacak şekilde, bir design token dosyasına veya bir CSS
          custom property listesine hazır olarak kopyalar. İkisi de kopyalamayı onaylar: yuvarlak
          düğme bir onay işareti gösterir, Tüm hex kodlarını kopyala ise iki saniye boyunca{" "}
          <strong>Kopyalandı!</strong> yazar.
        </P>
        <P>
          Her basış yeni bir rastgele renkten başlar; bu yüzden beğendiğiniz bir rengi sabitleyip
          geri kalanını yeniden üretemezsiniz. Yeniden oluşturmadan önce saklamak istediğiniz
          kodları kopyalayın.
        </P>
        <Table
          caption="Palet türleri ve her birinin ürettiği renk sayısı"
          head={["Palet türü", "Renkler", "Nasıl oluşturulur?"]}
          rows={[
            ["Rastgele", "2 ile 10 arası", "Her renk bağımsız, rastgele bir RGB değeridir"],
            ["Tamamlayıcı", "2", "Rastgele bir temel renk ve onun karşısındaki ton (180 derece uzakta)"],
            ["Analog", "3", "Rastgele bir temel renk ve her iki yanında 30 derece uzaktaki tonlar"],
            ["Tek renkli", "5", "Temel renk ve aynı tonun dört farklı açıklık düzeyi"],
          ]}
        />
        <P>
          <strong>Renk sayısı (2-10)</strong> yalnızca Rastgele için görünür ve 2 ile 10 arasında bir
          tam sayı kabul eder. 0, 1, 25, 2.5 veya boş bir alan gibi başka herhangi bir değer, alanın
          altında <strong>2 ile 10 arasında bir tam sayı girin.</strong> mesajını gösterir ve değer
          düzeltilene kadar Palet oluştur&apos;u devre dışı bırakır; böylece asla istediğinizden
          farklı sayıda renk almazsınız.
        </P>
      </Section>

      <Section title="Her palet türü nasıl çalışır?">
        <P>
          Şemalar, tonun 0 ile 360 derece arasında bir açı, doygunluk ve açıklığın ise yüzde olduğu
          HSL renk çemberi üzerindeki döndürmelerdir. HSL,{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext>
          &apos;te tanımlanır. Aynı temel renkle, <C>#3B82F6</C> (<C>hsl(217, 91%, 60%)</C>), araç
          şunları üretir:
        </P>
        <Pre label="Tamamlayıcı">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="Analog">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="Tek renkli">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          Tamamlayıcı, doygunluğu ve açıklığı korur ve tonu 217&apos;den 37&apos;ye, 180 derece
          döndürür; böylece açık bir mavi, aynı açıklıkta bir turuncu alır. Analog, doygunluğu ve
          açıklığı korur ve tonu +30 ve -30 derece kaydırır.
        </P>
        <P>
          Tek renkli, tonu ve doygunluğu korur ve yüzde 20, 35, 50, 65 ve 80&apos;lik sabit açıklık
          adımlarından başlar. Temel renk her zaman kendi açıklığına en yakın adımın yerini alır;
          böylece kendi paletinde görünür ve tonlar koyudan açığa sıralı kalır. Burada %60&apos;taki
          temel renk, %65 adımının yerini alır.
        </P>
        <P>
          Oluşturulan renkler, temel rengin tam sayılara yuvarlanmış HSL değerlerinden başlar. Bu
          yüzden RGB&apos;ye geri dönüştürmek, matematiksel olarak birebir bir döndürmeden bir adım
          uzağa düşebilir; bu görsel olarak önemli değildir ama diğer araçlarla aradaki küçük
          farkları açıklar. Herhangi bir HEX kodunu başka bir biçimde kontrol etmek için{" "}
          <ToolLink id="color-converter" locale="tr">
            renk dönüştürücü
          </ToolLink>
          &apos;yü kullanın.
        </P>
      </Section>

      <Section title="Sık karşılaşılan tuzaklar">
        <List>
          <Item>
            <strong>Rastgele, gerçekten rastgeledir.</strong> Rastgele mod her kanalı herhangi bir
            uyum kuralı olmadan <C>Math.random()</C> ile çeker; bu yüzden bitmiş bir şema değil,
            hızlı bir fikir kaynağıdır. Renklerin birbiriyle ilişkili olması gerektiğinde diğer
            modlardan birini kullanın.
          </Item>
          <Item>
            <strong>Kontrast kontrol edilmez.</strong> Analog bir paletteki komşu renkler, bir arka
            plan üzerindeki metin için birbirine fazla yakın olabilir. Metin ve arka plan çiftlerini
            kullanmadan önce{" "}
            <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">
              WCAG minimum kontrast eşiğine
            </Ext>{" "}
            (normal metin için 4.5:1) göre kontrol edin.
          </Item>
          <Item>
            <strong>Çok koyu veya gri temel renkler.</strong> Temel rengin doygunluğu düşük olduğunda,
            doygunluk değişmeden kopyalandığı için her analog ve tek renkli renk de griye yakın olur.
          </Item>
          <Item>
            <strong>Sayı yalnızca Rastgele için geçerlidir.</strong> Diğer modlar, siz geçiş
            yapmadan önce alanda ne yazdığından bağımsız olarak her zaman 2, 3 veya 5 renk döndürür.
          </Item>
        </List>
      </Section>

      <Section title="Renkleri kullanmak">
        <P>
          Tüm hex kodlarını kopyala, <C>#3B82F6</C> gibi düz satırlar verir; bunlar doğrudan bir CSS
          custom property listesine veya bir tema dosyasına eklenebilir. Oradan{" "}
          <ToolLink id="gradient-generator" locale="tr">
            CSS gradyan üretici
          </ToolLink>{" "}
          ile bir arka plan,{" "}
          <ToolLink id="box-shadow-generator" locale="tr">
            box-shadow üretici
          </ToolLink>{" "}
          ile renkli bir odak halkası ya da{" "}
          <ToolLink id="favicon-generator" locale="tr">
            favicon üretici
          </ToolLink>{" "}
          ile paletin renklerinde bir site simgesi oluşturun. Bir ekran görüntüsünde veya logoda
          zaten sahip olduğunuz renklerden başlamak için onları{" "}
          <ToolLink id="image-color-picker" locale="tr">
            görsel renk seçici
          </ToolLink>{" "}
          ile örnekleyin.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Paletler tarayıcınızda JavaScript ile oluşturulur. Araç hiçbir ağ isteği yapmaz, hiçbir
          şey saklamaz ve paylaşım bağlantısı yoktur; böylece oluşturduğunuz renklerle ilgili hiçbir
          şey cihazınızdan çıkmaz.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir renk paleti nasıl oluşturulur?",
      answer:
        "Palet türü altında Rastgele, Tamamlayıcı, Analog veya Tek renkli seçeneğini belirleyin ve Palet oluştur düğmesine basın. Her renk HEX, RGB ve HSL olarak gösterilir; Tüm hex kodlarını kopyala ise paletin tamamını her satıra bir kod olacak şekilde kopyalar.",
    },
    {
      question: "Bir palette kaç renk olabilir?",
      answer:
        "Rastgele paletlerde, Renk Sayısı alanında ayarlanan 2 ile 10 arası renk bulunur. Tamamlayıcı her zaman 2, Analog 3, Tek renkli ise 5 renk verir.",
    },
    {
      question: "Analog ve tek renkli renkler arasındaki fark nedir?",
      answer:
        "Analog renkler, aynı doygunluk ve açıklıkta komşu tonlara sahiptir; burada temel rengin her iki yanında 30 derece. Tek renkli renkler aynı tonu ve doygunluğu paylaşır ve yalnızca açıklıkta farklılaşır: temel renk ve yüzde 20, 35, 50, 65 ve 80 adımlarından dördü; temel renk, kendi açıklığına en yakın adımın yerini alır.",
    },
    {
      question: "Tamamlayıcı renk nasıl hesaplanır?",
      answer:
        "Ton, HSL renk çemberinde 180 derece döndürülür, doygunluk ve açıklık ise aynı kalır; böylece #3B82F6, yani hsl(217, 91%, 60%), #F6AF3C, yani hsl(37, 91%, 60%) rengini alır. Her renk örneği kendi HEX, RGB ve HSL değerlerini gösterir.",
    },
    {
      question: "Palet oluşturucu renk kontrastını kontrol ediyor mu?",
      answer:
        "Hayır. Renkler arasındaki kontrastı ölçmez; bu yüzden metin ve arka plan çiftlerini kullanmadan önce normal metin için WCAG'nin 4.5:1 minimumuna göre kontrol edin.",
    },
  ],
};
