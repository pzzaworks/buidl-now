import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Metin karşılaştırma: iki metin arasındaki farkları bulun",
  features: [
    "Düz yazı, e-postalar ve sözleşmeler için kelime düzeyinde diff",
    "ID'ler, hash'ler ve tek harflik yazım hataları için karakter düzeyinde diff",
    "Eklenen metin yeşille, kaldırılan metin üstü çizili ve kırmızıyla vurgulanır",
    "Eklemeler, silmeler ve değişmeyenler için sayaçlar",
    "Tarayıcınızda çalışır, hesap gerekmez",
  ],
  body: (
    <>
      <Section title="İki metni çevrimiçi karşılaştırın">
        <P>
          Orijinal metni birinci kutuya (<strong>Orijinal metin</strong>), değiştirilmiş sürümü
          ikinci kutuya (<strong>Değiştirilmiş metin</strong>) yapıştırın,{" "}
          <strong>Kelime düzeyi</strong> veya <strong>Karakter düzeyi</strong> seçeneğini belirleyin
          ve <strong>Metinleri karşılaştır</strong> düğmesine basın. Sonuç, iki sürümü tek bir
          metinde birleştirilmiş olarak gösterir: eklenen metin yeşil, kaldırılan metin kırmızı ve
          üstü çizili, geri kalanı değişmeden. Bunun üstündeki üç sayaç eklemelerin, silmelerin ve
          değişmeyen parçaların sayısını bildirir.
        </P>
        <P>
          Ücretsizdir, hesap gerektirmez ve karşılaştırma tarayıcınızda çalışır: araç
          yapıştırdığınız metinleri göndermez veya saklamaz.
        </P>
      </Section>

      <Section title="İki metin nasıl karşılaştırılır?">
        <List ordered>
          <Item>Orijinal metni <strong>Orijinal metin</strong> alanına yapıştırın.</Item>
          <Item>Değiştirilmiş metni <strong>Değiştirilmiş metin</strong> alanına yapıştırın.</Item>
          <Item>
            <strong>Kelime düzeyi</strong> (varsayılan) veya <strong>Karakter düzeyi</strong>{" "}
            seçeneğini belirleyin.
          </Item>
          <Item>
            <strong>Metinleri karşılaştır</strong> düğmesine basın. Sonradan mod değiştirirseniz
            yeniden hesaplamak için düğmeye tekrar basın.
          </Item>
          <Item>
            <strong>Farklar</strong> kutusunu (eklenenler için yeşil, kaldırılanlar için üstü çizili
            kırmızı) ve <strong>Eklemeler:</strong>, <strong>Silmeler:</strong> ve{" "}
            <strong>Değişmeyen:</strong> sayaçlarını okuyun.
          </Item>
        </List>
      </Section>

      <Section title="Kelime, karakter veya satır diff'i: hangisini kullanmalı?">
        <P>
          Mod, neyin tek bir değişiklik birimi sayılacağını belirler. Metninizin yapısına uyanı
          seçin:
        </P>
        <Table
          caption="Diff modları ve en uygun oldukları kullanımlar"
          head={["Mod", "En uygun olduğu", "Örnek"]}
          rows={[
            ["Kelime (bu araç)", "Düz yazı, e-postalar, sözleşmeler, sürüm notları", <C key="w">brown fox</C>],
            ["Karakter (bu araç)", "ID'ler, hash'ler, tek harflik yazım hataları, imla", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="tr">
                Satır (Diff Görüntüleyici)
              </ToolLink>,
              "Kaynak kod, yapılandırma dosyaları, CSV, biçimlendirilmiş JSON",
              <C key="l2">one changed line</C>,
            ],
          ]}
        />
        <SubSection title="Kelime modu">
          <P>
            Kelime modu metni kelimelere ve ardışık boşluk dizilerine böler ve bu token&apos;ları
            karşılaştırır. Değişen bir kelime, eski kelimenin kaldırılması ve yeni kelimenin
            eklenmesi olarak gösterilir; insanlar cümlelerdeki düzenlemeleri de böyle okur.
            Noktalama işaretleri kelimesine bağlı kalır; bu yüzden <C>grey.</C> ve <C>gray.</C> iki
            farklı kelimedir.
          </P>
        </SubSection>
        <SubSection title="Karakter modu">
          <P>
            Karakter modu her seferinde tek bir karakteri karşılaştırır. Değişiklik bir kelimenin
            içindeyse kullanın: bir yazım hatası, bir fatura numarasındaki bir rakam, bir hash&apos;te
            veya bir adreste bir harf. Tam cümlelerde gürültülü olabilir, çünkü iki farklı kelimenin
            tesadüfen paylaştığı tek tek harfleri de eşleştirir.
          </P>
        </SubSection>
        <SubSection title="Satır modu (Diff Görüntüleyici)">
          <P>
            Bu aracın satır modu yoktur. Kod ve yapılandırma dosyaları için{" "}
            <ToolLink id="diff-viewer" locale="tr">
              satır numaralı satır satır diff
            </ToolLink>{" "}
            aracını kullanın: her satırı eklenmiş (+) veya kaldırılmış (-) olarak işaretler ve iki
            sürümün satırlarını numaralandırır; bir dosyada yüzlerce satır varken yalnızca birkaçı
            değiştiğinde istediğiniz de budur.
          </P>
        </SubSection>
      </Section>

      <Section title="Sonucu okumak">
        <P>
          Yeşil metin yalnızca değiştirilmiş sürümde bulunur (bir ekleme). Kırmızı, üstü çizili
          metin yalnızca orijinalde bulunur (bir silme). Geri kalan her şey değişmemiştir ve bir kez
          görünür. Bir kelime değiştirildiğinde önce kaldırılan kelime, ardından eklenen kelime
          gösterilir.
        </P>
        <P>
          İşte Kelime modunda çözümlü bir örnek. Aşağıda <C>[-x-]</C> kırmızı ve üstü çizili metni,{" "}
          <C>{"{+x+}"}</C> ise yeşil metni temsil eder:
        </P>
        <Pre label="Kelime modu">{`
Orijinal:      The quick brown fox jumps over the lazy dog.
Değiştirilmiş: The quick red fox jumped over the lazy dog.

Sonuç:         The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
Sayaçlar:      Eklemeler: 2  Silmeler: 2  Değişmeyen: 15
`}</Pre>
        <P>
          Sayaçlar metnin satırlarını veya karakterlerini değil, parçalarını sayar. Kelime modunda
          bir parça tek bir kelime veya tek bir boşluk dizisidir; bu yüzden 15 değişmeyen parça, 7
          kelime artı aralarındaki 8 boşluktan oluşur. Karakter modunda her karakter bir parçadır.
          Aynı kısa çift, modlar arasındaki farkı gösterir:
        </P>
        <Pre label="Kelime ve karakter">{`
Orijinal:      The colour is grey.
Değiştirilmiş: The color is gray.

Kelime:        The [-colour-]{+color+} is [-grey.-]{+gray.+}
Karakter:      The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          Kelime modu değiştirilmiş iki kelime bildirir (2 ekleme, 2 silme). Karakter modu ise tam
          harfleri işaret eder: kaldırılmış bir <C>u</C> ve <C>a</C> ile değiştirilmiş bir{" "}
          <C>e</C> (1 ekleme, 2 silme). <C>INV-2024-0042</C> ile <C>INV-2024-0043</C> gibi bir ID
          karşılaştırmasında Karakter modu <C>INV-2024-004[-2-]{"{+3+}"}</C> gösterir.
        </P>
      </Section>

      <Section title="Dosyaları, listeleri, kodu ve web sayfalarını karşılaştırın">
        <SubSection title="İki metin dosyası">
          <P>
            Araç dosya açmaz. Her dosyayı bir düzenleyicide açın, içeriğini kopyalayın ve iki kutuya
            yapıştırın. Bu, her düz metin biçiminde çalışır: .txt, .md, .csv, loglar, altyazılar.
            Word veya PDF belgelerinin metninin önce dışarı kopyalanması gerekir.
          </P>
        </SubSection>
        <SubSection title="İki liste (sıra önemli değil)">
          <P>
            Bir metin diff&apos;i sıraya önem verir: farklı sıradaki aynı öğeler değişiklik olarak
            görünür. Bir listede hangi e-postaların, SKU&apos;ların veya adreslerin eksik olduğunu
            bulmak için bunun yerine{" "}
            <ToolLink id="list-comparer" locale="tr">
              iki listeyi karşılaştırın
            </ToolLink>
            . Bu araç yalnızca 1. listede, yalnızca 2. listede ve ikisinde de bulunan öğeleri
            döndürür.
          </P>
        </SubSection>
        <SubSection title="Kod ve yapılandırma dosyaları">
          <P>
            Kod satırlar hâlinde düzenlenir; bu yüzden bir satır diff&apos;ini incelemek daha
            kolaydır.{" "}
            <ToolLink id="diff-viewer" locale="tr">
              Diff Görüntüleyici
            </ToolLink>
            &apos;yi kullanın. Derlenmiş akıllı kontratlar için{" "}
            <ToolLink id="bytecode-differ" locale="tr">
              Bytecode Karşılaştırıcı
            </ToolLink>{" "}
            EVM bytecode&apos;unu karşılaştırır ve sondaki derleyici metadata&apos;sını ayırır; bu
            kısım mantık aynı olsa bile çoğu zaman farklıdır.
          </P>
        </SubSection>
        <SubSection title="İki web sayfası">
          <P>
            Araç URL&apos;leri getirmez. Her sayfanın görünen metnini (işaretlemeyle ilgileniyorsanız
            sayfa kaynağını) kopyalayın ve iki sürümü de yapıştırın. İki dağıtımın kaynağını
            kopyalamak, değişen bir meta etiketini veya betiği fark etmenin hızlı bir yoludur.
          </P>
        </SubSection>
        <SubSection title="JSON ve XML">
          <P>
            Aynı verileri içeren iki JSON veya XML belgesi yalnızca boşluklar ve satır sonlarıyla
            farklılaşabilir. İkisinin de aynı düzeni paylaşması için önce{" "}
            <ToolLink id="json-formatter" locale="tr">
              JSON biçimlendirici
            </ToolLink>{" "}
            veya{" "}
            <ToolLink id="xml-formatter" locale="tr">
              XML biçimlendirici
            </ToolLink>{" "}
            ile işleyin, ardından biçimlendirilmiş çıktıyı, ideal olarak Diff Görüntüleyici&apos;de
            satır satır karşılaştırın.
          </P>
        </SubSection>
      </Section>

      <Section title="Tasarımı gereği gizli: tarayıcınızda işlenir">
        <P>
          Karşılaştırma, sayfada çalışan düz JavaScript&apos;tir. Araç metninizle hiçbir ağ isteği
          yapmaz, onu kaydetmez ve paylaşım bağlantısı oluşturmaz; böylece yapıştırdığınız
          taslaklar, sözleşmeler veya müşteri verileri araca gönderilmez ve araç tarafından
          saklanmaz. Giriş yapmak gerekmez ve kurulacak bir şey yoktur. Sekmeyi kapatmak veya
          yeniden yüklemek iki kutuyu da temizler.
        </P>
      </Section>

      <Section title="Karşılaştırma nasıl çalışır?">
        <P>
          Araç, iki token listesinin{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            en uzun ortak alt dizisini
          </Ext>{" "}
          (LCS) hesaplar: Kelime modunda kelimeler ve boşluk dizileri, Karakter modunda karakterler.
          Bu ortak alt dizideki token&apos;lar değişmemiştir. Orijinalin bu dizide olmayan
          token&apos;ları silmeler, değiştirilmiş metnin bu dizide olmayan token&apos;ları ise
          eklemelerdir. Bu, klasik{" "}
          <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext> aracının arkasındaki fikrin
          aynısıdır; yalnızca satırlar yerine kelimelere veya karakterlere uygulanır. Eşleştirme
          birebirdir; bu yüzden büyük/küçük harf ve boşluklar dikkate alınır.
        </P>
      </Section>

      <Section title="Bilmeye değer sınırlar">
        <List>
          <Item>
            <strong>Boyut.</strong> LCS, her token çifti için bir hücre içeren bir tablo doldurur;
            bu yüzden iş yükü iki uzunluğun çarpımıyla birlikte büyür. Karakter modunda 5.000
            karakterlik iki metin yaklaşık 25 milyon hücre demektir. Sayfalarca metin sorun
            değildir; çok büyük girdiler yavaşlar ve sekmeyi dondurabilir. Kelime modu, Karakter
            modundan daha uzun metinleri işleyebilir.
          </Item>
          <Item>
            <strong>Yok sayma seçeneği yok.</strong> Büyük/küçük harfi veya boşlukları yok sayan
            bir anahtar yoktur: <C>Hello</C> ile <C>hello</C> farklıdır, tek ve çift boşluk da öyle.
            İki metni önce{" "}
            <ToolLink id="case-converter" locale="tr">
              yazım biçimi dönüştürücü
            </ToolLink>{" "}
            veya{" "}
            <ToolLink id="whitespace-remover" locale="tr">
              boşluk kaldırıcı
            </ToolLink>{" "}
            ile normalleştirin.
          </Item>
          <Item>
            <strong>Birleştirme veya kaydetme yok.</strong> Araç farkları gösterir; sürümleri
            birleştirmez, geçmiş tutmaz veya bir karşılaştırmaya bağlantı oluşturmaz.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "İki metin çevrimiçi olarak nasıl karşılaştırılır?",
      answer:
        "Orijinali Orijinal metin alanına, değiştirilmiş sürümü Değiştirilmiş metin alanına yapıştırın, Kelime düzeyi veya Karakter düzeyi seçeneğini belirleyin ve Metinleri karşılaştır düğmesine basın. Eklenen metin yeşil, kaldırılan metin üstü çizili ve kırmızı gösterilir; sayaçlar da eklemelerin, silmelerin ve değişmeyen parçaların sayısını gösterir.",
    },
    {
      question: "Karşılaştırırken metnim yükleniyor veya saklanıyor mu?",
      answer:
        "Hayır. Karşılaştırma tarayıcınızda JavaScript olarak çalışır. Araç metninizi bir sunucuya göndermez, kaydetmez ve paylaşım bağlantısı oluşturmaz.",
    },
    {
      question: "Kelime ve karakter karşılaştırması arasındaki fark nedir?",
      answer:
        "Kelime modu kelimelerin tamamını karşılaştırır; bu yüzden değişen bir kelime, bir kelimenin kaldırılması ve birinin eklenmesi olarak görünür. Karakter modu tek tek karakterleri karşılaştırır ve değişen bir harfi veya rakamı tam olarak gösterir; bu da ID'ler, hash'ler ve yazım hataları için uygundur, ancak düz yazıda daha gürültülüdür.",
    },
    {
      question: "İki dosyayı çevrimiçi karşılaştırabilir miyim?",
      answer:
        "Evet, içeriklerini yapıştırarak: her dosyayı açın, metni kopyalayın ve iki kutuya yapıştırın. Aracın kendisi dosya yüklemez veya açmaz. Kod veya yapılandırma dosyaları için Diff Görüntüleyici satır numaralarıyla satır satır bir diff gösterir.",
    },
    {
      question: "İki liste nasıl karşılaştırılır ve eksik öğeler nasıl bulunur?",
      answer:
        "Sırayı yok sayan ve yalnızca 1. listede, yalnızca 2. listede ve ikisinde de bulunan öğeleri döndüren Liste Karşılaştırıcı'yı kullanın. Bir metin diff'i sıraya duyarlıdır; bu yüzden yeniden sıralanmış öğeleri değişiklik olarak bildirir.",
    },
    {
      question: "İki web sayfasını karşılaştırabilir miyim?",
      answer:
        "URL ile değil: araç sayfaları getirmez. Neyin değiştiğini görmek için her sayfanın görünen metnini veya sayfa kaynağını kopyalayın ve iki sürümü de yapıştırın.",
    },
    {
      question: "Bir boyut sınırı var mı?",
      answer:
        "Sabit bir sınır yoktur, ancak karşılaştırma tarayıcınızda boyutu iki girdi uzunluğunun çarpımı kadar olan bir tablo oluşturur. Sayfalarca metin hızlıca karşılaştırılır; çok uzun girdiler, özellikle Karakter modunda, yavaşlar ve sekmeyi dondurabilir.",
    },
    {
      question: "Büyük/küçük harfi veya fazladan boşlukları yok sayıyor mu?",
      answer:
        "Hayır. Eşleştirme birebirdir; bu yüzden harf büyüklüğündeki veya boşluk sayısındaki bir değişiklik fark sayılır. Bu değişiklikler sizin için önemli değilse iki metni önce yazım biçimi dönüştürücü veya boşluk kaldırıcı ile normalleştirin.",
    },
  ],
};
