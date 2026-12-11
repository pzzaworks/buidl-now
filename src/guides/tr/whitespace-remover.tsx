import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "Boşluk kaldırıcı: boşlukları kırpın, daraltın ya da silin",
  features: [
    "Her satırın başındaki ve sonundaki boşlukları kırpar",
    "Sekmeler ve satır sonları dahil tüm boşlukları kaldırır",
    "Normalleştirme: art arda gelen boşlukları daraltır ve boş satırları atar",
    "Sekmeleri ve bölünemez boşlukları işler",
    "Sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Boşlukları temizlemenin üç yolu">
        <P>
          Metninizi <strong>Girdi metni</strong> alanına yapıştırın ve üç düğmeden birine basın.
          Her biri orijinal girdinizden başlar; bu yüzden onları art arda deneyip
          karşılaştırabilirsiniz. Sonuç, kopyalama düğmesiyle birlikte <strong>Çıktı</strong>{" "}
          alanında görünür; <strong>Sıfırla</strong> her şeyi temizler.
        </P>
        <Table
          caption="Her düğme ne yapar"
          head={["Düğme", "Neyi değiştirir", "Neyi korur"]}
          rows={[
            [
              <strong key="b">Satırları kırp</strong>,
              "Her satırın başındaki ve sonundaki boşlukları ve sekmeleri kaldırır",
              "Satır sonlarını, boş satırları ve satır içindeki boşlukları",
            ],
            [
              <strong key="b">Tümünü kaldır</strong>,
              "Tüm boşluk karakterlerini siler: boşluklar, sekmeler ve satır sonları",
              "Yalnızca görünür karakterleri, bitişik olarak",
            ],
            [
              <strong key="b">Normalleştir</strong>,
              "Her satırı kırpar, art arda gelen boşlukları tek bir boşluğa dönüştürür ve boş satırları kaldırır",
              "Boş olmayan her girdi satırı için tek boşluklu bir satır",
            ],
          ]}
        />
      </Section>

      <Section title="Her mod için bir örnek">
        <P>
          Aşağıdaki girdide kelimeler arasında dört boşluk, sondaki boşluklar, boş bir satır ve
          üçüncü satırın başında ve ortasında birer sekme var. Görünmez karakterleri görünür kılmak
          için <C>·</C> bir boşluğu, <C>→</C> ise bir sekmeyi işaretler:
        </P>
        <Pre label="Girdi">{visible(whitespaceExample.input)}</Pre>
        <Pre label="Satırları kırp">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="Tümünü kaldır">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="Normalleştir">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          Satırları kırp, dört boşluğa ve içteki sekmeye dokunmadı ve boş satırı korudu.
          Normalleştir ikisini de tek bir boşlukla değiştirdi ve boş satırı attı. Tümünü kaldır
          ise her şeyi tek bir kelimede birleştirdi.
        </P>
      </Section>

      <Section title="Hangi karakterler boşluk sayılır">
        <P>
          Araç JavaScript&apos;in kendi tanımını kullanır: satır uçları için <C>trim()</C>, geri
          kalan her şey için <C>\s</C> düzenli ifade sınıfı. İkisi de boşluk, sekme, satır besleme
          (line feed), satır başı (carriage return), sayfa besleme (form feed), dikey sekme,
          bölünemez boşluk (U+00A0) ve diğer Unicode boşluk ayırıcılarını kapsar. Tam liste{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">ECMAScript white space tablosunda</Ext>{" "}
          ve{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            MDN&apos;in karakter sınıfları sayfasında
          </Ext>{" "}
          yer alır.
        </P>
        <P>
          Bölünemez boşluklar, bir web sayfasından ya da bir kelime işlemciden kopyalanan metnin
          eşleşmemesinin yaygın bir nedenidir: normal boşluk gibi görünürler ama farklı bir
          karakterdirler. Üç mod da onları boşluk olarak ele alır; bu yüzden Normalleştir art arda
          gelen iki bölünemez boşluğu tek bir düz boşluğa dönüştürür.
        </P>
        <P>
          Sıfır genişlikli boşluk (U+200B) JavaScript&apos;te boşluk <strong>sayılmaz</strong> ve
          hiçbir mod onu kaldırmaz. Bir değer temizlendikten sonra hâlâ eşleşmiyorsa, bunun gibi
          görünmez bir karakter olası bir nedendir;{" "}
          <ToolLink id="unicode-escape" locale="tr">Unicode escape aracı</ToolLink> onu{" "}
          <C>{"​"}</C> olarak görünür kılar.
        </P>
      </Section>

      <Section title="Hangisi ne zaman kullanılır">
        <List>
          <Item>
            Satır yapısının tam olarak olduğu gibi kalması gerektiğinde, istenmeyen girinti ya da
            sondaki boşluklarla kopyalanmış listeler ve yapılandırma değerleri için{" "}
            <strong>Satırları kırp</strong>.
          </Item>
          <Item>
            Düz yazı ve kopyalanmış paragraflar için <strong>Normalleştir</strong>: çift
            boşluklar, sekmeler ve boş satırlar gider, ama kelimeler ayrı kalır.
          </Item>
          <Item>
            Hex bir string, bir Base64 bloğu ya da satırlara bölünmüş bir cüzdan adresi gibi asla
            boşluk içermemesi gereken değerler için <strong>Tümünü kaldır</strong>. Cümlelerde
            kullanmayın, çünkü kelimeler birbirine yapışır.
          </Item>
        </List>
        <P>
          Modların hiçbiri kod girintisini akıllıca ele almaz: Normalleştir ve Satırları kırp
          baştaki girintiyi kaldırır, bu da Python ya da YAML&apos;ı bozar. Kod için bunun yerine
          bir biçimlendirici kullanın.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Üç işlemin hepsi tarayıcınızda çalışır. Araç metninizle hiçbir ağ isteği yapmaz ve onu
          saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Kırptıktan sonra{" "}
            <ToolLink id="remove-duplicates" locale="tr">yinelenen satırları kaldırın</ToolLink>;
            böylece yalnızca sondaki bir boşlukla farklılaşan satırlar teke iner.
          </Item>
          <Item>
            Temizlemeden önce ve sonra{" "}
            <ToolLink id="text-analyzer" locale="tr">karakterleri ve kelimeleri sayın</ToolLink>.
          </Item>
          <Item>
            Boşlukları da değiştiren{" "}
            <ToolLink id="slug-generator" locale="tr">bir başlığı URL slug&apos;ına dönüştürün</ToolLink>
            .
          </Item>
          <Item>
            Temizlenen metnin{" "}
            <ToolLink id="case-converter" locale="tr">harf büyüklüğünü değiştirin</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Kelimeler arasındaki fazla boşlukları nasıl kaldırırım?",
      answer:
        "Metni yapıştırın ve Normalleştir düğmesine basın. Art arda gelen her boşluk ya da sekme dizisi tek bir boşluğa dönüşür, her satır kırpılır ve boş satırlar kaldırılır.",
    },
    {
      question: "Satır sonları dahil tüm boşlukları nasıl kaldırırım?",
      answer:
        "Tümünü kaldır düğmesine basın. Boşluklar, sekmeler, satır sonları ve bölünemez boşluklar dahil tüm boşluk karakterlerini siler ve geri kalanı tek bir satırda birleştirir.",
    },
    {
      question: "Satırları kırp boş satırları kaldırır mı?",
      answer:
        "Hayır. Satırları kırp yalnızca her satırın başındaki ve sonundaki boşlukları kaldırır ve boş satırları korur. Boş satırları Normalleştir kaldırır.",
    },
    {
      question: "Metnim temizlendikten sonra neden hâlâ görünmez bir karakter içeriyor?",
      answer:
        "Büyük olasılıkla bir sıfır genişlikli boşluk (U+200B) ya da benzer bir biçim karakteridir. JavaScript bunları boşluk saymaz, bu yüzden modların hiçbiri onları kaldırmaz.",
    },
  ],
};
