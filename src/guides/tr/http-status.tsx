import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below match the tool with the Turkish catalog descriptions
// (the English guide's results are asserted in src/tools/__tests__/http-status-guide.test.tsx).

export const guide: ToolGuide = {
  heading: "HTTP durum kodları: aranabilir referans",
  features: [
    "Gerekçe ifadeleriyle 100'den 511'e kadar 62 HTTP durum kodu",
    "Koda, ada veya açıklamaya göre arama",
    "Sınıfa göre filtreleme: 1xx, 2xx, 3xx, 4xx ve 5xx",
    "Tıklandığında her kodun kısa açıklaması",
  ],
  body: (
    <>
      <Section title="Bir HTTP durum kodunu arayın">
        <P>
          Listeyi daraltmak için <strong>Durum kodlarını ara</strong> alanına yazın veya yalnızca
          bir sınıfı göstermek için <strong>Kategoriye göre filtrele</strong> düğmelerini
          kullanın. Bir sayaç kaç kodun eşleştiğini gösterir, örneğin{" "}
          <strong>62 durum kodundan 10 tanesi gösteriliyor</strong>. Açıklamasını genişletmek için
          bir koda tıklayın, daraltmak için yeniden tıklayın. <strong>Filtreleri sıfırla</strong>{" "}
          aramayı ve kategoriyi temizler.
        </P>
        <P>Arama; kodun, gerekçe ifadesinin veya açıklamanın herhangi bir kısmıyla eşleşir:</P>
        <Table
          caption="Örnek aramalar ve döndürdükleri kodlar"
          head={["Arama", "Eşleşenler"]}
          rows={[
            [<C key="q">40</C>, "400 ile 409 arası (10 kod)"],
            [<C key="q">5</C>, "İçinde 5 geçen her kod: 205, 305, 405, 415, 425, 451 ve 500 ile 511 arasındaki 11 kodun tamamı"],
            [<C key="q">auth</C>, "203, 401, 407 ve 511"],
            [<C key="q">redirect</C>, "307 ve 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          Açıklamalar düz metin olarak arandığı için kısa bir kelime daha uzun bir kelimenin
          içinde eşleşebilir: <C>sınır</C>, 429 Too Many Requests&apos;i ve açıklamasında
          &quot;sınırlardan&quot; geçtiği için 413&apos;ü de bulur. Sorgunun etrafındaki boşluklar
          yok sayılır, bu yüzden yapıştırılmış bir <C> 404 </C> yine de 404&apos;ü bulur.
        </P>
      </Section>

      <Section title="Beş durum sınıfı">
        <P>
          Bir durum kodunun ilk rakamı onun sınıfıdır.{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, bölüm 15</Ext>{" "}
          beş sınıfı ve kodların çoğunu tanımlar. Tanımadığı bir kod alan istemci, onu aynı
          sınıfın x00 koduymuş gibi ele almalıdır; bu yüzden bilinmeyen bir 4xx, 400 olarak
          işlenir.
        </P>
        <Table
          caption="HTTP durum sınıfları"
          head={["Sınıf", "Anlamı", "Araçtaki kod sayısı"]}
          rows={[
            ["1xx bilgilendirme", "Ara yanıt; nihai yanıt ardından gelir", "4"],
            ["2xx başarılı", "İstek alındı, anlaşıldı ve kabul edildi", "10"],
            ["3xx yönlendirme", "İstemcinin bir adım daha atması gerekir, genellikle Location'ı takip etmek", "8"],
            ["4xx istemci hatası", "İstek hatalı veya izin verilmiyor", "29"],
            ["5xx sunucu hatası", "Sunucu, geçerli görünen bir istekte başarısız oldu", "11"],
          ]}
        />
        <P>
          Bazı kodlar başka RFC&apos;lerden gelir: 102, 207, 208, 423, 424, 507 ve 508 WebDAV ve
          uzantılarından, 103 RFC 8297&apos;den, 425 RFC 8470&apos;ten, 428, 429, 431 ve 511 ise
          RFC 6585&apos;ten. Kayıtlı her kodu, onu tanımlayan belgeyle birlikte{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            IANA durum kodu kaydı
          </Ext>{" "}
          listeler.
        </P>
      </Section>

      <Section title="Kolayca karıştırılan kodlar">
        <List>
          <Item>
            <strong>401 ve 403.</strong> 401, isteğin geçerli kimlik bilgisi içermediği anlamına
            gelir ve bir <C>WWW-Authenticate</C> başlığıyla birlikte gelir; giriş yapmak işe
            yarayabilir. 403 ise sunucunun kim olduğunuzu bildiği ya da bunu önemsemediği ve yine
            de reddettiği anlamına gelir.
          </Item>
          <Item>
            <strong>301 ve 302 ile 308 ve 307.</strong> Dördü de yönlendirir. 301 ve 302&apos;de
            istemciler, yönlendirmeyi takip ederken bir POST&apos;u GET&apos;e çevirebilir; 308
            (kalıcı) ve 307 (geçici) aynı metodu ve gövdeyi zorunlu kılar. 303 her zaman
            &quot;sonucu GET ile al&quot; anlamına gelir.
          </Item>
          <Item>
            <strong>400 ve 422.</strong> 400, sunucunun ayrıştıramadığı bir istek içindir. 422 ise
            doğru biçimlendirilmiş ama içeriği doğrulamadan geçemeyen bir istek içindir; örneğin
            zorunlu bir alanı eksik olan bir JSON gövdesi.
          </Item>
          <Item>
            <strong>404 ve 410.</strong> 404, şu anda orada hiçbir şey olmadığını söyler. 410 ise
            kaynağın bilerek kaldırıldığını ve geri gelmeyeceğini söyler; bu da önbelleklerin ve
            tarayıcı botlarının onu bırakmasını sağlar.
          </Item>
          <Item>
            <strong>502, 503 ve 504.</strong> 502 ve 504 bir ağ geçidinden veya proxy&apos;den
            gelir: üst akış sunucusu geçersiz bir yanıt gönderdi (502) ya da zamanında hiç yanıt
            göndermedi (504). 503, servisin kendisinin aşırı yüklendiği veya bakım nedeniyle
            kapalı olduğu anlamına gelir ve çoğu zaman bir <C>Retry-After</C> başlığı içerir.
          </Item>
          <Item>
            <strong>304 Not Modified</strong> bir hata değildir. Koşullu bir isteği (
            <C>If-None-Match</C> veya <C>If-Modified-Since</C>) yanıtlar ve istemciye önbellekteki
            kopyasını kullanmasını söyler.
          </Item>
        </List>
      </Section>

      <Section title="RFC 9110'daki adlar">
        <P>
          Gerekçe ifadeleri RFC 9110&apos;u izler. Bunlardan ikisi, birçok sunucunun ve
          framework&apos;ün hâlâ gönderdiği ifadelerden yeniden adlandırılmıştır; araç eski adı
          yenisinin yanında gösterir. İki ad da aranabilir, bu yüzden <C>payload</C> ve{" "}
          <C>Content Too Large</C> ikisi de 413&apos;ü bulur:
        </P>
        <Table
          caption="RFC 9110'da yeniden adlandırılan gerekçe ifadeleri"
          head={["Kod", "RFC 9110'daki adı", "Eski adı"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          Araç 418&apos;i, 1 Nisan şakası olan RFC 2324&apos;ten gelen I&apos;m a Teapot olarak
          listeler; RFC 9110 ise 418&apos;i (Unused) ve ayrılmış olarak işaretler. Gerekçe
          ifadesi zaten yalnızca bilgilendirme amaçlıdır: istemciler sayıya göre hareket eder ve
          HTTP/2 ile HTTP/3 hiç ifade göndermez. 306 kodu (kullanılmıyor) listelenmez; nginx 499
          veya Cloudflare 52x aralığı gibi IANA kaydında bulunmayan sağlayıcıya özgü kodlar da
          listelenmez.
        </P>
      </Section>

      <Section title="Bir URL'nin durum kodunu kontrol edin">
        <P>
          Bu referans istek yapmaz. Bir sunucunun gerçekte ne döndürdüğünü görmek için curl veya
          kendi kodunuzu kullanın:
        </P>
        <Pre label="Shell (curl)">{`
# Print only the status code
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com

# Show the status line and response headers
curl -sI https://example.com
`}</Pre>
        <Pre label="JavaScript (fetch)">{`
const res = await fetch("https://example.com/api/items");
console.log(res.status, res.ok); // ok is true for 200-299
`}</Pre>
        <P>
          <C>fetch</C>&apos;in 4xx veya 5xx yanıtlarında hata fırlatmadığını unutmayın; yalnızca
          ağ hatalarında reddeder, bu yüzden <C>res.ok</C> veya <C>res.status</C> değerini kendiniz
          kontrol edin.
        </P>
      </Section>

      <Section title="Gizlilik ve ilgili araçlar">
        <P>
          Liste sayfayla birlikte gelir; arama ve filtreleme tarayıcınızda çalışır. Yazdığınız
          hiçbir şey hiçbir yere gönderilmez. Bir API yanıtında hata ayıklarken{" "}
          <ToolLink id="json-formatter" locale="tr">
            JSON biçimlendirici
          </ToolLink>{" "}
          gövdeyi okunabilir hâle getirir,{" "}
          <ToolLink id="jwt-decoder" locale="tr">
            JWT çözücü
          </ToolLink>{" "}
          süresi dolmuş bir token&apos;ın neden olduğu 401&apos;de yardımcı olur,{" "}
          <ToolLink id="url-encoder" locale="tr">
            URL kodlayıcı
          </ToolLink>{" "}
          ise bir sorgu dizesindeki kaçış uygulanmamış karakterlerin neden olduğu 400 hatalarını
          düzeltir.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "401 ile 403 arasındaki fark nedir?",
      answer:
        "401 Unauthorized, isteğin geçerli kimlik bilgisi içermediği anlamına gelir ve sunucu, istemcinin kimlik doğrulayabilmesi için bir WWW-Authenticate başlığı gönderir. 403 Forbidden ise sunucunun isteği anladığı ve reddettiği anlamına gelir; kimlik bilgilerini yeniden göndermek bunu değiştirmez.",
    },
    {
      question: "Kalıcı bir yönlendirme için 301 mi yoksa 308 mi kullanmalıyım?",
      answer:
        "İkisi de kalıcıdır. 301'de istemciler, yönlendirmeyi takip ederken bir POST'u GET'e çevirebilir. 308, istemcinin aynı metodu ve gövdeyi tekrarlamasını zorunlu kılar; bu yüzden POST, PUT veya DELETE alan API uç noktaları için 308'i, basit sayfa taşımaları için 301'i kullanın.",
    },
    {
      question: "Bir API ne zaman 400 yerine 422 döndürmeli?",
      answer:
        "İstek ayrıştırılamıyorsa, örneğin bozuk JSON veya hatalı biçimlendirilmiş bir başlık varsa 400 döndürün. İstek doğru biçimlendirilmiş ama içeriği geçersizse, örneğin zorunlu bir alan eksikse veya bir değer aralık dışındaysa 422 döndürün.",
    },
    {
      question: "502, 503 ve 504 arasındaki fark nedir?",
      answer:
        "502 Bad Gateway ve 504 Gateway Timeout bir proxy'den veya yük dengeleyiciden gelir: üst akış sunucusu geçersiz bir yanıt gönderdi (502) ya da zamanında hiç yanıt göndermedi (504). 503 Service Unavailable ise servisin kendisinin şu anda istekleri işleyemediği anlamına gelir; örneğin bakım sırasında veya aşırı yük altında.",
    },
    {
      question: "Bir durum kodunu listede neden bulamıyorum?",
      answer:
        "Liste, tamamı IANA kaydından alınmış, 100'den 511'e kadar 62 kod içerir. nginx 499 veya Cloudflare 520 ile 527 arası gibi sağlayıcıya özgü kodlar kayıtlı değildir ve dahil edilmemiştir. RFC 9110'da yeniden adlandırılan kodlar iki adla da bulunabilir: Payload Too Large ve Content Too Large ikisi de 413'ü bulur.",
    },
  ],
};
