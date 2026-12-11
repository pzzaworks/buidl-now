import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "XML biçimlendirici: XML'i çevrimiçi güzelleştirin ve kontrol edin",
  features: [
    "XML'i her seviye için 2 boşlukla girintileme",
    "Tarayıcının XML ayrıştırıcısıyla iyi biçimlilik (well-formedness) kontrolü",
    "Hatalı XML için çıktı yerine ayrıştırıcı hata mesajı",
    "Metin, CDATA bölümleri, yorumlar ve karışık içerik tam olarak yazıldığı gibi korunur",
    "Sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="XML'i çevrimiçi biçimlendirin">
        <P>
          XML&apos;i <strong>XML girdisi</strong> alanına yapıştırın ve{" "}
          <strong>XML&apos;i biçimlendir</strong> düğmesine basın. Belge iyi biçimliyse{" "}
          <strong>Biçimlendirilmiş XML</strong> kutusu onu her seviye için 2 boşlukla girintilenmiş,
          kopyalamaya hazır şekilde gösterir. Değilse çıktı yerine tarayıcınızın XML
          ayrıştırıcısından gelen hata mesajını alırsınız; böylece bozuk bir belge asla sessizce
          &quot;düzeltilmez&quot;.
        </P>
        <P>
          Biçimlendirici yalnızca etiketler arasındaki boşlukları değiştirir. Yalnızca alt öğeler
          içeren her öğe girintili satırlara bölünür. Metin, bir CDATA bölümü içeren ya da hiçbir
          şey içermeyen bir öğe tek satırda, tam olarak yazıldığı gibi kopyalanır; bu da{" "}
          <C>{"<p>Hello <b>world</b>, again.</p>"}</C> gibi karışık içeriği bozulmadan korur.
          Yorumlar, işleme talimatları, XML bildirimi ve DOCTYPE olduğu gibi kopyalanır; öznitelikler
          sıralarını ve tırnaklarını korur, <C>&amp;amp;</C> gibi varlıklar (entity) da çözülmez.
        </P>
      </Section>

      <Section title="XML nasıl biçimlendirilir">
        <List ordered>
          <Item>Küçültülmüş veya kötü girintilenmiş XML&apos;inizi XML girdisi alanına yapıştırın.</Item>
          <Item><strong>XML&apos;i biçimlendir</strong> düğmesine basın.</Item>
          <Item>
            Sonucu Biçimlendirilmiş XML alanından kopyalayın ya da hatayı okuyup gösterdiği yeri
            düzeltin. <strong>Sıfırla</strong> iki kutuyu da temizler.
          </Item>
        </List>
        <P>Tek satırlık bir SOAP isteği, önce ve sonra:</P>
        <Pre label="Girdi">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="Biçimlendirilmiş XML">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="İyi biçimli ve geçerli XML">
        <P>
          Bu iki kavram <Ext href="https://www.w3.org/TR/xml/">XML spesifikasyonunda</Ext> farklı
          anlamlara gelir ve bu araç yalnızca ilkini kontrol eder.
        </P>
        <SubSection title="'İyi biçimli' ne demek">
          <P>
            İyi biçimli bir belge XML sözdizimi kurallarına uyar: tam olarak bir kök öğe, her
            başlangıç etiketinin doğru sırayla eşleşen bir bitiş etiketiyle kapatılması (ya da{" "}
            <C>{"<item/>"}</C> gibi boş bir etiket olarak yazılması), tırnak içinde öznitelik
            değerleri, aynı etikette tekrarlanmayan öznitelikler ve metin içinde kaçışlanmış{" "}
            <C>&amp;</C> ile <C>&lt;</C>. Araç bunu biçimlendirmeden önce tarayıcının yerleşik{" "}
            <C>DOMParser</C>&apos;ı ile kontrol eder.
          </P>
        </SubSection>
        <SubSection title="Şema doğrulamasının (XSD/DTD) kattıkları">
          <P>
            Geçerli bir belge iyi biçimlidir ve ayrıca hangi öğelerin ve özniteliklerin hangi
            sırayla ve hangi veri türleriyle bulunabileceğini tanımlayan bir şemaya, bir XSD veya
            DTD&apos;ye uyar. Bu araç bir XSD veya DTD&apos;ye göre doğrulama yapmaz: şemanız
            ondalık bir sayı gerektirse bile iyi biçimli bir <C>{"<price>cheap</price>"}</C>{" "}
            kontrolden geçer. Bu adım için <C>xmllint --schema</C> ya da IDE&apos;niz gibi şemayı
            dikkate alan bir doğrulayıcı kullanın.
          </P>
        </SubSection>
      </Section>

      <Section title="Yaygın XML hataları ve düzeltilmeleri">
        <P>
          Hata metni tarayıcınızın XML ayrıştırıcısından gelir, bu yüzden ifade tarayıcıdan
          tarayıcıya değişir. Örneğin eşleşmeyen bir etiket bazı tarayıcılarda &quot;mismatched
          tag&quot;, bazılarında ise &quot;opening and ending tag mismatch&quot; olarak bildirilir;
          &quot;not well-formed&quot; ise ayrıştırıcının o noktada kabul edemediği bir karakter
          için kullanılan genel bir mesajdır ve çoğu zaman kaçışlanmamış bir <C>&amp;</C> veya{" "}
          <C>&lt;</C> anlamına gelir. Mesajların çoğu bir satır ve sütun içerir; oraya ve hemen
          öncesine bakın.
        </P>
        <Table
          caption="Yaygın XML hataları, nedenleri ve düzeltmeleri"
          head={["Hata", "Örnek", "Düzeltme"]}
          rows={[
            [
              "Eşleşmeyen veya kapatılmamış etiket",
              <C key="e">{"<a><b></a>"}</C>,
              "İç öğeleri dış öğelerden önce, açılış sırasının tersine kapatın",
            ],
            [
              "Kaçışlanmamış ve işareti (&)",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                <C>&amp;amp;</C> yazın
              </>,
            ],
            [
              "Kaçışlanmamış küçüktür işareti",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                <C>&amp;lt;</C> yazın ya da metni bir CDATA bölümüne alın
              </>,
            ],
            [
              "HTML varlığı",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML yalnızca 5 varlığı önceden tanımlar; <C>&amp;#160;</C> gibi sayısal bir
                referans kullanın
              </>,
            ],
            [
              "Tek kök öğe eksik",
              <C key="e">{"<a/><b/>"}</C>,
              "Her şeyi tek bir kök öğenin içine alın",
            ],
            [
              "Tırnaksız öznitelik",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                Her değeri tırnak içine alın: <C>{'x="1"'}</C>
              </>,
            ],
            [
              "Tekrarlanan öznitelik",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "Bunlardan birini bırakın",
            ],
            [
              "XML bildiriminden önce metin",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "Bildirim en başta olmalıdır; ondan önceki boşlukları veya satırları silin",
            ],
          ]}
        />
      </Section>

      <Section title="Örnekler">
        <P>Aşağıdaki her girdi tek satırdır; çıktı, XML&apos;i biçimlendir&apos;in döndürdüğünün tam aynısıdır.</P>
        <Pre label="Basit XML belgesi">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="Öznitelikli XML">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="İç içe yapı">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>Bir RSS öğesi. CDATA bölümünün içindeki HTML&apos;e dokunulmaz:</P>
        <Pre label="RSS öğesi">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>Maven tarzı bir derleme dosyası. Yorum kendi girintili satırına yerleşir:</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="XML'i JSON'a veya YAML'a dönüştürün">
        <P>
          XML iyi biçimli olduğunda{" "}
          <ToolLink id="xml-json" locale="tr">XML&apos;i JSON&apos;a dönüştürebilir</ToolLink>,
          ardından bu JSON&apos;u{" "}
          <ToolLink id="json-yaml" locale="tr">JSON&apos;dan YAML&apos;a</ToolLink> aracıyla
          YAML&apos;a çevirebilirsiniz. Doğrudan JSON ile çalışıyorsanız{" "}
          <ToolLink id="json-formatter" locale="tr">JSON biçimlendirici</ToolLink> onu aynı şekilde
          biçimlendirir ve doğrular. Bir dosyanın iki sürümü arasında neyin değiştiğini görmek için
          ikisini de biçimlendirin ve{" "}
          <ToolLink id="diff-viewer" locale="tr">iki XML dosyasını satır satır karşılaştırın</ToolLink>:
          iki tarafta da girinti aynı olduğunda yalnızca gerçek değişiklikler görünür.
        </P>
      </Section>

      <Section title="Gizlilik">
        <P>
          Ayrıştırma ve biçimlendirme, tarayıcınızda yerleşik <C>DOMParser</C> ve düz JavaScript
          ile çalışır. Araç XML&apos;inizle hiçbir ağ isteği yapmaz ve onu saklamaz; bu yüzden
          kullandığınız cihaza güvendiğiniz sürece dahili ana makine adları içeren yapılandırmalar,
          SOAP payload&apos;ları veya derleme dosyaları için de uygundur.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "XML'i çevrimiçi nasıl biçimlendiririm?",
      answer:
        "XML'inizi XML girdisi alanına yapıştırın ve XML'i biçimlendir düğmesine basın. İyi biçimliyse Biçimlendirilmiş XML kutusu onu 2 boşluklu girintiyle ve bir kopyalama düğmesiyle gösterir; değilse ayrıştırıcının hata mesajını görürsünüz.",
    },
    {
      question: "Bu XML biçimlendirici bir XSD'ye göre doğrulama yapıyor mu?",
      answer:
        "Hayır. Tarayıcının XML ayrıştırıcısını kullanarak XML'in iyi biçimli olduğunu kontrol eder, ancak bir XSD veya DTD şemasına göre doğrulama yapmaz. Bunun için xmllint ya da IDE'niz gibi şemayı dikkate alan bir doğrulayıcı kullanın.",
    },
    {
      question: "İyi biçimli ve geçerli XML arasındaki fark nedir?",
      answer:
        "İyi biçimli XML sözdizimi kurallarına uyar: tek bir kök, eşleşen ve doğru iç içe geçmiş etiketler, tırnak içindeki öznitelikler ve kaçışlanmış özel karakterler. Geçerli XML iyi biçimlidir ve ayrıca izin verilen öğeleri, öznitelikleri ve türleri tanımlayan bir şemaya (XSD veya DTD) uyar.",
    },
    {
      question: "Neden 'mismatched tag' veya 'not well-formed' hataları alıyorum?",
      answer:
        "Eşleşmeyen etiket (mismatched tag), bir bitiş etiketinin en son açılan öğeyle eşleşmediği anlamına gelir; bunun nedeni genellikle etiketlerin yanlış sırayla kapatılması ya da birinin eksik olmasıdır. Not well-formed genellikle ayrıştırıcının o noktada kabul edemediği bir karaktere işaret eder; bu çoğu zaman metin içinde kaçışlanmamış bir & veya < işaretidir, bunların yerine &amp; ve &lt; yazın.",
    },
    {
      question: "XML'im herhangi bir yere yükleniyor mu?",
      answer:
        "Hayır. XML tarayıcınız tarafından ayrıştırılır ve biçimlendirilir. Araç onu bir sunucuya göndermez veya saklamaz.",
    },
    {
      question: "XML'i JSON'a nasıl dönüştürürüm?",
      answer:
        "XML'i önce burada biçimlendirip kontrol edin, ardından XML'den JSON'a dönüştürücüye yapıştırın. JSON'dan da JSON'dan YAML'a aracıyla YAML'a devam edebilirsiniz.",
    },
  ],
};
