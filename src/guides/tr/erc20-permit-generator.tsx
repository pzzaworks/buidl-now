import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "ERC-20 permit (EIP-2612) typed data oluşturucu",
  features: [
    "EIP-2612 Permit typed data'sını eth_signTypedData_v4 JSON olarak oluşturma",
    "Domain separator, Permit struct hash'i ve EIP-712 digest'ini hesaplama",
    "Adresleri (EIP-55 checksum ile), uint256 değerlerini ve chain ID'yi alan bazında doğrulama",
    "Tek tıklamayla Ethereum üzerinde USDC örneği",
    "Son tarihi şu andan 24 saat sonrasına ayarlama",
    "Bir cüzdanda imzalayıp permit() çağıran viem kod parçası",
    "Asla özel anahtar istemez",
  ],
  body: (
    <>
      <Section title="İmzalanacak bir permit oluşturun">
        <P>
          Token&apos;ın domain bilgilerini (<strong>Token adı</strong>, <strong>Sürüm</strong>,{" "}
          <strong>Chain ID</strong>, <strong>Token Kontrat adresi (verifyingContract)</strong>) ve
          onayı (<strong>Sahip adresi</strong>, <strong>Harcayan adresi</strong>,{" "}
          <strong>Değer (ham birim)</strong>, <strong>Nonce</strong>,{" "}
          <strong>Son Tarih (Unix saniye)</strong>) doldurun, ardından{" "}
          <strong>Typed data ve digest oluştur</strong>&apos;a basın.{" "}
          <strong>USDC örneğini yükle</strong>, Ethereum üzerindeki USDC&apos;yi Uniswap&apos;in
          Permit2&apos;sine verilen bir onayla doldurur ve hemen oluşturur.
        </P>
        <P>Araç şunları döndürür:</P>
        <List>
          <Item>
            <strong>EIP-712 Digest (sahibin imzaladığı değer)</strong>: bir cüzdanın imzaladığı 32
            baytlık değer;
          </Item>
          <Item>
            <strong>Domain separator</strong>: token&apos;ın <C>DOMAIN_SEPARATOR()</C> değeriyle
            karşılaştırmak için;
          </Item>
          <Item>
            <strong>Permit struct hash&apos;i</strong>: onayın kendisinin hash&apos;i;
          </Item>
          <Item>
            <strong>Typed Data (eth_signTypedData_v4 JSON)</strong>: bir cüzdan isteği için hazır;
          </Item>
          <Item>bağlı bir cüzdandan imza isteyip ardından <C>permit()</C> çağıran bir viem kod parçası.</Item>
        </List>
        <P>
          Araç hiçbir şey imzalamaz ve özel anahtar alanı yoktur. Sahip, typed data&apos;yı kendi
          cüzdanında imzalar; kod parçası da imzayı kontrat çağrısı için <C>v</C>, <C>r</C> ve{" "}
          <C>s</C> değerlerine ayırır.
        </P>
      </Section>

      <Section title="EIP-2612 permit'leri nasıl çalışır?">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext>, ERC-20&apos;ye{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C> ekler. Sahip bir <C>approve</C>{" "}
          işlemi göndermek yerine bir{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext> mesajı imzalar ve bu
          mesajı herkes gönderebilir. Token digest&apos;i yeniden oluşturur, imzalayanı kurtarır,
          bunun sahip olduğunu kontrol eder, son tarihi kontrol eder, nonce&apos;u tüketir ve
          allowance&apos;ı ayarlar. Digest şudur:
        </P>
        <Pre label="EIP-2612 digest">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          <strong>USDC örneğini yükle</strong> için (ad <C>USD Coin</C>, sürüm <C>2</C>, zincir 1,
          sahip <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, harcayan{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>, değer <C>1000000000</C> (1000 USDC),
          nonce 0, son tarih <C>1893456000</C>) araç şunları yazdırır:
        </P>
        <Table
          caption="USDC örneğinin hash'leri"
          head={["Çıktı", "Değer"]}
          rows={[
            ["Permit tür hash'i", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["Domain separator", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Permit struct hash'i", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["EIP-712 Digest", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          Domain separator, USDC&apos;nin kendi <C>DOMAIN_SEPARATOR()</C> fonksiyonunun Ethereum
          mainnet üzerinde döndürdüğü değerdir. Herhangi bir struct için her EIP-712 adımını görmek
          üzere{" "}
          <ToolLink id="eip712-hasher" locale="tr">
            EIP-712 hasher&apos;ı
          </ToolLink>{" "}
          kullanın.
        </P>
      </Section>

      <Section title="Domain'i tam olarak doğru girin">
        <P>
          Ad ve sürüm bayt bayt hash&apos;lenir ve araç bunları kırpmaz. Tek bir yanlış karakter
          farklı bir domain separator verir, imza farklı bir adrese kurtarılır ve{" "}
          <C>permit()</C> revert eder. USDC örneğiyle:
        </P>
        <Table
          caption="Yanlış USDC domain değerleri için domain separator'lar"
          head={["Değişiklik", "Domain separator"]}
          rows={[
            ["Doğru (USD Coin, 2, zincir 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["2 yerine sürüm 1", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["USD Coin yerine ad USDC", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["1 yerine Chain ID 8453", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          Değerleri bir token listesinden değil, kontrattan okuyun: <C>name()</C>, token&apos;da
          varsa <C>version()</C> ya da yeni OpenZeppelin token&apos;larının uyguladığı{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext>&apos;deki{" "}
          <C>eip712Domain()</C>. OpenZeppelin <C>ERC20Permit</C> token&apos;larının çoğu{" "}
          <C>1</C> sürümünü kullanır; USDC <C>2</C> kullanır. Aracın Domain separator değeri
          token&apos;ın <C>DOMAIN_SEPARATOR()</C> değeriyle eşleşiyorsa domain doğrudur.
        </P>
      </Section>

      <Section title="Alan kuralları ve hata mesajları">
        <List>
          <Item>
            <strong>Değer</strong>, token&apos;ın en küçük birimi cinsindendir: 1 USDC (6 ondalık){" "}
            <C>1000000</C>&apos;dur. İnsan tarafından okunur miktarları{" "}
            <ToolLink id="token-decimals-converter" locale="tr">
              token ondalık dönüştürücüsü
            </ToolLink>{" "}
            ile dönüştürün. Maksimum değer olan{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            (2^256 - 1) sınırsız bir onaydır.
          </Item>
          <Item>
            <strong>Nonce</strong>, token üzerindeki <C>nonces(owner)</C> değerinin şu anki hâline
            eşit olmalıdır. Her başarılı permit bunu bir artırır, bu yüzden eski bir nonce içeren
            imza artık çalışmaz.
          </Item>
          <Item>
            <strong>Son Tarih</strong>, saniye cinsinden bir Unix zamanıdır;{" "}
            <strong>Şu andan 24 saat sonrasına ayarla</strong> bir değer doldurur. Milisaniye
            cinsinden bir değer kabul edilir ama çok uzak gelecekte bir tarih anlamına gelir. Bunu{" "}
            <ToolLink id="epoch-converter" locale="tr">
              epoch dönüştürücü
            </ToolLink>{" "}
            ile kontrol edin.
          </Item>
          <Item>
            <strong>Adresler</strong> küçük harfle (araç checksum&apos;ını hesaplar) veya geçerli
            bir EIP-55 checksum&apos;ıyla karışık harfle yazılabilir. Bozuk bir checksum reddedilir.
          </Item>
        </List>
        <P>Her hata alanın adını belirtir, örneğin:</P>
        <Pre label="Hata mesajları">{`
Harcayan adresi: geçerli bir adres girin (0x ve ardından 40 hex basamak; büyük/küçük harf karışıksa checksum doğru olmalı).
Değer (ham birim): 0 ile 2^256 - 1 arasında bir tam sayı girin.
Chain ID: pozitif bir tam sayı girin, örneğin Ethereum için 1.
`}</Pre>
      </Section>

      <Section title="EIP-2612'ye uymayan token'lar">
        <P>
          Her ERC-20&apos;de <C>permit</C> bulunmaz ve bazıları farklı bir mesaj kullanır. Ethereum
          mainnet üzerindeki DAI <C>Permit(holder, spender, nonce, expiry, allowed)</C> imzalar ve
          UNI&apos;nin domain&apos;inde sürüm alanı yoktur. Bu araç ikisini de oluşturmaz. Permit
          desteği olmayan token&apos;lar için Uniswap&apos;in Permit2&apos;si, Permit2 kontratına
          bir kez sıradan approve ister ve ardından kendi imzalı mesajlarını kullanır. Bir
          permit&apos;e güvenmeden önce token&apos;ın kaynak kodunu kontrol edin.
        </P>
      </Section>

      <Section title="Gizlilik ve güvenlik">
        <P>
          Her şey tarayıcınızda hesaplanır; araç hiçbir ağ isteği yapmaz ve zincirden hiçbir şey
          okumaz. Bu aynı zamanda nonce&apos;u veya domain&apos;i sizin yerinize kontrol edemeyeceği
          anlamına gelir, bu yüzden bunları kontratla kendiniz karşılaştırın.
        </P>
        <P>
          Bir permit imzası bir approve işlemi kadar güçlüdür ve imzalamak sahibe hiçbir maliyet
          getirmez; bu da onu yaygın bir oltalama hedefi yapar. İmzalamadan önce cüzdan isteğindeki
          harcayanı, değeri ve son tarihi kontrol edin. Daha sonra bir imzayı incelemek için{" "}
          <ToolLink id="ecdsa-signature" locale="tr">
            onu r, s ve v değerlerine ayırın
          </ToolLink>{" "}
          veya{" "}
          <ToolLink id="signature-verifier" locale="tr">
            kimin imzaladığını doğrulayın
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir EIP-2612 permit imzası neyi içerir?",
      answer:
        "Sahip, token'ın domain'inde (adı, sürümü, chain ID'si ve adresi) Permit(owner, spender, value, nonce, deadline) yapısının EIP-712 digest'ini imzalar. Token'ın permit fonksiyonu bu digest'i yeniden oluşturur, imzalayanı kurtarır ve imzalayan sahipse, nonce eşleşiyorsa ve son tarih geçmemişse allowance'ı ayarlar.",
    },
    {
      question: "permit() neden geçersiz imza hatasıyla revert ediyor?",
      answer:
        "Genellikle domain veya nonce yanlıştır. Aracın Domain separator değerini token'ın DOMAIN_SEPARATOR() değeriyle karşılaştırın; farklıysa ad, sürüm, chain ID veya token adresi hatalıdır. Ardından nonce'un nonces(owner) değerine eşit olduğunu ve son tarihin hâlâ gelecekte olduğunu kontrol edin.",
    },
    {
      question: "USDC permit için hangi sürümü kullanır?",
      answer:
        "Ethereum üzerindeki USDC, USD Coin adını ve 2 sürümünü kullanır. Chain ID 1 ve USDC adresiyle bu, 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335 domain separator'ını verir; bu, USDC'nin DOMAIN_SEPARATOR() fonksiyonunun döndürdüğü değerle aynıdır.",
    },
    {
      question: "Bu araç özel anahtarıma ihtiyaç duyar mı?",
      answer:
        "Hayır. Yalnızca typed data'yı ve digest'i oluşturur. Sahip kendi cüzdanında eth_signTypedData_v4 ile imzalar; araçla birlikte gelen viem kod parçası da bu imzanın nasıl isteneceğini ve permit()'in nasıl gönderileceğini gösterir.",
    },
    {
      question: "Bunu DAI permit'leri için kullanabilir miyim?",
      answer:
        "Ethereum mainnet üzerindeki DAI için hayır. DAI; holder, spender, nonce, expiry ve boolean allowed içeren daha eski bir permit kullanır, bu yüzden typed data ve digest EIP-2612'den farklıdır.",
    },
  ],
};
