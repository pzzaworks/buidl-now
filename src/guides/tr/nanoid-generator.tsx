import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Nano ID üretici: kısa, URL güvenli benzersiz ID'ler",
  features: [
    "64 karakterlik URL güvenli alfabeden Nano ID'ler",
    "1 ile 128 karakter arası uzunluk, varsayılan 21",
    "Toplu üretim, tek seferde 1 ile 100 arası ID",
    "Seçilen uzunluk için canlı çakışma tahmini",
    "crypto.getRandomValues ile kriptografik olarak güvenli rastgelelik",
    "Her satırda bir ID, tek tıkla hepsini kopyalama",
  ],
  body: (
    <>
      <Section title="Nano ID üretin">
        <P>
          <strong>Uzunluk (1-128)</strong> ve <strong>ID sayısı (1-100)</strong> değerlerini
          ayarlayın ve <strong>Nanoid oluştur</strong> düğmesine basın (birden fazla ID
          istediğinizde düğmede <strong>Nanoid&apos;ler oluştur</strong> yazar). Tek bir ID tek bir
          alanda görünür; birden fazlası her satırda bir tane olacak şekilde görünür ve kopyalama
          düğmesi listenin tamamını kopyalar.
        </P>
        <P>
          İki alan da yalnızca tam sayı kabul eder. 0 uzunluk, boş bir alan, ondalıklı bir sayı veya
          128&apos;in üzerinde bir değer, alanın altında{" "}
          <strong>Uzunluk 1 ile 128 arasında bir tam sayı olmalıdır.</strong> mesajını gösterir;
          sayı alanı da aynı şekilde{" "}
          <strong>ID sayısı 1 ile 100 arasında bir tam sayı olmalıdır.</strong> mesajını gösterir.
          Bir alan geçersizken düğmeye basmak hiçbir şey üretmez ve önceki çıktıyı temizler.
        </P>
      </Section>

      <Section title="Alfabe ve rastgelelik">
        <P>
          Her karakter,{" "}
          <Ext href="https://github.com/ai/nanoid">nanoid</Ext> kütüphanesinin varsayılan olarak
          kullandığı aynı 64 sembollük alfabeden gelir: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>,{" "}
          <C>_</C> ve <C>-</C>. Bu,{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext>&apos;deki
          base64url kümesidir ve tamamı{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>&apos;nın
          ayrılmamış (unreserved) kümesinde yer alır; bu yüzden bir ID, yüzde kodlaması
          (percent-encoding) olmadan bir URL yoluna veya sorgu dizesine konabilir.
        </P>
        <P>
          Araç, paketi yüklemek yerine kendi küçük implementasyonunu kullanır. Bir bayt dizisini{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          ile doldurur ve her baytın düşük 6 bitini tutar. 256, 64&apos;ün tam katı olduğu için her
          karakter eşit olasılıktadır ve modulo yanlılığı (modulo bias) yoktur. Her karakter tam
          olarak 6 bit taşır; bu yüzden 21 karakterlik bir ID 126 rastgele bit içerir.
        </P>
      </Section>

      <Section title="Bir ID ne kadar uzun olmalı?">
        <P>
          Asıl soru, ikisi çakışmadan önce kaç ID oluşturacağınızdır. Araç,{" "}
          <strong>Uzunluk</strong> alanının altında, girdiğiniz uzunluk için alfabe boyutundan ve
          uzunluktan hesaplanan yanıtı gösterir. Varsayılan 21 karakter için şöyle yazar:
        </P>
        <Pre label="21 uzunluğunda çakışma tahmini">{`
Yaklaşık 1,3 × 10¹⁸ ID'de çakışma olasılığı %1'e ulaşır. Saniyede 1 milyon ID ile bu 41,4 bin yıl sürer.
`}</Pre>
        <P>
          Araç,{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">Nano ID çakışma hesaplayıcısı</Ext> ile
          aynı doğum günü sınırı (birthday bound) formülünü kullanır: en az bir çakışma için %1
          olasılığa ulaşan ID sayısı, 2 × 2<sup>bit</sup> × ln(1 / 0.99) ifadesinin karekökü olarak
          bulunur. Tahmin, siz uzunluğu değiştirdikçe güncellenir:
        </P>
        <Table
          caption="Nano ID uzunluğu, rastgele bit sayısı ve aracın çakışma tahmini"
          head={["Uzunluk", "Rastgele bit", "Bir çakışma için %1 olasılığa ulaşan ID sayısı", "Saniyede 1 milyon ID ile süre"]}
          rows={[
            ["8", "48", "2,38 milyon", "2 saniye"],
            ["10", "60", "152 milyon", "3 dakika"],
            ["12", "72", "9,74 milyar", "3 saat"],
            ["16", "96", "39,9 trilyon", "1,26 yıl"],
            ["21 (varsayılan)", "126", "1,3 × 10¹⁸", "41,4 bin yıl"],
            ["32", "192", "1,1 × 10²⁸", "356 trilyon yıl"],
          ]}
        />
        <P>
          Kısa ID&apos;ler çabuk çakışır: 8 karakter rastgele görünür ama birkaç milyon ID&apos;den
          sonra %1 çakışma olasılığına ulaşır; bu yüzden veritabanı anahtarı olarak kullanılan kısa
          bir ID, benzersizlik kısıtlaması (unique constraint) ve çakışmada yeniden deneme gerektirir.
          Yukarıda bağlantısı verilen hesaplayıcı başka alfabeleri ve üretim hızlarını da kabul eder.
        </P>
      </Section>

      <Section title="Dikkat edilmesi gerekenler">
        <List>
          <Item>
            <strong>
              ID&apos;ler <C>-</C> veya <C>_</C> ile başlayabilir.
            </strong>{" "}
            Bir komut satırı aracına verilen <C>-abc…</C> gibi bir ID bir seçenek olarak
            okunabilir; bu yüzden onu tırnak içine alın veya <C>--</C> sonrasına koyun.
          </Item>
          <Item>
            <strong>Büyük/küçük harf önemlidir.</strong> <C>aBc</C> ve <C>abc</C> farklı
            ID&apos;lerdir. Büyük/küçük harfe duyarsız bir sütun sıralaması (collation) veya dosya
            sistemi bunları birleştirir ve olası değer sayısını sessizce azaltır.
          </Item>
          <Item>
            <strong>Kelime seçimi.</strong> Birçok editör ve terminal, çift tıklamayla seçimi{" "}
            <C>-</C> karakterinde durdurur; bu yüzden ID&apos;nin yalnızca yarısını
            kopyalayabilirsiniz. Kopyalama düğmesini kullanın.
          </Item>
          <Item>
            <strong>Sıralanabilir değildir.</strong> Nano ID&apos;ler rastgeledir; bu yüzden
            oluşturulma sırası hakkında hiçbir şey söylemezler ve UUID v4 gibi eklemeleri bir B-tree
            indeksine dağıtırlar.
          </Item>
        </List>
      </Section>

      <Section title="Nano ID ve UUID karşılaştırması">
        <P>
          Bir UUID v4, tirelerle birlikte 36 karakterdir ve 122 rastgele bit taşır. Varsayılan bir
          Nano ID ise 21 karakterdir ve 126 bit taşır, çünkü her karakter bir hex basamağının 4
          biti yerine 6 bit tutar. Bir veritabanı sütunu, API veya kütüphane o biçimi bekliyorsa
          UUID&apos;yi; değer URL&apos;lerde, dosya adlarında veya bir insanın okuduğu herhangi bir
          yerde görünüyorsa Nano ID&apos;yi seçin.{" "}
          <ToolLink id="uuid-generator" locale="tr">
            UUID Oluşturucu
          </ToolLink>{" "}
          v4 UUID&apos;ler üretir;{" "}
          <ToolLink id="random-string-generator" locale="tr">
            Rastgele Dize Oluşturucu
          </ToolLink>{" "}
          ise hex veya yalnızca rakamlar gibi başka alfabeleri kapsar.
        </P>
        <Pre label="JavaScript (nanoid paketi)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          ID&apos;ler tarayıcınızda üretilir. Araç onları hiçbir yere göndermez veya saklamaz ve
          sayfayı yenilediğinizde kaybolurlar; bu yüzden ihtiyacınız olanı önce kopyalayın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Nano ID nedir?",
      answer:
        "URL güvenli karakterlerden oluşan kısa, rastgele bir ID'dir: A-Z, a-z, 0-9, alt çizgi ve tire. Varsayılan uzunluk 21 karakterdir ve 126 rastgele bit içerir.",
    },
    {
      question: "Nano ID, UUID'den daha kısa mı?",
      answer:
        "Evet. Varsayılan bir Nano ID 21 karakterdir, tireli bir UUID ise 36 karakterdir; ayrıca biraz daha fazla rastgelelik içerir: UUID v4'ün 122 bitine karşılık 126 bit.",
    },
    {
      question: "Nano ID çakışması ne kadar olası?",
      answer:
        "Varsayılan 21 karakterde tek bir çakışma için %1 olasılığa ulaşmak üzere yaklaşık 1,3 × 10¹⁸ ID gerekir; bu da saniyede 1 milyon ID ile 41,4 bin yıl sürer. Daha kısa ID'ler çok daha erken çakışır: 8 karakterde aynı %1 olasılık yaklaşık 2,38 milyon ID'den sonra gelir. Araç bu tahmini, girdiğiniz uzunluk ne olursa olsun Uzunluk alanının altında gösterir.",
    },
    {
      question: "Nano ID'yi bir URL'de kullanabilir miyim?",
      answer:
        "Evet. Her karakter RFC 3986'nın ayrılmamış (unreserved) kümesinde yer alır; bu yüzden ID'nin bir yolda veya sorgu dizesinde yüzde kodlamasına ihtiyacı yoktur.",
    },
    {
      question: "Tek seferde çok sayıda Nano ID üretebilir miyim?",
      answer:
        "Evet. ID Sayısı'nı 1 ile 100 arasında herhangi bir değere ayarlayın ve Nanoid'ler oluştur düğmesine basın. ID'ler her satırda bir tane olacak şekilde görünür ve tek bir kopyalama düğmesi hepsini kopyalar.",
    },
  ],
};
