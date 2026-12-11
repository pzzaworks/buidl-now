import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "Her 5 dakikada bir", "15 Ocak'ta 10:10, 10:15, 10:20"],
  ["30 3 * * *", "Her gün 03:30'da", "16, 17, 18 Ocak saat 03:30"],
  ["0 9 * * 1-5", "Hafta içi her gün 09:00'da", "16 Ocak Cuma, 19 Ocak Pazartesi, 20 Ocak Salı saat 09:00"],
  ["0 0 1 * *", "Her ayın 1'inde gece yarısı", "1 Şubat, 1 Mart, 1 Nisan saat 00:00"],
  ["0 */6 * * *", "Her 6 saatte bir, saat başında", "15 Ocak 12:00, 15 Ocak 18:00, 16 Ocak 00:00"],
  ["*/15 9-17 * * 1-5", "Hafta içi 09:00 ile 17:45 arasında her 15 dakikada bir", "15 Ocak'ta 10:15, 10:30, 10:45"],
  ["0 0 1,15 * *", "Ayın 1'inde ve 15'inde gece yarısı", "1 Şubat, 15 Şubat, 1 Mart"],
  ["0 12 * * SUN", "Pazar günleri öğlen", "18 Ocak, 25 Ocak, 1 Şubat saat 12:00"],
  ["0 0 L * *", "Ayın son günü gece yarısı", "31 Ocak, 28 Şubat, 31 Mart"],
  ["0 0 * * 5L", "Ayın son cuması gece yarısı", "30 Ocak, 27 Şubat, 27 Mart"],
  ["0 0 * * 1#1", "Ayın ilk pazartesisi gece yarısı", "2 Şubat, 2 Mart, 6 Nisan"],
  ["@weekly", "Pazar günleri gece yarısı", "18 Ocak, 25 Ocak, 1 Şubat"],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Cron ifadesi ayrıştırıcı",
  features: [
    "Bir cron ifadesinin sade dille açıklaması",
    "ISO 8601 UTC biçiminde sonraki 1 ila 20 çalışma zamanı",
    "5 alanlı ve 6 alanlı (saniyeli) ifadeler",
    "Aralıklar, listeler, adımlar, L, #, H ve @daily tarzı makrolar",
    "Yaygın zamanlamalar için tek tıklık hazır ayarlar",
  ],
  body: (
    <>
      <Section title="Bir cron ifadesini ayrıştırın">
        <P>
          <C>*/5 * * * *</C> gibi bir ifade yazın ya da yapıştırın, kaç tane sonraki çalışmayı
          görmek istediğinizi seçin (1 ila 20) ve <strong>İfadeyi ayrıştır</strong> düğmesine
          basın. Zamanlamanın tek satırlık bir açıklamasını ve sonraki çalışma zamanlarını UTC
          cinsinden, kopyalanmaya hazır ISO 8601 zaman damgaları olarak alırsınız. Geçersiz bir
          ifadede bunun yerine ayrıştırıcının hatası gösterilir, örneğin{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>.
        </P>
        <P>
          Zamanlama, açık kaynaklı{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> kütüphanesiyle
          (sürüm 5.4) tarayıcınızda, tarayıcınızın yerel saat diliminde hesaplanır ve ardından UTC
          olarak yazdırılır. İfade bir sunucuya gönderilmez ve araç tarafından saklanmaz. Açıklama
          dakikaları, saatleri, günleri, ayları ve hafta günlerini kapsar; karşılığında bir cümlesi
          olmayan yapılarda (0 dışında bir saniye değeri, <C>L</C>, <C>#</C> ya da iki gün alanının
          birden dolu olması) &quot;Programa göre çalışır&quot; der ve bu durumda doğru bilgiyi
          çalışma listesi verir.{" "}
          <ToolLink id="cron-generator" locale="tr">Bir cron ifadesini görsel olarak
          oluşturmak</ToolLink> için üreticiyi kullanın, ardından sonucu buraya yapıştırın.
        </P>
      </Section>

      <Section title="Cron sözdizimi kopya kâğıdı">
        <P>
          Standart bir ifade boşluklarla ayrılmış beş alandan oluşur. Altı alan verirseniz ilki
          saniyedir.
        </P>
        <Table
          head={["Alan", "İzin verilen değerler", "Notlar"]}
          rows={[
            ["Saniye (isteğe bağlı, yalnızca 6 alanlı)", "0-59", "Altı alan olduğunda ilk alan"],
            ["Dakika", "0-59", ""],
            ["Saat", "0-23", "24 saatlik düzen"],
            ["Ayın günü", "1-31", <>Ayrıca <C>L</C></>],
            ["Ay", "1-12", <><C>JAN</C>-<C>DEC</C> da çalışır</>],
            ["Haftanın günü", "0-7", <>0 ve 7 pazardır; <C>SUN</C>-<C>SAT</C> da çalışır</>],
          ]}
        />
        <Table
          head={["Sözdizimi", "Anlamı", "Örnek"]}
          rows={[
            [<C key="c">*</C>, "Herhangi bir değer", <><C>* * * * *</C> her dakika</>],
            [<C key="c">?</C>, "Herhangi bir değer (* ile aynı)", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "Liste", <><C>0 0 1,15 * *</C> ayın 1&apos;inde ve 15&apos;inde</>],
            [<C key="c">-</C>, "Aralık", <><C>0 9 * * 1-5</C> pazartesiden cumaya</>],
            [<C key="c">/</C>, "Adım", <><C>*/5</C> her 5. değer; <C>5/15</C> 5, 20, 35, 50 demektir</>],
            [<C key="c">L</C>, "Son", <>Ayın günü alanında <C>L</C> son gündür; haftanın günü alanında <C>5L</C> son cumadır</>],
            [<C key="c">#</C>, "Ayın n'inci hafta günü", <><C>1#1</C> ilk pazartesi, <C>2#3</C> üçüncü salı</>],
            [<C key="c">H</C>, "Sizin için seçilen bir değer", <><C>H 3 * * *</C> saat 3 içinde bir kez çalışır; burada dakika her ayrıştırmada rastgeledir</>],
          ]}
        />
        <P>
          Makrolar: <C>@yearly</C> (<C>@annually</C> ile aynı), <C>@monthly</C>, <C>@weekly</C>,{" "}
          <C>@daily</C>, <C>@hourly</C>, ayrıca <C>@minutely</C>, <C>@secondly</C>,{" "}
          <C>@weekdays</C> ve <C>@weekends</C>. Küçük harfle yazılmaları gerekir. <C>@reboot</C>,{" "}
          <C>@midnight</C> ve Quartz&apos;ın <C>W</C> (en yakın hafta içi günü) karakteri
          desteklenmez ve hata döndürür.
        </P>
      </Section>

      <Section title="Yaygın cron örnekleri">
        <P>
          Her ifadenin sonraki üç çalışması, saat dilimi UTC olarak ayarlıyken 2026-01-15 10:07
          UTC&apos;den (bir perşembe) itibaren sayılmıştır. Araçta bir hazır ayara tıklayın ya da
          herhangi bir satırı yapıştırarak kendi saatinize göre kontrol edin.
        </P>
        <Table head={["İfade", "Anlamı", "Sonraki 3 çalışma (UTC)"]} rows={exampleRows} />
        <P>
          Bir tuzak: ayın günü ve haftanın günü alanlarının ikisi de ayarlandığında cron,{" "}
          <em>herhangi biri</em> eşleştiğinde çalışır. <C>0 0 1-7 * 1</C> &quot;ilk
          pazartesi&quot; değildir; her pazartesi ve ayın 1 ila 7. günlerinin her birinde tetiklenir
          (19 Ocak, 26 Ocak, 1 Şubat, 2 Şubat). İlk pazartesi için <C>0 0 * * 1#1</C> kullanın.
        </P>
      </Section>

      <Section title="5 alan, 6 alan (saniyeli) ve Quartz karşılaştırması">
        <List>
          <Item>
            <strong>Unix cron (5 alan)</strong>: dakika, saat, ayın günü, ay, haftanın günü.
            crontab dosyalarının kullandığı budur ve en küçük birim bir dakikadır.
          </Item>
          <Item>
            <strong>Saniyenin başta olduğu 6 alan</strong>: cron-parser ve diğer bazı JavaScript
            zamanlayıcıları tarafından kullanılır. <C>0 30 9 * * *</C> her gün 09:30:00&apos;dır ve{" "}
            <C>*/10 * * * * *</C> her 10 saniyede bir çalışır (10:07:10, 10:07:20, 10:07:30).
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>{" "}
            (Java): 6 ya da 7 alan; saniye başta, isteğe bağlı yıl ise sonda. İki gün alanından
            biri <C>?</C> olmalıdır ve haftanın günü 1-7 arasındadır, 1 pazardır.
          </Item>
        </List>
        <P>
          Bu ayrıştırıcı Unix numaralandırmasını okur; bu yüzden yapıştırılan bir Quartz ifadesi
          başka bir anlama gelebilir: Quartz&apos;ta <C>0 0 12 ? * 2</C> pazartesi öğlendir, ama
          burada 2. gün salıdır. Yıl içeren 7 alanlı bir ifade &quot;too many fields&quot; hatasıyla
          reddedilir. Bir zamanlamayı sistemler arasında kopyalamadan önce hedefin hangi lehçeyi
          kullandığını kontrol edin.
        </P>
      </Section>

      <Section title="Saat dilimleri ve yaz saati">
        <P>
          Bir cron daemon&apos;ı ifadeyi kendi saat diliminde değerlendirir; birçok sunucuda ve
          barındırılan zamanlayıcıda bu UTC&apos;dir. UTC kullanan bir makinede{" "}
          <C>0 9 * * *</C> 09:00 UTC&apos;de çalışır, bu da kışın New York&apos;ta 04:00&apos;tür.
          Bu araç ifadeyi tarayıcınızın saat diliminde değerlendirir ve UTC yazdırır; bu yüzden
          ocak ayında Berlin&apos;e ayarlı bir dizüstü bilgisayarda <C>0 9 * * *</C>,{" "}
          <C>08:00:00.000Z</C> listeler. Sunucunuz UTC ile çalışıyorsa, çıktının saat kısmını işin
          orada çalışacağı saat olarak ancak kendi saatiniz de UTC ise okuyun.
        </P>
        <P>
          Yaz saati uygulaması, yerel zamanlamaları UTC&apos;ye göre kaydırır. Saat dilimi{" "}
          <C>America/New_York</C> olarak ayarlıyken <C>0 9 * * *</C>, 7 Mart 2026&apos;ya kadar
          14:00Z&apos;de, 8 Mart&apos;tan itibaren 13:00Z&apos;de çalışır. O gece 02:30 diye bir saat
          yoktur ve cron-parser <C>30 2 * * *</C> ifadesini bunun yerine yerel saatle 03:30&apos;da
          çalıştırır; 01:30&apos;un iki kez yaşandığı 1 Kasım 2026&apos;da ise <C>30 1 * * *</C>{" "}
          ifadesini yalnızca bir kez çalıştırır. Diğer cron uygulamaları bu saatleri farklı ele
          alır; bu yüzden işleri 01:00 ile 03:00 arasındaki aralığın dışında tutun ya da UTC ile
          zamanlayın. Çalışmaları loglarla karşılaştırmak için{" "}
          <ToolLink id="epoch-converter" locale="tr">çalışma zamanlarını Unix zaman damgalarına
          dönüştürebilirsiniz</ToolLink>.
        </P>
      </Section>

      <Section title="Kodda cron ayrıştırma">
        <P>
          Aynı kütüphane Node.js&apos;te de çalışır. Saat dilimini sabitlemek için <C>tz</C>,
          saymaya sabit bir andan başlamak için <C>currentDate</C> verin:
        </P>
        <Pre label="JavaScript (npm install cron-parser)">{`
import { CronExpressionParser } from "cron-parser";

const interval = CronExpressionParser.parse("*/15 9-17 * * 1-5", {
  currentDate: "2026-01-15T10:07:00Z",
  tz: "UTC",
});

for (const date of interval.take(3)) {
  console.log(date.toDate().toISOString());
}
// 2026-01-15T10:15:00.000Z
// 2026-01-15T10:30:00.000Z
// 2026-01-15T10:45:00.000Z
`}</Pre>
        <P>
          Python&apos;da <Ext href="https://pypi.org/project/croniter/">croniter</Ext> aynı işi
          görür:
        </P>
        <Pre label="Python (pip install croniter)">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          <C>CronExpressionParser.parse</C> çağrısını saran bir <C>try</C>/<C>catch</C> aynı
          zamanda doğrulayıcı işlevi görür: aralık dışı değerlerde, bilinmeyen karakterlerde ve
          altıdan fazla alanda hata fırlatır. Biçimle ilgili arka plan bilgisi{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipedia</Ext>&apos;da bulunur.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir cron ifadesini nasıl okurum?",
      answer:
        "Beş alanı soldan sağa okuyun: dakika, saat, ayın günü, ay ve haftanın günü. Yıldız herhangi bir değer demektir; bu yüzden 30 3 * * *, her gün 3. saatin 30. dakikası, yani her gün 03:30 demektir. Altı alan varsa ilki saniyedir.",
    },
    {
      question: "Cron'da */5 ne anlama gelir?",
      answer:
        "Bu bir adımdır: alanın en düşük değerinden başlayarak her beşinci değer. Dakika alanında */5, 0, 5, 10 diye 55'e kadar giden dakikalar demektir; bu yüzden iş her 5 dakikada bir çalışır. Bir başlangıç değeri kaydırmayı değiştirir: 5/15, 5, 20, 35 ve 50. dakikalar demektir.",
    },
    {
      question: "Bir cron işinin sonraki çalışma zamanlarını nasıl görürüm?",
      answer:
        "İfadeyi yukarıdaki ayrıştırıcıya yapıştırın, kaç çalışma istediğinizi seçin (en fazla 20) ve İfadeyi ayrıştır düğmesine basın. Araç, tarayıcınızın saat diliminde hesaplanan sonraki çalışmaları ISO 8601 UTC zaman damgaları olarak listeler. Kodda cron-parser'ın take() fonksiyonu ya da croniter'ın get_next() fonksiyonu aynı listeyi döndürür.",
    },
    {
      question: "5 alanlı ve 6 alanlı cron arasındaki fark nedir?",
      answer:
        "5 alanlı bir ifade dakikayla başlar, bu yüzden en kısa aralık bir dakikadır. 6 alanlı bir ifade başa bir saniye alanı ekler; cron-parser gibi kütüphaneler bunu destekler: 0 30 9 * * * her gün 09:30:00'dır. Quartz da saniyeyi başa koyar ve yıl için yedinci bir alana izin verir.",
    },
    {
      question: "Cron UTC'yi mi yoksa yerel saati mi kullanır?",
      answer:
        "Cron, onu çalıştıran makinenin ya da servisin saat dilimini kullanır; birçok sunucu ve barındırılan zamanlayıcı UTC kullanır. Bu araç ifadeyi tarayıcınızın saat diliminde değerlendirir ve sonuçları UTC olarak yazdırır. Bir iş beklenmedik bir saatte tetikleniyorsa sunucunun saat dilimini aklınızdaki saat dilimiyle karşılaştırın.",
    },
    {
      question: "Cron'da L ve # ne anlama gelir?",
      answer:
        "L son demektir: ayın günü alanındaki L ayın son günüdür, haftanın günü alanındaki 5L ise son cumadır. # ayın n'inci hafta gününü seçer; bu yüzden 1#1 ilk pazartesi, 2#3 üçüncü salıdır. İkisi de klasik Unix crontab'ın kabul etmediği uzantılardır, ama cron-parser bunları kabul eder.",
    },
  ],
};
