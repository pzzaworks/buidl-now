import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Regex üretici: açıklamalarıyla yaygın düzenli ifadeler",
  features: [
    "E-posta ve URL'den IPv4'e, tarihlere ve hex renklere kadar 15 hazır desen",
    "Kısa bir açıklamadan desen bulma",
    "Desenin her parçasının soldan sağa açıklaması",
    "Değerin tamamını doğrulamak için ^ ve $ ile sabitlenmiş desenler",
    "Her satırda bir değeri kontrol eden yerleşik test aracı",
    "Deseni tek tıkla kopyalayın",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Yaygın bir desen için regex alın">
        <P>
          Bir desen almanın iki yolu vardır. <strong>Veya yaygın bir desen seçin</strong> altındaki
          düğmelerden birine tıklayın ya da <strong>Neyi eşleştirmek istediğinizi açıklayın</strong>{" "}
          alanına <C>email address</C> gibi kısa bir açıklama yazıp{" "}
          <strong>Regex oluştur</strong> düğmesine basın. Desen, kopyalama düğmesiyle birlikte{" "}
          <strong>Oluşturulan regex deseni</strong> alanında görünür; ardından bir{" "}
          <strong>Desen açıklaması</strong> ve bir test aracı gelir.
        </P>
        <P>
          Her desen, bir form alanı gibi tek bir değerin tamamını kontrol eder. Test etmek için
          örnek değerleri <strong>Test metni</strong> alanına her satıra bir tane olacak
          şekilde yazın ve <strong>Deseni test et</strong> düğmesine basın. Araç deseni global ve
          multiline bayraklarıyla çalıştırır; böylece her satır ayrı ayrı kontrol edilir ve eşleşen
          her satır numaralandırılarak <strong>Eşleşmeler</strong> altında listelenir. E-posta
          deseni şu dört satırda:
        </P>
        <Pre label="Test metni">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>şu sonucu verir:</P>
        <Pre label="Eşleşmeler (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C> adresinin alan adında nokta yoktur, son satırda ise adresin
          çevresinde metin vardır; bu yüzden ikisi de kendi başına geçerli bir e-posta değildir.
          Oluşturulan alan salt okunurdur. Bir deseni değiştirmek ya da başka bayrakları denemek
          için onu{" "}
          <ToolLink id="regex-tester" locale="tr">düzenli ifade test aracına</ToolLink> kopyalayın.
        </P>
      </Section>

      <Section title="Açıklamalar nasıl eşleştirilir">
        <P>
          Açıklama bir dil modeli tarafından yorumlanmaz. Araç onu küçük harfe çevirir, kelimelere
          böler ve anahtar kelimeleri sabit bir sırayla arar; ilk eşleşme kazanır. Bir anahtar
          kelime, isteğe bağlı bir çoğul ekiyle, yalnızca tam kelime olarak sayılır; bu yüzden{" "}
          <C>emails</C> ve <C>phone numbers</C> çalışır, <C>zip code</C> ZIP desenini,{" "}
          <C>ip address</C> ise IPv4 desenini verir. <C>birthday</C> ya da <C>tooltip text</C>{" "}
          gibi bilinen bir anahtar kelime içermeyen bir açıklama{" "}
          <strong>
            Açıklamadan desen oluşturulamadı. Aşağıdan yaygın bir desen seçmeyi deneyin.
          </strong>{" "}
          mesajını gösterir.
        </P>
        <Table
          caption="Açıklama anahtar kelimeleri, bu sırayla kontrol edilir"
          head={["Anahtar kelimeler", "Desen"]}
          rows={[
            ["email, e-mail", "E-posta"],
            ["phone, telephone", "Telefon (ABD)"],
            ["url, link, website", "URL"],
            ["ipv6 ya da v6 ile birlikte ip", "IPv6 adresi"],
            ["ipv4, ip", "IPv4 adresi"],
            ["iso ya da yyyy ile birlikte date", "Tarih (YYYY-MM-DD)"],
            ["date", "Tarih (MM/DD/YYYY)"],
            ["time", "Saat (24s)"],
            ["hex, color", "Hex renk"],
            ["credit, card", "Kredi kartı"],
            ["zip, zipcode, postal", "Posta kodu (ABD)"],
            ["username, user name", "Kullanıcı adı"],
            ["password", "Parola (güçlü)"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html, tag", "HTML etiketi"],
          ]}
        />
      </Section>

      <Section title="Desenler neyle eşleşir">
        <P>
          Desenler,{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript spesifikasyonunda
          </Ext>{" "}
          tanımlanan ve{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            MDN rehberinde
          </Ext>
          {" "}açıklanan JavaScript düzenli ifade sözdizimini kullanır. Bir değerin var olup
          olmadığını değil, biçimini kontrol ederler. Aşağıdaki sonuçlar, her satırda bir değer
          olacak şekilde test aracından alınmıştır:
        </P>
        <Table
          caption="Yaygın desenler, örnek satırlar ve eşleşen satırlar"
          head={["Desen", "Test satırları", "Eşleşmeler", "Not"]}
          rows={[
            ["Telefon (ABD)", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "Gruplar arasında boşluk ya da tire; noktalar ve baştaki 1 kabul edilmez"],
            ["IPv4 adresi", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "Her oktet 0-255 ile sınırlıdır"],
            ["IPv6 adresi", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "Yalnızca ilki", "Yalnızca 8 gruplu tam biçim; :: kısaltması eşleşmez"],
            ["Tarih (YYYY-MM-DD)", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "Takvimi değil, ay ve gün aralıklarını kontrol eder"],
            ["Hex renk", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 ya da 6 basamak; 4 ya da 8 basamaklı alfa biçimleri yok"],
            ["Kullanıcı adı", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "Harfle başlayan 3 ila 16 karakter"],
            ["Parola (güçlü)", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "Bir küçük ve bir büyük harf, bir rakam ve @$!%*?& karakterlerinden biri gerekir"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "Host'ta bir nokta gerekir; port, yol, sorgu ve fragment kullanılabilir"],
            ["Posta kodu (ABD)", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "İsteğe bağlı -1234 sonekiyle 5 basamak"],
          ]}
        />
        <P>
          Tabloda <C>/</C>, test metninin satırlarını ayırır. Kredi kartı deseni, boşluk ya da
          tireyle dörderli gruplara ayrılmış herhangi 16 basamağı kabul eder ve Luhn checksum&apos;ını
          çalıştırmaz. Saat (24s), isteğe bağlı saniyeyle <C>HH:MM</C> kabul eder; Slug ise tek
          tirelerle birleştirilmiş küçük harfleri ve rakamları kabul eder.
        </P>
      </Section>

      <Section title="Doğrulama için sabitlenmiş">
        <P>
          Her desen <C>^</C> ile başlar ve <C>$</C> ile biter; bu yüzden bir değeri yalnızca
          değerin tamamı uyduğunda kabul eder. Form doğrulamasının ihtiyaç duyduğu da budur: IPv4
          deseni <C>10.0.0.1</C> değerini kabul eder ama <C>host 10.0.0.1 is up</C> değerini kabul
          etmez, bu da <strong>Eşleşme bulunamadı</strong> sonucunu verir. Sabitleyiciler ayrıca
          Parola (güçlü) desenindeki lookahead&apos;lerin yalnızca test edilen tek değeri kontrol
          etmesini sağlar; böylece bir sonraki satırda daha güçlü bir parola olsa bile{" "}
          <C>password</C> reddedilir.
        </P>
        <P>
          Bir log dosyası gibi daha uzun bir metnin içindeki değerleri aramak için baştaki{" "}
          <C>^</C> ve sondaki <C>$</C> karakterlerini kaldırın ve sonucu global bayrakla{" "}
          <ToolLink id="regex-tester" locale="tr">düzenli ifade test aracında</ToolLink>{" "}
          çalıştırın.
        </P>
      </Section>

      <Section title="Açıklamayı okumak">
        <P>
          Açıklama deseni soldan sağa dolaşır ve her yapı için bir satır verir. <C>\.</C> gibi
          kaçışlı olanlar dahil sabit karakterler eşleştikleri metinle birlikte gösterilir ve bir
          grubun içindeki satırlar onun altında girintili yer alır. E-posta deseni için şunu
          gösterir:
        </P>
        <Pre label="Desen açıklaması">{`
^ - Dize/satır başlangıcı
[...] - Karakter sınıfı: a-zA-Z0-9._%+- içinden herhangi birini eşleştirir
+ - Öncekinden bir veya daha fazla
@ - "@" ile birebir eşleşir
[...] - Karakter sınıfı: a-zA-Z0-9.- içinden herhangi birini eşleştirir
+ - Öncekinden bir veya daha fazla
\\. - "." ile birebir eşleşir
[...] - Karakter sınıfı: a-zA-Z içinden herhangi birini eşleştirir
{n,} - 2 veya daha fazla kez
$ - Dize/satır sonu
`}</Pre>
        <P>
          <C>+</C> ya da <C>{"{n}"}</C> gibi bir niceleyici, hemen üstündeki satıra uygulanır.
          Yakalamayan bir grup <C>(?:...)</C> bu adla belirtilir; örneğin ZIP deseninde{" "}
          <C>(?:-\d{"{4}"})?</C>, sabit bir tire ve tam olarak 4 rakam içeren yakalamayan bir grup
          olarak listelenir ve ardından &quot;? - Öncekinden sıfır veya bir (isteğe bağlı)&quot;
          gelir.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Desen bulma ve test etme, tarayıcınızda yerleşik <C>RegExp</C> motoruyla çalışır. Test
          metinleri hiçbir yere gönderilmez ve saklanmaz; bu yüzden gerçek log satırlarını ya da
          adresleri kendi cihazınızda test edebilirsiniz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Herhangi bir deseni bayraklar ve yakalama gruplarıyla{" "}
          <ToolLink id="regex-tester" locale="tr">düzenli ifade test aracında</ToolLink> test
          edin. URL slug&apos;larını{" "}
          <ToolLink id="slug-generator" locale="tr">slug oluşturucu</ToolLink> ile oluşturun,
          güçlü parolaları{" "}
          <ToolLink id="password-generator" locale="tr">parola oluşturucu</ToolLink> ile üretin ve
          IPv4 deseninin bulduğu adreslerle{" "}
          <ToolLink id="ip-calculator" locale="tr">IP hesaplayıcıda</ToolLink> çalışın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir e-posta adresi için nasıl regex oluştururum?",
      answer:
        "E-posta düğmesine tıklayın ya da email address yazıp Regex oluştur düğmesine basın. Araç deseni, bir açıklamayı ve kopyalamadan önce deseni kendi metninizle kontrol edebileceğiniz bir test aracını gösterir.",
    },
    {
      question: "Test aracı neden bir cümlede hiçbir şey bulmuyor?",
      answer:
        "Desenler ^ ve $ ile sabitlenmiştir; bu yüzden test metninin her satırı, bir form alanı gibi tam olarak tek bir değer olmalıdır. Daha uzun bir metnin içindeki değerleri bulmak için ^ ve $ karakterlerini kaldırın ve düzenli ifade test aracını global bayrakla kullanın.",
    },
    {
      question: "Herhangi bir deseni sade İngilizceyle tarif edebilir miyim?",
      answer:
        "Hayır. Açıklama, email, phone, url, date, time, hex, zip ve slug gibi sabit bir anahtar kelime listesiyle eşleştirilir. Her anahtar kelime tam kelime olarak geçmelidir; bu yüzden zip code, IPv4 yerine ZIP desenini bulur. Bilinen bir anahtar kelime içermeyen açıklamalar bir hata gösterir ve bunun yerine yaygın bir desen seçebilirsiniz.",
    },
    {
      question: "Oluşturulan desenler tam birer doğrulayıcı mı?",
      answer:
        "Hayır. Bir değerin biçimini kontrol ederler. Tarih deseni 2024-02-31 değerini kabul eder, kredi kartı deseni Luhn kontrolünü çalıştırmaz ve IPv6 deseni yalnızca 8 gruplu tam biçimle eşleşir.",
    },
    {
      question: "Test metnim bir sunucuya gönderiliyor mu?",
      answer: "Hayır. Eşleştirme tarayıcınızda çalışır; metin yüklenmez ve saklanmaz.",
    },
  ],
};
