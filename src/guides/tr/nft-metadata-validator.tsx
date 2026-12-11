import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "Zorunlu. String olmalıdır; 50 karakteri aşarsa uyarı verir"],
  ["description", "20", "Zorunlu. String olmalıdır; 1000 karakteri aşarsa uyarı verir"],
  ["image", "20", "Zorunlu. ipfs://, https://, http://, ar:// veya data: ile başlamalıdır (http:// uyarı verir ama puanı korur). image yoksa bunun yerine image_data içindeki ham bir SVG dizesi sayılır"],
  ["attributes", "15", "Dizi olmalıdır; yalnızca her öğede trait_type ve value bulunduğunda ve varsa display_type geçerli olduğunda puan alır"],
  ["external_url", "10", "http ile başlamalıdır"],
  ["animation_url", "10", "mp4, webm, mp3, wav, ogg, gltf, glb veya html dışındaki bir dosya uzantısı uyarı verir; ipfs://<CID> gibi uzantısız URI'ler geçer"],
  ["background_color", "5", "# olmadan altı hex basamaktan oluşmalıdır"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "NFT metadata doğrulayıcı",
  features: [
    "Yapıştırılan JSON'u doğrulayın ya da metadata'yı ipfs://, https:// veya http:// URI'sinden çekin",
    "name, description, image veya image_data, attributes, external_url, animation_url ve background_color alanlarını kontrol eder",
    "%0 ile %100 arasında uyumluluk puanı",
    "Hatalar ve uyarılar için ayrı listeler",
    "Öznitelik display_type değerini OpenSea'nin değerleriyle karşılaştırır",
    "Ad, açıklama, görsel URI'si ve özelliklerin önizlemesi",
  ],
  body: (
    <>
      <Section title="NFT metadata'sını doğrulayın">
        <P>
          <strong>JSON girdisi</strong>&apos;ni seçip metadata&apos;yı yapıştırın ya da{" "}
          <strong>URI girdisi</strong>&apos;ni seçip kontratınızın <C>tokenURI</C> fonksiyonunun
          döndürdüğü URL&apos;yi girin. <strong>Metadata&apos;yı doğrula</strong> düğmesine basın.
          Sonuçta bir <strong>Uyumluluk puanı</strong>, sayılarıyla birlikte{" "}
          <strong>Hatalar</strong> ve <strong>Uyarılar</strong> listesi ve adı, açıklamayı, görsel
          URI&apos;sinin (ya da <C>image_data</C> SVG&apos;sinin) ilk 50 karakterini ve her
          özelliği gösteren bir <strong>OpenSea önizlemesi</strong> görünür. Hata olmadığında
          ayrıca &quot;Metadata geçerli ve OpenSea/ERC-721/ERC-1155 standartlarına uygun!&quot;
          mesajını alırsınız. Uyarılar metadata&apos;yı geçersiz kılmaz.
        </P>
        <P>Bu metadata hiç hata ve uyarı olmadan %100 puan alır:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="Metadata standartları">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> isteğe bağlı bir
          metadata uzantısı tanımlar: <C>tokenURI(tokenId)</C>, <C>name</C>, <C>description</C> ve{" "}
          <C>image</C> içeren bir JSON dosyasının URI&apos;sini döndürür. Şeması bu üç alanı
          listeler ama hiçbirini zorunlu olarak işaretlemez; doğrulayıcı ise cüzdanlar ve
          pazaryerleri bunları beklediği için üçünü de zorunlu sayar.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> aynı üç alanı
          kullanır, bunlara <C>decimals</C>, <C>properties</C> ve <C>localization</C> ekler ve
          URI&apos;nin <C>{"{id}"}</C> içermesine izin verir; istemciler bunu 64 küçük harfli hex
          basamaktan oluşan token ID&apos;siyle değiştirir.
        </P>
        <P>
          Geri kalanı, çoğu pazaryerinin izlediği{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">OpenSea metadata standartlarından</Ext>{" "}
          gelir: <C>trait_type</C>, <C>value</C> ve isteğe bağlı bir <C>display_type</C> (
          <C>number</C>, <C>boost_number</C>, <C>boost_percentage</C> veya <C>date</C>) içeren{" "}
          <C>attributes</C>, <C>external_url</C>, <C>animation_url</C>, <C>background_color</C>,{" "}
          <C>youtube_url</C> ve zincir üzerinde üretilen görseller için ham SVG işaretlemesi olan{" "}
          <C>image_data</C>; pazaryerleri bunu yalnızca <C>image</C> yoksa kullanır.
        </P>
      </Section>

      <Section title="Puan nasıl hesaplanır">
        <P>
          Her alan, yalnızca mevcut olduğunda ve kontrolünden geçtiğinde kendi puanını ekler; toplam
          en fazla 100&apos;dür. Kontrolden geçemeyen bir alan puan yerine bir hata ya da uyarı
          ekler:
        </P>
        <Table caption="Alanlar, puanlar ve kontroller" head={["Alan", "Puan", "Kontrol"]} rows={scoreRows} />
        <P>
          Hatalı protokole sahip bir <C>image</C>, başında # olan bir <C>background_color</C> ya da{" "}
          <C>trait_type</C> içermeyen bir öznitelik, o alan için hiç puan kazanmaz. 50 karakteri
          aşan bir ad veya <C>http://</C> görsel gibi tavsiye niteliğindeki uyarılar puanı korur.
          Yalnızca ad, açıklama ve görsel, tek bir uyarıyla %60 puan alır: &quot;&apos;attributes&apos;
          alanı yok (trait tabanlı NFT&apos;ler için önerilir)&quot;. Ad, açıklama,{" "}
          <C>image_data</C> ve boş bir <C>attributes</C> dizisi içeren tamamen zincir üstü
          metadata hiçbir bulgu olmadan %75 puan alır. <C>properties</C> ve <C>youtube_url</C>{" "}
          dışındaki her üst düzey anahtar, anahtarın adını veren bir &quot;Bilinmeyen alan&quot;
          uyarısı ekler.
        </P>
      </Section>

      <Section title="Sık yapılan hatalar">
        <P>Bu metadata&apos;da altı tipik sorun var ve yalnızca addan gelen %20 puan alır:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="Doğrulayıcının bildirdikleri ve nasıl düzeltilecekleri"
          head={["Mesaj", "Düzeltme"]}
          rows={[
            [<C key="m">Zorunlu alan eksik: &apos;description&apos;</C>, "Bir description dizesi ekleyin"],
            [<C key="m">&apos;image&apos; ipfs://, https://, ar:// veya data: URI kullanmalıdır</C>, <>Tek başına bir CID, URI değildir; <C>ipfs://Qm...</C> yazın</>],
            [<C key="m">Öznitelik 0 &apos;trait_type&apos; eksik</C>, "Özelliğe bir ad verin (öznitelikler 0'dan itibaren sayılır)"],
            [<C key="m">Öznitelik 1 geçersiz &apos;display_type&apos; içeriyor: integer</C>, <>Sayısal özellikler için <C>number</C> kullanın</>],
            [<C key="m">&apos;background_color&apos; 6 karakterli bir hex renk olmalıdır (# olmadan)</C>, <><C>0F172A</C> yazın</>],
            [<C key="m">Bilinmeyen alan: &apos;edition&apos; (tüm platformlarda görüntülenmeyebilir)</C>, "Özel verileri attributes içine taşıyın ya da bilerek yaptıysanız yok sayın"],
          ]}
        />
        <P>Aracın yapmadığı kontrolleri bilin:</P>
        <List>
          <Item>
            <C>decimals</C> ve <C>localization</C> gibi ERC-1155 alanları bilinmeyen alan olarak
            bildirilir.
          </Item>
          <Item>
            Araç görsel veya animasyon URL&apos;lerini açmaz, bu yüzden çalışmayan bir bağlantı da
            kontrolden geçer.
          </Item>
        </List>
      </Section>

      <Section title="URI'den çekme ve gizlilik">
        <P>
          URI modunda bir <C>ipfs://</C> URI&apos;si, <C>https://ipfs.io/ipfs/</C> ve yolun geri
          kalanı olacak şekilde yeniden yazılır; diğer her değer yazıldığı gibi çekilir.{" "}
          <C>ar://</C> yeniden yazılmaz, bu yüzden onun yerine <C>https://arweave.net/</C>{" "}
          URL&apos;sini kullanın. Bir sunucu hatası örneğin <C>HTTP 404: Not Found</C> olarak
          bildirilir. İstek tarayıcınızdan yapılır; bu nedenle sunucunun cross-origin isteklere izin
          vermesi gerekir ve bu sunucu (ya da ipfs.io) IP adresinizi ve URL&apos;yi görür. Bir{" "}
          <C>data:application/json;base64,...</C> URI&apos;si için onu{" "}
          <ToolLink id="base64-text" locale="tr">Base64 çözücüyle</ToolLink> çözün ve JSON&apos;u
          yapıştırın.
        </P>
        <P>
          JSON modunda hiçbir şey tarayıcınızdan çıkmaz. JSON&apos;u önce düzenlemek için{" "}
          <ToolLink id="json-formatter" locale="tr">JSON biçimlendiriciyi</ToolLink> kullanın;
          tamamlanmış metadata için URI&apos;ler ve bir data URI üretmek üzere{" "}
          <ToolLink id="token-uri-generator" locale="tr">token URI üreticisine</ToolLink> bakın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "NFT metadata'sında hangi alanlar gerekir?",
      answer:
        "ERC-721 ve ERC-1155; name, description ve image alanlarını tanımlar. Pazaryerleri ayrıca OpenSea metadata standardından attributes (trait_type ve value içeren bir dizi), external_url, animation_url ve background_color alanlarını okur. Doğrulayıcı name, description ve image alanlarını (image yoksa ham SVG olan image_data'yı) zorunlu tutar ve geri kalanını puanlar.",
    },
    {
      question: "Hiç hata olmamasına rağmen puanım neden %100'ün altında?",
      answer:
        "Puan, mevcut olan ve kontrolünden geçen her alan için puan ekler: name, description ve image için 20'şer, attributes için 15, external_url ve animation_url için 10'ar ve background_color için 5. Eksik isteğe bağlı alanlar hata oluşturmadan puanı düşürür, kontrolden geçemeyen bir alan da puan kazanmaz.",
    },
    {
      question: "Görsel ipfs:// mi yoksa https:// mi kullanmalı?",
      answer:
        "İkisi de kabul edilir. ipfs:// görseli içerik hash'ine bağlar ve her IPFS gateway'iyle çalışır; koleksiyonların çoğunun bunu kullanmasının nedeni budur. Bir https:// URL'si ise o sunucunun çevrimiçi kalmasına bağlıdır. ipfs:// olmadan tek başına bir CID reddedilir.",
    },
    {
      question: "# içeren background_color neden uyarı veriyor?",
      answer:
        "OpenSea'nin standardı background_color alanını başında # olmayan altı onaltılık karakter olarak tanımlar, örneğin 0F172A.",
    },
    {
      question: "Metadata'yı doğrudan kontratımdan doğrulayabilir mi?",
      answer:
        "Doğrudan değil: kontratı çağırmaz. tokenURI(tokenId) değerini bir blok gezgini veya cast call ile okuyun, ardından URI'yi URI girdisi modunda yapıştırın. Zincir üstü metadata'nın döndürdüğü data: URI'leri için base64 kısmını çözüp JSON'u yapıştırın.",
    },
  ],
};
