import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/token-launch-calculator-guide.test.tsx
// against the rendered tool. All supplies, ETH amounts and prices are example inputs.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Token lansman hesaplayıcı: ilk fiyat, piyasa değeri ve FDV",
  features: [
    "Toplam arz ve tahsis oranından likidite havuzuna giden token miktarı",
    "Havuzdaki ETH ve token'lardan token başına başlangıç fiyatı",
    "ETH cinsinden ilk piyasa değeri ve tam seyreltilmiş değer (FDV)",
    "İlk likidite pozisyonunun toplam değeri",
    "Havuz tahsisi için token dağılımı çubuğu, %0-100 dışında uyarıyla",
    "İsteğe bağlı hedef fiyat ve havuzu o fiyattan başlatmak için gereken ETH",
  ],
  body: (
    <>
      <Section title="Bir token lansmanının rakamlarını planlayın">
        <P>
          Alanları doldurun ve <strong>Lansman metriklerini hesapla</strong> düğmesine basın:
        </P>
        <List>
          <Item>
            <strong>Toplam token arzı</strong>: var olacak tüm token&apos;lar.
          </Item>
          <Item>
            <strong>Likidite havuzu tahsisi (%)</strong>: arzın havuza giden payı. Bunu yazdığınız
            anda bir <strong>Token dağılımı</strong> çubuğu paylaşımı gösterir; örneğin{" "}
            <C>Likidite Havuzu: %30</C> ve <C>Kalan: %70.0</C>.
          </Item>
          <Item>
            <strong>Likidite için ETH miktarı</strong>: bu token&apos;larla eşleştirdiğiniz ETH.
          </Item>
          <Item>
            <strong>İstenen ilk fiyat (token başına ETH)</strong>: isteğe bağlıdır, aşağıdaki nota
            bakın.
          </Item>
        </List>
        <P>
          Sonuçlar <strong>Likidite havuzu için token&apos;lar</strong>,{" "}
          <strong>Token başına gerçek fiyat (ETH)</strong>,{" "}
          <strong>İlk piyasa değeri (ETH)</strong>, <strong>Tam seyreltilmiş değer (ETH)</strong>{" "}
          ve <strong>LP token değeri (ETH)</strong> değerleridir; ardından kullanılan formüller ve
          kısa bir lansman kontrol listesi gelir. Bir alanı düzenlediğinizde sonuçlar yenilenmez;
          düğmeye yeniden basın. <strong>Hesaplayıcıyı sıfırla</strong> her şeyi temizler. Tüm
          değerler ETH cinsindendir: araç bir ETH fiyatı çekmez ve tarayıcınızda hiçbir ağ isteği
          yapmadan çalışır.
        </P>
        <SubSection title="İstenen fiyat isteğe bağlıdır">
          <P>
            <strong>İstenen İlk Fiyat</strong> alanını boş bırakabilirsiniz; sonuçlar ona bağlı
            değildir. Elde ettiğiniz fiyat her zaman ETH miktarının havuz token&apos;larına
            bölümüdür. Bir hedef fiyat girdiğinizde sonuçlar ayrıca{" "}
            <strong>İstenen fiyat için gereken ETH</strong> değerini de gösterir; bu değer geriye
            doğru <C>ETH = target price × tokens for pool</C> olarak hesaplanır. Örneğin
            0,00000005 ETH fiyatla 300.000.000 havuz token&apos;ı için <C>15.0000</C> ETH gerekir;
            15 ETH girmek ise <C>0.0000000500</C> fiyatını gösterir. Sıfır veya negatif bir hedef{" "}
            <C>İstenen başlangıç fiyatı pozitif bir sayı olmalıdır. Diğer sonuçlar bu değere bağlı değildir.</C>{" "}
            mesajını gösterir ve diğer sonuçlar yerinde kalır.
          </P>
        </SubSection>
      </Section>

      <Section title="Her sayı nasıl hesaplanır">
        <Pre label="Formüller">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="Çözümlü örnekler">
          <Table
            head={["Arz", "Havuz %", "ETH", "Havuz token'ları", "Fiyat (ETH)", "Piyasa değeri", "FDV", "LP değeri"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="Sonuçların varsayımları">
        <List>
          <Item>
            <strong>Yalnızca havuz token&apos;ları dolaşımdadır.</strong> Piyasa değeri yalnızca
            havuzdaki token&apos;ları sayar; bu yüzden her zaman eklediğiniz ETH&apos;ye eşittir.
            Ekip, satış veya airdrop token&apos;ları lansmanda kilitsizse gerçek dolaşımdaki arz ve
            piyasa değeri daha yüksektir.
          </Item>
          <Item>
            <strong>FDV, tahsis oranıyla ölçeklenir.</strong> FDV, ETH miktarının 100 ile çarpılıp
            havuz yüzdesine bölünmesidir: havuzda %30 varken ETH&apos;nin 3,33 katıdır, %100 varken
            piyasa değerine eşittir. Küçük bir havuz payı, az likiditeyle yüksek bir FDV verir.
          </Item>
          <Item>
            <strong>LP değeri ETH&apos;nin iki katıdır.</strong> Başlangıç fiyatında havuzun token
            tarafı, ETH tarafı kadar değerlidir. İşlemler başladığında pozisyonun değeri fiyatla
            birlikte hareket eder ve az ETH içeren bir havuz her işlemde çok hareket eder.{" "}
            <ToolLink id="uniswap-price-calculator" locale="tr">
              Uniswap Fiyat Hesaplayıcı
            </ToolLink>
            , belirli bir işlemin bu rezervler üzerindeki fiyat etkisini gösterir.
          </Item>
          <Item>
            <strong>Tam aralıklı, sabit çarpımlı bir havuz.</strong> ETH ÷ token olarak fiyat,
            Uniswap V2 tarzı bir havuz için geçerlidir. Bir V3 veya V4 havuzunda başlangıç fiyatını
            doğrudan havuzu oluşturan kişi belirler ve yoğunlaştırılmış (concentrated) bir pozisyon,
            iki tarafın bu oranda olmasını gerektirmez.
          </Item>
        </List>
        <P>
          Araç yalnızca aritmetik yapar. Bir arzın, tahsisin veya fiyatın bir proje için mantıklı
          olup olmadığını söylemez.
        </P>
      </Section>

      <Section title="Hassasiyet ve girdi sınırları">
        <List>
          <Item>
            <strong>Fiyat 10 ondalık basamaklıdır.</strong> Çok ucuz token&apos;lar sıfıra
            yuvarlanır: 1.000.000.000.000 arz, havuzda %50 ve 1 ETH ile fiyat{" "}
            <C>0.0000000000</C> olarak görünür; piyasa değeri (<C>1.00</C>) ve FDV (<C>2.00</C>) ise
            yine doğrudur. Daha fazla basamak için ETH&apos;yi havuz token&apos;larına kendiniz
            bölün.
          </Item>
          <Item>
            <strong>Havuz token&apos;ları tarayıcınızın sayı biçimini kullanır</strong> ve en fazla 3
            ondalık basamak gösterir: 1.000&apos;in %33,3333&apos;ü <C>333.333</C> olarak görünür.
          </Item>
          <Item>
            <strong>Tahsis 0&apos;dan büyük ve en fazla 100 olmalıdır.</strong> Aksi halde hiçbir
            sonuç görünmez ve dağılım çubuğu{" "}
            <C>Likidite havuzu payı %0&apos;dan büyük ve en fazla %100 olmalıdır. Çubuk %0-100 aralığıyla sınırlanır.</C>{" "}
            mesajını gösterir. Çubuğun kendisi bu aralıkla sınırlandırılır; bu yüzden %101,{" "}
            <C>Likidite Havuzu: %100</C> ve <C>Kalan: %0.0</C> olarak çizilir, asla negatif bir
            kalan olarak çizilmez. Arz ve ETH pozitif olmalıdır; aksi halde hiçbir sonuç görünmez.
          </Item>
        </List>
      </Section>

      <Section title="Plandan havuza">
        <P>
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>{" "}
          tarzı bir borsada yeni bir çifte ilk likiditeyi ekleyen kişi, yatırılan iki miktarın
          oranı olarak onun fiyatını belirler. Çift rezervlerle zaten mevcutsa router bunun yerine
          likiditeyi mevcut oranda ekler. İlk yatırım <C>sqrt(amount0 × amount1) - 1000</C> LP
          token&apos;ı mint eder; <C>MINIMUM_LIQUIDITY</C>&apos;nin 1.000 birimi sonsuza dek
          kilitlenir.
        </P>
        <P>
          Kontratlar token miktarlarını ham tamsayılar olarak alır; bu yüzden 18 ondalıklı
          300.000.000 token, <C>300000000</C> ve ardından 18 sıfırdır.{" "}
          <ToolLink id="token-decimals-converter" locale="tr">
            Token Ondalık Dönüştürücü
          </ToolLink>{" "}
          bu dönüşümü yapar;{" "}
          <ToolLink id="gas-estimator" locale="tr">
            Gas Fiyat Tahmincisi
          </ToolLink>{" "}
          ise deploy ve likidite işlemleri için ETH bütçelemeye yardımcı olur.
        </P>
        <P>
          Daha fazlası için{" "}
          <PageLink href="/?category=web3" locale="tr">
            tüm Web3 geliştirici araçlarına
          </PageLink>{" "}
          bakın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir likidite havuzunda bir token'ın başlangıç fiyatı nasıl belirlenir?",
      answer:
        "Uniswap V2 gibi sabit çarpımlı bir havuzda bunu ilk likidite belirler: fiyat, yatırılan ETH'nin yatırılan token'lara bölümüdür. 300.000.000 token ile 10 ETH, token başına yaklaşık 0.0000000333 ETH verir.",
    },
    {
      question: "İlk piyasa değeri neden her zaman ETH miktarına eşit?",
      answer:
        "Hesaplayıcı, lansmanda yalnızca havuzdaki token'ların dolaşımda olduğunu varsayar. Piyasa değeri bu token'lar çarpı fiyattır, fiyat da ETH'nin aynı token'lara bölümüdür; bu yüzden sonuç ETH miktarıdır. Lansmanda başka token'lar kilitsizse gerçek piyasa değeri daha yüksektir.",
    },
    {
      question: "Burada piyasa değeri ile FDV arasındaki fark nedir?",
      answer:
        "Piyasa değeri yalnızca havuz token'larını sayar; tam seyreltilmiş değer ise aynı fiyattan tüm arzı sayar. Arzın %30'u havuzdayken FDV, 100 / 30, yani piyasa değerinin yaklaşık 3,33 katıdır.",
    },
    {
      question: "İstenen ilk fiyat sonuçları değiştirir mi?",
      answer:
        "Hayır. İsteğe bağlıdır ve gösterilen fiyat her zaman ETH miktarının havuz token'larına bölümüdür. Bir fiyat girerseniz hesaplayıcı ayrıca o fiyattan başlamak için gereken ETH'yi de gösterir; bu, hedef fiyat çarpı havuz token'larıdır: 0,00000005 ETH fiyatla 300.000.000 havuz token'ı için 15 ETH gerekir.",
    },
  ],
};
