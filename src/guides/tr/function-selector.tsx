import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Solidity fonksiyon seçicisi hesaplayıcı",
  features: [
    "Bir imzadan veya tam bir Solidity bildiriminden 4 baytlık fonksiyon seçicisi",
    "Hash'lenen kanonik imzayı gösterir",
    "Siz yazdıkça güncellenir, yeniden hesaplamak için bir Dönüştür düğmesi bulunur",
    "Ayrıştırılamayan girdiler ve struct adları için anlaşılır hatalar",
    "Aynı formülü kullanan özel hata (custom error) imzalarıyla da çalışır",
    "Tuple (struct) ve dizi parametre türleri",
    "Seçiciyi tek tıkla kopyalama",
  ],
  body: (
    <>
      <Section title="Bir fonksiyon seçicisi hesaplayın">
        <P>
          <strong>Fonksiyon</strong> alanına <C>transfer(address,uint256)</C> gibi bir fonksiyon
          imzası yazın ya da{" "}
          <C>function transfer(address to, uint256 amount) external returns (bool)</C> gibi tam bir
          bildirim yapıştırın. Siz yazdıkça <strong>Kanonik imza</strong> alanı hash&apos;lenen tam
          string&apos;i (burada <C>transfer(address,uint256)</C>),{" "}
          <strong>Fonksiyon seçicisi (4 bayt kodlaması)</strong> alanı ise seçiciyi (
          <C>0xa9059cbb</C>) gösterir. İkisinin de kopyalama düğmesi vardır.{" "}
          <strong>Dönüştür</strong> mevcut girdiyi yeniden hesaplar, <strong>Sıfırla</strong> ise
          her şeyi temizler.
        </P>
        <P>
          Ayrıştırılamayan girdi, seçici yerine bir hata gösterir. <C>transfer</C> gibi yalın bir ad
          şu hatayı verir:{" "}
          <em>
            Geçerli bir fonksiyon imzası değil. transfer(address,uint256) veya function
            transfer(address to, uint256 amount) gibi bir biçim kullanın.
          </em>{" "}
          İmza tarayıcınızda{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem&apos;in parseAbiItem</Ext>{" "}
          fonksiyonuyla ayrıştırılır ve{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> ile hash&apos;lenir;
          ağ üzerinden hiçbir şey gönderilmez.
        </P>
      </Section>

      <Section title="Bir seçici nasıl hesaplanır">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI spesifikasyonu
          </Ext>
          , seçiciyi fonksiyonun kanonik imzasının Keccak-256 hash&apos;inin ilk 4 baytı olarak
          tanımlar: fonksiyonun adı ve parantez içinde, virgülle ayrılmış, boşluksuz parametre
          türleri listesi. Dönüş türü buna dahil değildir.
        </P>
        <Pre label="Seçici">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>Yaygın ERC-20 ve ERC-721 fonksiyonlarının seçicileri, aracın hesapladığı haliyle:</P>
        <Table
          caption="Yaygın fonksiyon seçicileri"
          head={["İmza", "Seçici"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          Aynı formül özel hata seçicilerini de verir:{" "}
          <C>InsufficientBalance(uint256,uint256)</C>, <C>0xcf479181</C>&apos;dir;{" "}
          <C>require(cond, &quot;message&quot;)</C> tarafından kullanılan yerleşik{" "}
          <C>Error(string)</C> ise <C>0x08c379a0</C>&apos;dır. Event&apos;ler farklıdır: onların
          topic&apos;i 32 baytlık hash&apos;in tamamıdır ve bunu{" "}
          <ToolLink id="event-topic" locale="tr">
            Event Topic hesaplayıcısı
          </ToolLink>{" "}
          verir.
        </P>
      </Section>

      <Section title="Bildirimler kanonik imzaya dönüştürülür">
        <P>
          Bir bildirimi ham metin olarak hash&apos;lemek geçerli görünen ama yanlış bir seçici
          verir: alanın kendi placeholder&apos;ı olan <C>function ownerOf(uint256 tokenId)</C>{" "}
          metni, ERC-721&apos;in <C>0x6352211e</C> değerine değil, <C>0xa761a7bb</C> değerine
          hash&apos;lenir. Bu yüzden araç yazdığınızı ayrıştırır ve hash&apos;lemeden önce kanonik
          imzayı yeniden oluşturur. Aşağıdaki her girdi doğru seçiciyi verir:
        </P>
        <Table
          caption="Girdiler, kanonik imza ve aracın döndürdüğü seçici"
          head={["Girdi", "Kanonik imza", "Seçici"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="Ayrıştırıcının yaptıkları ve yapmadıkları">
          <List>
            <Item>
              <C>function</C> veya <C>error</C> anahtar kelimesini, parametre adlarını,{" "}
              <C>memory</C>/<C>calldata</C>, <C>payable</C>, görünürlük, değiştirilebilirlik (mutability),{" "}
              <C>returns (...)</C>, boşlukları ve sondaki noktalı virgülü atar. Anahtar kelime yoksa
              girdi bir fonksiyon olarak okunur.
            </Item>
            <Item>
              <C>uint</C> değerini <C>uint256</C>&apos;ya, <C>int</C> değerini <C>int256</C>&apos;ya
              genişletir.
            </Item>
            <Item>
              Satır içi tuple&apos;lar çalışır: <C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              ifadesi <C>batch((address,address,uint256,bytes)[])</C> olur, seçicisi{" "}
              <C>0xc16ae7a4</C>&apos;tür.
            </Item>
            <Item>
              Tür tanımlarınızı göremez. <C>function deposit(Order order)</C> örneğindeki gibi adıyla
              yazılmış bir struct şu hatayı verir:{" "}
              <em>
                Bilinmeyen tür &quot;Order&quot;. Bir struct&apos;ı (address,uint256) gibi üye
                türlerinden oluşan bir tuple olarak, bir enum&apos;u ise uint8 olarak yazın.
              </em>{" "}
              Benzer şekilde kontrat ve interface türlerini <C>address</C> olarak, kullanıcı tanımlı
              değer türlerini de temel türleri olarak yazın.
            </Item>
            <Item>
              Event&apos;ler reddedilir, çünkü topic&apos;leri 32 baytlık hash&apos;in tamamıdır;
              constructor&apos;lar, <C>fallback</C> ve <C>receive</C> da seçicileri olmadığı için
              reddedilir.
            </Item>
            <Item>
              Ad büyük/küçük harfe duyarlı kalır: <C>Transfer(address,uint256)</C>,{" "}
              <C>0xa9059cbb</C> değil, <C>0x69ca02dd</C>&apos;dir.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Calldata içindeki seçiciler">
        <P>
          Bir kontrat çağrısının calldata&apos;sı, seçici ve ardından gelen ABI ile kodlanmış
          argümanlardan oluşur.{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C> için{" "}
          <ToolLink id="abi-encoder" locale="tr">
            ABI kodlayıcı
          </ToolLink>{" "}
          ile kodlanan argümanlar (türler: <C>address,uint256</C>) <C>0xa9059cbb</C>&apos;nin
          sonuna eklenir:
        </P>
        <Pre label="transfer calldata">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          Ters yönde, yani bilinmeyen bir calldata&apos;nın ilk 4 baytından bir imzaya gitmek için
          bilinen imzalardan oluşan bir veritabanı gerekir, çünkü bir hash tersine çevrilemez.{" "}
          <ToolLink id="method-id-finder" locale="tr">
            Method ID bulucu
          </ToolLink>{" "}
          bu aramayı 4byte.directory üzerinde açar.
        </P>
        <SubSection title="Çakışmalar">
          <P>
            Dört bayt yaklaşık 4,3 milyar olası değer bırakır; bu yüzden farklı imzalar aynı seçiciyi
            paylaşabilir. <C>burn(uint256)</C> ve <C>collate_propagate_storage(bytes16)</C> ikisi de{" "}
            <C>0x42966c68</C> verir. Derleyici, tek bir kontratta aynı seçiciye sahip iki fonksiyonu
            reddeder; ancak bir proxy ile onun implementasyonu ayrı ayrı derlenir: bir proxy
            fonksiyonu bir implementasyon fonksiyonuyla aynı seçiciyi paylaşırsa, implementasyona
            gitmesi gereken çağrılar proxy&apos;ye düşer. Bir proxy yazarken veya denetlerken iki
            tarafın seçicilerini karşılaştırın.
          </P>
        </SubSection>
      </Section>

      <Section title="Kodda seçici hesaplayın">
        <P>
          viem&apos;in <C>toFunctionSelector</C> fonksiyonu da girdisini önce ayrıştırır; bu yüzden
          bu araç gibi tam bir fonksiyon bildirimini kabul eder ve normalleştirir:
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          ethers v6&apos;da <C>id(signature).slice(0, 10)</C> metni olduğu gibi hash&apos;ler, bu
          yüzden kanonik biçime ihtiyaç duyar; onu <strong>Kanonik imza</strong> alanından
          kopyalayın. Solidity&apos;de bir fonksiyonun <C>.selector</C> üyesini kullanın ya da imza
          string&apos;ini hash&apos;leyin:
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          Başka string&apos;leri veya ham baytları hash&apos;lemek için{" "}
          <ToolLink id="keccak-hash" locale="tr">
            Keccak-256 hash
          </ToolLink>{" "}
          aracını kullanın. Bir revert&apos;in başındaki seçiciyi adlandırmak için{" "}
          <ToolLink id="revert-reason-decoder" locale="tr">
            revert nedeni çözücüyü
          </ToolLink>{" "}
          kullanın. Daha fazla kontrat aracı{" "}
          <PageLink href="/?category=web3" locale="tr">
            Web3 geliştirici araçlarında
          </PageLink>{" "}
          bulunur.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir Solidity fonksiyon seçicisi nasıl hesaplanır?",
      answer:
        "Kanonik imzayı, yani fonksiyon adını ve boşluk ya da ad içermeyen parametre türlerini alın; örneğin transfer(address,uint256). Bunu Keccak-256 ile hash'leyin ve ilk 4 baytı tutun. transfer(address,uint256) için bu 0xa9059cbb verir.",
    },
    {
      question: "Seçicim neden işlemdekiyle eşleşmiyor?",
      answer:
        "Hash'lenen imza neredeyse her zaman kanonik değildir. Metin olduğu gibi hash'lendiğinde parametre adları, function anahtar kelimesi, boşluklar veya uint256 yerine uint, hepsi hash'i değiştirir. Bu araç bildirimi ayrıştırır ve hash'lediği kanonik imzayı gösterir; bunu kodunuzun hash'lediği şeyle karşılaştırın. Bir struct, üye türlerinden oluşan bir tuple olarak yazılmalıdır, çünkü araç onun tanımını göremez.",
    },
    {
      question: "Dönüş türü fonksiyon seçicisinin bir parçası mı?",
      answer:
        "Hayır. Seçici yalnızca fonksiyon adını ve parametre türlerini kapsar. Görünürlük, durum değiştirilebilirliği (state mutability) ve returns ifadesi dahil değildir; bu yüzden bir fonksiyonun döndürdüğü şeyi değiştirmek seçicisini değiştirmez.",
    },
    {
      question: "İki fonksiyon aynı seçiciye sahip olabilir mi?",
      answer:
        "Evet, 4 bayt çakışabilir: burn(uint256) ve collate_propagate_storage(bytes16) ikisi de 0x42966c68 seçicisine sahiptir. Solidity tek bir kontrat içindeki çakışmayı reddeder, ancak bir proxy ile implementasyonu çakışabilir; proxy desenlerinin bunu kontrol etmesinin nedeni budur.",
    },
    {
      question: "Özel hatalar aynı seçici formülünü mü kullanır?",
      answer:
        "Evet. Bir özel hatanın seçicisi, kanonik imzasının keccak256 hash'inin ilk 4 baytıdır; bu yüzden InsufficientBalance(uint256,uint256) 0xcf479181'dir. Calldata nasıl fonksiyonun seçicisiyle başlıyorsa, revert verisi de bu seçiciyle başlar.",
    },
  ],
};
