import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "ENS adı Çözücü",
  features: [
    "Bir .eth adını veya alt adını mainnet üzerindeki Ethereum adresine çözümler",
    ".eth kontrolünden ve sorgudan önce ENSIP-15 ad normalleştirmesi",
    "Normalleştirmeden geçemeyen adlar için nedeniyle birlikte anlaşılır hata",
    "Wildcard alt adları da işleyen Universal Resolver üzerinden sorgu",
    "Üç genel Ethereum RPC uç noktası arasında yedekleme",
    "Tarayıcıdan doğrudan, CCIP-Read etkin olarak sorgulanan isteğe bağlı özel RPC URL",
    "Kopyalama düğmesiyle EIP-55 checksum'lı sonuç",
  ],
  body: (
    <>
      <Section title="Bir ENS adını adrese çözümleyin">
        <P>
          <strong>ENS adı</strong> alanına <C>vitalik.eth</C> gibi bir ad yazın ve{" "}
          <strong>Adresi çözümle</strong>&apos;ye basın. Araç, adın mainnet üzerindeki Ethereum
          adres kaydını okur ve <strong>Çözümlenen Ethereum adresi</strong> altında, EIP-55
          checksum&apos;lı biçimde, kopyalanmaya hazır olarak gösterir. <C>vitalik.eth</C> için bu
          adres <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>&apos;tir.
        </P>
        <P>
          Yanıt canlı veridir: adın sahibinin şu anda resolver&apos;da ayarladığı adres neyse odur
          ve sahip bunu istediği zaman değiştirebilir. Para göndermeden hemen önce adı yeniden
          çözümleyin ve yalnızca ilk ve son birkaç karakteri değil, adresin tamamını karşılaştırın.
        </P>
        <P>
          Araç yalnızca ileri yönlü çözümleme yapar: addan Ethereum adresine. Bir adresin birincil
          adını (ters çözümleme), avatarları, metin kayıtlarını veya diğer zincirlerin adreslerini
          sorgulamaz.
        </P>
      </Section>

      <Section title="ENS çözümleme nasıl çalışır?">
        <P>
          <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext>, adları Ethereum
          mainnet üzerindeki bir registry kontratında saklar. Her ad bir resolver kontratına
          işaret eder ve kayıtları resolver tutar: Ethereum adresi, diğer zincirlerdeki adresler,
          metin kayıtları vb. Bir ad zincir üzerinde, etiketlerinin özyinelemeli bir keccak256
          değeri olan namehash ile tanımlanır; bu yüzden her etiketin tam yazımı önemlidir.
        </P>
        <P>
          Araç viem&apos;in <C>getEnsAddress</C> fonksiyonunu kullanır; bu fonksiyon{" "}
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>
          &apos;a tek bir çağrı gönderir. Bu kontrat, kendi girdisi olmayan alt adlar için üst
          adın wildcard resolver&apos;ı (<Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>)
          dahil olmak üzere ad için doğru resolver&apos;ı bulur ve adres kaydını döndürür.
        </P>
        <SubSection title="Ad normalleştirme (ENSIP-15)">
          <P>
            Sorgudan önce ad,{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext> kapsamında, yani ENS
            uygulamasının ve cüzdanların uyguladığı kurallarla normalleştirilir. Normalleştirme
            harfleri küçültür ve eşdeğer karakterleri tek bir biçime eşler; böylece{" "}
            <C>Vitalik.eth</C> ve <C> vitalik.eth </C> ikisi de <C>vitalik.eth</C> olarak,{" "}
            <C>nick.ETH</C> ise <C>nick.eth</C> olarak çözümlenir: <C>.eth</C> soneki
            normalleştirmeden sonra kontrol edilir. Normalleştirilemeyen adlar hiçbir zaman kayıt
            edilemez, bu yüzden araç bunları ağ isteği yapmadan reddeder ve nedenini gösterir,
            örneğin{" "}
            <C>Geçersiz ENS adı, ENSIP-15 normalleştirmesinden geçemiyor: Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            :
          </P>
          <Table
            head={["Girdi", "Normalleştirilmiş", "Neden"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "Harfler küçültülür"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "Sonek de küçültülür"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "Bir etiketin başında alt çizgiye izin verilir"],
              [<C key="i">a_b.eth</C>, "Geçersiz", <>Başka herhangi bir yerde izin verilmez: <C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "Geçersiz", <>Boş etiket: <C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "Geçersiz", <>Boşluklara izin verilmez: <C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="Zincir dışı adlar (CCIP-Read)">
          <P>
            Bazı adlar kayıtlarını mainnet dışında tutar: resolver, istemciye hangi gateway
            URL&apos;sine sorması gerektiğini söyleyen bir{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>{" "}
            <C>OffchainLookup</C> hatasıyla yanıt verir. Örneğin <C>base.eth</C> altındaki adlar bu
            şekilde çalışır. Varsayılan sorgu bir sunucuda çalışır ve bu gateway URL&apos;lerini
            takip etmez, bu yüzden böyle bir ad <strong>ENS adı çözümlenemedi</strong> hatasıyla
            başarısız olur. Çözümlemek için (aşağıda anlatılan) özel bir RPC URL&apos;si ekleyin:
            bu sorgu tarayıcınızda CCIP-Read açık olarak çalışır.
          </P>
        </SubSection>
      </Section>

      <Section title="Kendi RPC uç noktanızı kullanın">
        <P>
          <strong>Gelişmiş ayarlar</strong>&apos;ı açın ve{" "}
          <strong>Özel RPC URL (isteğe bağlı)</strong> alanına bir Ethereum mainnet uç noktası
          yapıştırın; örneğin düğüm sağlayıcınızdan alınmış, API anahtarınızı içeren bir uç nokta.
          Özel bir URL ile araç sunucu rotasını hiç kullanmaz: tarayıcınız isteği doğrudan uç
          noktanıza gönderir, CCIP-Read gateway sorgularını takip eder ve 10 saniyelik bir zaman
          aşımı ile bir yeniden denemeden sonra vazgeçer. ENS adları mainnet üzerinde yaşadığı
          için uç nokta bir Ethereum mainnet RPC&apos;si olmalıdır; bir testnet veya L2 uç noktası
          bunları çözümlemez. Tarayıcınızın bu uç noktayı çağırmasına izin verilmelidir, bu
          yüzden cross-origin istekleri engelleyen bir uç nokta{" "}
          <strong>ENS adı çözümlenemedi</strong> gösterir.
        </P>
      </Section>

      <Section title="Hata mesajları ve anlamları">
        <Table
          head={["Mesaj", "Neden"]}
          rows={[
            ["Lütfen bir ENS adı girin", "Alan boş."],
            [
              "ENS adı .eth ile bitmelidir",
              <>
                Normalleştirilmiş ad <C>.eth</C> ile bitmiyor, örneğin <C>vitalik.com</C> ya da
                yalnızca <C>vitalik</C>. <C>.com</C> veya <C>.xyz</C> gibi DNS adları
                desteklenmez. Büyük/küçük harf fark etmez: <C>nick.ETH</C> kabul edilir.
              </>,
            ],
            [
              "Geçersiz ENS adı, ENSIP-15 normalleştirmesinden geçemiyor: ...",
              "Ad, ENSIP-15'in izin vermediği bir karakter veya etiket içeriyor; neden iki noktadan sonra gelir. Hiçbir istek gönderilmez.",
            ],
            [
              "ENS adı çok uzun (en fazla 253 karakter)",
              "Ad, bir DNS adının olabileceğinden daha uzun. Hiçbir istek gönderilmez.",
            ],
            [
              "ENS adı bulunamadı veya kayıtlı değil",
              "Adın Ethereum adres kaydı yok veya ad kayıtlı değil.",
            ],
            [
              "ENS adı çözümlenemedi",
              "Tüm RPC uç noktaları başarısız oldu veya zaman aşımına uğradı, özel RPC'ye ulaşılamadı ya da ad zincir dışı (CCIP-Read) bir sorgu gerektiriyor ve özel RPC ayarlanmamış.",
            ],
          ]}
        />
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>Benzer görünen bir ada güvenmek.</strong> Normalleştirme eşdeğer karakterleri
            eşler, ancak size gönderilen bir adın kastettiğiniz ad olup olmadığını söyleyemez.
            Yazımı kontrol edin ve çözümlenen adresi güvendiğiniz bir kaynakla karşılaştırın.
          </Item>
          <Item>
            <strong>Adresin kalıcı olduğunu varsaymak.</strong> Bir adın veya üst adının sahibi
            onu başka bir yere yönlendirebilir ve süresi dolmuş bir ad başka biri tarafından
            kaydedilebilir.
          </Item>
          <Item>
            <strong>Adres kaydını sahiple karıştırmak.</strong> Bir adın çözümlendiği adres,
            sahibin ayarladığı bir kayıttır; sahibin kendi cüzdanı olmak zorunda değildir.
          </Item>
          <Item>
            <strong>Ters çözümleme beklemek.</strong> Bir adın bir adrese çözümlenmesi, o adresin
            bu adı birincil adı olarak ayarladığı anlamına gelmez.
          </Item>
        </List>
      </Section>

      <Section title="Gizlilik: bu araç ağ istekleri yapar">
        <P>
          Bir adı çözümlemek Ethereum&apos;dan veri gerektirir; bu yüzden bu araç, çoğu Buidl Now!
          aracının aksine, yalnızca tarayıcınızda çalışmaz:
        </P>
        <List>
          <Item>
            <strong>Özel RPC olmadan</strong>, tarayıcınız adı bir Buidl Now! sunucu rotasına
            gönderir; bu rota, biri yanıt verene kadar genel Ethereum RPC uç noktalarını
            (sırasıyla PublicNode, 1RPC ve dRPC) sorgular. Bu sağlayıcılar adı bir{" "}
            <C>eth_call</C>&apos;ın parçası olarak görür. Rota, istekten gelen bir RPC
            URL&apos;sini asla kabul etmez ve CCIP-Read gateway&apos;lerini takip etmez.
          </Item>
          <Item>
            <strong>Özel RPC ile</strong>, hiçbir şey Buidl Now! sunucusundan geçmez: tarayıcınız
            doğrudan uç noktanızı ve zincir dışı adlar için adın resolver&apos;ının işaret ettiği
            gateway URL&apos;sini çağırır. API anahtarınız tarayıcınızda kalır.
          </Item>
        </List>
      </Section>

      <Section title="ENS adlarını kodda çözümleyin">
        <P>Aracın sorgusu standart viem çağrısıdır:</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          ethers v6&apos;da <C>provider.resolveName(&quot;vitalik.eth&quot;)</C> aynı adresi
          döndürür. Bir adı hash&apos;lemeden veya çözümlemeden önce kullanıcı girdisini her zaman
          normalleştirin; aksi takdirde namehash kayıtlı olanla eşleşmez.
        </P>
        <P>
          Yapıştırılan bir adresi kontrol etmek için{" "}
          <ToolLink id="address-checksum" locale="tr">
            adres checksum aracını
          </ToolLink>{" "}
          kullanın. İmzalı bir mesajın çözümlenen adresten geldiğini doğrulamak için{" "}
          <ToolLink id="signature-verifier" locale="tr">
            imza doğrulayıcıyı
          </ToolLink>{" "}
          kullanın. Daha fazla araç{" "}
          <PageLink href="/?category=web3" locale="tr">
            Web3 geliştirici araçları
          </PageLink>{" "}
          içinde.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir ENS adının Ethereum adresini nasıl bulurum?",
      answer:
        ".eth adını çözücüye yazın ve Adresi çözümle'ye basın. Araç adı ENSIP-15 ile normalleştirir, Ethereum mainnet üzerindeki ENS Universal Resolver'dan adın Ethereum adres kaydını ister ve checksum'lı adresi gösterir. vitalik.eth için bu adres 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'tir.",
    },
    {
      question: "ENS adım neden bulunamadı diyor?",
      answer:
        "Adın Ethereum adres kaydı yok veya ad kayıtlı değil. Sahibi hiç adres kaydı ayarlamamış kayıtlı bir ad da bulunamadı sonucunu döndürür. Boşluk veya bir etiketin başında olmayan bir alt çizgi gibi ENSIP-15 normalleştirmesinden geçemeyen karakterler içeren bir ad ise bunun yerine nedeniyle birlikte ayrı bir Geçersiz ENS adı hatası alır.",
    },
    {
      question: "base.eth ve diğer zincir dışı adlar neden çözümlenemiyor?",
      answer:
        "Kayıtları mainnet dışında tutulur ve bir EIP-3668 CCIP-Read gateway'i üzerinden alınır. Aracın varsayılan sunucu sorgusu gateway URL'lerini takip etmez, bu yüzden Gelişmiş ayarlar altında bir Ethereum mainnet RPC URL'si ekleyin: bu sorgu tarayıcınızda CCIP-Read etkin olarak çalışır.",
    },
    {
      question: "ENS çözücü sorgumu bir sunucuya gönderir mi?",
      answer:
        "Özel RPC olmadan evet: ad, genel Ethereum RPC sağlayıcılarını sorgulayan bir Buidl Now! sunucu rotasına gider. Özel bir RPC URL'si ile tarayıcınız o uç noktayı doğrudan sorgular ve hiçbir şey Buidl Now! sunucusundan geçmez.",
    },
    {
      question: "Bir ENS adının adresi değişebilir mi?",
      answer:
        "Evet. Adres, adın sahibinin istediği zaman güncelleyebileceği bir kayıttır ve süresi dolmuş bir ad başka biri tarafından kaydedilebilir. Para göndermeden hemen önce adı yeniden çözümleyin.",
    },
  ],
};
