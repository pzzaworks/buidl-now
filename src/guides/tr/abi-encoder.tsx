import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "ABI Kodlayıcı ve Çözücü",
  features: [
    "Değerleri ABI hex'e kodlar, Solidity'nin abi.encode çıktısıyla aynı baytlar",
    "ABI hex'i değerlere geri çözer, sonucu JSON olarak gösterir",
    "Statik ve dinamik türler: address, bool, intN, uintN, bytesN, bytes, string",
    "Diziler, sabit boyutlu diziler ve tuple'lar, her türlü kombinasyonda iç içe",
    "Değerler tek bir JSON dizisi olarak girilir, her boyuttaki tam sayılar birebir okunur",
    "Tür listesinde isteğe bağlı parametre adları",
    "Çözülecek girdinin baştaki ve sondaki boşlukları kırpılır, eksik 0x öneki eklenir",
    "Geçersiz adresler, aralık dışı sayılar ve yanlış uzunluklar için hata mesajları",
  ],
  body: (
    <>
      <Section title="ABI parametrelerini kodlayın ve çözün">
        <P>Sayfada birbirinden bağımsız iki panel vardır:</P>
        <List>
          <Item>
            <strong>ABI parametrelerini kodla</strong>: Solidity türlerini{" "}
            <strong>Türler (virgülle ayrılmış)</strong> alanına, değerleri{" "}
            <strong>Değerler (JSON dizi formatı)</strong> alanına girin ve <strong>Kodla</strong>{" "}
            düğmesine basın. Sonuç, kopyalama düğmesiyle birlikte <strong>Kodlanmış veri</strong>{" "}
            altında görünür.
          </Item>
          <Item>
            <strong>ABI parametrelerini çöz</strong>: türleri girin, hex&apos;i{" "}
            <strong>Kodlanmış veri (hex)</strong> alanına yapıştırın ve <strong>Çöz</strong>{" "}
            düğmesine basın. Değerler <strong>Çözülmüş değerler</strong> altında JSON olarak
            görünür.
          </Item>
        </List>
        <P>
          Her panelin kendi <strong>Sıfırla</strong> düğmesi vardır. Kodlama ve çözme, viem&apos;in{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> ve{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext>{" "}
          fonksiyonlarıyla tarayıcınızda çalışır; hiçbir ağ isteği yapılmaz. Çıktı yalnızca
          parametrelerin standart kodlamasıdır, yani Solidity&apos;nin <C>abi.encode</C>{" "}
          fonksiyonunun döndürdüğü şeydir. Başında function selector yoktur ve{" "}
          <C>abi.encodePacked</C> ile üretilen paketli kodlama da değildir.
        </P>
      </Section>

      <Section title="Türleri ve değerleri yazmak">
        <P>
          Türler Solidity&apos;deki gibi yazılır ve virgülle ayrılır. Boşluklara ve parametre
          adlarına izin verilir (<C>address to, uint256 amount</C>, <C>address,uint256</C> ile
          aynı şekilde kodlanır). Tuple&apos;lar parantez içine yazılır, örneğin{" "}
          <C>(address,uint256)</C>; diziler köşeli parantez kullanır: <C>uint256[]</C>,{" "}
          <C>bytes32[3]</C>, <C>(address,uint256)[]</C>.
        </P>
        <P>
          Değerler, her tür için bir öğe içeren ve türlerle aynı sırada olan tek bir JSON
          dizisidir: <C>address,uint256</C> için{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>.
          Dıştaki köşeli parantezler olmadan araç{" "}
          <C>Değerler, her tür için bir öğe içeren bir JSON dizisi olmalıdır, örneğin [&quot;0x...&quot;, 1].</C>{" "}
          mesajını gösterir. Metinler çift tırnak gerektirir; tek tırnak geçerli JSON değildir.
          Bir dizi veya tuple değeri, dıştaki dizinin içinde kendi başına bir JSON dizisidir; bu
          yüzden tek bir <C>uint256[]</C> değeri <C>[[1, 2, 3]]</C> olarak yazılır.
        </P>
        <Table
          caption="Her değer nasıl yazılır"
          head={["Tür", "Değer", "Notlar"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "Checksum'lı ya da tamamen küçük harf. Checksum'ı yanlış olan karışık harfli bir adres reddedilir."],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "Her boyutta birebir korunan bir JSON sayısı ya da ondalık veya 0x hex metni. 1.5 gibi kesirli sayılar reddedilir."],
            [<C key="t">bool</C>, <C key="v">true</C>, "Tırnaksız true ya da false"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "UTF-8 olarak kodlanır"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "Herhangi uzunlukta hex metni"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "Tam olarak N bayt uzunluğunda hex metni"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "Bir JSON dizisi; sabit boyutlu diziler tam olarak k öğe gerektirir"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "Bileşenlerin sırayla yer aldığı bir JSON dizisi"],
          ]}
        />
        <SubSection title="Büyük tam sayılar birebir okunur">
          <P>
            Düz bir <C>JSON.parse</C> her sayıyı JavaScript double değerine çevirir; bu değer
            yalnızca 2^53&apos;e kadar kesindir, dolayısıyla <C>123456789012345678901</C> sessizce{" "}
            <C>123456789012345683968</C> olur. Araç sayı değişmezlerini kendisi okur ve her basamağı
            korur: bir <C>uint256</C> için <C>[123456789012345678901]</C> tam olarak bu değeri
            kodlar, tırnaklı <C>[&quot;123456789012345678901&quot;]</C> ile aynı şekilde. Üslü
            gösterimdeki tam sayılar da çalışır (<C>1e18</C>, 10^18 demektir). Kesirli kısmı olan bir
            sayı yuvarlanmak yerine reddedilir: <C>[1.5]</C> için{" "}
            <C>1.5, bir ABI tam sayı türüne sığan bir tam sayı değil.</C> mesajı gösterilir. Wei ve
            token miktarları için yapıştırılacak tam sayıyı{" "}
            <ToolLink id="eth-unit-converter" locale="tr">ETH birim dönüştürücü</ToolLink> verir.
          </P>
        </SubSection>
      </Section>

      <Section title="Kodlamanın yapısı">
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            Solidity ABI spesifikasyonu
          </Ext>{" "}
          her değeri 32 baytlık word&apos;ler halinde kodlar. Statik türler (<C>address</C>,{" "}
          <C>uintN</C>, <C>bool</C>, <C>bytesN</C> ve bunlardan oluşan tuple&apos;lar veya sabit
          diziler) yerinde durur: sayılar ve adresler soldan, <C>bytesN</C> sağdan doldurulur.{" "}
          <C>address,uint256</C> türleri ve{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>{" "}
          değerleri için:
        </P>
        <Pre label="Kodlanmış veri, word'lere bölünmüş">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          Dinamik türler (<C>string</C>, <C>bytes</C>, <C>T[]</C>) baş kısma, uzunluğun ve
          içeriğin saklandığı kuyruğu gösteren bir offset koyar. <C>string,uint256</C> türleri ve{" "}
          <C>[&quot;Hello&quot;, 42]</C> değerleri için:
        </P>
        <Pre label="Kodlanmış veri, word'lere bölünmüş">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          İşaretli tam sayılar ikiye tümleyen gösterimini kullanır, bu yüzden <C>int256</C>{" "}
          <C>-1</C>, 32 bayt <C>ff</C> demektir. Bir <C>uint</C> türü için negatif değer hatadır.
        </P>
      </Section>

      <Section title="Bir fonksiyon çağrısı için calldata oluşturun">
        <P>
          Calldata, 4 baytlık function selector ve ardından gelen kodlanmış argümanlardır;{" "}
          <C>abi.encodeWithSelector</C> ve <C>abi.encodeWithSignature</C> fonksiyonlarının
          döndürdüğü de budur. Selector&apos;ü{" "}
          <ToolLink id="function-selector" locale="tr">function selector hesaplayıcısından</ToolLink>{" "}
          alın (<C>transfer(address,uint256)</C> için <C>0xa9059cbb</C>) ve yukarıdaki örneğin
          Kodlanmış veri&apos;sini <C>0x</C> olmadan sonuna ekleyin:
        </P>
        <Pre label="transfer calldata">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="Çözme: ne yapıştırılmalı">
        <P>
          Uint ve int değerleri ondalık metin olarak, adresler EIP-55 checksum&apos;larıyla,
          tuple&apos;lar ve diziler ise iç içe JSON dizileri olarak geri gelir. İlk örneği çözmek{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>{" "}
          sonucunu verir.
        </P>
        <List>
          <Item>
            <strong>Selector&apos;ü çıkarın.</strong> Calldata&apos;yı ilk 4 baytıyla birlikte
            yapıştırırsanız her word hata vermeden 4 bayt kaymış olarak çözülür: yukarıdaki adres{" "}
            <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> olarak geri gelir. Önce <C>0x</C>{" "}
            sonrasındaki 8 hex basamağı silin. Aynısı revert verisi için de geçerlidir:{" "}
            <C>0x08c379a0</C> kaldırıldıktan sonra <C>Error(string)</C> yükü <C>string</C> türüyle
            çözülerek mesajı verir.
          </Item>
          <Item>
            <strong>Hex&apos;i elinizdeki haliyle yapıştırın.</strong> Çevresindeki boşluklar ve
            satır sonları kaldırılır, eksik <C>0x</C> eklenir; bu yüzden <C>000000...0000</C>,{" "}
            <C>0x000000...0000</C> ile aynı şekilde çözülür.
          </Item>
          <Item>
            <strong>Yeterli veri verin.</strong> Türler için çok az bayt verilirse, örneğin{" "}
            <C>uint256</C> ve <C>0x1234</C> için, işlem{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C> hatasıyla başarısız olur.
          </Item>
          <Item>
            <strong>Çözme, türlerin doğru olduğunu kanıtlamaz.</strong> Herhangi 64 bayt{" "}
            <C>address,uint256</C> olarak çözülür. Değerlerin anlamlı olup olmadığını kontrol edin ya
            da imzayı <ToolLink id="method-id-finder" locale="tr">method ID bulucu</ToolLink> ile
            doğrulayın.
          </Item>
        </List>
      </Section>

      <Section title="Kodlama hataları">
        <Table
          caption="Sık görülen kodlama hataları ve nedenleri"
          head={["Türler", "Değerler", "Mesaj (ilk satır)"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          İlk satır, değer sayısının tür sayısından farklı olduğu durumdur; genellikle bir değer
          eksiktir. Tek tırnak ya da tırnaksız bir <C>0x10</C> gibi geçersiz JSON, ayrıştırmanın
          durduğu karakteri belirtir: <C>[0x10]</C> için{" "}
          <C>Değerler geçerli JSON değil (3. karakterde sorun var). Metinler ve adresler çift
          tırnak gerektirir.</C> mesajı gelir. Güvendiğiniz bir adreste checksum hatası çıkması
          genellikle adresin yeniden elle yazıldığı anlamına gelir; doğru biçimi{" "}
          <ToolLink id="address-checksum" locale="tr">adres checksum aracı</ToolLink> verir.
        </P>
      </Section>

      <Section title="Aynı işlem kodda">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          ethers v6&apos;da <C>AbiCoder.defaultAbiCoder().encode(types, values)</C> ve{" "}
          <C>.decode(types, data)</C>, tür metinlerinden oluşan bir diziyle aynı işi yapar.
          Solidity&apos;de ise <C>abi.encode(to, amount)</C> ve{" "}
          <C>abi.decode(data, (address, uint256))</C> kullanılır. Kodlanmış baytların hash&apos;ini
          almak için, <C>keccak256(abi.encode(...))</C> örneğindeki gibi, onları Hex modunda{" "}
          <ToolLink id="keccak-hash" locale="tr">Keccak-256 aracına</ToolLink> yapıştırın. Daha
          fazla araç <PageLink href="/?category=web3" locale="tr">Web3 geliştirici araçları</PageLink>{" "}
          sayfasında.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ABI kodlayıcıya değerleri nasıl girerim?",
      answer:
        "Türlerin sırasına uygun, her tür için bir değer içeren tek bir JSON dizisi yazın: address,uint256 için [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000] girin. Metinler ve adresler çift tırnak gerektirir; dizi ve tuple değerleri iç içe JSON dizileridir. Tam sayılar her boyutta tırnaksız yazılabilir.",
    },
    {
      question: "Bu abi.encode mu, abi.encodePacked mi?",
      answer:
        "abi.encode. Her değer en az bir 32 baytlık word kaplar ve dinamik türler offset ile uzunluk taşır. abi.encodePacked değerleri dolgu olmadan art arda ekler ve bu araç tarafından desteklenmez.",
    },
    {
      question: "Calldata'yı çözünce neden tuhaf değerler çıkıyor?",
      answer:
        "Calldata hâlâ 4 baytlık function selector ile başlıyordur. Çözücü bu durumda her word'ü 4 bayt kaymış olarak okur ve bir hata bildirmeden, örneğin başında sıfır baytlar olan bir adres gibi değerler verir. 0x sonrasındaki ilk 8 hex basamağı silip yeniden çözün.",
    },
    {
      question: "Büyük tam sayılar birebir kodlanır mı?",
      answer:
        "Evet. Araç sayı değişmezlerini JSON.parse kullanmak yerine kendisi okur; bu yüzden tırnaksız bir 123456789012345678901, 123456789012345683968 double değerine dönüşmek yerine aynen kalır. Tırnaklı ondalık veya 0x hex metinleri de çalışır. Kesirli kısmı olan sayılar yuvarlanmak yerine reddedilir.",
    },
    {
      question: "Bir kontrat çağrısı için calldata nasıl oluştururum?",
      answer:
        "Argümanları burada kodlayın, ardından fonksiyonun 4 baytlık selector'ünü kodlanmış hex'in önüne ekleyin. transfer(address,uint256) için selector 0xa9059cbb'dir; bunu function selector hesaplayıcısıyla hesaplayabilirsiniz.",
    },
  ],
};
