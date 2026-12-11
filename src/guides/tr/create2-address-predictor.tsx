import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 sıfır bayt)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 sıfır bayt)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "CREATE2 Adres Hesaplayıcı",
  features: [
    "Deployer, salt ve init code'dan CREATE2 kontrat adresi (EIP-1014)",
    "Init code ya da önceden hesaplanmış bir init code hash'i",
    "32 baytlık hex ya da 32 bayta doldurulan ondalık sayı olarak salt",
    "Numaralı hesaplama adımları: init code hash'i, 85 baytlık paketlenmiş girdi, keccak256 ve son 20 bayt",
    "EIP-55 checksum'lı sonuç",
    "0 ile 99.999 arasındaki salt'larda vanity prefix araması",
  ],
  body: (
    <>
      <Section title="Bir CREATE2 adresi hesaplayın">
        <P>
          Üç değer girin ve <strong>Adresi hesapla</strong> düğmesine basın.{" "}
          <strong>Deployer</strong>, <C>CREATE2</C>&apos;yi çalıştıran kontrattır; genellikle bir
          factory&apos;dir, işlemi gönderen cüzdan değildir. <strong>Salt</strong>, 32 baytlık hex
          (<C>0x</C> artı 64 basamak) ya da ondalık bir sayıdır; araç ondalık sayıyı{" "}
          <C>bytes32(uint256(n))</C> ile aynı şekilde soldan 32 bayta doldurur. Üçüncü girdi{" "}
          <strong>init code</strong>&apos;dur (oluşturma bytecode&apos;u) ya da{" "}
          <strong>Init code hash&apos;im var</strong> kutusunu işaretlerseniz onun keccak256
          hash&apos;idir.
        </P>
        <P>
          Sonuç,{" "}
          <ToolLink id="address-checksum" locale="tr">EIP-55 adres checksum&apos;ı</ToolLink>{" "}
          biçimindeki tahmini adrestir; ardından tüm ara değerlerin numaralı bir listesi gelir:
          init code hash&apos;i, deployer, doldurulmuş salt, 85 baytlık paketlenmiş girdi, onun
          keccak256 hash&apos;i ve son 20 bayt. Her adımı bir{" "}
          <ToolLink id="keccak-hash" locale="tr">Keccak-256 hash hesaplayıcı</ToolLink> ile elle
          kontrol edebilirsiniz. Hesaplama, hiçbir ağ çağrısı yapmadan tarayıcınızda çalışır; araç
          girdilerinizi göndermez ve saklamaz.
        </P>
      </Section>

      <Section title="CREATE2 adresi nasıl hesaplanır">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> adresi şöyle
          tanımlar:
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="Bayt bayt formül">
          <Table
            head={["Parça", "Bayt", "Nedir"]}
            rows={[
              [<C key="c">0xff</C>, "1", "Sabit bir önek"],
              ["address", "20", "Deployer (CREATE2'yi çalıştıran kontrat)"],
              ["salt", "32", "Deployer'ın seçtiği herhangi bir 32 baytlık değer"],
              [<C key="c">keccak256(init_code)</C>, "32", "Oluşturma bytecode'unun hash'i"],
              ["Hash'lenen toplam", "85", "keccak256 32 bayt verir; adres bunun son 20 baytıdır"],
            ]}
          />
          <P>
            EIP&apos;nin 4. örneği; deployer{" "}
            <C>0x00000000000000000000000000000000deadbeef</C>, salt <C>3405691582</C> (ondalık
            olarak yazıldığında <C>0x...cafebabe</C> olur) ve init code <C>0xdeadbeef</C> ile,
            aracın yazdırdığı her adımı gösterir:
          </P>
          <Pre label="Hesaplama adımları">{`
Init code hash  0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt            0x00000000000000000000000000000000000000000000000000000000cafebabe
Packed (85 B)   0xff 00000000000000000000000000000000deadbeef
                   00000000000000000000000000000000000000000000000000000000cafebabe
                   d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256       0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
Last 20 bytes   0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init code ile init code hash'i karşılaştırması">
          <P>
            Init code, oluşturma bytecode&apos;udur: constructor mantığı ile onun döndürdüğü
            runtime kodu, sonuna da ABI ile kodlanmış constructor argümanları eklenmiş hâlde. Deploy
            sonrasında bir blok gezgininde gördüğünüz runtime bytecode&apos;u değildir. Bir script
            ya da kütüphane size zaten <C>keccak256(initCode)</C> değerini veriyorsa onun yerine bu
            hash&apos;i yapıştırın; sonuç aynıdır ve uzun bir bytecode dizesini yapıştırmaktan
            kurtulursunuz.
          </P>
        </SubSection>
        <SubSection title="Neden 0xff">
          <P>
            CREATE, <C>[sender, nonce]</C>&apos;un RLP kodlamasını hash&apos;ler. EIP-1014,{" "}
            <C>0xff</C>&apos;in ancak petabaytlarca uzunluktaki bir verinin RLP kodlamasını
            başlatabileceğini açıklar; dolayısıyla bir CREATE2 girdisi hiçbir zaman bir CREATE
            girdisiyle çakışamaz ve iki şema aynı adresi üretemez.
          </P>
        </SubSection>
      </Section>

      <Section title="Uygulamalı örnek: EIP-1014 test vektörlerini kontrol edin">
        <P>
          Herhangi bir satırı araca yapıştırın ve karşılaştırın. Bunlar EIP&apos;deki 0, 1 ve 2
          numaralı örneklerdir ve araç tam olarak bu adresleri döndürür:
        </P>
        <Table head={["#", "Deployer", "Salt", "Init code", "Adres"]} rows={vectorRows} />
        <P>
          Her girdi sonucu tek başına değiştirir. 0 ve 1 numaralı satırlar yalnızca deployer&apos;da,
          1 ve 2 numaralı satırlar yalnızca salt&apos;ta farklıdır. EIP&apos;nin 3. örneği 0
          numaralı satırın deployer&apos;ını ve salt&apos;ını korur ama init code olarak{" "}
          <C>0xdeadbeef</C> kullanır ve adres{" "}
          <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C> olur.
        </P>
      </Section>

      <Section title="CREATE ile CREATE2 karşılaştırması">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "Adresin kaynağı",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>, son 20 bayt
              </>,
              <>
                <C>0xff</C>, deployer, salt ve <C>keccak256(init_code)</C>
              </>,
            ],
            ["Deploy sırasına bağlı mı", "Evet, nonce aracılığıyla", "Hayır"],
            ["Deploy öncesinde bilinir mi", "Yalnızca gelecekteki nonce'u biliyorsanız", "Evet, yalnızca girdilerden"],
            ["Aynı girdiler, aynı adres", "Hayır, nonce yalnızca artar", "Evet; orada zaten kod varken deploy başarısız olur"],
          ]}
        />
        <P>Bu sayfa yalnızca CREATE2 adreslerini hesaplar; nonce tabanlı CREATE adreslerini hesaplamaz.</P>
      </Section>

      <Section title="Yanlış adres veren sık yapılan hatalar">
        <List>
          <Item>
            <strong>Deployer olarak cüzdanınızı kullanmak.</strong> Deploy işlemini bir factory
            yaptığında hash&apos;e işlemi imzalayan adres değil, factory&apos;nin adresi girer.
          </Item>
          <Item>
            <strong>Oluşturma kodu yerine runtime bytecode&apos;u.</strong> Derleyicinin{" "}
            <C>deployedBytecode</C> çıktısını ya da zincirden okunan kodu değil,{" "}
            <C>bytecode</C> çıktısını kullanın.
          </Item>
          <Item>
            <strong>Eksik constructor argümanları.</strong> Bunlar init code&apos;un bir
            parçasıdır; bu yüzden{" "}
            <ToolLink id="abi-encoder" locale="tr">constructor argümanlarını ABI ile kodlayın</ToolLink>{" "}
            ve bytecode&apos;un sonuna ekleyin. Farklı argümanlar farklı bir adres verir.
          </Item>
          <Item>
            <strong>32 bayt olmayan bir salt.</strong> <C>0x1234</C> reddedilir; sayıyı ya ondalık
            olarak yazın ya da kendiniz 64 hex basamağa doldurun. <C>0x00...01</C> (soldan
            doldurulmuş) ile <C>0x01...00</C>&apos;ın farklı salt&apos;lar olduğunu unutmayın.
          </Item>
          <Item>
            <strong>Adresin her zincirde aynı olduğunu varsaymak.</strong> Adres yalnızca aynı
            factory&apos;nin aynı adreste bulunduğu ve init code&apos;un bayt bayt aynı olduğu
            (aynı derleyici ayarları, aynı constructor argümanları) zincirlerde aynıdır.
          </Item>
          <Item>
            <strong>Kendi VM&apos;i olan zincirler.</strong> ZKsync Era&apos;da, EraVM için
            derlenen kontratlar adreslerini farklı bir formülden alır (ayrıca bir{" "}
            <C>zksyncCreate2</C> önekini ve constructor girdisini de hash&apos;ler);{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              ZKsync belgelerinde
            </Ext>{" "}
            böyle anlatılır. Bu araç yalnızca Ethereum formülünü uygular.
          </Item>
        </List>
        <P>
          Çok büyük bir init code hiç deploy edilemeyebilir de;{" "}
          <ToolLink id="contract-size-calculator" locale="tr">
            kontrat boyutunu 24 KB sınırına göre kontrol edebilirsiniz
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Deterministik deploy factory'leri">
        <P>
          Deployer hash&apos;in bir parçası olduğu için birçok zincirde aynı adresi elde etmek, her
          birinde aynı adreste aynı factory&apos;nin bulunmasını gerektirir. İki factory
          yaygındır:
        </P>
        <List>
          <Item>
            <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C> adresindeki{" "}
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              deterministic deployment proxy
            </Ext>
            . Calldata&apos;sı 32 baytlık salt ve ardından gelen init code&apos;dur.
            Foundry&apos;nin varsayılan <C>create2_deployer</C>&apos;ıdır: yayın yapan bir{" "}
            <C>forge script</C>, <C>new Contract{"{salt: ...}"}()</C> çağrısını onun üzerinden
            yönlendirir ve <C>cast create2</C> de <C>--deployer</C> vermediğinizde onu kullanır.
          </Item>
          <Item>
            <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C> adresindeki,{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C> fonksiyonuna sahip{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext> singleton factory.
            EIP&apos;nin durumu Stagnant&apos;tır.
          </Item>
        </List>
        <P>
          Herhangi birine güvenmeden önce, hedef zincirinizde o adreste kod bulunduğunu kontrol
          edin. Bu araç zinciri kontrol etmez ve hiçbir şey deploy etmez.
        </P>
      </Section>

      <Section title="Salt aramasıyla vanity adres bulun">
        <P>
          <strong>Vanity modu</strong>&apos;na geçin, deployer&apos;ı, init code&apos;u (ya da
          hash&apos;ini) ve bir hex prefix girin, ardından <strong>Vanity salt bul</strong>{" "}
          düğmesine basın. Araç tarayıcınızda 0, 1, 2 diye 99.999&apos;a kadar salt&apos;ları dener
          ve prefix ile başlayan ilk adreste durur (büyük/küçük harf yok sayılır). Eşleşen salt
          gösterilir ve salt alanına kopyalanır; böylece geri dönüp hesaplamanın tamamını
          görebilirsiniz. Deployer olarak deterministic deployment proxy, init code olarak{" "}
          <C>0x00</C> ve prefix olarak <C>cafe</C> verildiğinde araç 22486 salt&apos;ını (
          <C>0x...57d6</C>) ve <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C> adresini bulur.
        </P>
        <P>
          Her ek hex karakter bir eşleşmeyi 16 kat daha nadir hâle getirir: 4 karakterlik bir
          prefix ortalama 65.536, 5 karakterlik bir prefix ise 1.048.576 deneme gerektirir. 100.000
          salt üzerinde 3 karakterlik bir prefix pratikte kesin bulunur, 4 karakterlik bir prefix
          zamanın yaklaşık %78&apos;inde, 5 karakterlik bir prefix ise yaklaşık %9&apos;unda
          çıkar. Yalnızca prefix&apos;ler eşleştirilir. Daha uzun desenler ya da suffix&apos;ler
          için aşağıdaki <C>cast create2</C> gibi çok iş parçacıklı ya da GPU tabanlı özel bir
          salt madencisi kullanın.
        </P>
      </Section>

      <Section title="Kodda hesaplayın">
        <P>
          Solidity&apos;de bir factory kendi deploy&apos;larını tahmin edebilir (aracın
          gösterdiği kodun aynısı):
        </P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext> ile{" "}
          <C>bytecode</C> ya da <C>bytecodeHash</C> değerlerinden birini verin:
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          Foundry&apos;de <C>cast compute-address</C>, <C>--salt</C> ile birlikte{" "}
          <C>--init-code</C> ya da <C>--init-code-hash</C> alır; <C>cast create2</C> ise{" "}
          <C>--starts-with</C>, <C>--ends-with</C> veya <C>--matching</C> ile salt madenciliği
          yapar:
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          Bunun gibi daha fazla hesaplayıcı için{" "}
          <PageLink href="/?category=web3" locale="tr">tüm Web3 geliştirici araçlarına</PageLink>{" "}
          göz atın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir CREATE2 kontrat adresini nasıl hesaplarım?",
      answer:
        "0xff'i, 20 baytlık deployer adresini, 32 baytlık salt'ı ve init code'un keccak256 hash'ini bir araya getirip (85 bayt) keccak256 ile hash'leyin ve son 20 baytı alın. Yukarıdaki hesaplayıcı bunu deployer, salt ve init code'dan (ya da onun hash'inden) yapar ve tüm ara değerleri listeler.",
    },
    {
      question: "CREATE ile CREATE2 arasındaki fark nedir?",
      answer:
        "CREATE adresi göndericiden ve onun nonce'undan türetir; dolayısıyla adres daha önce kaç kontrat deploy edildiğine bağlıdır. CREATE2 ise deployer'ı, bir salt'ı ve init code hash'ini kullanır; böylece adres deploy öncesinde bilinir ve aynı girdiler her kullanıldığında aynıdır.",
    },
    {
      question: "Constructor argümanları CREATE2 adresini değiştirir mi?",
      answer:
        "Evet. ABI ile kodlanmış constructor argümanları oluşturma bytecode'unun sonuna eklenir ve init code'un tamamı hash'lenir. Bir argümanı değiştirirseniz init code hash'i ve onunla birlikte adres de değişir.",
    },
    {
      question: "Bir CREATE2 adresi her zincirde aynı mıdır?",
      answer:
        "Yalnızca aynı factory her zincirde aynı adrese deploy edilmişse ve init code bayt bayt aynıysa. EraVM kontratları için ZKsync Era gibi kendi VM'i olan zincirler farklı bir türetme yöntemi kullanır, bu yüzden adres orada farklıdır.",
    },
    {
      question: "CREATE2'deki salt nedir ve ne uzunlukta olmalıdır?",
      answer:
        "Salt, deployer tarafından seçilen 32 baytlık bir değerdir; böylece tek bir factory aynı kodu birçok farklı adrese koyabilir. Tam olarak 32 bayt olmalıdır; bu araç ayrıca ondalık bir sayıyı da kabul eder ve onu soldan doldurur, yani 1, 0x00...01 olur.",
    },
    {
      question: "CREATE2 ile vanity bir kontrat adresi elde edebilir miyim?",
      answer:
        "Evet, adres istediğiniz desene sahip olana kadar salt'ları deneyerek. Aracın vanity modu bir hex prefix için 0 ile 99.999 arasındaki salt'ları dener; bu, 3 karakter için yeterlidir, 4 karakter için de çoğu zaman yeter. Her ek karakter 16 kat daha fazla deneme gerektirir, bu yüzden daha uzun prefix'ler için özel bir salt madencisi gerekir.",
    },
  ],
};
