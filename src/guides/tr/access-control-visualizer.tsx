import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx
// (the Turkish result labels and warnings are the tr catalog strings of toolUI.access-control-visualizer).
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00 (bytes32 sıfır)" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "Akıllı kontrat erişim kontrolü görselleştirici",
  features: [
    "Bir ABI'yi fonksiyon adlarından AccessControl, Ownable veya rol tabanlı olarak sınıflandırma",
    "Ayrıcalıklı fonksiyonları OWNER, DEFAULT_ADMIN_ROLE ve geleneksel roller altında gruplama",
    "Tek adımlı sahiplik devri, renounceOwnership ve korumasız fonksiyonlar için uyarılar",
    "Dağıtılmış bir kontratı ABI veya API anahtarı olmadan, proxy'leri implementasyona kadar izleyerek analiz etme",
    "Sahibi, bekleyen sahibi, varsayılan admini, paused durumunu, rol adminlerini ve rol üyelerini zincir üzerinden okuma",
  ],
  body: (
    <>
      <Section title="Bir kontratı kimin kontrol ettiğini analiz edin">
        <P>
          Aracın iki giriş modu vardır. <strong>Doğrudan ABI</strong> modunda kontratın
          ABI&apos;sini <strong>Kontrat ABI (JSON)</strong> alanına yapıştırın.{" "}
          <strong>Kontrat adresi</strong> modunda adresi girin ve <strong>RPC URL</strong>{" "}
          değerini koruyun veya değiştirin. Ardından <strong>Erişim kontrolünü analiz et</strong>{" "}
          düğmesine basın.
        </P>
        <P>Sonuç şunları gösterir:</P>
        <List>
          <Item>
            <strong>Erişim kontrolü türü</strong>: fonksiyonlar arasında <C>hasRole</C> ve{" "}
            <C>getRoleAdmin</C> varsa <C>AccessControl</C>, <C>owner</C> ve{" "}
            <C>transferOwnership</C> varsa <C>Ownable</C>, yalnızca <C>hasRole</C> varsa{" "}
            <C>Roles</C>, aksi halde <C>Unknown</C>;
          </Item>
          <Item>geçerli olanlar varsa <strong>Güvenlik uyarıları</strong>;</Item>
          <Item>
            her rolün kendi admin rolünün altına girintilendiği <strong>Rol hiyerarşisi</strong>;
          </Item>
          <Item>
            fonksiyonların her rolün altında gruplandığı <strong>Roller ve fonksiyonlar</strong>;
          </Item>
          <Item>
            elle doğrulanacak bir kontrol listesi olarak, adlarında <C>set</C>, <C>change</C>,{" "}
            <C>update</C>, <C>withdraw</C>, <C>transfer</C>, <C>grant</C> veya <C>revoke</C> geçen{" "}
            <strong>Durum değiştiren fonksiyonlar</strong>.
          </Item>
        </List>
        <P>
          ABI modu tamamen tarayıcınızda çalışır. Adres modu, tarayıcınızdan alandaki RPC
          URL&apos;sine salt okunur JSON-RPC istekleri gönderir; bu alan başlangıçta herkese açık
          bir Ethereum mainnet uç noktasıdır (<C>https://ethereum-rpc.publicnode.com</C>), dolayısıyla
          bu sağlayıcı adresi görür. Başka bir EVM zinciri için o zincirin RPC URL&apos;sini
          yapıştırın.
        </P>
      </Section>

      <Section title="Bir ABI'yi okumak: Ownable örneği">
        <P>
          ABI analizi koddan değil, fonksiyon adlarından ve mutability bilgisinden çalışır.{" "}
          <C>owner</C>, <C>transferOwnership</C>, <C>renounceOwnership</C>, <C>mint</C>,{" "}
          <C>setFee</C> ve <C>withdraw</C> içeren bir ABI şunu verir:
        </P>
        <Pre label="Sonuç">{`
Erişim kontrolü türü           Ownable
Güvenlik uyarıları             Tek adımlı sahiplik devri tespit edildi - iki adımlı devir kullanmayı değerlendirin
                               renounceOwnership() mevcut - kontratı terk etmeye izin vermenin kasıtlı olduğundan emin olun
Roller ve fonksiyonlar         OWNER: transferOwnership(), renounceOwnership()
                               MINTER_ROLE: mint()
Durum değiştiren fonksiyonlar  transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          Buradaki <C>MINTER_ROLE</C> zincir üstü bir rol değil, bir etikettir: adlarında{" "}
          <C>mint</C>, <C>pause</C>, <C>burn</C> veya <C>upgrade</C> geçen fonksiyonlar, eşleşen
          geleneksel rol adı altında gruplanır. Bu roller, varsayılan admin olarak{" "}
          <C>DEFAULT_ADMIN_ROLE</C>&apos;ü yalnızca bir <C>AccessControl</C> kontratında alır; bu
          da onları hiyerarşide onun bir seviye altına yerleştirir. Adında <C>role</C> geçen bir
          argüman alan fonksiyonlar da bir <C>ROLE_BASED_ACCESS</C> grubu altında toplanır.
        </P>
        <P>
          Ad tabanlı olduğu için ABI modu <C>setFee</C>&apos;nin gerçekten <C>onlyOwner</C> ile
          korunup korunmadığını anlayamaz ve bir ERC-20 <C>transfer</C>&apos;ı gibi sıradan
          fonksiyonlar da durum değiştiren listesinde görünür. Her birini doğrulamak için kaynak
          kodu okuyun. ABI bir JSON dizisi olmalıdır; <C>{`{"abi": [...]}`}</C> gibi bir derleme
          çıktısının tamamı reddedilir, bu yüzden yalnızca onun <C>abi</C> değerini yapıştırın.
        </P>
      </Section>

      <Section title="Dağıtılmış bir kontratı adresle analiz etmek">
        <P>
          Adres modu ABI veya explorer API anahtarı gerektirmez. Önce adresin bir proxy olup
          olmadığını belirler (ERC-1167 klonu, EIP-1967 implementasyon veya beacon slotu, EIP-1822
          slotu, bir <C>implementation()</C> fonksiyonu ya da eski OpenZeppelin{" "}
          <C>org.zeppelinos.proxy.implementation</C> slotu), ardından implementasyonun kodunu
          okur. Solidity&apos;nin fonksiyon dağıtıcısı, çağrının 4 baytlık seçicisini yığına itilen
          sabitlerle karşılaştırır; bu yüzden araç bytecode&apos;u sabit bir bilinen fonksiyonlar
          listesinin seçicileri için tarar: Ownable ve Ownable2Step fonksiyonları, enumerable
          getter&apos;larla birlikte AccessControl fonksiyonları, <C>defaultAdmin</C>,{" "}
          <C>DEFAULT_ADMIN_ROLE</C>, <C>MINTER_ROLE</C>, <C>PAUSER_ROLE</C>, <C>BURNER_ROLE</C> ve{" "}
          <C>UPGRADER_ROLE</C> getter&apos;ları, <C>paused</C>, <C>pause</C>, <C>unpause</C>,{" "}
          <C>mint</C>, <C>burn</C>, <C>burnFrom</C>, <C>upgradeTo</C> ve{" "}
          <C>upgradeToAndCall</C>.
        </P>
        <P>
          Ardından bulduğu okuma fonksiyonlarını proxy üzerinden çağırır ve sonuçları{" "}
          <strong>Zincir üstü durum</strong> altında gösterir: proxy türü ve implementasyon, proxy
          admini, <C>owner()</C>, <C>pendingOwner()</C> ve <C>defaultAdmin()</C> adresleri,{" "}
          <C>paused()</C> değeri ve bilinen her rol için <C>getRoleAdmin</C>&apos;den gelen admini
          ile, AccessControlEnumerable kontratlarında, en fazla 10 üyeyle birlikte üye sayısı.
          Zincirden okunan admin, hiyerarşideki varsayılan kabul edilen adminin yerini alır.
        </P>
        <P>
          Başka adlara veya farklı parametre tiplerine sahip fonksiyonlar listede yer almaz ve
          raporlanmaz; başka adlara sahip özel roller de okunmaz. Tam bir resim için doğrulanmış
          ABI&apos;yi Doğrudan ABI modunda da yapıştırın.
        </P>
      </Section>

      <Section title="Rol tanımlayıcıları">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>
          &apos;de bir rol, genellikle adının keccak256 hash&apos;i olan bir <C>bytes32</C>
          değeridir. Her rolün, sahiplerinin o rolü verip geri alabildiği bir admin rolü vardır ve{" "}
          <C>DEFAULT_ADMIN_ROLE</C>, kendisi dahil her rolün varsayılan adminidir. Aracın kullandığı
          kimlikler şunlardır:
        </P>
        <Table caption="Görselleştiricinin kullandığı rol kimlikleri" head={["Rol", "Türetme", "Kimlik"]} rows={roleRows} />
        <P>
          Başka herhangi bir rol adının kimliğini hesaplamak için adı{" "}
          <ToolLink id="keccak-hash" locale="tr">
            Keccak-256 aracı
          </ToolLink>{" "}
          ile hash&apos;leyin.
        </P>
      </Section>

      <Section title="Uyarılar ne anlama gelir?">
        <List>
          <Item>
            <strong>Tek adımlı sahiplik devri</strong>: kontratta <C>transferOwnership</C> var
            ama <C>acceptOwnership</C> yok. Yeni sahip adresindeki bir yazım hatası, kontratı
            kimsenin kontrol etmediği bir adrese devreder. OpenZeppelin&apos;in Ownable2Step&apos;i,
            yeni sahibin önce devri kabul etmesini şart koşar.
          </Item>
          <Item>
            <strong>renounceOwnership() mevcut</strong>: sahip, sahipliği kalıcı olarak bırakabilir;
            bu da tüm <C>onlyOwner</C> fonksiyonlarını devre dışı bırakır.
          </Item>
          <Item>
            <strong>Ayrıcalıklı fonksiyonlar tespit edildi ancak erişim kontrolü bulunamadı</strong>:
            adında <C>mint</C>, <C>burn</C>, <C>pause</C>, <C>upgrade</C> veya <C>withdraw</C> geçen
            bir fonksiyon var, ancak onu hiçbir şey korumuyor: <C>owner</C>, <C>hasRole</C>,{" "}
            <C>getRoleAdmin</C> veya <C>defaultAdmin</C> yok, rol argümanı alan bir fonksiyon yok,{" "}
            <C>onlyX</C> yardımcısı yok ve <C>isMinter</C> gibi bir OpenZeppelin 2.x rol fonksiyonu
            yok. Geleneksel rol grupları (<C>mint</C> için MINTER_ROLE vb.) yalnızca ad
            gruplamalarıdır ve erişim kontrolü sayılmaz; bu yüzden tek başına bir <C>mint</C>{" "}
            içeren bir ABI bu uyarıyı alır. ERC20Burnable&apos;ın standart <C>burn(uint256)</C> ve{" "}
            <C>burnFrom(address,uint256)</C> fonksiyonları yalnızca çağıranın kendi tokenlarını veya
            onaylanmış tokenları yaktığı için ayrıcalıklı sayılmaz.
          </Item>
          <Item>
            <strong>Durum değiştiren fonksiyonlar</strong>: adında <C>set</C>, <C>change</C> veya{" "}
            <C>update</C> geçen beşten fazla fonksiyon.
          </Item>
        </List>
        <P>
          Sahibi veya admini öğrendiğinizde onun ne olduğunu kontrol edin. Düz bir hesap, kontratı
          tek bir anahtarın kontrol ettiği anlamına gelir; bir multisig veya timelock ise imzacılar
          ya da bir gecikme ekler. Proxy&apos;ler için{" "}
          <ToolLink id="proxy-implementation-checker" locale="tr">
            proxy uygulama denetleyici
          </ToolLink>{" "}
          implementasyon ve admin slotlarını gösterir;{" "}
          <ToolLink id="timelock-transaction-builder" locale="tr">
            timelock işlem oluşturucu
          </ToolLink>{" "}
          ise bir timelock üzerinden geçen admin çağrılarını hazırlamaya yardımcı olur.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir akıllı kontratın sahibi nasıl öğrenilir?",
      answer:
        "owner() fonksiyonunu çağırın ya da bu aracın Kontrat adresi modunu kullanın: araç bytecode'da owner(), pendingOwner() ve defaultAdmin() fonksiyonlarını tespit eder, bunları verdiğiniz RPC URL'si üzerinden çağırır ve adresleri gösterir; bunu yapmadan önce bir proxy'yi implementasyonuna kadar izler.",
    },
    {
      question: "DEFAULT_ADMIN_ROLE nedir?",
      answer:
        "OpenZeppelin AccessControl'de kimliği 0x00 olan roldür. Kendisi dahil her rolün varsayılan adminidir; bu yüzden sahipleri, başka bir admini ayarlanmamış tüm rolleri verebilir ve geri alabilir.",
    },
    {
      question: "Dağıtılmış bir kontratı analiz etmek için ABI gerekir mi?",
      answer:
        "Hayır. Adres modu, dağıtılmış bytecode'da bilinen erişim kontrolü fonksiyonlarının seçicilerini arar ve zincir üstü durumu okur. Başka adlara sahip fonksiyonlar bulunmaz; bu yüzden doğrulanmış ABI'yi Doğrudan ABI modunda yapıştırmak daha eksiksiz bir liste verir.",
    },
    {
      question: "Araç neden kontratta olmayan rolleri gösteriyor?",
      answer:
        "ABI modunda roller fonksiyon adlarından çıkarılır: adında mint geçen bir fonksiyon, hiç rolü olmayan bir Ownable kontratında bile MINTER_ROLE altında gruplanır. Rol adlarını ayrıcalıklı fonksiyon grupları olarak değerlendirin ve gerçek kontrolleri kaynak kodda doğrulayın.",
    },
    {
      question: "Görselleştirici verilerimi bir yere gönderiyor mu?",
      answer:
        "Doğrudan ABI modu yalnızca tarayıcınızda çalışır. Kontrat adresi modu, tarayıcınızdan formdaki RPC URL'sine, yani varsayılan olarak herkese açık bir Ethereum mainnet uç noktasına salt okunur JSON-RPC istekleri gönderir.",
    },
  ],
};
