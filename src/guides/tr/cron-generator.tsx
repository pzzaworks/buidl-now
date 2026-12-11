import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Cron ifadesi üretici",
  features: [
    "Açılır menülerden 5 alanlı bir cron ifadesi oluşturma",
    "Yaygın zamanlamalar için tek tıkla altı hazır ayar",
    "Dakika ve saat için adım değerleri, hafta içi ve hafta sonu kümeleri",
    "İfadenin sade dille açıklaması",
    "İfadeyi tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Açılır menülerden bir cron ifadesi oluşturun">
        <P>
          Beş açılır menünün her birinde, yani <strong>Dakika</strong>, <strong>Saat</strong>,{" "}
          <strong>Ayın günü</strong>, <strong>Ay</strong> ve <strong>Haftanın günü</strong>{" "}
          menülerinde bir değer seçin; yanında kopyalama düğmesi bulunan{" "}
          <strong>Cron ifadesi</strong> alanı siz seçtikçe güncellenir. Onun altındaki{" "}
          <strong>İnsan tarafından okunabilir açıklama</strong> kutusu ifadeyi sade bir dille geri
          okur; böylece istediğiniz şeyi oluşturup oluşturmadığınızı kontrol edebilirsiniz. Her
          alan <strong>Her (*)</strong> ile başlar; bu da <C>* * * * *</C> ifadesini, yani
          &quot;Her dakika&quot; sonucunu verir. <strong>Varsayılana sıfırla</strong> sizi oraya
          geri götürür.
        </P>
        <P>
          <strong>Hızlı hazır ayarlar</strong> satırı beş alanın hepsini aynı anda doldurur: Her
          dakika, Her saat, Her gün gece yarısı, Her gün öğlen, Her Pazartesi saat 9&apos;da ve Her
          hafta içi saat 9&apos;da. Hazır ayar bir başlangıç noktasıdır; ardından istediğiniz açılır
          menüyü değiştirebilirsiniz. Örneğin Her hafta içi saat 9&apos;da,{" "}
          <C>0 9 * * 1-5</C> ifadesini ayarlar ve bu &quot;0. dakikada, 9:00 saatinde, hafta içi
          günlerde&quot; olarak açıklanır.
        </P>
      </Section>

      <Section title="Her açılır menünün sundukları">
        <Table
          caption="Her alanda kullanılabilen değerler"
          head={["Alan", "Seçenekler", "Aralık"]}
          rows={[
            ["Dakika", <>Her, <C>*/5</C>, <C>*/10</C>, <C>*/15</C>, <C>*/30</C> veya tek bir dakika</>, "0-59"],
            ["Saat", <>Her, <C>*/2</C>, <C>*/4</C>, <C>*/6</C>, <C>*/12</C> veya tek bir saat</>, "0-23"],
            ["Ayın günü", "Her veya tek bir gün", "1-31"],
            ["Ay", "Her veya adıyla bir ay (numarası olarak saklanır)", "1-12"],
            ["Haftanın günü", <>Her, Hafta içi (<C>1-5</C>), Hafta sonu (<C>0,6</C>) veya tek bir gün</>, "0-6, Pazar 0'dır"],
          ]}
        />
        <P>
          Saat listesi, değerleri kolayca taranabilsin diye <C>09:00</C> biçiminde gösterir, ancak
          ifadeye yalnızca saat girer; dakikalar Dakika alanından gelir. Yani Dakika 30 ile Saat{" "}
          <C>*/2</C>, <C>30 */2 * * *</C> ifadesini, yani &quot;30. dakikada, her 2 saatte
          bir&quot; sonucunu verir; Dakika 0, Saat 0, Ayın günü 1 ve Ay Ocak ise{" "}
          <C>0 0 1 1 *</C> ifadesini, yani &quot;0. dakikada, 0:00 saatinde, ayın 1. gününde, Ocak
          ayında&quot; sonucunu verir.
        </P>
        <P>
          Açılır menüler tek değerleri, birkaç adım değerini ve iki hafta günü kümesini kapsar.
          Cron&apos;un kendisi ayrıca <C>0,30</C> gibi listeleri, <C>9-17</C> gibi aralıkları,
          herhangi bir alanda adımları ve ay veya gün adlarını da kabul eder. Bunları kullanmak
          için oluşturulan ifadeyi kopyalayın, elle düzenleyin, ardından sonraki çalışma zamanlarını
          görmek için{" "}
          <ToolLink id="cron-parser" locale="tr">
            cron ifade ayrıştırıcısına
          </ToolLink>{" "}
          yapıştırın. Ayrıştırıcının rehberinde tam söz dizimi kopya kâğıdı da bulunur.
        </P>
      </Section>

      <Section title="Açıklamayı doğru okumak">
        <P>
          Açıklama alan alan oluşturulur ve virgüllerle birleştirilir. Bir zamanlama simülatörü
          değil, hızlı bir kontroldür; ancak cron&apos;un işi çalıştırırken kullandığı kurallara
          uyar:
        </P>
        <List>
          <Item>
            <strong>
              Sabit bir saatle birlikte adım değerli veya <C>*</C> dakika birkaç kez çalışır.
            </strong>{" "}
            <C>*/15 9 * * *</C>, &quot;Her 15 dakikada bir, 9:00 ile 9:45 arasında&quot; olarak
            açıklanır: 09:00, 09:15, 09:30 ve 09:45&apos;te olmak üzere dört çalışma.{" "}
            <C>* 9 * * *</C> ise &quot;Her dakika, 9:00 ile 9:59 arasında&quot; şeklinde okunur,
            yani 60 çalışma. Tek bir çalışma için Dakika alanını bir sayıya ayarlayın: Dakika 0 ile
            Saat 9, <C>0 9 * * *</C> ifadesini, yani &quot;0. dakikada, 9:00 saatinde&quot;
            sonucunu verir.
          </Item>
          <Item>
            <strong>Adım değerli dakika ile adım değerli saat.</strong> <C>*/15 */2 * * *</C>{" "}
            &quot;Her 15 dakikada bir, her 2 saatte bir&quot; şeklinde okunur. İki adım da
            uygulanır: iş, her iki saatten birinde 15 dakikada bir çalışır; 00:00 ile 00:45 arası,
            ardından 02:00 ile 02:45 arası ve bu şekilde devam eder.
          </Item>
          <Item>
            <strong>Ayın günü ile haftanın günü birlikte, iki günden biri anlamına gelir.</strong>{" "}
            <C>0 0 15 * 1</C>, &quot;0. dakikada, 0:00 saatinde, ayın 15. gününde veya Pazartesi
            günü&quot; olarak açıklanır. Standart cron bunu ayın 15&apos;inde <em>ve</em> her
            Pazartesi çalıştırır: iki gün alanı da kısıtlandığında, herhangi birine uyan gün sayılır.{" "}
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5) kılavuzu</Ext>{" "}
            bunu açıkça belirtir. Ay alanı yine de ikisini birden sınırlar; bu yüzden{" "}
            <C>0 9 1 1 1-5</C>, &quot;0. dakikada, 9:00 saatinde, ayın 1. gününde veya hafta içi
            günlerde, Ocak ayında&quot; şeklinde okunur. Yalnızca diğerine göre kısıtlamak için iki
            gün alanından birini Her olarak bırakın.
          </Item>
          <Item>
            <strong>Saatler 24 saat biçiminde gösterilir.</strong> Saat 0, 0:00 (gece yarısı),
            saat 12 ise 12:00 (öğlen) olarak gösterilir. İfadenin kendisi de her zaman 24 saatlik
            düzeni kullanır.
          </Item>
        </List>
        <P>
          Emin olamadığınızda ifadeyi, gerçek yaklaşan çalışma zamanlarını listeleyen{" "}
          <ToolLink id="cron-parser" locale="tr">
            ayrıştırıcıya
          </ToolLink>{" "}
          veya{" "}
          <ToolLink id="crontab-guru" locale="tr">
            Crontab Guru
          </ToolLink>
          &apos;ya yapıştırın.
        </P>
      </Section>

      <Section title="İfadenin kullanılacağı yerler">
        <P>
          Çıktı, Unix cron&apos;daki klasik beş alanlı biçimdir ve{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab spesifikasyonunda
          </Ext>{" "}
          tanımlanır. Aynı beş alan, küçük farklarla çoğu zamanlayıcıda çalışır:
        </P>
        <Pre label="crontab -e">{`
# minute hour day-of-month month day-of-week  command
0 9 * * 1-5  /usr/local/bin/backup.sh
`}</Pre>
        <Pre label="GitHub Actions">{`
on:
  schedule:
    - cron: "0 9 * * 1-5"
`}</Pre>
        <Pre label="Kubernetes CronJob">{`
spec:
  schedule: "0 9 * * 1-5"
  timeZone: "Etc/UTC"
`}</Pre>
        <List>
          <Item>
            Bir crontab satırı sunucunun saat diliminde çalışır.{" "}
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              GitHub Actions zamanlamaları
            </Ext>{" "}
            her zaman UTC&apos;de çalışır, runner&apos;lar meşgulken geç başlayabilir ve 5 dakikada
            birden daha sık çalışmaz.
          </Item>
          <Item>
            Bir{" "}
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              Kubernetes CronJob
            </Ext>
            , siz <C>timeZone</C> ayarlamadığınız sürece controller&apos;ın saat dilimini kullanır.
          </Item>
          <Item>
            Quartz ve Spring, saniyeyle başlayan altı veya daha fazla alan bekler; bu yüzden bu
            araçtan gelen beş alanlı bir ifadenin orada başına bir <C>0</C> eklenmesi gerekir.
            Quartz ayrıca iki gün alanından birinde <C>?</C> ister.
          </Item>
        </List>
        <P>
          Seçtiğiniz saat, zamanlayıcının kullandığı saat dilimine göre yorumlandığı için önce
          bunu belirleyin. UTC kullanan bir sunucudaki sabah 9, ofisinizdeki sabah 9 değildir.
          Planlanan bir çalışmayı loglarla karşılaştırmak üzere bir Unix zaman damgasına çevirmek
          için{" "}
          <ToolLink id="epoch-converter" locale="tr">
            epoch dönüştürücüyü
          </ToolLink>{" "}
          kullanın.
        </P>
      </Section>

      <Section title="Tarayıcınızda çalışır">
        <P>
          İfade ve açıklaması, siz açılır menüleri değiştirdikçe sayfadaki JavaScript tarafından
          oluşturulur. Hiçbir şey bir sunucuya gönderilmez veya saklanmaz; araç da hiçbir şeyi
          zamanlamaz ya da çalıştırmaz: yalnızca kendi zamanlayıcınıza yapıştıracağınız metni
          yazar.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Her hafta içi saat 9 için nasıl bir cron ifadesi oluştururum?",
      answer:
        "Her hafta içi saat 9'da hazır ayarına basın ya da Dakika'yı 0, Saat'i 9 ve Haftanın günü'nü Hafta içi (1-5) olarak ayarlayın. Sonuç 0 9 * * 1-5 olur. İfade, onu hangi zamanlayıcıya yapıştırırsanız onun saat diliminde 09:00'da çalışır.",
    },
    {
      question: "Bir cron ifadesinde */15 ne anlama gelir?",
      answer:
        "Bu bir adım değeridir: alanın en düşük değerinden başlayarak her 15. değer. Dakika alanında */15, diğer alanların izin verdiği her saatin 0, 15, 30 ve 45. dakikalarında çalışır.",
    },
    {
      question: "İşim neden beklediğimden daha fazla günde çalışıyor?",
      answer:
        "Hem Ayın günü'nü hem de Haftanın günü'nü ayarlarsanız standart cron, işi bunlardan herhangi biri eşleştiğinde çalıştırır ve açıklama da bunu belirtir: 0 0 15 * 1 \"ayın 15. gününde veya Pazartesi günü\" şeklinde okunur ve ayın 15'inde ve her Pazartesi çalışır. Yalnızca diğerine göre kısıtlamak için iki alandan birini Her (*) olarak bırakın.",
    },
    {
      question: "Aralıklar veya listeler içeren ifadeler oluşturabilir miyim?",
      answer:
        "Açılır menüler tek değerler, birkaç adım değeri ve hafta içi ile hafta sonu kümelerini sunar. 0,30 gibi listeler veya 9-17 gibi aralıklar için ifadeyi kopyalayın, elle düzenleyin ve çalışma zamanlarını cron ifade ayrıştırıcısıyla kontrol edin.",
    },
    {
      question: "Cron üretici benim saat dilimimi kullanıyor mu?",
      answer:
        "Hayır. Bir cron ifadesinin kendine ait bir saat dilimi yoktur. Seçtiğiniz saatler, işi çalıştıran sistemin saat dilimine göre yorumlanır; bu da GitHub Actions'ta ve birçok sunucuda UTC'dir.",
    },
  ],
};
