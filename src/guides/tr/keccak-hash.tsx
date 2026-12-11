import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Keccak-256 hash Hesaplayıcı",
  features: [
    "Ethereum'un ve Solidity'nin keccak256 fonksiyonunun kullandığı Keccak-256 hash'i",
    "Metin modu, girdi hex gibi görünse bile girdinin UTF-8 baytlarını hash'ler",
    "Hex modu, 0x önekli veya öneksiz ham baytları hash'ler ve geçersiz hex'i reddeder",
    "Hash siz yazarken güncellenir; mod değiştirmek aynı girdiyi yeniden hash'ler",
    "32 baytlık hash'i tek tıkla kopyalama",
  ],
  body: (
    <>
      <Section title="Metni veya hex'i Keccak-256 ile hash'leyin">
        <P>
          Üstten <strong>Metin</strong> veya <strong>Hex</strong> seçin, ardından{" "}
          <strong>Girdi</strong> kutusuna yazın ya da yapıştırın. 32 baytlık hash, siz yazarken{" "}
          <strong>Keccak-256 hash</strong> alanında, kopyalama düğmesiyle birlikte <C>0x</C>{" "}
          önekli bir hex string olarak görünür. <strong>Hash&apos;le</strong> yeniden hesaplar,{" "}
          <strong>Sıfırla</strong> girdiyi ve çıktıyı temizler; Metin ile Hex arasında geçiş
          yapmak ise kutudaki mevcut içeriği yeni moda göre yeniden hash&apos;ler.
        </P>
        <P>
          Hash, Ethereum kütüphanelerinin kullandığı fonksiyonla aynı olan{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">viem&apos;in keccak256</Ext>{" "}
          fonksiyonuyla tarayıcınızda hesaplanır. Ağ üzerinden hiçbir şey gönderilmez; bu yüzden
          backend&apos;i olan bir web sitesine yapıştırmayacağınız verileri burada güvenle
          hash&apos;leyebilirsiniz.
        </P>
      </Section>

      <Section title="Metin modu ve Hex modu">
        <P>
          Hash baytlar üzerinden hesaplanır; dolayısıyla girdinizin hangi baytları temsil
          ettiğine mod karar verir. Metin modu karakterlerin UTF-8 kodlamasını kullanır; Hex modu
          ise girdiyi bayt başına iki tane olmak üzere hex rakamları olarak okur. Aynı sekiz
          karakter iki farklı hash verir:
        </P>
        <Table
          caption="Örnek girdiler ve Keccak-256 hash'leri"
          head={["Mod", "Girdi", "Keccak-256"]}
          rows={[
            ["Metin", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["Metin", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["Metin", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          Fonksiyon seçicileri ikinci satırdan gelir: ilk 4 bayt, yani <C>0xa9059cbb</C>,{" "}
          <C>transfer(address,uint256)</C> fonksiyonunun seçicisidir.
        </P>
        <SubSection title="Hex ayrıştırıcının ayrıntıları">
          <List>
            <Item>
              <C>0x</C> öneki isteğe bağlıdır: <C>deadbeef</C> ve <C>0xdeadbeef</C> aynı hash&apos;i
              verir; büyük harfli rakamlar da kabul edilir.
            </Item>
            <Item>
              Hex&apos;ten önceki ve sonraki boşluklar ile satır sonları yok sayılır, ancak içindekiler
              yok sayılmaz.
            </Item>
            <Item>
              Geçersiz hex bir hatayla reddedilir ve hash üretilmez. <C>zz</C> veya{" "}
              <C>0xde ad</C> (boşluklu) gibi bir girdi şunu gösterir:{" "}
              <em>
                Geçersiz hex. Yalnızca 0-9 ve a-f rakamlarını kullanın; 0x öneki isteğe bağlıdır,
                boşluk olmamalıdır. Metin olarak hash&apos;lemek için Metin moduna geçin.
              </em>
            </Item>
            <Item>
              Tek sayıda rakam da tam sayıda bayt oluşturmadığı için reddedilir: <C>0xabc</C>{" "}
              şunu gösterir:{" "}
              <em>
                Geçersiz hex: girdide tek sayıda rakam var, bu yüzden tam bayt oluşturmuyor. Bunu
                kastettiyseniz başına 0 ekleyin.
              </em>{" "}
              <C>0a bc</C> baytlarını hash&apos;lemek için <C>0x0abc</C> girin.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Hex gibi görünen metin">
          <P>
            Metin modu her zaman yazdığınız karakterleri hash&apos;ler. <C>0xdeadbeef</C> metni 10
            karakterdir; bu yüzden Hex modunun verdiği 4 baytlık <C>0xd4fd4e18...</C> hash&apos;ini
            değil,{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C> değerini
            verir. Kodda buna dikkat edin: viem&apos;in <C>toBytes</C> fonksiyonu <C>0x</C> ile
            başlayan bir string&apos;i hex olarak okur, bu yüzden metin için{" "}
            <C>stringToBytes</C> kullanın.
          </P>
        </SubSection>
        <SubSection title="Boş girdiyi hash'lemek">
          <P>
            Boş bir kutu hash göstermez. Sıfır baytın hash&apos;ini almak için boş veri olarak
            ayrıştırılan <C>0x</C> girin:
          </P>
          <Pre label="Boş girdinin keccak256 değeri">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            Bu değerle zincir üzerinde karşılaşırsınız: <C>EXTCODEHASH</C>&apos;in döndürdüğü
            şekliyle, var olan ama kodu olmayan bir hesabın kod hash&apos;idir.
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256, SHA3-256 değildir">
        <P>
          Ethereum, Keccak&apos;ı NIST SHA-3 standardını tamamlamadan önce benimsedi. Nihai SHA-3
          olan <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>,{" "}
          <Ext href="https://keccak.team/keccak.html">Keccak permütasyonunu</Ext> korudu ancak
          dolgu kuralını değiştirdi; bu yüzden SHA3-256 ve Keccak-256 aynı girdi için farklı
          hash&apos;ler döndürür. İkisi de 256 bit uzunluğunda olduğundan bu karışıklığı gözden
          kaçırmak kolaydır:
        </P>
        <Table
          caption="Keccak-256 ve SHA3-256 karşılaştırması"
          head={["Girdi", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["boş", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          Solidity&apos;nin{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          fonksiyonu ve EVM&apos;in <C>KECCAK256</C> opcode&apos;u (bir zamanlar <C>SHA3</C> olarak
          adlandırılırdı) Keccak-256&apos;dır. <C>sha3_256</C> adlı bir kütüphane fonksiyonu ya da
          Node&apos;un <C>crypto.createHash(&quot;sha3-256&quot;)</C> fonksiyonu FIPS sürümüdür ve
          Ethereum ile eşleşmez.
        </P>
      </Section>

      <Section title="Ethereum Keccak-256'yı nerede kullanır">
        <List>
          <Item>
            <strong>Fonksiyon ve hata seçicileri</strong>: imzanın hash&apos;inin ilk 4 baytı.{" "}
            <ToolLink id="function-selector" locale="tr">Fonksiyon seçici hesaplayıcı</ToolLink>{" "}
            kesme işlemini sizin yerinize yapar.
          </Item>
          <Item>
            <strong>Event topic&apos;leri</strong>: bir log&apos;un topic0 değeri, event imzasının
            hash&apos;inin tamamıdır;{" "}
            <ToolLink id="event-topic" locale="tr">event topic hesaplayıcıya</ToolLink> bakın.
          </Item>
          <Item>
            <strong>Adresler</strong>: bir hesap adresi, açık anahtarının hash&apos;inin son 20
            baytıdır (
            <ToolLink id="private-key-to-address" locale="tr">özel anahtardan adrese</ToolLink>);
            EIP-55 checksum&apos;ı ise harfleri küçük harfli adresin hash&apos;ine göre büyük harf
            yapar (<ToolLink id="address-checksum" locale="tr">adres checksum</ToolLink>).
          </Item>
          <Item>
            <strong>Depolama slotları</strong>: bir mapping değeri, anahtarın ve mapping&apos;in
            slotunun hash&apos;inde yer alır (
            <ToolLink id="contract-storage-slot" locale="tr">depolama slotu hesaplayıcı</ToolLink>).
          </Item>
          <Item>
            <strong>İmzalar ve dağıtımlar</strong>: EIP-712 typed data (
            <ToolLink id="eip712-hasher" locale="tr">EIP-712 hash&apos;leyici</ToolLink>) ve CREATE2
            adresleri (
            <ToolLink id="create2-address-predictor" locale="tr">CREATE2 tahmincisi</ToolLink>) iç
            içe Keccak-256 hash&apos;lerinden oluşturulur.
          </Item>
        </List>
      </Section>

      <Section title="keccak256(abi.encode(...)) sonucunu yeniden üretin">
        <P>
          Solidity baytları hash&apos;ler; dolayısıyla <C>keccak256(abi.encode(a, b))</C> ile
          eşleşmek için kontratın hash&apos;lediği baytların aynısını hash&apos;lemeniz gerekir. Önce
          değerleri kodlayın, ardından sonucu Hex modunda hash&apos;leyin. Örneğin, 0 numaralı
          slottaki bir <C>mapping(address =&gt; uint256)</C> için{" "}
          <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C> depolama slotu:
        </P>
        <List ordered>
          <Item>
            <ToolLink id="abi-encoder" locale="tr">ABI kodlayıcıda</ToolLink>{" "}
            <C>address,uint256</C> türlerini{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C> değerleriyle
            kodlayın.
          </Item>
          <Item>Kodlanmış veriyi buraya Hex modunda yapıştırın.</Item>
        </List>
        <Pre label="Kodlanmış anahtar ve slot, ardından hash">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> değerleri dolgu olmadan birleştirir; bu yüzden baytları ve
          hash&apos;i <C>abi.encode</C> sonucundan farklıdır. Paketlenmiş baytları elle oluşturun
          (bir <C>string</C> için Metin modu aynı baytları verir) ve çakışmalara dikkat edin:{" "}
          <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> ve{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> aynı baytlar ve aynı hash&apos;tir.
        </P>
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>Hex&apos;i metin olarak hash&apos;lemek.</strong> Metin modunda <C>deadbeef</C>{" "}
            ve <C>0xdeadbeef</C> 4 bayt değil, 8 ve 10 karakterdir. Zaten bayt olan veriler için
            Hex modunu kullanın.
          </Item>
          <Item>
            <strong>Görünmeyen karakterler.</strong> Büyük/küçük harf, boşluklar ve sondaki bir
            satır sonu hash&apos;i değiştirir: <C>hello</C> <C>0x1c8aff95...</C>, <C>Hello</C> ise{" "}
            <C>0x06b3dfae...</C> verir.
          </Item>
        </List>
      </Section>

      <Section title="Kodda hesaplayın">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          ethers v6&apos;da <C>id(text)</C>, <C>keccak256(toUtf8Bytes(text))</C> ifadesine eşittir;{" "}
          <C>keccak256(bytesLike)</C> ise baytları hash&apos;ler. Solidity&apos;de:
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          MD5, SHA-1 ve SHA-256 sağlama toplamları için{" "}
          <ToolLink id="hash-generator" locale="tr">hash üreticiyi</ToolLink> kullanın. Kontrat
          çalışmaları için daha fazla araç{" "}
          <PageLink href="/?category=web3" locale="tr">Web3 geliştirici araçları</PageLink>{" "}
          arasında.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Keccak-256, SHA-3 ile aynı mı?",
      answer:
        "Hayır. Ethereum orijinal Keccak-256'yı kullanır, FIPS 202'deki SHA3-256 ise farklı bir dolgu kullanır; bu yüzden ikisi aynı girdi için farklı hash'ler verir. Örneğin boş girdinin hash'i Keccak-256 ile 0xc5d24601...5d85a470, SHA3-256 ile a7ffc6f8...80f8434a olur.",
    },
    {
      question: "Girdimi metin olarak mı yoksa hex olarak mı hash'lemeliyim?",
      answer:
        "Fonksiyon imzaları veya mesajlar gibi UTF-8 olarak hash'lenen string'ler için Metin modunu kullanın. ABI ile kodlanmış değerler veya bir adres gibi zaten bayt olan veriler için Hex modunu kullanın, çünkü bu durumda hex rakamları karakterleri değil baytları temsil eder.",
    },
    {
      question: "Boş bir string'in Keccak-256 hash'i nedir?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470. Bu araçta boş bir kutu hiçbir şey göstermez; sıfır baytı hash'lemek için 0x girin. Aynı değer, var olan ama kodu olmayan bir hesabın kod hash'idir.",
    },
    {
      question: "Solidity'nin keccak256(abi.encode(...)) sonucunu burada nasıl eşleştiririm?",
      answer:
        "Değerleri kontratın kullandığı türlerin aynısıyla ABI kodlayıcıda kodlayın, ardından kodlanmış hex'i bu araca Hex modunda yapıştırın. abi.encodePacked için ise dolgusuz baytları oluşturun, çünkü paketlenmiş ve standart kodlamalar farklı hash'ler üretir.",
    },
  ],
};
