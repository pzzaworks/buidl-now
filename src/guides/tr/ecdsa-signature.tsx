import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0 (çift) / 1 (tek)", "personal_sign, EIP-712 ve Solidity'nin ecrecover fonksiyonunun beklediği değer"],
  ["00 / 01", "0 / 1", "0 (çift) / 1 (tek)", "Tipli (EIP-2930, EIP-1559) işlemlerde olduğu gibi ham Y paritesi"],
  ["25 / 26", "37 / 38", "0 (Chain ID: 1) / 1 (Chain ID: 1)", "1 numaralı zincirde EIP-155 legacy işlemi"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "ECDSA imza ayrıştırıcı: r, s ve v'yi ayırın",
  features: [
    "65 baytlık bir Ethereum imzasını r, s ve v olarak ayırır",
    "27/28 ve 0/1 değerindeki v için Y paritesini, 35 ve üzeri EIP-155 v değerleri için chain id'yi gösterir",
    "Diğer tüm v değerlerini, bir chain id tahmin etmek yerine geçersiz olarak işaretler",
    "64 baytlık EIP-2098 kompakt imzaları r, s, v ve Y paritesine çözer",
    "Yüksek s (EIP-2) imzaları için uyarır ve eşdeğer düşük s imzasını gösterir",
    "0x öneki isteğe bağlıdır, çevredeki boşluklar yok sayılır",
    "Siz yazarken, ağ isteği yapmadan ayrıştırır",
  ],
  body: (
    <>
      <Section title="Bir imzayı r, s ve v olarak ayırın">
        <P>
          Bir imzayı <strong>İmza (hex dizesi)</strong> alanına yapıştırın. Araç onu siz yazarken
          ayrıştırır (<strong>Ayrıştır</strong> düğmesi aynı adımı yeniden çalıştırır) ve dört alan
          gösterir: her biri hex olarak <strong>Bileşen: r</strong>, <strong>Bileşen: s</strong>{" "}
          ve <strong>Bileşen: v</strong>, bir de <strong>Y paritesi</strong>.{" "}
          <strong>Sıfırla</strong> her şeyi temizler.
        </P>
        <P>
          Aşağıda, <C>{demoKey}</C> demo özel anahtarıyla (adres <C>{demoAddress}</C>){" "}
          <C>personal_sign</C> kullanılarak imzalanmış <C>Hello World!</C> mesajı var. Bunun gibi
          anahtarlar kolayca tahmin edilebilen demo anahtarlarıdır: herkes onlarla imza atabilir,
          bu yüzden adreslerine asla fon göndermeyin.
        </P>
        <Pre label="Girdi">{signature}</Pre>
        <Pre label="Çıktı">{`
Bileşen: r  ${r}
Bileşen: s  ${s}
Bileşen: v  0x1c (28)
Y paritesi    1 (tek)
`}</Pre>
        <P>
          <C>0x</C> öneki isteğe bağlıdır; çevredeki boşluklar ve satır sonları yok sayılır. Büyük
          harfli <C>0X</C> ya da hex olmayan herhangi bir karakter <C>Geçersiz hex dizesi</C>{" "}
          hatası verir; 128 veya 130 hex karakter dışındaki her uzunluk ise{" "}
          <C>İmza 64 veya 65 bayt olmalıdır (128 veya 130 hex karakter)</C> hatası verir. Araç, r
          ve s&apos;nin 1 ile n - 1 arasında olduğunu kontrol eder ve yüksek bir s&apos;yi
          işaretler; ancak imzanın herhangi bir mesaja ait olup olmadığını kontrol etmez.
        </P>
      </Section>

      <Section title="r, s ve v nedir">
        <P>
          Ethereum,{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> eğrisi üzerinde ECDSA ile
          imzalar. İmzalayan tek kullanımlık bir k sayısı seçer, k·G noktasını hesaplar ve onun x
          koordinatını (mod n) <strong>r</strong> olarak alır. <strong>s</strong>, r&apos;yi mesaj
          hash&apos;ine ve özel anahtara bağlar. Her biri 32 bayttır. Yalnızca r ve s verildiğinde
          imzayı iki farklı açık anahtar oluşturmuş olabilir; <strong>v</strong>, k·G&apos;nin y
          koordinatının çift mi tek mi olduğunu (Y paritesi) kaydederek hangisi olduğunu söyler.{" "}
          <C>ecrecover</C>&apos;un bir hash ve bir imzadan adres döndürebilmesini sağlayan budur.
        </P>
        <P>65 baytlık biçim önce r, sonra s, sonra tek bir v baytıdır. v baytı üç stilde gelir:</P>
        <Table head={["v baytı", "Ondalık", "Gösterilen Y paritesi", "Nerede görürsünüz"]} rows={vRows} />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>, legacy işlemler için{" "}
          <C>v = chainId × 2 + 35 + yParity</C> tanımlar; bu yüzden yalnızca 35 veya daha büyük
          bir v chain id taşır: <C>chainId = (v - 35) &gt;&gt; 1</C> ve Y paritesi{" "}
          <C>v - 35</C>&apos;in en düşük bitidir. Tek bir bayt yalnızca 110&apos;a kadar (v = 255)
          chain id tutabilir; bu yüzden çoğu ağın EIP-155 değerleri 65 baytlık bir imzada asla
          görünmez. Diğer v değerleri (2 ile 26 ve 29 ile 34 arası) geçerli bir kurtarma değeri
          değildir. Araç Y paritesini <C>Bilinmiyor (geçersiz v)</C> olarak gösterir ve v =
          29 için şu uyarıyı verir:{" "}
          <C>
            v = 29 geçerli bir kurtarma değeri değil. Beklenen: 27 veya 28, 0 veya 1 ya da 35 ve
            üzeri bir EIP-155 değeri (chainId × 2 + 35 + Y paritesi).
          </C>{" "}
          Bir mesaj imzasında böyle bir v, genellikle bozulmuş ya da yanlış birleştirilmiş bir imza
          anlamına gelir.
        </P>
      </Section>

      <Section title="64 baytlık kompakt imzalar (EIP-2098)">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>, Y paritesini kanonik
          (düşük s) bir imzada her zaman 0 olan s&apos;nin en yüksek bitinde saklayarak v baytını
          ortadan kaldırır. İkinci 32 bayta bu durumda <C>yParityAndS</C> denir. Bunu 0 veya 1
          değerindeki bir v ile karıştırmayın: o, ham Y paritesini taşıyan 65 baytlık bir imzadır,
          kompakt bir imza değildir. Örnek imzanın kompakt biçimi, r ve ardından şu değerdir:
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          Araç 64 baytlık girdiyi EIP-2098 olarak çözer. İkinci kelimenin en yüksek biti Y
          paritesidir ve onu temizlemek s&apos;yi verir: burada ilk hex basamağı <C>d</C>,{" "}
          <C>5</C> olur; böylece <strong>Bileşen: s</strong> <C>{s}</C> değerini,{" "}
          <strong>Bileşen: v</strong> <C>0x1c (28)</C> değerini (kompakt imza v saklamadığı için
          27 + Y paritesi) ve <strong>Y paritesi</strong> <C>1 (tek)</C> değerini gösterir: 65
          baytlık imzayla aynı değerler. Alanların üstündeki bir not, ham <C>yParityAndS</C>{" "}
          kelimesini tekrar eder.
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="Düşük s ve değiştirilebilirlik (malleability)">
        <P>
          Her geçerli (r, s) imzası için, zıt pariteye sahip ve aynı adresi kurtaran ikinci bir
          imza vardır: (r, n − s).{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext>&apos;den bu yana işlemler
          düşük değeri kullanmak zorundadır, s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>; ayrıca
          OpenZeppelin&apos;in <C>ECDSA</C>&apos;sı gibi kütüphaneler yüksek bir s&apos;yi
          reddeder. Düz <C>ecrecover</C> ise reddetmez.
        </P>
        <P>
          Araç yüksek bir s&apos;yi işaretler. Örnek imzanın ters çevrilmiş ikizi,{" "}
          <C>{highS}</C>, s&apos;yi{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v&apos;yi{" "}
          <C>0x1b (27)</C> ve Y paritesini <C>0 (çift)</C> olarak gösterir ve şu uyarıyı verir:{" "}
          <C>
            Yüksek s: s, n/2&apos;den büyük. EIP-2 bu biçimi işlemlerde reddeder;
            OpenZeppelin&apos;in ECDSA&apos;sı gibi kütüphaneler de reddeder. Düşük s&apos;li ikizi
            (zıt Y paritesiyle n - s) aynı imzalayanı verir.
          </C>{" "}
          Alanların altında <strong>Normalleştirilmiş düşük s imzası</strong>, ikizi girdiyle aynı
          biçimde gösterir; burada bu yine orijinal imzadır. v baytı kendi stili içinde ters
          döner: 27 ile 28 yer değiştirir, 0 ile 1 yer değiştirir ve bir EIP-155 v değeri bir
          kayar. Geçersiz bir v ile parite bilinmediği için yalnızca uyarı görünür.
        </P>
      </Section>

      <Section title="Sık yapılan hatalar ve ilgili araçlar">
        <List>
          <Item>
            <strong>ecrecover&apos;a 0/1 vermek.</strong> Solidity&apos;nin <C>ecrecover</C>{" "}
            fonksiyonu 27 veya 28 bekler; ham bir Y paritesine önce 27 ekleyin.
          </Item>
          <Item>
            <strong>Yanlış bayt sırası.</strong> Ethereum&apos;un 65 baytlık düzeni r, s, v
            şeklindedir. Bazı API&apos;ler üçünü ayrı alanlar olarak döndürür, Bitcoin tarzı mesaj
            imzaları ise kurtarma baytını en başa koyar; yapıştırmadan önce baytları r, s, v
            sırasıyla yeniden oluşturun.
          </Item>
          <Item>
            <strong>Yanlış yerden bölmek.</strong> <C>0x</C>&apos;ten sonra r, 1 ile 64 arasındaki
            hex karakterlerdir; s 65 ile 128, v ise 129 ile 130 arasındadır. Herhangi bir yerdeki
            fazladan bir bayt tüm alanları kaydırır; aracın diğer uzunlukları reddetmesinin sebebi
            budur.
          </Item>
          <Item>
            <strong>Ayrıştırıcının doğrulama yapmasını beklemek.</strong> Ayrıştırma yalnızca
            baytları böler. Bir mesajı kimin imzaladığını kontrol etmek için{" "}
            <ToolLink id="signature-verifier" locale="tr">imza doğrulayıcıyı</ToolLink>; bir
            EIP-712 özeti hesaplamak için{" "}
            <ToolLink id="eip712-hasher" locale="tr">EIP-712 hash hesaplayıcıyı</ToolLink>{" "}
            kullanın.
          </Item>
        </List>
        <P>
          Araç tarayıcınızda çalışır ve hiçbir ağ isteği yapmaz. İmza, özel anahtarı açığa
          çıkarmayan herkese açık bir veridir; bu yüzden onu burada ayrıştırmak güvenlidir.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir Ethereum imzasını r, s ve v olarak nasıl ayırırım?",
      answer:
        "65 baytlık hex imzayı alın: r ilk 32 bayt, s sonraki 32 bayt, v ise son bayttır. İmzayı araca yapıştırın; araç üç parçayı ve Y paritesini gösterir. viem'de parseSignature aynı işi yapar.",
    },
    {
      question: "v = 27/28 ile v = 0/1 arasındaki fark nedir?",
      answer:
        "İkisi de aynı Y paritesi bitini kodlar. 27 ve 28, personal_sign, EIP-712 ve Solidity'nin ecrecover fonksiyonu için kullanılan kuraldır; 0 ve 1 ise tipli işlemlerde kullanılan ham paritedir. Dönüştürmek için 27 ekleyin ya da çıkarın.",
    },
    {
      question: "EIP-2098 kompakt imza nedir?",
      answer:
        "Y paritesini ayrı bir v baytı yerine s'nin en yüksek bitinde saklayan 64 baytlık bir imzadır. Araç onu çözer: en yüksek bit Y paritesini verir, onu temizlemek s'yi verir ve v, 27 artı parite olarak gösterilir. 65 baytlık bir imzada 0 veya 1 değerindeki bir v, EIP-2098 değil, ham Y paritesidir.",
    },
    {
      question: "Bu araç yüksek s'li veya geçersiz imzaları kontrol ediyor mu?",
      answer:
        "Kısmen. s, n/2'nin üzerindeyse (EIP-2 tarafından yasaklanmıştır) uyarır ve eşdeğer düşük s imzasını gösterir; 1 ile n - 1 aralığının dışındaki r veya s değerlerini işaretler; 0, 1, 27, 28 ya da 35 ve üzeri olmayan bir v'yi de işaretler. İmzanın herhangi bir mesajla eşleşip eşleşmediğini kontrol etmez; bunun için imza doğrulayıcıyı kullanın.",
    },
  ],
};
