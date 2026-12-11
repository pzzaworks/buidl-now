import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "Her 15 dakikada bir", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "0. dakikada, 9. saatte, hafta içi 1-5 günlerinde", "0 9 * * 1-5"],
  ["0 */2 * * *", "0. dakikada, her 2 saatte bir", "0 */2 * * *"],
  ["30 4 1,15 * *", "30. dakikada, 4. saatte, ayın 1,15. gününde", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "0. dakikada, 12. saatte, 1,7 aylarında", "0 12 * 1,7 *"],
  ["5 4 * * sun", "5. dakikada, 4. saatte, Pazar günü", "5 4 * * 0"],
  ["@weekly", "0. dakikada, 0. saatte, Pazar günü", "0 0 * * 0"],
  ["@yearly", "0. dakikada, 0. saatte, ayın 1. gününde, Ocak ayında", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "Programa göre çalışır", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru: bir crontab zamanlamasını açıklayın",
  features: [
    "5 alanlı bir crontab zamanlamasının sade dilde açıklaması",
    "Adları ve makroları sayılara çevrilmiş alan dağılımı",
    "ISO 8601 UTC biçiminde sonraki 5 çalışma zamanı",
    "Standart makrolar: @yearly, @annually, @monthly, @weekly, @daily ve @hourly",
    "Tek tıkla yüklenen on iki yaygın ifade",
  ],
  body: (
    <>
      <Section title="Bir crontab satırını açıklayın">
        <P>
          Bir crontab satırının beş zamanlama alanını <strong>Cron ifadesi</strong> alanına yazın
          ve <strong>İfadeyi ayrıştır</strong> düğmesine ya da Enter&apos;a basın. Komut kısmını
          dahil etmeyin: <C>30 4 1,15 * * /usr/local/bin/backup.sh</C> değil,{" "}
          <C>30 4 1,15 * *</C>. Sonuç üç bölümden oluşur:
        </P>
        <List>
          <Item>zamanlamanın tek satırlık bir açıklaması;</Item>
          <Item>
            beş alanın her birini normalleştirildikten sonra, yani etkili oldukları haliyle, kendi
            adı (dakika, saat, ayın günü, ay, haftanın günü) altında gösteren{" "}
            <strong>Alan dağılımı</strong>;
          </Item>
          <Item>
            ISO 8601 zaman damgaları olarak <strong>Sonraki 5 çalışma zamanı (UTC)</strong>.
          </Item>
        </List>
        <P>
          <strong>Yaygın cron ifadeleri</strong> listesi, her biri kendi açıklamasıyla etiketlenmiş
          on iki tipik zamanlamadan birini tek tıkla yükler. Ayrıştırma, tarayıcınızda açık kaynaklı{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> kütüphanesiyle
          yapılır; hiçbir şey sunucuya gönderilmez.
        </P>
      </Section>

      <Section title="Beş crontab alanı">
        <Pre label="crontab satırı">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          Her alan herhangi bir değer için <C>*</C>, bir sayı, bir liste (<C>1,15</C>), bir aralık
          (<C>1-5</C>) ya da bir adım (<C>*/15</C>, <C>0-20/2</C>) alır. Ay ve gün adlarında büyük
          küçük harf ayrımı yoktur. Biçim{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext> kılavuz
          sayfasında, POSIX temeli ise adları, adımları ve makroları içermeyen{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>{" "}
          spesifikasyonunda anlatılır.
        </P>
      </Section>

      <Section title="Örnek zamanlamalar">
        <P>
          Aracın her ifade için gösterdiği açıklama ve normalleştirilmiş alanlar aşağıdadır. Adlar
          sayıya döner, Pazar için <C>7</C> değeri <C>0</C> olur ve makrolar açılır:
        </P>
        <Table
          caption="Aracın açıklaması ve alan dağılımıyla crontab örnekleri"
          head={["İfade", "Açıklama", "Alan dağılımı"]}
          rows={exampleRows}
        />
        <P>
          Açıklamalar kısa ifadelerden oluşturulur ve düz sayıları, listeleri, aralıkları ve{" "}
          <C>*/n</C> adımlarını kapsar. Bunun dışında kalan biçimlerde, örneğin adımlı bir aralıkta
          (<C>0-20/2</C>), <C>L</C>, <C>#</C> ya da iki gün alanını birden belirleyen bir
          zamanlamada araç tahmin yürütmek yerine <C>Programa göre çalışır</C> der; kontrol
          edilecek yer çalışma listesidir.
        </P>
      </Section>

      <Section title="Sonraki çalışma zamanları ve saat dilimleri">
        <P>
          Çalışma zamanları tarayıcınızın yerel saat diliminde hesaplanır ve UTC olarak yazdırılır.
          10:07 UTC&apos;de başlatıldığında <C>*/15 * * * *</C> şunu listeler:
        </P>
        <Pre label="Sonraki 5 çalışma zamanı (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          Sabit saatlerde saat dilimi önemlidir. Bir sunucudaki cron daemon&apos;ı sunucunun saat
          dilimini (çoğu zaman UTC) kullanır; bu yüzden <C>0 9 * * *</C> orada 09:00&apos;da
          çalışır. Kışın Berlin saatine ayarlı bir tarayıcıda araç aynı ifadeyi{" "}
          <C>08:00:00.000Z</C> olarak listeler, çünkü 09:00&apos;ı Berlin saatiyle değerlendirir.
          UTC zamanlarını kendi saatinizle değil, sunucunun saatiyle karşılaştırın.
        </P>
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>Ayın günü ile haftanın günü birlikte</strong>: cron, alanlardan herhangi biri
            eşleştiğinde çalışır. <C>0 0 1-7 * 1</C> yalnızca ayın ilk pazartesisinde değil, her
            pazartesi ve 1 ile 7 arasındaki her günde tetiklenir; araç bunu açıklamanın altında
            belirtir. Bu nedenle <C>1-31</C> gibi her günü kapsayan bir alan zamanlamayı günlük
            yapar: <C>0 0 1-31 * 1</C>, <C>0 0 * * *</C> olarak, <C>Her gün gece yarısı</C>{" "}
            açıklamasıyla gösterilir.
          </Item>
          <Item>
            <strong>
              <C>*</C> ile başlayan bir gün alanı
            </strong>{" "}
            kuralı tersine çevirir. Vixie cron ve cronie bu durumda yalnızca iki alana da uyan
            günlerde çalışır; bu yüzden <C>0 0 */2 * 1</C> her pazartesi ve her tek günde değil,
            ayın tek gününe denk gelen pazartesilerde (Ocak 2026&apos;da 5&apos;inde ve
            19&apos;unda) tetiklenir. Çalışma listesi bu kurala uyar; cron-parser ise kendi başına
            uymaz.
          </Item>
          <Item>
            <strong>Altı alan</strong>: crontab&apos;da saniye alanı yoktur, bu yüzden{" "}
            <C>0 30 9 * * *</C> şu hatayla reddedilir:{" "}
            <C>
              Bir crontab zamanlaması tam olarak 5 alandan (dakika saat ayın-günü ay
              haftanın-günü) oluşur ya da @daily gibi bir makrodur.
            </C>{" "}
            Aynı mesaj, gösterilecek bir zamanlaması olmayan <C>@reboot</C> için ve{" "}
            <C>@midnight</C> gibi cron&apos;un tanımlamadığı makrolar için de çıkar.
          </Item>
          <Item>
            <strong>Aralık dışı değerler</strong>: <C>60 * * * *</C>{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>, <C>0 0 * * 8</C> ise{" "}
            <C>Constraint error, got value 8 expected range 0-7</C> verir.
          </Item>
          <Item>
            <strong>Desteklenmeyen karakterler</strong>: <C>a b c d e</C>{" "}
            <C>Invalid characters, got value: a</C> verir.
          </Item>
          <Item>
            <strong>Uzantılar</strong>: araç cron-parser uzantıları olan <C>L</C>, <C>#</C> ve{" "}
            <C>?</C> karakterlerini de kabul eder. Standart Vixie cron ve cronie bunları kabul
            etmez; bu yüzden bu zamanlamaları onları çalıştıracak sistemde test edin.
          </Item>
          <Item>
            <strong>Yüzde işaretleri</strong>: gerçek bir crontab satırının komut kısmında kaçış
            karakteri olmayan bir <C>%</C> standart girdiyi başlatır; bu yüzden <C>date +%F</C>{" "}
            ifadesi <C>date +\%F</C> olarak yazılmalıdır.
          </Item>
        </List>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          20&apos;ye kadar çalışma zamanı, saniyeli 6 alanlı ifadeler ve tam sözdizimi referansı
          için{" "}
          <ToolLink id="cron-parser" locale="tr">
            cron ifade ayrıştırıcısını
          </ToolLink>{" "}
          kullanın. Bir ifadeyi yazmak yerine açılır menülerden oluşturmak için{" "}
          <ToolLink id="cron-generator" locale="tr">
            cron ifadesi üreticisini
          </ToolLink>{" "}
          kullanın. Bir çalışma zamanını loglarınızdaki bir Unix zaman damgasıyla karşılaştırmak
          için{" "}
          <ToolLink id="epoch-converter" locale="tr">
            epoch dönüştürücüsü
          </ToolLink>{" "}
          işinize yarar.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Crontab'da */15 * * * * ne anlama gelir?",
      answer:
        "Her 15 dakikada bir çalışır: her gün, her saatin 0., 15., 30. ve 45. dakikalarında. Dakika alanındaki */15, 0-59 aralığının tamamı üzerinde bir adımdır.",
    },
    {
      question: "Bir cron işini yalnızca hafta içi nasıl çalıştırırım?",
      answer:
        "Haftanın günü alanına 1-5 (ya da MON-FRI) yazın. 0 9 * * 1-5, pazartesiden cumaya 09:00'da çalışır; araç bunu \"0. dakikada, 9. saatte, hafta içi 1-5 günlerinde\" diye açıklar.",
    },
    {
      question: "Cron'da pazar 0 mı, 7 mi?",
      answer:
        "İkisi de. Haftanın günü 0 ve 7 pazardır; araç alan dağılımında 7'yi 0'a normalleştirir. Pazartesi 1, cumartesi 6'dır.",
    },
    {
      question: "Araç 6 alanlı ifademi neden reddediyor?",
      answer:
        "Bir crontab satırında dakikayla başlayan tam beş zamanlama alanı vardır. Saniyeler için altıncı bir alan cron'un değil, bazı kütüphanelerin ve zamanlayıcıların özelliğidir. 6 alanlı ifadeler için bu sitedeki Cron İfade Ayrıştırıcı'yı kullanın.",
    },
    {
      question: "Cron hangi saat dilimini kullanır?",
      answer:
        "Cron daemon'ını çalıştıran makinenin ya da servisin saat dilimini; birçok sunucuda bu UTC'dir. Bu araç zamanlamayı tarayıcınızın saat diliminde değerlendirir ve çalışma zamanlarını UTC olarak listeler; bu yüzden sabit bir saate güvenmeden önce sunucunun saat dilimini kontrol edin.",
    },
  ],
};
