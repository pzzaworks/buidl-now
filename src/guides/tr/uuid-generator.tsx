import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "UUID üretici: çevrimiçi rastgele v4 UUID'ler",
  features: [
    "Rastgele sürüm 4 UUID'ler üretme",
    "Toplu üretim, tek seferde 1 ile 100 arasında UUID",
    "crypto.randomUUID() ile kriptografik olarak güvenli rastgelelik",
    "Her satırda bir UUID, hepsini tek tıkla kopyalama",
  ],
  body: (
    <>
      <Section title="UUID üretin">
        <P>
          Kaç UUID gerektiğini 1 ile 100 arasında girin ve <strong>UUID oluştur</strong> düğmesine
          basın. Tek bir UUID tek bir alanda görünür; daha fazlası koda, fixture&apos;lara, seed
          dosyalarına ya da veritabanı satırlarına yapıştırılmaya hazır şekilde her satırda bir
          tane olarak görünür. Kopyalama düğmesi listenin tamamını kopyalar. 100&apos;ün üzerindeki
          bir sayı 100&apos;e sınırlanır; 0 ya da boş alan ise bir UUID verir.
        </P>
        <P>
          Her değer, tarayıcının kriptografik olarak güvenli bir rastgele sayı üretecinden
          beslenen{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>{" "}
          fonksiyonundan gelen rastgele bir sürüm 4 UUID&apos;dir. UUID&apos;ler tarayıcınızda
          oluşturulur; araç onları göndermez ya da saklamaz.
        </P>
      </Section>

      <Section title="Bir v4 UUID neye benzer?">
        <P>
          Bir UUID, beş gruba (8-4-4-4-12) bölünmüş 32 onaltılık basamakla yazılan 128 bittir;
          kısa çizgilerle birlikte 36 karakter eder. Sürüm 4 bir UUID&apos;de yalnızca iki yer
          sabittir:
        </P>
        <Pre label="Düzen">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="Bir v4 UUID'nin parçaları"
          head={["Parça", "Örnekte", "Anlamı"]}
          rows={[
            ["3. grubun ilk basamağı", <C key="v">4</C>, "Sürüm 4: rastgele"],
            [
              "4. grubun ilk basamağı",
              <C key="y">a</C>,
              "Varyant bitleri 10, bu yüzden bu basamak her zaman 8, 9, a ya da b'dir",
            ],
            ["Diğer 30 basamak ve y'nin düşük 2 biti", "Rastgele hex", "122 rastgele bit"],
          ]}
        />
        <P>
          128 bitten 4 sürüm biti ve 2 varyant biti çıkınca geriye 122 rastgele bit kalır. İki
          alan da 2024&apos;te RFC 4122&apos;nin yerini alan{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext> içinde tanımlanır.
        </P>
      </Section>

      <Section title="İki UUID hiç çakışır mı?">
        <P>
          Teoride evet, pratikte hayır. 2<sup>122</sup> olası değerle (yaklaşık 5,32 ×
          10<sup>36</sup>), doğum günü sınırı bir tekrarın olası hale gelmesi için kabaca bu sayının
          karekökü kadar UUID gerektiğini söyler:
        </P>
        <Pre label="Doğum günü sınırı">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          Bu, tek bir çakışmanın %50 olasılığı için yaklaşık 2,71 kentilyon v4 UUID, ya da her
          saniye bir milyar UUID üreterek yaklaşık 86 yıl demektir. 103 trilyon UUID bile herhangi
          bir çakışma olasılığını yaklaşık milyarda birde tutar.
        </P>
        <P>
          Bu sayılar iyi bir rastgelelik kaynağı varsayar. <C>Math.random()</C> gibi zayıf bir
          üreteç çok daha erken tekrar edebilir; bu araç bu yüzden <C>crypto.randomUUID()</C>{" "}
          kullanır.
        </P>
      </Section>

      <Section title="Veritabanı anahtarları için UUID v4, v7 ve v1">
        <Table
          caption="UUID sürümlerinin karşılaştırması"
          head={["Sürüm", "Neyden oluşur", "Zamana göre sıralanır", "Dikkat edilmesi gereken"]}
          rows={[
            ["v4", "122 rastgele bit", "Hayır", "Rastgele eklemeler bir B-tree indeksine dağılır"],
            [
              "v7",
              "Milisaniye cinsinden 48 bitlik Unix zamanı, ardından rastgele bitler",
              "Evet",
              "ID'nin ne zaman oluşturulduğunu açığa çıkarır",
            ],
            [
              "v1",
              "60 bitlik zaman damgası, saat dizisi ve node ID",
              "Metin olarak değil",
              "Node ID çoğu zaman MAC adresidir",
            ],
          ]}
        />
        <P>
          v4, hiçbir şey açığa çıkarmaması gereken ID&apos;ler için güvenli varsayılandır. Ancak bir
          B-tree indeksinde (PostgreSQL, MySQL InnoDB) birincil anahtar olarak kullanıldığında her
          yeni rastgele değer rastgele bir sayfaya düşer; bu da büyük tablolarda sayfa bölünmelerine
          ve önbellek ıskalarına mal olur. Sürüm 7 bir zaman damgasıyla başlar; böylece yeni
          ID&apos;ler makineler arasında benzersiz kalırken indeksin sonunda yan yana düşer. RFC
          9562, yeni sistemler için v1 ve v6 yerine v7&apos;yi önerir. PostgreSQL 18 bir{" "}
          <C>uuidv7()</C> fonksiyonuyla gelir, Python 3.14 ise <C>uuid.uuid7()</C> ekler. Bu araç
          yalnızca v4 üretir.
        </P>
      </Section>

      <Section title="UUID, GUID ve Nano ID">
        <P>
          GUID (globally unique identifier), aynı 128 bitlik değerin Microsoft&apos;taki adıdır ve
          RFC 9562, UUID&apos;lerin GUID olarak da bilindiğini belirtir. Microsoft araçları
          GUID&apos;leri çoğu zaman büyük harfle ya da süslü parantez içinde yazdırır ve Windows{" "}
          <C>GUID</C> yapısı ilk üç grubu little-endian bayt sırasıyla saklar; ama metin biçimi aynı
          değeri tanımlar.
        </P>
        <P>
          36 karakter bir URL ya da kısa bir kod için fazla uzun olduğunda{" "}
          <ToolLink id="nanoid-generator" locale="tr">
            daha kısa, URL güvenli ID&apos;ler
          </ToolLink>{" "}
          kullanın: varsayılan bir Nano ID, 64 sembollük bir alfabeden 21 karakter içerir; bu da 126
          rastgele bit eder. İçeriği adlandırmak yerine parmak izini çıkarmak için bir{" "}
          <ToolLink id="hash-generator" locale="tr">
            hash oluşturucu
          </ToolLink>{" "}
          kullanın.
        </P>
      </Section>

      <Section title="Kodda UUID üretin">
        <Pre label="JavaScript / TypeScript (tarayıcılar, Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          Tarayıcılarda <C>crypto.randomUUID()</C> güvenli bir bağlam (HTTPS ya da localhost)
          gerektirir. Eski Node.js sürümleri onu <C>node:crypto</C> modülünden dışa aktarır.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Çevrimiçi nasıl UUID üretirim?",
      answer:
        "Adedi 1'de bırakın ve UUID oluştur düğmesine basın, ardından değeri kopyalayın. UUID, tarayıcınızda oluşturulan rastgele bir sürüm 4 değeridir.",
    },
    {
      question: "UUID v4 değerleri benzersiz mi?",
      answer:
        "Garanti değil, ama bir çakışma son derece düşük bir olasılıktır. Bir v4 UUID 122 rastgele bit içerir; bu yüzden rastgelelik kaynağı kriptografik olarak güvenli olduğu sürece tek bir tekrarın %50 olasılığı için yaklaşık 2,71 kentilyon UUID gerekir.",
    },
    {
      question: "UUID v4 ile v7 arasındaki fark nedir?",
      answer:
        "v4, sürüm ve varyant bitleri dışında tamamen rastgeledir. v7 ise milisaniye cinsinden 48 bitlik bir Unix zaman damgasıyla başlar; bu yüzden v7 ID'leri oluşturulma zamanına göre sıralanır ve veritabanı anahtarı olarak daha iyi indekslenir, ama ne zaman oluşturulduklarını açığa çıkarır.",
    },
    {
      question: "UUID ile GUID aynı şey mi?",
      answer:
        "Evet. GUID, aynı 128 bitlik tanımlayıcının Microsoft'taki adıdır. Microsoft araçları onu büyük harfle ya da süslü parantez içinde gösterebilir, ama değer aynıdır.",
    },
    {
      question: "Toplu UUID üretebilir miyim?",
      answer:
        "Evet. Adedi 1 ile 100 arasında herhangi bir sayıya ayarlayın ve UUID'ler oluştur düğmesine basın. Her satırda bir tane görünür ve kopyalama düğmesi listenin tamamını kopyalar.",
    },
    {
      question: "Bir v4 UUID'yi gizli bir token olarak kullanmak güvenli mi?",
      answer:
        "Tek korumanız olarak değil. crypto.randomUUID() değerlerini tahmin etmek zordur, ama RFC 9562, UUID'lerin tahmin edilmesinin zor olduğunu varsaymaya ve onları güvenlik yetkisi (security capability) olarak kullanmaya karşı uyarır. Oturum token'ları ya da API anahtarları için özel bir rastgele token üreteci kullanın ve token'ı bir sır olarak saklayın.",
    },
  ],
};
