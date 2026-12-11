import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "Blok numarasından zaman damgasına dönüştürücü",
  features: [
    "Bir blok numarasının zaman damgasını tahmin eder",
    "Bir Unix zaman damgasındaki ya da tarihteki blok numarasını tahmin eder",
    "Ethereum, Polygon, BSC, Arbitrum ve Optimism blok süreleri",
    "Her zincir için yerleşik, yakın tarihli bir referans blok ya da kendi referans noktanız",
    "Binlik ayırıcılı sayıları kabul eder",
    "Seçili zincir için günlük blok sayısı",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir bloğun zamanını ya da bir zamanın bloğunu tahmin edin">
        <P>
          <strong>Zincir seç</strong> altından bir zincir, ardından bir mod seçin:{" "}
          <strong>Blok → zaman damgası</strong> ya da <strong>Zaman damgası → blok</strong>.{" "}
          <strong>Blok numarası</strong> (ya da bir <strong>Hedef zaman damgası (Unix)</strong>{" "}
          veya <strong>Hedef tarih</strong>) girin ve <strong>Dönüştür</strong> düğmesine basın.
          Sonuçta tahmini blok ya da Unix zaman damgası, tarayıcınızın saat dilimindeki tarih ve
          altında ISO 8601 UTC biçimi, günlük blok sayısı ve kullanılan blok süresi gösterilir.
        </P>
        <P>
          Araç zinciri sorgulamaz. Her zincir için sabit bir blok süresini, zaman damgası bilinen
          bir blok olan referans noktasına olan uzaklıkla çarpar:
        </P>
        <Pre label="Formüller">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          <strong>Referans blok</strong> ve <strong>Referans zaman damgası</strong> alanlarını boş
          bırakırsanız araç, seçili zincirin başlık zaman damgası yerleşik olarak bulunan yakın
          tarihli bir bloğunu kullanır ve sonucun altındaki bir not bu bloğu belirtir. Bunun yerine
          kendi referansınızı kullanmak için iki alanı da doldurun; yalnızca birini doldurmak
          hatadır.
        </P>
        <Table
          caption="Blok süreleri ve yerleşik referanslar"
          head={["Zincir", "Kullanılan blok süresi", "Günlük blok sayısı", "Yerleşik referans"]}
          rows={[
            ["Ethereum", "12 sn", "7.200", "1796908139 anındaki 26.600.000 numaralı blok"],
            ["Polygon", "1,5 sn", "57.600", "1796905507 anındaki 98.800.000 numaralı blok"],
            ["BSC", "0,45 sn", "192.000", "1796666834 anındaki 138.000.000 numaralı blok"],
            ["Arbitrum", "0,25 sn", "345.600", "1796360537 anındaki 530.000.000 numaralı blok"],
            ["Optimism", "2 sn", "43.200", "1795598777 anındaki 160.000.000 numaralı blok"],
          ]}
        />
        <P>
          Sayı alanları binlik ayırıcıları kabul eder; bu yüzden <C>20,000,000</C>,{" "}
          <C>20_000_000</C> ve <C>20 000 000</C>, hepsi 20.000.000 numaralı bloğu ifade eder. Tam
          sayı olmayan başka her şey, örneğin <C>20abc</C> ya da <C>1,0000</C>, bir hatayla
          reddedilir. Zinciri ya da modu değiştirmek sonucu temizler ama referans noktası da dahil
          yazdıklarınızı korur. Her şey tarayıcınızda hesaplanır ve girdiğiniz hiçbir şey bir yere
          gönderilmez.
        </P>
      </Section>

      <Section title="Çözümlü bir örnek ve ne kadar saptığı">
        <P>
          Ethereum&apos;daki 20.000.000 numaralı bloğun başlık zaman damgası{" "}
          <C>1717281407</C>&apos;dir. Bu referansla 21.000.000 numaralı blok şöyle hesaplanır:
        </P>
        <Pre label="Blok → zaman damgası, Ethereum">{`
Referans blok            20000000
Referans zaman damgası   1717281407
Blok numarası            21000000

Unix zaman damgası       1729281407
ISO:                     2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          21.000.000 numaralı bloğun gerçek zaman damgası <C>1729345547</C>&apos;dir, yani 64.140
          saniye (neredeyse 18 saat) sonra. Ethereum&apos;da her 12 saniyede bir slot vardır, ancak
          bazı slotlarda blok üretilmez; bu yüzden bir milyon blok 12 milyon saniyeden uzun sürer.
          Ters yönde ise gerçek zaman damgası <C>1729345547</C>, 21.000.000 yerine{" "}
          <C>21,005,345</C> numaralı bloğa dönüşür.
        </P>
        <P>
          Hata, referansa olan uzaklıkla birlikte büyür. Referans alanları boşken aynı zaman damgası
          yerleşik 26.600.000 numaralı bloktan geriye doğru sayılır ve <C>20,969,784</C> numaralı
          bloğa denk gelir; 18.000.000 numaralı blok ise <C>1693708139</C>{" "}
          (2023-09-03T02:28:59Z) olarak hesaplanır, bu da gerçek zaman damgası{" "}
          <C>1693066895</C>&apos;ten 641.244 saniye (yaklaşık 7,4 gün) sonrasıdır. Eski bloklar
          için hedefinize yakın bir referans girin. Zincirler kendi nedenleriyle de sapar:
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong> blokları sabit bir saate göre değil, işlemler geldikçe üretir;
            bu yüzden 0,25 saniye yalnızca kaba bir ortalamadır.{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              Blok numarası ve zaman belgeleri
            </Ext>{" "}
            ayrıca orada bir kontrat içindeki <C>block.number</C> değerinin neden bir Ethereum blok
            numarası döndürdüğünü açıklar.
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong> ve <strong>Polygon</strong> geçmişteki hard fork&apos;larda
            blok aralıklarını kısalttı (BSC 3 saniyeyle, Polygon yaklaşık 2 saniyeyle başladı); bu
            yüzden güncel blok süresi eski bloklar için geçerli değildir. Hedefinize yakın bir
            referans noktası kullanın.
          </Item>
          <Item>
            <strong>Ethereum</strong>&apos;da The Merge (15.537.394 numaralı blok) öncesinde
            ortalama yaklaşık 13 saniyelik proof-of-work blokları vardı. Referansı, bu bloğa göre
            hedefinizle aynı tarafta tutun.
          </Item>
        </List>
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>Eşleşen blok olmadan Şimdiyi kullan&apos;a basmak.</strong>{" "}
            <strong>Şimdiyi kullan</strong> yalnızca referans zaman damgasını şu anki zamanla
            doldurur. Referans blok, zincirin o anki en son blok numarası olmalıdır ve bir
            explorer&apos;dan ya da bir node&apos;dan alınır; iki alandan yalnızca biri doluysa araç
            diğerini ister.
          </Item>
          <Item>
            <strong>Saniye yerine milisaniye.</strong> Blok zaman damgaları Unix saniyesidir, güncel
            tarihler için 10 basamaklıdır. JavaScript&apos;in <C>Date.now()</C> fonksiyonundan gelen
            13 basamaklı bir değer milisaniye cinsindendir.
          </Item>
          <Item>
            <strong>Başka bir zincirden referans.</strong> Referans noktası,{" "}
            <strong>Zincir seç</strong> altında seçili zincirden gelmelidir; bir zincirdeki blok
            numarası başka bir zincirde hiçbir şey ifade etmez.
          </Item>
        </List>
        <P>
          Bir <strong>Hedef tarih</strong>, UTC gece yarısı olarak okunur: <C>2024-10-19</C>,{" "}
          <C>1729296000</C> olur ve bu da yukarıdaki 20.000.000 numaralı blok referansıyla{" "}
          <C>21,001,216</C> numaralı bloğa dönüşür. Blok tahminleri aşağı yuvarlanır ve zincirin
          ilk bloğundan önceki bir zaman reddedilir.
        </P>
      </Section>

      <Section title="Kesin değeri almak">
        <P>
          Her blok başlığı kendi zaman damgasını saklar; bu yüzden tahmin yerine gerçek değere
          ihtiyacınız olduğunda bir node&apos;a sorun.{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          JSON-RPC metodu bunu hex olarak döndürür ve{" "}
          <Ext href="https://getfoundry.sh/cast/overview">Foundry&apos;nin cast aracında</Ext> iki
          yön için de komutlar vardır:
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          Tahmin yine de planlama için işe yarar: 2 günlük bir timelock&apos;un kaç bloğu
          kapsadığını ya da belirli bir blokta biten bir yönetişim oylamasının yaklaşık ne zaman
          kapanacağını bulmak gibi. Unix sonucunu başka biçimlere çevirmek için{" "}
          <ToolLink id="epoch-converter" locale="tr">Unix zaman damgası dönüştürücüyü</ToolLink>{" "}
          kullanın. Saniye cinsinden ölçülen gecikmeler için{" "}
          <ToolLink id="timelock-transaction-builder" locale="tr">timelock işlem
          oluşturucu</ToolLink>, zamanlanmış çağrıyı hazırlamanıza yardımcı olur.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir Ethereum blok numarasını tarihe nasıl dönüştürürüm?",
      answer:
        "Kesin bir yanıt için blok başlığını okuyun: eth_getBlockByNumber, zaman damgasını Unix saniyesi olarak döndürür. Bir tahmin için bloğu bu dönüştürücüye girin; araç Ethereum'da yerleşik yakın tarihli bir bloktan ya da girdiğiniz referans blok ve zaman damgasından başlayarak blok başına 12 saniye ekler.",
    },
    {
      question: "Günde kaç blok üretilir?",
      answer:
        "Bu aracın kullandığı blok süreleriyle: Ethereum'da 7.200 (12 sn), Polygon'da 57.600 (1,5 sn), BSC'de 192.000 (0,45 sn), Arbitrum'da 345.600 (0,25 sn) ve Optimism'de 43.200 (2 sn). Gerçek sayılar farklıdır, çünkü Ethereum bazı slotları kaçırır ve Arbitrum blokları talep üzerine oluşturur.",
    },
    {
      question: "Tahmin neden blok explorer'dakinden farklı?",
      answer:
        "Araç her bloğun tam olarak zincirin blok süresi kadar sürdüğünü varsayar. Gerçek zincirler slot atlar, blokları düzensiz üretir ya da bir hard fork'ta blok sürelerini değiştirmiştir; bu yüzden hata, referans bloğa olan uzaklıkla birlikte büyür. Ethereum'da 20.000.000 numaralı bloktan 21.000.000 numaralı bloğa kadar tahmin yaklaşık 18 saat erken kalır.",
    },
    {
      question: "Bir referans bloğa ihtiyacım var mı?",
      answer:
        "Hayır. Referans olmadan araç, seçili zincirin başlık zaman damgası bilinen yakın tarihli bir bloğundan saymaya başlar. O bloktan uzak bloklar veya tarihler için daha iyi bir tahmin elde etmek üzere hedefinize yakın bir referans blok ve zaman damgasını girin.",
    },
    {
      question: "Dönüştürücü bir RPC node'unu çağırıyor mu?",
      answer:
        "Hayır. Hesaplamayı tarayıcınızda sabit blok sürelerinden ve yerleşik ya da sizin yazdığınız referans noktasından yapar ve ağ üzerinden hiçbir şey göndermez.",
    },
  ],
};
