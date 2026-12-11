import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Kelime frekansı sayacı",
  features: [
    "Siz yazarken her kelimenin kaç kez geçtiğini sayın",
    "Sayılar, yüzdeler ve çubuklarla sıralı liste",
    "119 yaygın İngilizce durak kelimesi için isteğe bağlı filtre",
    "Varsayılan olarak büyük/küçük harfe duyarsız, büyük/küçük harf duyarlı seçeneğiyle",
    "Minimum kelime uzunluğu filtresi",
    "Aksanlı harflerle ve her alfabeyle çalışır",
    "En sık geçen 1 ila 500 kelimeyi gösterin",
  ],
  body: (
    <>
      <Section title="Kelime frekansını sayın">
        <P>
          Metni <strong>Metin girdisi</strong> alanına yapıştırın. Sayılar siz yazarken güncellenir.
          İki kutu <strong>Toplam kelime</strong> ve <strong>Benzersiz kelime</strong> sayısını
          gösterir; <strong>Kelime frekansı</strong> listesi ise kelimeleri en sık geçenden en az
          geçene doğru sıralar ve her birinin yanında sayısını, toplamdaki payını ve en üstteki
          kelimeye göre ölçeklenmiş bir çubuğu gösterir.
        </P>
        <P>Sonucu dört ayar belirler:</P>
        <List>
          <Item>
            <strong>İlk N kelimeyi göster</strong>: kaç satır listeleneceği; varsayılan 25, en fazla
            500. Yukarıdaki toplamlar her zaman tüm kelimeleri kapsar.
          </Item>
          <Item>
            <strong>Minimum kelime uzunluğu</strong>: bundan kısa kelimeleri atlar; varsayılan 1.
          </Item>
          <Item>
            <strong>Yaygın kelimeleri yoksay (the, and, is, vb.)</strong>, varsayılan olarak açık:
            119 yaygın İngilizce durak kelimesini dışarıda bırakır.
          </Item>
          <Item>
            <strong>Büyük/küçük harf duyarlı</strong>, varsayılan olarak kapalı: kapalıyken{" "}
            <C>Cat</C> ve <C>cat</C> birlikte sayılır ve küçük harfle listelenir. Açıkken ayrı
            sayılır ve yazıldıkları gibi listelenir.
          </Item>
        </List>
      </Section>

      <Section title="Çözümlü bir örnek">
        <Pre label="Metin">{wordFrequencySample}</Pre>
        <P>Varsayılan ayarlarla bu metin 16 toplam kelime ve 12 benzersiz kelime verir:</P>
        <Table
          caption="Varsayılan ayarlarla en sık geçen kelimeler"
          head={["Sıra", "Kelime", "Sayı", "Pay"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>Bu örnek, kelimelerin nasıl sayıldığına dair birkaç şey gösterir:</P>
        <List>
          <Item>
            <strong>Yüzdeler sayılan kelimelere göredir.</strong> Durak kelimeleri önce çıkarılır,
            bu yüzden 16&apos;da 2, %12,5 eder. Durak kelimesi seçeneğinin işaretini kaldırırsanız{" "}
            <C>the</C>, 26 kelimenin 5&apos;iyle, yani %19,2 ile birinci sıraya yerleşir.
          </Item>
          <Item>
            <strong>Eşitlikte ilk geçiş sırası korunur.</strong> <C>cat</C>, <C>hat</C>,{" "}
            <C>cats</C> ve <C>42</C> ikişer kez geçer ve ilk geçtikleri sırayla listelenir.
          </Item>
          <Item>
            <strong>Kök bulma (stemming) yapılmaz.</strong> <C>cat</C>, <C>cats</C> ve{" "}
            <C>cat&apos;s</C> üç farklı kelimedir; <C>hat</C> ve <C>hats</C> da öyle.
          </Item>
          <Item>
            <strong>Sayılar kelime sayılır</strong>, bu yüzden <C>42</C> listede yer alır. Minimum
            kelime uzunluğu&apos;nu 4&apos;e çıkarırsanız yalnızca <C>cats</C> (2),{" "}
            <C>cat&apos;s</C>, <C>cat-lovers</C>, <C>rule</C> ve <C>hats</C> kalır: 6 kelime, 5
            benzersiz.
          </Item>
        </List>
      </Section>

      <Section title="Kelimeler nasıl ayrılır">
        <P>
          Kelimeler, tarayıcıların çift tıklamada bir kelimeyi seçerken kullandığı kurallarla aynı
          olan Unicode kelime bölütlemesiyle bulunur. Her alfabedeki harfler ve rakamlar bir
          kelimeye aittir, geri kalanı ayırıcıdır. Sonuç olarak:
        </P>
        <List>
          <Item>
            Kısaltmalar ve iyelik biçimleri bütün kalır: <C>cat&apos;s</C>, <C>don&apos;t</C>.
          </Item>
          <Item>
            Tireli bileşik kelimeler bütün kalır: <C>Cat-lovers</C> tek bir kelimedir ve{" "}
            <C>cat-lovers</C> olarak listelenir.
          </Item>
          <Item>
            Virgül, nokta, iki nokta ve çift tırnak gibi noktalama işaretleri hiçbir zaman bir
            kelimeye yapışmaz.
          </Item>
          <Item>
            <strong>Aksanlı harfler ve diğer alfabeler kelimenin parçasıdır.</strong>{" "}
            <C>Café naïve résumé café</C>; <C>café</C> (2), <C>naïve</C> ve <C>résumé</C> verir,{" "}
            <C>Привет мир, привет</C> ise <C>привет</C> (2) ve <C>мир</C> verir. Ayrı bir
            birleştirici işaret olarak yazılmış bir aksan, önceden birleştirilmiş harfle aynı
            kelime sayılır.
          </Item>
        </List>
      </Section>

      <Section title="Durak kelimeleri ve harf büyüklüğü">
        <P>
          Durak kelimeleri; artikeller, zamirler, edatlar ve yardımcı fiiller gibi kısa ve sık
          geçen kelimelerdir (<C>the</C>, <C>and</C>, <C>is</C>, <C>of</C>, <C>you</C>,{" "}
          <C>would</C>). Bunları filtrelemek bir metnin konu kelimelerini en üste çıkarır; anahtar
          kelime kontrolleri ve içerik analizi için genellikle istediğiniz de budur. Liste
          yalnızca İngilizcedir.
        </P>
        <P>
          Durak kelimeleri, <strong>Büyük/küçük harf duyarlı</strong> açıkken bile harf
          büyüklüğüne bakılmadan eşleştirilir; bu yüzden cümle başındaki büyük harfli bir{" "}
          <C>The</C> da <C>the</C> gibi filtrelenir. Yukarıdaki örnekte büyük/küçük harf duyarlı
          mod yine 16 kelime, 12 benzersiz sayar; tek fark <C>Cat-lovers</C> kelimesinin büyük
          harfini korumasıdır. Adları ya da kısaltmaları sıradan kelimelerden ayırmanız
          gerektiğinde büyük/küçük harf duyarlılığını açın.
        </P>
      </Section>

      <Section title="Ne için kullanılır">
        <List>
          <Item>Bir taslakta, bir README&apos;de ya da sürüm notlarında aşırı kullanılan kelimeleri fark etmek.</Item>
          <Item>Bir açılış sayfasının ya da makalenin gerçekte hangi terimleri öne çıkardığını kontrol etmek.</Item>
          <Item>
            Yapıştırılmış bir sütundaki durum kodları, etiketler ya da event adları gibi en yaygın
            değerleri bulmak.
          </Item>
        </List>
        <P>
          Her şey siz yazarken tarayıcınızda çalışır; metin hiçbir yere gönderilmez ve saklanmaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Karakter, kelime, cümle ve satır sayıları için{" "}
            <ToolLink id="text-analyzer" locale="tr">metin analizcisi</ToolLink>.
          </Item>
          <Item>
            Bir listenin birbirinden farklı değerlerini almak için{" "}
            <ToolLink id="remove-duplicates" locale="tr">yinelenen satırları kaldırın</ToolLink>.
          </Item>
          <Item>
            <ToolLink id="line-sorter" locale="tr">Satırları A&apos;dan Z&apos;ye ya da Z&apos;den
            A&apos;ya sıralayın</ToolLink>.
          </Item>
          <Item>
            Harf büyüklüğü tutarlı bir metin üzerinde büyük/küçük harfe duyarlı sayım istiyorsanız
            saymadan önce{" "}
            <ToolLink id="case-converter" locale="tr">metnin yazım biçimini dönüştürün</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Her kelimenin kaç kez geçtiğini nasıl sayarım?",
      answer:
        "Metni girdi alanına yapıştırın. Araç her kelimeyi sayısı ve toplamdaki yüzdesiyle, en sık geçenden başlayarak listeler ve siz yazarken güncellenir.",
    },
    {
      question: "Durak kelimeleri nedir?",
      answer:
        "Durak kelimeleri the, and, is ve of gibi çok yaygın kelimelerdir. Yaygın kelimeleri yoksay seçeneği açıkken 119 İngilizce durak kelimesi sayılardan ve yüzdelerden çıkarılır, böylece anlamlı kelimeler öne çıkar.",
    },
    {
      question: "cat ve cats aynı kelime olarak mı sayılır?",
      answer:
        "Hayır. Araç kelimelerin kökünü bulmaz; bu yüzden tekil ve çoğul biçimler, cat's gibi iyelik biçimleri ve diğer varyantlar ayrı sayılır.",
    },
    {
      question: "Kelime sayacı aksanlı harflerle çalışır mı?",
      answer:
        "Evet. Kelimeler Unicode kelime bölütlemesiyle bulunur; bu yüzden café, naïve ve Kiril, Yunan ya da diğer alfabelerdeki kelimeler bütün olarak sayılır. Durak kelimesi listesi yalnızca İngilizcedir.",
    },
  ],
};
