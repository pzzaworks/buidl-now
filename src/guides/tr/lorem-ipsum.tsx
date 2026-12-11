import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Lorem Ipsum oluşturucu: paragraf, cümle veya kelime olarak yer tutucu metin",
  features: [
    "Paragraf, cümle veya kelime olarak yer tutucu metin oluşturma",
    "1 ile 100 arasında kaç tane oluşturulacağını seçme",
    "İsteğe bağlı klasik açılış: Lorem ipsum dolor sit amet",
    "Oluşturulan metni tek tıklamayla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Yer tutucu metin oluşturun">
        <P>
          Bir <strong>Adet</strong> belirleyin, bir <strong>Tür</strong> seçin (
          <strong>Paragraflar</strong>, <strong>Cümleler</strong> veya <strong>Kelimeler</strong>)
          ve <strong>Lorem Ipsum oluştur</strong>&apos;a basın. Sonuç, bir kopyalama düğmesiyle
          birlikte <strong>Oluşturulan metin</strong> alanında görünür. Sayfa 3 paragraf seçili ve{" "}
          <strong>&quot;Lorem ipsum dolor sit amet&quot; ile başla</strong> seçeneği işaretli
          olarak açılır; böylece tek tıklamayla tanıdık şekilde başlayan üç paragraf elde
          edersiniz.
        </P>
        <P>
          Her basışta yeni metin oluşturulur. Kelimeler, klasik pasajın kelime dağarcığından (
          <C>dolor</C>, <C>tempor</C> ve <C>exercitation</C> gibi 62 Latince kelime) rastgele
          seçilir; bu yüzden çıktı Lorem Ipsum&apos;a benzer ama orijinal pasajı kelimesi kelimesine
          tekrarlamaz.
        </P>
      </Section>

      <Section title="Paragraflar, cümleler ve kelimeler">
        <Table
          caption="Her türün ürettiği çıktı"
          head={["Tür", "Adet ne anlama gelir", "Çıktının biçimi"]}
          rows={[
            [
              "Paragraflar",
              "Paragraf sayısı",
              "Her biri 3 ile 6 cümle; paragraflar boş bir satırla ayrılır",
            ],
            [
              "Cümleler",
              "Cümle sayısı",
              "Her biri 5 ile 14 kelime; ilk kelime büyük harfle başlar, nokta ile biter, cümleler bir boşlukla birleştirilir",
            ],
            [
              "Kelimeler",
              "Kelime sayısı",
              "Boşluklarla ayrılmış kelimeler; ilki büyük harfle başlar ve sonda bir nokta bulunur",
            ],
          ]}
        />
        <P>
          Rastgele cümleler virgül içermez ve aynı kelime art arda iki kez görünebilir. Bir düzeni
          kontrol etmek için bu sorun değildir, ancak yakından bakıldığında metnin gerçek bir
          düzyazıya benzemeyeceği anlamına gelir.
        </P>
      </Section>

      <Section title="Klasik açılış">
        <P>
          <strong>&quot;Lorem ipsum dolor sit amet&quot; ile başla</strong> işaretliyken çıktı,
          iyi bilinen ilk cümleyle başlar. Bunun ne kadarını alacağınız türe bağlıdır:
        </P>
        <List>
          <Item>
            <strong>Cümleler</strong>: ilk cümle her zaman{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C> olur, geri kalanlar
            rastgeledir. 1 adet tam olarak bu cümleyi verir.
          </Item>
          <Item>
            <strong>Paragraflar</strong>: ilk paragraf aynı cümleyle başlar, ardından üç rastgele
            cümle gelir. Sonraki paragraflar tamamen rastgeledir.
          </Item>
          <Item>
            <strong>Kelimeler</strong>: ilk beş kelime açılıştan gelir ve adede göre kesilir; bu
            yüzden 3 kelime <C>Lorem ipsum dolor.</C>, 5 kelime ise{" "}
            <C>Lorem ipsum dolor sit amet.</C> verir. 6 kelimeden itibaren orijinal cümledeki
            virgülün ardından rastgele kelimeler gelir:
          </Item>
        </List>
        <Pre label="Kelimeler, adet 7 (son iki kelime rastgeledir)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          İlk kelimeden itibaren rastgele metin almak için seçeneğin işaretini kaldırın; bu, aynı
          sayfadaki birkaç yer tutucunun hepsinin aynı şekilde başlamaması gerektiğinde
          kullanışlıdır.
        </P>
      </Section>

      <Section title="Adet sınırları">
        <P>
          Adet, 1 ile 100 arasında bir tam sayı olmalıdır. Boş bir alan, <C>0</C>, negatif bir
          sayı, <C>2.5</C> gibi bir kesir veya elle yazılmış 100&apos;ün üzerinde bir sayı, alanın
          altında <strong>1 ile 100 arasında bir tam sayı girin.</strong> mesajını gösterir ve
          metin oluşturulmaz. 100&apos;den fazla paragraf için iki kez oluşturun ve sonuçları
          birleştirin.
        </P>
      </Section>

      <Section title="Lorem Ipsum nereden gelir?">
        <P>
          Lorem Ipsum, Cicero&apos;nun <em>De finibus bonorum et malorum</em> (MÖ 45) eserinden
          alınmış, karıştırılmış Latince bir metindir. 1960&apos;larda Letraset aktarma
          kâğıtlarıyla, ardından masaüstü yayıncılık yazılımlarıyla dolgu metni olarak yayıldı ve
          hâlâ birçok tasarım aracında varsayılan yer tutucudur. Okunabilir olmadığı için insanlar
          içerik yerine tipografiyi ve düzeni değerlendirir. Tarihçe ve orijinal pasaj için{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Wikipedia&apos;daki Lorem ipsum</Ext>{" "}
          maddesine bakın.
        </P>
        <P>
          Yer tutucu metnin sınırları vardır. Gerçek metin genellikle daha uzun veya daha kısadır,
          bazı dillerde daha uzun kelimeler kullanır ve başlıklar, listeler ve bağlantılar içerir.
          Yayına almadan önce her yer tutucuyu değiştirin: canlı bir sayfada bırakılan Lorem Ipsum
          yaygın bir hatadır ve ekran okuyucular onu anlamsız bir metin olarak seslendirir.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Yer tutucu veya gerçek metninizin uzunluğunu, kelime sayısını ve okuma süresini{" "}
            <ToolLink id="text-analyzer" locale="tr">
              metin analizcisi
            </ToolLink>{" "}
            ile kontrol edin.
          </Item>
          <Item>
            Metni{" "}
            <ToolLink id="string-truncator" locale="tr">
              metin kısaltıcı
            </ToolLink>{" "}
            ile sabit bir karakter sayısına kesin.
          </Item>
          <Item>
            Düzyazı yerine rastgele tanımlayıcılar veya test dizeleri için{" "}
            <ToolLink id="random-string-generator" locale="tr">
              rastgele dize oluşturucuyu
            </ToolLink>{" "}
            kullanın.
          </Item>
          <Item>
            Metni bir Markdown taslağına ekleyin ve sonucu{" "}
            <ToolLink id="markdown-preview" locale="tr">
              Markdown önizleme
            </ToolLink>{" "}
            ile kontrol edin.
          </Item>
        </List>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Metin tarayıcınızda JavaScript&apos;in <C>Math.random()</C> fonksiyonuyla oluşturulur.
          Hiçbir şey bir sunucuya gönderilmez veya saklanmaz. <C>Math.random()</C> dolgu metni
          için uygundur, ancak parolalar veya anahtarlar gibi gizli hiçbir şey için uygun değildir.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Lorem Ipsum metni nasıl oluştururum?",
      answer:
        "Bir adet girin, Paragraflar, Cümleler veya Kelimeler'i seçin ve Lorem Ipsum oluştur'a basın. Metin, bir kopyalama düğmesiyle birlikte Oluşturulan metin alanında görünür. Yeni bir rastgele sürüm için düğmeye yeniden basın.",
    },
    {
      question: "Oluşturulan bir paragraf ne kadar uzundur?",
      answer:
        "Her rastgele paragrafta 3 ile 6 cümle, her cümlede 5 ile 14 kelime bulunur. Klasik açılışlı ilk paragrafta 4 cümle vardır: Lorem ipsum dolor sit amet, consectetur adipiscing elit. ve ardından üç rastgele cümle.",
    },
    {
      question: "Lorem ipsum ile başlamayan bir metin alabilir miyim?",
      answer:
        "Evet. Oluşturmadan önce \"Lorem ipsum dolor sit amet\" ile başla seçeneğinin işaretini kaldırın; çıktı ilk kelimeden itibaren rastgele olur.",
    },
    {
      question: "Lorem Ipsum ne anlama gelir?",
      answer:
        "Cicero'nun MÖ 45'te yazdığı De finibus bonorum et malorum eserinden alınmış, karıştırılmış Latince bir metindir. Kelimelerin çoğu Latincedir, bazıları kısaltılmıştır ve oluşturulan metnin bir anlamı yoktur; amaç da budur: okuyucular içerik yerine düzene odaklanır.",
    },
  ],
};
