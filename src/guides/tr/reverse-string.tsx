import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Metni ters çevir: metni çevrimiçi olarak tersine çevirin",
  features: [
    "Siz yazdıkça metni karakter karakter ters çevirir",
    "Emojiler, bayraklar ve aksanlı harfler bozulmadan kalır",
    "Çok satırlı metinlerde çalışır",
    "Ters çevrilmiş metni girdiye geri aktarma",
    "Girdi için karakter ve kelime sayıları",
    "Ters çevrilmiş metni tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Herhangi bir metni ters çevirin">
        <P>
          <strong>Girdi metni</strong> alanına yazın veya yapıştırın; ters çevrilmiş hali siz
          yazdıkça bir kopyalama düğmesiyle birlikte <strong>Ters çevrilmiş metin</strong> alanında
          görünür. Basılacak bir düğme yoktur. İki alanın altında <strong>Karakterler</strong> ve{" "}
          <strong>Kelimeler</strong>, girdinin sayılarını gösterir.
        </P>
        <Pre label="Girdi metni → Ters çevrilmiş metin">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          Burada <strong>Karakterler</strong> 13, <strong>Kelimeler</strong> ise 2 gösterir.
          Kelimeler boşluk, sekme veya satır sonuyla ayrılmış metin parçaları olarak sayılır; bu
          yüzden noktalama işaretleri bitiştiği kelimenin parçası olarak kalır.
        </P>
        <List>
          <Item>
            <strong>Girdi/çıktı değiştir</strong> ters çevrilmiş metni girdiye kopyalar ve böylece
            onu yeniden ters çevirir. <C>stressed</C> ile değiştirme yapmak girdide{" "}
            <C>desserts</C>, çıktıda ise yeniden <C>stressed</C> verir. Değiştirilecek bir şey
            yokken düğme devre dışıdır.
          </Item>
          <Item>
            <strong>Sıfırla</strong> girdiyi ve onunla birlikte çıktıyı ve sayıları temizler.
          </Item>
        </List>
      </Section>

      <Section title="Neler ters çevrilir">
        <P>
          Girdinin tamamı boşluklar, noktalama işaretleri ve satır sonları dahil tek bir dize
          olarak ters çevrilir. Bu, satırların içindeki harflerle birlikte satırların sırasının da,
          kelimelerin sırasının da tersine döndüğü anlamına gelir. Araç her kelimeyi okunabilir
          bırakıp yalnızca kelime sırasını ters çevirmez.
        </P>
        <Table
          caption="Ters çevrilmiş metin örnekleri"
          head={["Girdi metni", "Ters çevrilmiş metin", "Not"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "Noktalama işaretleri ve boşluklar da yer değiştirir"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "Bir palindrom: harfler aynı, boşluklar başka yere düşer"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "Bir semordnilap: tersten okununca başka bir kelime"],
            [<C key="i">first / second (two lines)</C>, <C key="o">dnoces / tsrif</C>, "İkinci satır önce gelir"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "Bayt bayt değil, karakter karakter ters çevrilir"],
          ]}
        />
        <P>
          Son satır hex verileri için önemlidir. <C>0x1234</C>&apos;ü karakter karakter ters
          çevirmek <C>4321x0</C> verir; bu bir bayt takası değildir: <C>12 34</C> baytlarının ters
          sırası <C>34 12</C>&apos;dir. Big-endian ile little-endian arasında dönüştürme
          yapıyorsanız, bunun yerine baytları ikişer hex basamaklık çiftler halinde ters çevirin.
        </P>
      </Section>

      <Section title="Emojiler ve aksanlı harfler">
        <P>
          Araç, okuyucunun tek bir karakter olarak gördüğü birimleri, yani{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode metin bölütleme</Ext>{" "}
          kurallarında tanımlanan grapheme kümelerini ters çevirir. Birçok karakter birden fazla kod
          birimi olarak saklanır ve ham kod birimlerini ters çevirmek onları parçalara ayırırdı.
          Kümeleri bütün tutmak şu anlama gelir:
        </P>
        <List>
          <Item>
            <strong>Emojiler bozulmaz.</strong> <C>a😀b</C>, <C>b😀a</C> olarak ters çevrilir.
            Bayraklar, birleştiricilerle oluşturulan aile emojileri ve ten rengi olan emojilerin her
            biri tek bir kümedir; bu yüzden <C>🇹🇷 👨‍👩‍👧 👍🏽</C>, <C>👍🏽 👨‍👩‍👧 🇹🇷</C> olur.
          </Item>
          <Item>
            <strong>Aksanlar harflerinin üzerinde kalır.</strong> <C>café</C>, <C>e</C> artı
            birleştirici aksan U+0301 olarak yazılmışsa aksan <C>e</C> ile birlikte hareket eder ve
            sonuç, hazır birleşik <C>é</C> (U+00E9) ile aynı şekilde <C>éfac</C> olur.
          </Item>
          <Item>
            <strong>Karakterler, gördüğünüzü sayar.</strong> Bir emoji 1 sayılır; bu yüzden{" "}
            <C>a😀b</C> 3, <C>🇹🇷 👨‍👩‍👧 👍🏽</C> ise boşluklar dahil 5 gösterir.
          </Item>
        </List>
        <P>
          Aynısını kendi kodunuzda yapmak için metni <C>split(&quot;&quot;)</C> yerine{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          ile bölün:
        </P>
        <Pre label="JavaScript: grapheme kümesine göre ters çevirme">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="Ters çevrilmiş metin ne zaman işe yarar">
        <List>
          <Item>Bir kelimenin veya ifadenin palindrom olup olmadığını kontrol etmek.</Item>
          <Item>Ayrıştırıcılar, arama indeksleri ve sıralama rutinleri için test dizeleri üretmek.</Item>
          <Item>Bulmacalar, kelime oyunları ve basit ayna metin efektleri.</Item>
        </List>
        <P>
          Ters çevirme bir şifreleme veya gizleme yöntemi değildir: herkes aynı araçla onu geri
          alabilir.
        </P>
      </Section>

      <Section title="İlgili metin araçları">
        <P>
          Başka bir basit harf dönüşümü için{" "}
          <ToolLink id="rot13" locale="tr">ROT13 şifresini</ToolLink> deneyin. Bir emojinin veya
          aksanın arkasındaki kod birimlerini ve kaçışları görmek için{" "}
          <ToolLink id="unicode-escape" locale="tr">Unicode kaçış kodlayıcıyı</ToolLink> ya da{" "}
          <ToolLink id="hex-text" locale="tr">hex kodlayıcıyı</ToolLink> kullanın. Büyük/küçük
          harfi değiştirmek için{" "}
          <ToolLink id="case-converter" locale="tr">harf dönüştürücüyü</ToolLink>, kelime, cümle ve
          okuma süresi istatistikleri için de{" "}
          <ToolLink id="text-analyzer" locale="tr">metin analizcisini</ToolLink> kullanın.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Metin siz yazdıkça tarayıcınızda ters çevrilir. Araç girdinizle hiçbir ağ isteği yapmaz
          ve onu saklamaz.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir dizeyi çevrimiçi olarak nasıl ters çeviririm?",
      answer:
        "Metninizi Girdi metni alanına yazın veya yapıştırın. Ters çevrilmiş hali bir kopyalama düğmesiyle birlikte hemen Ters çevrilmiş metin alanında görünür. Girdi/çıktı değiştir sonucu girdiye geri taşır.",
    },
    {
      question: "Kelimeleri mi yoksa harfleri mi ters çevirir?",
      answer:
        "Harfleri. Metnin tamamı boşluklar ve satır sonları dahil karakter karakter ters çevrilir; bu yüzden hem her kelimenin içindeki harfler hem de kelimelerin sırası tersine döner.",
    },
    {
      question: "Emojiler ve aksanlı harflerle çalışır mı?",
      answer:
        "Evet. Araç UTF-16 kod birimleri yerine grapheme kümelerini ters çevirir; bu yüzden emojiler, bayraklar, ten renkleri ve birleştirici aksanlı harfler bozulmadan kalır. a😀b, b😀a olarak ters çevrilir ve emoji tek karakter sayılır.",
    },
    {
      question: "Bir kelimenin palindrom olup olmadığını nasıl kontrol ederim?",
      answer:
        "Kelimeyi yapıştırın ve girdiyi ters çevrilmiş metinle karşılaştırın: racecar, racecar olarak ters çevrilir. İfadeler için önce boşlukları ve noktalama işaretlerini kaldırıp tümünü aynı harf büyüklüğüne çevirin, çünkü metin tam olarak yazıldığı gibi ters çevrilir; bu yüzden never odd or even, neve ro ddo reven olarak geri gelir.",
    },
  ],
};
