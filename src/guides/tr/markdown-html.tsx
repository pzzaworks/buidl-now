import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown'dan HTML'e ve HTML'den yeniden Markdown'a dönüştürücü",
  features: [
    "Siz yazdıkça Markdown'dan HTML'e, GitHub Flavored Markdown tabloları ve üstü çizili metinle",
    "Siz yazdıkça HTML'den Markdown'a, ATX başlıkları ve çitli (fenced) kod bloklarıyla",
    "Markdown'dan üretilen HTML temizlenir: betikler, olay işleyiciler ve javascript: bağlantıları kaldırılır",
    "İki alanın içeriğini yer değiştiren Değiştir düğmesi",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Markdown ve HTML'i iki yönde dönüştürün">
        <P>
          Sayfada iki alan vardır: üstte <strong>Markdown</strong>, altta <strong>HTML</strong>.
          Herhangi birine yazdığınızda ya da yapıştırdığınızda diğeri her tuş vuruşunda yeniden
          yazılır; bu yüzden bir dönüştür düğmesi yoktur. Aradaki yuvarlak{" "}
          <strong>Değiştir</strong> düğmesi iki metni yeniden dönüştürmeden, oldukları gibi yer
          değiştirir; bir sonucu diğer alana taşıyıp oradan düzenlemeye devam etmek istediğinizde
          işe yarar.
        </P>
        <P>
          Bir alanı temizlemek diğerini de temizler; böylece artık eşleşmeyen bir sonuç asla
          görünmez. Ayrıştırıcı hata fırlatırsa diğer alan boşaltılır ve mesaj, alanların arasındaki
          kırmızı bir kutuda görünür.
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="Hangi Markdown türünü okur?">
        <P>
          Markdown&apos;dan HTML&apos;e dönüştürme,{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext> ile{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext> uzantılarını
          izleyen varsayılan ayarlarıyla <Ext href="https://marked.js.org/">marked</Ext>{" "}
          ayrıştırıcısını kullanır. Pratikte bunun anlamı şudur:
        </P>
        <List>
          <Item>
            Dikey çizgili (pipe) tablolar <C>{"<thead>"}</C> ve <C>{"<tbody>"}</C> içeren bir{" "}
            <C>{"<table>"}</C> olur.
          </Item>
          <Item>
            <C>~~old~~ new</C>, <C>{"<p><del>old</del> new</p>"}</C> olur.
          </Item>
          <Item>
            <C>```js</C> gibi dil belirtilmiş bir çit, <C>{"<code>"}</C> öğesine{" "}
            <C>class=&quot;language-js&quot;</C> ekler; böylece bir sözdizimi vurgulayıcıya hazır
            olur.
          </Item>
          <Item>
            Bir paragraf içindeki tek satır sonu HTML&apos;de <C>{"<br>"}</C> olmaz, yeni satır
            karakteri olarak korunur: iki satırdaki <C>line one</C> ve <C>line two</C> tek bir{" "}
            <C>{"<p>"}</C> içinde kalır. Satırı kırmak için satırı iki boşluk ya da ters eğik
            çizgiyle bitirin veya boş bir satır bırakın.
          </Item>
        </List>
      </Section>

      <Section title="HTML'den Markdown'a">
        <P>
          Ters yön, <C>#</C> tarzı başlıklar, çitli kod blokları ve vurgu için <C>*</C> yazacak
          şekilde ayarlanmış{" "}
          <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext> kütüphanesini kullanır.
          Listeler, her Markdown işleyicisinin kabul ettiği şekilde <C>*</C> ve ardından üç boşluk
          kullanır.
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          Markdown&apos;da anlam taşıyacak karakterler düz metinde göründüklerinde kaçış
          karakteriyle yazılır: <C>{"<p>Use * and _ literally</p>"}</C>,{" "}
          <C>Use \* and \_ literally</C> olur.
        </P>
      </Section>

      <Section title="Gidiş dönüşte neler kaybolur?">
        <P>
          Markdown&apos;ın özellikleri HTML&apos;den azdır; bu yüzden HTML&apos;i Markdown&apos;a
          dönüştürmek, Markdown karşılığı olmayan her şeyi kaybettirir. Bu durumlar doğrudan
          dönüştürücünün çıktısıdır:
        </P>
        <Table
          caption="Markdown'a dönüştürüldüğünde değişen HTML"
          head={["HTML girdisi", "Markdown çıktısı", "Neden"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "Her hücre ayrı bir paragrafta",
              "Tablolar, burada kullanılan HTML'den Markdown'a kurallarının parçası değildir",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "Kalın ve italik korunur, üstü çizili metin düşer",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "Markdown karşılığı olmayan etiketlerden yalnızca metinleri kalır",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "Script ve style blokları koddur, bu yüzden tamamen dışarıda bırakılır",
            ],
          ]}
        />
      </Section>

      <Section title="Markdown içindeki ham HTML temizlenir">
        <P>
          Markdown ham HTML&apos;e izin verir ve ayrıştırıcı, CommonMark&apos;ın istediği gibi onu
          olduğu gibi geçirir. HTML alanı bir sayfaya yapıştırılmak için tasarlandığından, üretilen
          HTML gösterilmeden önce, alanın altındaki notta da belirtildiği gibi{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>&apos;dan geçer. Betikler,{" "}
          <C>iframe</C> öğeleri, <C>onerror</C> gibi olay işleyici öznitelikleri ve{" "}
          <C>javascript:</C> bağlantı hedefleri kaldırılır; <C>{"<kbd>"}</C>,{" "}
          <C>{"<details>"}</C> ve <C>{"<img>"}</C> gibi zararsız etiketler kalır.
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          Yalnızca <C>{"<script>alert(1)</script>"}</C> içeren bir Markdown alanı boş bir HTML
          alanı verir. Temizleme işaretlemeyi de normalleştirir: öznitelik değerleri her zaman
          tırnak içine alınır ve ayrıştırıcının kaçış karakteriyle yazdığı <C>&quot;</C> gibi
          karakterler, HTML&apos;in izin verdiği yerlerde düz karakter olarak yazılır. HTML alanına
          kendiniz yazdığınız ya da yapıştırdığınız metin temizlenmez, çünkü bu metin yalnızca
          Markdown&apos;a dönüştürülür.
        </P>
      </Section>

      <Section title="Yaygın kullanımlar">
        <List>
          <Item>
            Bir README&apos;yi ya da changelog girdisini bir web sitesi, bülten ya da CMS alanı
            için HTML&apos;e dönüştürmek.
          </Item>
          <Item>
            Bir sayfayı CMS&apos;ten ya da zengin metin editöründen bir dokümantasyon deposu için
            Markdown&apos;a taşımak.
          </Item>
          <Item>
            Bir Markdown parçasının nasıl ayrıştırılacağını kontrol etmek, örneğin bir listenin ya
            da kod çitinin tanınıp tanınmadığını.
          </Item>
        </List>
        <P>
          HTML kaynağı yerine işlenmiş sonucu görmek için{" "}
          <ToolLink id="markdown-preview" locale="tr">
            Markdown önizlemeyi
          </ToolLink>{" "}
          kullanın. Üretilen HTML&apos;i girintilemek için onu{" "}
          <ToolLink id="html-formatter" locale="tr">
            HTML biçimlendiriciye
          </ToolLink>{" "}
          yapıştırın; HTML&apos;i bir sayfada düz metin olarak göstermek için ise{" "}
          <ToolLink id="html-encoder" locale="tr">
            HTML kodlayıcıyla
          </ToolLink>{" "}
          kaçış karakterlerine dönüştürün. Sıfırdan bir README mi başlatıyorsunuz?{" "}
          <ToolLink id="readme-generator" locale="tr">
            README üretici
          </ToolLink>{" "}
          Markdown&apos;ı sizin için oluşturur.
        </P>
      </Section>

      <Section title="Gizlilik">
        <P>
          İki dönüştürücü de tarayıcınızda çalışan JavaScript kütüphaneleridir. Araç metninizle
          hiçbir ağ isteği yapmaz ve onu saklamaz; bu yüzden taslaklar, iç belgeler ve
          yayımlanmamış yazılar cihazınızda kalır.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Markdown'ı HTML'e nasıl dönüştürürüm?",
      answer:
        "Markdown'ı Markdown alanına yapıştırın. HTML, siz yazdıkça CommonMark kuralları ile GitHub Flavored Markdown tabloları ve üstü çizili metin kullanılarak HTML alanında görünür.",
    },
    {
      question: "HTML'i yeniden Markdown'a dönüştürebilir miyim?",
      answer:
        "Evet. HTML'i HTML alanına yapıştırın; Markdown alanı siz yazdıkça # başlıklar, çitli kod blokları ve vurgu ile liste öğeleri için * kullanılarak yeniden yazılır.",
    },
    {
      question: "Markdown'a dönüştürürken HTML tablom neden kayboldu?",
      answer:
        "Burada kullanılan HTML'den Markdown'a kurallarında tablo desteği yoktur; bu yüzden her hücrenin metni ayrı bir paragraf olarak çıkar. Üstü çizili metin ve span gibi stil etiketleri de düşer, yalnızca metinleri kalır.",
    },
    {
      question: "Dönüştürücü Markdown'daki script etiketlerini kaldırıyor mu?",
      answer:
        "Evet. Markdown'dan üretilen HTML, DOMPurify ile temizlenir; bu yüzden script etiketleri, iframe'ler, onerror gibi olay işleyici öznitelikleri ve javascript: bağlantıları kaldırılır. kbd, details ve img gibi zararsız HTML korunur.",
    },
    {
      question: "Metnim bir yere yükleniyor mu?",
      answer:
        "Hayır. İki dönüştürme de tarayıcınızda çalışır ve araç girdinizi göndermez ya da saklamaz.",
    },
  ],
};
