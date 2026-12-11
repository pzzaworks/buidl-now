import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Özel anahtardan Ethereum adresine",
  features: [
    "Bir secp256k1 özel anahtarının checksum'lı Ethereum adresini türetir",
    "0x önekli veya öneksiz 64 hex karakter kabul eder",
    "Maskelenmiş anahtar alanı",
    "crypto.getRandomValues ile rastgele 32 baytlık anahtar üretir",
    "Geçersiz biçimdeki ve aralık dışındaki anahtarları açıklar",
    "Ağ isteği yapmadan tarayıcıda çalışır",
  ],
  body: (
    <>
      <Section title="Bir özel anahtarın adresini alın">
        <P>
          Bir özel anahtarı <strong>Özel anahtar (hex)</strong> alanına yapıştırın ve{" "}
          <strong>Adrese dönüştür</strong> düğmesine basın. Adres, EIP-55 checksum biçiminde ve bir
          kopyalama düğmesiyle birlikte <strong>Genel adres</strong> alanında görünür. Anahtar
          alanı bir parola alanıdır; bu yüzden anahtar ekranda maskelenir.
        </P>
        <P>
          <strong>Rastgele oluştur</strong>, alanı tarayıcının <C>crypto.getRandomValues</C>{" "}
          fonksiyonundan gelen 32 rastgele baytla doldurur. Bunları dönüştürmez: adresi görmek için{" "}
          <strong>Adrese dönüştür</strong> düğmesine basın. <strong>Sıfırla</strong> anahtarı ve
          sonucu temizler.
        </P>
        <P>
          Aracı, geçerli en küçük özel anahtar olan 1 numaralı demo anahtarla deneyin. Bu, tahmin
          edilmesi son derece kolay bir demo anahtardır: herkes onunla imza atabilir ve botlar bu
          adrese gönderilen her fonu saniyeler içinde boşaltır; bu yüzden asla fon tutmamalıdır.
          Onu yalnızca öğrenmek ve test etmek için kullanın.
        </P>
        <Pre label="1 numaralı demo anahtar (ona asla fon göndermeyin)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="Adres nasıl türetilir">
        <P>
          Bir Ethereum özel anahtarı, <C>1 ≤ k &lt; n</C> koşulunu sağlayan 256 bitlik bir{" "}
          <C>k</C> sayısıdır; burada <C>n</C>,{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> eğrisinin (SEC 2)
          mertebesidir (order). Adres üç adımda elde edilir:
        </P>
        <List ordered>
          <Item>
            <strong>Genel anahtar.</strong> Eğrinin üreteç noktasını <C>k</C> ile çarpın. Sonuç bir
            (x, y) noktasıdır ve genellikle sıkıştırılmamış biçimde, <C>0x04</C> ve ardından 32
            baytlık x ile 32 baytlık y olarak yazılır.
          </Item>
          <Item>
            <strong>Hash.</strong> x ve y&apos;nin 64 baytının, <C>0x04</C> öneki olmadan
            Keccak-256 hash&apos;ini alın.
          </Item>
          <Item>
            <strong>Adres.</strong> Hash&apos;in son 20 baytını tutun ve bunları{" "}
            <ToolLink id="address-checksum" locale="tr">
              EIP-55 checksum
            </ToolLink>{" "}
            ile yazın.
          </Item>
        </List>
        <Pre label="Adım adım 1 numaralı anahtar">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          <C>k = 1</C> olduğunda genel anahtar üreteç noktasının kendisidir; x koordinatının,{" "}
          <C>79be667e...</C>, secp256k1 spesifikasyonunda geçmesinin nedeni budur.
        </P>
        <P>
          Her adım tek yönlüdür. Anahtardan adrese gidebilirsiniz ama geri dönemezsiniz: bir adres
          ne genel anahtarı (hesap bir şey imzalayana kadar) ne de özel anahtarı açığa çıkarır. Araç
          üç adımın hepsini viem&apos;in <C>privateKeyToAddress</C> fonksiyonuyla yapar.
        </P>
      </Section>

      <Section title="Aracın kabul ettikleri ve gösterdiği hatalar">
        <Table
          head={["Girdi", "Sonuç"]}
          rows={[
            ["0x önekli veya öneksiz, küçük veya büyük harfli basamaklardan oluşan 64 hex karakter", "Adres"],
            ["Boş alan", <C key="e">Hata: Lütfen bir özel anahtar girin</C>],
            [
              "Yanlış uzunluk, hex olmayan bir karakter, büyük harfli 0X öneki veya baştaki bir boşluk",
              <C key="e">
                Hata: Geçersiz özel anahtar biçimi. 64 hex karakter olmalıdır (0x öneki ile veya
                olmadan)
              </C>,
            ],
            ["Sıfır veya eğri mertebesi n'ye eşit ya da ondan büyük bir sayı", "Kütüphanenin aralık hatası, aşağıda"],
          ]}
        />
        <P>
          64 karakterlik her hex string bir anahtar değildir. Tamamı sıfır olan bir değer ya da{" "}
          <C>n</C> ile <C>0xff...ff</C> arasındaki herhangi bir değer, n&apos;yi ondalık olarak
          yazdıran temel secp256k1 kütüphanesinin hatasıyla reddedilir:
        </P>
        <Pre label="Anahtar 0x00...00">{`
Hata: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          Hex olarak n,{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>&apos;dir.
          Rastgele 32 baytlık bir değerin bu aralığın dışına düşme olasılığı yaklaşık
          2<sup>128</sup>&apos;de 1&apos;dir; bu yüzden pratikte bu hatayı yalnızca elle
          hazırlanmış değerler alır.
        </P>
        <SubSection title="Kabul etmedikleri">
          <P>
            Araç yalnızca ham bir anahtar alır. Bir seed phrase önce BIP-32 türetmesinden geçer;
            bunun için{" "}
            <ToolLink id="multi-chain-address-deriver" locale="tr">
              Çoklu Zincir Adres Türetici
            </ToolLink>
            &apos;yi kullanın. Şifrelenmiş keystore JSON dosyaları, Bitcoin WIF anahtarları ve
            genişletilmiş anahtarlar (<C>xprv</C>) desteklenmez; araç genel anahtarı değil,
            yalnızca adresi gösterir.
          </P>
        </SubSection>
      </Section>

      <Section title="Özel anahtar güvenliği">
        <List>
          <Item>
            Anahtara sahip olan, her EVM zincirinde hesabı kontrol eder. Sıfırlama veya destek
            hattı yoktur.
          </Item>
          <Item>
            Gerçek fon tutan bir anahtarı, bu site de dahil olmak üzere denetlemediğiniz hiçbir web
            sitesine asla yapıştırmayın. Araç tarayıcınızda çalışır ve hiçbir şey göndermez, ancak
            tarayıcı eklentileri, pano yöneticileri ve kötü amaçlı yazılımlar yapıştırdığınız şeyi
            okuyabilir.
          </Item>
          <Item>
            Gerçek bir anahtar için adresi çevrimdışı türetin: güvendiğiniz bir makinede, viem gibi
            bir kütüphaneyle kodda, anahtarı kaynak koda yazmak yerine ortamdan (environment)
            okuyarak.
          </Item>
          <Item>
            Bir web sayfasına, sohbete, ekran görüntüsüne veya git commit&apos;ine yazılmış bir
            anahtar sızdırılmış kabul edilmelidir: fonları yeni bir hesaba taşıyın.
          </Item>
          <Item>
            <strong>Rastgele oluştur</strong> ile üretilen anahtarlar test hesapları için uygundur,
            ancak yalnızca bu sayfada var olurlar; onları hiçbir şey kaydetmez.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="Gizlilik ve ilgili araçlar">
        <P>
          Türetme tamamen tarayıcınızda çalışır. Araç hiçbir ağ isteği yapmaz, anahtarı saklamaz ve
          adresi hiçbir zincirde sorgulamaz.
        </P>
        <P>
          Bir test hesabıyla mesaj imzalamak ve kontrol etmek için{" "}
          <ToolLink id="signature-verifier" locale="tr">
            İmza Doğrulayıcı
          </ToolLink>
          &apos;ya bakın. Bir test seed phrase&apos;i oluşturmak için{" "}
          <ToolLink id="mnemonic-generator" locale="tr">
            BIP39 mnemonik üreticiyi
          </ToolLink>{" "}
          kullanın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir özel anahtardan Ethereum adresini nasıl alırım?",
      answer:
        "Özel anahtarın secp256k1 genel anahtarını hesaplayın, onun 64 baytını Keccak-256 ile hash'leyin ve son 20 baytı tutun. 64 karakterlik bir hex anahtar yapıştırıp Adrese dönüştür düğmesine bastığınızda araç bunu yapar ve sonucu EIP-55 checksum biçiminde yazar.",
    },
    {
      question: "Özel anahtarımı bu araca yapıştırmak güvenli mi?",
      answer:
        "Araç tarayıcınızda çalışır ve hiçbir ağ isteği yapmaz, ancak yine de gerçek fon tutan bir anahtarı denetlemediğiniz hiçbir web sitesine asla yapıştırmamalısınız. Burada test anahtarları kullanın; gerçek adresleri ise güvenilir bir makinede bir kütüphaneyle çevrimdışı türetin.",
    },
    {
      question: "Özel anahtarım neden reddediliyor?",
      answer:
        "Araç, isteğe bağlı küçük harfli bir 0x önekiyle birlikte, boşluk içermeyen tam olarak 64 hex karakter bekler. Tamamı sıfır olan bir anahtar ya da secp256k1 eğri mertebesine eşit veya ondan büyük bir değer de geçerli bir özel anahtar olmadığı için reddedilir.",
    },
    {
      question: "Bir adresten özel anahtarı geri alabilir miyim?",
      answer:
        "Hayır. Adres, tek yönlü adımlardan oluşan bir zincirin sonudur: eliptik eğri çarpımı ve bir Keccak-256 hash'i. Bunların hiçbiri pratikte tersine çevrilemez.",
    },
  ],
};
