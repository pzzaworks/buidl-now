import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JSON ve JavaScript için string'leri escape ve unescape edin",
  features: [
    "JSON dizesi modu: JSON.parse'ın kabul ettiği çıktı, tek tırnaklara dokunulmaz",
    "JavaScript dizesi modu: '...' veya \"...\" sabitleri içinde çalışan çıktı",
    "Unescape, Escape'in birebir tersidir; bu yüzden her string gidiş-dönüşte aynı kalır",
    "Her iki modda \\uXXXX, JavaScript modunda ayrıca \\xHH, \\u{...} ve \\0 dizilerini çözer",
    "Geçersiz bir kaçış dizisi için konumunu belirten anlaşılır hata",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir string'i escape veya unescape edin">
        <P>
          Üstten <strong>JSON dizesi</strong> veya <strong>JavaScript dizesi</strong> seçeneğini
          seçin, metni <strong>Giriş metni</strong> alanına yapıştırın, ardından özel karakterleri
          ters eğik çizgi dizilerine çevirmek için <strong>Escape</strong> düğmesine, bu dizileri
          gerçek karakterlere geri çevirmek için de <strong>Unescape</strong> düğmesine basın. Sonuç,
          kopyalama düğmesiyle birlikte <strong>Çıktı</strong> alanında görünür. Mod değiştirmek
          sonucu temizler; <strong>Sıfırla</strong> ise iki alanı da temizler.
        </P>
        <P>
          Metni tırnak içindeki bir string&apos;e koymadan önce ihtiyacınız olan şey escape
          işlemidir: bir JSON fixture&apos;ındaki log satırı, bir JavaScript sabitindeki çok satırlı
          bir mesaj veya bir yapılandırma değerindeki Windows yolu gibi. Unescape ise bunun tersidir;
          bir string&apos;i bir JSON dosyasından, kaynak koddan veya bir logdan kopyalayıp gerçek
          satır sonlarıyla okumak istediğinizde kullanılır.
        </P>
        <Pre label="Giriş metni">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="Çıktı (JSON dizesi, Escape)">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="Çıktı (JavaScript dizesi, Escape)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          Satır sonu <C>\n</C>, sekme <C>\t</C> oldu; çift tırnaklar bir ters eğik çizgi aldı ve
          yoldaki tek ters eğik çizgi ikiye katlandı. Tek tırnağı yalnızca JavaScript modu escape
          eder: JSON&apos;da <C>\&apos;</C> diye bir kaçış dizisi yoktur ve bir JSON ayrıştırıcısı
          bunu reddeder.
        </P>
      </Section>

      <Section title="İki mod">
        <Table
          caption="Her modun escape ettikleri"
          head={["Karakter", "JSON dizesi", "JavaScript dizesi"]}
          rows={[
            ["Ters eğik çizgi", <C key="j">\\</C>, <C key="s">\\</C>],
            ["Çift tırnak", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["Tek tırnak", "değişmez", <C key="s">\&apos;</C>],
            ["Satır besleme, satır başı, sekme", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["Geri silme (backspace), sayfa besleme (form feed)", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["Dikey sekme", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["U+0001 gibi diğer kontrol karakterleri", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["Satır ve paragraf ayırıcıları (U+2028, U+2029)", "değişmez", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          JSON modu{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>&apos;u izler
          ve çevreleyen tırnaklar olmadan <C>JSON.stringify</C> ile aynı sonucu verir. JavaScript
          modu{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>&apos;teki
          string sabiti kurallarını izler ve çıktısı hem tek hem de çift tırnak içinde çalışır. İki
          modda da diğer tüm karakterler değişmeden geçer: <C>café 🚀 `tick`</C> tam olarak aynı
          metne escape edilir. Template literal&apos;lar için backtick&apos;ler ve{" "}
          <C>{"${"}</C> escape edilmez.
        </P>
      </Section>

      <Section title="Unescape işlemi">
        <P>
          Unescape metni soldan sağa bir kez okur; bu yüzden escape edilmiş bir ters eğik çizgi her
          zaman tek bir birimdir. Bu da onu Escape&apos;in birebir tersi yapar: <C>C:\new</C>,{" "}
          <C>C:\\new</C> olarak escape edilir ve <C>C:\\new</C> unescape edildiğinde bir satır sonu
          değil, yine <C>C:\new</C> verir. Girdideki gerçek satır sonları ve escape edilmemiş diğer
          karakterler korunur.
        </P>
        <Pre label="Giriş metni (Unescape)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="Çıktı">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          Her iki mod da <C>\uXXXX</C> dizisini çözer; böylece <C>caf\u00e9</C>, <C>café</C> olur
          ve <C>\ud83d\ude80</C> vekil çifti (surrogate pair) <C>🚀</C> olur. JavaScript modu
          ayrıca <C>\xHH</C>, <C>{"\\u{...}"}</C>, <C>\v</C>, <C>\0</C> ve <C>\&apos;</C>{" "}
          dizilerini de kabul eder: <C>{"\\x41 \\u00e9 \\u{1F680}"}</C>, <C>A é 🚀</C> olur.
        </P>
        <P>
          Seçili söz diziminin tanımlamadığı bir dizi, tahmin edilmek yerine konumuyla birlikte
          raporlanır. JSON modunda <C>\x41</C>,{" "}
          <C>1. konumda geçersiz kaçış dizisi: \x</C> gösterir; <C>{"it\\'s"}</C> ise{" "}
          <C>3. konumda geçersiz kaçış dizisi: \&apos;</C> gösterir. Aynı şey eksik bir{" "}
          <C>\u00e</C>, sonda tek başına kalan bir ters eğik çizgi ve JavaScript modunda{" "}
          <C>\1</C> gibi eski sekizlik kaçış dizileri için de geçerlidir.
        </P>
      </Section>

      <Section title="Sınırlar">
        <List>
          <Item>
            <strong>ASCII dışı metin escape edilmez.</strong> Her iki mod da aksanlı harfleri ve
            emojileri olduğu gibi bırakır; bu, UTF-8 JSON ve JavaScript&apos;te geçerlidir. Bunları{" "}
            <C>\uXXXX</C> dizilerine çevirmek için{" "}
            <ToolLink id="unicode-escape" locale="tr">
              Unicode escape kodlayıcıyı
            </ToolLink>{" "}
            kullanın.
          </Item>
          <Item>
            <strong>HTML veya URL&apos;ler için değildir.</strong> Ters eğik çizgi kaçışları bir
            tarayıcı için hiçbir şey ifade etmez. İşaretleme (markup) için{" "}
            <ToolLink id="html-encoder" locale="tr">
              HTML kodlayıcıyı
            </ToolLink>
            , sorgu dizeleri için de{" "}
            <ToolLink id="url-encoder" locale="tr">
              URL kodlayıcıyı
            </ToolLink>{" "}
            kullanın.
          </Item>
        </List>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Escape edilmiş string&apos;ler içeren bir JSON belgesinin geçerli olup olmadığını kontrol
          etmek için onu{" "}
          <ToolLink id="json-formatter" locale="tr">
            JSON biçimlendiriciye
          </ToolLink>{" "}
          yapıştırın. Görünmez karakterler dahil bir string&apos;in ham baytlarına bakmak için onu{" "}
          <ToolLink id="hex-text" locale="tr">
            hex&apos;ten metne
          </ToolLink>{" "}
          aracıyla dönüştürün; bütün bir string&apos;i aktarım için kodlamak içinse{" "}
          <ToolLink id="base64-text" locale="tr">
            Base64 metin
          </ToolLink>{" "}
          aracını kullanın.
        </P>
      </Section>

      <Section title="Gizlilik">
        <P>
          Escape ve unescape işlemleri tarayıcınızda çalışır. Araç metninizi göndermez veya
          saklamaz; bu yüzden iç ayrıntılar içeren log satırları ve yapılandırma değerleri
          cihazınızda kalır.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir string'i JSON için nasıl escape ederim?",
      answer:
        "JSON dizesi seçeneğini seçin, metni Giriş metni alanına yapıştırın ve Escape düğmesine basın. Ters eğik çizgiler ikiye katlanır, çift tırnaklar bir ters eğik çizgi alır ve satır sonları gibi kontrol karakterleri \\n veya \\uXXXX olur. Tek tırnaklar olduğu gibi kalır; bu yüzden sonuç bir JSON string'i içinde geçerlidir.",
    },
    {
      question: "Bir string'i JavaScript için nasıl escape ederim?",
      answer:
        "JavaScript dizesi seçeneğini seçin ve Escape düğmesine basın. Ters eğik çizgiler, iki tırnak türü ve kontrol karakterleri escape edilir; bu yüzden sonuç tek veya çift tırnaklı bir string sabiti içinde çalışır.",
    },
    {
      question: "\\n dizilerini gerçek satır sonlarına nasıl çeviririm?",
      answer:
        "Escape edilmiş metni yapıştırın ve Unescape düğmesine basın. Her kaçış dizisi temsil ettiği karakterle değiştirilir; ardından n gelen escape edilmiş bir ters eğik çizgi ise bir ters eğik çizgi ve n harfi olarak kalır.",
    },
    {
      question: "Unescape neden geçersiz bir kaçış dizisi bildiriyor?",
      answer:
        "Metin, seçili modun tanımlamadığı bir ters eğik çizgi dizisi içeriyor; örneğin JSON modunda \\x41 veya \\'. Metin JavaScript kaynak kodundan geliyorsa JavaScript dizesi moduna geçin ya da diziyi bildirilen konumda düzeltin.",
    },
  ],
};
