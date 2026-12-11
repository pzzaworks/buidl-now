import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS biçimlendirici ve küçültücü",
  features: [
    "CSS'i Prettier ile biçimlendirin: her satırda bir bildirim, iç içe bloklar girintili",
    "Yorumları ve CSS'in yok saydığı boşlukları kaldırarak CSS'i küçültün",
    "Metinler, url() değerleri ve anlamlı seçici boşlukları olduğu gibi korunur",
    "Biçimlendirme sırasında sözdizimi hataları satır ve sütun bilgisiyle bildirilir",
    "Sonucu tek tıkla kopyalayın",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="CSS'i biçimlendirin ya da küçültün">
        <P>
          Üstten <strong>Biçimlendir</strong> ya da <strong>Küçült</strong> seçeneğini seçin, stil
          sayfanızı <strong>CSS girişi</strong> alanına yapıştırın ve altındaki, modla aynı adı
          taşıyan düğmeye basın. Sonuç, kopyalama düğmesiyle birlikte{" "}
          <strong>Biçimlendirilmiş CSS</strong> ya da <strong>Küçültülmüş CSS</strong> alanında
          görünür. Mod değiştirmek sonucu temizler, <strong>Sıfırla</strong> ise iki kutuyu da
          temizler.
        </P>
        <Pre label="CSS girişi">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="Biçimlendirilmiş CSS">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="Biçimlendir nasıl çalışır">
        <P>
          Biçimlendir, stil sayfasını <Ext href="https://prettier.io/">Prettier</Ext> ile
          ayrıştırır ve yeniden yazdırır: bir listedeki her seçici kendi satırında, her bildirim
          iki noktadan sonra bir boşluk ve sonunda noktalı virgülle kendi satırında yer alır ve her
          iç içe geçme düzeyi iki boşluk daha girintilenir. Buna <C>@media</C> ve{" "}
          <C>@supports</C> içindeki kurallar ile yerel CSS iç içe yazımı (nesting) da dahildir:
        </P>
        <Pre label="Biçimlendirilmiş CSS">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="Biçimlendirilmiş CSS">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          Yorumlar korunur. Metinler ve <C>url()</C> değerleri yazıldığı gibi bırakılır; bu yüzden{" "}
          <C>{`content: "a;b"`}</C> içindeki ya da bir data URL&apos;deki noktalı virgül yerinde
          kalır:
        </P>
        <Pre label="Biçimlendirilmiş CSS">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          Stil sayfası ayrıştırıldığı için geçersiz CSS biçimlendirilmek yerine bildirilir:{" "}
          <C>{".a { color: red"}</C>, <C>CssSyntaxError: Unclosed block (1:1)</C> hatasını
          gösterir.
        </P>
      </Section>

      <Section title="Küçült neleri kaldırır">
        <P>
          Küçült, stil sayfasını token token okur. <C>{"/*!"}</C> ile işaretlenmiş lisans yorumları
          dahil yorumları, satır sonlarını ve girintileri siler; <C>{"{"}</C>, <C>{"}"}</C>,{" "}
          <C>;</C>, <C>,</C>, <C>{">"}</C> ve <C>~</C> çevresindeki, <C>:</C> ve <C>(</C>{" "}
          sonrasındaki, <C>)</C> ve <C>!</C> öncesindeki boşlukları kaldırır. Diğer ardışık
          boşluklar tek bir boşluğa dönüşür; böylece <C>4px 8px</C> gibi değerler ve{" "}
          <C>calc()</C> içinde <C>+</C> ile <C>-</C> çevresinde gereken boşluklar ayırıcılarını
          korur.
        </P>
        <Pre label="CSS girişi">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="Küçültülmüş CSS">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          Metinler, <C>url()</C> değerleri ve kaçışlı karakterler değiştirilmeden kopyalanır. İki
          noktadan önceki bir boşluk korunur, çünkü bir seçicide bu boşluk alt öğe (descendant)
          birleştiricisidir: <C>.list :first-child</C> (<C>.list</C> içindeki herhangi bir ilk
          çocuk öğe), <C>.list:first-child</C> ile aynı şey değildir.
        </P>
        <Pre label="Küçültülmüş CSS">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          Küçült sözdizimini kontrol etmez ve değerleri yeniden yazmaz: renkler, birimler, sıfırlar
          ve bir kuralın son noktalı virgülü yazıldığı gibi kalır, yinelenen kurallar
          birleştirilmez. <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> ya da{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> gibi derleme araçları daha
          ileri gider ve genellikle daha fazla tasarruf sağlar. Sunucular bunun üzerine CSS&apos;i
          gzip ya da Brotli ile sıkıştırır; bu da tekrarlanan boşlukları iyi küçültür. Bu yüzden
          küçültme en çok satır içi stiller ve boyutu sınırlı ortamlar için önemlidir.
        </P>
      </Section>

      <Section title="CSS'te boşluklar nasıl işler">
        <P>
          Metinlerin dışında CSS, ardışık boşlukları, sekmeleri ve satır sonlarını tek bir boşlukla
          aynı kabul eder; süslü parantezler, noktalı virgüller ve virgüller çevresinde boşluk
          isteğe bağlıdır. Bu yüzden iki mod da anlamı değiştirmeden düzeni serbestçe
          değiştirebilir. İstisnalar, bir seçicideki boşluğun kendisinin bir operatör olduğu alt
          öğe birleştiricisi ve <C>calc()</C> içinde çevrelerinde boşluk gereken <C>+</C> ile{" "}
          <C>-</C> operatörleridir. Kurallar{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>{" "}
          belgesinde yer alır.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Biçimlendirme ve küçültme tarayıcınızda çalışır. Araç ağ üzerinden hiçbir şey göndermez
          ve hiçbir şey saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Sayfanın geri kalanı için{" "}
            <ToolLink id="html-formatter" locale="tr">HTML biçimlendirici</ToolLink> ve{" "}
            <ToolLink id="js-formatter" locale="tr">JavaScript biçimlendirici</ToolLink>.
          </Item>
          <Item>
            HEX, RGB ve HSL değerleri için{" "}
            <ToolLink id="color-converter" locale="tr">Renk dönüştürücü</ToolLink>.
          </Item>
          <Item>
            Bildirimleri görsel olarak yazmak için{" "}
            <ToolLink id="box-shadow-generator" locale="tr">Box shadow üretici</ToolLink>,{" "}
            <ToolLink id="gradient-generator" locale="tr">gradyan üretici</ToolLink> ve{" "}
            <ToolLink id="border-radius-generator" locale="tr">border radius üretici</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CSS'i çevrimiçi nasıl biçimlendiririm?",
      answer:
        "Biçimlendir seçeneğini seçin, CSS'i yapıştırın ve Biçimlendir düğmesine basın. Prettier her bildirimi kendi satırına koyar, iç içe blokları 2 boşlukla girintiler ve yorumları, metinleri ve url() değerlerini yazıldığı gibi korur.",
    },
    {
      question: "CSS'i nasıl küçültürüm?",
      answer:
        "Küçült seçeneğini seçin, CSS'i yapıştırın ve Küçült düğmesine basın. Yorumlar, satır sonları ve CSS'in yok saydığı boşluklar kaldırılır; metinler, url() değerleri ve alt öğe seçicisinin boşluğu ise korunur.",
    },
    {
      question: "Biçimlendirici CSS'imi doğrular mı?",
      answer:
        "Biçimlendir doğrular: stil sayfasını ayrıştırır ve kapatılmamış bir blok gibi bir sözdizimi hatasını satır ve sütun bilgisiyle gösterir. Küçült sözdizimini kontrol etmez.",
    },
    {
      question: "Küçültme CSS'imi bozabilir mi?",
      answer:
        "Bozmayacak şekilde tasarlanmıştır. Yalnızca CSS'in yok saydığı yorumları ve boşlukları kaldırır; metinleri, url() değerlerini, bir pseudo-class öncesindeki alt öğe birleştiricisini ve calc() içinde gereken boşlukları korur.",
    },
  ],
};
