import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Liste karşılaştırma: iki liste arasındaki farkları bulun",
  features: [
    "Yalnızca liste 1'de, yalnızca liste 2'de ve her iki listede de bulunan öğeler",
    "Her satırda bir öğe; baştaki ve sondaki boşluklar kırpılır, boş satırlar yok sayılır",
    "Yinelenen öğeler her sonuçta bir kez listelenir",
    "Her sonuç için öğe sayısı",
    "Her sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="İki listeyi karşılaştırın">
        <P>
          Bir listeyi <strong>Liste 1</strong>, diğerini <strong>Liste 2</strong> alanına her
          satırda bir öğe olacak şekilde yapıştırın ve <strong>Listeleri karşılaştır</strong>{" "}
          düğmesine basın. Her biri öğe sayısı ve kopyalama düğmesiyle birlikte üç sonuç alırsınız:{" "}
          <strong>Yalnızca Liste 1&apos;de</strong>, <strong>Yalnızca Liste 2&apos;de</strong> ve{" "}
          <strong>Her İki Listede de</strong>.
        </P>
        <P>Kurallar basit ve kesindir:</P>
        <List>
          <Item>Her satır bir öğedir. Satırın başındaki ve sonundaki boşluklar ve sekmeler kırpılır.</Item>
          <Item>Boş satırlar yok sayılır.</Item>
          <Item>
            Eşleştirme birebir ve büyük küçük harfe duyarlıdır: <C>Bob@example.com</C> ve{" "}
            <C>bob@example.com</C> farklı öğelerdir.
          </Item>
          <Item>
            Yinelenen öğeler sonuçlardan çıkarılır. Her sonuç bir öğeyi, kendi listesinde ilk
            göründüğü sırayla bir kez listeler (Her İki Listede de, liste 1&apos;in sırasını izler).
          </Item>
        </List>
        <P>
          Karşılaştırma tarayıcınızda çalışır; araç listelerinizi göndermez ya da saklamaz.
        </P>
      </Section>

      <Section title="3 adımda iki liste nasıl karşılaştırılır?">
        <List ordered>
          <Item>İlk listeyi her satırda bir öğe olacak şekilde Liste 1&apos;e yapıştırın.</Item>
          <Item>İkinci listeyi Liste 2&apos;ye yapıştırın.</Item>
          <Item>
            <strong>Listeleri karşılaştır</strong> düğmesine basın, ardından ihtiyacınız olan
            sonucu başlığının yanındaki kopyalama simgesiyle kopyalayın.{" "}
            <strong>Sıfırla</strong> iki listeyi de temizler.
          </Item>
        </List>
      </Section>

      <Section title="Yalnızca liste 1'de, yalnızca liste 2'de, her ikisinde de">
        <P>
          Üç sonuç temel küme işlemleridir. A liste 1, B liste 2 ise{" "}
          <strong>Yalnızca Liste 1&apos;de</strong> A eksi B farkı,{" "}
          <strong>Yalnızca Liste 2&apos;de</strong> B eksi A farkı,{" "}
          <strong>Her İki Listede de</strong> ise A ile B&apos;nin kesişimidir. İki
          &quot;yalnızca&quot; sonucu birlikte simetrik farkı oluşturur: listelerden tam olarak
          birinde bulunan her öğe.
        </P>
        <Pre label="Örnek">{`
Liste 1: apple, banana, orange   (her satırda bir öğe)
Liste 2: banana, grape, orange

Yalnızca Liste 1'de (1): apple
Yalnızca Liste 2'de (1): grape
Her İki Listede de (2):  banana, orange
`}</Pre>
        <P>
          Bir Venn şemasında <C>apple</C> yalnızca sol dairede, <C>grape</C> yalnızca sağ dairede,{" "}
          <C>banana</C> ve <C>orange</C> ise kesişim alanında yer alır.
        </P>
      </Section>

      <Section title="Yaygın kullanımlar">
        <P>
          Tipik işler: hangi bülten abonelerinin bir CRM dışa aktarımında eksik olduğunu, hangi
          SKU&apos;ların depo raporunda olup mağazada olmadığını ya da iki dışa aktarım arasında
          hangi kullanıcı adlarının bir gruba katıldığını veya ayrıldığını bulmak. İşte her zamanki
          karmaşayı (fazladan bir boşluk, bir tekrar ve farklı harf büyüklüğü) içeren bir e-posta
          listesi:
        </P>
        <Pre label="E-posta listeleri">{`
Liste 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

Liste 2:
bob@example.com
carol@example.com
dave@example.com

Yalnızca Liste 1'de (2): alice@example.com, Bob@example.com
Yalnızca Liste 2'de (2): bob@example.com, dave@example.com
Her İki Listede de (1):  carol@example.com
`}</Pre>
        <P>
          <C>alice@example.com</C> öğesinin girintili tekrarı kırpılır ve bir kez listelenir, ama{" "}
          <C>Bob@example.com</C> ile <C>bob@example.com</C> harf büyüklüğü farklı olduğu için
          eşleşmez. Bunu nasıl düzelteceğinizi aşağıdaki ipuçlarında bulabilirsiniz.
        </P>
        <SubSection title="Excel ya da Google Sheets sütunlarını karşılaştırmak">
          <P>
            Elektronik tablonuzda bir sütunu seçin, kopyalayın ve Liste 1&apos;e yapıştırın; Liste
            2 için diğer sütunla aynısını yapın. Her hücre kendi satırına gelir ve her satır
            kırpıldığı için Windows satır sonları da sorun çıkarmaz. Her seferinde tek bir sütun
            kopyalayın: birkaç sütun kopyalarsanız her satır, hücreler arasında sekmelerle tek bir
            satır olarak yapıştırılır ve satırın tamamı tek bir öğe olur.
          </P>
        </SubSection>
        <SubSection title="Cüzdan adresi listelerini karşılaştırmak">
          <P>
            Bir izin listesini (allowlist) token sahipleriyle ya da airdrop talep edenlerle
            karşılaştırmak da aynı şekilde çalışır, ama bir püf noktası var. Ethereum adresleri
            çoğu zaman büyük küçük harf karışık{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55 checksum</Ext> biçiminde
            yazılırken birçok dışa aktarım küçük harf kullanır.{" "}
            <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> ve küçük harfli biçimi aynı adrestir
            ama farklı metinlerdir; bu yüzden eşleşmezler. Önce iki listeyi de{" "}
            <ToolLink id="case-converter" locale="tr">
              yazım biçimi dönüştürücüyle
            </ToolLink>{" "}
            küçük harfe çevirin. Tek bir adresin checksum&apos;lı biçimini kontrol etmek ya da
            üretmek için{" "}
            <ToolLink id="address-checksum" locale="tr">
              adres checksum aracını
            </ToolLink>{" "}
            kullanın.
          </P>
        </SubSection>
      </Section>

      <Section title="Temiz sonuçlar için ipuçları">
        <Table
          caption="Yaygın sorunlar ve çözümleri"
          head={["Sorun", "Çözüm"]}
          rows={[
            [
              "Harf büyüklüğü farklı olan aynı öğe",
              <>
                Önce iki listenin de{" "}
                <ToolLink id="case-converter" locale="tr">
                  harf büyüklüğünü normalleştirin
                </ToolLink>
              </>,
            ],
            [
              "Tek satırda virgülle ayrılmış liste",
              "Önce editörünüzde her virgülü bir satır sonuyla değiştirin; satırın tamamı tek bir öğe sayılır",
            ],
            [
              "Sonuçların alfabetik sırada olması gerekiyor",
              <>
                Sonucu{" "}
                <ToolLink id="line-sorter" locale="tr">
                  satır sıralayıcıya
                </ToolLink>{" "}
                yapıştırın
              </>,
            ],
            [
              "Tek bir liste içindeki yinelenen öğeler",
              <>
                Sonuçlardaki tekrarlar zaten ayıklanmıştır; tek bir listeyi temizlemek için{" "}
                <ToolLink id="remove-duplicates" locale="tr">
                  yinelenenleri kaldır
                </ToolLink>{" "}
                aracını kullanın
              </>,
            ],
          ]}
        />
        <P>
          Yalnızca satırın uçlarındaki boşluklar kırpılır. Bir öğenin içindeki boşluklar yine
          sayılır; bu yüzden iki boşluklu <C>New  York</C>, <C>New York</C> ile eşleşmez.
        </P>
      </Section>

      <Section title="Liste karşılaştırma ve metin karşılaştırma">
        <P>
          Liste karşılaştırma sırayı ve konumu yok sayar: yalnızca bir öğenin diğer listede olup
          olmadığına bakar. E-postalar, ID&apos;ler ya da adresler gibi şey kümeleri için
          istediğiniz budur. Sıra önemli olduğunda, örneğin bir belgenin, bir sözleşmenin ya da bir
          yapılandırma dosyasının iki sürümünde,{" "}
          <ToolLink id="text-comparer" locale="tr">
            sıranın önemli olduğu metinleri karşılaştırma aracını
          </ToolLink>{" "}
          kullanın; eklenen ve silinen kelimeleri ya da karakterleri yerinde vurgular.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "İki listeyi nasıl karşılaştırır ve farkları bulurum?",
      answer:
        "Her listeyi kendi kutusuna her satırda bir öğe olacak şekilde yapıştırın ve Listeleri karşılaştır düğmesine basın. Yalnızca Liste 1'de ve Yalnızca Liste 2'de, diğer listede eksik olan öğeleri her biri bir sayı ve kopyalama düğmesiyle gösterir.",
    },
    {
      question: "Her iki listede de bulunan öğeleri nasıl bulurum?",
      answer:
        "Listeleri karşılaştır düğmesine bastıktan sonra Her İki Listede de sonucu, iki listede de görünen her öğeyi liste 1'in sırasıyla birer kez gösterir. Bu, iki listenin kesişimidir.",
    },
    {
      question: "Karşılaştırma büyük küçük harfe duyarlı mı?",
      answer:
        "Evet. Öğeler birebir eşleşmelidir; bu yüzden Apple ve apple farklıdır. Harf büyüklüğünün önemli olmaması gerekiyorsa önce iki listeyi yazım biçimi dönüştürücüyle aynı biçime çevirin.",
    },
    {
      question: "Virgülle ayrılmış listeleri karşılaştırabilir miyim?",
      answer:
        "Doğrudan değil: her satır bir öğedir, bu yüzden virgülle ayrılmış bir satır tek bir öğe olarak ele alınır. Önce virgülleri satır sonlarıyla değiştirin, örneğin editörünüzdeki bul ve değiştir özelliğiyle.",
    },
    {
      question: "İki Excel sütununu çevrimiçi nasıl karşılaştırırım?",
      answer:
        "Excel ya da Google Sheets'ten bir sütunu kopyalayıp Liste 1'e yapıştırın, ardından diğer sütunu Liste 2'ye yapıştırın ve Listeleri karşılaştır düğmesine basın. Her hücre bir satır olur; her seferinde tek bir sütun kopyalayın, çünkü çok sütunlu bir satır tek bir öğe olarak ele alınır.",
    },
    {
      question: "Yinelenen öğeler kaldırılıyor mu?",
      answer:
        "Evet, sonuçlarda. Bir öğe bir listede birkaç kez geçiyorsa ait olduğu sonuçta bir kez listelenir. Girdiniz değiştirilmez.",
    },
  ],
};
