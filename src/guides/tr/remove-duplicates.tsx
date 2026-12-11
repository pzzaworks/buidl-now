import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Bir listeden yinelenen satırları kaldırın",
  features: [
    "Tekrarlanan satırları kaldırın ve ilk geçtiği yeri koruyun",
    "Orijinal satır sırası korunur",
    "Varsayılan olarak büyük/küçük harfe duyarsız, Büyük/küçük harf duyarlı seçeneğiyle",
    "Orijinal satır, benzersiz satır ve kaldırılan yineleme sayıları",
    "Sonucu tek tıkla kopyalayın",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Yinelenen satırları kaldırın">
        <P>
          Listenizi <strong>Girdi metni (her öğe için bir satır)</strong> alanına yapıştırın ve{" "}
          <strong>Yinelenenleri kaldır</strong> düğmesine basın. Her satır bir öğedir. Araç
          satırları yukarıdan aşağıya dolaşır, bir satırı ilk gördüğünde tutar ve sonraki tüm
          kopyalarını atar. Hiçbir şey sıralanmaz; bu yüzden sonuç, orijinal listenizin sırasını
          korur.
        </P>
        <P>
          Sonucun üstünde üç sayı görürsünüz: <strong>Orijinal satırlar</strong>,{" "}
          <strong>Benzersiz satırlar</strong> ve <strong>Kaldırılan yinelenenler</strong>.
          Temizlenmiş liste, kopyalama düğmesiyle birlikte{" "}
          <strong>Çıktı (yinelenenler kaldırıldı)</strong> alanında görünür.{" "}
          <strong>Sıfırla</strong> iki alanı da temizler.
        </P>
        <Pre label="Girdi">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="Çıktı (varsayılan, büyük/küçük harfe duyarsız)">{`
apple
banana
cherry
`}</Pre>
        <P>
          Burada sayılar 6 orijinal satır, 3 benzersiz satır ve 3 kaldırılan yineleme gösterir.
          3. satırdaki <C>Apple</C> satırının, <C>apple</C> önce geldiği için atıldığına dikkat
          edin: iki satır yalnızca harf büyüklüğünde farklıysa ilkinin yazılışı kazanır.
        </P>
      </Section>

      <Section title="Büyük/küçük harfe duyarlı ya da değil">
        <P>
          Varsayılan olarak karşılaştırma harf büyüklüğünü yok sayar; bu yüzden <C>Apple</C>,{" "}
          <C>apple</C> ve <C>APPLE</C> aynı öğe sayılır. Bunları farklı satırlar olarak ele almak
          için <strong>Büyük/küçük harf duyarlı</strong> kutusunu işaretleyin. Seçeneği
          değiştirmek mevcut sonucu temizler, bu yüzden ardından düğmeye yeniden basın.
        </P>
        <Table
          caption="Aynı girdi, Büyük/küçük harf duyarlı açıkken ve kapalıyken"
          head={["Mod", "Çıktı", "Orijinal", "Benzersiz", "Kaldırılan"]}
          rows={[
            ["Varsayılan", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["Büyük/küçük harf duyarlı", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          Harf büyüklüğünü yok saymak için karşılaştırmadan önce her satıra JavaScript&apos;in{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>{" "}
          fonksiyonu uygulanır. Bu tam Unicode case folding değil, basit bir küçük harf
          eşlemesidir; bu yüzden insanların eşit gördüğü birkaç çift ayrı kalır: <C>Straße</C> ve{" "}
          <C>STRASSE</C> iki farklı satırdır, Türkçedeki <C>İstanbul</C> ve <C>istanbul</C> da
          öyle.
        </P>
      </Section>

      <Section title="Ne yineleme sayılır">
        <P>
          Harf büyüklüğü seçeneği dışında iki satırın karakteri karakterine eşleşmesi gerekir. En
          sık karşılaşılan sürpriz boşluklardır:
        </P>
        <List>
          <Item>
            <strong>Sondaki ve baştaki boşluklar sayılır.</strong> <C>apple</C>,{" "}
            <C>{"apple "}</C> (sonda boşlukla) ve <C>{" apple"}</C> (başta boşlukla) üç farklı
            satırdır, bu yüzden hiçbir şey kaldırılmaz. Önce listeyi{" "}
            <ToolLink id="whitespace-remover" locale="tr">boşluk kaldırıcı</ToolLink> ile temizleyip
            Satırları kırp düğmesine basın, ardından yinelenenleri kaldırın.
          </Item>
          <Item>
            <strong>Boş satırlar da satırdır.</strong> İlk boş satır tutulur, sonraki boş satırlar
            diğer her tekrar gibi kaldırılır. <C>a</C>, boş, <C>b</C>, boş, <C>c</C> girdisi{" "}
            <C>a</C>, boş, <C>b</C>, <C>c</C> sonucunu verir: 5 orijinal satır, 4 benzersiz, 1
            kaldırılan.
          </Item>
          <Item>
            <strong>Yalnızca satırların tamamı karşılaştırılır.</strong> Bir satırın içindeki
            virgüller, sekmeler ve diğer ayırıcılar satırın parçasıdır. Virgülle ayrılmış bir
            listedeki yinelemeleri temizlemek için önce her öğeyi ayrı bir satıra koyun.
          </Item>
        </List>
      </Section>

      <Section title="Aynı iş kodda">
        <P>
          Liste bir dosyada ya da bir betikteyse, şunlar bu araç gibi ilk geçtiği yeri ve
          orijinal sırayı korur:
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C> da yinelenenleri kaldırır ama satırları ayrıca sıralar; <C>uniq</C> ise
          tek başına yalnızca yan yana duran tekrarları kaldırır.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Satırlar tarayıcınızda karşılaştırılır. Araç metninizle hiçbir ağ isteği yapmaz ve onu
          saklamaz; bu yüzden yüklemek istemeyeceğiniz e-posta listeleri, cüzdan adresi listeleri
          ya da log satırları için uygundur.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Liste benzersiz hale geldikten sonra{" "}
            <ToolLink id="line-sorter" locale="tr">satırları A&apos;dan Z&apos;ye ya da Z&apos;den
            A&apos;ya sıralayın</ToolLink>.
          </Item>
          <Item>
            Bir listede olup diğerinde olmayan öğeleri bulmak için{" "}
            <ToolLink id="list-comparer" locale="tr">iki listeyi karşılaştırın</ToolLink>.
          </Item>
          <Item>
            Yalnızca tekrarları kaldırmak değil, her öğenin ne sıklıkla tekrarlandığını da bilmek
            istediğinizde{" "}
            <ToolLink id="word-frequency" locale="tr">kelime frekansını sayın</ToolLink>.
          </Item>
          <Item>
            Neyin değiştiğini görmek için{" "}
            <ToolLink id="text-comparer" locale="tr">iki metni</ToolLink> satır satır
            karşılaştırın.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir listeden yinelenen satırları nasıl kaldırırım?",
      answer:
        "Listeyi her satıra bir öğe gelecek şekilde yapıştırın ve Yinelenenleri kaldır düğmesine basın. Araç her satırın ilk geçtiği yeri tutar, sonraki kopyaları kaldırır ve orijinal sırayı korur.",
    },
    {
      question: "Karşılaştırma büyük/küçük harfe duyarlı mı?",
      answer:
        "Varsayılan olarak değil: Apple ve apple aynı satır sayılır ve ilk yazılış tutulur. Yalnızca harf büyüklüğünde farklı olan satırları farklı öğeler olarak ele almak için Büyük/küçük harf duyarlı kutusunu işaretleyin.",
    },
    {
      question: "Bazı yinelemeler neden kaldırılmıyor?",
      answer:
        "Satırların karakteri karakterine eşleşmesi gerekir; bu yüzden sondaki ya da baştaki bir boşluk iki satırı farklı kılar. Önce satırları bir boşluk kaldırıcıyla kırpın, ardından yinelenenleri yeniden kaldırın.",
    },
    {
      question: "Yinelenenleri kaldırmak satırlarımın sırasını değiştirir mi?",
      answer:
        "Hayır. Satırlar orijinal sıralarında kalır ve yalnızca sonraki tekrarlar kaldırılır. Sıralı olması gerekiyorsa sonucu ayrıca sıralayın.",
    },
  ],
};
