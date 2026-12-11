import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Windows'ta Chrome 120", "Chrome 120.0.0.0", "Windows 10/11", "Masaüstü", "Blink 120.0.0.0"],
  ["Windows'ta Edge 120", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "Masaüstü", "Blink 120.0.0.0"],
  ["Windows'ta Opera 106", "Opera 106.0.0.0", "Windows 10/11", "Masaüstü", "Blink 120.0.0.0"],
  ["Mac'te Safari 17", "Safari 17.2", "macOS 10.15.7", "Masaüstü", "WebKit 605.1"],
  ["Ubuntu'da Firefox 121", "Firefox 121.0", "Ubuntu", "Masaüstü", "Gecko 121.0"],
  ["iPhone'da Safari", "Safari 17.0", "iOS 17.0", "Mobil, Apple, iPhone", "WebKit 605.1"],
  ["iPad'de Safari", "Safari 17.2", "iOS 17.2", "Tablet, Apple, iPad", "WebKit 605.1"],
  ["iPhone'da Chrome", "Chrome 120.0.6099.119", "iOS 17.2", "Mobil, Apple, iPhone", "WebKit 605.1"],
  ["Samsung Galaxy S9'da Chrome", "Chrome 74.0.3729.157", "Android 9", "Mobil, Samsung, SM-G960F", "Blink 74.0.3729.157"],
  ["Android tablette Chrome", "Chrome 120.0.0.0", "Android 13", "Tablet", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "Masaüstü", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "Bilinmiyor", "Bilinmiyor", "Masaüstü", "Bilinmiyor"],
];

