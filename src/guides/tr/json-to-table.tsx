import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON'dan CSV'ye: bir JSON dizisini tabloya dönüştürün",
  features: [
    "Nesnelerden oluşan bir JSON dizisini virgülle ayrılmış CSV'ye dönüştürme",
    "Herhangi bir nesnede bulunan her anahtardan oluşturulan başlık satırı",
    "Eksik anahtarlar ve null değerler boş hücre olarak yazılır",
    "Virgül, çift tırnak veya satır sonu içeren değerler tırnağa alınır ve escape edilir",
    "İç içe diziler ve nesneler JSON metni olarak, düz değerler ise bir value sütunu olarak yazılır",
    "Geçersiz girdi için JSON ayrıştırıcısının hata mesajını gösterir",
    "CSV'yi tek tıkla kopyalama",
  ],
  body: (
    <>
      <Section title="Bir JSON dizisini CSV'ye dönüştürün">
        <P>
          Nesnelerden oluşan bir JSON dizisini <strong>JSON dizisi</strong> alanına yapıştırın ve{" "}
          <strong>CSV&apos;ye dönüştür</strong> düğmesine basın. Her nesne bir satır, her anahtar
          bir sütun olur. Sonuç, kopyalama düğmesiyle birlikte <strong>CSV çıktısı</strong>{" "}
          alanında görünür; bir elektronik tabloya, bir veritabanı içe aktarımına veya bir
          ticket&apos;a yapıştırmaya hazırdır. <strong>Sıfırla</strong> iki alanı da temizler.
        </P>
        <P>
          Başlık satırı, tüm nesnelerin anahtarlarının ilk göründükleri sıradaki birleşimidir. Bir
          anahtarı olmayan nesne o sütunda boş bir hücre alır; böylece farklı yapıdaki kayıtlar da
          hizalı kalır:
        </P>
        <Pre label="JSON dizisi">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="CSV çıktısı">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada&apos;nın <C>field</C> anahtarı, Alan&apos;ın da <C>languages</C> anahtarı yoktur; bu
          yüzden iki satır da birer boş hücreyle biter. <C>English, French</C> değeri virgül
          içerdiğinden tek bir sütunda kalması için çift tırnak içine alınır.
        </P>
      </Section>

      <Section title="Değerler nasıl yazılır">
        <P>
          Çıktı,{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>&apos;de açıklanan
          yaygın CSV kurallarını izler: alanlar virgülle ayrılır; virgül, çift tırnak, satır sonu
          veya iki ucunda boşluk içeren bir alan çift tırnak içine alınır ve böyle bir alanın
          içindeki çift tırnak ikiye katlanır. Başlık adları da aynı kurala uyar. Satırlar tek bir
          satır besleme (line feed) karakteriyle ayrılır.
        </P>
        <Table
          caption="JSON değerlerinin CSV çıktısında görünümü"
          head={["JSON değeri", "CSV hücresi"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "Boş hücre"],
            ["Nesnede bulunmayan anahtar", "Boş hücre"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">Tırnak içinde, satır sonu tırnakların içinde korunarak</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          Sayılar ve boolean değerler metin olarak yazılır; böylece dosyayı içe aktardığınızda
          onları nasıl okuyacağına elektronik tablo karar verir. String&apos;ler, gerekmedikçe
          çevreleyen tırnaklar olmadan yazılır.
        </P>
      </Section>

      <Section title="Hatalar ve uç durumlar">
        <List>
          <Item>
            <strong>Dizi değil.</strong> <C>{`{"name":"Ada"}`}</C> gibi tek bir nesne{" "}
            <C>Giriş bir JSON dizisi olmalıdır</C> hatasını gösterir. Tek satırlık bir tablo elde
            etmek için onu köşeli parantez içine alın.
          </Item>
          <Item>
            <strong>Boş dizi.</strong> <C>[]</C>, <C>Dizi boş</C> hatasını gösterir, çünkü başlık
            oluşturulacak bir satır yoktur.
          </Item>
          <Item>
            <strong>Geçersiz JSON.</strong> Araç, tarayıcının kendi ayrıştırıcı mesajını gösterir.{" "}
            <C>{`[{"name": "Ada",}]`}</C> için Chromium tabanlı tarayıcılar{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>{" "}
            bildirir. Nedeni açık değilse önce girdiyi{" "}
            <ToolLink id="json-formatter" locale="tr">
              JSON biçimlendiriciden
            </ToolLink>{" "}
            geçirin.
          </Item>
          <Item>
            <strong>İç içe nesneler ve diziler.</strong> Araç iç içe verileri ek sütunlara ayırmaz.
            Her iç içe değer kendi hücresine kompakt JSON metni olarak yazılır; böylece hiçbir şey
            kaybolmaz ve bir program onu geri ayrıştırabilir. İç içe bir alanı ayrı bir sütun olarak
            almak için önce onu{" "}
            <ToolLink id="json-path" locale="tr">
              JSON Path
            </ToolLink>{" "}
            ile çıkarın.
          </Item>
          <Item>
            <strong>Değerlerin içindeki satır sonları.</strong> Satır sonu içeren bir string tırnak
            içine alınır; böylece bir elektronik tablo veya CSV ayrıştırıcısı dosyayı okuduğunda
            satır sonu tek bir hücrenin içinde kalır.
          </Item>
          <Item>
            <strong>Anahtarlardaki virgüller.</strong> Başlık adları da değerler gibi tırnağa alınır;
            bu yüzden <C>{`[{"city, country":"London, UK"}]`}</C>,{" "}
            <C>&quot;city, country&quot;</C> başlığını ve <C>&quot;London, UK&quot;</C> satırını
            verir.
          </Item>
          <Item>
            <strong>Düz değerlerden oluşan diziler.</strong> <C>[1,2,3]</C> gibi bir dizi, her öğe
            için bir satır içeren tek bir <C>value</C> sütunu verir.{" "}
            <C>{`[{"name":"Ada"},"Alan"]`}</C> gibi karışık bir dizide nesneler kendi sütunlarını
            doldurur, düz değerler ise <C>value</C> sütununa gider: önce <C>name,value</C>, ardından{" "}
            <C>Ada,</C> ve <C>,Alan</C>.
          </Item>
        </List>
        <Pre label="İç içe değerler, tırnaklar ve bir satır sonu">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="Düz değerlerden oluşan dizi">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="CSV'yi bir elektronik tabloda açmak">
        <P>
          Çıktı her zaman virgülle ayrılır. Avrupa&apos;nın büyük kısmı gibi ondalık ayırıcı olarak
          virgül kullanan yerel ayarlardaki Excel, bir <C>.csv</C> dosyasını doğrudan açtığınızda
          noktalı virgül bekler. Bu durumda içe aktarma penceresini (Veri, Metinden/CSV&apos;den)
          kullanıp virgül ayırıcısını seçin ya da aynı JSON&apos;dan noktalı virgülle veya sekmeyle
          ayrılmış çıktı yazabilen{" "}
          <ToolLink id="csv-json" locale="tr">
            CSV&apos;den JSON&apos;a
          </ToolLink>{" "}
          aracıyla dönüştürün.
        </P>
        <P>
          Google Sheets ve LibreOffice, metni yapıştırdığınızda veya içe aktardığınızda virgülü
          otomatik olarak algılar.
        </P>
      </Section>

      <Section title="Tarayıcınızda çalışır">
        <P>
          Ayrıştırma ve dönüştürme, tarayıcınızda yerleşik <C>JSON.parse</C> ile yapılır. Araç
          verilerinizle hiçbir ağ isteği yapmaz ve onları saklamaz; bu yüzden güvendiğiniz bir
          cihazda müşteri kayıtları veya iç alanlar içeren dışa aktarımlar için de uygundur.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="tr">
              CSV&apos;den JSON&apos;a
            </ToolLink>{" "}
            iki yönde de dönüştürür ve virgül, noktalı virgül veya sekme seçmenize izin verir.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="tr">
              JSON Biçimlendirici
            </ToolLink>
            , dönüştürmeden önce girdiyi doğrular ve okunaklı biçimde düzenler.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="tr">
              JSON&apos;dan YAML&apos;a
            </ToolLink>{" "}
            ve{" "}
            <ToolLink id="json-toon" locale="tr">
              JSON&apos;dan TOON&apos;a
            </ToolLink>{" "}
            aynı veriyi başka metin biçimlerine dönüştürür.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSON'u CSV'ye nasıl dönüştürürüm?",
      answer:
        "Nesnelerden oluşan bir JSON dizisini JSON dizisi alanına yapıştırın ve CSV'ye dönüştür düğmesine basın. Her nesne bir satır, herhangi bir nesnede bulunan her anahtar da bir sütun olur. Sonucu CSV çıktısı alanından kopyalayın.",
    },
    {
      question: "Araç neden \"Giriş bir JSON dizisi olmalıdır\" diyor?",
      answer:
        "Girdi JSON olarak ayrıştırıldı ama bir dizi değil; genellikle tek bir nesnedir. Onu köşeli parantez içine alın, örneğin [{\"name\":\"Ada\"}], ya da önce daha büyük bir yanıtın içinden diziyi seçip alın.",
    },
    {
      question: "İç içe nesnelere ve dizilere ne olur?",
      answer:
        "Tek bir hücreye kompakt JSON metni olarak yazılırlar, örneğin {\"x\":1}; tırnak içine alınır ve içteki tırnaklar ikiye katlanır. Hiçbir şey kaybolmaz, ancak ayrı sütunlara bölünmezler; iç içe alanları ayrı sütunlar olarak istiyorsanız önce onları çıkarın.",
    },
    {
      question: "Nesnelerimin anahtarları farklıysa ne olur?",
      answer:
        "Başlık, herhangi bir nesnede görünen her anahtarı ilk görünme sırasına göre içerir. Bir anahtarı olmayan satırlar o sütunda boş bir hücre alır; null değerler de boş hücre olarak yazılır.",
    },
  ],
};
