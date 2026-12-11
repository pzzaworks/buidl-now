import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Akıllı kontrat boyutu hesaplayıcı (EIP-170 24 KB sınırı)",
  features: [
    "0x önekli ya da öneksiz hex bytecode'un bayt cinsinden boyutu",
    "24.576 baytlık EIP-170 sınırının ne kadarının kullanıldığı ve kalan bayt",
    "Üç durum seviyesi ve sınıra yaklaşıldığında optimizasyon ipuçları",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir kontratın bytecode boyutunu ölçün">
        <P>
          Hex değerini <strong>Kontrat bytecode (hex)</strong> alanına yapıştırın ve{" "}
          <strong>Boyutu hesapla</strong> düğmesine basın. Araç baştaki <C>0x</C> önekini atar,
          geri kalanın çift sayıda basamaktan oluşan onaltılık bir değer olduğunu kontrol eder ve
          her iki hex basamağını bir bayt sayar. Sonuçta bayt ve KB cinsinden boyutu, 24.576
          baytlık sınıra göre bir ilerleme çubuğunu, <strong>Mevcut boyut</strong> değerini ve{" "}
          <strong>Kalan</strong> bayt sayısını görürsünüz.
        </P>
        <P>
          Küçük ve kolayca doğrulanabilir bir örnek olarak, bir ERC-1167 minimal proxy&apos;nin
          runtime kodu 45 bayttır:
        </P>
        <Pre label="Girdi ve sonuç">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

Kontrat boyutu güvenli sınırlar içinde
45 bayt (0.04 KB)   Boyut sınırı ilerlemesi 0.2%   Kalan 24531 bayt
`}</Pre>
        <P>
          Her şey tarayıcınızda hesaplanır. Bytecode&apos;unuz hiçbir yere gönderilmez ve hiçbir
          şey saklanmaz. Araç yalnızca derlenmiş bytecode&apos;u ölçer; Solidity kaynak kodundan
          boyut tahmini yapmaz, çünkü gerçek boyut derleyici sürümüne, optimize ediciye ve kalıtım
          alınan her kontrata ve kütüphaneye bağlıdır.
        </P>
      </Section>

      <Section title="EIP-170 sınırı ve neyin sayıldığı">
        <P>
          Spurious Dragon fork&apos;undan bu yana Ethereum&apos;da etkin olan{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext>, döndürdüğü kod{" "}
          <C>0x6000</C> bayttan, yani 24.576 bayttan uzun olduğunda kontrat oluşturmayı başarısız
          kılar. Döndürülen bu kod runtime kodudur, yani kontrat adresinde kalan baytlardır. Tam
          24.576 baytlık bir kontrat yine de deploy edilir; bir bayt fazlası edilemez.
        </P>
        <P>
          Constructor&apos;ı çalıştıran oluşturma kodunun (initcode) Shanghai&apos;den bu yana
          kendine ait, daha büyük bir sınırı vardır:{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext> bunu kod sınırının iki
          katı olan 49.152 baytla sınırlar. Bu araç yalnızca 24.576 ile karşılaştırma yapar, bu
          yüzden anlamlı bir sonuç almak için runtime kodunu yapıştırın:
        </P>
        <Table
          caption="Runtime bytecode'u nerede bulunur"
          head={["Kaynak", "Alan veya komut"]}
          rows={[
            ["Hardhat artifact'i", <C key="h">deployedBytecode</C>],
            ["Foundry artifact'i (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["Deploy edilmiş bir kontrat", <><C>eth_getCode</C> veya Foundry ile <C>cast code</C></>],
          ]}
        />
        <P>
          Bir artifact&apos;in <C>bytecode</C> alanı oluşturma kodudur. Runtime kodundan daha
          uzundur, çünkü constructor&apos;ı ve runtime kodunun bir kopyasını da içerir; bu yüzden
          onu ölçmek, EIP-170&apos;in kontrol ettiği boyutu olduğundan büyük gösterir. Runtime
          kodunun sonuna eklenen ve{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">Solidity belgelerinde</Ext>{" "}
          açıklanan Solidity metadata&apos;sı, deploy edilen kodun bir parçasıdır ve sınıra dahil
          edilir.
        </P>
      </Section>

      <Section title="Durum seviyeleri nasıl belirlenir">
        <Table
          caption="Hesaplayıcının kullandığı durum eşikleri"
          head={["Bayt cinsinden boyut", "Gösterilen durum"]}
          rows={[
            ["20.480'in altı", "Kontrat boyutu güvenli sınırlar içinde"],
            ["20.480 ile 24.576 arası", "Kontrat boyut sınırına yaklaşıyor - optimizasyonu değerlendirin"],
            ["24.577 ve üzeri", "Kontrat 24KB sınırını aşıyor ve dağıtılamaz!"],
          ]}
        />
        <P>
          Sınır kapsayıcıdır, bu yüzden kırmızı durum kontratın deploy edilemeyeceği anlamına
          gelir: 24.576 bayt, %100.0 ve 0 bayt kalanla sarı durumu gösterir; kırmızı gösterilen
          ilk boyut ise 24.577 bayttır. Güvenli aralığın dışında araç ayrıca optimizasyon
          ipuçlarını ve kısa kod örneklerini listeler; bunların arasında artifact&apos;ten{" "}
          <C>deployedBytecode</C> değerini okuyan ve uzunluğu ikiye bölmeden önce <C>0x</C>{" "}
          önekini atan bir Hardhat parçacığı da vardır.
        </P>
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>Hex içinde boşluk veya satır sonu.</strong> Yalnızca baştaki ve sondaki
            boşluklar kırpılır; geri kalan her şey{" "}
            <C>Bytecode geçerli onaltılık olmalıdır</C> hatasını döndürür.
          </Item>
          <Item>
            <strong>Bağlanmamış kütüphaneler.</strong> Hâlâ <C>__$...$__</C> bağlantı yer tutucusu
            içeren bytecode hex değildir ve aynı hatayı alır. Önce kütüphaneyi bağlayın ya da yer
            tutucuyu aynı uzunluktaki 20 baytlık bir adresle değiştirin.
          </Item>
          <Item>
            <strong>Kesik kopyalar.</strong> <C>0x123</C> gibi tek sayıda hex basamağı{" "}
            <C>Bytecode tek sayıda onaltılık basamak içeriyor</C> hatasıyla reddedilir, çünkü
            bytecode&apos;un bir kısmı muhtemelen eksiktir.
          </Item>
          <Item>
            <strong>Yerel bir test çalıştırmasına güvenmek.</strong> Geliştirme ağları sınırı
            kaldırabilir; örneğin Hardhat&apos;in <C>allowUnlimitedContractSize</C> seçeneği veya
            Anvil&apos;in <C>--disable-code-size-limit</C> bayrağı. Orada deploy edilen bir kontrat
            herkese açık bir zincirde yine de başarısız olabilir.
          </Item>
        </List>
      </Section>

      <Section title="Sınırın altına inmek">
        <P>
          Optimize ediciyi düşük bir <C>runs</C> değeriyle etkinleştirmek, daha ucuz çağrılar
          yerine daha küçük kodu öne çıkarır. <C>require</C> dizeleri yerine özel hatalar
          kullanmak, bu dizeleri bytecode&apos;dan çıkarır. Kodu harici kütüphane fonksiyonlarına
          veya ayrı kontratlara taşımak (örneğin bir proxy&apos;nin arkasına ya da facet olarak)
          boyutu birden fazla deploy&apos;a böler. Her değişiklikten sonra yeniden ölçün; Foundry
          ile <C>forge build --sizes</C>, bir projedeki her kontratın runtime ve initcode
          boyutunu yazdırır.
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          İki derleme arasında hangi baytların değiştiğini görmek için{" "}
          <ToolLink id="bytecode-differ" locale="tr">iki bytecode&apos;u karşılaştırabilirsiniz</ToolLink>.
          Bir kontratı proxy&apos;nin arkasında bölüyorsanız, proxy ile implementation&apos;ın{" "}
          <ToolLink id="delegatecall-analyzer" locale="tr">depolama düzenini kontrol edin</ToolLink>{" "}
          ve gerçekten çalışan kodu ölçmek için{" "}
          <ToolLink id="proxy-implementation-checker" locale="tr">deploy edilmiş bir proxy&apos;nin
          implementation&apos;ını bulun</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum'da bir akıllı kontratın azami boyutu nedir?",
      answer:
        "EIP-170 ile belirlenen 24.576 bayt (0x6000) runtime kodu. Tam 24.576 baytlık bir kontrat deploy edilir; daha uzun olan her şey oluşturmanın başarısız olmasına yol açar. Shanghai'den bu yana EIP-3860 ayrıca oluşturma kodunu (initcode) 49.152 baytla sınırlar.",
    },
    {
      question: "bytecode mu yoksa deployedBytecode mu yapıştırmalıyım?",
      answer:
        "Runtime kodunu yapıştırın: Hardhat artifact'lerinde deployedBytecode, Foundry artifact'lerinde deployedBytecode.object, deploy edilmiş bir kontrat için ise eth_getCode sonucu. bytecode alanı constructor'ı da içeren oluşturma kodudur, bu yüzden EIP-170'in kontrol ettiği boyutu olduğundan büyük gösterir.",
    },
    {
      question: "Hesaplayıcı baytları nasıl sayar?",
      answer:
        "Baştaki 0x önekini kaldırır, geri kalanın çift sayıda basamaktan oluşan onaltılık bir değer olduğunu kontrol eder ve hex basamağı sayısını ikiye böler. Sonuç, yüzdeyi ve kalan baytları bulmak için 24.576 baytla karşılaştırılır.",
    },
    {
      question: "Solidity kaynak kodundan boyut tahmini yapabilir mi?",
      answer:
        "Hayır. Derlenmiş kodun boyutu derleyici sürümüne, optimize edici ayarlarına, içe aktarımlara ve kalıtıma bağlıdır; bu yüzden kaynak satırlarından yapılacak her tahmin yanıltıcı olur. Kontratı derleyip runtime bytecode'unu yapıştırın ya da Foundry ile forge build --sizes komutunu çalıştırın.",
    },
    {
      question: "Kontratımın boyutunu nasıl küçültürüm?",
      answer:
        "Optimize ediciyi düşük bir runs değeriyle etkinleştirin, revert dizelerini özel hatalarla değiştirin, kullanılmayan kodu kaldırın ve mantığı harici kütüphanelere ya da bir proxy'nin arkasındaki ayrı kontratlara taşıyın. Her değişiklikten sonra yeniden ölçün.",
    },
  ],
};
