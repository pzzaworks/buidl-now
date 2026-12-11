import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Metin analizcisi: kelime sayısı, karakter sayısı ve okuma süresi",
  features: [
    "Boşluklu ve boşluksuz karakter sayısı",
    "Satır ve paragraf sayısı",
    "Toplam ve benzersiz kelime sayısı",
    "Ortalama kelime uzunluğu ve ortalama cümle uzunluğu",
    "Tür-belirteç oranı (kelime çeşitliliği)",
    "Aksanlı harfler ve boşluksuz metinler dahil her dildeki kelimeleri sayar",
    "En uzun ve en kısa kelime",
    "Dakikada 200 kelimeye göre okuma süresi",
    "En sık görülen 15 harf ve rakamın frekansları",
    "Siz yazdıkça, tarayıcınızda güncellenir",
  ],
  body: (
    <>
      <Section title="Bir metni analiz edin">
        <P>
          <strong>Analiz edilecek metni girin</strong> alanına yazın veya yapıştırın. İstatistikler,
          alanda herhangi bir metin olduğu anda kutunun altında görünür ve her tuş vuruşunda
          güncellenir; basılacak bir düğme yoktur. Üç blokta gruplanırlar:
        </P>
        <List>
          <Item>
            <strong>Temel sayımlar</strong>: Karakterler, Karakterler (boşluksuz), Satırlar ve
            Paragraflar.
          </Item>
          <Item>
            <strong>Kelime istatistikleri</strong>: Toplam kelime, Benzersiz kelime, Ortalama
            kelime uzunluğu, Tür-belirteç oranı, En uzun kelime, En kısa kelime, Ortalama cümle
            uzunluğu ve Okuma süresi.
          </Item>
          <Item>
            <strong>Karakter frekans dağılımı</strong>: her biri bir çubuk, sayısı ve tüm harf ve
            rakamlar içindeki payıyla birlikte en yaygın 15 harf ve rakam.
          </Item>
        </List>
        <P>İki paragraflık kısa bir metin için aracın bildirdikleri şunlardır:</P>
        <Pre label="Analiz edilecek metni girin">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="Örnek metnin istatistikleri"
          head={["Metrik", "Değer"]}
          rows={[
            ["Karakterler", "81"],
            ["Karakterler (boşluksuz)", "66"],
            ["Satırlar", "3"],
            ["Paragraflar", "2"],
            ["Toplam kelime", "15"],
            ["Benzersiz kelime", "12"],
            ["Ortalama kelime uzunluğu", "4.20"],
            ["Tür-belirteç oranı", "80.0%"],
            ["En uzun kelime", "paragraph (9 karakter)"],
            ["En kısa kelime", "a (1 karakter)"],
            ["Ortalama cümle uzunluğu", "5.0 kelime"],
            ["Okuma süresi", "1 dakika"],
            ["En sık harfler", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="Her sayı nasıl hesaplanır">
        <Table
          caption="Sayım kuralları"
          head={["Metrik", "Kural"]}
          rows={[
            ["Karakterler", "Boşluklar ve satır sonları dahil, gördüğünüz haliyle her karakter; bir emoji 1 sayılır"],
            ["Karakterler (boşluksuz)", "Boşluklar, sekmeler ve satır sonları çıkarılmış karakterler"],
            ["Satırlar", "Satır sonu sayısı artı bir; bu yüzden sondaki bir satır sonu boş bir satır ekler"],
            ["Paragraflar", "En az bir boş satırla ayrılmış bloklar"],
            ["Kelimeler", "Unicode kelime bölütleme: her yazı sistemindeki harfler ve rakamlar; kesme işaretleri, kısa çizgiler ve ondalık noktalar kelimenin içinde kalır"],
            ["Benzersiz kelime", "Harf büyüklüğü yok sayılarak farklı kelimeler: The ve the tek kelimedir"],
            ["Cümleler", "Unicode cümle bölütleme; bu yüzden 3.14, e.g. ve Mr. ile Dr. gibi unvanlar cümleyi bitirmez"],
            ["Okuma süresi", "Toplam kelime sayısının 200'e bölümü, tam dakikaya yukarı yuvarlanır"],
            ["Karakter frekansı", "Her yazı sistemindeki harfler ve rakamlar, harf büyüklüğü birleştirilmiş, ilk 15"],
          ]}
        />
        <P>
          <strong>Tür-belirteç oranı</strong>, benzersiz kelime (tür) sayısının toplam kelime
          (belirteç) sayısına bölümünün yüzde olarak ifadesidir. Basit bir{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">sözcüksel çeşitlilik</Ext>{" "}
          ölçüsüdür ve içerik kelimelerini (isimler, fiiller, sıfatlar) tüm kelimelerle
          karşılaştıran{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">sözcüksel yoğunlukla</Ext> aynı
          şey değildir. Metin uzadıkça oran düşer, çünkü yaygın kelimeler tekrar eder: aynı
          kelimenin 201 kopyası %0,5 verir. Bu oranı yalnızca benzer uzunluktaki metinler arasında
          karşılaştırın.
        </P>
      </Section>

      <Section title="Her dilde kelimeler, cümleler ve karakterler">
        <P>
          Kelimeler ve cümleler, tarayıcıların kelime seçimi ve satır kaydırma için kullandığı{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode metin bölütleme</Ext>{" "}
          kurallarıyla,{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          aracılığıyla bulunur. Karakterler de aynı şekilde, okuyucunun gördüğü karakterler olarak
          sayılır. Bazı örnekler:
        </P>
        <Table
          caption="Yaygın girdiler nasıl sayılır"
          head={["Girdi", "Sonuç", "Neden"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "Toplam kelime 2, En uzun kelime e-mail", "Bir kelimenin içindeki kesme işaretleri ve kısa çizgiler onu bütün tutar"],
            [<C key="i">café</C>, "Toplam kelime 1, En uzun kelime café (4 karakter)", "Aksanlı harfler, hazır birleşik ya da birleştirici aksanla yazılmış olsun, harftir"],
            [<C key="i">Привет мир</C>, "Toplam kelime 2, Okuma süresi 1 dakika", "Her yazı sistemi sayılır"],
            [<C key="i">你好世界，我是学生</C>, "Toplam kelime 4", "Çince, Japonca ve Tayca boşluk olmadan kelimelere ayrılır"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "Toplam kelime 5, Ortalama cümle uzunluğu 5.0 kelime", "Ondalık nokta veya kısaltma cümleyi bitirmez"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "Toplam kelime 7, Ortalama cümle uzunluğu 3.5 kelime", "Mr. ve Dr. gibi unvanlar cümleyi bitirmez"],
            [<C key="i">😀 👍🏽</C>, "Karakterler 3, Karakterler (boşluksuz) 2", "Ten rengiyle birlikte olsa bile bir emoji tek karakterdir"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "Satırlar 3", "Sondaki satır sonu üçüncü bir satır başlatır"],
          ]}
        />
        <P>
          Karakterler ekranda göründükleri gibi sayıldığından, sayılar JavaScript&apos;in{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>{" "}
          değerinden veya HTML <C>maxlength</C> sınırından düşük olabilir; bunlar bir emojinin 2
          veya daha fazla yer kapladığı UTF-16 kod birimlerini sayar. Cümle algılama yaygın
          İngilizce kısaltmaları tanır; büyük harfle devam eden alışılmadık bir kısaltma yine de
          yeni bir cümle başlatabilir.
        </P>
      </Section>

      <Section title="Okuma süresi">
        <P>
          Okuma süresi dakikada 200 kelime varsayar ve her zaman yukarı yuvarlar; bu yüzden 1 ile
          200 arası kelime <strong>1 dakika</strong>, 201 kelime ise <strong>2 dakika</strong>{" "}
          gösterir. Sayılabilir kelime içermeyen metin <strong>0 dakika</strong> gösterir.
          İngilizce okuyan yetişkinler kurgu dışı metinleri genellikle dakikada 200 kelimeden biraz
          daha hızlı okur; bu yüzden bu rakamı bir ölçüm olarak değil, bir blog yazısı veya README
          için temkinli bir tahmin olarak değerlendirin.
        </P>
      </Section>

      <Section title="İlgili metin araçları">
        <List>
          <Item>
            Her kelimenin ne sıklıkla geçtiğini gösteren tam bir tablo için{" "}
            <ToolLink id="word-frequency" locale="tr">kelime frekansı</ToolLink> aracını kullanın.
          </Item>
          <Item>
            Metni bir karakter sınırına göre kesmek için{" "}
            <ToolLink id="string-truncator" locale="tr">metin kısaltıcıyı</ToolLink> kullanın.
          </Item>
          <Item>
            Bir listeyi sıralamak veya tekrarlardan arındırmak için{" "}
            <ToolLink id="line-sorter" locale="tr">satır sıralayıcıyı</ToolLink> kullanın.
          </Item>
          <Item>
            Bir düzeni uzunluğu belli örnek metinle doldurmak için{" "}
            <ToolLink id="lorem-ipsum" locale="tr">Lorem Ipsum üreticisini</ToolLink> kullanın.
          </Item>
          <Item>
            İki taslağı karşılaştırmak için{" "}
            <ToolLink id="text-comparer" locale="tr">metin karşılaştırıcıyı</ToolLink> kullanın.
          </Item>
        </List>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Tüm sayım siz yazdıkça tarayıcınızda gerçekleşir. Araç metninizle hiçbir ağ isteği
          yapmaz ve onu saklamaz; böylece taslaklar, sözleşmeler ve dahili belgeler cihazınızda
          kalır.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir metindeki kelimeleri ve karakterleri nasıl sayarım?",
      answer:
        "Metni Analiz edilecek metni girin alanına yapıştırın. Karakterler, Karakterler (boşluksuz), Satırlar, Paragraflar ve Toplam kelime hemen kutunun altında görünür ve siz düzenledikçe güncellenir.",
    },
    {
      question: "Okuma süresi nasıl hesaplanır?",
      answer:
        "Toplam kelime sayısı dakikada 200 kelimeye bölünür ve tam dakikaya yukarı yuvarlanır; bu yüzden 1 ile 200 kelime arasındaki her metin 1 dakikada okunur.",
    },
    {
      question: "Tür-belirteç oranı nedir?",
      answer:
        "Benzersiz kelime sayısının toplam kelime sayısına bölümüdür, yüzde olarak gösterilir ve kelime çeşitliliğinin bir ölçüsüdür. Metin uzadıkça düşer, bu yüzden onu yalnızca benzer uzunluktaki metinler arasında karşılaştırın.",
    },
    {
      question: "Kelime sayım neden kelime işlemcimin saydığından farklı?",
      answer:
        "Bu araç boşluklardan bölmek yerine Unicode kelime bölütlemesini kullanır; bu yüzden tek başına duran noktalama işaretleri, tireler ve semboller kelime sayılmaz, don't ve e-mail ise birer kelime sayılır. Çince ve Japonca metinler sözlük kelimelerine ayrılır; bazı kelime işlemciler ise her karakteri bir kelime olarak sayar.",
    },
    {
      question: "Emojiler nasıl sayılır?",
      answer:
        "Her biri tek karakter olarak. Araç gördüğünüz karakterleri (grapheme kümelerini) sayar; bu yüzden bir emoji, bir bayrak ya da ten rengi olan bir emoji, JavaScript'in String length değeri onu iki veya daha fazla saysa bile bir kez sayılır.",
    },
  ],
};
