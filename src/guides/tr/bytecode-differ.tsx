import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "EVM bytecode diff: iki kontratı karşılaştırın",
  features: [
    "Yapıştırılan iki bytecode'u bayt bayt karşılaştırma",
    "Herhangi bir EVM RPC'si üzerinden eth_getCode ile iki adresin dağıtılmış kodunu çekme",
    "Benzerlik puanı ile eşleşen ve farklı bölümlerin yan yana gösterildiği diff",
    "Her bytecode'un Solidity metadata'sını koddan ayrı olarak gösterir",
  ],
  body: (
    <>
      <Section title="İki bytecode'u karşılaştırın">
        <P>
          <strong>Doğrudan bytecode</strong> modunda bir bytecode&apos;u{" "}
          <strong>Bytecode 1 (hex)</strong> alanına, diğerini <strong>Bytecode 2 (hex)</strong>{" "}
          alanına yapıştırın ve <strong>Bytecode karşılaştır</strong> düğmesine basın.{" "}
          <strong>RPC&apos;den çek</strong> modunda ise bunun yerine bir <strong>RPC URL</strong>{" "}
          ve iki kontrat adresi girin; araç ikisini de en son blokta <C>eth_getCode</C> ile okur,
          iki bytecode alanını sonuçla doldurur ve karşılaştırır.
        </P>
        <P>Sonuç üç bölümden oluşur:</P>
        <List>
          <Item>
            <strong>Benzerlik puanı</strong>; %100 olduğunda yanında{" "}
            <strong>Bytecode&apos;lar aynı</strong>, aksi halde farklı bölümlerin sayısı yer alır;
          </Item>
          <Item>
            araç sonda Solidity metadata&apos;sı bulduğunda, her iki tarafın{" "}
            <strong>Metadata hash</strong> değeri;
          </Item>
          <Item>
            kodu eşleşen baytlar (yeşil) ve farklı baytlar (kırmızı) şeklinde art arda gelen
            bölümler olarak listeleyen ve ardından iki metadata bloğunu (sarı) gösteren{" "}
            <strong>Fark görünümü</strong>.
          </Item>
        </List>
        <P>
          Doğrudan mod tamamen tarayıcınızda çalışır ve hiçbir şey göndermez. Çekme modu ise
          tarayıcınızdan girdiğiniz RPC URL&apos;sine iki <C>eth_getCode</C> isteği gönderir, yani
          bu sağlayıcı iki adresi de görür. Alanın varsayılan bir değeri yoktur; kontratların
          bulunduğu zincirin RPC URL&apos;sini yapıştırın.
        </P>
      </Section>

      <Section title="Puan nasıl hesaplanır">
        <P>
          Her iki girdi de küçük harfe çevrilir ve <C>0x</C> önekinden arındırılır. Bir girdi
          Solidity metadata ekiyle bitiyorsa araç bu eki keser (ayrıntısı aşağıda) ve yalnızca
          ondan önceki kodu karşılaştırır. Ardından iki kodu konuma göre bayt bayt dolaşır: bir
          bayt, yalnızca diğer bytecode&apos;da aynı ofsette aynı bayt varsa eşleşme sayılır. Puan,
          eşleşen bayt sayısının daha uzun kodun uzunluğuna bölünmesidir.
        </P>
        <Table
          caption="Küçük örnek bytecode'lar için puanlar"
          head={["İki girdi arasındaki değişiklik", "Sonuç"]}
          rows={[
            ["Aynı kod, farklı metadata hash'i", "100%, Bytecode'lar aynı"],
            ["21 baytlık kodda bir bayt değişmiş", "95.24%, 1 fark tespit edildi"],
            ["Aynı kodun sonuna yakın bir bayt eklenmiş", "72.73%, 1 fark tespit edildi"],
            [<><C>0x</C> her iki tarafta (kod yok)</>, "0%, 0 fark tespit edildi"],
          ]}
        />
        <P>
          Karşılaştırma bir hizalama değil, konuma dayalıdır. Eklenen ya da silinen tek bir bayt
          kendisinden sonraki her şeyi kaydırır ve kodun geri kalanı aynı olsa bile farklı
          görünür. Bu yüzden düşük bir puan &quot;büyük ölçüde yeniden yazılmış&quot; değil,
          &quot;aynı değil&quot; anlamına gelir. Fark sayısı bayt sayısı değil, kırmızı bölümlerin
          sayısıdır.
        </P>
      </Section>

      <Section title="Solidity metadata'sı ve aynı kaynağın neden farklı olabileceği">
        <P>
          Solidity derleyicisi runtime koduna CBOR ile kodlanmış bir map ekler, ardından da iki
          baytlık uzunluğunu yazar. Varsayılan ayarlarla bu map, kontratın metadata dosyasının
          IPFS hash&apos;ini ve derleyici sürümünü içerir; uzunluk ise <C>0x0033</C> (51 bayt)
          olur.{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            Solidity metadata belgeleri
          </Ext>{" "}
          bu düzeni anlatır, <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext>{" "}
          ise CBOR&apos;u tanımlar:
        </P>
        <Pre label="Varsayılan Solidity metadata eki">{metadataExample}</Pre>
        <P>
          Metadata dosyası kaynak hash&apos;lerini ve ayarları içerdiğinden, değişen bir yorum,
          dosya yolu veya derleyici ayarı çalıştırılabilir kod aynı kalsa da hash&apos;i değiştirir.
          Araç bu yüzden yalnızca burada farklılaşan iki derlemeyi aynı olarak raporlar ve iki
          hash&apos;i ayrı gösterir. Sourcify buna{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">partial match</Ext>{" "}
          (kısmi eşleşme) der.
        </P>
        <P>Aynı kaynağın iki dağıtımının farklı koda sahip olmasının diğer nedenleri:</P>
        <List>
          <Item>
            <strong>Immutable değerler.</strong> Constructor&apos;da <C>immutable</C> değişkenlere
            atanan değerler runtime koduna yazılır; bu yüzden farklı constructor argümanlarıyla
            yapılan iki dağıtım bu ofsetlerde farklılaşır.
          </Item>
          <Item>
            <strong>Derleyici sürümü ve ayarları.</strong> Farklı bir solc sürümü, optimizer ayarı
            veya <C>viaIR</C> farklı kod üretir.
          </Item>
          <Item>
            <strong>Bağlanmış kütüphaneler.</strong> Kütüphane adresleri kodun bir parçasıdır.
          </Item>
        </List>
        <P>
          Constructor argümanları, <C>eth_getCode</C>&apos;un döndürdüğü runtime kodunun parçası
          değildir. Bunlar dağıtım işleminde creation koduna eklenir.
        </P>
      </Section>

      <Section title="Metadata nasıl bulunur">
        <P>
          Araç her girdinin son iki baytını, onlardan önceki CBOR blob&apos;unun uzunluğu olarak
          okur ve bu kadar baytı, iki uzunluk baytıyla birlikte keser. Bunu yalnızca blob girdinin
          içine sığıyorsa ve Solidity metadata&apos;sı gibi başlıyorsa yapar: <C>a1</C> ile{" "}
          <C>a5</C> arasında bir CBOR map başlığı ve ardından <C>ipfs</C>, <C>bzzr0</C> veya{" "}
          <C>solc</C> gibi bir metin anahtarı. Kesme noktası uzunluktan geldiği için kodun
          içinde tesadüfen geçen bir <C>a264</C> kod olarak kalır ve ondan sonraki bir değişiklik
          puana yansır: bu durumda araç 24 baytlık örnek kod için <strong>95.83%</strong> ve{" "}
          <strong>1 fark tespit edildi</strong> sonucunu verir.
        </P>
        <List>
          <Item>
            Varsayılan bir Solidity eki, <C>a2646970667358</C> ile başlayan 102 hex karakter
            olarak görünür.
          </Item>
          <Item>
            <C>bytecodeHash: &quot;none&quot;</C> ile ek yalnızca derleyici sürümünü içerir ve{" "}
            <C>000a</C> ile biter; bu da tanınır ve <C>a164736f6c6343</C> artı 3 baytlık sürüm
            olarak görünür.
          </Item>
          <Item>
            Son iki bayt böyle bir map&apos;i göstermiyorsa hiçbir şey kesilmez ve girdinin
            tamamı kod olarak karşılaştırılır. Bu durum Vyper&apos;ı, metadata olmadan derlenmiş
            kontratları ve sonuna constructor argümanları eklenmiş creation kodunu kapsar.
          </Item>
          <Item>
            Girdi hex olarak doğrulanmaz. İçindeki boşluklar veya satır sonları bayt gibi
            karşılaştırılır.
          </Item>
        </List>
        <P>
          Kesin bir sonuç için hex dizelerinin tamamını ya da hash&apos;lerini karşılaştırın.
          Foundry ile <C>cast code $ADDRESS --rpc-url $RPC_URL</C> bir adresin dağıtılmış kodunu
          yazdırır; hex modundaki <ToolLink id="keccak-hash" locale="tr">Keccak-256 aracı</ToolLink>{" "}
          da her birini gözle karşılaştırabileceğiniz 32 baytlık bir hash&apos;e dönüştürür.
        </P>
      </Section>

      <Section title="Tipik kullanımlar">
        <List>
          <Item>
            Bir proxy yükseltmesinden önce ve sonra iki implementasyonu{" "}
            <ToolLink id="proxy-implementation-checker" locale="tr">
              proxy implementasyon denetleyicisi
            </ToolLink>{" "}
            ile bulun, ardından burada çekip karşılaştırın.
          </Item>
          <Item>
            Aynı kontratın iki zincire dağıtıldığını doğrulayın (her adresi kendi zincirinin
            RPC&apos;siyle çekin ve sonuçları doğrudan moda yapıştırın).
          </Item>
          <Item>
            Yerel bir derlemeyi dağıtılmış kodla karşılaştırın; bunun için artifact&apos;teki
            creation kodunu değil <C>deployedBytecode</C> değerini kullanın.
          </Item>
        </List>
        <P>
          Bir derlemenin 24 KB&apos;lık dağıtım sınırına ne kadar yakın olduğunu görmek için{" "}
          <ToolLink id="contract-size-calculator" locale="tr">kontrat boyutu hesaplayıcısını</ToolLink>{" "}
          kullanın. Dispatcher içinde farklılaşan 4 baytlık bir değer çoğu zaman bir fonksiyon
          seçicisidir; bunu{" "}
          <ToolLink id="function-selector" locale="tr">fonksiyon seçici aracıyla</ToolLink> arayın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Aynı Solidity kaynağı neden farklı bytecode üretir?",
      answer:
        "Derleyici, yorumlar, dosya yolları ve ayarlarla değişen bir metadata hash'i ekler. Constructor'da atanan immutable değerler, bağlanmış kütüphane adresleri, derleyici sürümü ve optimizer ayarları da dağıtılan kodu değiştirir.",
    },
    {
      question: "Bytecode karşılaştırıcı metadata'yı yok sayar mı?",
      answer:
        "Evet, bulduğunda yok sayar. Araç CBOR uzunluğunu son 2 bayttan okur, ondan önceki baytların bir Solidity metadata map'iyle başladığını kontrol eder, ardından bu eki metadata olarak gösterir ve benzerlik puanının dışında tutar. Tanınabilir bir ek yoksa girdinin tamamı kod olarak karşılaştırılır.",
    },
    {
      question: "Küçük bir değişiklikte benzerlik puanı neden bu kadar düşük?",
      answer:
        "Baytlar konuma göre karşılaştırılır. Eklenen ya da silinen tek bir bayt kendisinden sonraki her şeyi kaydırır; bu yüzden kodun geri kalanı değişmemiş olsa bile artık hizalı değildir.",
    },
    {
      question: "Bu araç bytecode'umu bir yere gönderir mi?",
      answer:
        "Doğrudan bytecode modu tamamen tarayıcınızda çalışır. RPC'den çek modu ise iki adres için eth_getCode isteklerini tarayıcınızdan girdiğiniz RPC URL'sine gönderir.",
    },
  ],
};
