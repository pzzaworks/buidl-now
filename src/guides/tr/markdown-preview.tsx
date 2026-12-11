import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown önizleme: yazarken işlenmiş Markdown'u görün",
  features: [
    "Her tuş vuruşunda güncellenen canlı önizleme",
    "CommonMark sözdizimi, ayrıca tablolar, üstü çizili metin ve görev listeleri",
    "Çıplak URL'lerin bağlantıya dönüştürülmesi",
    "Tek satır sonlarının satır sonu olarak korunması",
    "Ham HTML'e izin verilir ve işlenmeden önce temizlenir",
    "Kopyalama düğmesiyle oluşturulan HTML çıktısı",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Markdown'u canlı önizleyin">
        <P>
          Markdown&apos;u <strong>Markdown girdisi</strong> alanına yazın ya da yapıştırın.{" "}
          <strong>Canlı önizleme</strong> paneli, basmanız gereken bir düğme olmadan, siz yazarken
          onu işler; aşağıdaki <strong>Oluşturulan HTML</strong> alanı ise önizlemenin
          arkasındaki HTML&apos;i bir sayfaya, bir CMS&apos;e ya da bir e-posta şablonuna
          kopyalamaya hazır şekilde gösterir. Girdi boşken önizleme bunun yerine kısa bir yer
          tutucu mesaj gösterir.
        </P>
        <Pre label="Markdown girdisi">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="Oluşturulan HTML">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          Temel sözdiziminin ötesinde üç şey oldu: tek satır sonu bir <C>{"<br>"}</C>&apos;a
          dönüştü, çıplak URL bir bağlantı oldu ve <C>~~one~~</C> üstü çizili metne dönüştü.
        </P>
      </Section>

      <Section title="Hangi Markdown destekleniyor">
        <P>
          Araç, işlemeyi{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext> ile yapar;
          markdown-it{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark spesifikasyonunu</Ext> izler ve{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>&apos;dan
          tabloları ve üstü çizili metni ekler. Araç bunların üzerine GFM görev listelerini ekler.
          Dört markdown-it seçeneği açıktır:
        </P>
        <Table
          caption="İşleme seçenekleri ve etkileri"
          head={["Seçenek", "Etki", "Örnek"]}
          rows={[
            ["Line breaks", "Bir paragraf içindeki tek bir satır sonu <br> olur", "İki satır iki satır olarak kalır"],
            ["Linkify", "Çıplak URL'ler bağlantıya dönüşür", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "Düz tırnaklar kıvrık tırnak olur, (c) © olur, ... … olur",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            ["HTML", "Girdideki ham HTML etiketleri temizlendikten sonra işlenir", <C key="e">{"<kbd>Ctrl</kbd>"}</C>],
          ]}
        />
        <P>
          Başlıklar, vurgu, bağlantılar, görseller, alıntı blokları, sıralı ve sırasız listeler,
          satır içi kod, çitli (fenced) kod blokları, yatay çizgiler ve dikey çizgili tablolar
          işlenir. <C>```js</C> gibi dil belirtilmiş çitli bir blok, <C>code</C> öğesinde{" "}
          <C>class=&quot;language-js&quot;</C> alır; böylece kendi sitenizdeki bir sözdizimi
          vurgulayıcı onu tanıyabilir. Önizlemenin kendisi kodu renklendirmez.
        </P>
      </Section>

      <Section title="Görev listeleri">
        <P>
          <C>[ ]</C> veya <C>[x]</C> (ya da <C>[X]</C>) ve ardından bir boşlukla başlayan bir liste
          öğesi, GitHub&apos;daki gibi bir onay kutusuna dönüşür. Onay kutuları devre dışıdır; bu
          yüzden Markdown&apos;da yazılı olan durumu gösterirler ve önizlemede işaretlenemezler.
          Aynı listede işaretçisi olmayan öğeler madde imlerini korur.
        </P>
        <Pre label="Markdown girdisi">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="Oluşturulan HTML">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          Sınıf adları GitHub&apos;ın kullandıklarıyla aynıdır; bu yüzden GitHub tarzı görev
          listeleri için yazılmış stil sayfaları kopyalanan HTML üzerinde çalışır. İşaretçi öğenin
          en başında olmalı ve ardından bir boşluk gelmelidir: <C>- [ ]x</C>, <C>[ ]x</C>{" "}
          metnine sahip normal bir liste öğesi olarak kalır. Görev listeleri sıralı, iç içe ve
          gevşek (loose) listelerde de çalışır.
        </P>
      </Section>

      <Section title="GitHub'dan farklar">
        <P>
          Önizleme GitHub&apos;a yakındır ama birebir aynı değildir; bu, bir README&apos;yi push
          etmeden önce kontrol ederken önemlidir:
        </P>
        <Table
          caption="Önizlemenin GitHub'dan farklı olduğu yerler"
          head={["Girdi", "Bu önizleme", "GitHub README"]}
          rows={[
            [<C key="i">Text[^1]</C>, "Dipnot yok; tanımı olan [^1] bir bağlantı olarak işlenir", "Numaralı bir dipnot"],
            ["Tek bir satır sonu", "Bir <br> satır sonu", "Bir boşluk; satırlar birleşir"],
            [<C key="i">{'"quotes"'}</C>, "Kıvrık tırnaklar", "Düz tırnaklar"],
          ]}
        />
        <P>
          GitHub, issue&apos;larda ve pull request yorumlarında tek satır sonlarını gerçekten{" "}
          <C>{"<br>"}</C>&apos;a dönüştürür; bu yüzden bunlar için önizleme eşleşir. README
          dosyalarında GitHub&apos;ın da göstereceği kesin bir satır sonuna ihtiyacınız varsa
          satırı iki boşlukla ya da bir ters eğik çizgiyle bitirin.
        </P>
      </Section>

      <Section title="Ham HTML ve güvenlik">
        <P>
          Markdown ham HTML&apos;e izin verir; bu yüzden yapıştırılan bir README etiketler
          içerebilir. Herhangi bir şey gösterilmeden önce işlenen HTML, script&apos;leri ve olay
          işleyici özniteliklerini kaldıran{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>&apos;dan geçer.
          markdown-it de <C>javascript:</C> URL&apos;lerine bağlantı vermeyi reddeder ve onları
          düz metin olarak bırakır:
        </P>
        <Pre label="Markdown girdisi">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="Oluşturulan HTML">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          Oluşturulan HTML bu temizlenmiş sürümdür. Onu başka bir siteye yapıştırırsanız, o site
          kendi yazmadığı içeriği yine de temizlemelidir.
        </P>
      </Section>

      <Section title="Gizlilik">
        <P>
          İşleme tarayıcınızda gerçekleşir; Markdown yüklenmez ve saklanmaz. Tek istisna içeriğin
          kendisinden gelir: <C>![logo](https://example.com/logo.png)</C> gibi bir görsel, bir web
          sayfasındaki her görsel gibi, önizlemede gösterilmek üzere tarayıcınız tarafından o
          adresten yüklenir.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Markdown&apos;u canlı önizleme olmadan HTML&apos;e dönüştürmek için{" "}
          <ToolLink id="markdown-html" locale="tr">Markdown&apos;dan HTML&apos;e</ToolLink>{" "}
          aracını kullanın. Bir proje README&apos;sine{" "}
          <ToolLink id="readme-generator" locale="tr">README üretici</ToolLink> ile başlayın ve
          burada önizleyin. Oluşturulan işaretlemeyi{" "}
          <ToolLink id="html-formatter" locale="tr">HTML biçimlendirici</ToolLink> ile düzenleyin
          ya da verilerden{" "}
          <ToolLink id="ascii-table" locale="tr">ASCII tablo üretici</ToolLink> ile bir Markdown
          tablosu oluşturun.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Markdown'u çevrimiçi nasıl önizlerim?",
      answer:
        "Markdown'u girdi alanına yazın ya da yapıştırın. Canlı önizleme siz yazarken güncellenir; aşağıdaki Oluşturulan HTML alanı ise kopyalayabileceğiniz HTML'i gösterir.",
    },
    {
      question: "Önizleme GitHub Flavored Markdown'u destekliyor mu?",
      answer:
        "Büyük ölçüde. Tablolar, üstü çizili metin, görev listesi onay kutuları ve otomatik bağlantılar işlenir. Dipnotlar işlenmez; tek satır sonları ise satır sonuna dönüşür. GitHub bunu yorumlarda yapar ama README dosyalarında yapmaz.",
    },
    {
      question: "Markdown içinde HTML kullanabilir miyim?",
      answer:
        "Evet. Ham HTML etiketleri işlenir, ancak çıktı önce temizlenir; bu yüzden script'ler, olay işleyici öznitelikleri ve javascript: bağlantıları kaldırılır ya da metin olarak bırakılır.",
    },
    {
      question: "Tırnaklarım HTML'de neden farklı görünüyor?",
      answer:
        "Typographer seçeneği açıktır; bu yüzden düz tırnaklar kıvrık tırnaklara, (c) ve ... gibi diziler de © ve … karakterlerine dönüşür. GitHub bunu yapmaz.",
    },
    {
      question: "Markdown'um bir sunucuya gönderiliyor mu?",
      answer:
        "Hayır. Tarayıcınızda işlenir ve saklanmaz. Markdown'da başvurulan görseller, önizlemenin onları gösterebilmesi için URL'lerinden yüklenir.",
    },
  ],
};
