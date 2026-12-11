import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSV'den JSON'a dönüştürücü ve JSON'dan tekrar CSV'ye",
  features: [
    "CSV'yi yazarken nesnelerden oluşan bir JSON dizisine dönüştürme",
    "Nesnelerden oluşan bir JSON dizisini tekrar CSV'ye dönüştürme",
    "Virgül, noktalı virgül veya sekme ayırıcı",
    "İlk satırı başlık olarak kullanma ya da column1, column2 gibi üretilmiş adlar",
    "Ayırıcı, çift tırnak ve satır sonu içeren tırnaklı alanlar",
    "Yönü tersine çeviren değiştirme düğmesi",
  ],
  body: (
    <>
      <Section title="CSV'yi JSON'a dönüştürün">
        <P>
          CSV&apos;yi <strong>CSV</strong> alanına yapıştırın; siz yazarken <strong>JSON</strong>{" "}
          alanında her satır için bir nesne içeren, 2 boşlukla girintilenmiş bir JSON dizisi
          belirir. JSON alanını düzenlemek dönüşümü ters yönde yapar. Alanların üstünde iki
          seçenek grubu bulunur:
        </P>
        <List>
          <Item>
            <strong>Ayırıcı</strong>: <strong>Virgül (,)</strong>,{" "}
            <strong>Noktalı virgül (;)</strong> veya <strong>Sekme</strong>. Her iki yön için de
            geçerlidir.
          </Item>
          <Item>
            <strong>İlk satır</strong>: <strong>Başlık içerir</strong> ilk satırı özellik adları
            olarak kullanır; <strong>Başlık yok</strong> ise onu veri olarak ele alır ve sütunları{" "}
            <C>column1</C>, <C>column2</C> şeklinde adlandırır.
          </Item>
        </List>
        <P>
          Bir seçeneği değiştirmek, dönüşümü en son düzenlediğiniz alandan yeniden yapar. Yuvarlak{" "}
          <strong>Değiştir</strong> düğmesi yönü tersine çevirir: altta olan alan kaynak olarak
          üste geçer ve yeniden dönüştürülür; böylece alttaki alan her zaman üsttekiyle uyumlu
          olur. <C>{`name,note`}</C> ve <C>{`Ada," hi, there "`}</C> girdisinde yer
          değiştirdiğinizde JSON dizisi üste geçer ve altına aynı iki CSV satırı geri yazılır.
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="CSV tırnaklama kuralları">
        <P>
          CSV&apos;nin katı bir standardı yoktur, ancak çoğu araç{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>&apos;i izler: ayırıcı
          veya çift tırnak içeren bir alan çift tırnak içine alınır ve içindeki tırnak iki kez
          yazılır. Dönüştürücü alanları bu şekilde okur ve yazar; yukarıdaki örnekte görüldüğü
          gibi <C>&quot;Turing, Alan&quot;</C> tek bir değer olarak kalır ve{" "}
          <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> ifadesi <C>says &quot;hi&quot;</C>{" "}
          olur.
        </P>
        <P>
          Noktalı virgül seçeneği, ondalık ayırıcı olarak virgül kullanan yerel ayarlardaki
          elektronik tablolardan gelen dosyalar içindir. <strong>Noktalı virgül (;)</strong>{" "}
          seçiliyken ondalık virgüller kendi değerlerinin içinde kalır:
        </P>
        <Pre label="Noktalı virgül (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="Uç durumlar">
        <Table
          caption="Dönüştürücü alışılmadık CSV'yi nasıl işler"
          head={["Girdi", "Sonuç"]}
          rows={[
            ["Her değer", <span key="s">Sayılar dahil bir string: <C>&quot;1815&quot;</C></span>],
            ["Tırnaksız bir değerin etrafındaki boşluklar", "Kırpılır"],
            ["Tırnaklı bir değerin içindeki boşluklar", <span key="q">Korunur: <C>&quot; Ada &quot;</C>, <C>&quot; Ada &quot;</C> olarak kalır</span>],
            ["Başlıktan daha az hücre içeren satır", <span key="f">Eksik hücreler <C>&quot;&quot;</C> olur</span>],
            ["Başlıktan daha fazla hücre içeren satır", <span key="m">Konumlarına göre <C>column3</C>, <C>column4</C> gibi adlar altında korunur</span>],
            ["Tırnaklı bir alanın içindeki satır sonu", "Değerin içinde korunur"],
            ["Boş satırlar ve Windows (CRLF) satır sonları", "Boş satırlar atlanır, CRLF de LF gibi çalışır"],
            ["Hiç kapatılmayan bir tırnak", <C key="u">Kapatılmamış tırnak: 2. satırda başlayan tırnaklı alan hiç kapanmıyor</C>],
            ["Boş veya yalnızca boşluktan oluşan girdi", <C key="e">CSV girdisi boş</C>],
          ]}
        />
        <P>
          Satır sonları, yorum veya adres gibi serbest metin sütunları içeren dışa aktarımlarda
          önemlidir. Tırnaklı bir alan birden fazla satıra yayılabilir ve yine tek bir değer
          verir:
        </P>
        <Pre label="Tırnak içinde satır sonu">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          Başlığın ötesindeki hücreler atılmaz. <C>a,b</C> başlığı altındaki <C>1,2,3</C> satırı{" "}
          <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C> sonucunu verir; böylece tırnaksız bir
          ayırıcı içeren satır, verisini sessizce kaybetmek yerine göze çarpar. Bir alanı açan
          tırnak hiç kapanmazsa dönüştürücü, dosyanın geri kalanını tek bir değer olarak okumak
          yerine tırnağın başladığı satırı belirterek durur.
        </P>
      </Section>

      <Section title="JSON'u CSV'ye dönüştürün">
        <P>
          Nesnelerden oluşan bir JSON dizisini JSON alanına yapıştırın. Başlık satırı, herhangi
          bir nesnede bulunan tüm anahtarları ilk görünme sırasına göre listeler; bir anahtarı
          olmayan nesneler boş hücre alır. Ayırıcı, çift tırnak, satır sonu ya da başında veya
          sonunda boşluk içeren değerler tırnak içine alınır; böylece CSV tekrar okunduğunda aynı
          string&apos;ler elde edilir.
        </P>
        <Pre label="JSON'dan CSV'ye">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          İç içe diziler ve nesneler tek bir hücrede sıkıştırılmış JSON metni olarak yazılır,
          böylece hiçbir veri kaybolmaz; bu CSV tekrar okunduğunda JSON metni bir string olarak
          gelir. <C>[1,&quot;two&quot;,null]</C> gibi nesne olmayan dizi öğeleri, her biri bir
          satır olmak üzere <C>value</C> sütununa yazılır; tek sütunlu bir dosyadaki boş değer
          ise satır boş bir satırla karıştırılmasın diye <C>&quot;&quot;</C> olarak yazılır.{" "}
          <strong>Sekme</strong> seçiliyken <C>{`[{"name":"Ada","born":1815}]`}</C> girdisi sekmeyle
          ayrılmış <C>name</C>, <C>born</C> başlığını ve <C>Ada</C>, <C>1815</C> satırını verir;
          bu da doğrudan elektronik tablo hücrelerine yapıştırılabilir.
        </P>
        <P>
          Dizi olmayan bir JSON değeri <C>JSON bir nesne dizisi olmalıdır</C>, boş bir dizi{" "}
          <C>JSON dizisi boş</C> mesajını gösterir; geçersiz JSON ise tarayıcının ayrıştırıcı
          mesajını gösterir.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Ayrıştırma ve dönüştürme tarayıcınızda çalışır. Araç veriyi yüklemez veya saklamaz; bu
          yüzden güvendiğiniz bir cihazda müşteri kayıtları ya da şirket içi rakamlar içeren
          dışa aktarımlar için uygundur.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="tr">JSON&apos;dan CSV&apos;ye</ToolLink>, CSV&apos;ye
            dönüştür düğmesi olan ve virgüllü çıktı üreten tek yönlü bir dönüştürücüdür.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="tr">JSON biçimlendirici</ToolLink> JSON&apos;u
            dönüştürmeden önce doğrular, <ToolLink id="json-path" locale="tr">JSON path</ToolLink>{" "}
            ise diziyi daha büyük bir yanıttan çıkarır.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="tr">JSON&apos;dan YAML&apos;a</ToolLink> ve{" "}
            <ToolLink id="json-toon" locale="tr">JSON&apos;dan TOON&apos;a</ToolLink> aynı kayıtları
            başka biçimlerde yazar.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="tr">Yinelenenleri kaldır</ToolLink> ve{" "}
            <ToolLink id="line-sorter" locale="tr">satır sıralayıcı</ToolLink> bir değer sütununu
            temizler.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "CSV'yi JSON'a nasıl dönüştürürüm?",
      answer:
        "CSV'yi CSV alanına yapıştırın. Başlık içerir seçiliyken ilk satır özellik adlarını verir ve sonraki her satır bir JSON dizisindeki bir nesneye dönüşür. Dosyanız başka bir ayırıcı kullanıyorsa Noktalı virgül (;) veya Sekme seçin.",
    },
    {
      question: "JSON çıktısında sayılar neden string?",
      answer:
        "CSV'de veri türü yoktur; bu yüzden dönüştürücü her değeri string olarak tutar, örneğin \"1815\". İhtiyaç duyduğunuz alanları kendi kodunuzda sayıya dönüştürün.",
    },
    {
      question: "CSV'mde başlık satırı yoksa ne olur?",
      answer:
        "Başlık yok seçeneğini seçin. Bu durumda ilk satır veri olarak ele alınır ve özellikler en geniş satıra kadar column1, column2 şeklinde adlandırılır.",
    },
    {
      question: "Dönüştürücü değerlerin içindeki virgül ve tırnakları işler mi?",
      answer:
        "Evet. Çift tırnak içine alınmış bir değer ayırıcıyı içerebilir ve içindeki iki çift tırnak bir tırnak anlamına gelir. Tırnaklı bir değer birden fazla satıra da yayılabilir ve yine tek bir değer olarak kalır.",
    },
    {
      question: "Burada JSON'u CSV'ye de dönüştürebilir miyim?",
      answer:
        "Evet. Nesnelerden oluşan bir JSON dizisini JSON alanına yapıştırın. Başlık, herhangi bir nesnedeki tüm anahtarları listeler, eksik değerler boş kalır, iç içe diziler ve nesneler JSON metni olarak yazılır ve seçili ayırıcı kullanılır. Değiştir, JSON alanını üste taşır.",
    },
  ],
};
