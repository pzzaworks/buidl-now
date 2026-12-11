import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "Token Ondalık Dönüştürücü: okunabilir miktarlardan ham birimlere",
  features: [
    "Okunabilir token miktarlarını ham tam sayı birimlerine dönüştürme",
    "Ham birimleri yeniden okunabilir bir miktara dönüştürme",
    "0 ile 77 arasındaki her ondalık değeri",
    "viem'in parseUnits ve formatUnits fonksiyonlarıyla kayan nokta olmadan, birebir bigint dönüşümü",
    "Geçersiz girdi ve tokenın sahip olduğundan fazla ondalık basamak için açık hata mesajları",
    "İki sonuçta da kopyalama düğmeleri",
  ],
  body: (
    <>
      <Section title="Token miktarlarını ham birimlere ve geri dönüştürün">
        <P>
          <strong>Ondalıklar</strong> alanını tokenın <C>decimals()</C> değerine ayarlayın
          (varsayılan 18), ardından iki yönden birini kullanın:
        </P>
        <List ordered>
          <Item>
            <strong>Okunabilir → ham</strong>: miktarı <strong>Miktar (okunabilir)</strong> alanına
            yazın ve <strong>Ham değere dönüştür</strong> düğmesine basın. Sonuç{" "}
            <strong>Ham Miktar (Wei benzeri)</strong> alanında görünür.
          </Item>
          <Item>
            <strong>Ham → okunabilir</strong>: <strong>Okunabilir değere dönüştür</strong>{" "}
            düğmesine basın. Bu düğme, doğrudan düzenleyebileceğiniz veya örneğin bir{" "}
            <C>balanceOf</C> sonucunu yapıştırabileceğiniz <strong>Ham Miktar (Wei benzeri)</strong>{" "}
            alanını okur ve sonucu <strong>Okunabilir miktar</strong> alanına yazar.
          </Item>
        </List>
        <P>
          Ondalıkları değiştirdiğinizde sonuçlar kendiliğinden güncellenmez; düğmeye yeniden basın.{" "}
          <strong>Sıfırla</strong> miktarları boşaltır ve ondalıkları yeniden 18&apos;e ayarlar.
          Dönüşüm, viem&apos;in <C>parseUnits</C> ve <C>formatUnits</C> fonksiyonlarını{" "}
          <C>bigint</C> değerler üzerinde kullanır; bu yüzden her uzunluktaki sayı için birebir
          doğrudur. Geçersiz girdi, sonuç yerine düğmenin altında bir hata mesajı gösterir. Araç
          hiçbir ağ isteği yapmadan tarayıcınızda çalışır.
        </P>
      </Section>

      <Section title="Token ondalıkları nedir?">
        <P>
          ERC-20 kontratları her bakiyeyi ve transfer miktarını işaretsiz bir tam sayı olarak
          saklar. <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext>&apos;nin isteğe
          bağlı <C>decimals()</C> fonksiyonu, cüzdanlara ve uygulamalara bu tam sayıyı gösterirken
          ondalık noktayı nereye koyacaklarını söyler. Standart onu isteğe bağlı ve kullanılabilirlik
          amaçlı olarak tanımlar; <C>balanceOf</C>, <C>transfer</C> ve <C>approve</C> her zaman ham
          tam sayıyı alır ve döndürür.
        </P>
        <Pre label="Formül">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="Yaygın tokenların ondalıkları">
          <P>
            Bunlar, ana Ethereum mainnet kontratlarının ondalıklarıdır; her biri için aracın verdiği
            bir dönüşümle birlikte:
          </P>
          <Table head={["Token", "Ondalıklar", "Okunabilir miktar", "Ham miktar"]} rows={tokenRows} />
          <P>
            Tersi yönde, 6 ondalıklı ham <C>1234567</C>, <C>1.234567</C> eder; 18 ondalıklı ham{" "}
            <C>1</C> ise <C>0.000000000000000001</C> eder. Bir tokenın diğer zincirlerdeki köprülenmiş
            veya yeniden dağıtılmış sürümleri orijinalden farklı ondalıklar kullanabilir; bu yüzden{" "}
            <C>decimals()</C> değerini tam olarak üzerinde çalıştığınız kontrattan okuyun.
          </P>
        </SubSection>
      </Section>

      <Section title="Dönüştürücü uç durumları nasıl ele alır?">
        <List>
          <Item>
            <strong>Yalnızca düz, negatif olmayan ondalık sayılar.</strong> Rakamları ve en fazla bir
            nokta kullanın; <C>1.</C> ve <C>.5</C> gibi kısmi biçimler sorun değildir.{" "}
            <C>1,5</C>, <C>1e3</C>, <C>1.2.3</C> veya <C>-0.5</C> gibi başka herhangi bir şey{" "}
            <C>
              Yalnızca rakam ve en fazla bir nokta kullanarak negatif olmayan bir ondalık sayı girin,
              örneğin 1.5.
            </C>{" "}
            hatasını gösterir ve sonucu boş bırakır. Ham alan yalnızca rakam kabul eder; bu yüzden
            orada <C>1.5</C>, <C>-1</C> veya <C>0x10</C>{" "}
            <C>Ham miktarı yalnızca rakamlardan oluşan negatif olmayan bir tam sayı olarak girin.</C>{" "}
            mesajını gösterir.
          </Item>
          <Item>
            <strong>Fazla ondalık basamaklar bir hatadır, asla sessizce kesilmez.</strong> 6
            ondalıkla <C>1.2345678</C>, sonuç yerine{" "}
            <C>
              Çok fazla ondalık basamak: bu token&apos;ın 6 ondalığı var. Fazla basamakları silin;
              dönüştürücü yuvarlama yapmaz.
            </C>{" "}
            gösterir; 0 ondalıkla <C>1.9</C> da öyle. viem&apos;in <C>parseUnits</C> fonksiyonu aynı
            girdiyi <C>1234568</C>&apos;e yuvarlardı; dönüştürücü ise basamakları sizin seçmenizi
            sağlar. Sondaki sıfırlar sayılmaz: 6 ondalıkla <C>1.50000000</C>, <C>1500000</C> eder.
          </Item>
          <Item>
            <strong>Sıfırlar kırpılır.</strong> Okunabilir biçime dönüştürmek, kesirli kısımdaki
            sondaki sıfırları ve ham değerdeki baştaki sıfırları atar: 6 ondalıklı ham{" "}
            <C>1000000</C>, <C>1</C> eder; 2 ondalıklı ham <C>000123</C> ise <C>1.23</C> eder.
          </Item>
          <Item>
            <strong>Ondalıklar 0 ile 77 arasında tam sayılardır.</strong> <C>6.5</C> gibi bir kesir
            dahil başka herhangi bir şey <C>Geçersiz ondalık (0-77)</C> gösterir. 77 sınırı{" "}
            <C>uint256</C>&apos;dan gelir: maksimum değeri olan 2^256 - 1, 78 basamaklıdır (yaklaşık
            1,16 × 10^77); bu yüzden 77 ondalıkta bir token en fazla yaklaşık 1,16 tam token
            tutabilir.
          </Item>
        </List>
      </Section>

      <Section title="Ondalıklarla ilgili sık yapılan hatalar">
        <List>
          <Item>
            <strong>18 olduğunu varsaymak.</strong> Bir USDC transferine{" "}
            <C>parseEther(&quot;100&quot;)</C> göndermek 100 × 10^12 USDC istemek demektir. Her
            zaman tokenın kendi ondalıklarını kullanın.
          </Item>
          <Item>
            <strong>Farklı tokenların ham miktarlarını karşılaştırmak.</strong> Ham <C>1000000</C>{" "}
            1 USDC&apos;dir ama yalnızca 0,000000000001 WETH&apos;tir. Karşılaştırmadan veya bölmeden
            önce ikisini de okunabilir birimlere getirin ya da aynı ondalığa ölçekleyin.
          </Item>
          <Item>
            <strong>Kayan nokta.</strong> Bir JavaScript <C>number</C>&apos;ı üzerinde{" "}
            <C>amount * 10 ** decimals</C>, 18 ondalıklı tokenlarda hassasiyet kaybeder. Bu aracın
            ve viem&apos;in yaptığı gibi miktarları dize ve <C>bigint</C> olarak tutun.
          </Item>
          <Item>
            <strong>Solidity&apos;de çok erken bölmek.</strong> Tam sayı bölmesi kesirli kısmı atar;
            bu yüzden bir miktarı ondalıklar arasında ölçeklerken bölmeden önce çarpın.
          </Item>
        </List>
      </Section>

      <Section title="Kodda dönüştürün">
        <P>
          <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext> ile ondalıkları
          kontrattan okuyun ve <C>parseUnits</C> ile <C>formatUnits</C>&apos;a aktarın:
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>Solidity&apos;de tokenın ondalıklarıyla, önce çarparak ölçekleyin:</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            ETH&apos;nin kendisi için, wei ve gwei yan yana olacak şekilde{" "}
            <ToolLink id="eth-unit-converter" locale="tr">
              ETH birim dönüştürücü
            </ToolLink>
            &apos;yü kullanın.
          </Item>
          <Item>
            Ham bir miktarı calldata&apos;ya koymak için, örneğin{" "}
            <C>transfer(address,uint256)</C> için,{" "}
            <ToolLink id="abi-encoder" locale="tr">
              ABI kodlayıcı
            </ToolLink>
            &apos;yı; bir işlemden geri okumak için ise{" "}
            <ToolLink id="transaction-decoder" locale="tr">
              işlem çözücü
            </ToolLink>
            &apos;yü kullanın.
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
      question: "ERC-20 token ondalıkları nedir?",
      answer:
        "Ondalıklar, cüzdanlara ondalık noktayı nereye koyacaklarını söyler. Bir token miktarları tam sayı olarak saklar ve 6 ondalıkla ham 1000000 değeri 1 token olarak gösterilir. decimals() fonksiyonu yalnızca gösterimi etkiler; kontrattaki hesaplamalar her zaman ham tam sayıyı kullanır.",
    },
    {
      question: "USDC, WBTC ve DAI'nin kaç ondalığı var?",
      answer:
        "Ethereum mainnet'te USDC ve USDT'nin 6, WBTC'nin 8, DAI ve WETH'in ise 18 ondalığı vardır. Diğer zincirlerdeki sürümler farklı olabilir; bu yüzden decimals() değerini kullandığınız kontrattan okuyun.",
    },
    {
      question: "Bir token miktarı ham değerine nasıl dönüştürülür?",
      answer:
        "Miktarı, 10'un tokenın ondalık sayısı kadar kuvvetiyle çarpın. 6 ondalıklı 100 USDC, 100000000; 18 ondalıklı 1.5 DAI ise 1500000000000000000 eder. Yukarıdaki dönüştürücü bunu kayan nokta hataları olmadan, birebir yapar.",
    },
    {
      question: "Tokenın sahip olduğundan fazla ondalık basamak girersem ne olur?",
      answer:
        "Bu dönüştürücü sonuç yerine bir hata gösterir; böylece 6 ondalıkla 1.2345678, 1234567'ye kesilmek veya yuvarlanmak yerine reddedilir. viem'in parseUnits fonksiyonu aynı girdiyi sessizce 1234568'e yuvarlar; bu yüzden dönüştürmeden önce basamakları kontrol edin.",
    },
  ],
};
