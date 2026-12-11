import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["Uygulama", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["Admin", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["Beacon", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["EIP-1822 mantık slotu (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "Proxy implementasyon adresi denetleyici",
  features: [
    "Herhangi bir EVM RPC'si üzerinden EIP-1967 implementasyon, admin ve beacon slotlarını okur",
    "Bir beacon proxy'yi implementasyonuna kadar takip eder",
    "ERC-1167 minimal proxy'leri bytecode'larından algılar",
    "Eski EIP-1822 PROXIABLE slotuna ve bir implementation() fonksiyonuna geri döner",
    "Okunan her depolama slotunu ham değeriyle gösterir",
    "Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon ve BNB Smart Chain için explorer bağlantıları",
  ],
  body: (
    <>
      <Section title="Bir proxy'nin implementasyonunu kontrol edin">
        <P>
          Proxy adresini yapıştırın, RPC URL&apos;sini olduğu gibi bırakın veya değiştirin ve{" "}
          <strong>Proxy&apos;yi kontrol et</strong> düğmesine basın. RPC alanı, anahtar gerektirmeyen
          herkese açık bir Ethereum mainnet uç noktası olan <C>https://eth.llamarpc.com</C> ile
          başlar. Başka herhangi bir EVM zinciri için o zincirin RPC URL&apos;sini yapıştırın.
          Okumalar tarayıcınızdan doğrudan o URL&apos;ye gider; bu yüzden RPC sağlayıcısı kontrol
          ettiğiniz adresi görür.
        </P>
        <P>Sonuç şunları gösterir:</P>
        <List>
          <Item>aracın algıladığı proxy türü ve RPC&apos;nin bildirdiği zincir ID&apos;si;</Item>
          <Item>implementasyon adresi, ayrıca bu slotlar doluysa admin ve beacon adresleri;</Item>
          <Item>okuduğu her depolama slotu, ham 32 baytlık değeriyle birlikte;</Item>
          <Item>
            zincir ID&apos;sine göre seçilen Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One,
            Polygon ve BNB Smart Chain explorer bağlantıları (diğer zincirler bağlantı almaz);
          </Item>
          <Item>bu proxy&apos;nin implementasyon slotunu okuyan bir viem kod parçası.</Item>
        </List>
        <P>
          <ToolLink id="contract-storage-slot" locale="tr">
            Depolama slotu hesaplayıcı
          </ToolLink>{" "}
          gibi diğer kontrat araçları için{" "}
          <PageLink href="/?category=web3" locale="tr">
            Web3 araçları
          </PageLink>{" "}
          kategorisine bakın.
        </P>
      </Section>

      <Section title="EIP-1967 depolama slotları">
        <P>
          Bir proxy kendi durumunu (state) tutar ve her çağrıyı <C>delegatecall</C> ile bir
          implementasyon kontratına iletir. İmplementasyon adresinin, proxy&apos;nin kendi
          depolamasında, implementasyonun değişkenlerinin asla kullanmayacağı bir slotta durması
          gerekir. <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> bu slotları
          sabitler; böylece herhangi bir araç onları bulabilir:
        </P>
        <Table
          caption="EIP-1967 ve EIP-1822 proxy depolama slotları"
          head={["Slot", "Türetme", "Değer"]}
          rows={slotRows}
        />
        <P>
          <C>- 1</C>, hash&apos;in bilinen bir ön görüntüsü (preimage) olmaması için oradadır:{" "}
          <C>...bbc</C> yerine <C>...bbd</C> ile biten düz bir{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C> ile, özel olarak hazırlanmış
          bir mapping anahtarı teoride bu slota denk gelebilirdi. Her slot 32 bayta soldan
          doldurulmuş bir adres tutar; yani adres son 20 bayttır. Beacon slotunun yalnızca
          implementasyon slotu boşken kullanılması amaçlanmıştır.
        </P>
        <P>
          EIP-1967 değişiklikleri kaydeden event&apos;leri de tanımlar:{" "}
          <C>Upgraded(address indexed
          implementation)</C>, <C>BeaconUpgraded(address indexed beacon)</C> ve{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>. Denetleyici yalnızca mevcut
          durumu okur; yükseltme geçmişi için proxy&apos;nin <C>Upgraded</C> loglarını (topic{" "}
          <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>){" "}
          <C>eth_getLogs</C> veya bir blok explorer ile sorgulayın.
        </P>
      </Section>

      <Section title="Proxy desenleri ve her birinin nasıl algılandığı">
        <P>Denetleyici bu adımları sırayla çalıştırır ve ilk eşleşmede durur:</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>: kod yoksa adres bu zincirde bir kontrat değildir. Tam olarak ERC-1167
            minimal proxy olan kod, implementasyonu bytecode&apos;dan döndürür.
          </Item>
          <Item>EIP-1967 implementasyon ve admin slotları.</Item>
          <Item>
            EIP-1967 beacon slotu, ardından beacon üzerinde bir <C>implementation()</C> çağrısı.
          </Item>
          <Item>EIP-1822 <C>PROXIABLE</C> slotu.</Item>
          <Item>
            Bunu dışarıya açan özel proxy&apos;ler için kontratın kendisi üzerinde bir{" "}
            <C>implementation()</C> çağrısı.
          </Item>
        </List>
        <P>
          Bunların hiçbiri bir adres bulamazsa araç, kontratın bir proxy&apos;ye benzemediğini
          söyler.
        </P>
        <SubSection title="Transparent proxy">
          <P>
            OpenZeppelin&apos;in <C>TransparentUpgradeableProxy</C> kontratı implementasyonu
            EIP-1967 slotunda, bir admini de admin slotunda saklar. Yalnızca admin yükseltme
            yapabilir ve admin&apos;den gelen çağrılar implementasyona iletilmez. OpenZeppelin
            Contracts 5.x&apos;te proxy kendi <C>ProxyAdmin</C> kontratını deploy eder; bu yüzden
            admin slotu o kontratı tutar ve yükseltme yapabilen kişi onun <C>owner()</C>&apos;ıdır.
          </P>
        </SubSection>
        <SubSection title="UUPS (ERC-1967 slotu, ERC-1822 eski slotu)">
          <P>
            UUPS proxy&apos;lerde yükseltme fonksiyonu proxy&apos;de değil, implementasyonda yer
            alır. OpenZeppelin&apos;in <C>UUPSUpgradeable</C> kontratı adresi EIP-1967 implementasyon
            slotunda saklar ve ERC-1822&apos;nin <C>proxiableUUID()</C> fonksiyonunu yalnızca
            yükseltmeler sırasında bir uyumluluk kontrolü olarak kullanır; bu yüzden araç onu 2.
            adımda bulur. Orijinal{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext> taslağı (durum:
            Stagnant) üzerine kurulmuş eski proxy&apos;ler adresi{" "}
            <C>keccak256(&quot;PROXIABLE&quot;)</C> konumunda tutar; bunu 4. adım okur.
          </P>
          <P>
            EIP-1967 proxy&apos;leri için araç, admin slotundan bir ipucu ekler: dolu olması
            genellikle bir transparent proxy anlamına gelir, boş olması ise UUPS için tipiktir. Bu
            bir kanıt değil, bir sezgisel yöntemdir (heuristic); yükseltmelerin nasıl
            yetkilendirildiğini doğrulamak için implementasyonun kodunu okuyun.
          </P>
        </SubSection>
        <SubSection title="Beacon proxy">
          <P>
            Bir <C>BeaconProxy</C>, bir beacon kontratının adresini saklar ve her çağrıda
            implementasyonu ona sorar. Beacon&apos;ın tek bir yükseltmesi, ona işaret eden tüm
            proxy&apos;leri birlikte taşır. Araç beacon adresini ve onun <C>implementation()</C>{" "}
            fonksiyonunun döndürdüğü implementasyonu gösterir.
          </P>
        </SubSection>
        <SubSection title="Minimal proxy'ler (ERC-1167 klonları): yükseltilemez, implementasyon bytecode'un içindedir">
          <P>
            Bir <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext> klonu, içine
            implementasyon adresi yazılmış 45 baytlık bir koddur:
          </P>
          <Pre label="ERC-1167 runtime kodu">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            Ortadaki 20 bayt (standartta <C>bebebebe...</C>) implementasyondur. Hiçbir şey bunları
            değiştiremez; bu yüzden bir klon yükseltilemez ve araç onun için hiçbir depolama okumaz.
            Yalnızca bu tam 45 baytlık biçim tanınır; ERC-1167&apos;de açıklanan daha kısa vanity
            adres varyantı diğer kontrollere düşer.
          </P>
        </SubSection>
        <SubSection title="Denetleyicinin algılamadıkları">
          <List>
            <Item>Her fonksiyonu farklı bir facet&apos;e yönlendiren Diamond&apos;lar (EIP-2535).</Item>
            <Item>
              Singleton adreslerini 0 numaralı depolama slotunda tutan Safe proxy&apos;leri. Bunu{" "}
              <C>cast storage $PROXY 0</C> ile kendiniz okuyun.
            </Item>
            <Item>EIP-1967&apos;den önceye dayanan ve kendi slotlarını kullanan eski OpenZeppelin proxy&apos;leri.</Item>
            <Item>Yükseltme geçmişi ve implementasyonun kaynak kod doğrulaması.</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Slotu kendiniz okuyun">
        <P>
          Her node, proxy adresi, slot ve bir blok etiketiyle yapılan <C>eth_getStorageAt</C>{" "}
          çağrısını yanıtlar. Önce <C>PROXY</C> değişkenini proxy adresine ayarlayın:
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          Yanıt 32 baytlık bir word&apos;dür.{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> sonucu,
          implementasyonun <C>0x1234567890AbcdEF1234567890aBcdef12345678</C> olduğu anlamına gelir:
          12 sıfır baytı atın ve kalanı checksum&apos;layın. Tamamı sıfır olan bir word, slotun boş
          olduğu anlamına gelir. viem ile:
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext>&apos;nin kısayolları
          vardır: <C>cast implementation</C> EIP-1967 implementasyon slotunu okur (
          <C>--beacon</C> bunun yerine beacon slotunu okur), <C>cast admin</C> admin slotunu okur,{" "}
          <C>cast storage</C> ise herhangi bir slotu okur:
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            OpenZeppelin Upgrades eklentisi
          </Ext>{" "}
          kurulu bir Hardhat projesinde <C>upgrades.erc1967.getImplementationAddress(proxy)</C>,{" "}
          <C>getAdminAddress</C> ve <C>getBeaconAddress</C> aynı işi yapar;{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> ise bir beacon&apos;ı takip eder.
        </P>
      </Section>

      <Section title="Neden önemli: yükseltme riski">
        <P>
          Yükseltmeyi kontrol eden kişi, token&apos;larınızı taşıyan mantık dahil adresin
          arkasındaki kodu değiştirebilir. Bir proxy ile entegre olmadan veya ona onay (approve)
          vermeden önce bu kişinin kim olduğunu öğrenin:
        </P>
        <List>
          <Item>
            <strong>Transparent</strong>: admin slotu. Bir <C>ProxyAdmin</C> kontratıysa onun{" "}
            <C>owner()</C>&apos;ını takip edin.
          </Item>
          <Item>
            <strong>UUPS</strong>: implementasyonun yükseltme fonksiyonundaki kontrol, çoğunlukla{" "}
            <C>owner()</C> veya bir rol. Rollerden ve owner fonksiyonlarından{" "}
            <ToolLink id="access-control-visualizer" locale="tr">
              kimin yükseltme yapabileceğini görebilirsiniz
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Beacon</strong>: beacon&apos;ı değiştirebilen kişi, genellikle onun{" "}
            <C>owner()</C>&apos;ı.
          </Item>
        </List>
        <P>
          Ardından o adresin ne olduğuna bakın. Harici olarak sahip olunan bir hesap (externally
          owned account, kodu yok), tek bir anahtarın her an yükseltme yapabileceği anlamına gelir.
          Bir multisig birkaç imzacı gerektirir; bir timelock ise değişiklik yürürlüğe girmeden önce
          kullanıcıların tepki verebilmesi için bir gecikme ekler. Yükseltmeyi yapan sizseniz{" "}
          <ToolLink id="timelock-transaction-builder" locale="tr">
            timelock&apos;lu bir yükseltme oluşturabilir
          </ToolLink>{" "}
          veya çağrıyı bir multisig için{" "}
          <ToolLink id="safe-batch-builder" locale="tr">
            Safe toplu işlem oluşturucu
          </ToolLink>{" "}
          ile toplu hale getirebilirsiniz.
        </P>
        <P>
          Bir proxy&apos;yi yeni koda yönlendirmeden önce{" "}
          <ToolLink id="delegatecall-analyzer" locale="tr">
            yükseltme öncesinde depolama düzenini kontrol edin
          </ToolLink>
          : yeni implementasyon mevcut değişkenleri kendi slotlarında tutmalıdır. Bir yükseltmeden
          sonra implementasyonu bu denetleyiciyle yeniden okuyun ve eski ile yeni adres arasında{" "}
          <ToolLink id="bytecode-differ" locale="tr">
            implementasyon bytecode&apos;unu karşılaştırın
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir proxy kontratın implementasyon adresini nasıl bulurum?",
      answer:
        "EIP-1967 implementasyon slotu 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc'yi eth_getStorageAt ile okuyun ve son 20 baytı alın. Yukarıdaki denetleyici bunu yapar; ayrıca beacon proxy'leri, ERC-1167 klonlarını, eski EIP-1822 slotunu ve implementation() fonksiyonu olan kontratları da ele alır.",
    },
    {
      question: "EIP-1967 implementasyon slotu nedir?",
      answer:
        "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1) depolama slotudur, yani 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc. Standart proxy'ler mantık kontratlarının adresini 32 bayta soldan doldurulmuş olarak orada saklar.",
    },
    {
      question: "Transparent, UUPS ve beacon proxy'ler arasındaki fark nedir?",
      answer:
        "Transparent proxy'de yükseltme fonksiyonu proxy'nin kendisindedir ve yalnızca bir admin tarafından çağrılabilir. UUPS proxy, yükseltme fonksiyonunu implementasyona koyar. Beacon proxy ise implementasyonu ayrı bir beacon kontratına sorar; bu yüzden tek bir beacon yükseltmesi birçok proxy'yi aynı anda taşır.",
    },
    {
      question: "Bir proxy'yi kimin yükseltebileceğini nasıl bulurum?",
      answer:
        "Transparent proxy için admin slotunu okuyun; bir ProxyAdmin kontratı tutuyorsa onun owner()'ını kontrol edin. UUPS için implementasyonun yükseltme fonksiyonundaki erişim kontrolünü kontrol edin; bu çoğunlukla owner() veya bir roldür. Beacon proxy için beacon'ın sahibini kontrol edin. Ardından o adresin tek bir anahtar mı, bir multisig mi yoksa bir timelock mu olduğunu öğrenin.",
    },
    {
      question: "Denetleyici neden kontratımın bir proxy olmadığını söylüyor?",
      answer:
        "Kontrollerinin hiçbiri bir adres bulamadı: EIP-1967 implementasyon ve beacon slotları ile EIP-1822 slotu boş, kod bir ERC-1167 klonu değil ve kontratın implementation() fonksiyonu yok. Normal bir kontrat olabilir ya da aracın okumadığı bir desen olabilir; örneğin bir Diamond, bir Safe proxy veya eski bir özel proxy. Ayrıca RPC URL'sinin kontratın bulunduğu zincire ait olduğunu kontrol edin.",
    },
    {
      question: "Bu araç Ethereum dışındaki zincirlerde de çalışır mı?",
      answer:
        "Evet, herhangi bir EVM zincirinde: varsayılan Ethereum mainnet RPC URL'sini o zincirin bir RPC URL'siyle değiştirin. Slotlar her yerde aynıdır. Explorer bağlantıları Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon ve BNB Smart Chain için görünür; diğer zincirlerde adresleri bağlantısız alırsınız.",
    },
  ],
};
