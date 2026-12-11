import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Dize kısaltıcı: metni üç noktayla kısaltın",
  features: [
    "Metni, üç nokta dahil, maksimum bir uzunluğa kısaltır",
    "Üç nokta sonda, ortada ya da başta",
    "Kelimelerin ortadan bölünmemesi için isteğe bağlı kelime sınırları",
    "… gibi özel üç nokta karakterleri",
    "Girdi ve çıktı uzunluğu canlı gösterilir, emoji tek karakter sayılır",
    "Sonucu tek tıkla kopyalama",
  ],
  body: (
    <>
      <Section title="Bir dizeyi kısaltın">
        <P>
          Metni <strong>Metin girdisi</strong> alanına yapıştırın ve{" "}
          <strong>Maksimum uzunluk</strong> değerini ayarlayın (varsayılan 50). Sonuç siz
          yazarken <strong>Kısaltılmış metin</strong> alanında görünür; seçeneklerin üstündeki bir
          satır da girdi ve çıktı uzunluğunu karakter cinsinden gösterir. Zaten sığan metin
          değiştirilmeden döndürülür.
        </P>
        <P>Diğer ayarlar:</P>
        <List>
          <Item>
            <strong>Üç Nokta Karakter(ler)i</strong>: kesme yerini işaretleyen şey, varsayılan
            olarak <C>...</C>. İki karakter kazanmak için tek karakterlik <C>…</C> (U+2026) ya da
            başka herhangi bir işaretçi kullanabilirsiniz. Boş bir alan <C>...</C> değerine geri
            döner.
          </Item>
          <Item>
            <strong>Üç nokta konumu</strong>: <strong>Son</strong> başlangıcı,{" "}
            <strong>Başlangıç</strong> sonu, <strong>Orta</strong> ise iki ucu da korur.
          </Item>
          <Item>
            Varsayılan olarak açık olan{" "}
            <strong>Kelime sınırlarına uy (kelimeleri kesmekten kaçın)</strong>, hiçbir kelime
            bölünmesin diye kesme yerini bir boşluğa taşır.
          </Item>
        </List>
        <P>
          Üç nokta sınıra dahildir; bu yüzden 20 değerindeki bir Maksimum uzunluk, işaretçi dahil
          her zaman en fazla 20 karakter verir. <strong>Sıfırla</strong> metni temizler ve tüm
          varsayılanları geri yükler.
        </P>
      </Section>

      <Section title="Son, orta ve başlangıç karşılaştırması">
        <P>
          Aşağıdaki tüm satırlar <C>The quick brown fox jumps over the lazy dog</C> metnini (43
          karakter), varsayılan <C>...</C> ile 20 Maksimum Uzunluğa kısaltır:
        </P>
        <Table
          caption="Konuma ve kelime sınırı ayarına göre kısaltma sonuçları"
          head={["Konum", "Kelime sınırları", "Sonuç", "Uzunluk"]}
          rows={[
            ["Son", "Açık", <C key="r">The quick brown...</C>, "18"],
            ["Son", "Kapalı", <C key="r">The quick brown f...</C>, "20"],
            ["Orta", "Açık ya da kapalı", <C key="r">The quick...lazy dog</C>, "20"],
            ["Başlangıç", "Açık", <C key="r">...the lazy dog</C>, "15"],
            ["Başlangıç", "Kapalı", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          Kelime sınırları açıkken sonuç sınırdan kısa olabilir: araç <C>f...</C> gibi yarım bir
          parça bırakmaktansa birkaç karakterden vazgeçer. Kesme yerini yalnızca makul ölçüde
          yakın bir boşluk olduğunda taşır. Sonda, son boşluk sınırın ilk %30&apos;unun ötesinde
          olmalıdır; aksi hâlde kelime sınırın denk geldiği yerden kesilir, böylece çok uzun tek
          bir kelime ya da URL yine de kısaltılır.
        </P>
        <P>
          Üç nokta olarak <C>…</C> kullanıldığında Son sonucu <C>The quick brown…</C> olur, 16
          karakter.
        </P>
      </Section>

      <Section title="Hangi konum ne zaman kullanılır">
        <List>
          <Item>
            Anlamı başlangıcın taşıdığı başlıklar, önizlemeler, meta açıklamalar ve tablo
            hücreleri için <strong>Son</strong>.
          </Item>
          <Item>
            Dosya yolları, işlem hash&apos;leri ve cüzdan adresleri gibi iki ucu da önemli olan
            tanımlayıcılar için <strong>Orta</strong>.
          </Item>
          <Item>
            Uzun bir yolun ya da log satırının sonu gibi en çok sonu önemli olan değerler için{" "}
            <strong>Başlangıç</strong>.
          </Item>
        </List>
        <P>
          Ortadan 13 karaktere kısaltılan 42 karakterlik bir Ethereum adresi, <C>0x</C> önekini
          üç karakterle birlikte ve son beş karakteri korur:
        </P>
        <Pre label="Adres, ardından 13 Maksimum Uzunlukta Orta">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          Kısaltılmış bir adres gösterirken tam değeri kopyalanabilir durumda tutun ve fon
          göndermeden önce görünen karakterlerden fazlasını karşılaştırın. Benzer görünen adresler
          ilk ve son birkaç karakterle eşleşecek şekilde üretilir.
        </P>
      </Section>

      <Section title="Uç durumlar">
        <List>
          <Item>
            <strong>Emoji ve aksanlı harfler tek karakter sayılır.</strong> Uzunluklar UTF-16 kod
            birimleriyle değil, gördüğünüz karakterlerle (
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>{" "}
            ile bulunan grafem kümeleri) sayılır; bu yüzden <C>Hi 😀😀😀 there</C> 12 karakter
            olarak görünür ve bir kesme asla bir emojinin içine düşmez. 7 Maksimum Uzunlukta, Son
            konumunda ve kelime sınırları kapalıyken <C>Hi 😀...</C> olur. <C>👨‍👩‍👧</C> gibi birkaç
            kod noktasından oluşan bir aile emojisi de tek karakter sayılır ve bir bütün olarak
            korunur ya da atılır: 6 Maksimum Uzunlukta <C>👨‍👩‍👧 family photo</C>,{" "}
            <C>👨‍👩‍👧 f...</C> verir.
          </Item>
          <Item>
            <strong>Sonuç hiçbir zaman Maksimum Uzunluğu aşmaz.</strong> Sınır üç noktadan uzun
            olmadığında metne yer kalmaz; bu yüzden CSS <C>text-overflow</C>&apos;un yaptığı gibi
            üç noktanın kendisi sınıra göre kırpılır: 2 Maksimum uzunluk <C>..</C>, 3 ise{" "}
            <C>...</C> verir. Orta modunda tek kalan karakter başa gider; bu yüzden 4 Maksimum
            uzunluk <C>T...</C>, 5 ise <C>T...g</C> verir.
          </Item>
          <Item>
            <strong>0 ya da boş bir Maksimum uzunluk 50 anlamına gelir.</strong> Alan boş bir dize
            üretmek yerine varsayılan değerine geri döner.
          </Item>
          <Item>
            <strong>Bayt sınırları farklıdır.</strong> Veritabanı sütunları, SMS segmentleri ve
            bazı API&apos;ler karakterleri değil baytları sınırlar. UTF-8&apos;de aksanlı harfler 2,
            emojiler 4 bayt kaplar; bu yüzden 50 karakterlik bir dize 50 baytı rahatça aşabilir.
          </Item>
        </List>
      </Section>

      <Section title="Kodda ve CSS'te kısaltma">
        <P>Yalnızca görüntüleme amacıyla, CSS metni değiştirmeden üç noktayı ekleyebilir:</P>
        <Pre label="CSS (tek satır)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          Bkz.{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            MDN&apos;de text-overflow
          </Ext>
          . Sınır verinin bir parçası olduğunda, örneğin bir sayfa başlığı, bir bildirim ya da
          maksimum uzunluğu olan bir alan için, dizenin kendisini kısaltın.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Kısaltma, siz yazarken tarayıcınızda çalışır. Araç metninizi göndermez ve saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Bir sınır seçmeden önce{" "}
            <ToolLink id="text-analyzer" locale="tr">karakterleri, kelimeleri ve satırları sayın</ToolLink>
            .
          </Item>
          <Item>
            Bir başlıktan{" "}
            <ToolLink id="slug-generator" locale="tr">URL slug&apos;ı oluşturun</ToolLink>.
          </Item>
          <Item>
            Boşluklar sınırı tüketmesin diye önce{" "}
            <ToolLink id="whitespace-remover" locale="tr">fazla boşlukları daraltın</ToolLink>.
          </Item>
          <Item>
            Görüntülemek için kısaltmadan önce{" "}
            <ToolLink id="address-checksum" locale="tr">
              bir Ethereum adresinin checksum&apos;ını kontrol edin
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Üç nokta maksimum uzunluğa dahil mi?",
      answer:
        "Evet. Maksimum uzunluk 20 ve varsayılan üç noktalı işaretçiyle en fazla 17 karakterlik metin tutulur; bu yüzden sonuç hiçbir zaman 20 karakterden uzun olmaz. Sınır üç noktadan büyük değilse üç noktanın kendisi sığacak şekilde kısaltılır.",
    },
    {
      question: "Kelimeleri ortadan bölmeden nasıl kısaltırım?",
      answer:
        "Kelime sınırlarına uy seçeneğini açık tutun. Kesme yeri en yakın boşluğa geri taşınır; bu yüzden sonuç sınırdan birkaç karakter kısa olabilir. 20 karakterde The quick brown fox jumps over the lazy dog, The quick brown f... yerine The quick brown... olur.",
    },
    {
      question: "Bir cüzdan adresini veya hash'i ortadan nasıl kısaltırım?",
      answer:
        "Üç nokta konumu olarak Orta'yı seçin ve istediğiniz uzunluğu ayarlayın. 13 Maksimum Uzunlukta bir Ethereum adresi, ilk beş ve son beş karakterin arasına ... konmuş hâline dönüşür, örneğin 0x71C...8976F.",
    },
    {
      question: "Emoji ve aksanlı harfler nasıl sayılır?",
      answer:
        "Her biri tek karakter olarak. Araç grafem kümelerini, yani gördüğünüz karakterleri sayar; bu yüzden bir emoji, bir bayrak ya da birleşik aksanlı bir harf bir kez sayılır ve asla ortadan bölünmez. JavaScript'in String length özelliği ise UTF-16 kod birimlerini sayar ve emojiler için daha yüksek bir sayı verir.",
    },
  ],
};
