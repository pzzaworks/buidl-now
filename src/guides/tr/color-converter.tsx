import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Renk dönüştürücü: HEX, RGB, HSL ve HSV",
  features: [
    "HEX, RGB, HSL veya bir CSS renk adını dört biçimin hepsine dönüştürme",
    "Saydamlıkla birlikte 3, 4, 6 ve 8 haneli HEX, rgba() ve hsla()",
    "Virgülle ve boşlukla ayrılmış CSS sözdizimi, ondalık değerler",
    "Tasarım araçları için HSV çıktısı",
    "Canlı renk önizleme örneği",
    "Her biçimi tek tıklamayla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir rengi biçimler arasında dönüştürün">
        <P>
          <strong>Renk girişi</strong> alanına bir renk yazın veya yapıştırın ve{" "}
          <strong>Dönüştür</strong>&apos;e basın. Araç bir <strong>Renk önizlemesi</strong> örneği
          gösterir ve aynı rengi <strong>HEX</strong>, <strong>RGB</strong>, <strong>HSL</strong>{" "}
          ve <strong>HSV</strong> olarak, her biri kendi kopyalama düğmesiyle birlikte verir.{" "}
          <strong>Sıfırla</strong> alanı ve sonuçları temizler.
        </P>
        <P>Girdi, şu CSS renk biçimlerinden herhangi biri olabilir:</P>
        <List>
          <Item>
            <strong>HEX</strong>: 3, 4, 6 veya 8 haneli, <C>#</C> ile ya da onsuz, büyük veya
            küçük harfle. Kısa biçimler her haneyi tekrarlar, yani <C>#F53</C>,{" "}
            <C>#FF5533</C> demektir; dördüncü hane veya son iki hane alfa kanalıdır.
          </Item>
          <Item>
            <strong>RGB</strong>: <C>rgb()</C> veya <C>rgba()</C> olarak, kanallar 0 ile 255
            arasında ya da yüzde olarak. Hem virgüllü sözdizimi <C>rgb(255, 87, 51)</C> hem de
            modern boşluklu sözdizimi <C>rgb(255 87 51 / 50%)</C> çalışır; büyük/küçük harf yok
            sayılır ve <C>rgb(127.5, 0, 0)</C> gibi ondalık değerlere izin verilir.
          </Item>
          <Item>
            <strong>HSL</strong>: <C>hsl()</C> veya <C>hsla()</C> olarak; ton derece cinsinden
            (ya da <C>deg</C>, <C>rad</C>, <C>grad</C> veya <C>turn</C> birimiyle), doygunluk ve
            açıklık 0 ile 100 arasında. Yüzde işaretleri isteğe bağlıdır ve ondalık değerlere izin
            verilir.
          </Item>
          <Item>
            <strong>Renk adları</strong>: CSS&apos;in <C>red</C>, <C>tomato</C> veya{" "}
            <C>RebeccaPurple</C> gibi 148 adlandırılmış rengi, artı <C>transparent</C>.
          </Item>
        </List>
        <Pre label="Girdi #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>rgb()</C> ve <C>hsl()</C> fonksiyonları metnin herhangi bir yerinde bulunur, bu yüzden
          bir CSS bildiriminin tamamını yapıştırabilirsiniz: <C>color: rgb(1, 2, 3);</C>,{" "}
          <C>#010203</C>&apos;e dönüştürülür. HEX çıktısı her zaman büyük harflidir ve başında{" "}
          <C>#</C> bulunur; <C>red</C> ise <C>#FF0000</C> verir.
        </P>
      </Section>

      <Section title="HEX, RGB, HSL ve HSV'nin açıklaması">
        <P>
          Dört biçimin hepsi aynı sRGB renklerini, yani web&apos;in varsayılan olarak kullandığı
          renk uzayını tanımlar. Aralarındaki fark, bir rengi sayılara nasıl ayırdıklarıdır:
        </P>
        <Table
          caption="Renk biçimleri ve sayılarının anlamı"
          head={["Biçim", "Örnek", "Sayılar", "Tipik kullanım"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "Kırmızı, yeşil, mavi; her biri iki hex hanesi (00 ile FF arası)", "CSS, tasarım teslimi, marka kılavuzları"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "0 ile 255 arasında kırmızı, yeşil, mavi", "CSS, canvas, görüntü kütüphaneleri"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "Ton açısı, doygunluk, açıklık", "CSS temaları, daha açık veya daha koyu varyantlar"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "Ton açısı, doygunluk, değer (parlaklık)", "Tasarım ve çizim uygulamalarındaki renk seçiciler"],
          ]}
        />
        <P>
          HEX ve RGB, farklı tabanlarda yazılmış aynı sayılardır: hex <C>62</C> 98&apos;e,{" "}
          <C>7E</C> 126&apos;ya, <C>EA</C> ise 234&apos;e karşılık gelir. HSL ve HSV aynı tonu
          paylaşır (renk çemberinde 0&apos;ın kırmızı, 120&apos;nin yeşil, 240&apos;ın mavi olduğu
          bir açı), ancak diğer iki ekseni farklı ölçer. HSL&apos;de %50 açıklık saf renktir ve
          %100 beyazdır. HSV&apos;de %100 değer, tonun en parlak hâlidir ve beyaz için %0
          doygunluk gerekir. Bu yüzden <C>#627EEA</C>, HSL&apos;de %76, HSV&apos;de ise %58
          doygunluğa sahiptir.
        </P>
        <P>
          CSS; HEX, <C>rgb()</C> ve <C>hsl()</C>&apos;yi doğrudan destekler. HSV bir CSS
          fonksiyonu değildir, bu yüzden onu yalnızca bunu isteyen araçlarda kullanın. Biçimler{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>{" "}
          içinde tanımlanmıştır.
        </P>
      </Section>

      <Section title="Yuvarlama ve gidiş-dönüş dönüşümler">
        <P>
          RGB, HSL ve HSV, CSS&apos;te genellikle yazıldıkları gibi tam sayı olarak gösterilir; bu
          yüzden <C>rgb(127.5, 0, 0)</C>, <C>rgb(128, 0, 0)</C> ve <C>#800000</C> verir. Yuvarlama
          küçüktür ama kayıpsız değildir. <C>#FF5733</C>, <C>hsl(11, 100%, 60%)</C> olur ve{" "}
          <C>hsl(11, 100%, 60%)</C> geri dönüştürüldüğünde yeşil kanalda bir adım farkla{" "}
          <C>#FF5833</C> elde edilir. Bir marka rengini birebir korumanız gerektiğinde HEX veya
          RGB değerini esas kaynak olarak tutun ve HSL&apos;yi türetilmiş bir değer olarak görün.
        </P>
        <P>
          HSL girdiğinizde HSL alanı, ondalıklar dahil sayılarınızı korur; HEX, RGB ve HSV bunlardan
          hesaplanır: <C>hsl(9.5, 100%, 60%)</C>, <C>#FF5333</C> verir. Ton bir açı olduğu için
          renk çemberinde başa döner: <C>hsl(360, 100%, 50%)</C>,{" "}
          <C>hsl(0, 100%, 50%)</C> olarak gösterilir ve <C>#FF0000</C> verir;{" "}
          <C>hsl(0.5turn 100% 50%)</C> ise <C>hsl(180, 100%, 50%)</C>&apos;dir. Grilerin tonu
          yoktur, bu yüzden <C>#808080</C> ton 0 ve doygunluk %0 bildirir.
        </P>
      </Section>

      <Section title="Saydamlık">
        <P>
          Bir rengin alfa kanalı 1&apos;in altındaysa her CSS çıktısı bunu korur: HEX iki ek hane
          alır, RGB <C>rgba()</C>, HSL ise <C>hsla()</C> olur. HSV&apos;nin alfası yoktur, bu
          yüzden opak rengi gösterir. Önizleme saydamlıkla birlikte çizilir.
        </P>
        <Pre label="Girdi rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> ve <C>rgba(255, 87, 51, 0.5)</C> aynı sonucu verir. Alfa, 0 ile 1
          arasında bir sayı veya yüzde olarak yazılır; <C>transparent</C> ise{" "}
          <C>rgba(0, 0, 0, 0)</C> olur.
        </P>
      </Section>

      <Section title="Dönüştürücünün reddettiği girdiler">
        <P>
          Okuyamadığı bir girdi için şunu gösterir:{" "}
          <strong>
            Geçersiz renk. HEX (#RGB, #RRGGBB, isteğe bağlı alfa ile), rgb(), rgba(), hsl(),
            hsla() veya bir CSS renk adı kullanın.
          </strong>{" "}
          Boş bir alan <strong>Lütfen bir renk değeri girin</strong> mesajını gösterir. Aralığı
          dışındaki değerler sınıra çekilmek yerine bildirilir, böylece bir yazım hatası rengi
          sessizce değiştirmez:
        </P>
        <Table
          caption="Reddedilen renk girdileri"
          head={["Girdi", "Neden başarısız olur"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "Kanal 255'in üzerinde"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "Alfa 1'in üzerinde"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "Doygunluk %100'ün üzerinde"],
            [<C key="i">#12345</C>, "Beş hex hanesi"],
            [<C key="i">rgb(1, 2)</C>, "Eksik kanal"],
          ]}
        />
        <P>
          HSV sonuçlardan okunabilir ancak girdi olarak yazılamaz, çünkü bir CSS renk fonksiyonu
          değildir.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Dönüştürme, tarayıcınızda JavaScript ile yapılan basit aritmetiktir. Araç girdinizle
          hiçbir ağ isteği yapmaz ve onu saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Bir ekran görüntüsünden veya logodan doğrudan renk almak için{" "}
            <ToolLink id="image-color-picker" locale="tr">
              görsel renk seçiciyi
            </ToolLink>{" "}
            kullanın.
          </Item>
          <Item>
            <ToolLink id="color-palette-generator" locale="tr">
              Renk paleti oluşturucu
            </ToolLink>{" "}
            ile birbiriyle uyumlu bir renk seti oluşturun veya bunlardan ikisini{" "}
            <ToolLink id="gradient-generator" locale="tr">
              CSS gradyan oluşturucuda
            </ToolLink>{" "}
            harmanlayın.
          </Item>
          <Item>
            <C>EA</C> gibi tek bir kanalı hex ile ondalık arasında dönüştürmek için{" "}
            <ToolLink id="number-base" locale="tr">
              sayı tabanı dönüştürücüyü
            </ToolLink>{" "}
            kullanın.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "HEX'i RGB'ye nasıl dönüştürürüm?",
      answer:
        "HEX kodunu # ile veya onsuz yapıştırın ve Dönüştür'e basın. Her hex hane çifti 0 ile 255 arasında bir kanaldır, bu yüzden #FF5733, rgb(255, 87, 51) olur. Kısa biçim #F53, #FF5533 olarak okunur.",
    },
    {
      question: "HSL ile HSV arasındaki fark nedir?",
      answer:
        "İkisi de aynı ton açısını kullanır. HSL açıklığı ölçer; %50 saf renk, %100 ise beyazdır. HSV değeri ölçer; %100 tonun en parlak hâlidir. Bu yüzden aynı rengin doygunluk sayıları farklıdır: #627EEA, hsl(228, 76%, 65%) ve hsv(228, 58%, 92%) olur.",
    },
    {
      question: "HSL'yi HEX'e geri dönüştürmek neden biraz farklı bir renk veriyor?",
      answer:
        "HSL tam sayılara yuvarlanır, bu yüzden biraz hassasiyet kaybolur. #FF5733, hsl(11, 100%, 60%)'a dönüşür ve bu HSL değeri geri dönüştürüldüğünde #FF5833 olur. Kesin değer olarak HEX veya RGB'yi tutun.",
    },
    {
      question: "Renk dönüştürücü alfa, 3 haneli HEX ve renk adlarını destekliyor mu?",
      answer:
        "Evet. 3, 4, 6 ve 8 haneli HEX'i, virgüllü veya boşluklu sözdiziminde ondalıklı rgb(), rgba(), hsl() ve hsla()'yı ve 148 CSS renk adını okur. Alfa içeren bir renk 8 haneli HEX, rgba() ve hsla() olarak gösterilir; böylece #FF573380, rgba(255, 87, 51, 0.5) olur.",
    },
  ],
};
