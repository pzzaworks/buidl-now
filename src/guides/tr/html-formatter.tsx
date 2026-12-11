import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML biçimlendirici: HTML'yi çevrimiçi güzelleştirin veya küçültün",
  features: [
    "HTML'yi Prettier ile, her iç içe seviye için 2 boşlukla biçimlendirme",
    "Satır içi öğeler, pre blokları ve satır içi script ile style'lar doğru şekilde işlenir",
    "Yorumları ve tarayıcının göstermediği boşlukları kaldırarak HTML'yi küçültme",
    "Biçimlendirme sırasında hatalı işaretleme satır ve sütun bilgisiyle bildirilir",
    "Sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="HTML'yi biçimlendirin veya küçültün">
        <P>
          Üstten bir mod seçin, <strong>Biçimlendir</strong> veya <strong>Küçült</strong>;
          işaretlemenizi <strong>HTML girişi</strong> alanına yapıştırın ve{" "}
          <strong>HTML biçimlendir</strong> ya da <strong>HTML küçült</strong> düğmesine basın.
          Sonuç aşağıda, kopyalama düğmesiyle birlikte <strong>Biçimlendirilmiş HTML</strong>{" "}
          veya <strong>Küçültülmüş HTML</strong> olarak görünür. Mod değiştirmek önceki sonucu
          temizler, <strong>Sıfırla</strong> ise iki alanı da boşaltır.
        </P>
        <P>
          Biçimlendir modu işaretlemeyi <Ext href="https://prettier.io/">Prettier</Ext> ile
          ayrıştırır ve alt öğeleri iki boşlukla girintiler. Başlık veya liste öğesi gibi kısa
          öğeler tek satırda kalır.{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            HTML standardının
          </Ext>{" "}
          kapanış etiketi olmadan tanımladığı void öğeler (<C>meta</C>, <C>img</C>, <C>br</C>,{" "}
          <C>input</C>, <C>link</C> ve diğerleri) <C>{" />"}</C> sonu alır; yorumlar korunur:
        </P>
        <Pre label="Girdi">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="HTML biçimlendir">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          Aynı girdide Küçült modu yorumu ve etiketler arasındaki boşlukları kaldırır, geri kalan
          her şeyi korur:
        </P>
        <Pre label="HTML küçült">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="Biçimlendir modu işaretlemenizi nasıl okur">
        <P>
          İşaretleme ayrıştırıldığı için biçimlendirici hangi öğelerin satır içi olduğunu bilir.
          Bağlantı ve vurgu içeren metin bir paragraf olarak bir arada kalır ve tarayıcının
          boşlukları gösterdiği yerler değiştirilmeden 80 karakterde satır kaydırılır:
        </P>
        <Pre label="HTML biçimlendir">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          Satır içi iki öğe aralarında boşluk olmadan bitişik olduğunda, satır sonu eklemek
          görünür bir boşluk eklemek anlamına gelir. Prettier bunun yerine etiketin içinden
          böler, böylece <C>{">"}</C> bir sonraki satıra geçer. Alışılmadık görünür, ancak sayfa
          tam olarak önceki gibi görüntülenir:
        </P>
        <Pre label="HTML biçimlendir">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          <C>{"<script>"}</C> ve <C>{"<style>"}</C> içerikleri JavaScript ve CSS olarak
          biçimlendirilir; bu yüzden bir script içindeki <C>{"<"}</C> bir etiket değil,
          karşılaştırmadır. <C>{"<pre>"}</C> içeriği boşluklarını tam olarak korur; biçimlendirici
          yalnızca <C>{"<pre>"}</C> etiketinin hemen ardından, tarayıcıların yok saydığı bir satır
          sonu ekler:
        </P>
        <Pre label="HTML biçimlendir">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="HTML biçimlendir">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          Ayrıştırıcının okuyamadığı işaretleme biçimlendirilmek yerine bildirilir.{" "}
          <C>{"<div><span>x</div>"}</C> için hata <C>{'Unexpected closing tag "div".'}</C> ile
          başlar ve <C>(1:13)</C> konumuyla biter. Yine de biçimlendirici bir doğrulayıcı
          değildir: tam bir kontrol için{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext> kullanın.
        </P>
      </Section>

      <Section title="Küçült modu neleri kaldırır">
        <P>
          Küçült modu işaretlemeyi etiketler, metin ve ham metin olarak okur. Yorumları kaldırır,
          metindeki her ardışık boşluk dizisini tek bir boşluğa indirir ve <C>p</C>, <C>div</C>,{" "}
          <C>li</C> veya <C>body</C> gibi blok düzeyindeki bir etikete bitişik ya da <C>head</C>{" "}
          öğeleri arasında kalan boşlukları atar, çünkü tarayıcılar orada bunları göstermez.
          Satır içi öğeler arasındaki tek boşluk ise korunur, böylece sözcükler birbirine
          yapışmaz:
        </P>
        <Pre label="Girdi">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="HTML küçült">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          Etiketlerin içinde öznitelikler arasındaki boşluklar tek bir boşluğa dönüşür, öznitelik
          değerleri ise yazıldığı gibi korunur. <C>pre</C>, <C>textarea</C>, <C>script</C>,{" "}
          <C>style</C> ve <C>title</C> içerikleri değiştirilmeden kopyalanır; yani <C>a</C>, bir
          satır sonu ve girintili bir <C>b</C> içeren bir <C>pre</C> bloğu olduğu gibi kalır.
          Satır içi script ve style&apos;lar küçültülmez; buna ihtiyacınız varsa önce onları{" "}
          <ToolLink id="js-formatter" locale="tr">JavaScript</ToolLink> veya{" "}
          <ToolLink id="css-formatter" locale="tr">CSS</ToolLink> küçültücüden geçirin.
        </P>
        <P>
          Küçült modu işaretlemeyi kontrol etmez ve neyin satır içi olduğuna etiket adına bakarak
          karar verir. CSS&apos;iniz satır içi bir öğeyi bloğa ya da tersine dönüştürüyorsa veya{" "}
          <C>pre</C> dışındaki bir öğeye <C>white-space: pre</C> uyguluyorsa çıktının o kısmını
          kontrol edin.
        </P>
      </Section>

      <Section title="Ne zaman biçimlendirmeli, ne zaman küçültmeli">
        <P>
          Sizin yazmadığınız işaretlemeyi okumak için biçimlendirin: bir sayfa kaynağı, bir
          framework&apos;ün oluşturduğu bir şablon, bir e-posta şablonu ya da tarayıcının
          geliştirici araçlarından kopyalanan HTML. Elle düzenlemeden önce hangi öğenin nerede
          kapandığını görmenin de hızlı bir yoludur.
        </P>
        <P>
          Boyut okunabilirlikten daha önemli olduğunda küçültün; örneğin bir JSON string&apos;inde
          veya bir ortam değişkeninde saklanan bir HTML parçası. Üretimdeki sayfalarda sunucunun
          gzip veya Brotli sıkıştırması genellikle boşluk kaldırmaktan daha fazla tasarruf sağlar
          ve derleme araçları satır içi script ve style&apos;ları da aynı anda küçültebilir.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Biçimlendirme ve küçültme tarayıcınızda çalışır. Araç işaretlemenizi hiçbir yere
          göndermez, saklamaz ve paylaşım bağlantısı sunmaz; bu yüzden şirket içi URL&apos;ler veya
          müşteri verileri içeren bir şablonu yapıştırmak onu yayımlamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          HTML&apos;yi bir sayfa içinde metin olarak göstermek için{" "}
          <ToolLink id="html-encoder" locale="tr">HTML kodlayıcı</ToolLink> ile escape edin.
          Markdown&apos;ı HTML&apos;ye dönüştürmek için{" "}
          <ToolLink id="markdown-html" locale="tr">Markdown&apos;dan HTML&apos;e</ToolLink> aracını
          kullanın ya da sonucu{" "}
          <ToolLink id="markdown-preview" locale="tr">Markdown önizleme</ToolLink> ile canlı
          olarak görün. XML belgeleri ve feed&apos;ler için{" "}
          <ToolLink id="xml-formatter" locale="tr">XML biçimlendirici</ToolLink> girdinin iyi
          biçimlendirilmiş olduğunu da kontrol eder.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "HTML'yi çevrimiçi nasıl güzelleştiririm?",
      answer:
        "Biçimlendir'i seçin, HTML'yi girdi alanına yapıştırın ve HTML biçimlendir düğmesine basın. Prettier onu her iç içe seviye için iki boşlukla girintiler, satır içi öğeleri metinleriyle birlikte tutar ve satır içi script ile style'ları biçimlendirir; sonucu kopyalayabilirsiniz.",
    },
    {
      question: "HTML biçimlendirici HTML'mi doğrular mı?",
      answer:
        "Biçimlendir modu, eşleşmeyen bir kapanış etiketi gibi ayrıştıramadığı işaretlemeyi satır ve sütun bilgisiyle bildirir. Tam bir doğrulayıcı değildir; bunun için W3C Nu HTML Checker kullanın. Küçült modu işaretlemeyi kontrol etmez.",
    },
    {
      question: "HTML küçültme neleri kaldırır?",
      answer:
        "Yorumları, blok düzeyindeki etiketlerin yanındaki ve head öğeleri arasındaki boşlukları, etiketlerin içindeki fazla boşlukları ve metinde tek bir boşluğa dönüşen tekrarlı boşlukları. Öznitelik değerleri ile pre, textarea, script ve style içerikleri korunur.",
    },
    {
      question: "HTML'yi küçültmek sayfamı bozabilir mi?",
      answer:
        "Tarayıcıların varsayılan olarak gösterdiği boşlukları korur: satır içi öğeler arasındaki tek boşluk ile pre ve textarea içindeki her şey. Kaldırılan bir boşluğun önem kazanmasına yalnızca bir öğenin display veya white-space değerini değiştiren CSS yol açabilir.",
    },
    {
      question: "HTML'm bir sunucuya gönderiliyor mu?",
      answer:
        "Hayır. Biçimlendirme ve küçültme tarayıcınızda gerçekleşir; araç işaretlemeyi yüklemez veya saklamaz.",
    },
  ],
};
