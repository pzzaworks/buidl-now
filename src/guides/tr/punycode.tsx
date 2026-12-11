import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "Uluslararası alan adları için Punycode dönüştürücü",
  features: [
    "Unicode alan adlarını Punycode (xn--) biçimine dönüştürme",
    "xn-- etiketlerini yeniden Unicode'a çözme",
    "Etiket etiket dönüştürme; ASCII etiketler olduğu gibi bırakılır",
    "Tam bir URL veya e-posta adresi yapıştırın: yalnızca ana makine adı dönüştürülür",
    "Geçersiz xn-- etiketleri ve izin verilmeyen karakterler için açık hata mesajları",
    "Emoji ve diğer BMP dışı karakterler dahil, RFC 3492'deki Punycode algoritması",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir alan adını dönüştürün">
        <P>
          <strong>Kodla (Unicode&apos;dan Punycode&apos;a)</strong> veya{" "}
          <strong>Çöz (Punycode&apos;dan Unicode&apos;a)</strong> seçeneğini seçin, bir alan adı
          girin ve <strong>Punycode&apos;a kodla</strong> ya da{" "}
          <strong>Unicode&apos;a çöz</strong> düğmesine basın. Sonuç, bir kopyalama düğmesiyle
          birlikte aşağıda görünür. <strong>Sıfırla</strong> girdiyi ve sonucu temizler.
        </P>
        <Table
          caption="Unicode alan adları ve Punycode biçimleri"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          Alan adı noktalardan bölünür ve her etiket ayrı dönüştürülür. <C>de</C> veya{" "}
          <C>example</C> gibi zaten düz ASCII olan etiketler değiştirilmez. Çözme işlemi{" "}
          <C>xn--</C> ile başlayan her etiketi dönüştürür, geri kalanına dokunmaz.
        </P>
      </Section>

      <Section title="Punycode nasıl çalışır">
        <P>
          DNS yalnızca harf, rakam ve kısa çizgi taşır. Uluslararası alan adları (IDN&apos;ler) bu
          sınırı, ASCII olmayan her etiketi{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> ile
          tanımlanan ve{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext> tarafından
          kullanılan bir ASCII biçiminde saklayarak aşar:
        </P>
        <List ordered>
          <Item>
            Önce etiketin tüm ASCII karakterleri kopyalanır, ardından bir kısa çizgi gelir:{" "}
            <C>münchen</C>, <C>mnchen-</C> ile başlar.
          </Item>
          <Item>
            ASCII olmayan karakterler ve konumları, <C>a-z</C> ve <C>0-9</C> ile yazılan kompakt
            bir sayı olarak kodlanır: burada <C>3ya</C>, &quot;1. konuma ü ekle&quot; anlamına
            gelir.
          </Item>
          <Item>
            <C>xn--</C> öneki etiketi kodlanmış olarak işaretler ve sonuç <C>xn--mnchen-3ya</C>{" "}
            olur.
          </Item>
        </List>
        <P>
          Tamamen başka bir yazı sistemiyle yazılmış bir etiketin ASCII kısmı ve ayırıcı kısa
          çizgisi yoktur; <C>例え</C> için <C>xn--r8jz45g</C> örneğinde olduğu gibi. Araç Temel
          Çok Dilli Düzlem (BMP) dışındaki karakterleri de işler: <C>😀.example</C>,{" "}
          <C>xn--e28h.example</C> olarak kodlanır; ancak çoğu kayıt kuruluşu emoji alan adlarını
          kabul etmez.
        </P>
      </Section>

      <Section title="URL'ler, e-posta adresleri ve listeler">
        <P>
          Tam bir URL veya bir e-posta adresi yapıştırabilirsiniz. Yalnızca ana makine adı
          dönüştürülür; şema, kullanıcı adı, port, yol, sorgu ve parça yazıldığı gibi korunur:
        </P>
        <Table
          caption="URL'lerin ve adreslerin içindeki ana makine adları"
          head={["Girdi", "Sonuç"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          Yol percent-encoding ile kodlanmaz, bu yüzden ana makine adından sonraki ASCII olmayan
          metin olduğu gibi kalır; o kısım için{" "}
          <ToolLink id="url-encoder" locale="tr">URL kodlayıcıyı</ToolLink> kullanın. Birden fazla
          girdiyi aynı anda dönüştürmek için her satıra bir alan adı veya URL girin. Çözme de aynı
          şekilde çalışır; böylece <C>https://xn--mnchen-3ya.de/path</C>,{" "}
          <C>https://münchen.de/path</C> olarak çözülür.
        </P>
      </Section>

      <Section title="Geçersiz etiketler">
        <P>
          Çözme işlemi her <C>xn--</C> etiketini kontrol eder ve etiketi değiştirmeden döndürmek
          yerine etiketin adını veren bir hata gösterir. Bir etiket şu durumlarda reddedilir:
        </P>
        <List>
          <Item>
            <C>xn--zz!.com</C> örneğindeki gibi Punycode basamağı olmayan karakterler içeriyorsa:{" "}
            <C>Etiket xn--zz!: Geçersiz Punycode: geçersiz basamak</C>;
          </Item>
          <Item>
            <C>xn--mnchen-3y.de</C> örneğindeki gibi kesikse: <C>beklenmeyen girdi sonu</C>;
          </Item>
          <Item>
            hiçbir alan adının içeremeyeceği bir karaktere, örneğin bir kontrol karakterine
            çözülüyorsa: <C>xn--a</C>, U+0080 için geçerli bir Punycode&apos;dur, bu yüzden araç{" "}
            <C>U+0080 bir alan adında kullanılamaz</C> hatasını bildirir;
          </Item>
          <Item>
            <C>xn--abc-.com</C> örneğindeki gibi düz ASCII&apos;ye çözülüyorsa; böyle bir etiket
            önek olmadan yazılmalıdır;
          </Item>
          <Item>çözüldüğü metnin standart kodlaması değilse.</Item>
        </List>
        <P>
          Kodlama da aynı karakter kontrolünü uygular, bu yüzden <C>mün chen.de</C> için
          U+0020&apos;ye, yani boşluğa izin verilmediği bildirilir.
        </P>
      </Section>

      <Section title="Dönüştürücünün yapmadıkları">
        <P>
          Araç, bir tarayıcının veya kayıt şirketinin uyguladığı tam IDNA işlemini değil, Punycode
          algoritmasını yukarıdaki kontrollerle birlikte uygular:
        </P>
        <List>
          <Item>
            <strong>Büyük/küçük harf yalnızca kodlanan etiketlerde dönüştürülür.</strong> ASCII
            olmayan karakter içeren bir etiket kodlanmadan önce küçük harfe çevrilir, ancak ASCII
            etiketler harf büyüklüklerini korur: <C>MÜNCHEN.DE</C>, <C>xn--mnchen-3ya.DE</C>{" "}
            verir. DNS harf büyüklüğünü yok saydığı için yine çalışır, ama yaygın biçim küçük
            harftir.
          </Item>
          <Item>
            <strong>Normalleştirme veya kayıt kuralları yok.</strong> Girdi NFC&apos;ye
            normalleştirilmez,{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext>&apos;nın gerektirdiği
            şekilde eşlenmez ve karışık yazı sistemleri veya 63 karakterlik etiket sınırı açısından
            kontrol edilmez. Bu yüzden bu aracın verdiği bir sonuç, hiçbir kayıt kuruluşunun
            vermeyeceği bir ad olabilir.
          </Item>
        </List>
      </Section>

      <Section title="Benzer görünen alan adlarını fark etmek">
        <P>
          Diğer yazı sistemlerindeki bazı harfler Latin harfleriyle birebir aynı görünür. Kiril{" "}
          <C>а</C> (U+0430) Latin <C>a</C> gibi görünür, bu yüzden onunla yazılmış{" "}
          <C>аpple.com</C> farklı bir alan adıdır: bu araç onu <C>xn--pple-43d.com</C> olarak
          kodlar. Saldırganlar bu tür adları oltalama için kaydeder; bu teknik IDN homograf
          saldırısı olarak bilinir.
        </P>
        <P>
          Şüpheli bir bağlantının Punycode&apos;unu çözmek neyi taklit ettiğini ortaya çıkarır:{" "}
          <C>xn--80ak6aa92e.com</C>, tamamen Kiril harfleriyle yazılmış <C>аррӏе.com</C> olarak
          çözülür. Tarayıcılar tam da bu nedenle birçok karışık yazı sistemli ad için{" "}
          <C>xn--</C> biçimini göstermeye geri döner. Tanıdık bir marka beklediğiniz yerde bir{" "}
          <C>xn--</C> adı görürseniz, ona güvenmeden önce burada çözün.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Dönüştürme, yerleşik bir Punycode implementasyonuyla tarayıcınızda çalışır. Araç DNS
          sorgusu veya ağ isteği yapmaz ve hiçbir şey saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Bir URL&apos;nin Punycode yerine percent-encoding kullanan yolu ve sorgusu için{" "}
            <ToolLink id="url-encoder" locale="tr">URL kodlayıcı</ToolLink>.
          </Item>
          <Item>
            Şüpheli bir addaki her karakterin kod noktasını görmek için{" "}
            <ToolLink id="unicode-escape" locale="tr">Unicode kaçış dönüştürücü</ToolLink>.
          </Item>
          <Item>
            IDNA yerine kendi normalleştirme kurallarını izleyen Ethereum Name Service adları için{" "}
            <ToolLink id="ens-resolver" locale="tr">ENS çözümleyici</ToolLink>.
          </Item>
          <Item>
            Yalnızca ASCII içeren URL yolları için{" "}
            <ToolLink id="slug-generator" locale="tr">slug üretici</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Punycode nedir?",
      answer:
        "RFC 3492'de tanımlanan Punycode, Unicode metni yalnızca DNS'in izin verdiği ASCII harfler, rakamlar ve kısa çizgilerle yazmanın bir yoludur. Uluslararası alan adları, ASCII olmayan her etiketi bu biçimde ve xn-- önekiyle saklar.",
    },
    {
      question: "Bir alan adındaki xn-- ne anlama gelir?",
      answer:
        "Punycode ile kodlanmış bir etiketi işaretler. Özgün Unicode adı görmek için çözün; örneğin xn--mnchen-3ya.de, münchen.de'dir.",
    },
    {
      question: "Bir IDN'yi Punycode'a nasıl dönüştürürüm?",
      answer:
        "Kodla (Unicode'dan Punycode'a) seçeneğini seçin, alan adını veya tam bir URL'yi girin ve Punycode'a kodla düğmesine basın. Ana makine adındaki ASCII olmayan her etiket bir xn-- etiketine dönüşür; ASCII etiketler ve URL'nin geri kalanı aynı kalır.",
    },
    {
      question: "Punycode oltalama alan adlarını ortaya çıkarabilir mi?",
      answer:
        "Evet. Benzer görünen alan adları çoğu zaman Latin harflerine benzeyen başka yazı sistemlerinin harflerini kullanır. xn-- biçimini çözmek gerçek karakterleri gösterir; örneğin xn--80ak6aa92e.com, apple.com gibi görünen ve Kiril harfleriyle yazılmış bir ada çözülür.",
    },
  ],
};
