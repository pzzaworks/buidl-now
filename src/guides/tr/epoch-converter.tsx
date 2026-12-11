import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Epoch dönüştürücü: Unix zaman damgasından tarihe ve tersine",
  features: [
    "Canlı güncel Unix epoch zamanı",
    "Unix zaman damgasından ISO 8601 tarihe (UTC)",
    "Tarihten Unix zaman damgasına",
    "Saniye, milisaniye, mikrosaniye ve nanosaniyenin otomatik algılanması",
    "Her satırda bir zaman damgasıyla toplu dönüştürme",
    "Saniyeden gün, saat, dakika ve saniyeye",
  ],
  body: (
    <>
      <Section title="Bir Unix zaman damgasını dönüştürün">
        <P>
          En üstteki kutu, güncel Unix epoch zamanını saniye cinsinden her saniye ilerleyerek
          gösterir; altında da aynı anı bir UTC tarihi olarak gösterir. Onun altında dört panel
          bulunur:
        </P>
        <List>
          <Item>
            <strong>Zaman damgası ve tarih.</strong> Bir zaman damgası yazın veya yapıştırın; siz
            yazdıkça ISO 8601 tarihi, alanın yanında gösterilen algılanmış birimle (<C>s</C>,{" "}
            <C>ms</C>, <C>µs</C> veya <C>ns</C>) birlikte görünür. Ters yönde de çalışır: ikinci
            alana bir tarih yazdığınızda saniye cinsinden zaman damgası görünür. Boş bir alandayken{" "}
            <strong>Zaman damgasından insan tarihine</strong> düğmesine basmak güncel saniyeyi
            yükler.
          </Item>
          <Item>
            <strong>Manuel tarih girişi.</strong> Saniye cinsinden zaman damgasını almak için yıl,
            ay ve günü, isteğe bağlı olarak da saat, dakika ve saniyeyi doldurun. Bu alanlar
            tarayıcınızın yerel saat dilimine göre yorumlanır.
          </Item>
          <Item>
            <strong>Toplu dönüştür.</strong> Her satırda bir tane olmak üzere çok sayıda zaman
            damgası yapıştırın ve hepsini tek seferde dönüştürün.
          </Item>
          <Item>
            <strong>Saniyeden gün, saat, dakikaya.</strong> Bir süreyi parçalarına ayırır:{" "}
            <C>90061</C>, <C>1 gün, 1 saat, 1 dakika, 1 saniye</C> olur.
          </Item>
        </List>
        <P>
          Her şey tarayıcınızda hesaplanır; araç zaman damgalarınızı göndermez veya saklamaz.
        </P>
      </Section>

      <Section title="Saniye mi, milisaniye mi?">
        <P>
          Bir Unix zaman damgası 1970-01-01T00:00:00Z&apos;den bu yana geçen zamanı sayar, ancak
          sistemler farklı birimlerle sayar: Unix araçları ve çoğu API saniye, JavaScript
          milisaniye, bazı veritabanları, izleme (tracing) sistemleri ve yüksek çözünürlüklü loglar
          ise mikrosaniye veya nanosaniye kullanır. Dönüştürücü birimi sayının büyüklüğünden
          seçer:
        </P>
        <Table
          caption="Zaman damgası birimleri ve nasıl algılandıkları"
          head={["Birim", "Bugünkü basamak sayısı", "Değer şu aralıktayken bu birimle okunur", "2024-01-01T00:00:00Z"]}
          rows={[
            ["Saniye (s)", "10", "10^11'in altında", <C key="e">1704067200</C>],
            ["Milisaniye (ms)", "13", "10^11 ile 10^14 arası", <C key="e">1704067200000</C>],
            ["Mikrosaniye (µs)", "16", "10^14 ile 10^17 arası", <C key="e">1704067200000000</C>],
            ["Nanosaniye (ns)", "19", "10^17 ve üzeri", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          Basamakları saymak yerine büyüklükleri karşılaştırmak, kısa ve negatif değerlerin de
          doğru okunmasını sağlar. <C>946684800</C> yalnızca 9 basamaklıdır ama saniye olarak okunur
          ve <C>2000-01-01T00:00:00.000Z</C> verir; <C>0</C> epoch&apos;un kendisidir;{" "}
          <C>-86400</C> ise bir gün öncesi, yani <C>1969-12-31T00:00:00.000Z</C>&apos;dir. Ondalık
          kesir de kabul edilir; bu yüzden <C>1700000000.123</C> gibi bir Python{" "}
          <C>time.time()</C> değeri <C>2023-11-14T22:13:20.123Z</C> olur.
        </P>
        <P>
          Bilinmesi gereken iki sınır var. Çıktı milisaniye hassasiyetindedir, bu yüzden fazladan
          mikrosaniye ve nanosaniye basamakları atılır: <C>1704067200123456789</C>,{" "}
          <C>2024-01-01T00:00:00.123Z</C> olarak gösterilir. Ayrıca aralıklar yalnızca kenarlarda
          çakışır: 1973-03-03&apos;ten önceki (10^11&apos;in altındaki) bir milisaniye zaman damgası
          saniye olarak, 5138 yılından sonraki bir saniye değeri ise milisaniye olarak okunur.
        </P>
      </Section>

      <Section title="Kendi dilinizde güncel epoch'u alın">
        <P>
          Her satır, saniye mi yoksa milisaniye mi döndürdüğünü belirtir; bunları karıştırmak en
          yaygın zaman damgası hatasıdır.
        </P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC, ISO 8601 ve saat dilimleri">
        <P>
          Bir Unix zaman damgasının saat dilimi yoktur: her yerde aynı olan tek bir anı belirtir.
          Dönüştürücü bu anı UTC&apos;de ISO 8601 biçiminde yazdırır, örneğin{" "}
          <C>2024-01-01T00:00:00.000Z</C>. Sondaki <C>Z</C>, UTC (sıfır fark) anlamına gelir. Yerel
          saatle okumak için kendi saat farkınızı ekleyin: aynı an Tokyo&apos;da (UTC+9) 1
          Ocak&apos;ta 09:00, New York&apos;ta (UTC-5) ise 31 Aralık&apos;ta 19:00&apos;dır. Unix
          zamanı artık saniyeleri de yok sayar; bu yüzden her gün tam olarak 86.400 saniyedir.
        </P>
        <SubSection title="Yazdığınız tarihler nasıl yorumlanır">
          <List>
            <Item>
              <C>Z</C> veya bir saat farkıyla tarih kesindir: <C>2024-01-01T03:00:00+03:00</C>,{" "}
              <C>1704067200</C> verir.
            </Item>
            <Item>
              <C>2024-01-01</C> gibi yalnızca bir tarih, UTC gece yarısıdır ve o da{" "}
              <C>1704067200</C> verir.
            </Item>
            <Item>
              <C>2024-01-01T00:00:00</C> gibi saat farkı olmayan bir tarih ve saat ile Manuel tarih
              girişi alanları, tarayıcınızın yerel saat dilimini kullanır. UTC&apos;yi kastediyorsanız{" "}
              <C>Z</C> ekleyin.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Zaman damgalarını toplu dönüştürün">
        <P>
          Bir logdan, CSV&apos;den veya veritabanı sonucundan bir zaman damgası sütununu kopyalayın,
          Toplu dönüştür alanına yapıştırın ve düğmeye basın. Her satır kendi birim algılamasıyla
          ayrı ayrı dönüştürülür; bu yüzden saniye ve milisaniye karışık olabilir. Boş satırlar
          atlanır ve zaman damgası olmayan her şey Geçersiz olarak işaretlenir:
        </P>
        <Pre label="Zaman Damgaları (her satırda bir tane)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="Sonuçlar">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → Geçersiz`}</Pre>
        <P>
          Sonucun bir kopyalama düğmesi vardır; böylece dönüştürülmüş sütunu notlarınıza veya
          ticket&apos;ınıza geri yapıştırabilirsiniz.
        </P>
      </Section>

      <Section title="2038 Yılı problemi">
        <P>
          Birçok eski sistem Unix zamanını işaretli 32 bitlik bir saniye tamsayısı olarak saklar.
          Bunun en büyük değeri 2<sup>31</sup> - 1 = <C>2147483647</C>&apos;dir, bu da{" "}
          <C>2038-01-19T03:14:07.000Z</C>&apos;ye denk gelir. Bir saniye sonra sayaç{" "}
          <C>-2147483648</C> değerine döner ve bu sistemler bunu <C>1901-12-13T20:45:52.000Z</C>{" "}
          olarak okur.
        </P>
        <P>
          Çözüm, modern 64 bitlik işletim sistemlerinin ve dillerin zaten kullandığı 64 bitlik bir
          zaman değeridir. Risk; eski 32 bitlik cihazlarda, dosya biçimlerinde, protokollerde ve
          veritabanı sütunlarındadır: örneğin MySQL&apos;in <C>TIMESTAMP</C> türü 2038-01-19
          03:14:07 UTC&apos;de durur. İşaretsiz 32 bitlik alanlar daha uzun dayanır,{" "}
          <C>4294967295</C> = <C>2106-02-07T06:28:15.000Z</C> anına kadar. JavaScript tarihleri
          bundan etkilenmez: milisaniyeleri 64 bitlik bir float içinde sayar ve her iki tarihin de
          çok ötesine ulaşır.
        </P>
      </Section>

      <Section title="Blokzincir zaman damgaları">
        <P>
          Ethereum ve diğer EVM zincirleri aynı saati kullanır. Solidity&apos;de{" "}
          <C>block.timestamp</C>, bloğun zamanını Unix saniyesi cinsinden bir <C>uint256</C>{" "}
          olarak verir; bu yüzden onu doğrudan dönüştürücüye yapıştırabilirsiniz. Merge&apos;den
          bu yana Ethereum slotları 12 saniye arayla gelir; bu yüzden iki mainnet bloğu arasındaki
          fark her zaman 12 saniyenin katıdır. Zaman damgasının bir işlemin gönderildiği ana değil,
          bloğa ait olduğunu unutmayın.
        </P>
        <P>
          Bir blok yüksekliğinden onun zamanına geçmek için{" "}
          <ToolLink id="block-timestamp-converter" locale="tr">
            blok numarasından zaman damgasına
          </ToolLink>{" "}
          aracını kullanın. Epoch&apos;un kendisi hakkında arka plan bilgisi için{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">Wikipedia&apos;daki Unix time</Ext>{" "}
          sayfasına bakın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Güncel Unix epoch zamanı nedir?",
      answer:
        "1970-01-01T00:00:00Z'den bu yana geçen saniye sayısıdır ve bu sayfanın en üstündeki kutu onu her saniye güncellenerek canlı olarak gösterir. Kodda, JavaScript'te Math.floor(Date.now() / 1000) veya Python'da int(time.time()) aynı değeri döndürür.",
    },
    {
      question: "Zaman damgam neden 13 basamaklı?",
      answer:
        "Milisaniye cinsindendir; JavaScript'in Date.now() fonksiyonunun kullandığı birim budur. Saniye için 1000'e bölün ya da olduğu gibi yapıştırın: dönüştürücü milisaniyeyi, 16 basamaklı mikrosaniyeyi ve 19 basamaklı nanosaniyeyi otomatik olarak algılar.",
    },
    {
      question: "Epoch zamanını tarihe nasıl dönüştürürüm?",
      answer:
        "Zaman damgasını Unix zaman damgası alanına yapıştırın; siz yazdıkça UTC cinsinden ISO 8601 tarihi görünür. Örneğin 1704067200, 2024-01-01T00:00:00.000Z olur.",
    },
    {
      question: "Unix zaman damgası UTC cinsinden mi?",
      answer:
        "Bir Unix zaman damgasının kendine ait bir saat dilimi yoktur: 1 Ocak 1970 UTC gece yarısından bu yana geçen saniyeleri sayar, bu yüzden aynı sayı her yerde aynı anı ifade eder. Bu dönüştürücü onu Z ile biten bir UTC tarihi olarak gösterir.",
    },
    {
      question: "2038'de ne olacak?",
      answer:
        "2038-01-19T03:14:07Z anında Unix zamanı, işaretli 32 bitlik en büyük tamsayı olan 2147483647'yi geçer. Zamanı hâlâ 32 bit olarak saklayan sistemler, Aralık 1901 olarak okunan negatif bir değere döner; 64 bitlik sistemler etkilenmez.",
    },
    {
      question: "JavaScript veya Python'da güncel zaman damgasını nasıl alırım?",
      answer:
        "JavaScript'te Date.now() milisaniye, Math.floor(Date.now() / 1000) ise saniye döndürür. Python'da int(time.time()) saniye, time.time_ns() ise nanosaniye döndürür.",
    },
  ],
};
