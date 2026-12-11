import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "Varsayılan; ilk adres (Hardhat hesabı #0)"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "İkinci adres (hesap #1)"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "Üçüncü adres (hesap #2)"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "İkinci hesap, ilk adres"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "Dört seviyeli eski düzen"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "Çoklu zincir EVM adres türetici",
  features: [
    "12, 15, 18, 21 veya 24 kelimelik bir mnemonic'ten ya da bir özel anahtardan EVM adresi türetir",
    "Türetmeden önce ifadeyi BIP-39 İngilizce kelime listesine ve sağlama toplamına göre kontrol eder",
    "İfadedeki büyük/küçük harfi ve fazladan boşlukları veya satır sonlarını yok sayar",
    "Özel BIP-32 türetme yolu, varsayılan m/44'/60'/0'/0/0",
    "Yaygın Ethereum yollarını tek tıkla kullanma",
    "Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche ve Base için adresi explorer bağlantılarıyla gösterir",
    "Maskelenmiş özel anahtar alanı",
    "Tarayıcıda, ağ isteği yapmadan çalışır",
  ],
  body: (
    <>
      <Section title="Bir seed ifadesinden veya anahtardan EVM adresi türetin">
        <P>
          <strong>Girdi türü</strong> seçin: <strong>Mnemonic ifade</strong> (varsayılan) veya{" "}
          <strong>Özel anahtar</strong>. İfade için kelimeleri yazın ve gerekirse{" "}
          <strong>Türetme yolu</strong> değerini değiştirin; anahtar için <C>0x</C> ile veya onsuz
          64 hex karakteri maskelenmiş alana yapıştırın. <strong>Adresleri türet</strong> düğmesine
          basın.
        </P>
        <P>
          <strong>Zincirler arası adresler</strong> altında araç Ethereum (chain ID 1), BSC (56),
          Polygon (137), Arbitrum (42161), Optimism (10), Avalanche C-Chain (43114) ve Base
          (8453) zincirlerini listeler. Her kartta bir kopyalama düğmesi ve bir{" "}
          <strong>Explorer&apos;da görüntüle</strong> bağlantısı vardır. Bunların altında{" "}
          <strong>Yaygın türetme yolları</strong>, <strong>Kullan</strong> düğmesiyle dört yol
          sunar; bu düğme yalnızca yol alanını doldurur, bu yüzden yeni adresi görmek için{" "}
          <strong>Adresleri türet</strong> düğmesine yeniden basın.{" "}
          <strong>Sıfırla ve verileri temizle</strong> girdileri ve sonuçları temizler.
        </P>
        <P>
          Yedi kartın hepsi her zaman aynı adresi gösterir. Araç Ethereum tarzı tek bir adres
          türetir ve bu adresi kullanan zincirleri listeler; Bitcoin, Solana, Cosmos veya EVM
          olmayan başka adresler üretmez. Hesap her zincirde aynıdır, ancak bakiyeler, nonce&apos;lar
          ve kontrat durumu ayrıdır.
        </P>
      </Section>

      <Section title="Herkese açık test ifadesiyle örnek">
        <P>
          Aşağıdaki ifade Hardhat ve Anvil&apos;in varsayılanıdır. Her yerde yayımlanmıştır ve
          herkese açık bir ağda adreslerine gönderilen her şey saniyeler içinde alınır; bu yüzden onu
          yalnızca öğrenmek ve test etmek için kullanın.
        </P>
        <Pre label="Herkese açık test mnemonic'i">{testPhrase}</Pre>
        <Table head={["Yol", "Adres", "Not"]} rows={pathRows} />
        <P>
          İfade, kelime listesi ve sağlama toplamı kontrollerinden geçer.{" "}
          <strong>Özel anahtar</strong> moduna geçip Hardhat ve Anvil&apos;in başlangıçta yazdırdığı
          ilk anahtar olan hesap #0&apos;ın özel anahtarını yapıştırmak, varsayılan yolla aynı{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C> adresini verir; çünkü anahtar ifadeden
          tam olarak bu yolla türetilmiştir.
        </P>
      </Section>

      <Section title="Bir ifade nasıl adrese dönüşür?">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>,
            ifadeyi PBKDF2-HMAC-SHA512 ile, 2048 turda, <C>mnemonic</C> artı isteğe bağlı bir
            parola ifadesinden oluşan tuzla 64 baytlık bir seed&apos;e genişletir.
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>,
            seed&apos;i bir ana anahtara dönüştürür ve yolu seviye seviye izler. Kesme işareti
            güçlendirilmiş (hardened) bir seviyeyi belirtir.
          </Item>
          <Item>
            Yolun sonundaki anahtar adresi verir: secp256k1 açık anahtarı, Keccak-256, son 20
            bayt.
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>,
          her seviyenin anlamını sabitler:{" "}
          <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>.
          Purpose 44&apos;tür ve coin type 60,{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>{" "}
          kaydında Ether&apos;dir. BSC ve Polygon gibi EVM ağları coin type 60&apos;ı yeniden
          kullanır; tek bir ifadenin hepsinde aynı adresi vermesinin nedeni budur.
        </P>
        <SubSection title="Cüzdanım hangi yolu kullanıyor?">
          <P>
            MetaMask ile Hardhat ve Anvil test hesapları dahil çoğu cüzdan adresleri son seviyede
            sayar: <C>m/44&apos;/60&apos;/0&apos;/0/i</C>. Ledger Live ise hesapları üçüncü
            seviyede sayar: <C>m/44&apos;/60&apos;/i&apos;/0/0</C>. Eski Ledger ve MyEtherWallet
            kurulumları dört seviye kullanıyordu: <C>m/44&apos;/60&apos;/0&apos;/i</C>. Geri
            yüklenen bir cüzdan boş bir hesap gösteriyorsa ifadenin yanlış olduğunu varsaymadan önce
            bu düzenleri deneyin.
          </P>
          <P>
            Alan, diğer coin type&apos;lar dahil her BIP-32 yolunu kabul eder.{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C> (Bitcoin&apos;in coin type&apos;ı) ile araç yine de
            bir Bitcoin adresi değil, bir Ethereum adresi yazdırır: test ifadesi için{" "}
            <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Girdi kuralları ve hata mesajları">
        <List>
          <Item>
            <strong>12, 15, 18, 21 veya 24 kelime.</strong> Başka herhangi bir sayı, örneğin{" "}
            <C>Mnemonic 12, 15, 18, 21 veya 24 kelime olmalı (girilen: 3)</C> hatasını verir.
          </Item>
          <Item>
            <strong>Büyük/küçük harf ve boşluklar önemli değildir.</strong> İfade Unicode NFKD ile
            normalleştirilir ve küçük harfe çevrilir; ardışık boşluklar, sekmeler veya satır sonları
            tek bir ayırıcı sayılır. Büyük T ile <C>Test test test ... junk</C>, tamamı büyük
            harfli ifade, her satırda bir kelime ya da sondaki bir boşluk, hepsi hesap #0&apos;ı,
            yani <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C> adresini türetir. İlk kelimeyi
            büyük harfle başlatan telefon klavyeleri zararsızdır.
          </Item>
          <Item>
            <strong>Her kelime BIP-39 İngilizce kelime listesinde olmalıdır.</strong> Bilinmeyen
            kelimeler hatada listelenir; bu yüzden <C>junk</C> yerine <C>junky</C>{" "}
            <C>BIP-39 İngilizce kelime listesinde yok: junky</C> hatasını verir.
          </Item>
          <Item>
            <strong>Sağlama toplamı eşleşmelidir.</strong> Son kelime, diğerleri üzerinden
            hesaplanan SHA-256 sağlama toplamının birkaç bitini taşır; bu da yeri değişmiş veya
            yanlış kelimelerin çoğunu yakalar. On iki kez <C>test</C> yalnızca geçerli kelimeler
            kullanır ama kontrolden geçemez:{" "}
            <C>
              Geçersiz BIP-39 sağlama toplamı: tüm kelimeler listede, ancak ifade tutmuyor. Yanlış
              yazılmış, yeri değişmiş veya eksik bir kelime arayın.
            </C>{" "}
            Sağlama toplamından yine de geçen bir yazım hatası (12 kelime için yaklaşık 16&apos;da
            1) farklı bir cüzdan türetir; bu yüzden sonucu beklediğiniz adresle karşılaştırın.
          </Item>
          <Item>
            <strong>Parola ifadesi yok.</strong> Bir BIP-39 parola ifadesiyle (&quot;25.
            kelime&quot;) korunan bir cüzdan farklı adresler türetir ve bu araç bunları yeniden
            üretemez.
          </Item>
          <Item>
            <strong>Yol hataları.</strong> <C>m</C> ile başlamayan bir yol{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C> hatasını verir. Özel anahtar
            modunda yol yok sayılır.
          </Item>
          <Item>
            <strong>Özel anahtar hataları.</strong> Boş bir alan <C>Özel anahtar gereklidir</C>,
            yanlış uzunluk{" "}
            <C>Geçersiz özel anahtar uzunluğu (64 hex karakter olmalıdır)</C>, hex olmayan
            karakterler ise kütüphanenin{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C> hatasını verir.
          </Item>
        </List>
      </Section>

      <Section title="Güvenlik ve gizlilik">
        <P>
          Araç her şeyi tarayıcınızda viem&apos;in <C>mnemonicToAccount</C> ve{" "}
          <C>privateKeyToAccount</C> fonksiyonlarıyla türetir. Hiçbir ağ isteği yapmaz ve hiçbir
          şey saklamaz. Bir <strong>Explorer&apos;da görüntüle</strong> bağlantısı, explorer&apos;ı
          yalnızca siz tıkladığınızda yeni bir sekmede açar ve ona ifadeyi veya anahtarı değil,
          yalnızca adresi gönderir.
        </P>
        <P>
          Bir seed ifadesi, her yoldaki ve her zincirdeki her adresi kontrol eder. Gerçek fon
          barındıran bir ifadeyi, bu site dahil denetlemediğiniz hiçbir web sitesine yazmayın:
          eklentiler ve kötü amaçlı yazılımlar sayfayı okuyabilir. Burada test ifadeleri kullanın ve
          gerçek adresleri bir donanım cüzdanında veya çevrimdışı olarak bir kütüphaneyle türetin.
          Bir web sayfasına yapıştırılmış bir ifade ifşa olmuş kabul edilmelidir.
        </P>
        <P>
          İlgili araçlar: tek bir anahtar için{" "}
          <ToolLink id="private-key-to-address" locale="tr">
            özel anahtardan adrese
          </ToolLink>{" "}
          ve kopyaladığınız bir adresi kontrol etmek için{" "}
          <ToolLink id="address-checksum" locale="tr">
            adres checksum
          </ToolLink>{" "}
          dönüştürücüsü.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Adresim her EVM zincirinde aynı mı?",
      answer:
        "Evet. Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche C-Chain ve Base adresi aynı anahtardan aynı şekilde türetir; bu yüzden tek bir anahtar veya ifade hepsinde tek bir adres verir. Bakiyeler, nonce'lar ve kontrat durumu yine de her zincirde ayrıdır.",
    },
    {
      question: "MetaMask hangi türetme yolunu kullanır?",
      answer:
        "MetaMask m/44'/60'/0'/0/i kullanır; burada i ilk adres için 0, ikincisi için 1 ve bu şekilde devam eder. Bu aynı zamanda aracın varsayılan yoludur. Ledger Live ise m/44'/60'/i'/0/0 kullanır.",
    },
    {
      question: "Seed ifadem neden cüzdanımdan farklı bir adres veriyor?",
      answer:
        "Genellikle cüzdan başka bir türetme yolu kullanıyordur veya bir BIP-39 parola ifadesine sahiptir. Araç bilinmeyen kelimeleri ve BIP-39 sağlama toplamından geçemeyen ifadeleri reddeder, ancak sağlama toplamından tesadüfen geçen bir yazım hatası yine de farklı, geçerli görünen bir cüzdan türetir. Büyük/küçük harf ve boşluklar fark yaratmaz.",
    },
    {
      question: "Bu araç Bitcoin veya Solana adresleri türetebilir mi?",
      answer:
        "Hayır. Tek bir EVM adresi türetir ve onu yedi EVM zinciri için listeler. Yoldaki coin type'ı değiştirmek yine de Ethereum tarzı bir adres üretir.",
    },
    {
      question: "Mnemonic'imi buraya girmek güvenli mi?",
      answer:
        "Araç tarayıcınızda çalışır ve hiçbir ağ isteği yapmaz, ancak gerçek fon barındıran bir ifade asla bir web sitesine yazılmamalıdır. Burada test ifadeleri kullanın ve gerçek adresleri bir donanım cüzdanında veya çevrimdışı olarak türetin.",
    },
  ],
};