export const guide: ToolGuide = {
  heading: "User-Agent string ayrıştırıcı",
  features: [
    "Tarayıcı adı ve sürümü: Chrome, Edge, Firefox, Safari, Opera ve Internet Explorer",
    "İşletim sistemi ve sürümü: Windows, macOS, Android, iOS, Linux dağıtımları ve Chrome OS",
    "Cihaz türü (masaüstü, mobil, tablet, akıllı TV), string içeriyorsa üretici ve model bilgisiyle",
    "İşleme motoru ve sürümü: Blink, WebKit, Gecko, Trident ve Presto",
    "Kendi tarayıcınızın User-Agent'ını tek tıkla ayrıştırma",
    "Denemek için örnek string'ler",
  ],
  body: (
    <>
      <Section title="Bir User-Agent string'ini ayrıştırın">
        <P>
          <strong>User-Agent dizesi</strong> alanına bir string yapıştırın ve{" "}
          <strong>User-Agent ayrıştır</strong> düğmesine basın ya da kendi tarayıcınızın
          bildirdiği ve aracın üst kısmında gösterilen string&apos;i doldurup ayrıştırmak için{" "}
          <strong>User-Agent&apos;ımı ayrıştır</strong> düğmesine basın.{" "}
          <strong>Örnek User-Agent&apos;lar</strong> altındaki üç düğme (Windows üzerinde Chrome,
          iPhone üzerinde Safari, macOS üzerinde Chrome) örnek bir string yükler ve ayrıştırır.
          Sonuçta dört kutu bulunur:
        </P>
        <List>
          <Item>
            <strong>Tarayıcı</strong>: ad ve sürüm.
          </Item>
          <Item>
            <strong>İşletim sistemi</strong>: ad ve sürüm.
          </Item>
          <Item>
            <strong>Cihaz</strong>: tür, üretici ve model.
          </Item>
          <Item>
            <strong>İşleme motoru</strong>: ad ve sürüm.
          </Item>
        </List>
        <P>
          Ayrıştırıcının bulamadığı alanlar adlar için <strong>Bilinmiyor</strong>, sürümler,
          üreticiler ve modeller için <strong>Yok</strong> gösterir. Ayrıştırma, bir dizi string
          kontrolüyle tarayıcınızda gerçekleşir; yapıştırdığınız metin hiçbir yere gönderilmez.
        </P>
      </Section>

      <Section title="Bir User-Agent string'i neler içerir">
        <P>
          Tarayıcılar bu string&apos;i, isteğe bağlı parantez içi yorumlarla birlikte ürün
          token&apos;larının bir listesi olarak{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext>{" "}
          içinde tanımlanan <C>User-Agent</C> istek başlığında gönderir. Pratikte neredeyse her
          tarayıcı tarihsel uyumluluk nedeniyle <C>Mozilla/5.0</C> ile başlar, ardından platformu
          ve kendisine öyle davranılmasını istediği motorları listeler:
        </P>
        <Pre label="Windows'ta Chrome 120">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          Chrome burada WebKit, KHTML, Gecko ve Safari&apos;den bahseder, ama asıl tarayıcıyı
          yalnızca <C>Chrome/120.0.0.0</C> adlandırır. Ayrıştırıcıların token&apos;ları sabit bir
          sırayla kontrol etmesinin sebebi budur: Edge ve Opera string&apos;leri de bir Chrome
          token&apos;ı, Chrome string&apos;leri de bir Safari token&apos;ı içerir; bu yüzden Edge
          ve Opera Chrome&apos;dan önce, Chrome da Safari&apos;den önce kontrol edilir.
        </P>
        <Table
          caption="Yaygın User-Agent string'leri için ayrıştırma sonuçları"
          head={["String", "Tarayıcı", "İşletim sistemi", "Cihaz", "Motor"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="Ayrıştırıcı nasıl karar verir">
        <List>
          <Item>
            <strong>Tarayıcı</strong>: şu sırayla kontrol edilir: <C>Firefox/</C> veya{" "}
            <C>FxiOS/</C>, <C>Edg/</C> (ayrıca <C>EdgA/</C> ve <C>EdgiOS/</C>), <C>OPR/</C> veya{" "}
            <C>Opera/</C>, <C>CriOS/</C> veya <C>Chrome/</C>, <C>Safari/</C> (sürüm{" "}
            <C>Version/</C>&apos;dan alınır), ardından <C>MSIE</C> veya <C>Trident/</C>. İlk
            eşleşme kazanır; bu yüzden Opera, Chrome olarak değil, <C>OPR/</C> sürümüyle Opera
            olarak raporlanır.
          </Item>
          <Item>
            <strong>Windows</strong>: NT sürümü bir sürüme eşlenir. <C>Windows NT 10.0</C>,{" "}
            <C>10/11</C> olarak gösterilir, çünkü Windows 11 hâlâ 10.0 gönderir; 6.3, 8.1&apos;dir,
            6.2, 8&apos;dir ve 6.1, 7&apos;dir.
          </Item>
          <Item>
            <strong>Apple mobil cihazları</strong>: <C>iPhone</C>, <C>iPad</C> veya <C>iPod</C>{" "}
            içeren bir string iOS&apos;tur ve sürüm <C>OS 17_2</C>&apos;den 17.2 olarak alınır. Bu
            string&apos;ler <C>like Mac OS X</C> da içerdiği için macOS&apos;tan önce kontrol
            edilir.
          </Item>
          <Item>
            <strong>Diğer sistemler</strong>: <C>Mac OS X 10_15_7</C>, macOS 10.15.7 olur; Android
            sürümü <C>Android</C>&apos;den sonra okunur; Ubuntu, Fedora veya Debian&apos;dan söz
            eden Linux string&apos;leri o dağıtımı gösterir. <C>CrOS</C>, Chrome OS&apos;tur.
          </Item>
          <Item>
            <strong>Cihaz</strong>: <C>iPad</C> Tablet, <C>iPhone</C> ve <C>iPod</C> ise
            Mobil&apos;dir; hepsinin üreticisi Apple&apos;dır. <C>TV</C>, Akıllı TV&apos;dir. Bir{" "}
            <C>Android</C> string&apos;i <C>Mobile</C> içeriyorsa Mobil, içermiyorsa Tablet&apos;tir;
            Android tarayıcıları ikisini bu şekilde ayırt eder. <C>Mobile</C> içeren diğer
            string&apos;ler Mobil, <C>Tablet</C> içerenler Tablet, geri kalan her şey ise
            Masaüstü&apos;dür. Android için model <C>Build/</C>&apos;den önceki metindir;{" "}
            <C>SM-</C> ile başlayan ya da Pixel, Xiaomi veya Redmi içeren modellerin üreticisi
            Samsung, Google veya Xiaomi olur.
          </Item>
          <Item>
            <strong>Motor</strong>: iPhone, iPad ve iPod üzerindeki her tarayıcı WebKit&apos;tir,
            çünkü Apple bunu zorunlu kılar. Diğer yerlerde <C>Gecko/</C>, <C>rv:</C> sürümüyle
            Gecko&apos;dur; bir <C>Chrome/</C> token&apos;ı Chromium sürümüyle Blink (Chrome, Edge,
            Opera ve diğer Chromium tarayıcıları) anlamına gelir; Mac&apos;teki Safari gibi diğer
            tüm <C>AppleWebKit/</C> string&apos;leri ise WebKit&apos;tir. Trident ve Presto eski
            Internet Explorer ve Opera&apos;yı kapsar.
          </Item>
        </List>
      </Section>

      <Section title="User-Agent ayrıştırmanın sınırları">
        <P>
          Bir User-Agent string&apos;i istemcinin kendi beyanıdır, kolayca değiştirilebilir ve
          uyumluluk token&apos;larıyla doludur; bu yüzden yalnızca string&apos;e dayanan her
          ayrıştırıcı bazı durumlarda yanılır. Bunları bilmek bu aracın sonuçlarını okumanıza
          yardımcı olur:
        </P>
        <List>
          <Item>
            iPadOS&apos;taki Safari varsayılan olarak, hiçbir ayrıştırıcının bir Mac&apos;ten ayırt
            edemeyeceği bir masaüstü Mac string&apos;i gönderir; bu yüzden macOS ve Masaüstü olarak
            görünür. Yalnızca <C>iPad</C> diyen string&apos;ler iPad olarak raporlanır.
          </Item>
          <Item>
            Android tabletler eksik <C>Mobile</C> token&apos;ından tanınır; bu yüzden bir telefonda
            bu token&apos;ı göndermeyen bir Android uygulaması ya da tarayıcısı Tablet olarak
            raporlanır.
          </Item>
          <Item>
            Edge ve Opera dışındaki Chromium tarayıcıları Chrome olarak raporlanır: Samsung
            Internet, Chromium sürümüyle Chrome olarak görünür; Brave ve Vivaldi ise bilerek düz
            bir Chrome string&apos;i gönderir.
          </Item>
          <Item>
            <C>curl/8.4.0</C> veya Googlebot gibi botlar ve komut satırı istemcileri tanınmaz: her
            alan Bilinmiyor olur ve cihaz türü Masaüstü&apos;ne geri döner.
          </Item>
        </List>
        <P>
          Chromium tarayıcıları ayrıca{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">string&apos;i kısaltır</Ext>:
          alt sürüm her zaman <C>0.0.0</C>&apos;dır; macOS <C>10_15_7</C>&apos;de, Windows{" "}
          <C>NT 10.0</C>&apos;da, Android ise <C>K</C> modeliyle 10 sürümünde sabitlenmiştir. Bu
          yüzden <C>Linux; Android 10; K</C> gibi kısaltılmış bir Android string&apos;i, telefon
          hangisi olursa olsun, üretici ya da model olmadan Android 10 olarak ayrıştırılır. Doğru
          platform ve model verisi için Chromium{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>{" "}
          (<C>Sec-CH-UA-*</C> başlıkları ve <C>navigator.userAgentData</C>) sunar; Firefox ve
          Safari bunları desteklemez.
        </P>
        <P>
          Özellik desteği için,{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            MDN&apos;in önerdiği gibi
          </Ext>{" "}
          tarayıcı adı yerine özelliğin kendisini test edin. User-Agent ayrıştırmayı analitik,
          loglar ve hata ayıklama için kullanın.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Bir sunucunun yanıtla birlikte geri gönderdiği durum kodunu aramak için{" "}
          <ToolLink id="http-status" locale="tr">HTTP durum kodu referansını</ToolLink> kullanın.
          Erişim loglarındaki yüzde kodlu string&apos;leri çözmek için{" "}
          <ToolLink id="url-encoder" locale="tr">URL kodlayıcı ve kod çözücüyü</ToolLink>, bir
          düzenli ifadeyi bir User-Agent string&apos;leri listesi üzerinde denemek için de{" "}
          <ToolLink id="regex-tester" locale="tr">düzenli ifade test aracını</ToolLink> kullanın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "User-Agent string'i nedir?",
      answer:
        "Tarayıcıların ve diğer istemcilerin yazılımı, sürümünü ve üzerinde çalıştığı platformu tanıtmak için her istekle birlikte gönderdiği User-Agent HTTP başlığının değeridir. Sunucular onu analitik, loglama ve bazen farklı içerik sunmak için kullanır.",
    },
    {
      question: "Tarayıcımın User-Agent'ını nasıl bulurum?",
      answer:
        "Ayrıştırıcıyı açın: tarayıcınızın string'i aracın üst kısmında gösterilir ve User-Agent'ımı ayrıştır düğmesi onu tarayıcı, işletim sistemi, cihaz ve motor olarak ayırır. Kodda navigator.userAgent aynı string'i döndürür.",
    },
    {
      question: "Windows 11 bilgisayarım neden Windows 10/11 gösteriyor?",
      answer:
        "Windows 11 tarayıcıları, Windows 10 ile aynı şekilde, User-Agent string'inde hâlâ Windows NT 10.0 gönderir; bu yüzden string ikisini ayırt edemez. Chromium tarayıcıları gerçek sürümü Sec-CH-UA-Platform-Version client hint'i üzerinden sunar.",
    },
    {
      question: "String'inde AppleWebKit yazmasına rağmen Chrome neden Blink gösteriyor?",
      answer:
        "Chrome'un motoru WebKit'in bir çatalı olan Blink'tir, ama User-Agent string'i uyumluluk için hâlâ AppleWebKit/537.36 içerir. Ayrıştırıcı bir Chrome/ token'ını Blink olarak değerlendirir; bu yüzden Chrome, Edge ve Opera, Chromium sürümüyle Blink gösterir. iPhone veya iPad'de Chrome dahil her tarayıcı WebKit kullanmak zorundadır; bu yüzden bunlar WebKit gösterir.",
    },
    {
      question: "Yapıştırdığım User-Agent bir sunucuya gönderiliyor mu?",
      answer:
        "Hayır. String tarayıcınızda ayrıştırılır ve sayfadan hiç çıkmaz.",
    },
  ],
};
