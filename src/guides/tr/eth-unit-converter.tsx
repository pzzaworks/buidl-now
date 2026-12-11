import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "Bir ether"],
  ["0.01", "10000000", "10000000000000000", "Küçük bir transfer"],
  ["0.00000002", "20", "20000000000", "20 gwei'lik bir gas fiyatı"],
  ["0.000021", "21000", "21000000000000", "1 gwei'den 21.000 gas, düz bir transferin ücreti"],
  ["0.000000000000000001", "0.000000001", "1", "Var olan en küçük miktar"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "ETH Birim Dönüştürücü: Wei, Gwei ve Ether",
  features: [
    "Siz yazarken wei, gwei ve ETH arasında iki yönde de dönüştürme",
    "bigint değerleri üzerinde kesin tam sayı aritmetiği, kayan nokta yuvarlaması yok",
    "Katı girdi denetimi: geçersiz değerler ve bir wei'den küçük kesirler hata gösterir",
    "Üst sınır yok, uint256 maksimumuna kadar ve ötesinde",
    "Her alanda kopyalama düğmesi ve bir Sıfırla düğmesi",
  ],
  body: (
    <>
      <Section title="Wei, gwei ve ETH dönüştürün">
        <P>
          Dönüştürücüde üç alan vardır: <strong>Wei</strong>, <strong>Gwei (Shannon)</strong> ve{" "}
          <strong>ETH (Ether)</strong>. Herhangi birine bir miktar yazın, diğer ikisi her tuş
          vuruşunda güncellenir; ayrı bir dönüştür düğmesi yoktur. Her alanın bir kopyalama düğmesi
          vardır ve <strong>Sıfırla</strong> üçünü de <C>0</C> değerine döndürür. Bir alanı
          temizlemek de aynı şeyi yapar.
        </P>
        <P>
          Hesaplamalar viem&apos;in 18 ve 9 ondalıkla çalışan <C>parseUnits</C> fonksiyonunu (
          <C>parseEther</C> ve <C>parseGwei</C> fonksiyonlarının yaptığı şey) ve wei cinsinden{" "}
          <C>bigint</C> tam sayılarla çalışan <C>formatEther</C> ile <C>formatGwei</C>{" "}
          fonksiyonlarını kullanır. Girdi önce kontrol edilir, bu yüzden viem hiçbir zaman yuvarlama
          yapmak zorunda kalmaz. Sonuçlar her boyutta kesindir ve hiçbir zaman kayan nokta gürültüsü
          içermez. Her şey tarayıcınızda, hiçbir ağ isteği yapılmadan çalışır.
        </P>
      </Section>

      <Section title="Ethereum birimleri">
        <P>
          Wei, ether&apos;in en küçük birimidir ve protokolün bildiği tek birimdir: bakiyeler,
          değerler ve ücretler tam sayı wei olarak saklanır. Gwei ve ether gösterim birimleridir ve{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          üzerinde 10&apos;un kuvvetleri olarak tanımlanır:
        </P>
        <Table
          head={["Birim", "Wei cinsinden", "ETH cinsinden", "Tipik kullanım"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "İşlemlerdeki, kontratlardaki ve RPC yanıtlarındaki ham değerler"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "Gas fiyatları ve ücretler"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "İnsanlara gösterilen bakiyeler ve miktarlar"],
          ]}
        />
        <P>
          szabo (10^12 wei) ve finney (10^15 wei) gibi eski adlar da vardır, ancak bugün nadiren
          kullanılırlar ve araç yalnızca yukarıdaki üç birimi sunar.
        </P>
        <SubSection title="Yaygın dönüşümler">
          <P>Bir sütundan herhangi bir değer yazın, araç diğer ikisini doldurur:</P>
          <Table head={["ETH", "Gwei", "Wei", "Nedir"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="Alanlar neleri kabul eder">
        <List>
          <Item>
            <strong>Düz, negatif olmayan ondalık sayılar.</strong> ETH ve Gwei alanları rakamları ve
            en fazla bir noktayı kabul eder; yazarken <C>1.</C> ya da <C>.5</C> gibi yarım girdiler
            de buna dahildir. Wei alanı yalnızca rakam kabul eder, çünkü bir wei&apos;den küçük bir
            şey yoktur.
          </Item>
          <Item>
            <strong>Geçersiz girdi hata gösterir.</strong> Bilimsel gösterim (<C>1e18</C>), binlik
            ayırıcılar ya da ondalık virgül (<C>1,5</C>), eksi işareti (<C>-0.5</C>) veya baştaki
            bir boşluk metninizi alanda bırakır, onu geçersiz olarak işaretler ve altında{" "}
            <C>Yalnızca rakam ve en fazla bir nokta kullanarak negatif olmayan bir ondalık sayı girin.</C>{" "}
            mesajını gösterir. Değer yeniden geçerli olana kadar diğer iki alan temizlenir. Wei
            alanında bir nokta, bir işaret ya da <C>0x</C> hex,{" "}
            <C>Wei, yalnızca rakamlardan oluşan negatif olmayan bir tam sayı olmalıdır.</C>{" "}
            mesajını gösterir. Bir RPC yanıtındaki hex değeri dönüştürmek için onu önce{" "}
            <ToolLink id="number-base" locale="tr">sayı tabanı dönüştürücü</ToolLink> ile ondalığa
            çevirin.
          </Item>
          <Item>
            <strong>Fazla ondalık basamak yuvarlanmaz, hatadır.</strong> ETH&apos;nin 18, gwei&apos;nin
            9 ondalık basamağı vardır ve bir wei&apos;den küçük bir şey yoktur.{" "}
            <C>0.0000000000000000015</C> ETH (19 basamak) yazarsanız araç bir sonuç yerine{" "}
            <C>Çok fazla ondalık basamak: ETH en fazla 18 basamak alır. Daha küçük miktarlar wei ile ifade edilemez.</C>{" "}
            mesajını gösterir; <C>0.0000000005</C> gwei de Gwei için en fazla 9 basamakla aynı
            mesajı gösterir. viem&apos;in <C>parseEther</C> ve <C>parseGwei</C> fonksiyonları bunları
            sessizce 2 wei ve 1 wei olarak yuvarlardı. Sondaki sıfırlar sayılmaz:{" "}
            <C>1.0000000000</C> gwei, <C>1000000000</C> wei&apos;dir.
          </Item>
          <Item>
            <strong>Üst sınır yok.</strong> En büyük <C>uint256</C> olan 2^256 - 1 wei, tek bir
            basamak bile kaybetmeden{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH
            değerine dönüşür.
          </Item>
        </List>
      </Section>

      <Section title="Wei hesapları neden kayan noktalı sayı değil tam sayı gerektirir">
        <P>
          Bir JavaScript <C>number</C> değeri 64 bitlik bir kayan noktalı sayıdır. Tam sayıları
          yalnızca 2^53 - 1&apos;e (<C>9007199254740991</C>) kadar kesin tutar; bu da wei cinsinden
          yaklaşık 0,009 ETH&apos;dir. Bunun ötesinde basamaklar kaybolur:{" "}
          <C>Number(&quot;1000000000000000001&quot;)</C>, <C>1000000000000000000</C> olur. Ondalık
          kesirler de kesin değildir; bu yüzden önce çarpıp sonra dönüştürmek yanlış wei miktarları
          verir:
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          Miktarları girdi ve gösterim için metin olarak, geri kalan her şey için{" "}
          <C>bigint</C> (Solidity&apos;de <C>uint256</C>) olarak tutun. Dönüştürücünün izlediği
          yaklaşım budur; bu yüzden çıktısını bir işleme ya da bir teste güvenle yapıştırabilirsiniz.
        </P>
      </Section>

      <Section title="Birimleri kodda dönüştürün">
        <P>
          <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext> ile, aracın yaptığı
          dönüşümlerin aynısı:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity&apos;de sayı değişmezleri için{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            ether birimi sonekleri
          </Ext>{" "}
          vardır: <C>1 ether == 1e18</C>, <C>1 gwei == 1e9</C> ve <C>1 wei == 1</C>.{" "}
          <C>finney</C> ve <C>szabo</C> sonekleri Solidity 0.7.0&apos;da kaldırıldı. Foundry ile{" "}
          <C>cast to-wei 0.01 ether</C> ve <C>cast from-wei 21000000000000</C> komutları aynı
          dönüşümleri komut satırında yapar.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            ERC-20 token&apos;larının kendi ondalık basamak sayıları vardır ve bu sayı çoğu zaman 18
            değildir (USDC 6 kullanır). Onlar için{" "}
            <ToolLink id="token-decimals-converter" locale="tr">token ondalık dönüştürücüyü</ToolLink>{" "}
            kullanın.
          </Item>
          <Item>
            Gwei cinsinden bir gas fiyatını ETH ve USD cinsinden bir ücrete çevirmek için{" "}
            <ToolLink id="gas-estimator" locale="tr">gas fiyat tahmincisini</ToolLink> kullanın.
          </Item>
          <Item>
            Ham bir işlemden hex <C>value</C> ya da <C>gasPrice</C> okumak için{" "}
            <ToolLink id="transaction-decoder" locale="tr">işlem çözücüyü</ToolLink> veya{" "}
            <ToolLink id="number-base" locale="tr">sayı tabanı dönüştürücüyü</ToolLink> kullanın.
          </Item>
        </List>
        <P>
          Daha fazlası için{" "}
          <PageLink href="/?category=web3" locale="tr">tüm Web3 geliştirici araçlarına</PageLink>{" "}
          göz atın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir ETH kaç wei'dir?",
      answer:
        "Bir ETH, 10^18 wei, yani 1.000.000.000.000.000.000 wei'dir. Wei, ether'in en küçük birimidir ve zincir üzerindeki tüm miktarlar tam sayı wei olarak saklanır.",
    },
    {
      question: "Bir ETH kaç gwei'dir?",
      answer:
        "Bir ETH, 10^9 gwei, yani 1.000.000.000 gwei'dir; bir gwei ise 10^9 wei'dir. Gwei, gas fiyatlarının genellikle belirtildiği birimdir.",
    },
    {
      question: "Birimin izin verdiğinden fazla ondalık basamak girersem ne olur?",
      answer:
        "Dönüştürücü yuvarlamak yerine bir hata gösterir, çünkü bir wei'den küçük bir şey yoktur. ETH en fazla 18, gwei en fazla 9 ondalık basamağa izin verir; bu yüzden 0.0000000000000000015 ETH ya da 0.0000000005 gwei reddedilir. viem'in parseEther ve parseGwei fonksiyonları bunları 2 wei ve 1 wei olarak yuvarlardı.",
    },
    {
      question: "Bu dönüştürücüyü ERC-20 token'ları için kullanabilir miyim?",
      answer:
        "Yalnızca DAI veya WETH gibi 18 ondalık basamaklı token'lar için. USDC (6 ondalık) ya da WBTC (8 ondalık) gibi token'lar, ondalık sayısını ayarlamanıza izin veren bir dönüştürücü gerektirir; örneğin token ondalık dönüştürücü.",
    },
  ],
};
