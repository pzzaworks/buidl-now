import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML varlık kodlayıcı ve kod çözücü",
  features: [
    "& < > \" ' ve / karakterlerini HTML varlıkları olarak kaçışlama",
    "Aynı varlıkları ve ek olarak &apos; değerini, her seferinde bir katman olacak şekilde yeniden karakterlere çözme",
    "Düzenlenebilir iki kutu; her iki yönde kodlama ve kod çözme",
    "ASCII olmayan metin değiştirilmeden bırakılır",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="HTML varlıklarını kodlayın veya çözün">
        <P>
          Aracın iki kutusu vardır. <strong>Düz metin</strong> alanına yazın veya yapıştırın ve{" "}
          <strong>HTML kodlanmış metin</strong> alanını kaçışlanmış sürümle doldurmak için{" "}
          <strong>Kodla</strong> düğmesine basın. Kaçışlanmış metni alttaki kutuya yapıştırıp{" "}
          <strong>Çöz</strong> düğmesine basarak karakterleri üstteki kutuda geri alın. İki kutu da
          düzenlenebilir kalır, böylece ileri geri gidebilirsiniz; <strong>Sıfırla</strong> ikisini
          de temizler.
        </P>
        <Pre label="Düz metin">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="HTML kodlanmış metin">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          Bir sayfaya yapıştırıldığında kodlanmış sürüm, bir bağlantı oluşturmak yerine işaretlemeyi
          metin olarak gösterir. Dokümantasyonlar HTML kaynağını bu şekilde gösterir, şablonlar da
          kullanıcı girdisinin etikete dönüşmesini bu şekilde engeller.
        </P>
      </Section>

      <Section title="Hangi karakterler kodlanır?">
        <Table
          caption="Kodlayıcının değiştirdiği karakterler"
          head={["Karakter", "Varlık", "Neden önemli"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "Her varlığı başlatır, bu yüzden düz bir & önce kaçışlanmalıdır"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "Bir etiketi başlatır"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "Bir etiketi bitirir"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "Çift tırnaklı bir öznitelik değerini bitirir"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "Tek tırnaklı bir öznitelik değerini bitirir"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "HTML bunu zorunlu tutmaz; ek önlem olarak kaçışlanır, zararsızdır"],
          ]}
        />
        <P>
          Aksanlı harfler, semboller ve emojiler dahil diğer her şey değişmeden geçer:{" "}
          <C>café © 2024 →</C> tam olarak olduğu gibi kalır. Bu, UTF-8 olarak sunulan sayfalar için
          doğrudur ve bugün neredeyse her sayfa böyle sunulur. Araç karakterleri{" "}
          <C>{"&copy;"}</C> veya <C>{"&eacute;"}</C> gibi adlandırılmış varlıklara dönüştürmez.
        </P>
        <P>
          Karakter referansları olarak da adlandırılan varlıkların kuralları{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          &apos;da yer alır.
        </P>
      </Section>

      <Section title="Çöz neleri anlar?">
        <P>
          Çöz, kodlayıcının varlıklarını ve ek olarak <C>{"&apos;"}</C> değerini birebir geri
          çevirir: <C>{"&amp;"}</C>, <C>{"&lt;"}</C>, <C>{"&gt;"}</C>, <C>{"&quot;"}</C>,{" "}
          <C>{"&#39;"}</C>, <C>{"&#x2F;"}</C> ve <C>{"&apos;"}</C>. Böylece{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C>,{" "}
          <C>{"<p>Fish & Chips</p>"}</C> olur.
        </P>
        <P>Tam kapsamlı bir HTML varlık çözücü değildir. Şunlar olduğu gibi kalır:</P>
        <List>
          <Item>
            <C>{"&copy;"}</C>, <C>{"&nbsp;"}</C> veya <C>{"&eacute;"}</C> gibi diğer adlandırılmış
            varlıklar.
          </Item>
          <Item>
            <C>{"&#60;"}</C>, <C>{"&#x27;"}</C> veya küçük harfli <C>{"&#x2f;"}</C> gibi farklı
            yazımlardaki sayısal referanslar.
          </Item>
          <Item>
            <C>{"&QUOT;"}</C> gibi farklı büyük/küçük harf kullanımındaki varlıklar.
          </Item>
        </List>
        <P>
          Çöz, tam olarak bir kaçış katmanını kaldırır; yani Kodla işleminin tersidir. İki kez
          kaçışlanmış metin, <C>{"&amp;lt;b&amp;gt;"}</C>, <C>{"&lt;b&gt;"}</C> olur; bu sonucu
          yeniden çözmek <C>{"<b>"}</C> verir. Bu sayede bir değerin kaç kez kaçışlandığını görmek
          kolaylaşır. Herhangi bir karakterin sayısal referansları için{" "}
          <ToolLink id="unicode-escape" locale="tr">
            Unicode kaçış aracı
          </ToolLink>
          , HTML modunda <C>{"&#x...;"}</C> ve <C>{"&#...;"}</C> biçimlerini çözer.
        </P>
      </Section>

      <Section title="Kaçışlama ve XSS">
        <P>
          Siteler arası betik çalıştırma (XSS), kullanıcı girdisi bir sayfaya işaretleme olarak
          ulaştığında gerçekleşir. Girdiyi kodlamak <C>{"<script>alert(1)</script>"}</C> ifadesini{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C> hâline getirir; tarayıcı bunu metin
          olarak gösterir ve asla çalıştırmaz.
        </P>
        <P>
          Bu tür bir kaçışlama iki yeri korur: etiketler arasındaki metni ve tırnak içindeki
          öznitelik değerlerini. Girdiyi bir <C>{"<script>"}</C> bloğunun, <C>onclick</C> gibi bir
          olay işleyicisinin, bir URL&apos;nin (bir <C>javascript:</C> bağlantısı hiç özel karakter
          gerektirmez), CSS&apos;in veya tırnaksız bir özniteliğin içinde güvenli hâle getirmez.{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>
          , her bağlam için geçerli kuralı ele alır.
        </P>
        <P>
          Uygulama kodunda, framework&apos;ünüzün sizin için yaptığı kaçışlamayı tercih edin: React,
          Vue, Angular, Svelte ve çoğu sunucu şablon motoru, yerleştirilen değerleri varsayılan
          olarak kaçışlar. Bu aracı dokümanlara HTML örnekleri yazmak, bir CMS alanı için bir kod
          parçası hazırlamak veya bir değerin kaçışlanmış hâlinin nasıl göründüğünü kontrol etmek
          gibi tek seferlik işler için kullanın.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Kodlama ve kod çözme, tarayıcınızda yapılan basit metin değiştirmeleridir. Araç ağ
          üzerinden hiçbir şey göndermez ve hiçbir şey saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="tr">
              URL kodlayıcı
            </ToolLink>
            : bir URL&apos;ye veya sorgu dizesine yerleştirilen değerler için.
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="tr">
              Dizeleri kaçışlayın ve kaçışı kaldırın
            </ToolLink>
            : dize sabitlerindeki gibi <C>{"\\n"}</C> ve <C>{'\\"'}</C> türünden ters eğik çizgi
            dizileriyle.
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="tr">
              HTML biçimlendirici
            </ToolLink>
            : işaretlemeyi kaçışlamadan önce girintilemek için.
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="tr">
              Markdown&apos;dan HTML&apos;e
            </ToolLink>
            : işaretlemeyi en başta üretmek için.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "HTML özel karakterleri nasıl kaçışlanır?",
      answer:
        "Metni Düz metin alanına yapıştırın ve Kodla düğmesine basın. & < > \" ' ve / karakterleri &amp; &lt; &gt; &quot; &#39; ve &#x2F; ile değiştirilir, geri kalan her şey değişmeden bırakılır.",
    },
    {
      question: "HTML varlıkları nasıl çözülür?",
      answer:
        "Kodlanmış metni HTML kodlanmış metin alanına yapıştırın ve Çöz düğmesine basın. Araç &amp; &lt; &gt; &quot; &#39; &#x2F; ve &apos; varlıklarını çözer. &copy; veya &#60; gibi diğer adlandırılmış ve sayısal varlıklar olduğu gibi bırakılır.",
    },
    {
      question: "HTML kodlaması XSS'i önler mi?",
      answer:
        "Etiketler arasındaki metinde ve tırnak içindeki öznitelik değerlerinde XSS'i önler. Script bloklarının, olay işleyici özniteliklerinin, URL'lerin, CSS'in veya tırnaksız özniteliklerin içinde yeterli değildir; bunların her biri kendi kodlamasını veya doğrulamasını gerektirir.",
    },
    {
      question: "Aksanlı harfler ve emojiler neden kodlanmıyor?",
      answer:
        "HTML'de özel bir anlamları yoktur. UTF-8 olarak sunulan bir sayfada olduğu gibi görünebilirler; bu yüzden araç yalnızca işaretlemeyi değiştirebilecek karakterleri kaçışlar.",
    },
  ],
};
