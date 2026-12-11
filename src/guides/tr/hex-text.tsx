import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Metinden hex'e ve hex'ten metne dönüştürücü",
  features: [
    "Metni, bayt başına iki basamak olacak şekilde küçük harfli onaltılık UTF-8 baytlarına kodlama",
    "Hex'i UTF-8 metne geri çözme, geçersiz girdi için anlaşılır hata mesajlarıyla",
    "0x ya da 0X önekini ve baytlar arasındaki boşlukları veya satır sonlarını kabul eder",
    "Sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Metni hex'e ve geri dönüştürün">
        <P>
          <strong>Kodla (metin → hex)</strong> ya da <strong>Çöz (hex → metin)</strong> seçeneğini
          seçin, girdinizi yapıştırın ve <strong>Hex&apos;e kodla</strong> ya da{" "}
          <strong>Metne çöz</strong> düğmesine basın. Sonuç, bir kopyalama düğmesiyle birlikte
          aşağıda görünür. Mod değiştirmek sonucu temizler; <strong>Sıfırla</strong> ise iki
          kutuyu da temizler.
        </P>
        <Table
          caption="Hex dönüştürme örnekleri"
          head={["Mod", "Girdi", "Sonuç"]}
          rows={[
            ["Kodla", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["Kodla", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["Çöz", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["Çöz", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["Çöz", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          Kodlanmış çıktı küçük harflidir; ayırıcı ve <C>0x</C> öneki içermez. Çözme sırasında
          önce boşluklar, sekmeler ve satır sonları kaldırılır; bu yüzden bayt çiftlerine ya da
          satırlara bölünmüş bir hex dökümü de aynı şekilde çözülür ve baştaki bir <C>0x</C> ya da{" "}
          <C>0X</C> kabul edilir.
        </P>
      </Section>

      <Section title="Hex kodlama nasıl çalışır?">
        <P>
          Onaltılık sistem 16 tabanlıdır: <C>0-9</C> rakamları ve <C>a-f</C> harfleri. Bir hex
          basamağı 4 bit tutar; bu yüzden iki basamak, <C>00</C> ile <C>ff</C> arasında bir baytı
          ifade eder. ASCII&apos;de her karakter bir bayttır: <C>H</C> 72&apos;dir, bu da hex&apos;te{" "}
          <C>48</C> eder; <C>e</C> ise 101, yani <C>65</C>&apos;tir. Bu baytları art arda yazmak{" "}
          <C>Hello</C> için <C>48656c6c6f</C> verir. Boşluk <C>20</C>, satır besleme (line feed)
          ise <C>0a</C>&apos;dır.
        </P>
        <P>
          Eşlemenin tamamı{" "}
          <ToolLink id="ascii-table" locale="tr">
            ASCII tablosunda
          </ToolLink>{" "}
          bulunur;{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> ise ağ kullanımı için
          özgün ASCII standardıdır.
        </P>
      </Section>

      <Section title="Aksanlı harfler, diğer alfabeler ve emojiler">
        <P>
          Metin hex olarak yazılmadan önce UTF-8 baytlarına dönüştürülür; bu yüzden çıktı{" "}
          <C>xxd</C>, Node.js ve viem ile aynıdır. ASCII karakterleri bir bayt olarak kalır;
          diğer karakterler iki ile dört bayt arası yer kaplar ve çözme işlemi baytları UTF-8
          olarak geri okur:
        </P>
        <Table
          caption="ASCII dışı karakterlerin UTF-8 hex karşılıkları"
          head={["Metin", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="Çözücünün reddettiği girdiler">
        <P>Çözme işlemi şu durumlarda bir hata mesajı gösterir ve sonucu boş bırakır:</P>
        <List>
          <Item>
            hex, <C>48656c6c6</C> gibi tek sayıda basamak içeriyorsa (genellikle eksik bir baştaki
            sıfır ya da yarıda kesilmiş bir kopya);
          </Item>
          <Item>
            hex basamakları, boşluklar ve baştaki bir <C>0x</C> ya da <C>0X</C> dışında bir şey
            içeriyorsa, örneğin <C>48:65</C> içindeki iki nokta üst üste ya da <C>4G</C> içindeki{" "}
            <C>G</C>;
          </Item>
          <Item>
            baytlar geçerli bir UTF-8 metin değilse, örneğin <C>e9</C> (Latin-1&apos;de{" "}
            <C>é</C>) ya da <C>d83d</C> (bir UTF-16 emojisinin yarısı).
          </Item>
        </List>
      </Section>

      <Section title="Web3'te hex dizeleri">
        <P>
          Ethereum araçları baytları <C>0x</C> önekli hex olarak yazar; bu yüzden kısa metinler
          calldata&apos;da, event verilerinde, depolama slotlarında ve <C>bytes32</C> değerlerinde
          sıklıkla hex olarak karşınıza çıkar. Buraya <C>0x48656c6c6f</C> yapıştırmak{" "}
          <C>Hello</C> gösterir. Solidity&apos;de <C>bytes(&quot;Hello&quot;)</C> da aynı{" "}
          <C>0x48656c6c6f</C> değeridir.
        </P>
        <P>
          Bir <C>bytes32</C> değeri sağdan sıfır baytlarla doldurulur; bunlar görünmez NUL
          karakterlerine çözülür. Önce sondaki <C>00</C> çiftlerini kırpın. Kodda UTF-8&apos;i
          dikkate alan bir yardımcı fonksiyon kullanın:
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Revert mesajları düz hex metin değil, ABI ile kodlanmış verilerdir; bunları{" "}
          <ToolLink id="revert-reason-decoder" locale="tr">
            revert nedeni çözücüyle
          </ToolLink>{" "}
          çözün.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Dönüştürme tarayıcınızda çalışır. Araç ağ üzerinden hiçbir şey göndermez ve hiçbir şey
          saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="tr">
              İkiliden metne
            </ToolLink>
            , aynı baytları UTF-8 desteğiyle 0 ve 1&apos;ler olarak gösterir.
          </Item>
          <Item>
            Tek tek sayıları hex, ondalık ve ikili tabanda görmek için{" "}
            <ToolLink id="number-base" locale="tr">
              Sayı tabanı dönüştürücü
            </ToolLink>
            .
          </Item>
          <Item>
            Baytların daha kompakt bir metin kodlaması için{" "}
            <ToolLink id="base64-text" locale="tr">
              Base64 kodlayıcı
            </ToolLink>
            .
          </Item>
          <Item>
            Metin ya da hex girdisini hash&apos;lemek için{" "}
            <ToolLink id="keccak-hash" locale="tr">
              Keccak-256 hash
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Hex'i metne nasıl dönüştürürüm?",
      answer:
        "Çöz (hex → metin) seçeneğini seçin, hex'i yapıştırın ve Metne çöz düğmesine basın. Boşluklar, satır sonları ve baştaki 0x kabul edilir; bu yüzden 0x48656c6c6f ve 48 65 6c 6c 6f'nin ikisi de Hello olarak çözülür.",
    },
    {
      question: "Hello hex'te nedir?",
      answer: "48656c6c6f. Her ASCII karakteri, iki hex basamağıyla yazılan bir bayttır: 48 65 6c 6c 6f.",
    },
    {
      question: "Aksanlı harfleri ve emojileri destekliyor mu?",
      answer:
        "Evet. Metin UTF-8 baytları olarak kodlanır; bu yüzden é c3a9, € e282ac, 😀 ise f09f9880 olur. Bu, xxd, Node.js ve viem ile aynıdır. Çözme işlemi baytları UTF-8 olarak geri okur.",
    },
    {
      question: "Çözme işlemi neden hata gösteriyor?",
      answer:
        "Girdide tek sayıda hex basamağı vardır, 0-9, a-f, boşluk ve baştaki 0x dışında karakterler bulunur ya da baytları geçerli UTF-8 metin değildir. Düğmelerin altındaki mesaj hangisi olduğunu söyler.",
    },
  ],
};
