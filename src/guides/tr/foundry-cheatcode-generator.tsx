import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["Pranking", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "Bir sonraki çağrı için ya da stopPrank'e kadar msg.sender'ı (ve tx.origin'i) ayarlar"],
  ["Bakiye", "vm.deal, hoax", "Bir ETH bakiyesi ayarlar; hoax ayrıca prank de yapar"],
  ["Zaman", "vm.warp, skip, rewind", "block.timestamp'i ayarlar ya da kaydırır"],
  ["Blok", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "block.number, block.basefee, block.chainid ve block.coinbase'i ayarlar"],
  ["Mock", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "Bir çağrı için sahte dönüş verisi sağlar ya da bir çağrının yapıldığını doğrular"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Foundry cheatcode üretici",
  features: [
    "Beş kategoride 17 Foundry cheatcode'una ve forge-std yardımcısına göz atın",
    "Ada ya da açıklamaya göre arama",
    "Her girdi için sözdizimi, parametre türleri ve bir örnek kod parçası",
    "Zorunlu alan ve literal kontrolleriyle, kendi argümanlarınızdan tek satırlık bir çağrı üretin",
    "Üretilen satırı ya da örneği tek tıkla kopyalayın",
  ],
  body: (
    <>
      <Section title="Bir cheatcode çağrısı üretin">
        <P>
          Bir kategori seçin (<strong>Tümü</strong>, <strong>Pranking</strong>,{" "}
          <strong>Bakiye</strong>, <strong>Zaman</strong>, <strong>Blok</strong> veya{" "}
          <strong>Mock</strong>) ya da <strong>Cheatcode ara...</strong> alanına yazın. Arama hem
          adla hem de açıklamayla eşleşir; bu yüzden <C>timestamp</C> araması <C>vm.warp</C>,{" "}
          <C>skip</C> ve <C>rewind</C> girdilerini bulur. Bir girdiye tıklayarak{" "}
          <strong>Sözdizimi</strong> bilgisini, her parametre için bir alanı ve bir{" "}
          <strong>Örnek kullanım</strong> bloğunu görün. Parametreleri doldurun ve{" "}
          <strong>Kod oluştur</strong> düğmesine basın.
        </P>
        <P>
          Üretici, çağrılacak fonksiyonu, değerlerinizi sırasıyla ve kapanış için <C>);</C>{" "}
          yazar. Değerler yazıldığı gibi yapıştırılır; bu yüzden Solidity değişkenleri, birim
          literal&apos;leri ve <C>abi.encode</C> çağrıları çalışır. Her alan zorunludur; boş bir
          alan doldurulmak yerine raporlanır:
        </P>
        <Pre label="Oluşturulan kod">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(iki alan da boş)                        ->  Tüm parametreleri doldurun: account, newBalance
(parametre yok)                          ->  vm.stopPrank();
`}</Pre>
        <P>Satırın derlenmesi için iki tür literal yeniden yazılır:</P>
        <List>
          <Item>
            Bir <C>address</C> alanındaki hex adres EIP-55 checksum&apos;ını alır, çünkü Solidity
            checksum&apos;ı olmayan adres literal&apos;lerini reddeder: <C>ab</C>&apos;den oluşan
            40 hex basamak <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C> olur. Checksum&apos;ı
            eşleşmeyen karışık harfli bir adres büyük olasılıkla yazım hatası sayılarak reddedilir;
            40 hex basamak olmayan bir <C>0x</C> değeri de reddedilir.
          </Item>
          <Item>
            Bir <C>bytes</C> alanındaki <C>0x</C> hex değeri bir hex string literal&apos;ine
            dönüşür, çünkü Solidity&apos;de çıplak bir <C>0x70a08231</C> bir sayıdır:{" "}
            <C>0x70A08231</C>, <C>hex&quot;70a08231&quot;</C> olarak yazılır. Tek sayıda hex
            basamak bir hatadır.
          </Item>
        </List>
        <P>
          Bunların dışındaki hiçbir şey kontrol edilmez; bu yüzden yanlış yazılmış bir değişken
          ancak <C>forge build</C> çalıştırdığınızda hata verir. Bağlam için Örnek kullanım
          bloğunu yakında tutun.
        </P>
      </Section>

      <Section title="17 girdi neleri kapsıyor">
        <P>
          Cheatcode&apos;lar, forge-std <C>Test</C> kontratının sunduğu <C>vm</C> örneği üzerindeki
          fonksiyonlardır. Foundry, cheatcode adresine yapılan çağrıları yakalar ve kod çalıştırmak
          yerine test EVM&apos;ini değiştirir. Tam liste{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">Foundry cheatcode referansında</Ext>{" "}
          ve forge-std&apos;nin{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>{" "}
          dosyasında yer alır.
        </P>
        <Table caption="Üreticideki cheatcode kategorileri" head={["Kategori", "Girdiler", "Ne yaparlar"]} rows={entryRows} />
        <P>
          <C>vm.prank</C> tam olarak bir harici çağrı boyunca geçerlidir; <C>vm.startPrank</C> ise{" "}
          <C>vm.stopPrank</C>&apos;e kadar sürer. <C>vm.expectCall</C>, çağrıyı yapan koddan önce
          gelmelidir; <C>vm.mockCall</C> ise <C>vm.clearMockedCalls</C>&apos;a ya da testin sonuna
          kadar etkin kalır.
        </P>
      </Section>

      <Section title="Cheatcode'lar, overload'lar ve forge-std yardımcıları">
        <P>
          İki girdi, üstlerindeki cheatcode&apos;un overload&apos;larıdır ve ona bir çağrı üretir:{" "}
          <strong>vm.prank with origin</strong>,{" "}
          <C>prank(address msgSender, address txOrigin)</C> kullanarak{" "}
          <C>vm.prank(alice, bob);</C> yazar; <strong>vm.mockCall with value</strong> ise{" "}
          <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C>{" "}
          kullanarak{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>{" "}
          yazar.
        </P>
        <P>
          <C>skip</C>, <C>rewind</C> ve <C>hoax</C> cheatcode değil, forge-std&apos;nin{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>{" "}
          dosyasındaki, <C>Test</C> tarafından miras alınan yardımcılardır; bu yüzden üretici
          onları <C>vm.</C> öneki olmadan çağırır: <C>skip(1 days);</C>, <C>rewind(3600);</C> ve{" "}
          <C>hoax(alice, 10 ether);</C>. <C>vm.</C> önekini elle eklemeyin: <C>vm.hoax</C> diye
          bir şey yoktur, <C>vm.skip</C> ise mevcut testi atlanmış olarak işaretleyen farklı bir
          cheatcode&apos;dur, <C>vm.skip(bool)</C>.
        </P>
      </Section>

      <Section title="Testlerde sık yapılan hatalar">
        <List>
          <Item>
            <strong>Prank&apos;in erken tüketilmesi.</strong> <C>vm.prank</C>, bir argüman
            oluşturmak için çağırdığınız bir getter da dahil olmak üzere bir sonraki harici
            çağrıya uygulanır. Argümanları önce hesaplayın ya da <C>vm.startPrank</C> kullanın.
          </Item>
          <Item>
            <strong>Yanlış birimler.</strong> <C>vm.deal</C> ve <C>vm.fee</C> wei cinsinden değer
            alır. Alana <C>100 ether</C> ya da <C>20 gwei</C> yazmak sıfırları saymaktan daha
            anlaşılırdır.
          </Item>
          <Item>
            <strong>skip yerine warp kullanmak.</strong> <C>vm.warp(86400)</C> zaman damgasını
            1970&apos;e yakın bir değer olan 86400&apos;e ayarlar. Şimdiden ileri gitmek için{" "}
            <C>skip(1 days)</C> ya da <C>vm.warp(block.timestamp + 1 days)</C> kullanın. Gerçek
            bir zaman damgası bulmak için{" "}
            <ToolLink id="block-timestamp-converter" locale="tr">blok zaman damgası dönüştürücüyü</ToolLink>{" "}
            kullanın.
          </Item>
          <Item>
            <strong>Eşleşmeyen mock verisi.</strong> <C>vm.mockCall</C> calldata üzerinden eşleşir;
            bu yüzden onu <C>abi.encodeWithSelector</C> ile oluşturun ya da selector&apos;ı{" "}
            <ToolLink id="function-selector" locale="tr">function selector hesaplayıcı</ToolLink>{" "}
            ile kontrol edin. Ham argümanlar{" "}
            <ToolLink id="abi-encoder" locale="tr">ABI kodlayıcı</ToolLink> ile üretilebilir.
          </Item>
          <Item>
            <strong>Bir token üzerinde deal.</strong> <C>vm.deal(address, uint256)</C> yalnızca
            ETH ayarlar. ERC-20 bakiyeleri için forge-std&apos;nin ayrı bir{" "}
            <C>deal(token, to, amount)</C> yardımcısı vardır.
          </Item>
        </List>
      </Section>

      <Section title="Gizlilik">
        <P>
          Üretici, tarayıcınızda çalışan statik bir liste ve bir metin oluşturucudan ibarettir.
          Girdileriniz hiçbir yere gönderilmez ve hiçbir şey bir node&apos;u ya da bir Foundry
          örneğini çağırmaz.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "vm.prank ile vm.startPrank arasındaki fark nedir?",
      answer:
        "vm.prank, msg.sender'ı yalnızca bir sonraki harici çağrı için ayarlar. vm.startPrank ise onu vm.stopPrank'e kadar her çağrı için ayarlar. İkisinin de tx.origin'i de ayarlayan, ikinci bir adres alan bir overload'u vardır.",
    },
    {
      question: "vm.skip testimde neden derlenmiyor?",
      answer:
        "skip(uint256), Test'ten miras alınan bir forge-std yardımcısıdır ve vm. öneki olmadan çağrılır. vm.skip ise bool alan ve testi atlanmış olarak işaretleyen farklı bir cheatcode'dur. Aynı durum, vm. sürümleri olmayan rewind ve hoax için de geçerlidir. Üretici üçünü de vm. olmadan yazar.",
    },
    {
      question: "Foundry'de hem msg.sender'ı hem de tx.origin'i nasıl ayarlarım?",
      answer:
        "Tek bir çağrı için vm.prank(sender, origin), birden fazla çağrı için vm.startPrank(sender, origin) çağırın. Üreticideki 'vm.prank with origin' girdisi tek çağrılık sürümü üretir.",
    },
    {
      question: "ETH gönderen bir çağrıyı nasıl mock'larım?",
      answer:
        "Dört argümanlı overload'u kullanın: vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData). Yalnızca tam olarak o değere sahip çağrılarla eşleşir. Üreticideki 'vm.mockCall with value' girdisi bunu üretir.",
    },
    {
      question: "Üretici argümanlarımı kontrol ediyor mu?",
      answer:
        "Kısmen. Her alan zorunludur, hex adreslere checksum uygulanır (yanlış karışık harfli bir checksum reddedilir) ve bir bytes parametresi için verilen 0x hex değeri bir hex\"...\" literal'ine dönüşür. Diğer değerler yazıldığı gibi yapıştırılır; bu yüzden değişken adlarını ve ifadeleri ilk kontrol eden derleyicidir.",
    },
  ],
};
