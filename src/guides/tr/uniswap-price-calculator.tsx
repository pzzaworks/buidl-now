import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Uniswap V2 swap fiyatı ve fiyat etkisi hesaplayıcı",
  features: [
    "Uniswap V2 sabit çarpım formülüyle (x * y = k) havuz rezervlerinden swap çıktısı",
    "token1'in token0 cinsinden spot (orta) fiyatı",
    "Ücret ve fiyat etkisi ayrı değerler olarak gösterilir",
    "İşlemin yol açtığı fiyat hareketi için geçici kayıp",
    "%0.01, %0.05, %0.3 ve %1 ücret kademeleri, hepsi V2 formülüne uygulanır",
  ],
  body: (
    <>
      <Section title="Havuz rezervlerinden bir swap hesaplayın">
        <P>
          Havuzun <strong>Rezerv Token0</strong> ve <strong>Rezerv Token1</strong> değerlerini,
          satmak istediğiniz <strong>Giren miktar (Token0)</strong> değerini girin, bir{" "}
          <strong>Havuz ücreti</strong> seçin (%0.01, %0.05, %0.3 veya %1.0; başlangıçta %0.3
          seçilidir) ve <strong>Fiyat ve çıktıyı hesapla</strong> düğmesine basın. Araç şunları
          gösterir:
        </P>
        <List>
          <Item>
            <strong>Fiyat (Token0 başına Token1)</strong>: işlemden önceki orta (spot) fiyat,
            reserve1 ÷ reserve0.
          </Item>
          <Item>
            <strong>Çıkan miktar (Token1)</strong>: swap&apos;in ücret düşüldükten sonra
            döndürdüğü miktar.
          </Item>
          <Item>
            <strong>Ücret (Token0)</strong>: girdinin, havuzun likidite sağlayıcılar için ayırdığı
            kısmı, amountIn × fee.
          </Item>
          <Item>
            <strong>Fiyat etkisi (%)</strong>: ücret hariç, gerçekleşme fiyatının orta fiyatın ne
            kadar altında kaldığı.
          </Item>
          <Item>
            <strong>Geçici kayıp (%)</strong>: fiyat bu işlemin bıraktığı yerde kalsaydı bir
            likidite sağlayıcının göreceği kayıp.
          </Item>
        </List>
        <P>
          Swap her zaman token0&apos;dan token1&apos;e doğru yapılır; diğer yönü modellemek için
          iki rezervin yerini değiştirin. Rezervler ve miktarlar, seçtiğiniz birimde (genellikle
          tam token) düz sayılardır ve zincirden hiçbir şey okunmaz. Girdileri düzenlediğinizde
          sonuçlar güncellenmez, bu yüzden düğmeye yeniden basın. Bir rezerv veya miktar boş, sıfır
          ya da negatifse sonuçlar hiçbir mesaj gösterilmeden kaybolur.{" "}
          <strong>Hesaplayıcıyı sıfırla</strong> her şeyi temizler. Hesaplamalar tarayıcınızda,
          ağ isteği olmadan çalışır.
        </P>
      </Section>

      <Section title="Sabit çarpım formülü">
        <P>
          Bir <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> havuzu, ücreti
          girdiden aldıktan sonra iki rezervinin çarpımını, <C>x * y = k</C>, swap boyunca sabit
          tutar. Araç aynı kuralı uygular, yalnızca bu kuralı:
        </P>
        <Pre label="Formüller">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          V2 kontratları çıktıyı tamsayılarla hesaplar ve %0.3 ücreti 997/1000 olarak yazar:{" "}
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>. Aşağıdaki
          havuz için ikisi de 197.4316 token çıktı verir.
        </P>
        <SubSection title="Uygulamalı örnek">
          <P>
            10.000 token0 ve 20.000 token1 rezervleriyle, %0.3 ücretle 100 token0&apos;lık bir swap{" "}
            <C>2.000000</C> fiyat, <C>197.431607</C> token1 çıktı, <C>0.300000</C> token0 ücret,{" "}
            <C>0.9872</C>% fiyat etkisi ve <C>0.0049</C>% geçici kayıp verir. Ücret veya kayma
            olmasaydı 100 token0, 200 token1 alırdı. Eksik 2.57&apos;nin 0.60&apos;ı ücrettir (2
            orta fiyatından 0.3 token0) ve 1.97&apos;si eğri boyunca harekettir; fiyat etkisinin
            ölçtüğü de budur: havuza ulaşan 99.7 token0, 2 yerine 1.980257 fiyatından alım yapar.
          </P>
          <P>
            Ücret kademesi en çok, fiyat etkisinin çok küçük olduğu derin havuzlarda önemlidir.
            1.000.000 ve 1.000.000&apos;luk bir havuza 1.000 swap yapıldığında:
          </P>
          <Table head={["Havuz ücreti", "Çıkan Miktar", "Ücret (Token0)", "Fiyat etkisi (%)"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="Sonuçlar nasıl okunur">
        <SubSection title="Ücret ve fiyat etkisi ayrıdır">
          <P>
            Ücret girdiden alınır ve <strong>Ücret (Token0)</strong> alanında gösterilir. Fiyat
            etkisi onu dışarıda bırakır: havuza ulaşan girdinin gerçekleşme fiyatını, amountOut ÷
            amountInAfterFee, orta fiyatla karşılaştırır. Yukarıdaki derin havuzda fiyat etkisi her
            kademe için %0.1 civarında kalırken ücret 0.1&apos;den 10 token0&apos;a çıkar; yani
            yüksek kademelerdeki düşük çıktı, fiyattaki daha büyük bir hareketten değil, ücretten
            kaynaklanır. Orta fiyata göre toplam maliyeti görmek için ücret yüzdesini fiyat
            etkisine ekleyin; yüksek kademelerde havuza biraz daha küçük bir miktar ulaştığı için
            etkinin kendisi de biraz düşer.
          </P>
        </SubSection>
        <SubSection title="İşlemin fiyat hareketinden doğan geçici kayıp">
          <P>
            Swap&apos;ten sonra havuzda reserve0 + amountIn (ücret havuzda kalır) ve reserve1 -
            amountOut bulunur. Araç bu yeni fiyatın eskisine oranı olan r&apos;yi alır ve standart{" "}
            <C>2 × √r / (1 + r) - 1</C> formülünü uygulayarak sonucu pozitif bir yüzde olarak
            gösterir. Bu, fiyat orada kalsaydı, kazanılan ücretlerden önce, iki tokeni basitçe
            tutmaya kıyasla oluşan kayıptır. Küçük bir işlem onu neredeyse hiç değiştirmez
            (yukarıdaki derin havuzda <C>0.0000</C>%), buna karşılık 1.000 ve 1.000&apos;lik bir
            havuza 1.000 swap yapmak <C>3.000000</C> ücretten sonra <C>499.248873</C> döndürür,{" "}
            <C>49.9249</C>% fiyat etkisine sahiptir ve fiyatı <C>19.9640</C>% geçici kayba yetecek
            kadar hareket ettirir.
          </P>
        </SubSection>
      </Section>

      <Section title="Yalnızca V2 hesaplaması, V3 ücret kademeleriyle">
        <P>
          Hesaplayıcı Uniswap V2 sabit çarpım hesaplamasını uygular, başka bir şeyi değil. Bir V2
          havuzu her zaman %0.3 alır; %0.01, %0.05 ve %1, ücretleri karşılaştırabilmeniz için
          sunulan{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext> ücret
          kademeleridir, ancak aynı V2 formülüne uygulanırlar. V3 ve V4 havuzları likiditeyi fiyat
          aralıklarında yoğunlaştırır ve V4 havuzları swap&apos;i değiştiren hook&apos;lar
          çalıştırabilir. Bir V3 swap&apos;i mevcut aralığın içinde kaldığı sürece havuz, daha büyük
          &quot;sanal&quot; rezervlere sahip bir V2 havuzu gibi davranır; ancak araç bu likiditenin
          nerede durduğunu göremez, bu yüzden bir V3 veya V4 havuzu için sonucu kaba bir tahmin
          olarak değerlendirin. Kesin bir fiyat teklifi için havuzun Quoter kontratını çağırın ya
          da swap&apos;i simüle edin.
        </P>
      </Section>

      <Section title="sqrtPriceX96 ve tick'lerden V3 fiyatı okumak">
        <P>
          Hesaplayıcı V3 havuz durumunu okumaz, ama çoğu zaman onu kullanabilmek için önce bir
          fiyata çevirmeniz gerekir. Bir V3 havuzu, fiyatın karekökünü Q64.96 sabit noktalı sayı
          olarak tutan <C>sqrtPriceX96</C> değerini ve mevcut <C>tick</C> değerini saklar. İkisi de
          ham birimlerde token0 başına token1&apos;i tanımlar, bu yüzden token ondalıklarının yine
          de uygulanması gerekir:
        </P>
        <Pre label="Formüller">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          Örnek: bir USDC/WETH havuzunda token0, adresi daha küçük sıralandığı için USDC&apos;dir
          (6 ondalık), token1 ise WETH&apos;tir (18 ondalık). WETH başına 2.000 USDC&apos;lik örnek
          bir fiyatta:
        </P>
        <Pre label="Örnek bir fiyatta USDC/WETH">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          Her tick fiyatta %0.01&apos;lik bir adımdır ve USDC token0 olduğu için daha yüksek bir
          tick, WETH&apos;in daha düşük bir dolar fiyatı anlamına gelir. Hesaplayıcıyı böyle bir
          havuzla kullanmak için miktarları önce tam tokene çevirin; örneğin{" "}
          <ToolLink id="token-decimals-converter" locale="tr">token ondalık dönüştürücüyle</ToolLink>.
        </P>
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>Token sırası.</strong> Zincir üzerinde token0, bir arayüzde ilk listelenen
            değil, adresi daha küçük olan tokendir. Her rezervi doğru alana girin, yoksa fiyat ters
            çıkar.
          </Item>
          <Item>
            <strong>Karışık birimler.</strong> <C>getReserves()</C> ham tamsayılar döndürür. Ham
            değerleri girebilirsiniz, ancak o zaman Giren Miktar da ham token0 birimlerinde olmalıdır
            ve Fiyat ile Çıkan Miktar ham birimlerde olur. Fiyat etkisi ve geçici kayıp oran
            olduğundan iki durumda da aynı çıkar.
          </Item>
          <Item>
            <strong>Sonucu minimum çıktı olarak kullanmak.</strong> Araç JavaScript kayan noktalı
            sayılarını kullanır. Bu bir tahmin için yeterlidir, ancak gerçek bir swap için{" "}
            <C>amountOutMin</C> değerini güncel zincir üstü durumdan, bir kayma payıyla ve
            tamsayılarla hesaplayın.
          </Item>
        </List>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Bir havuzun başlangıç fiyatını, piyasa değerini ve FDV&apos;sini{" "}
            <ToolLink id="token-launch-calculator" locale="tr">token lansman hesaplayıcısıyla</ToolLink>{" "}
            planlayın.
          </Item>
          <Item>
            Swap işleminin kendisinin maliyetini{" "}
            <ToolLink id="gas-estimator" locale="tr">gas fiyatı tahmincisiyle</ToolLink> tahmin
            edin.
          </Item>
        </List>
        <P>
          Daha fazlası için{" "}
          <PageLink href="/?category=web3" locale="tr">tüm Web3 geliştirici araçlarına</PageLink>{" "}
          bakın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir Uniswap V2 swap'inin çıktısı nasıl hesaplanır?",
      answer:
        "Ücreti girdiden düşün, ardından amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee). 10.000 ve 20.000 rezervleriyle, %0.3 ücretle 100 tokenlik bir swap yaklaşık 197.43 token döndürür.",
    },
    {
      question: "Fiyat etkisi havuz ücretini içeriyor mu?",
      answer:
        "Hayır. Ücret, token0 cinsinden bir miktar olarak kendi satırında gösterilir; fiyat etkisi ise ücret sonrası girdinin gerçekleşme fiyatını, yani amountOut'un amountInAfterFee'ye bölümünü, orta fiyatla karşılaştırır. 10.000 ve 20.000 rezervleriyle, %0.3 ücretle 100 tokenlik bir swap'in ücreti 0.3 token0, fiyat etkisi ise %0.9872'dir.",
    },
    {
      question: "Hesaplayıcı Uniswap V3 havuzlarını destekliyor mu?",
      answer:
        "Hayır. %0.3'lük V2 ücretinin yanında %0.01, %0.05 ve %1'lik V3 ücret kademelerini sunar, ancak girdiğiniz rezervlere her zaman V2 sabit çarpım formülünü uygular. Yoğunlaştırılmış likiditeyi, tick'leri, sqrtPriceX96'yı veya V4 hook'larını modellemez, bu yüzden V3 ve V4 havuzları için sonuçlar kaba tahminlerdir.",
    },
    {
      question: "sqrtPriceX96'yı fiyata nasıl çeviririm?",
      answer:
        "Ham birimlerde token0 başına token1 elde etmek için sqrtPriceX96'yı 2^96'ya bölüp karesini alın, ardından 10^(decimals0 - decimals1) ile çarpın. Bir USDC/WETH havuzu için 500000000'luk ham fiyat, USDC başına 0.0005 WETH olur; bu da WETH başına 2.000 USDC demektir.",
    },
  ],
};
