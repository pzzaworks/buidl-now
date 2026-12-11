import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["ETH transferi (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["ERC20 transferi (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["DEX swap (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["Kontrat etkileşimi (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Ethereum Gas Ücreti Hesaplayıcı",
  features: [
    "Gas limiti, gas fiyatı ve ETH fiyatından gwei, ETH ve USD cinsinden işlem ücreti",
    "ETH transferleri, ERC-20 transferleri, DEX swap'leri, NFT transferleri ve kontrat çağrıları için hazır gas limitleri",
    "10, 20, 50 ve 100 gwei'lik hazır gas fiyatları",
    "İsteğe bağlı özel gas limiti",
    "Kesin bigint hesabı; küçük L2 ücretleri asla sıfır görünmez",
    "Sonuçlar siz yazdıkça güncellenir",
  ],
  body: (
    <>
      <Section title="Bir işlem ücretini tahmin edin">
        <P>Bir işlem türü seçin, bir gas fiyatı ve bir ETH fiyatı girin, sonucu okuyun:</P>
        <List ordered>
          <Item>
            <strong>İşlem türü</strong> tipik bir gas limiti belirler:{" "}
            <strong>ETH transferi</strong> 21.000, <strong>ERC20 transferi</strong> 65.000,{" "}
            <strong>NFT transferi</strong> 100.000, <strong>DEX swap</strong> 150.000 ve{" "}
            <strong>Kontrat etkileşimi</strong> 200.000.
          </Item>
          <Item>
            <strong>Gas fiyatı (Gwei)</strong>, gas biriminin fiyatıdır. Altındaki düğmeler{" "}
            <strong>Düşük</strong> (10), <strong>Orta</strong> (20), <strong>Yüksek</strong> (50)
            ya da <strong>Çok yüksek</strong> (100) değerini girer.
          </Item>
          <Item>
            <strong>ETH fiyatı (USD)</strong> ücreti dolara çevirir.
          </Item>
          <Item>
            <strong>Özel gas limiti (isteğe bağlı)</strong>, gerçek değeri biliyorsanız (örneğin{" "}
            <C>eth_estimateGas</C> çıktısından ya da geçmiş bir işlemden) hazır limitin yerine
            geçer. Yer tutucusu, yerine geçtiği hazır değeri gösterir; örneğin{" "}
            <C>Varsayılan: 21,000</C>.
          </Item>
        </List>
        <P>
          <strong>Gas limiti</strong>, <strong>Toplam Gwei</strong>, <strong>Toplam ETH</strong> ve{" "}
          <strong>Toplam USD</strong> siz yazdıkça güncellenir. <strong>Sıfırla</strong>, özel
          limit olmadan 20 gwei ve 2.500 $ ile bir ETH transferine geri döner.
        </P>
        <P>
          Araç hiçbir şeyi dışarıdan sorgulamaz. Gas fiyatı ve ETH fiyatı sizin yazdığınız
          sayılardır; 20 gwei ve 2.500 $ başlangıç değerleri yalnızca varsayılandır, güncel ağ ya
          da piyasa verisi değildir. Hesaplama tarayıcınızda, hiçbir ağ isteği yapılmadan çalışır.
        </P>
      </Section>

      <Section title="Ücret nasıl hesaplanır?">
        <Pre label="Formül">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="Çözümlü örnekler">
          <P>Bu örnek girdilerle araç şunları gösterir:</P>
          <Table
            head={["İşlem türü", "Gwei", "ETH fiyatı", "Toplam Gwei", "Toplam ETH", "Toplam USD"]}
            rows={exampleRows}
          />
          <P>
            20 gwei ile düz bir ETH transferi, ETH&apos;nin değeri ne olursa olsun 420.000 gwei,
            yani 0,00042 ETH tutar. Yalnızca dolar sütunu girdiğiniz ETH fiyatına bağlıdır.
          </P>
        </SubSection>
      </Section>

      <Section title="EIP-1559 altında gas fiyatı">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>&apos;dan bu yana bir
          işlem tek bir gas fiyatı belirlemez. Bir <C>maxFeePerGas</C> ve bir{" "}
          <C>maxPriorityFeePerGas</C> belirler; gas başına gerçekte ödenen fiyat, bloğun base
          fee&apos;si artı priority fee&apos;dir (bahşiş) ve hiçbir zaman <C>maxFeePerGas</C>{" "}
          değerini aşmaz. Base fee yakılır, bahşiş ise blok önerici (proposer) tarafına gider.
        </P>
        <P>
          Bu araçta tek bir <strong>Gas fiyatı (Gwei)</strong> alanı vardır. Bir işlemin ne kadar
          tutacağını tahmin etmek için base fee ile ödemeyi planladığınız bahşişin toplamını girin.
          En fazla ne kadar tutabileceğini görmek için <C>maxFeePerGas</C> değerinizi girin.{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">ethereum.org gas sayfası</Ext>{" "}
          ücret piyasasını daha ayrıntılı anlatır.
        </P>
        <SubSection title="Gas limiti ve kullanılan gas">
          <P>
            Bir işlemin limitine değil, gerçekte kullandığı gas&apos;a ödeme yaparsınız; kullanılmayan
            kısım ücretlendirilmez. Limit yalnızca harcanabilecek miktarı sınırlar; gas&apos;ı biten
            bir işlem revert eder ve yine de kullandığı gas&apos;ın ücretini öder. Araç limitle
            çarptığı için cömert bir özel limitle olası ücreti değil, bir üst sınırı gösterir.
          </P>
          <P>
            Yalnızca kodu olmayan bir adrese yapılan düz ETH transferinin 21.000 gas&apos;ı
            sabittir. Diğer hazır değerler kabaca tipik değerlerdir: gerçek bir ERC-20 transferi,
            swap ya da NFT transferi kontrata, rotaya ve depolama durumuna göre daha fazla ya da
            daha az kullanır. Değeri sıfır olan bir depolama slotuna yazmak (örneğin yeni bir
            sahibe yapılan ilk transfer), zaten bir değer tutan slotu güncellemekten daha pahalıdır.
          </P>
        </SubSection>
      </Section>

      <Section title="Hassasiyet ve sınırlar">
        <List>
          <Item>
            <strong>Her toplam, wei cinsinden kesin ücretten gelir.</strong> Araç, viem&apos;in{" "}
            <C>parseGwei</C> fonksiyonu gibi gas limitini gas fiyatıyla <C>bigint</C> wei olarak
            çarpar ve yalnızca bir sayıyı gösterim için biçimlendirirken yuvarlar. Bu yüzden ETH
            ve USD toplamları her zaman aynı miktarı ifade eder: 0,5 gwei&apos;de bir transfer{" "}
            <C>0.0000105</C> ETH gösterir; 2.500 $ fiyatla bu 0,02625 $ eder ve <C>$0.03</C>{" "}
            olarak gösterilir.
          </Item>
          <Item>
            <strong>Toplam ETH kesindir.</strong> Wei&apos;ye kadar her basamağı gösterir; bu
            yüzden L2&apos;lerde yaygın olan çok düşük gas fiyatları asla yuvarlanıp kaybolmaz: 0,1
            gwei&apos;de bir transfer 2.100 gwei eder ve <C>0.0000021</C> ETH gösterir; 0,001
            gwei&apos;de ise <C>0.000000021</C> ETH gösterir.
          </Item>
          <Item>
            <strong>
              Toplam USD sente, bir sentin altında ise 3 anlamlı basamağa yuvarlanır.
            </strong>{" "}
            2.000 $ fiyatla 0,1 gwei&apos;lik transfer 0,00 $ yerine <C>$0.0042</C>, 2.500 $
            fiyatla 0,001 gwei&apos;lik transfer ise <C>$0.0000525</C> gösterir. Bir sent ve üzeri
            tutarlar iki ondalık basamağa yarımdan yukarı yuvarlanır.
          </Item>
          <Item>
            <strong>Toplam Gwei her ondalığı korur</strong> ve tarayıcınızın sayı biçimine göre
            binlik ayırıcılar kullanır: 0,123456 gwei × 21.000, İngilizce biçimde{" "}
            <C>2,592.576</C> gösterir. 9&apos;dan fazla ondalık basamaklı gas fiyatları,{" "}
            <C>parseGwei</C> fonksiyonunun yaptığı gibi en yakın wei&apos;ye yuvarlanır.
          </Item>
          <Item>
            <strong>Özel gas limitleri tam sayıdır.</strong> Ondalık kısım atılır (<C>21000.9</C>{" "}
            21.000 olarak kullanılır); boş, sıfır ya da negatif bir değer hazır değere geri döner.
          </Item>
          <Item>
            <strong>Boş fiyatlar sıfır sayılır.</strong> Gas fiyatını ya da ETH fiyatını silmek
            hata yerine 0 toplamını verir. Negatif ya da hatalı biçimli fiyatlar da sıfır sayılır.
          </Item>
          <Item>
            <strong>L1 veri ücretleri dahil değildir.</strong> Optimism, Arbitrum ya da Base gibi
            rollup&apos;lar, L2 yürütme gas&apos;ına ek olarak işlem verisini Ethereum&apos;a
            yazmanın ücretini de alır. Araç yalnızca gas ile gas fiyatının çarpımını hesaplar.
          </Item>
        </List>
      </Section>

      <Section title="Gerçek değerleri kodda alın">
        <P>
          Kesin bir tahmin için bir node&apos;a çağrının ihtiyaç duyduğu gas&apos;ı ve güncel ücret
          önerilerini sorun.{" "}
          <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext> ile:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          Foundry ile <C>cast gas-price</C> ve <C>cast base-fee</C> güncel fiyatları okur,{" "}
          <C>cast estimate</C> ise bir çağrının kullanacağı gas&apos;ı döndürür. Bu sayıları ETH ve
          USD&apos;ye çevirmek için araca yapıştırın.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Bir gas fiyatını ya da ücreti wei, gwei ve ETH arasında{" "}
            <ToolLink id="eth-unit-converter" locale="tr">
              ETH birim dönüştürücüsüyle
            </ToolLink>{" "}
            çevirin.
          </Item>
          <Item>
            İmzalı bir işlemin gas limiti ve ücret alanlarını{" "}
            <ToolLink id="transaction-decoder" locale="tr">
              işlem çözücüyle
            </ToolLink>{" "}
            okuyun.
          </Item>
        </List>
        <P>
          Daha fazlası için{" "}
          <PageLink href="/?category=web3" locale="tr">
            tüm Web3 geliştirici araçlarına
          </PageLink>{" "}
          göz atın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir Ethereum işlem ücreti nasıl hesaplanır?",
      answer:
        "İşlemin kullandığı gas'ı gas başına fiyatla çarpın. 20 gwei ile 21.000 gas'lık düz bir ETH transferi 420.000 gwei, yani 0,00042 ETH tutar. EIP-1559 altında gas başına fiyat, base fee ile priority fee'nin toplamıdır.",
    },
    {
      question: "Bir ETH transferi ne kadar gas kullanır?",
      answer:
        "Kodu olmayan bir adrese yapılan düz bir ETH transferi tam olarak 21.000 gas kullanır. Kontratlara yapılan transferler, ERC-20 transferleri ve swap'ler daha fazla kullanır; miktar kontrata bağlıdır.",
    },
    {
      question: "Bu gas tahmincisi canlı gas fiyatlarını ya da ETH fiyatlarını kullanıyor mu?",
      answer:
        "Hayır. Gas fiyatını ve ETH fiyatını kendiniz yazarsınız; 20 gwei ve 2.500 USD varsayılanları yalnızca başlangıç değerleridir. Araç hiçbir ağ isteği yapmaz.",
    },
    {
      question: "Gas limitinin tamamını mı öderim?",
      answer:
        "Hayır. Gerçekte kullanılan gas'ı ödersiniz; limitin geri kalanı ücretlendirilmez. Bir işlemin gas'ı biterse revert eder ve yine de tükettiği gas'ın ücretini öder.",
    },
  ],
};
