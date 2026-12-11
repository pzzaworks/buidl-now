import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "ROT13 çözücü ve kodlayıcı",
  features: [
    "ROT13 metnini çözme",
    "Metni ROT13 ile kodlama",
    "Büyük ve küçük harfleri korur",
    "Rakamları, noktalama işaretlerini, boşlukları ve satır sonlarını değiştirmez",
    "Sonucu tek tıkla kopyalama",
  ],
  body: (
    <>
      <Section title="ROT13 çözün veya kodlayın">
        <P>
          Metninizi yapıştırın ve <strong>Dönüştür (ROT13)</strong> düğmesine basın. Aynı düğme
          hem çözer hem kodlar, çünkü ROT13&apos;ü iki kez uygulamak orijinal metni geri verir:{" "}
          <C>Uryyb</C>, <C>Hello</C> olur; <C>Hello</C> da <C>Uryyb</C> olur.
        </P>
        <P>
          Yalnızca 26 Latin harfi, A-Z ve a-z, yer değiştirir. Her biri 13 basamak kayar ve
          büyük/küçük harf durumunu korur. Rakamlar, noktalama işaretleri, boşluklar ve satır
          sonları tam olarak yerinde kalır; aksanlı harfler ve diğer yazı sistemleri de öyle:{" "}
          <C>café</C>, <C>pnsé</C> olur. Dönüştürme tarayıcınızda çalışır; araç metninizi
          göndermez veya saklamaz.
        </P>
      </Section>

      <Section title="ROT13 nasıl çalışır">
        <P>
          ROT13, &quot;13 basamak döndür&quot; (rotate by 13 places) anlamına gelir. Alfabeyi bir
          çember halinde yazın ve her harfi 13 adım ilerideki harfle değiştirin. Alfabede 26 harf
          olduğundan 13 tam olarak çemberin yarısıdır; böylece A ile N, B ile O yer değiştirir ve
          bu böyle devam eder:
        </P>
        <Table
          caption="ROT13 yerine koyma tablosu"
          head={["Harf", "Dönüştüğü harf", "Harf", "Dönüştüğü harf"]}
          rows={alphabetRows}
        />
        <P>
          Küçük harfler de aynı tabloyu izler. Adım adım bir örnek: <C>Hello, World!</C>,{" "}
          <C>Uryyb, Jbeyq!</C> olur. H, U&apos;ya; e, r&apos;ye; iki l de y&apos;ye; o, b&apos;ye
          kayar; virgül, boşluk ve ünlem işareti ise değişmeden kopyalanır.
        </P>
      </Section>

      <Section title="ROT13 metni nasıl tanınır">
        <P>
          ROT13 kelime uzunluklarını, boşlukları ve noktalama işaretlerini korur; bu yüzden
          İngilizce metin, yazımı tuhaf olsa da hâlâ cümle gibi görünür. Şu ipuçlarına bakın:
        </P>
        <List>
          <Item>
            Tekrar eden kısa kelimeler: <C>gur</C> (the), <C>naq</C> (and), <C>vf</C> (is),{" "}
            <C>bs</C> (of), <C>gb</C> (to). <C>Gur dhvpx oebja sbk</C> gibi bir satır{" "}
            <C>The quick brown fox</C> olarak çözülür.
          </Item>
          <Item>Adın kendisinin kodlanmış hali: <C>EBG13</C>, ROT13&apos;tür.</Item>
          <Item>
            Harfler anlamsızken anlamlı kalan sayılar ve semboller; örneğin okunamayan kelimelerin
            etrafındaki bir tarih, bir fiyat veya bir URL yapısı.
          </Item>
          <Item>
            Tuhaf yerlerde çift harfler: İngilizcedeki &quot;ll&quot; <C>yy</C>,{" "}
            &quot;ee&quot; ise <C>rr</C> olur.
          </Item>
        </List>
        <P>
          Emin değilseniz bir kez dönüştürün. Gerçek ROT13 metni hemen okunabilir hale gelir;
          diğer her şey karışık kalır.
        </P>
      </Section>

      <Section title="ROT13, Sezar şifresi ve ROT47 karşılaştırması">
        <P>
          ROT13, kaydırma miktarı 13&apos;e sabitlenmiş bir Sezar şifresidir. Genel bir{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">Sezar şifresi</Ext> 1 ile 25
          arasında herhangi bir kaydırma kullanabilir ve bu durumda çözmek için ters kaydırma
          gerekir. Yalnızca 13 kendi tersidir; burada tek bir düğmenin yetmesinin nedeni budur.
        </P>
        <P>
          ROT47, <C>!</C> (33) ile <C>~</C> (126) arasındaki 94 yazdırılabilir ASCII karakterini
          47 basamak döndürür; bu yüzden rakamlar ve noktalama işaretleri de değişir. ROT5
          yalnızca 0-9 rakamlarını 5 basamak döndürür; ROT18 ise harfler için ROT13&apos;ü rakamlar
          için ROT5 ile birleştirir. Bu araç yalnızca ROT13 uygular: rakamları ve sembolleri
          olduğu gibi bırakır.
        </P>
      </Section>

      <Section title="ROT13 bir şifreleme mi?">
        <P>
          Hayır. Anahtarı yoktur ve herkes onu tek adımda geri çevirebilir; bu yüzden ROT13 hiçbir
          gizlilik sağlamaz. Metni yalnızca üstünkörü bir bakıştan gizler ve zaten bunun için
          kullanılır: Usenet&apos;teki spoiler&apos;lar ve espri sonları, bulmaca ve geocache
          ipuçları ile CTF yarışmalarındaki ısınma soruları.
        </P>
        <P>
          Verileri korumak için güvenilirliği denetlenmiş bir kütüphaneden gerçek şifreleme
          kullanın. Verileri saklamadan parmak izini çıkarmak veya karşılaştırmak için bir hash
          kullanın; örneğin{" "}
          <ToolLink id="hash-generator" locale="tr">hash üretici</ToolLink> ile. Diğer eğlenceli
          kodlamalar için{" "}
          <ToolLink id="morse-code" locale="tr">Mors kodu çeviricisini</ToolLink> veya{" "}
          <ToolLink id="binary-text" locale="tr">ikili kod çözücüyü</ToolLink> deneyin.
        </P>
      </Section>

      <Section title="Örnekler">
        <Table
          caption="ROT13 örnekleri"
          head={["Durum", "Girdi", "Çıktı"]}
          rows={[
            ["Basit metin", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["Sayılar ve sembollerle", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["Çift dönüştürme orijinali geri verir", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ROT13 nasıl çözülür?",
      answer:
        "ROT13 metnini yapıştırın ve Dönüştür (ROT13) düğmesine basın. Çözme ve kodlama aynı işlemdir; bu yüzden çıktı orijinal metin olur, örneğin Uryyb, Jbeyq! ifadesi Hello, World! olur.",
    },
    {
      question: "İki ROT13 şifrelemesi neden birbirini iptal eder?",
      answer:
        "Alfabede 26 harf vardır ve ROT13 13 basamak kaydırır; bu yüzden iki kaydırma toplamda 26 eder, yani başlangıç harfine dönen tam bir tur. Bu da ROT13'ü kendi tersi yapar.",
    },
    {
      question: "ROT13 ile Sezar şifresi arasındaki fark nedir?",
      answer:
        "ROT13, kaydırma miktarı 13'e sabitlenmiş bir Sezar şifresidir. Bir Sezar şifresi herhangi bir kaydırma kullanabilir ve yalnızca 13'lük kaydırma, kodlandığı adımın aynısıyla çözülür.",
    },
    {
      question: "ROT13 metni nasıl tanırım?",
      answer:
        "Yazımı tuhaf olan normal kelime uzunluklarına ve noktalama işaretlerine, ayrıca gur (the), naq (and) ve vf (is) gibi yaygın kelimelere bakın. Bir kez dönüştürmek meseleyi çözer: gerçek ROT13 okunabilir metne dönüşür.",
    },
    {
      question: "ROT13 güvenli mi?",
      answer:
        "Hayır. Anahtarı yoktur ve herkes onu anında geri çevirebilir. Spoiler'ları veya bulmaca cevaplarını gizlemek için kullanın, parolaları veya özel verileri korumak için asla kullanmayın.",
    },
    {
      question: "ROT47 nedir?",
      answer:
        "ROT47, ! ile ~ arasındaki 94 yazdırılabilir ASCII karakterinin tamamını 47 basamak döndürür; bu yüzden harflerin yanı sıra rakamlar ve semboller de değişir. Bu araç yalnızca ROT13 uygular ve rakamlarla sembolleri değiştirmeden bırakır.",
    },
  ],
};
