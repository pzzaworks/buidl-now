import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Diff Görüntüleyici: iki metni satır satır karşılaştırın",
  features: [
    "Her iki sürüm için satır numaralarıyla satır satır diff",
    "Satır içi vurgulamayla kelime kelime diff",
    "Eklemeler, silmeler ve değişmeyenler için sayaçlar",
    "Orijinal ve değiştirilmiş metni tek tıkla yer değiştirme",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir metnin iki sürümünü karşılaştırın">
        <P>
          Eski sürümü <strong>Orijinal metin</strong> alanına, yenisini{" "}
          <strong>Değiştirilmiş metin</strong> alanına yapıştırın. <strong>Fark modu</strong>{" "}
          altında <strong>Satır satır</strong> seçeneğini (varsayılan) koruyun veya{" "}
          <strong>Kelime kelime</strong> seçeneğini belirleyin, ardından{" "}
          <strong>Karşılaştır</strong> düğmesine basın. <strong>Değiştir</strong> iki girdinin
          yerini değiştirir, <strong>Sıfırla</strong> ise her şeyi temizler. Ekranda bir sonuç
          olduğunda <strong>Değiştir</strong> ve mod düğmeleri sonucu hemen yeniden hesaplar;
          böylece sonuç her zaman girdilerle ve seçili modla eşleşir.
        </P>
        <P>
          Sonuç iki bölümden oluşur. <strong>İstatistikler</strong>, eklemeleri, silmeleri ve
          değişmeyen öğeleri sayar (satır modunda satırları, kelime modunda kelimeleri).{" "}
          <strong>Farklar</strong> birleştirilmiş görünümü gösterir: eklenen içerik yeşil,
          kaldırılan içerik kırmızı, geri kalanı olduğu gibi.
        </P>
        <P>
          Satır modunda her satırın dört sütunu vardır: orijinaldeki satır numarası, değiştirilmiş
          metindeki satır numarası, bir <C>+</C> veya <C>-</C> işareti ve satırın kendisi. İşte bir
          değerin değiştiği ve sona bir satırın eklendiği küçük bir yapılandırma dosyası:
        </P>
        <Table
          caption="İki yapılandırma dosyasının satır diff'i"
          head={["Orijinal", "Değiştirilmiş", "", "Satır"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          Bu çiftin istatistikleri <strong>Eklemeler: 2</strong>, <strong>Silmeler: 1</strong>,{" "}
          <strong>Değişmeyen: 2</strong> şeklindedir.
        </P>
      </Section>

      <Section title="Diff nasıl hesaplanır?">
        <P>
          Araç, iki girdinin{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            en uzun ortak alt dizisini
          </Ext>{" "}
          (LCS) bulur: ikisinde de aynı sırayla bulunan en büyük satır (veya token) kümesini.
          Orijinalde olup bu kümenin parçası olmayan her şey bir silme, değiştirilmiş metinde olup
          bu kümenin parçası olmayan her şey ise bir eklemedir. Klasik Unix{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext>{" "}
          aracının arkasındaki fikir de aynıdır.
        </P>
        <P>Çıktıyı okurken bilmeye değer birkaç sonuç:</P>
        <List>
          <Item>
            &quot;Değiştirilmiş satır&quot; diye bir tür yoktur. Değişen bir satır, yukarıdaki{" "}
            <C>port=8080</C> ve <C>port=9090</C> örneğindeki gibi, kaldırılmış bir satır ve
            ardından eklenmiş bir satır olarak görünür.
          </Item>
          <Item>
            Satırlar birebir dize olarak karşılaştırılır. Büyük/küçük harf, girinti ve sondaki
            boşlukların hepsi dikkate alınır; bu yüzden <C>x</C> ile <C>x</C> ve ardından iki boşluk,
            bir silme ve bir ekleme verir.
          </Item>
          <Item>
            LCS tablosunda her satır çifti için bir hücre vardır; bu yüzden iş yükü iki satır
            sayısının çarpımıyla birlikte büyür. Birkaç bin satırlık dosyalar sorun değildir; çok
            büyük dosyalar sayfayı yavaşlatır.
          </Item>
        </List>
      </Section>

      <Section title="Satır satır ve Kelime kelime karşılaştırması">
        <P>
          <strong>Satır satır</strong>, kod, yapılandırma dosyaları, CSV ve değişiklik biriminin
          satır olduğu her şey için uygundur. Her iki taraf için satır numaraları alırsınız; bu da
          bir değişikliği düzenleyicinizde bulmayı kolaylaştırır.
        </P>
        <P>
          <strong>Kelime kelime</strong>, iki metni ardışık boşluk karakterlerinden böler ve ortaya
          çıkan token&apos;ların diff&apos;ini alır; bu yüzden düz yazı, commit mesajları ve tek
          uzun satırlar için uygundur. Sonuç tek bir metin bloğudur: kaldırılan kelimeler üstü
          çizili ve kırmızı, eklenen kelimeler yeşil. <C>the quick brown fox</C> ile{" "}
          <C>the quick red fox</C> karşılaştırıldığında <C>brown</C> kaldırılmış, <C>red</C> ise
          eklenmiş olarak işaretlenir.
        </P>
        <P>
          İstatistikler yalnızca kelimeleri sayar. Bu örnek <strong>Eklemeler: 1</strong>,{" "}
          <strong>Silmeler: 1</strong> ve <strong>Değişmeyen: 3</strong> bildirir: <C>the</C>,{" "}
          <C>quick</C> ve <C>fox</C>. Kelimeler arasındaki boşluklar yine de karşılaştırılır ve
          çıktıda korunur; bu yüzden yalnızca boşluktaki bir değişiklik vurgulanır ama sayaçlara
          hiçbir şey eklemez: bir boşlukla ayrılmış <C>a</C> ve <C>b</C>, iki boşlukla ayrılmış aynı
          kelimelerle karşılaştırıldığında 0 ekleme, 0 silme ve 2 değişmeyen bildirir. Kelime modu
          satır numaralarını göstermez. Bir hash&apos;teki veya bir ID&apos;deki tek bir yanlış
          harf gibi karakter düzeyindeki farklar için{" "}
          <ToolLink id="text-comparer" locale="tr">
            Metin Karşılaştırıcı
          </ToolLink>
          &apos;yı karakter modunda kullanın.
        </P>
      </Section>

      <Section title="Uç durumlar ve sürprizler">
        <List>
          <Item>
            <strong>Sondaki satır sonu.</strong> Girdi satır sonlarından bölünür; bu yüzden bir
            satır sonuyla biten metnin sonunda fazladan boş bir satır olur. <C>a</C>, <C>b</C> ve
            sondaki bir satır sonunu, aynı iki satırın satır sonu olmayan hâliyle karşılaştırmak bir
            silme bildirir: boş bir 3. satır.
          </Item>
          <Item>
            <strong>Bir tarafın boş olması.</strong> Boş bir kutunun hiç satırı yoktur. Boş bir
            orijinal ve değiştirilmiş metin olarak <C>hello</C> ile tek bir ekleme alırsınız, başka
            hiçbir şey almazsınız.
          </Item>
          <Item>
            <strong>Satır sonu karakterleri.</strong> Tarayıcılar bir metin kutusundaki satır
            sonlarını LF&apos;ye normalleştirir; bu yüzden Windows CRLF satır sonlarına sahip bir
            dosya ile Unix LF satır sonlarına sahip aynı dosya özdeş olarak karşılaştırılır. Satır
            sonlarını kontrol etmek için komut satırında <C>git diff</C> veya <C>file</C> kullanın.
          </Item>
          <Item>
            <strong>Karşılaştırmadan sonra düzenleme.</strong> Kutulardan birine yazmak sonucu
            güncellemez; <strong>Karşılaştır</strong> düğmesine yeniden basın.{" "}
            <strong>Değiştir</strong> ve mod düğmeleri ise sonucu günceller: <C>a</C> ile <C>a</C>,{" "}
            <C>b</C> karşılaştırmasında yer değiştirmek bir eklemeyi bir silmeye çevirir.
          </Item>
          <Item>
            <strong>Biçimlendirmeden gelen gürültü.</strong> Yeniden biçimlendirilmiş JSON veya
            yeniden sıralanmış satırlar büyük değişiklikler olarak görünür. Önce iki tarafı{" "}
            <ToolLink id="json-formatter" locale="tr">
              JSON biçimlendirici
            </ToolLink>{" "}
            ile aynı şekilde biçimlendirin, gereksiz boşlukları{" "}
            <ToolLink id="whitespace-remover" locale="tr">
              Boşluk Kaldırıcı
            </ToolLink>{" "}
            ile temizleyin ya da sıra önemli değilse iki listeyi{" "}
            <ToolLink id="line-sorter" locale="tr">
              Satır Sıralayıcı
            </ToolLink>{" "}
            ile sıralayın.
          </Item>
        </List>
      </Section>

      <Section title="Komut satırında aynı diff">
        <P>
          Satır görünümü, bir{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            unified diff
          </Ext>{" "}
          ile aynı bilgiyi taşır. Yukarıdaki yapılandırma örneği için <C>diff -u a.conf b.conf</C>,
          iki dosya başlığı satırından sonra şu hunk&apos;ı yazdırır:
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git, izlenen veya izlenmeyen herhangi iki dosyanın diff&apos;ini <C>--no-index</C> ile
          alabilir;{" "}
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> ise terminalde kelime
          görünümünü verir:
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="Gizlilik ve ilgili araçlar">
        <P>
          Karşılaştırma tamamen tarayıcınızda çalışır. Yapıştırdığınız metinler yüklenmez veya
          saklanmaz; böylece özel yapılandırma dosyalarının veya yayımlanmamış taslakların
          diff&apos;ini alabilirsiniz.
        </P>
        <P>
          İki listeyi küme olarak karşılaştırmak için (yalnızca A&apos;da, yalnızca B&apos;de veya
          ikisinde de bulunan öğeler){" "}
          <ToolLink id="list-comparer" locale="tr">
            Liste Karşılaştırıcı
          </ToolLink>
          &apos;yı kullanın. Dağıtılmış akıllı kontratlar için{" "}
          <ToolLink id="bytecode-differ" locale="tr">
            Bytecode Karşılaştırıcı
          </ToolLink>{" "}
          derlenmiş kodu karşılaştırır.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "İki metin nasıl karşılaştırılır ve neyin değiştiği nasıl görülür?",
      answer:
        "Eski sürümü Orijinal metin alanına, yeni sürümü Değiştirilmiş metin alanına yapıştırın, Satır satır veya Kelime kelime seçeneğini belirleyin ve Karşılaştır düğmesine basın. Kaldırılan satırlar veya kelimeler kırmızı, eklenenler yeşil gösterilir; İstatistikler kutusu da eklemeleri, silmeleri ve değişmeyen öğeleri sayar.",
    },
    {
      question: "Değişen bir satır neden bir silme ve bir ekleme olarak görünüyor?",
      answer:
        "Diff, iki metnin en uzun ortak alt dizisinden oluşturulur ve iki satır ya birebir eşleşir ya da eşleşmez. Değişen bir satır iki metinde de bulunmaz; bu yüzden orijinalden kaldırılmış ve değiştirilmiş metne eklenmiş olarak listelenir.",
    },
    {
      question: "Satır modunu mu, kelime modunu mu kullanmalıyım?",
      answer:
        "Her iki sürüm için satır numarası istediğiniz kod, yapılandırma dosyaları ve veriler için Satır satır'ı kullanın. Tek bir kelimelik değişikliğin aksi halde tüm satırı farklı olarak işaretleyeceği düz yazı veya tek uzun satırlar için Kelime kelime'yi kullanın.",
    },
    {
      question: "Diff neden boş bir satırı kaldırılmış olarak gösteriyor?",
      answer:
        "Metin satır sonlarından bölünür; bu yüzden bir satır sonuyla biten metnin, diğer sürümde bulunmayabilecek boş bir son satırı olur. Bir taraftaki sondaki satır sonunu kaldırın ya da o satırı yok sayın.",
    },
    {
      question: "Metnim bir sunucuya gönderiliyor mu?",
      answer:
        "Hayır. Diff tarayıcınızda hesaplanır ve metinler yüklenmez veya saklanmaz.",
    },
  ],
};
