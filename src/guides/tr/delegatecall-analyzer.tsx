import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Delegatecall depolama çakışması analizcisi",
  features: [
    "Solidity'nin paketleme kurallarıyla durum değişkenlerine slot ve offset atama",
    "Mapping, dizi, struct, enum, string ve kontrat türlerinin boyutlarını hesaplama",
    "Slot kullanmayan constant, immutable ve transient değişkenleri atlama",
    "Bir proxy ile bir uygulamanın depolamayı paylaşan farklı değişkenlerini işaretleme",
    "Aynı konumdaki değişkenler arasındaki tür uyuşmazlıklarını işaretleme",
    "Bir __gap dizisini tespit edip kaç slot ayırdığını bildirme",
    "Önerilerle birlikte Güvenli, Uyarı veya Tehlikeli kararı",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir proxy'yi ve uygulamasını slot çakışmalarına karşı kontrol edin">
        <P>
          Proxy&apos;nin durum değişkenlerini <strong>Proxy kontrat kaynağı (veya ABI)</strong>{" "}
          alanına, uygulamanınkileri ise{" "}
          <strong>Uygulama kontrat kaynağı (veya ABI)</strong> alanına yapıştırın, ardından{" "}
          <strong>Depolama düzenini analiz et</strong>&apos;e basın. Sonuç bir{" "}
          <strong>Güvenlik puanı</strong>, bulunan çakışmalar, tanınan her değişkenin slotunu,
          offset&apos;ini ve boyutunu içeren bir <strong>Depolama düzeni karşılaştırması</strong>{" "}
          ve bir öneri listesi gösterir.
        </P>
        <P>
          Analiz, tarayıcınızda çalışan bir metin ayrıştırıcıdır. Kaynak kod derlenmez, hiçbir
          yere gönderilmez ve saklanmaz.
        </P>
      </Section>

      <Section title="Delegatecall neden depolamayı paylaşır?">
        <P>
          <C>delegatecall</C>, başka bir kontratın kodunu çağıranın depolaması üzerinde, çağıranın{" "}
          <C>msg.sender</C> ve <C>msg.value</C> değerleriyle çalıştırır. Bir proxy bunu,
          uygulamanın kodunu proxy&apos;nin kendi durumu üzerinde çalıştırmak için kullanır.
          Depolama değişken adıyla değil slot numarasıyla adreslenir: proxy o slotta ne tutarsa
          tutsun, uygulamanın ilk değişkeni proxy&apos;nin slot 0&apos;ında yaşar. Her
          değişkenin hangi slotu alacağını{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity depolama düzeni kuralları
          </Ext>{" "}
          belirler.
        </P>
        <P>
          İlk proxy&apos;ler uygulama adresini sıradan bir değişken olarak tanımlıyordu; bu yüzden
          adres slot 0&apos;da duruyor ve uygulama onun üzerine yazıyordu. Aracın kontrol ettiği
          durum budur:
        </P>
        <Pre label="Girdi">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="Sonuç">{`
Güvenlik puanı: Tehlikeli
Depolama Çakışmaları (3)
Slot 0  yüksek  0 slotunda depolama çakışması: _implementation (proxy) ile _value (uygulama) çakışıyor
Slot 1  yüksek  1 slotunda depolama çakışması: _owner (proxy) ile _admin (uygulama) çakışıyor
Slot 0  orta    0 slotunda tür uyuşmazlığı: _implementation (address) vs _value (uint256)
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> bu sorunu,
          proxy&apos;nin kendi verilerini 0&apos;dan uzaktaki sözde rastgele slotlara taşıyarak
          çözdü. Standart bir EIP-1967 proxy&apos;si sıradan durum değişkeni tanımlamaz, bu yüzden
          proxy alanı boş bir <C>contract Proxy {"{}"}</C> olabilir. Bu durumda{" "}
          <C>uint256 public total;</C> ve bir <C>uint256[50] private __gap;</C> içeren bir
          uygulama <strong>Güvenli</strong> sonucunu ve &quot;Depolama boşluğu tespit edildi:
          gelecekteki değişkenler için 50 slot ayrıldı&quot; mesajını alır.
        </P>
      </Section>

      <Section title="Karara nasıl varılır?">
        <Table
          caption="Her Güvenlik Puanının arkasındaki koşullar"
          head={["Güvenlik puanı", "Ne zaman"]}
          rows={[
            ["Tehlikeli", "Bir proxy değişkeni ile farklı bir uygulama değişkeni depolamada aynı baytları paylaşıyor (yüksek)"],
            ["Uyarı", "Yalnızca aynı konumdaki değişkenler arasında tür uyuşmazlıkları var (orta)"],
            ["Güvenli", "Çakışma yok"],
          ]}
        />
        <P>
          Her iki tarafta da aynı adla ve aynı türle, aynı slot ve offset&apos;te tanımlanan aynı
          değişken paylaşılan depolamadır, çakışma değildir; bu yüzden birbirinin aynısı iki
          düzen <strong>Güvenli</strong> sonucunu alır. Eksik bir <C>__gap</C> kararı
          değiştirmez; yalnızca bir tane eklenmesi önerisini ekler.
        </P>
      </Section>

      <Section title="Slotlar nasıl atanır?">
        <P>
          Araç, yapıştırdığınız kontratların durum değişkenlerini sırayla okur ve{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity depolama düzeni kurallarını
          </Ext>{" "}
          izler. Görünürlük anahtar kelimesi olan veya olmayan bildirimler sayılır; fonksiyonların
          içindeki yerel değişkenler, yorumlar ve string içerikleri sayılmaz.
        </P>
        <List>
          <Item>
            Değer türleri bildirim sırasına göre paketlenir: <C>bool</C> ve enum&apos;lar 1 bayt,{" "}
            <C>address</C> ile kontrat ve arayüz türleri 20, <C>uintN</C> N/8, <C>bytesN</C> N
            bayt, kullanıcı tanımlı değer türleri ise temel türlerinin boyutu kadar yer kaplar.
            Mevcut slotun kalan kısmına sığmayan bir değişken bir sonraki slottan başlar; bu yüzden{" "}
            <C>uint128 a; uint128 b;</C>, slot 0&apos;ı 0 ve 16 offset&apos;lerinde paylaşır.
          </Item>
          <Item>
            Mapping&apos;ler, dinamik diziler, <C>string</C> ve <C>bytes</C> tam bir slot kaplar.
          </Item>
          <Item>
            Struct&apos;lar ve sabit boyutlu diziler yeni bir slotta başlar ve tam slotlar kaplar;
            onlardan sonraki değişken de yeni bir slotta başlar. Bu yüzden slot 2&apos;deki{" "}
            <C>bool public paused;</C> değişkeninden sonra gelen bir{" "}
            <C>uint256[49] private __gap</C> slot 3&apos;ten başlar ve &quot;Depolama boşluğu
            tespit edildi: gelecekteki değişkenler için 49 slot ayrıldı&quot; bildirir.
          </Item>
          <Item>
            <C>constant</C>, <C>immutable</C> ve <C>transient</C> değişkenler depolama slotu
            kullanmaz ve listeye alınmaz.
          </Item>
        </List>
        <P>
          Tanıdığı bildirimler için slotlar, solc&apos;un bildirdiği düzenle eşleşir. Boyutlarının
          bilinmesi için struct, enum ve <C>type ... is ...</C> tanımlarını değişkenlerle birlikte
          yapıştırın; yapıştırılan metinde tanımlanmayan bir tür adı kontrat veya arayüz türü (20
          bayt) olarak ele alınır. Import&apos;lar takip edilmediği için temel kontratları önce,
          kalıtım sırasına göre yapıştırın.
        </P>
        <P>
          Boyutu hesaplanamayan bir bildirim, örneğin{" "}
          <C>Checkpoints.Trace224 private _history;</C> gibi bir kütüphaneden gelen struct, fonksiyon
          türünde bir değişken veya uzunluğu bir sayı ya da yapıştırılan metindeki bir sabit
          olmayan bir dizi, düzenin altında &quot;Yerleştirilemedi: _history. Boyutları burada
          bilinmediği için sonraki slotlar yanlış olabilir.&quot; olarak listelenir. Bir ABI
          depolama bilgisi içermez, bu yüzden ABI yapıştırmak o tarafta &quot;Depolama değişkeni
          yok&quot; sonucunu verir.
        </P>
        <P>
          Kesin bir düzen için derleyiciye sorun: Foundry ile{" "}
          <C>forge inspect MyContract storageLayout</C> veya solc&apos;un <C>storageLayout</C>{" "}
          çıktı seçimi, her değişkeni slotu, offset&apos;i ve türüyle birlikte listeler.
        </P>
      </Section>

      <Section title="Uygulama sürümleri arasındaki yükseltmeler">
        <P>
          Bir uygulama sürümünü proxy alanına, bir sonrakini de uygulama alanına
          yapıştırabilirsiniz. Yerinde kalan değişkenler paylaşılır, bu yüzden aynı düzenler{" "}
          <strong>Güvenli</strong> sonucunu alır. Mevcut değişkenlerin önüne eklenen bir değişken
          onları kaydırır: <C>address public owner;</C> ve <C>uint256 public total;</C>{" "}
          değişkenlerinin üstüne <C>uint256 public fee;</C> eklendiğinde araç{" "}
          <strong>Tehlikeli</strong> sonucunu ve &quot;0 slotunda depolama çakışması: owner
          (proxy) ile fee (uygulama) çakışıyor&quot; mesajını bildirir. Aynı yerde yeniden
          adlandırılmış bir değişken de çakışma olarak bildirilir, bu yüzden bunları elle kontrol
          edin.
        </P>
        <P>Bir yükseltme için kurallar şunlardır:</P>
        <List>
          <Item>mevcut her değişkeni aynı sırada ve aynı türle tutun;</Item>
          <Item>yeni değişkenleri yalnızca mevcut olanların sonrasına ekleyin veya boşluktan alın;</Item>
          <Item>
            bir değişken eklediğinizde, sonraki değişkenlerin slotlarını koruması için{" "}
            <C>__gap</C>&apos;i kullandığı slot sayısı kadar küçültün.
          </Item>
        </List>
        <P>
          OpenZeppelin&apos;in{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            yükseltilebilir kontrat yazma kılavuzu
          </Ext>{" "}
          bu kuralları açıklar ve upgrades eklentileri sürümler arasında derlenmiş düzenleri
          karşılaştırır. Daha yeni kontratlar sıralı düzenlerden çoğu zaman tamamen{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext> namespace&apos;li
          depolamayla kaçınır. Belirli bir değişkenin veya mapping girdisinin nerede durduğunu
          hesaplamak için{" "}
          <ToolLink id="contract-storage-slot" locale="tr">
            depolama slotu hesaplayıcıyı
          </ToolLink>{" "}
          kullanın. Deploy edilmiş bir proxy&apos;nin hangi uygulamaya işaret ettiğini görmek için{" "}
          <ToolLink id="proxy-implementation-checker" locale="tr">
            proxy uygulama denetleyicisini
          </ToolLink>{" "}
          kullanın ve bir yükseltmeden sonra eski ve yeni uygulamanın{" "}
          <ToolLink id="bytecode-differ" locale="tr">
            bytecode&apos;unu karşılaştırın
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir proxy kontratında depolama çakışması nedir?",
      answer:
        "Bir proxy, uygulamasının kodunu delegatecall ile çalıştırır, bu yüzden ikisi de proxy'nin depolamasını kullanır. Proxy kendi değişkenini uygulamanın da kullandığı bir slotta tutarsa, birinin yazdığı veri diğerininkinin üzerine yazılır. EIP-1967 bunu, proxy verilerini sözde rastgele slotlarda tutarak önler.",
    },
    {
      question: "Delegatecall analizcisi neyi kontrol eder?",
      answer:
        "Yapıştırılan iki kaynağın durum değişkenlerini okur, Solidity'nin düzen kurallarıyla slot ve offset atar ve depolamayı paylaşan farklı değişkenleri, aynı konumdaki tür uyuşmazlıklarını ve uygulamada bir __gap dizisi olup olmadığını bildirir.",
    },
    {
      question: "Bir uygulamanın iki sürümünü karşılaştırmak için kullanabilir miyim?",
      answer:
        "Evet, ilk kontrol için. Eski sürümü proxy alanına, yenisini uygulama alanına yapıştırın: adını, türünü ve konumunu koruyan değişkenler paylaşılır ve işaretlenmez; araya eklenen veya yeniden sıralanan değişkenler ise çakışma olarak görünür. Yeniden adlandırılan değişkenler de işaretlenir ve kalıtılan kontratların yapıştırılması gerekir, bu yüzden sonucu forge inspect veya OpenZeppelin upgrades eklentileriyle doğrulayın.",
    },
    {
      question: "Bazı değişkenlerim neden sonuçta görünmüyor?",
      answer:
        "constant, immutable ve transient değişkenler depolama slotu kullanmaz, bu yüzden bilerek dışarıda bırakılır. Boyutu bilinmeyen bildirimler, örneğin bir kütüphaneden gelen struct, yerleştirilemedi olarak listelenir. Kalıtılan kontratlar takip edilmez, bu yüzden temel kontratları önce yapıştırın.",
    },
    {
      question: "Depolama boşluğu (storage gap) nedir?",
      answer:
        "Bir temel kontratın sonundaki uint256[50] private __gap gibi sabit boyutlu bir dizidir. Slot ayırır; böylece sonraki bir sürüm, ondan kalıtım alan kontratların depolamasını kaydırmadan değişken ekleyebilir. Eklediğiniz slot sayısı kadar boşluğu küçültürsünüz.",
    },
  ],
};
