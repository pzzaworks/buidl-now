import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "Event Topic Hesaplayıcı (topic0)",
  features: [
    "Event imzasından ya da tam bir Solidity bildiriminden 32 baytlık topic0 hash'inin tamamı",
    "Hash'lenen kanonik imzayı gösterir",
    "Siz yazdıkça güncellenir, yeniden hesaplamak için bir Hesapla düğmesi de vardır",
    "Tuple ve dizi parametreleri dahil her event ile çalışır",
    "Topic'i tek tıkla kopyalama",
  ],
  body: (
    <>
      <Section title="Bir event topic'i hesaplayın">
        <P>
          <strong>Event imzası</strong> alanına <C>Transfer(address,address,uint256)</C> gibi bir
          event imzası yazın ya da kontrattaki{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> gibi
          bildirimi yapıştırın. Siz yazdıkça <strong>Kanonik imza</strong> alanı hash&apos;lenen
          dizeyi, <strong>Event Topic (Topic0 - 32 bayt)</strong> alanı ise topic&apos;i gösterir;
          her ikisinin de kopyalama düğmesi vardır. <strong>Hesapla</strong> yeniden hesaplar,{" "}
          <strong>Sıfırla</strong> ise her şeyi temizler.
        </P>
        <P>
          Ayrıştırılamayan bir girdi topic yerine bir hata gösterir. <C>Transfer</C> gibi yalın
          bir ad şu hatayı verir:{" "}
          <em>
            Geçerli bir event imzası değil. Transfer(address,address,uint256) veya event
            Transfer(address indexed from, address indexed to, uint256 value) gibi bir biçim
            kullanın.
          </em>{" "}
          İmza tarayıcınızda{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">viem&apos;in parseAbiItem</Ext>{" "}
          fonksiyonuyla ayrıştırılır ve{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> ile hash&apos;lenir.
          Hiçbir ağ isteği yapılmaz.
        </P>
      </Section>

      <Section title="topic0 nedir?">
        <P>
          Bir EVM kontratının yaydığı her log, en fazla dört adet 32 baytlık <strong>topic</strong>{" "}
          ve bir <strong>data</strong> alanı taşır. Normal (anonim olmayan) bir Solidity event&apos;i
          için{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            ABI spesifikasyonu
          </Ext>{" "}
          event imzasının Keccak-256 hash&apos;ini topic0&apos;a, <C>indexed</C> parametreleri
          topic 1-3&apos;e, diğer parametreleri ise ABI ile kodlanmış olarak data alanına koyar.{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> adresinden{" "}
          <C>0x1111111111111111111111111111111111111111</C> adresine 10^18 temel birimlik bir
          ERC-20 transferi şöyle görünür:
        </P>
        <Pre label="ERC-20 Transfer logu">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          Node&apos;lar topic&apos;leri indeksler; bu yüzden her logu okumadan &quot;tüm Transfer
          event&apos;lerini&quot; istemenin yolu topic0&apos;dır. Yalnızca ilk 4 baytı tutan bir
          fonksiyon selector&apos;ünün aksine topic, 32 baytlık hash&apos;in tamamıdır.
        </P>
        <SubSection title="Indexed parametreler ve anonim event'ler">
          <List>
            <Item>
              Anonim olmayan bir event en fazla üç <C>indexed</C> parametreye sahip olabilir.{" "}
              <C>anonymous</C> bir event&apos;in ise hiç topic0&apos;ı yoktur ve dört parametre
              indeksleyebilir; bu da imzaya göre filtrelenemeyeceği anlamına gelir.
            </Item>
            <Item>
              Indexed bir değer türü (<C>address</C>, <C>uint256</C>, <C>bool</C>,{" "}
              <C>bytes32</C>...), yukarıdaki topics[1]&apos;de olduğu gibi soldan doldurularak 32
              bayta tamamlanmış halde saklanır.
            </Item>
            <Item>
              Indexed bir referans türü (<C>string</C>, <C>bytes</C>, diziler, struct&apos;lar)
              değerinin Keccak-256 hash&apos;i olarak saklanır; bu yüzden orijinal değer logdan
              geri okunamaz. <C>hello</C> içeren indexed bir <C>string</C>,{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>{" "}
              topic&apos;idir; bu, o metin için{" "}
              <ToolLink id="keccak-hash" locale="tr">
                Keccak-256 aracının
              </ToolLink>{" "}
              verdiği değerdir.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Yaygın token event'lerinin topic'leri">
        <Table
          caption="ERC-20, ERC-721 ve ERC-1155 event'lerinin topic0 değerleri"
          head={["Event imzası", "Standartlar", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          ERC-20 ve ERC-721 <C>Transfer</C> event&apos;leri aynı imzaya, dolayısıyla aynı
          topic0&apos;a sahiptir. Fark neyin indekslendiğindedir: ERC-721 token id&apos;sini
          indeksler; bu yüzden Transfer logunda dört topic bulunur ve data boştur. ERC-20&apos;nin
          logunda ise üç topic vardır ve miktar data alanındadır. Yalnızca topic0&apos;a göre
          eşleşen bir logu çözmeden önce topic sayısını kontrol edin.
        </P>
      </Section>

      <Section title="ABI'nin hash'lediği kanonik imza">
        <P>
          topic0, kanonik imzanın hash&apos;idir: event adı ve virgülle ayrılmış parametre
          türleri; <C>event</C> anahtar kelimesi, <C>indexed</C>, parametre adları ve boşluklar
          olmadan. Bildirimi ham metin olarak hash&apos;lemek farklı ve işe yaramaz bir hash verir;{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> metni{" "}
          <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C> değerine
          hash&apos;lenir. Bu nedenle araç önce girdiyi ayrıştırıp kanonik imzayı yeniden kurar;
          böylece aşağıdakilerin hepsi <C>Transfer(address,address,uint256)</C> imzasını ve doğru
          topic olan <C>0xddf252ad...523b3ef</C> değerini verir:
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C>, çünkü <C>uint</C>, <C>uint256</C> olarak
            genişletilir
          </Item>
        </List>
        <P>
          Satır içi tuple&apos;lar da genişletilir: <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          bildirimi <C>OrderFilled((address,uint256)[],bytes32)</C> olur, topic&apos;i{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C> değeridir.
        </P>
        <P>
          Araç tür tanımlarınızı göremez; bu yüzden <C>event Deposited(Order order)</C> örneğindeki
          gibi adıyla yazılmış bir struct şu hatayı verir:{" "}
          <em>
            Bilinmeyen tür &quot;Order&quot;. Bir struct&apos;ı (address,uint256) gibi üye
            türlerinden oluşan bir tuple olarak, bir enum&apos;u ise uint8 olarak yazın.
          </em>{" "}
          Kontrat türlerini de <C>address</C> olarak yazın. Bir <C>function</C> ya da{" "}
          <C>error</C> bildirimi, fonksiyon selector aracına yönlendiren bir mesajla reddedilir. Ad
          büyük küçük harfe duyarlı kalır.
        </P>
      </Section>

      <Section title="Logları topic'e göre filtreleyin">
        <P>
          Ham JSON-RPC ile topic&apos;leri{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>{" "}
          çağrısına konumlarına göre verin. <C>null</C> her şeyle eşleşir; bir adres topic&apos;i
          ise 32 bayta tamamlanmış adrestir. Bu filtre, göndericinin <C>0xd8dA...6045</C> olduğu
          Transfer loglarını döndürür:
        </P>
        <Pre label="eth_getLogs parametreleri">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>
          viem topic&apos;i sizin için hesaplar; <C>toEventSelector</C> fonksiyonu tam bir
          bildirimi de kabul eder ve hash&apos;lemeden önce onu normalleştirir:
        </P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          Solidity&apos;de anonim olmayan bir event, topic&apos;ini <C>bytes32</C> türünde{" "}
          <C>Transfer.selector</C> olarak sunar. ethers v6&apos;da{" "}
          <C>id(&quot;Transfer(address,address,uint256)&quot;)</C> aynı hash&apos;i döndürür ama
          metni olduğu gibi hash&apos;ler; bu yüzden kanonik biçime ihtiyaç duyar. Bu biçimi{" "}
          <strong>Kanonik imza</strong> alanından kopyalayın.
        </P>
        <P>
          Bir logun data alanındaki indekslenmemiş değerleri çözmek için onu türleriyle birlikte{" "}
          <ToolLink id="abi-encoder" locale="tr">
            ABI çözücüye
          </ToolLink>{" "}
          yapıştırın. Fonksiyonların ve hataların 4 baytlık selector&apos;leri için{" "}
          <ToolLink id="function-selector" locale="tr">
            fonksiyon selector hesaplayıcısını
          </ToolLink>{" "}
          kullanın. Daha fazla araç{" "}
          <PageLink href="/?category=web3" locale="tr">
            Web3 geliştirici araçları
          </PageLink>{" "}
          bölümünde.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir Ethereum logunda topic0 nedir?",
      answer:
        "Anonim olmayan bir Solidity event'i için topic0, event'in Transfer(address,address,uint256) gibi kanonik imzasının Keccak-256 hash'idir. Bir logun hangi event olduğunu tanımlar; böylece logları ona göre filtreleyebilirsiniz. Indexed parametreler topic 1-3'te gelir.",
    },
    {
      question: "ERC-20 Transfer event'inin topic'i nedir?",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef, yani Transfer(address,address,uint256) imzasının keccak256 hash'i. ERC-721 Transfer aynı imzaya ve aynı topic0'a sahiptir ama token id'sini indeksler; bu yüzden loglarında üç yerine dört topic bulunur.",
    },
    {
      question: "Event topic'im neden loglarla eşleşmiyor?",
      answer:
        "Aracın gösterdiği kanonik imzayı kontrol edin. Kontrattaki event'ten farklıysa bir tür yanlıştır: bir struct üye türlerinden oluşan bir tuple olarak, bir kontrat türü ise address olarak yazılmalıdır. Kodunuz topic'i kendisi hesaplıyorsa tam olarak bu kanonik dizeyi hash'lemelidir; event anahtar kelimesi, indexed, parametre adları ve boşlukların hepsi hash'i değiştirir.",
    },
    {
      question: "Indexed bir string'i logdan neden okuyamıyorum?",
      answer:
        "string, bytes, diziler ve struct'lar gibi indexed referans türleri, bir topic yalnızca 32 bayt olduğu için değerlerinin Keccak-256 hash'i olarak saklanır. Bilinen bir değeri hash'leyerek bir logun onunla eşleşip eşleşmediğini kontrol edebilirsiniz, ama değeri topic'ten geri elde edemezsiniz.",
    },
    {
      question: "Anonim event'lerin topic0'ı var mı?",
      answer:
        "Hayır. Anonim bir event imza hash'ini saklamaz; bu yüzden tüm topic'leri indexed parametrelerdir ve üç yerine dört parametre indeksleyebilir. Event imzasına göre filtrelenemez.",
    },
  ],
};
