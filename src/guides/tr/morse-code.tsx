import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/morse-code-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Sesli Mors kodu çevirici",
  features: [
    "Metni Mors koduna çevirme",
    "Mors kodunu metne çözme",
    "Harfler, rakamlar ve 18 noktalama işareti",
    "Mors kodunu 600 Hz'lik bir tonla çalma",
    "Yerleşik A-Z ve 0-9 referans tablosu",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Metni Mors koduna ve geri çevirin">
        <P>
          <strong>Metinden Mors&apos;a</strong> veya <strong>Mors&apos;tan metne</strong>{" "}
          seçeneğini seçin, girdinizi yazın veya yapıştırın ve <strong>Mors&apos;a dönüştür</strong>{" "}
          ya da <strong>Metne dönüştür</strong> düğmesine basın. Sonuç, bir kopyalama düğmesiyle
          birlikte aşağıda görünür. <strong>Sıfırla</strong> girdiyi ve sonucu temizler ve devam
          eden çalmayı durdurur. Aracın altındaki <strong>Mors kodu referansı</strong>, A&apos;dan
          Z&apos;ye ve 0&apos;dan 9&apos;a kadar kodları listeler.
        </P>
        <Pre label="Metinden Mors'a">{`
Hello, World!

.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--
`}</Pre>
        <P>
          Çıktıda nokta için <C>.</C>, çizgi için <C>-</C>, harfler arasında tek boşluk ve
          kelimeler arasında <C>/</C> kullanılır. Büyük ve küçük harfler aynı kodu verir, çünkü
          Mors&apos;ta harf büyüklüğü yoktur.
        </P>
        <P>
          Satır sonları korunur. Her satır ayrı çevrilir; böylece birkaç satırlık metin aynı
          sayıda satırda Mors kodu verir ve bu Mors kodunu çözmek satır sonlarını geri getirir:
        </P>
        <Pre label="İki satır">{`
Hello
World

.... . .-.. .-.. ---
.-- --- .-. .-.. -..
`}</Pre>
      </Section>

      <Section title="Mors kodunu çözme">
        <P>
          Kodu aynı şekilde yazın: noktalar ve çizgiler, harfler arasında tek boşluk ve
          kelimeler arasında <C>/</C>. Art arda iki boşluk da kelime aralığı sayılır ve her Mors
          satırı tek bir metin satırına çözülür. Çözülen metin büyük harflerle çıkar.
        </P>
        <Table
          caption="Çözme örnekleri"
          head={["Mors kodu girdisi", "Metin çıktısı"]}
          rows={[
            [<C key="i">... --- ...</C>, <C key="o">SOS</C>],
            [<C key="i">.... . .-.. .-.. --- / .-- --- .-. .-.. -..</C>, <C key="o">HELLO WORLD</C>],
            [<C key="i">{".-  -..."}</C>, <C key="o">A B</C>],
            [<C key="i">........ .-</C>, <C key="o">?A</C>],
          ]}
        />
        <P>
          Hiçbir karakterle eşleşmeyen bir kod <C>?</C> olarak gösterilir, bu da yazım hatalarını
          bulmayı kolaylaştırır. Nokta ve çizgi olarak yalnızca ASCII nokta ve kısa çizgi okunur.
          Madde işareti <C>•</C> ya da eksi işareti <C>−</C> kullanan veya harfleri <C>|</C> ile
          ayıran bir sayfadan kopyalanan kodlar <C>?</C> olarak çözülür; önce bu karakterleri
          değiştirin.
        </P>
      </Section>

      <Section title="Desteklenen karakterler">
        <P>
          Çevirici 26 harfi, 10 rakamı ve 18 noktalama işaretini tanır:{" "}
          <C>{`. , ? ' ! / ( ) & : ; = + - _ " $ @`}</C>. Harfler, rakamlar ve noktalama
          işaretlerinin çoğu uluslararası standart olan{" "}
          <Ext href="https://www.itu.int/rec/R-REC-M.1677-1-200910-I/">ITU-R M.1677-1</Ext>&apos;e
          uyar. <C>!</C>, <C>$</C>, <C>_</C> ve <C>;</C> gibi birkaç sembol bu tavsiyede yer almaz
          ama radyo amatörleri tarafından yaygın olarak kullanılır.
        </P>
        <Table
          caption="Seçilmiş noktalama işareti kodları"
          head={["Karakter", "Kod", "Karakter", "Kod"]}
          rows={[
            [<C key="a">.</C>, <C key="b">.-.-.-</C>, <C key="c">?</C>, <C key="d">..--..</C>],
            [<C key="a">,</C>, <C key="b">--..--</C>, <C key="c">@</C>, <C key="d">.--.-.</C>],
            [<C key="a">/</C>, <C key="b">-..-.</C>, <C key="c">=</C>, <C key="d">-...-</C>],
          ]}
        />
        <P>Kodlama sırasında bu kümenin dışındaki karakterler uyarı verilmeden atlanır:</P>
        <List>
          <Item>
            Aksanlı harfler, diğer yazı sistemleri ve <C>#</C> gibi semboller atılır, ancak
            çevrelerindeki boşluklar yine de kelime aralığı üretir: <C># ok</C>,{" "}
            <C>/ --- -.-</C> olur.
          </Item>
          <Item>
            Prosign&apos;lar desteklenmez. <C>SOS</C>, aralıklı üç harf olarak{" "}
            <C>... --- ...</C> şeklinde kodlanır; oysa telsiz operatörleri onu kesintisiz tek bir
            sinyal olarak gönderir.
          </Item>
        </List>
      </Section>

      <Section title="Kodu dinlemek">
        <P>
          Metni Mors&apos;a dönüştürdükten sonra dinlemek için <strong>Sesi çal</strong> düğmesine
          basın; çalma sırasında düğme <strong>Sesi durdur</strong> olur. Ses, tarayıcıda Web Audio
          API ile 600 Hz&apos;lik bir sinüs tonu olarak üretilir:
        </P>
        <List>
          <Item>bir nokta 80 ms, bir çizgi ise bunun üç katı olan 240 ms sürer;</Item>
          <Item>bir harfin noktaları ve çizgileri arasındaki duraklama 80 ms&apos;dir (1 birim);</Item>
          <Item>
            harfler arasındaki duraklama 240 ms (3 birim), kelimeler arasındaki 560 ms&apos;dir (7
            birim). Satır sonu kelime aralığı olarak çalınır.
          </Item>
        </List>
        <P>
          Bunlar standart sürelerdir ve 80 ms&apos;lik bir nokta, yaygın PARIS standardına göre
          dakikada 15 kelimelik bir hıza karşılık gelir; bu yüzden çalma, zamanlama alıştırması
          için de işe yarar.
        </P>
      </Section>

      <Section title="Mors kodunun yapısı">
        <P>
          Mors kodu sık kullanılan harflere kısa kodlar verir: <C>E</C> tek bir nokta, <C>T</C>{" "}
          tek bir çizgidir; <C>Q</C> (<C>--.-</C>) gibi daha nadir harfler ise dört öğe alır.
          Anlamın geri kalanını zamanlama taşır: bir çizgi üç nokta uzunluğundadır, bir harfin
          içindeki aralık bir nokta, harfler arasındaki üç nokta, kelimeler arasındaki yedi nokta
          uzunluğundadır. Yazılı Mors bu aralıkların yerine boşluklar ve eğik çizgiler kullanır.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Çeviri ve ses tarayıcınızda çalışır. Araç ağ üzerinden hiçbir şey göndermez ve hiçbir
          şey saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            İki sembolden oluşan başka bir kod için{" "}
            <ToolLink id="binary-text" locale="tr">ikiliden metne dönüştürücü</ToolLink>.
          </Item>
          <Item>
            Basit bir harf değiştirme için{" "}
            <ToolLink id="rot13" locale="tr">ROT13 kodlayıcı</ToolLink>.
          </Item>
          <Item>
            Büyük metin afişleri için{" "}
            <ToolLink id="ascii-art" locale="tr">ASCII art üretici</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Metni Mors koduna nasıl çeviririm?",
      answer:
        "Metinden Mors'a seçeneğini seçin, metni yazın ve Mors'a dönüştür düğmesine basın. Harfler boşluklarla, kelimeler eğik çizgiyle ayrılır; örneğin SOS, ... --- ... olur.",
    },
    {
      question: "Mors kodunu nasıl çözerim?",
      answer:
        "Mors'tan metne seçeneğini seçin, harfler arasında boşluk ve kelimeler arasında eğik çizgi bırakarak noktaları ve çizgileri girin, ardından Metne dönüştür düğmesine basın. Bilinmeyen kodlar soru işareti olarak gösterilir.",
    },
    {
      question: "Çevirici satır sonlarını korur mu?",
      answer:
        "Evet. Her satır ayrı çevrilir; bu yüzden iki satırdaki Hello ve World, iki satırda .... . .-.. .-.. --- ve .-- --- .-. .-.. -.. olur, çözüldüğünde de yine iki satırda HELLO ve WORLD verir.",
    },
    {
      question: "Mors kodunu dinleyebilir miyim?",
      answer:
        "Evet. Metni Mors'a dönüştürdükten sonra Sesi çal düğmesine basın. Kod, 80 ms'lik noktalarla, yaklaşık dakikada 15 kelime hızında ve 1, 3 ve 7 nokta uzunluğundaki standart aralıklarla 600 Hz'lik bir ton olarak çalınır. Sesi durdur çalmayı bitirir.",
    },
    {
      question: "Hangi karakterler destekleniyor?",
      answer:
        "A'dan Z'ye harfler, 0'dan 9'a rakamlar ve 18 noktalama işareti: . , ? ' ! / ( ) & : ; = + - _ \" $ @. Aksanlı harfler gibi diğer karakterler kodlama sırasında atlanır, satır sonları ise korunur.",
    },
  ],
};
