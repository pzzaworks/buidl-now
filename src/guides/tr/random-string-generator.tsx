import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Rastgele dize oluşturucu: token'lar, hex ve API anahtarları",
  features: [
    "Alfanümerik, Hex, Sayısal ve Özel karakter kümeleri",
    "Küçük harf, büyük harf, sayı ve sembollerden oluşturulan özel küme",
    "1 ile 512 karakter arasında uzunluk, varsayılan 32",
    "Toplu üretim, tek seferde 1 ile 100 arasında dize",
    "crypto.getRandomValues ile modulo yanlılığı olmadan eşit olasılıklı rastgele karakterler",
  ],
  body: (
    <>
      <Section title="Rastgele dizeler üretin">
        <P>
          Bir <strong>Karakter türü</strong> seçin, <strong>Uzunluk (1-512)</strong> ve{" "}
          <strong>Dize sayısı (1-100)</strong> değerlerini ayarlayın, ardından{" "}
          <strong>Dize oluştur</strong> düğmesine basın (birden fazla istediğinizde düğme{" "}
          <strong>Dizeler oluştur</strong> olur). Tek bir dize, kopyalama düğmesiyle
          birlikte tek bir alanda görünür; birden fazla dize her satırda bir tane olacak şekilde
          görünür ve kopyalama düğmesi hepsini kopyalar.
        </P>
        <P>
          Uzunluk 32&apos;den başlar. İki alan da yalnızca tam sayı kabul eder: 0 uzunluk, boş
          alan ya da 512&apos;nin üzerinde bir değer alanın altında{" "}
          <strong>Uzunluk 1 ile 512 arasında bir tam sayı olmalıdır.</strong> mesajını gösterir;
          adet alanı da aynı şekilde{" "}
          <strong>Dize sayısı 1 ile 100 arasında bir tam sayı olmalıdır.</strong> mesajını
          gösterir. Bir alan geçersizken düğmeye basmak hiçbir şey üretmez ve önceki çıktıyı
          temizler.
        </P>
      </Section>

      <Section title="Karakter kümeleri">
        <Table
          caption="Karakter türleri, karakterleri ve karakter başına entropi"
          head={["Karakter türü", "Karakterler", "Havuz boyutu", "Karakter başına bit"]}
          rows={[
            ["Alfanümerik (varsayılan)", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["Sayısal", <C key="c">0-9</C>, "10", "3.32"],
            ["Özel, dördü de işaretli", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>Özel</strong> seçeneği <strong>Karakterleri dahil et</strong> altında dört onay
          kutusu gösterir: Küçük harf, Büyük harf ve Sayılar işaretli başlar, Semboller ise
          başlamaz. Sembol kümesi <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C> şeklindeki 26
          karakterdir. Hex çıktısı küçük harflidir ve <C>0x</C> öneki içermez.
        </P>
        <P>
          Her karakter{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          ile çekilir; bazı karakterleri diğerlerinden daha olası kılacak çekimler reddedilir ve
          yeniden çekilir. Böylece kümedeki her karakterin şansı tam olarak eşittir. Bu,{" "}
          <ToolLink id="password-generator" locale="tr">
            parola oluşturucunun
          </ToolLink>{" "}
          kullandığı üreteçle aynıdır.
        </P>
      </Section>

      <Section title="Bir token ne kadar uzun olmalı?">
        <P>
          Entropi, uzunluk × karakter başına bit değeridir. Tahmin edilmemesi gereken token&apos;lar
          için yaygın hedef 128 bittir;{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          ise bir oturum kimliğinde (session ID) en az 64 bit ister.
        </P>
        <Table
          caption="Yaygın uzunluklar ve entropileri"
          head={["Ayar", "Entropi", "Tipik kullanım"]}
          rows={[
            ["Sayısal, 6 karakter", "yaklaşık 19,9 bit", "Tek kullanımlık kodlar, yalnızca istek sınırlamasıyla (rate limiting)"],
            ["Hex, 32 karakter", "128 bit (16 bayt)", "İstek kimlikleri, CSRF token'ları"],
            ["Alfanümerik, 22 karakter", "yaklaşık 131 bit", "128 bitin üzerindeki en kısa alfanümerik dize"],
            ["Alfanümerik, 32 karakter (varsayılan)", "yaklaşık 190,5 bit", "API anahtarları, oturum token'ları"],
            ["Hex, 64 karakter", "256 bit (32 bayt)", "İmzalama sırları, yapılandırmadaki şifreleme anahtarları"],
          ]}
        />
        <P>
          İki hex karakteri bir bayt eder; bu yüzden bir kütüphane hex biçiminde 32 baytlık bir
          sır istediğinde 64 hex karakteri üretin.
        </P>
      </Section>

      <Section title="Uç durumlar">
        <List>
          <Item>
            <strong>Baştaki sıfırlar.</strong> Sayısal ve Hex dizeler <C>0</C> ile başlayabilir.
            Bunları metin olarak saklayın; <C>000123</C> değerini bir tamsayı sütununa ya da bir
            elektronik tabloya kaydetmek onu <C>123</C> yapar.
          </Item>
          <Item>
            <strong>Yapılandırma dosyalarındaki semboller.</strong> <C>$</C>, <C>#</C> ve{" "}
            <C>&amp;</C>; kabuklarda, <C>.env</C> dosyalarında ve URL&apos;lerde değişken, yorum ya
            da ayırıcı olarak okunabilir. Alfanümerik ya da Hex bu sorunu önler.
          </Item>
          <Item>
            <strong>Boş Özel küme.</strong> Tüm kutuların işareti kaldırıldığında çekilecek bir
            şey kalmaz; bu yüzden araç{" "}
            <strong>Dize oluşturmak için en az bir karakter kümesi seçin.</strong> mesajını
            gösterir ve siz bir kutuyu işaretleyene kadar hiçbir şey üretmez.
          </Item>
          <Item>
            <strong>Yapısı gereği benzersiz değildir.</strong> Rastgele dizeler yalnızca pratikte
            benzersizdir ve kısa olanlar beklediğinizden daha erken tekrar eder. Kimlikler için
            bir benzersizlik kısıtı ekleyin ya da{" "}
            <ToolLink id="uuid-generator" locale="tr">
              UUID üreticiyi
            </ToolLink>{" "}
            veya{" "}
            <ToolLink id="nanoid-generator" locale="tr">
              Nano ID oluşturucuyu
            </ToolLink>{" "}
            kullanın.
          </Item>
        </List>
      </Section>

      <Section title="Aynısı kodda">
        <P>
          Bir betik ya da dağıtım hattı (deploy pipeline) bir sırra ihtiyaç duyduğunda, onu bir web
          sayfasından kopyalamak yerine kullanıldığı yerde oluşturun:
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>
          İkisi de, 64 uzunluğundaki Hex türü gibi 64 hex karakteri yazdırır.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Dizeler tarayıcınızda üretilir; bir sunucuya gönderilmez ya da saklanmaz. Sayfayı yeniden
          yüklemek onları siler; bu yüzden ihtiyacınız olanı önce kopyalayın. Yeni bir değer
          oluşturmak yerine mevcut bir değerin parmak izini çıkarmak için{" "}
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
      question: "Rastgele bir API anahtarı nasıl üretirim?",
      answer:
        "Alfanümerik'i seçin, uzunluğu 32'de bırakın ve Dize oluştur düğmesine basın. Bu yaklaşık 190 bit entropi verir. Sistem hex biçiminde 32 baytlık bir anahtar bekliyorsa 64 uzunluğunda Hex'i seçin.",
    },
    {
      question: "Dizeler kriptografik olarak güvenli mi?",
      answer:
        "Evet. Her karakter, tarayıcının kriptografik olarak güvenli rastgelelik kaynağı olan crypto.getRandomValues ile çekilir; reddetme örneklemesi (rejection sampling) sayesinde kümedeki her karakter eşit olasılıklıdır.",
    },
    {
      question: "Sembolleri nasıl dahil ederim?",
      answer:
        "Özel'i seçin ve Semboller kutusunu işaretleyin. Sembol kümesi !@#$%^&*()_+-=[]{}|;:,.<>? şeklindedir ve küçük harf, büyük harf ve sayılarla birleştirilebilir.",
    },
    {
      question: "Tek seferde kaç dize üretebilirim?",
      answer:
        "Her biri en fazla 512 karakter uzunluğunda olmak üzere 100'e kadar. Her satırda bir tane görünür ve tek bir kopyalama düğmesi hepsini kopyalar.",
    },
  ],
};
