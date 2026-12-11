import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "NFT token URI üretici",
  features: [
    "Meta verinizin SHA-256 değerinden hesaplanan IPFS CIDv1 ve gateway URL'leri",
    "Arweave biçiminde ar:// yer tutucusu ve Base64 data URI (data:application/json;base64)",
    "Depolama türü düğmeleri IPFS, Arweave ve data URI çıktıları arasında geçiş yapar",
    "UTF-8 kodlama sayesinde aksanlı harfler ve emojiler bozulmaz",
    "JSON'un ayrıştırılabildiğini ve name, description ve image alanlarını içerdiğini kontrol eder",
    "Her çıktıda kopyalama düğmeleri",
  ],
  body: (
    <>
      <Section title="Üreticinin ürettikleri">
        <P>
          Meta verinizi <strong>NFT metadata JSON</strong> alanına yapıştırın ve{" "}
          <strong>URI&apos;ler oluştur</strong> düğmesine basın. JSON ayrıştırılabilmeli ve{" "}
          <C>name</C>, <C>description</C> ve <C>image</C> alanlarını içermelidir; aksi hâlde
          &quot;Geçersiz JSON biçimi&quot; ya da &quot;Metadata en azından şunları içermelidir:
          name, description ve image&quot; hatasını alırsınız. Araç JSON&apos;u 2 boşluklu
          girintiyle biçimlendirir, onu <strong>Metadata önizlemesi</strong> olarak gösterir ve
          tüm çıktıları tam olarak bu baytlardan (UTF-8, sonda satır sonu olmadan) hesaplar.{" "}
          <strong>Depolama türü</strong> düğmeleri hangi çıktının gösterileceğini seçer:
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>: <C>ipfs://</C> URI&apos;si, CID ve ipfs.io, dweb.link, Pinata ve
            4EVERLAND üzerindeki gateway URL&apos;leri.
          </Item>
          <Item>
            <strong>Arweave</strong>: bir <C>ar://</C> URI&apos;si ve onun{" "}
            <C>https://arweave.net/</C> URL&apos;si.
          </Item>
          <Item>
            <strong>Data URI</strong>: meta verinin kendisi, bir{" "}
            <strong>Base64 data URI</strong> olarak.
          </Item>
        </List>
        <P>
          Ürettikten sonra geçiş yapmak yeniden çalıştırma gerektirmez. Her şey tarayıcınızda
          hesaplanır ve araç bunu belirtir: &quot;Tarayıcınızda yerel olarak hesaplandı: hiçbir
          şey yüklenmez veya pinlenmez.&quot; Şu meta veri için:
        </P>
        <Pre label="Girdi">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="Çıktı">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="Tanımlayıcılar nasıl hesaplanır">
        <P>
          CID, <C>raw</C> codec&apos;i ve SHA-256 multihash&apos;i ile base32 olarak yazılmış bir
          CIDv1&apos;dir (<C>bafkrei</C> ile başlar). Bu, 256 KiB&apos;a kadar bir dosya için{" "}
          <C>ipfs add --cid-version=1</C> komutunun döndürdüğü değerdir ve neredeyse her meta veri
          dosyasını kapsar: araç boş bir dosya için IPFS&apos;in verdiği değerin aynısı olan{" "}
          <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C> değerini verir. Bir
          pinning hizmeti, CIDv0 (<C>Qm...</C>) kullandığında, dosyayı bir UnixFS düğümüne
          sardığında ya da farklı parçaladığında aynı dosya için yine de farklı bir CID
          döndürebilir; bu yüzden kontrata hizmetinizin döndürdüğü CID&apos;yi koyun. Bir gateway
          URL&apos;si ancak dosya bir yerde pinlendikten sonra çalışır.
        </P>
        <P>
          Arweave değeri yalnızca doğru biçimde bir yer tutucudur: meta verinin SHA-256
          değerinin 43 base64url karakteri. Gerçek bir Arweave işlem ID&apos;si, imzalanmış yükleme
          işleminin hash&apos;idir; bu yüzden ancak yükleme yaptıktan sonra var olur; yer tutucuyu
          onunla değiştirin. Her iki değer de gerçek bir hash&apos;ten geldiği için JSON&apos;daki
          her değişiklik, karakterlerin yerini değiştirmek bile, farklı tanımlayıcılar verir.
        </P>
      </Section>

      <Section title="Token URI biçimleri">
        <P>
          Token URI,{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext>&apos;de{" "}
          <C>tokenURI(tokenId)</C> fonksiyonunun (ya da{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>&apos;te{" "}
          <C>uri(id)</C> fonksiyonunun) döndürdüğü dizedir. Meta veri JSON&apos;unu işaret eder;
          cüzdanlar ve pazar yerleri onu oradan çeker.
        </P>
        <Table
          caption="Token URI şemaları"
          head={["Şema", "Biçim", "Tanımlayıcının kaynağı"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>İçeriğin hash&apos;i: bir CIDv0 <C>Qm</C> ile başlar (46 base58 karakter), bir CIDv1 ise UnixFS dosyası veya dizini için <C>bafy</C>, raw blok için <C>bafkrei</C> ile başlar</>,
            ],
            ["IPFS gateway", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "Aynı CID'yi sunan herhangi bir HTTP gateway"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "Yükleme işleminin 43 karakterlik ID'si; https://arweave.net/<ID> adresinde sunulur"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "URI içinde kodlanmış meta verinin kendisi"],
          ]}
        />
        <P>
          CID dosyanın baytlarından hesaplanır; bu yüzden JSON&apos;un tek bir baytını
          değiştirmek onu değiştirir; bkz.{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">IPFS belgelerinde içerik adresleme</Ext>.
          İçeriğe ancak onu <C>ipfs add</C>, yerel bir IPFS düğümü ya da bir pinning hizmetiyle
          ekledikten sonra erişilebilir. Bir Arweave ID&apos;si{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext> yüklemesinden gelir. Data
          URI&apos;ler{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>&apos;yi izler.
        </P>
      </Section>

      <Section title="Data URI'yi zincir üzerinde kullanmak">
        <P>
          Data URI, JSON&apos;un önizlemede göründüğü hâliyle, 2 boşlukla girintilenmiş
          base64&apos;üdür. Bir kontrat onu doğrudan döndürebilir; bu, depolama gazı pahasına meta
          veriyi zincir üzerinde tutar. Zincir üzeri koleksiyonların çoğu bu dizeyi saklamak
          yerine <C>tokenURI</C> içinde oluşturur:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

function tokenURI(uint256 tokenId) public view override returns (string memory) {
    _requireOwned(tokenId);
    bytes memory json = abi.encodePacked(
        '{"name":"Example #', Strings.toString(tokenId),
        '","description":"A sample token.","image":"ipfs://<CID>/', Strings.toString(tokenId), '.png"}'
    );
    return string.concat("data:application/json;base64,", Base64.encode(json));
}
`}</Pre>
        <P>
          Okunaklı biçimlendirme, zincir üzerinde parasını ödediğiniz baytlar ekler; JSON&apos;u
          saklayacaksanız onu{" "}
          <ToolLink id="json-formatter" locale="tr">JSON biçimlendirici</ToolLink> ile küçültün.
          IPFS&apos;te barındırılan dosyalar için olağan desen, <C>ipfs://&lt;CID&gt;/</C> gibi bir
          temel URI artı token ID&apos;sidir; OpenZeppelin&apos;in <C>ERC721</C> kontratı da{" "}
          <C>_baseURI()</C> fonksiyonunu override ettiğinizde bunu yapar.
        </P>
      </Section>

      <Section title="Uç durumlar">
        <List>
          <Item>
            <strong>ASCII dışı metin.</strong> Data URI, JSON&apos;u base64&apos;ten önce UTF-8
            olarak kodlar; bu yüzden <C>Café 🚀</C> gibi bir ad değişmeden geri çözülür. CID ve
            Arweave yer tutucusu da aynı UTF-8 baytlarından hesaplanır.
          </Item>
          <Item>
            <strong>Gateway hız sınırları.</strong> ipfs.io ve dweb.link gibi herkese açık
            gateway&apos;ler yoğun kullanımı kısıtlar ve HTTP 429 ile yanıt verir. Pinning
            sağlayıcıları kendi özel gateway&apos;lerini sunar.
          </Item>
          <Item>
            <strong>Kontratlarda gateway&apos;ler.</strong> Gateway URL&apos;lerini değil,{" "}
            <C>ipfs://</C> URI&apos;lerini saklayın. Bir gateway ortadan kalkabilir; oysa her
            istemci bir <C>ipfs://</C> URI&apos;sini güvendiği gateway üzerinden çözümleyebilir.
          </Item>
          <Item>
            <strong>Pinleme.</strong> IPFS içeriği yalnızca bir düğüm onu tuttuğu sürece
            erişilebilir kalır. Meta verinizi ve görsellerinizi bir hizmetle ya da kendi
            düğümünüzle pinleyin.
          </Item>
        </List>
      </Section>

      <Section title="Gizlilik">
        <P>
          Her şey tarayıcınızda çalışır: araç JSON&apos;u yerel olarak kodlar, hiçbir ağ isteği
          yapmaz ve IPFS&apos;e ya da Arweave&apos;e hiçbir şey yüklemez. Gerçek dosyaları
          yüklemeden önce JSON&apos;u{" "}
          <ToolLink id="nft-metadata-validator" locale="tr">NFT meta veri doğrulayıcı</ToolLink>{" "}
          ile kontrol edin.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bu aracın verdiği CID gerçek bir IPFS hash'i mi?",
      answer:
        "Meta verinin önizlemede göründüğü hâliyle, tarayıcınızda hesaplanan gerçek bir CIDv1'dir (raw codec, SHA-256) ve 256 KiB'a kadar bir dosya için ipfs add --cid-version=1 komutunun döndürdüğü değerle eşleşir. Hiçbir şey yüklenmez veya pinlenmez; CIDv0 ya da başka ayarlar kullanan bir pinning hizmeti aynı dosya için farklı bir CID döndürür, bu yüzden hizmetinizin verdiği CID'yi kullanın. Arweave değeri ise yükleme yapana kadar yalnızca doğru biçimlendirilmiş bir yer tutucudur.",
    },
    {
      question: "Bir NFT token URI'sinin biçimi nedir?",
      answer:
        "Genellikle ipfs://<CID>/<file>, bir https:// URL'si, Arweave için ar://<transaction ID> ya da zincir üzerinde saklanan meta veri için data:application/json;base64,<base64 JSON>. Kontratın tokenURI(tokenId) fonksiyonu bu dizeyi döndürür ve istemciler JSON'u oradan çeker.",
    },
    {
      question: "NFT meta verisini tamamen zincir üzerinde nasıl saklarım?",
      answer:
        "tokenURI'den bir data URI döndürün: meta veri JSON'unu base64 ile kodlayın ve başına data:application/json;base64, ekleyin. Kontratlar genellikle sabit bir dize saklamak yerine JSON'u tokenURI içinde oluşturur ve OpenZeppelin'inki gibi bir Base64 kütüphanesiyle kodlar.",
    },
    {
      question: "Data URI aksanlı harfleri ve emojiyi destekliyor mu?",
      answer:
        "Evet. Araç JSON'u base64'ten önce UTF-8 baytları olarak kodlar; bu yüzden her Unicode metin değişmeden geri çözülür. JSON metni tanım gereği UTF-8'dir (RFC 8259) ve URI'yi çözen istemciler de bunu bekler.",
    },
  ],
};
