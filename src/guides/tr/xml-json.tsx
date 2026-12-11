import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "XML'den JSON'a dönüştürücü ve JSON'dan yeniden XML'e",
  features: [
    "Tarayıcının XML ayrıştırıcısıyla, siz yazarken XML'i JSON'a dönüştürme",
    "Öznitelikler bir @attributes nesnesine, özniteliklerin veya alt öğelerin yanındaki metin #text'e eşlenir",
    "Tekrarlanan alt öğeler dizilerde gruplanır",
    "JSON'u yeniden girintili, escape'lenmiş XML'e dönüştürme",
    "Hatalı biçimlendirilmiş XML için ayrıştırıcının raporunu gösterir",
    "Yönü tersine çevirmek için değiştirme düğmesi",
  ],
  body: (
    <>
      <Section title="XML'i JSON'a dönüştürün">
        <P>
          XML&apos;i <strong>XML</strong> alanına yapıştırın; aşağıdaki <strong>JSON</strong> alanı
          siz yazarken 2 boşlukla güzel biçimlendirilmiş olarak dolar. Ters yönde de çalışır:
          JSON&apos;u düzenleyin, XML yeniden oluşturulur. Alanların arasındaki yuvarlak{" "}
          <strong>Değiştir</strong> düğmesi yönü tersine çevirir: aşağıdaki alan kaynak olarak
          yukarı taşınır ve yeniden dönüştürülür; böylece aşağıdaki alan her zaman yukarıdakiyle
          eşleşir.
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="XML, JSON'a nasıl eşlenir?">
        <P>
          XML ve JSON aynı veri modeline sahip değildir: XML&apos;de öznitelikler, karışık metin ve
          tekrarlanan adlara sahip sıralı öğeler bulunur; JSON&apos;da ise nesneler, diziler ve
          türü belli değerler bulunur. Aralarında tek bir standart eşleme yoktur. Bu araç şu
          kuralları kullanır:
        </P>
        <Table
          caption="XML'den JSON'a eşleme kuralları"
          head={["XML", "JSON"]}
          rows={[
            ["Kök öğe", "Tek anahtarlı bir nesne; anahtar kökün adıdır"],
            ["Yalnızca metin içeren öğe", <span key="t">Bir string: <C>{`"title": "Dune"`}</C></span>],
            ["Boş öğe", <span key="e">Boş bir string: <C>{`<b/>`}</C>, <C>{`"b": ""`}</C> verir</span>],
            ["Öznitelikler", <span key="a">String&apos;lerden oluşan bir <C>@attributes</C> nesnesi</span>],
            ["Öznitelikleri veya alt öğeleri olan bir öğedeki metin", <span key="x">Bir <C>#text</C> anahtarı</span>],
            ["Bir kez görünen alt öğe", "Değerini tutan bir anahtar"],
            ["Tekrarlanan alt öğe", "Değerlerden oluşan bir diziyi tutan bir anahtar"],
          ]}
        />
        <Pre label="Özniteliklerin yanındaki metin">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          XML&apos;de sayı türü olmadığı için <C>&quot;9.99&quot;</C> ve <C>&quot;42&quot;</C>{" "}
          gibi sayılar dahil her değer bir string&apos;dir. Sayılara ihtiyacınız varsa bunları
          kendi kodunuzda dönüştürün.
        </P>
      </Section>

      <Section title="Dikkat edilmesi gereken uç durumlar">
        <List>
          <Item>
            <strong>Bir öğe mi, birden çok mu?</strong> Bir kez görünen alt öğe bir değerdir; aynı
            alt öğe iki kez göründüğünde bir dizidir. JSON&apos;u okuyan kod ikisini de kabul
            etmelidir, yoksa tek bir <C>&lt;tag&gt;</C> içeren bir feed onu bozar.
          </Item>
          <Item>
            <strong>Karışık içerik.</strong> Alt öğeler arasındaki metin <C>#text</C> altına
            gider; her parça kırpılır ve bir boşlukla birleştirilir:{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C>,{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C> olur. Metnin alt öğelere göre
            konumu korunmaz, bu yüzden bu eşleme XHTML gibi belgelerden çok veri XML&apos;ine
            uygundur.
          </Item>
          <Item>
            <strong>Yorumlar ve CDATA.</strong> Yorumlar yok sayılır. CDATA içeriği düz metin
            olarak korunur: <C>{`<a><![CDATA[x < y]]></a>`}</C>, <C>{`"a": "x < y"`}</C> verir.
          </Item>
          <Item>
            <strong>Boşluklar.</strong> Metin iki ucundan da kırpılır.
          </Item>
          <Item>
            <strong>Namespace&apos;ler.</strong> <C>soap:Body</C> gibi önekli adlar yazıldığı gibi
            korunur ve <C>xmlns</C> bildirimleri sıradan öznitelikler olarak görünür.
          </Item>
          <Item>
            <strong>Hatalı biçimlendirilmiş XML.</strong> Mesaj <C>Geçersiz XML:</C> ile başlar ve
            ardından, sorunu (örneğin kapatılmamış bir etiketi) belirten tarayıcının kendi raporu
            gelir. İfadeler Chrome, Firefox ve Safari arasında farklılık gösterir.
          </Item>
        </List>
        <P>
          Ayrıştırıcı, tarayıcının XML modundaki{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>
          &apos;ıdır ve <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>&apos;da tanımlanan
          iyi biçimliliği zorunlu kılar. Bir sözdizimi hatasının tam satırını bulmak için belgeyi{" "}
          <ToolLink id="xml-formatter" locale="tr">
            XML biçimlendiriciden
          </ToolLink>{" "}
          geçirin.
        </P>
      </Section>

      <Section title="JSON'u XML'e dönüştürün">
        <P>
          JSON alanına yazmak, aynı kuralları tersine uygulayarak XML&apos;i 2 boşluklu girintiyle
          yeniden oluşturur: <C>@attributes</C> özniteliklere, <C>#text</C> metne, bir dizi
          tekrarlanan öğelere, <C>null</C> ise kendiliğinden kapanan bir etikete dönüşür. Metinde{" "}
          <C>&amp;</C>, <C>&lt;</C> ve <C>&gt;</C> sırasıyla <C>&amp;amp;</C>, <C>&amp;lt;</C> ve{" "}
          <C>&amp;gt;</C> olarak yazılır; öznitelik değerleri ayrıca <C>&quot;</C> karakterini{" "}
          <C>&amp;quot;</C> olarak escape&apos;ler; böylece sonuç her zaman iyi biçimlidir.
        </P>
        <Pre label="JSON'dan XML'e">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="Escape'lenmiş metin ve öznitelikler">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML&apos;in tek bir kök öğesi vardır. Tek bir üst düzey anahtarı olan JSON nesnesi bu
            anahtarı kök olarak kullanır. Birden fazla üst düzey anahtar varsa veya tek anahtar
            bir dizi tutuyorsa öğeler <C>&lt;root&gt;</C> içine alınır:{" "}
            <C>{`{"a":1,"b":2}`}</C>, <C>{`<a>1</a>`}</C> ve <C>{`<b>2</b>`}</C> içeren bir{" "}
            <C>{`<root>`}</C> verir. Üst düzey bir dizi de her girdi için bir{" "}
            <C>&lt;item&gt;</C> ile aynı şekilde sarılır.
          </Item>
          <Item>
            Alt öğelerin yanındaki <C>#text</C>, onlardan önce kendi satırına yazılır:{" "}
            <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C>, <C>Hello !</C> satırı ve ardından{" "}
            <C>{`<b>world</b>`}</C> içeren bir <C>{`<p>`}</C> verir.
          </Item>
          <Item>Anahtarlar geçerli XML adları olmalıdır; boşluk içeren bir anahtar geçersiz bir etiket üretir.</Item>
        </List>
      </Section>

      <Section title="Tarayıcınızda çalışır">
        <P>
          İki yön de tarayıcınızda çalışır; XML, tarayıcının yerleşik ayrıştırıcısıyla
          ayrıştırılır ve hiçbir şey bir sunucuya gönderilmez veya saklanmaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="xml-formatter" locale="tr">
              XML biçimlendirici
            </ToolLink>{" "}
            XML&apos;i girintiler ve iyi biçimli olup olmadığını kontrol eder.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="tr">
              JSON biçimlendirici
            </ToolLink>{" "}
            JSON tarafını doğrular,{" "}
            <ToolLink id="json-path" locale="tr">
              JSON path
            </ToolLink>{" "}
            ise sonuçtan tek tek değerleri çıkarır.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="tr">
              JSON&apos;dan YAML&apos;a
            </ToolLink>{" "}
            ve{" "}
            <ToolLink id="csv-json" locale="tr">
              CSV&apos;den JSON&apos;a
            </ToolLink>{" "}
            diğer veri biçimlerini kapsar.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "XML'i JSON'a nasıl dönüştürürüm?",
      answer:
        "XML'i XML alanına yapıştırın; JSON siz yazarken aşağıda görünür. Öznitelikler bir @attributes nesnesine gider, tekrarlanan öğeler dizilere, yalnızca metin içeren öğeler ise string'lere dönüşür.",
    },
    {
      question: "XML öznitelikleri JSON'da nasıl temsil edilir?",
      answer:
        "Öğenin nesnesindeki bir @attributes anahtarının altında, string olarak. Öğenin metni de varsa metin, bunun yanındaki bir #text anahtarının altına gider.",
    },
    {
      question: "JSON çıktısında sayılar neden string?",
      answer:
        "XML'de öğe içeriği veya öznitelikler için veri türü yoktur, bu yüzden her değer metindir. Dönüştürücü hangilerinin sayı olduğunu tahmin etmek yerine bunları string olarak tutar.",
    },
    {
      question: "Bir alan neden bazen dizi oluyor, bazen olmuyor?",
      answer:
        "Bir kez görünen alt öğe tek bir değere, birden fazla görünen alt öğe ise bir diziye dönüşür. JSON'u okuyan kod iki biçimi de işlemelidir.",
    },
    {
      question: "JSON'u yeniden XML'e dönüştürebilir miyim?",
      answer:
        "Evet. JSON'u JSON alanına yazın veya yapıştırın ya da JSON'u üste almak için Değiştir'e basın. Tek bir üst düzey anahtar kök öğe olur, birden fazla anahtar bir <root> öğesine sarılır ve değerlerdeki &, < ve > escape'lenir; böylece XML iyi biçimli olur.",
    },
  ],
};
