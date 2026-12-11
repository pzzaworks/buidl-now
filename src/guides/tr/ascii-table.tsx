import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "C dilinde string sonlandırıcı"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "Sekme (tab)"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Linux ve macOS'ta satır sonu"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "Windows'ta ve HTTP başlıklarında LF ile birlikte (CR LF)"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "Terminal renk ve imleç dizilerini başlatır"],
  ["127", "0x7F", "DEL", "", "Silme"],
];

export const guide: ToolGuide = {
  heading: "ASCII tablosu: ondalık, hex, sekizlik ve ikilik kodlar",
  features: [
    "128 ASCII karakterinin tamamı, ondalık, hex, sekizlik ve 8 bitlik ikilik değerleriyle",
    "33 kontrol karakterinin adları ve kısaltmaları",
    "Ondalık, hex, karakter veya açıklamaya göre arama",
    "Ondalık aralığa göre filtreleme",
    "Yalnızca yazdırılabilir veya yalnızca kontrol karakterlerini gösterme",
  ],
  body: (
    <>
      <Section title="Bir karakter kodunu bulun">
        <P>
          Tablo, 128 ASCII karakterinin tamamını satır başına bir tane olacak şekilde{" "}
          <strong>Ondalık</strong>, <strong>Hex</strong>, <strong>Sekizlik</strong>,{" "}
          <strong>İkilik</strong>, <strong>Karakter</strong> ve <strong>Açıklama</strong>{" "}
          sütunlarıyla listeler. Listeyi birlikte de kullanabileceğiniz üç yolla daraltabilirsiniz:
        </P>
        <List>
          <Item>
            <strong>Ara</strong>; ondalık değerle, hex değerle, karakterin kendisiyle ve kontrol
            karakterlerinin adlarıyla büyük/küçük harf ayrımı yapmadan eşleşir. <C>0x41</C> gibi
            önekli hex, sekizlik ve ikilik değerler birebir aranır.
          </Item>
          <Item>
            <strong>Aralığa göre filtrele (ondalık)</strong>, Başlangıç ile Bitiş arasındaki
            satırları (ikisi de dahil) tutar. 48 ile 57 arası on rakamı verir.
          </Item>
          <Item>
            <strong>Tümü (128)</strong>, <strong>Yazdırılabilir (95)</strong> ve{" "}
            <strong>Kontrol (33)</strong> karakter grupları arasında geçiş yapar.{" "}
            <strong>Sıfırla</strong> tüm filtreleri temizler.
          </Item>
        </List>
        <P>
          <C>65</C> araması iki satır döndürür, çünkü 65 hem bir ondalık değer hem de bir hex
          değerdir:
        </P>
        <Table
          caption="65 için arama sonucu"
          head={["Ondalık", "Hex", "Sekizlik", "İkilik", "Karakter", "Açıklama"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "Karakter 'A'"],
            ["101", "0x65", "145", "01100101", "e", "Karakter 'e'"],
          ]}
        />
      </Section>

      <Section title="Arama ipuçları">
        <List>
          <Item>
            <strong>Önekli sayılar birebir eşleşir.</strong> <C>0x41</C> veya <C>\x41</C> (hex),{" "}
            <C>0o101</C> (sekizlik) ve <C>0b1000001</C> (ikilik), her biri yalnızca 65 satırını,
            yani <C>A</C>&apos;yı döndürür.
          </Item>
          <Item>
            <strong>Öneksiz sayılar Ondalık veya Hex sütununun herhangi bir yerinde eşleşir.</strong>{" "}
            <C>41</C> hem 41&apos;i (<C>)</C>) hem de 0x41&apos;i (<C>A</C>) bulur.
          </Item>
          <Item>
            <strong>Tek bir karakter o karakteri bulur.</strong> <C>a</C> (veya tırnak içinde{" "}
            <C>&apos;a&apos;</C>), arama büyük/küçük harf ayrımı yapmadığı için <C>A</C> ve{" "}
            <C>a</C> döndürür. Tek bir rakam, o ondalık değere sahip kodla da eşleşir: <C>5</C>,
            ENQ (5) ve <C>5</C> rakamını (53) döndürür.
          </Item>
          <Item>
            <strong>Kontrol karakterlerini adlarıyla arayın.</strong> <C>LF</C> satır besleme
            karakterini (10), <C>del</C> 127&apos;yi bulur; <C>esc</C> ise hem ESC (27) hem de adı
            Data Link Escape olan DLE (16) karakterini bulur. Yazdırılabilir satırlardaki
            &quot;Karakter &apos;X&apos;&quot; etiketi aranmaz, bu yüzden <C>character</C> gibi
            bir kelime hiçbir şey bulmaz.
          </Item>
          <Item>
            <strong>Sorgunun etrafındaki boşluklar yok sayılır.</strong> <C> 65 </C> yapıştırmak
            ile <C>65</C> yazmak aynı sonucu verir.
          </Item>
          <Item>
            <strong>Başlangıç, Bitiş&apos;ten küçük olmalıdır.</strong> 90 ile 65 gibi bir aralık
            hiç satır göstermez.
          </Item>
        </List>
      </Section>

      <Section title="ASCII nasıl düzenlenmiştir">
        <P>
          ASCII 7 bitlik bir koddur: 0&apos;dan 127&apos;ye 128 değer. ANSI X3.4 olarak
          standartlaştırılmış ve ağ kullanımı için{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> içinde tanımlanmıştır.
          Değer, en üst biti sıfır olan tek bir bayta sığdığı için araç ikilik sütununu 8 basamakla
          gösterir.
        </P>
        <Table
          caption="ASCII aralıkları"
          head={["Aralık (ondalık)", "Hex", "İçerik"]}
          rows={[
            ["0-31 ve 127", "0x00-0x1F, 0x7F", "Kontrol karakterleri (33)"],
            ["32", "0x20", "Boşluk, Karakter sütununda ␣ olarak gösterilir"],
            ["48-57", "0x30-0x39", "0-9 rakamları"],
            ["65-90", "0x41-0x5A", "Büyük harfler A-Z"],
            ["97-122", "0x61-0x7A", "Küçük harfler a-z"],
            ["33-126 aralığının geri kalanı", "", "Noktalama işaretleri ve semboller"],
          ]}
        />
        <P>Bu düzenin birkaç kullanışlı özelliği vardır:</P>
        <List>
          <Item>
            Bir büyük harf ile küçük hali arasında 32 fark vardır (<C>0x20</C>, tek bir bit):{" "}
            <C>A</C> 65, <C>a</C> ise 97&apos;dir; dolayısıyla o biti çevirmek harfin büyüklüğünü
            değiştirir.
          </Item>
          <Item>
            Bir rakamın değeri, kodundan 48 çıkarılarak bulunur: <C>7</C> 55&apos;tir.
          </Item>
          <Item>
            Yazdırılabilir grup (32 ile 126 arası) boşluğu da içerir. Kontrol grubu 0 ile 31 arası
            artı 127&apos;dir (DEL); bu yüzden 33 öğesi vardır.
          </Item>
        </List>
      </Section>

      <Section title="Karşınıza çıkacak kontrol karakterleri">
        <Table
          caption="Yaygın kontrol karakterleri"
          head={["Ondalık", "Hex", "Ad", "Kaçış dizisi", "Nerede görürsünüz"]}
          rows={controlRows}
        />
        <P>
          Sorunların olağan kaynağı satır sonlarıdır: Windows&apos;ta yazılmış bir dosya her satırı
          CR LF (13 10) ile bitirirken Unix araçları yalnızca LF bekler. Satır sonunda kalan
          başıboş bir <C>\r</C>, shell betiklerini ve string karşılaştırmalarını bozar.{" "}
          <ToolLink id="hex-text" locale="tr">
            Hex Kodlayıcı/Kod Çözücü
          </ToolLink>{" "}
          bir metnin ham baytlarını gösterir; böylece <C>0d 0a</C> çiftlerini fark edebilirsiniz.
        </P>
      </Section>

      <Section title="Kodda ASCII">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="127'nin ötesi">
        <P>
          Tablo 127&apos;de biter, çünkü ASCII de orada biter. 128 ile 255 arasındaki değerler
          ASCII değildir: genişletilmiş ASCII denen tablolar, ISO-8859-1 veya Windows 1252 gibi
          birbiriyle uyuşmayan ayrı kod sayfalarıdır. Bugün metin neredeyse her zaman{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>&apos;dir; UTF-8, 0 ile 127
          arasını tam olarak ASCII gibi korur ve diğer her karakteri, her biri 128 veya daha büyük
          olan iki ila dört baytla kodlar. Bu nedenle her ASCII dosyası aynı zamanda geçerli bir
          UTF-8 dosyasıdır.
        </P>
        <P>
          ASCII dışı karakterler için{" "}
          <ToolLink id="unicode-escape" locale="tr">
            Unicode Escape Kodlayıcı
          </ToolLink>
          &apos;yı; string&apos;lerin tamamını dönüştürmek için{" "}
          <ToolLink id="binary-text" locale="tr">
            İkili Kodlayıcı/Kod Çözücü
          </ToolLink>
          &apos;yü; herhangi bir tabandaki tek değerler için de{" "}
          <ToolLink id="number-base" locale="tr">
            Sayı Tabanı Dönüştürücü
          </ToolLink>
          &apos;yü kullanın.
        </P>
      </Section>

      <Section title="Gizlilik">
        <P>
          Tablo tarayıcınızda oluşturulur ve arama sayfadan hiç çıkmaz. Yazdığınız hiçbir şey bir
          sunucuya gönderilmez.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "A harfinin ASCII kodu nedir?",
      answer:
        "Büyük A; ondalıkta 65, hex'te 0x41, sekizlikte 101 ve ikilikte 01000001'dir. Küçük a ise 97'dir (0x61), yani tam olarak 32 fazladır ve bu her harf için geçerlidir.",
    },
    {
      question: "Kaç tane ASCII karakteri vardır?",
      answer:
        "0'dan 127'ye numaralandırılmış 128 karakter. Bunların 95'i yazdırılabilir (boşluk dahil 32 ile 126 arası), 33'ü ise kontrol karakteridir (0 ile 31 arası, artı DEL için 127).",
    },
    {
      question: "LF ile CR arasındaki fark nedir?",
      answer:
        "LF (line feed, 10, \\n) Linux ve macOS'ta bir satırı bitirir. CR (carriage return, 13, \\r) ise Windows'ta ve HTTP gibi protokollerde LF ile birlikte CR LF olarak kullanılır. Bunları karıştırmak, bozuk betiklerin ve başarısız metin karşılaştırmalarının yaygın bir nedenidir.",
    },
    {
      question: "Bir karakteri hex koduna göre nasıl ararım?",
      answer:
        "Kodu 0x41 veya \\x41 gibi önekiyle yazın; tablo tam olarak o satırı gösterir (65, A). Önek olmadan 41, ondalık ve hex sütunlarının herhangi bir yerinde eşleştirilir, bu yüzden hem 41'i hem de 0x41'i döndürür. Sekizlik (0o101) ve ikilik (0b1000001) önekleri de aynı şekilde çalışır.",
    },
    {
      question: "Genişletilmiş ASCII (128 ile 255 arası) dahil mi?",
      answer:
        "Hayır. ASCII yalnızca 0 ile 127 arasını tanımlar. Bunun üzerindeki değerler ISO-8859-1, Windows 1252 veya UTF-8 gibi başka kodlamalara aittir ve her birinde farklı karakterler anlamına gelir; bu yüzden tablo onları listelemez.",
    },
  ],
};
