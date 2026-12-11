import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "Hash oluşturucu: çevrimiçi MD5, SHA-1, SHA-256 ve SHA-512",
  features: [
    "Aynı metnin MD5, SHA-1, SHA-256 ve SHA-512 değerleri tek seferde",
    "Özetler siz yazdıkça güncellenir",
    "Metin, hash'lenmeden önce UTF-8 olarak kodlanır",
    "Her algoritma için kopyalama düğmeli, küçük harfli hex çıktı",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Metni aynı anda dört algoritmayla hash'leyin">
        <P>
          <strong>Giriş metni</strong> alanına yazın veya yapıştırın; <strong>Hash&apos;ler</strong>{" "}
          altındaki dört alan siz yazdıkça dolar: MD5, SHA-1, SHA-256 ve SHA-512, her biri kendi
          kopyalama düğmesiyle küçük harfli onaltılık (hex) biçimde. <strong>Oluştur</strong>,
          mevcut metnin özetlerini yeniden hesaplar; <strong>Sıfırla</strong> ise her şeyi temizler.
          Boş bir girdi hiçbir özet göstermez.
        </P>
        <P>
          Metin, hash&apos;lenmeden önce UTF-8 olarak kodlanır; komut satırı araçlarının ve
          programlama dillerinin çoğu da bir dizeyle bunu yapar. Araç yalnızca metni hash&apos;ler;
          dosya yükleme özelliği yoktur, bu yüzden indirilen bir dosyanın sağlama toplamı için
          aşağıdaki komutları kullanın.
        </P>
        <Pre label="Girdi: Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="Dört algoritmanın karşılaştırması">
        <Table
          caption="Aracın sunduğu hash algoritmaları"
          head={["Algoritma", "Özet boyutu", "Hex karakter", "Tanımlandığı yer", "Çakışma direnci"]}
          rows={[
            [
              "MD5",
              "128 bit",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "Kırık: sıradan donanımda çakışma üretilebilir",
            ],
            [
              "SHA-1",
              "160 bit",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "Kırık: pratik çakışmalar yayımlandı",
            ],
            ["SHA-256", "256 bit", "64", "FIPS 180-4 (SHA-2)", "Bilinen pratik bir saldırı yok"],
            ["SHA-512", "512 bit", "128", "FIPS 180-4 (SHA-2)", "Bilinen pratik bir saldırı yok"],
          ]}
        />
        <P>
          MD5 ve SHA-1, kazara oluşan bozulmalara karşı sağlama toplamı olarak hâlâ işe yarar ve
          pek çok indirme sayfası ile eski sistem bunları yayımlar. Ancak birinin aynı hash&apos;e
          sahip iki farklı girdi üretebileceği yerlerde, örneğin imzalarda veya sertifikalarda,
          güvenli değildirler.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> MD5&apos;in
          zayıflıklarını ele alır, NIST ise{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            SHA-1&apos;i tüm uygulamalarda kullanımdan kaldırıyor
          </Ext>
          . Yeni her şey için SHA-256&apos;yı, bir biçim veya protokol daha uzun özet istediğinde
          ise SHA-512&apos;yi seçin.
        </P>
      </Section>

      <Section title="Hash'iniz neden eşleşmiyor?">
        <P>
          Girdinin tek bir baytı değiştiğinde hash tamamen değişir; bu yüzden uyuşmazlık neredeyse
          her zaman girdinin bayt bayt aynı olmadığı anlamına gelir. Tek bir harfi değiştirmek
          yeterlidir: <C>Hello, world!</C> metninin SHA-256 değeri <C>315f5bdb76d0…</C> olur ve
          yukarıdaki <C>Hello, World!</C> metninin <C>dffd6021bb2b…</C> değerine hiç benzemez. Olağan
          şüpheliler:
        </P>
        <List>
          <Item>
            <strong>Sondaki satır sonu.</strong> <C>echo</C> bir satır sonu ekler; bu yüzden{" "}
            <C>hello</C> değil, <C>hello\n</C> hash&apos;lenir. Komut satırında <C>printf</C>{" "}
            veya <C>echo -n</C> kullanın ve düzenleyicinizin sona satır sonu eklemediğinden emin
            olun.
          </Item>
          <Item>
            <strong>Boşluk ve büyük/küçük harf.</strong> Başta veya sonda bir boşluk, boşluklar
            yerine bir sekme ya da farklı büyük harf kullanımı, hepsi farklı girdi sayılır.
          </Item>
          <Item>
            <strong>Karakter kodlaması.</strong> Bu araç UTF-8 hash&apos;ler; yani <C>é</C> iki
            bayttır: <C>c3 a9</C>. Aynı metni Latin-1 veya UTF-16 olarak kodlayan bir program
            farklı baytları hash&apos;ler ve farklı bir özet elde eder.
          </Item>
          <Item>
            <strong>Hex harf büyüklüğü.</strong> Bazı araçlar büyük harfli hex yazdırır.{" "}
            <C>2CF24D…</C> ve <C>2cf24d…</C> aynı özettir; bu yüzden büyük/küçük harfi dikkate
            almadan karşılaştırın.
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          İlk satır, aracın <C>hello</C> için gösterdiğiyle eşleşir. İkincisi, <C>hello</C> artı
          bir satır sonunun hash&apos;idir.
        </P>
      </Section>

      <Section title="İndirilen bir dosyayı doğrulayın">
        <P>
          Bir indirmeyi yayımlanmış bir sağlama toplamıyla kontrol etmek için dosyayı yerelde
          hash&apos;leyip karşılaştırın. macOS ve Linux&apos;ta <C>shasum -a 256 file.zip</C>{" "}
          (veya <C>sha256sum file.zip</C>), Windows PowerShell&apos;de ise{" "}
          <C>Get-FileHash file.zip -Algorithm SHA256</C> komutunu çalıştırın. Dosyayla aynı
          sunucudan gelen bir sağlama toplamı yalnızca bozuk indirmeleri yakalar; imzalı bir
          sağlama toplamı veya başka bir yerde yayımlanmış bir hash ise kurcalanmış bir sunucuya
          karşı da koruma sağlar.
        </P>
      </Section>

      <Section title="Parolaları bununla hash'lemeyin">
        <P>
          MD5, SHA-1 ve SHA-2 fonksiyonları hızlı olacak şekilde tasarlanmıştır; saklanan parolalar
          için tam da istemediğiniz şey budur: sızdırılmış bir tabloya sahip bir saldırgan saniyede
          milyarlarca tahmin deneyebilir ve yaygın bir parolanın tuzsuz hash&apos;i doğrudan
          aranarak bulunabilir. Parolaları,{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>
          &apos;in önerdiği gibi Argon2id, scrypt veya bcrypt gibi yavaş ve tuzlu bir parola
          hash&apos;leme fonksiyonuyla saklayın. Parolanın kendisini oluşturmak için{" "}
          <ToolLink id="password-generator" locale="tr">
            parola oluşturucuyu
          </ToolLink>{" "}
          kullanın.
        </P>
      </Section>

      <Section title="Web3'te hash'leme: Keccak-256, SHA-256 değildir">
        <P>
          Ethereum, orijinal Keccak başvurusu olan Keccak-256 ile hash&apos;ler. Bu, hem
          SHA-256&apos;dan hem de standartlaştırılmış SHA3-256&apos;dan farklıdır; bu yüzden bu
          sayfadaki özetlerin hiçbiri bir Ethereum hash&apos;iyle eşleşmez. Bunun için{" "}
          <ToolLink id="keccak-hash" locale="tr">
            Keccak-256 hash aracını
          </ToolLink>
          , bir Solidity imzasının ilk 4 baytı ve tam hash&apos;i için ise{" "}
          <ToolLink id="function-selector" locale="tr">
            fonksiyon seçici hesaplayıcısını
          </ToolLink>{" "}
          ve{" "}
          <ToolLink id="event-topic" locale="tr">
            event topic aracını
          </ToolLink>{" "}
          kullanın.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Hash&apos;ler tarayıcınızda crypto-js kütüphanesiyle hesaplanır. Metniniz bir sunucuya
          gönderilmez veya saklanmaz. Bilinen bir girdinin parmak izi yerine rastgele değerlere
          ihtiyacınız varsa{" "}
          <ToolLink id="random-string-generator" locale="tr">
            rastgele dize oluşturucu
          </ToolLink>{" "}
          hex veya alfanümerik token&apos;lar üretir.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Çevrimiçi olarak SHA-256 hash'i nasıl oluşturulur?",
      answer:
        "Metninizi Giriş metni alanına yazın veya yapıştırın. SHA-256 özeti, MD5, SHA-1 ve SHA-512 ile birlikte siz yazdıkça görünür ve her birinin bir kopyalama düğmesi vardır.",
    },
    {
      question: "Hash'im neden terminalimin yazdırdığından farklı?",
      answer:
        "Genellikle girdi tam olarak aynı olmadığı için. echo sona bir satır sonu ekler; bu yüzden printf veya echo -n kullanın. Fazladan boşluklar, farklı büyük/küçük harf kullanımı ve farklı bir metin kodlaması da hash'i değiştirir. Bu araç metni UTF-8 olarak hash'ler.",
    },
    {
      question: "MD5 veya SHA-1 hâlâ güvenli mi?",
      answer:
        "İkisi de kazara oluşan bozulmaları tespit etmek için uygundur, ancak ikisine karşı da pratik çakışma saldırıları vardır; bu yüzden onları imzalar, sertifikalar veya bir saldırganın kurcalayabileceği herhangi bir şey için kullanmayın. Bunların yerine SHA-256 veya SHA-512 kullanın.",
    },
    {
      question: "Bu araçla bir dosyayı hash'leyebilir miyim?",
      answer:
        "Hayır, yalnızca metni hash'ler. Bir dosya için macOS ve Linux'ta shasum -a 256 veya sha256sum, Windows PowerShell'de ise Get-FileHash çalıştırın.",
    },
    {
      question: "Bir hash geri çevrilebilir mi?",
      answer:
        "Doğrudan çevrilemez: hash fonksiyonları tek yönlüdür. Ancak basit parolalar gibi kısa veya yaygın girdiler tahmin edilip karşılaştırılarak bulunabilir; düz hash'lerin parola saklamak için güvenli bir yol olmamasının nedeni budur.",
    },
  ],
};
