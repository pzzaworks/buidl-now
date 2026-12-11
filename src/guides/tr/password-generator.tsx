import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "Parola oluşturucu: çevrimiçi güçlü ve rastgele parolalar",
  features: [
    "4 ile 128 karakter arası uzunluk, varsayılan 16",
    "Küçük harf, büyük harf, sayı ve sembol; her biri ayrı ayrı açılıp kapatılabilir",
    "crypto.getRandomValues ile modulo yanlılığı olmadan eşit olasılıklı rastgele karakterler",
    "Parolayı tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Güçlü bir parola oluşturun">
        <P>
          <strong>Parola uzunluğu (4-128)</strong> değerini ayarlayın,{" "}
          <strong>Karakter türleri</strong> seçimini yapın ve <strong>Parola oluştur</strong>{" "}
          düğmesine basın. Sonuç, kopyalama düğmesiyle birlikte <strong>Oluşturulan parola</strong>{" "}
          altında görünür. Her basışta yeni bir parola üretilir.
        </P>
        <P>
          Uzunluk 16&apos;dan başlar. 4&apos;ün altındaki her değer (0 dahil) 4&apos;e yükseltilir,
          128&apos;in üstündeki her değer 128&apos;e indirilir, boş bırakılan alan ise 16&apos;ya
          döner. Dört karakter türünün işaretini de kaldırırsanız seçilecek karakter kalmaz, bu
          yüzden hiçbir parola gösterilmez.
        </P>
        <Table
          caption="Karakter türleri ve boyutları"
          head={["Seçenek", "Karakterler", "Adet"]}
          rows={[
            ["Küçük harf (a-z)", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["Büyük harf (A-Z)", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["Sayılar (0-9)", <C key="c">0123456789</C>, "10"],
            ["Semboller (!@#$%^&*...)", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["Dördü birden (varsayılan)", "", "88"],
          ]}
        />
      </Section>

      <Section title="Karakterler nasıl seçilir?">
        <P>
          Seçilen türler tek bir havuzda birleştirilir ve her konum bu havuzdan, tarayıcının
          kriptografik olarak güvenli rastgelelik kaynağı olan{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          ile birbirinden bağımsız olarak çekilir. Rastgele bir 32 bitlik sayıya doğrudan{" "}
          <C>value % 88</C> uygulamak bazı karakterleri çok az da olsa kayırırdı; bu yüzden
          aralığın tamamlanmamış üst kısmına düşen çekimler atılır ve yeniden çekilir (reddetme
          örneklemesi). Havuzdaki her karakterin seçilme olasılığı tam olarak aynıdır.
        </P>
        <P>
          Her konum bağımsız olduğundan araç, her türden en az bir karakter bulunmasını zorlamaz.
          88 karakterlik havuzdan 16 karakterle yaklaşık her 7 paroladan 1&apos;inde (%14,5) hiç
          rakam olmaz. Bir site rakam ya da sembol şart koşuyorsa ve sonuçta yoksa, yenisini
          oluşturun.
        </P>
      </Section>

      <Section title="Bir parola ne kadar uzun olmalı?">
        <P>
          Rastgele bir parolanın gücü, bit cinsinden entropisidir: uzunluk × log₂(havuz boyutu).
          88 karakterlik havuzdan gelen her karakter yaklaşık 6,46 bit ekler, tek başına bir rakam
          ise yalnızca 3,32 bit; her ek bit de kaba kuvvet saldırısının ihtiyaç duyduğu tahmin
          sayısını ikiye katlar.
        </P>
        <Table
          caption="Uzunluğa ve karakter havuzuna göre entropi bitleri"
          head={["Uzunluk", "Küçük harf (26)", "Küçük harf + sayı (36)", "Harf + sayı (62)", "Dördü birden (88)"]}
          rows={entropyRows}
        />
        <P>
          Uzunluk, çeşitlilikten daha çok işe yarar: 16 küçük harf (75 bit), dört türün hepsinden
          8 karakteri (52 bit) geçer. Dört türün hepsinden 16 karakterlik varsayılan ayar yaklaşık
          103 bit verir. Bir site sembolleri reddediyorsa iki ek karakter bunu telafi eder: 18 harf
          ve rakam yaklaşık 107 bit verir. Bu rakamlar yalnızca rastgele oluşturulmuş parolalar
          için geçerlidir; kendi uydurduğunuz bir parolanın entropisi, uzunluğunun düşündürdüğünden
          çok daha düşüktür.
        </P>
        <P>
          NIST&apos;in{" "}
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext>{" "}
          yönergesi de aynı yönü gösterir. Hizmetlerden, parola tek faktör olduğunda en az 15
          karakter (ikinci bir faktörle 8) istemelerini, en az 64 karakteri kabul etmelerini,
          &quot;bir büyük harf ve bir sembol&quot; gibi bileşim kurallarını kaldırmalarını, düzenli
          aralıklarla parola değişikliğini zorlamayı bırakmalarını ve parola yöneticilerine ve
          yapıştırmaya izin vermelerini ister.
        </P>
      </Section>

      <Section title="Sorun çıkaran semboller">
        <P>
          Sembol kümesinde tırnak, ters eğik çizgi, ters tırnak, eğik çizgi veya boşluk yoktur; bu
          da en kötü kaçış (escaping) sorunlarını önler. Yine de parola bir giriş formunun dışına
          çıktığında kümedeki birkaç karaktere dikkat etmek gerekir:
        </P>
        <List>
          <Item>
            <C>$</C>, çift tırnaklı shell dizelerinin içinde genişletilir; bu yüzden komut
            satırında değeri tek tırnak içine alın.
          </Item>
          <Item>
            <C>#</C>, değer tırnak içinde değilse shell betiklerinde ve birçok <C>.env</C>{" "}
            ayrıştırıcısında yorum başlatır.
          </Item>
          <Item>
            <C>@</C>, <C>:</C>, <C>?</C>, <C>#</C> ve <C>&amp;</C> URL&apos;lerde anlam taşır; bu
            yüzden <C>postgres://user:pass@host</C> gibi bir bağlantı dizesinin içindeki parola
            yüzde kodlamasıyla kodlanmalıdır. Bunu{" "}
            <ToolLink id="url-encoder" locale="tr">
              URL kodlayıcı
            </ToolLink>{" "}
            yapar.
          </Item>
        </List>
        <P>
          Yalnızca yapılandırma dosyalarında yaşayan bir makine sırrı için Semboller seçeneğinin
          işaretini kaldırıp uzunluğu artırmak ya da{" "}
          <ToolLink id="random-string-generator" locale="tr">
            rastgele dize oluşturucuyu
          </ToolLink>{" "}
          Hex veya Alphanumeric kümesiyle kullanmak çoğu zaman daha basittir.
        </P>
      </Section>

      <Section title="Çevrimiçi bir parola oluşturucu güvenli mi?">
        <P>
          Bu, rastgeleliğin nereden geldiğine ve sonucun nereye gittiğine bağlıdır. Burada
          rastgelelik, sırlar için tasarlanmamış olan <C>Math.random</C>&apos;dan değil,{" "}
          <C>crypto.getRandomValues</C>&apos;tan gelir. Parola tarayıcınızda oluşturulur; araç onu
          bir sunucuya göndermez veya saklamaz, bu yüzden sayfayı kopyalamadan kapatırsanız parola
          kaybolur. Parolayı notlara, sohbetlere veya ekran görüntülerine değil, doğrudan parola
          yöneticinize yapıştırın.
        </P>
        <List>
          <Item>
            Her hesap için farklı bir parola kullanın; böylece bir sızıntı tek bir sızıntı olarak
            kalır.
          </Item>
          <Item>Hizmet sunuyorsa iki faktörlü kimlik doğrulamayı açın.</Item>
          <Item>
            Parolayı bir takvime göre değil, bildirilen bir ihlal gibi bir neden olduğunda
            değiştirin.
          </Item>
        </List>
        <P>
          Parola bir cüzdan yedeği değildir. Bir kripto cüzdanı için kurtarma ifadesi oluşturmak
          isterseniz{" "}
          <ToolLink id="mnemonic-generator" locale="tr">
            BIP39 mnemonic oluşturucuyu
          </ToolLink>
          , bir hesabı korumak yerine metnin parmak izini çıkarmak isterseniz{" "}
          <ToolLink id="hash-generator" locale="tr">
            hash oluşturucuyu
          </ToolLink>{" "}
          kullanın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Parolam ne kadar uzun olmalı?",
      answer:
        "Parola hesabı koruyan tek şeyse en az 15 karakter; bu, NIST SP 800-63B-4'ün hizmetlerden istemelerini beklediği minimumdur. Buradaki varsayılan ayar, yani dört türün hepsinden 16 karakter, yaklaşık 103 bit entropi verir. Bir parola yöneticisiyle 20 veya daha fazla karakter kullanmanın hiçbir maliyeti yoktur.",
    },
    {
      question: "Oluşturulan her parolada bir rakam ve bir sembol bulunur mu?",
      answer:
        "Her zaman değil. Her karakter seçtiğiniz havuzdan bağımsız olarak çekilir; bu yüzden 16 karakterlik parolaların yaklaşık 7'de 1'inde hiç rakam olmaz. Bir site rakam şart koşuyorsa yeniden oluşturun.",
    },
    {
      question: "Bu parola oluşturucu güvenli mi?",
      answer:
        "Rastgelelik, tarayıcının kriptografik üreteci crypto.getRandomValues'tan gelir ve reddetme örneklemesi sayesinde her karakterin olasılığı eşittir. Parola tarayıcınızda oluşturulur, hiçbir yere gönderilmez ve saklanmaz.",
    },
    {
      question: "Sembol eklemeli miyim?",
      answer:
        "Semboller karakter başına entropiyi artırır, ancak uzunluk daha fazlasını ekler. Bir site veya yapılandırma dosyası sembollerle sorun yaşıyorsa işaretlerini kaldırıp iki karakter ekleyin: 18 harf ve rakam yaklaşık 107 bit verir, bu da sembollü 16 karakterden fazladır.",
    },
    {
      question: "Oluşturduğum parolalar kaydediliyor mu?",
      answer:
        "Hayır. Araç parolayı yalnızca sayfada tutar, göndermez ve saklamaz. Sayfayı yeniden yüklemek veya kapatmak parolayı kaybettirir; bu yüzden önce parola yöneticinize kopyalayın.",
    },
  ],
};
