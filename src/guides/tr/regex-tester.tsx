import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Regex test aracı: JavaScript düzenli ifadelerini çevrimiçi test edin",
  features: [
    "Bir deseni tarayıcının kendi JavaScript regex motoruyla bir metne karşı test edin",
    "g, i, m, s, u bayrakları ve JavaScript'in desteklediği diğerleri",
    "Her eşleşme, konumu ve yakalama gruplarıyla birlikte",
    "Geçersiz desenler veya bayraklar için motorun hata mesajı",
    "Tüm eşleşmeleri metin olarak kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir düzenli ifadeyi test edin">
        <P>
          <strong>Düzenli ifade deseni</strong> alanına deseni çevreleyen eğik çizgiler olmadan
          yazın, <strong>Bayraklar</strong> alanını ayarlayın (<C>g</C> ile başlar) ve metninizi{" "}
          <strong>Test metni</strong> alanına yapıştırın. Üç alandan herhangi biri
          değiştiği anda, ister yazın ister yapıştırın ister silin, sonuçlar yenilenir.
        </P>
        <P>
          <strong>Eşleşmeler</strong> altında eşleşme sayısını ve her eşleşme için bir girdi
          görürsünüz: eşleşen metin, onun <strong>Konum</strong> değeri (test dizesi içinde sıfırdan
          başlayan karakter indeksi) ve desende yakalama grupları varsa <C>$1</C>, <C>$2</C> vb.
          biçiminde <strong>Gruplar</strong>. Hiçbir şey eşleşmezse{" "}
          <strong>Eşleşme bulunamadı</strong> mesajını görürsünüz.
        </P>
        <Pre label="Desen, bayraklar ve test dizesi">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="Eşleşmeler (2)">{`
Eşleşme 1: "alice@example.com"
Konum: 0
Gruplar: $1="alice", $2="example"
Eşleşme 2: "bob@test.com"
Konum: 19
Gruplar: $1="bob", $2="test"
`}</Pre>
        <P>
          Sayının yanındaki kopyalama düğmesi, her satıra bir eşleşme gelecek şekilde listenin
          tamamını panonuza kopyalar:
        </P>
        <Pre label="Kopyalanan metin">{`
Eşleşme 1: "alice@example.com" (Konum: 0) [Gruplar: $1="alice", $2="example"]
Eşleşme 2: "bob@test.com" (Konum: 19) [Gruplar: $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="Bayraklar">
        <P>
          Desen JavaScript&apos;in <C>RegExp</C>&apos;i ile derlenir; bu yüzden sözdizimi ve
          bayraklar,{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript spesifikasyonunda
          </Ext>{" "}
          tanımlanan{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            JavaScript düzenli ifadelerininkilerdir
          </Ext>
          . Burada çalışan bir desen Node.js&apos;te ve tarayıcı kodunda da aynı şekilde çalışır.
        </P>
        <Table
          caption="Regex bayrakları ve etkileri, bu aracın sonuçlarıyla"
          head={["Bayrak", "Etkisi", "Örnek"]}
          rows={[
            [
              <C key="f">g</C>,
              "Tüm eşleşmeleri bulur. Bu bayrak olmadan yalnızca ilk eşleşme listelenir.",
              "Yukarıdaki e-posta deseni g ile 2, g olmadan 1 eşleşme verir.",
            ],
            [
              <C key="f">i</C>,
              "Büyük/küçük harfi yok sayar.",
              <span key="e">
                <C>gi</C> ile <C>error</C>; Error, error ve ERROR ile eşleşir.
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> ve <C>$</C> yalnızca başta ve sonda değil, her satır sonunda da eşleşir.
              </span>,
              <span key="e">
                İki satırda <C>^\w+</C>: <C>g</C> ile 1, <C>gm</C> ile 2 eşleşme.
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> satır sonlarıyla da eşleşir.
              </span>,
              <span key="e">
                <C>a.c</C>, <C>a</C>, satır sonu, <C>c</C> dizisini yalnızca <C>s</C> ile bulur.
              </span>,
            ],
            [<C key="f">u</C>, "Unicode modu: kod noktaları, \\u{...} kaçışları ve \\p{L} gibi özellik kaçışları.", "-"],
          ]}
        />
        <P>
          Motor, bunları destekleyen tarayıcılarda <C>y</C> (sticky), <C>d</C> (eşleşme
          indeksleri) ve <C>v</C> (daha yeni Unicode kümeleri modu) bayraklarını da kabul eder.
          Tanımadığı harfler hata üretir.
        </P>
      </Section>

      <Section title="Hatalar ve sürprizler">
        <Table
          caption="Geçersiz desenler ve bayraklar ile gösterilen mesaj"
          head={["Girdi", "Mesaj (Chromium, Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          Mesaj tarayıcıdan gelir, bu yüzden Firefox ve Safari bunu farklı ifade eder. Bilmeye
          değer birkaç şey daha:
        </P>
        <List>
          <Item>
            <strong>Adlandırılmış gruplar numaralandırılır.</strong>{" "}
            <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C>, <C>v2024-05 and 2025-11</C> üzerinde{" "}
            <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C> listeler; adlar gösterilmez.
          </Item>
          <Item>
            <strong>Eşleşmeye katılmayan gruplar</strong> <C>(eşleşmedi)</C> olarak işaretlenir:{" "}
            <C>a ab</C> üzerinde <C>(a)(b)?</C>, ilk eşleşme için{" "}
            <C>$1=&quot;a&quot;, $2 (eşleşmedi)</C>, ikincisi için{" "}
            <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C> verir. Boş bir dizeyle eşleşen bir grup{" "}
            <C>&quot;&quot;</C> olarak gösterilir, böylece iki durum birbirinden ayrı kalır.
          </Item>
          <Item>
            <strong>Bir kez kaçış yapın.</strong> Deseni eğik çizgiler arasına yazar gibi yazın:
            kaynak kodda bir dizenin içinde gereken çift <C>\\d+</C> değil, <C>\d+</C>.
          </Item>
          <Item>
            <strong>Boş eşleşmeler listelenir.</strong> <C>a*</C> veya <C>^</C> gibi hiçbir şeyle
            eşleşebilen desenler, karakterler arasındaki boş dizeyle de eşleşir. Araç, her boş
            eşleşmeden sonra <C>String.prototype.matchAll</C>&apos;ın yaptığı gibi bir karakter
            ilerler; bu yüzden <C>baac</C> üzerinde <C>a*</C> 4 eşleşme verir: 0&apos;da{" "}
            <C>&quot;&quot;</C>, 1&apos;de <C>&quot;aa&quot;</C>, 3&apos;te <C>&quot;&quot;</C> ve
            4&apos;te <C>&quot;&quot;</C>. <C>u</C> veya <C>v</C> ile tam bir kod noktası ilerler,
            böylece bir emoji asla bölünmez.
          </Item>
          <Item>
            <strong>Uzun sonuçlar sınırlandırılır.</strong> Sayı tüm eşleşmeleri kapsar, ancak
            yalnızca ilk 1.000 eşleşme listelenir ve kopyalanır; bunu belirten bir not da
            gösterilir.
          </Item>
        </List>
      </Section>

      <Section title="Web3 verileri için desenler">
        <P>
          Loglardan, trace&apos;lerden veya gezgin sayfalarından hex değerleri çekmenin hızlı bir
          yolu sabit uzunluklu bir karakter sınıfıdır. <C>0x[0-9a-fA-F]{"{40}"}</C> EVM
          adreslerini bulur:
        </P>
        <Pre label="Test metni">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="Eşleşmeler (1)">{`
Eşleşme 1: "0x52908400098527886E0F7030069857D2E4169EE7"
Konum: 3
`}</Pre>
        <P>
          İşlem hash&apos;leri ve depolama slotları için <C>{"0x[0-9a-fA-F]{64}"}</C>, fonksiyon
          seçicileri için <C>{"0x[0-9a-fA-F]{8}"}</C> kullanın. Bir regex yalnızca biçimi kontrol
          eder: bir adresin checksum&apos;ını doğrulamak için{" "}
          <ToolLink id="address-checksum" locale="tr">adres checksum aracını</ToolLink> kullanın.
        </P>
      </Section>

      <Section title="İlgili araçlar ve gizlilik">
        <P>
          E-postalar, URL&apos;ler veya tarihler için başlangıç deseni mi lazım?{" "}
          <ToolLink id="regex-generator" locale="tr">Regex üretici</ToolLink> yaygın desenleri bir
          açıklamayla birlikte oluşturur. Eşleştirdiğiniz satırları toparlamak için onları{" "}
          <ToolLink id="line-sorter" locale="tr">satır sıralayıcıyla</ToolLink> sıralayın ve
          tekrarlardan arındırın.
        </P>
        <P>
          Desenler ve test dizeleri tarayıcınızdaki JavaScript motoru tarafından değerlendirilir.
          Araç bunlarla hiçbir ağ isteği yapmaz ve hiçbir şey saklamaz, bu yüzden gerçek log
          satırlarıyla test edebilirsiniz.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bu test aracı hangi regex türünü kullanıyor?",
      answer:
        "JavaScript. Desen tarayıcının RegExp'i ile derlenir; bu yüzden sözdizimi, bayraklar ve hata mesajları tarayıcı JavaScript'i ve Node.js ile aynıdır. Lookbehind, adlandırılmış gruplar ve Unicode özellik kaçışları güncel tarayıcılarda çalışır.",
    },
    {
      question: "Regex'im neden yalnızca ilk eşleşmeyi buluyor?",
      answer:
        "g bayrağı eksik. g olmadan yalnızca ilk eşleşme listelenir. Bayraklar alanı g ile başlar, bu yüzden kaldırılmadığını kontrol edin.",
    },
    {
      question: "Birden fazla satır boyunca nasıl eşleştirme yaparım?",
      answer:
        "^ ve $ her satırın başında ve sonunda eşleşsin diye m ekleyin, nokta satır sonlarıyla da eşleşsin diye s ekleyin.",
    },
    {
      question: "Sonuçlardaki Konum ne anlama geliyor?",
      answer:
        "Eşleşmenin ilk karakterinin test dizesindeki sıfırdan başlayan indeksidir. Konum 0, en baştaki karakterdir.",
    },
    {
      question: "Test dizelerim bir sunucuya gönderiliyor mu?",
      answer:
        "Hayır. Eşleştirme tarayıcınızda, onun kendi regex motoruyla çalışır ve araç yazdıklarınızı göndermez veya saklamaz.",
    },
  ],
};
