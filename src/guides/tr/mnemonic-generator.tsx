import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "BIP39 mnemonic üretici ve doğrulayıcı",
  features: [
    "12, 15, 18, 21 veya 24 kelimelik BIP39 mnemonic'leri oluşturma",
    "crypto.getRandomValues ile üretilen entropi",
    "2048 kelimelik tam BIP39 İngilizce kelime listesi",
    "Kelime sayısını, bilinmeyen kelimeleri ve SHA-256 sağlama toplamını doğrulama",
  ],
  body: (
    <>
      <Section title="Bir BIP39 mnemonic'i oluşturun veya doğrulayın">
        <P>
          Aracın iki modu vardır. <strong>Oluştur</strong>, tarayıcının{" "}
          <C>crypto.getRandomValues</C> fonksiyonuyla yeni rastgele entropi seçer ve bunu resmi
          2048 kelimelik İngilizce listeden 12, 15, 18, 21 veya 24 kelimelik bir ifade olarak
          kodlar. <strong>Doğrula</strong> ise yapıştırdığınız bir ifadeyi kontrol eder ve
          tam olarak neyin yanlış olduğunu söyler:
        </P>
        <List>
          <Item>
            <strong>Kelime sayısı</strong>: BIP39 yalnızca 12, 15, 18, 21 ve 24 kelimeyi tanımlar;
            bu yüzden 13 kelimelik bir ifade her şeyden önce reddedilir.
          </Item>
          <Item>
            <strong>Bilinmeyen kelimeler</strong>: her kelime İngilizce listede bulunmalıdır.{" "}
            <C>yelow</C> gibi bir yazım hatası adıyla birlikte bildirilir.
          </Item>
          <Item>
            <strong>Sağlama toplamı</strong>: tüm kelimeler mevcutsa araç SHA-256 sağlama
            toplamını yeniden hesaplar.{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>{" "}
            ifadesinin son iki kelimesinin yerini değiştirmek yalnızca gerçek kelimeler bırakır ama
            bu kontrolden geçemez.
          </Item>
        </List>
        <P>
          Büyük/küçük harf ile fazladan boşluklar veya satır sonları yok sayılır. İfade
          tarayıcınızda işlenir; araç onu göndermez veya saklamaz. Yine de bir web sayfasına
          yazdığınız her şeyi açığa çıkmış kabul edin: bu sayfayı test cüzdanları, geliştirme
          fixture&apos;ları ve öğrenmek için kullanın, gerçek varlık tutan bir seed ifadesi için asla
          kullanmayın.
        </P>
      </Section>

      <Section title="BIP39 nasıl çalışır">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>,
          rastgele baytları bir insanın kâğıda yazabileceği kelimelere dönüştürür:
        </P>
        <List ordered>
          <Item>128 ile 256 arasında, 32&apos;nin katı olan ENT bitlik entropi üretin.</Item>
          <Item>
            Entropiyi SHA-256 ile hash&apos;leyin ve ilk ENT / 32 biti sağlama toplamı olarak alın
            (128 bitlik entropi için 4 bit, 256 bitlik için 8 bit).
          </Item>
          <Item>Sağlama toplamını entropinin sonuna ekleyin ve sonucu 11 bitlik gruplara bölün.</Item>
          <Item>
            Her grup 0 ile 2047 arasında bir sayıdır ve kelime listesinde bir indeksi gösterir: 0{" "}
            <C>abandon</C>, 2047 ise <C>zoo</C> kelimesidir.
          </Item>
        </List>
        <Table
          head={["Kelime", "Entropi (ENT)", "Sağlama toplamı (CS)", "Toplam bit"]}
          rows={[
            ["12", "128 bit", "4 bit", "132"],
            ["15", "160 bit", "5 bit", "165"],
            ["18", "192 bit", "6 bit", "198"],
            ["21", "224 bit", "7 bit", "231"],
            ["24", "256 bit", "8 bit", "264"],
          ]}
        />
        <P>
          Sağlama toplamı son kelimededir. 12 kelimelik bir ifadede bu kelime 7 bit entropi ve 4
          sağlama toplamı biti taşır; bu yüzden ilk 11 kelime sabitlendiğinde 2048 kelimeden
          yalnızca 2<sup>7</sup> = 128 tanesi geçerli bir ifade üretir. 24 kelimelik bir ifadede
          son kelime 3 entropi biti ve 8 sağlama toplamı biti taşır ve geriye 8 geçerli seçenek
          kalır. Elle seçilmiş 12 kelimeden oluşan bir ifadenin neredeyse her zaman geçersiz
          olmasının ve tamamen sıfırlardan oluşan test vektörünün on ikinci bir{" "}
          <C>abandon</C> yerine <C>about</C> ile bitmesinin nedeni budur:
        </P>
        <Pre label="BIP39 test vektörü">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          Ardından bir cüzdan, ifadeyi PBKDF2-HMAC-SHA512 ile bir seed&apos;e genişletir: parola
          mnemonic&apos;in kendisidir, salt <C>mnemonic</C> string&apos;i ve onu izleyen isteğe bağlı
          bir passphrase&apos;tir; fonksiyon 2048 iterasyon çalışarak 512 bitlik (64 baytlık) bir
          seed üretir. Bu sayfa mnemonic aşamasında durur; seed hesaplamaz ve passphrase almaz.
          Üreticinin sonuçları referans implementasyonun 24 İngilizce vektörüyle (
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ) eşleşir; aracın testleri bunları tek tek kontrol eder.
        </P>
      </Section>

      <Section title="Mnemonic'ten adreslere">
        <P>
          Bir mnemonic, seed ve bir türetme yolu aracılığıyla adreslere dönüşür. Ethereum için
          olağan yol <C>m/44&apos;/60&apos;/0&apos;/0/0</C>&apos;dır: purpose 44 (BIP44), coin type 60
          (Ether), account 0, harici zincir 0 ve adres indeksi 0. Kesme işareti sertleştirilmiş
          (hardened) bir adımı belirtir. Aynı cüzdanın bir sonraki adresi için son sayıyı
          artırın.
        </P>
        <Table
          head={["Yol", "Tamamen sıfır test ifadesinin adresi"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          <ToolLink id="multi-chain-address-deriver" locale="tr">
            Bir mnemonic&apos;ten adres türetmek
          </ToolLink>{" "}
          için çoklu zincir adres türeticiyi kullanın: 12 veya 24 kelimelik bir ifade ile bir yol
          alır ve Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche ve Base üzerinde aynı olan
          EVM adresini gösterir. Sağlama toplamını doğrulamaz; bu yüzden ifadeyi önce burada
          doğrulayın. Yanlış yazılmış ama listede var olan bir kelime yine de size bir adres
          verir, yalnızca farklı bir cüzdan için. Elinizde zaten ham bir özel anahtar varsa{" "}
          <ToolLink id="private-key-to-address" locale="tr">özel anahtardan adrese</ToolLink>{" "}
          aracı mnemonic adımını atlar.
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="Seed ifadeleri için güvenlik kuralları">
        <List>
          <Item>
            Seed ifadesi cüzdanın ta kendisidir. Onu gören herkes, ifadenin türettiği her adresteki
            tüm varlıkları her zincirde taşıyabilir.
          </Item>
          <Item>
            Bu site dahil web sitelerine yalnızca test ifadeleri yazın. Gerçek bir cüzdanın
            ifadesini bir donanım cüzdanında veya çevrimdışı bir makinede oluşturun ve bir not
            uygulamasına ya da bulut belgesine değil, kâğıda veya metale yazın.
          </Item>
          <Item>
            Bir ifadeyi asla destek personeliyle, airdrop siteleriyle veya tarayıcı açılır
            pencereleriyle paylaşmayın. Hiçbir meşru servis bunu istemez.
          </Item>
          <Item>
            Kelimeleri kendiniz seçerek bir ifade uydurmayın. İnsan seçimlerinin entropisi
            düşüktür ve son kelime sağlama toplamı kontrolünden neredeyse hiç geçemez.
          </Item>
          <Item>
            Bir web sayfasına, sohbete veya ekran görüntüsüne yapıştırılmış bir ifade yanmış kabul
            edilmelidir: varlıkları yeni bir cüzdana taşıyın.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir seed ifadesinin geçerli olup olmadığını nasıl kontrol ederim?",
      answer:
        "Aracı Doğrula moduna alın, ifadeyi yapıştırın ve Mnemonic doğrula düğmesine basın. Araç 12, 15, 18, 21 veya 24 kelime olduğunu, her kelimenin BIP39 İngilizce listesinde bulunduğunu ve SHA-256 sağlama toplamının eşleştiğini kontrol eder. Bunu yalnızca test ifadeleriyle yapın, gerçek varlık tutan bir ifadeyle asla yapmayın.",
    },
    {
      question: "BIP39 sağlama toplamı nedir?",
      answer:
        "Entropinin SHA-256 hash'inin ilk ENT/32 bitidir ve bitler kelimelere bölünmeden önce eklenir: 12 kelimelik bir ifade için 4 bit, 24 kelimelik bir ifade için 8 bit. Cüzdan içe aktarma sırasında bunu yeniden hesaplar; böylece çoğu yazım hatası ve yer değiştirmiş kelime, yanlış cüzdanı geri yüklemenizden önce yakalanır.",
    },
    {
      question: "12 kelimelik bir ifadede neden yalnızca bazı son kelimeler geçerli?",
      answer:
        "Son kelime 7 bit entropi ve 4 sağlama toplamı bitini tutar; sağlama toplamı da kendisinden önceki tüm entropiye bağlıdır. İlk 11 kelime sabitlendiğinde 2048 kelimeden yalnızca 128'i eşleşen bir sağlama toplamı verir. 24 kelimelik bir ifadede son kelime 8 sağlama toplamı biti taşır, bu yüzden yalnızca 8 kelime uyar.",
    },
    {
      question: "12 ve 24 kelime arasındaki fark nedir?",
      answer:
        "12 kelimelik bir ifade 128 bit entropi ile 4 bitlik bir sağlama toplamını, 24 kelimelik bir ifade ise 256 bit ile 8 bitlik bir sağlama toplamını kodlar. İkisi de bugün kaba kuvvetin çok ötesindedir; 24 kelime, yedeklenecek daha fazla kelime pahasına daha geniş bir güvenlik payı sağlar. BIP39 ayrıca 15, 18 ve 21 kelimeyi de tanımlar ve bu araç beş boyutun hepsini oluşturur.",
    },
    {
      question: "Bir mnemonic'i Ethereum adresine nasıl dönüştürürüm?",
      answer:
        "İfade PBKDF2-HMAC-SHA512 ile 512 bitlik bir seed'e dönüştürülür, ardından bir yol boyunca bir BIP32 anahtarı türetilir; ilk Ethereum adresi için bu yol genellikle m/44'/60'/0'/0/0'dır. Bu sayfa o adımı yapmaz; bu sitedeki çoklu zincir adres türetici bunu viem'in mnemonicToAccount fonksiyonuyla yapar.",
    },
    {
      question: "Seed ifademi çevrimiçi girmek güvenli mi?",
      answer:
        "Hayır. Bu araç ifadeyi tarayıcınızda işler, göndermez veya saklamaz; ancak herhangi bir web sayfası, tarayıcı eklentisi ya da makinenizdeki kötü amaçlı yazılım yine de yazdıklarınızı okuyabilir. Çevrimiçi araçları yalnızca test ifadeleriyle kullanın, gerçek seed ifadelerini bir donanım cüzdanında veya çevrimdışı saklayın.",
    },
  ],
};
