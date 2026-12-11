import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

// The example token, its decoded parts and every error message below are asserted in
// src/tools/__tests__/jwt-decoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JWT çözücü: bir JSON Web Token'ın header ve payload'unu okuyun",
  features: [
    "JWT'yi yapıştırdığınız anda çözme",
    "Header ve payload, kopyalama düğmeleriyle biçimlendirilmiş JSON olarak gösterilir",
    "iat, exp ve nbf zaman damgaları yerel saatinizde tarih olarak gösterilir",
    "Ham Base64url bölümleri ve imza gösterilir",
    "Hatalı token'lar için anlaşılır hata mesajları",
    "Tarayıcınızda çalışır; token hiçbir yere gönderilmez",
  ],
  body: (
    <>
      <Section title="Bir JWT'yi çözün">
        <P>
          Bir token&apos;ı <strong>JWT token</strong> alanına yapıştırın. Basılacak bir düğme
          olmadan hemen çözülür ve üç panele ayrılır:
        </P>
        <List>
          <Item>
            <strong>Header</strong>: kodlanmış bölüm ve çözülmüş JSON; genellikle imzalama
            algoritması (<C>alg</C>) ve tür (<C>typ</C>).
          </Item>
          <Item>
            <strong>Payload</strong>: kodlanmış bölüm, JSON olarak çözülmüş claim&apos;ler ve{" "}
            <C>iat</C>, <C>exp</C> ile <C>nbf</C> değerlerini tarayıcınızın yerel saat dilimi ve
            biçiminde okunabilir tarihlere dönüştüren bir{" "}
            <strong>Zaman Damgası Claim&apos;leri</strong> listesi.
          </Item>
          <Item>
            <strong>İmza</strong>: token&apos;da göründüğü haliyle üçüncü bölüm.
          </Item>
        </List>
        <Pre label="JWT token">{exampleJwt}</Pre>
        <Pre label="Header, çözülmüş">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="Payload, çözülmüş">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          Burada <C>iat</C> değeri 1516239022&apos;dir, yani 2018-01-18 01:30:22 UTC; Zaman
          Damgası Claim&apos;leri listesi bunu kendi saat diliminizde{" "}
          <strong>Oluşturulma Zamanı (iat)</strong> olarak gösterir.
        </P>
      </Section>

      <Section title="Bir JWT nasıl oluşturulur">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>&apos;da tanımlanan bir
          JSON Web Token, noktalarla ayrılmış üç Base64url bölümünden oluşur:{" "}
          <C>header.payload.signature</C>. Header ve payload JSON nesneleridir. İmza,{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>{" "}
          kurallarına göre, header&apos;da belirtilen algoritmayla ilk iki bölüm üzerinden
          hesaplanır. Base64url, <C>+</C> ve <C>/</C> yerine <C>-</C> ve <C>_</C> kullanan ve{" "}
          <C>=</C> dolgusu kaldırılmış Base64&apos;tür; çözücü, çözmeden önce dolguyu geri ekler.
        </P>
        <Table
          caption="Kayıtlı JWT claim'leri"
          head={["Claim", "Ad", "Anlamı"]}
          rows={[
            [<C key="c">iss</C>, "Issuer (yayıncı)", "Token'ı kimin oluşturup imzaladığı"],
            [<C key="c">sub</C>, "Subject (konu)", "Token'ın kimin hakkında olduğu, genellikle bir kullanıcı ID'si"],
            [<C key="c">aud</C>, "Audience (hedef kitle)", "Token'ın hangi servis için tasarlandığı"],
            [<C key="c">exp</C>, "Expiration time (son geçerlilik zamanı)", "Token'ın bu Unix saniyesinden sonra reddedilmesi gerekir"],
            [<C key="c">nbf</C>, "Not before (geçerlilik başlangıcı)", "Token'ın bu Unix saniyesinden önce reddedilmesi gerekir"],
            [<C key="c">iat</C>, "Issued at (oluşturulma zamanı)", "Token'ın oluşturulduğu Unix saniyesi"],
            [<C key="c">jti</C>, "JWT ID", "Tekrar oynatmaları (replay) tespit etmek için kullanılan benzersiz bir ID"],
          ]}
        />
        <P>
          Üç zaman claim&apos;i milisaniye değil saniye cinsindendir. Birini elle kontrol etmek için{" "}
          <ToolLink id="epoch-converter" locale="tr">epoch dönüştürücüye</ToolLink> yapıştırın.
        </P>
      </Section>

      <Section title="Çözmek doğrulamak değildir">
        <P>
          Bu araç yalnızca çözer. İmzayı kontrol etmez ve <C>exp</C> ya da <C>nbf</C> değerlerini
          geçerli zamanla karşılaştırmaz; bu yüzden sahte veya süresi dolmuş bir token da geçerli
          bir token kadar düzgün çözülür. Bir token&apos;a sahip olan herkes payload&apos;unu aynı
          şekilde okuyabilir; bu da şu anlama gelir:
        </P>
        <List>
          <Item>
            Token ayrıca şifrelenmedikçe (JWE) bir JWT payload&apos;una asla gizli bilgi, parola
            veya hassas kişisel veri koymayın.
          </Item>
          <Item>
            Sunucuda, imzayı bakımı yapılan bir kütüphaneyle doğrulamadan claim&apos;lere asla
            güvenmeyin ve kabul ettiğiniz algoritmaları sabitleyin.{" "}
            <C>{`"alg": "none"`}</C> içeren veya beklenmeyen bir algoritma kullanan token&apos;lar
            reddedilmelidir.
          </Item>
          <Item>
            Her istekte <C>exp</C>, <C>nbf</C>, <C>iss</C> ve <C>aud</C> değerlerini kontrol
            edin. JWT için güncel en iyi uygulamaları içeren{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext> yaygın saldırıları
            listeler.
          </Item>
        </List>
      </Section>

      <Section title="Hata mesajları ve tuzaklar">
        <Table
          caption="Çözücü hataları ve olağan nedenleri"
          head={["Mesaj", "Olağan neden"]}
          rows={[
            [
              <C key="m">Geçersiz JWT biçimi. Bir JWT, noktalarla ayrılmış tam olarak 3 bölümden oluşmalıdır.</C>,
              "Token'ın yalnızca bir kısmı kopyalanmış ya da 5 bölümden oluşan şifreli bir JWE token'ı",
            ],
            [
              <C key="m">Geçersiz base64 kodlaması</C>,
              "Token'da hâlâ bir Authorization header'ından gelen Bearer öneki var ya da bir bölüm kesilmiş",
            ],
            [<C key="m">Header içinde geçersiz JSON</C>, "İlk bölüm çözülüyor ama JSON'a değil"],
            [<C key="m">Payload içinde geçersiz JSON</C>, "İkinci bölüm çözülüyor ama JSON'a değil"],
          ]}
        />
        <P>
          Token&apos;ı tek başına yapıştırın: header değerinin tamamını değil, <C>Bearer </C>{" "}
          ifadesinden sonra geleni kopyalayın. Nokta ile biten güvenliksiz bir token&apos;daki
          gibi boş bir imza kabul edilir ve boş olarak gösterilir.
        </P>
        <P>
          Header ve payload,{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>&apos;un
          gerektirdiği gibi UTF-8 olarak okunur; bu yüzden aksanlı harfler, başka yazı sistemleri
          veya emoji içeren claim&apos;ler yazıldığı gibi görünür:{" "}
          <C>{`"name": "José Müller"`}</C> içeren bir payload <C>José Müller</C> olarak görünür.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Bir JWT genellikle canlı bir kimlik bilgisidir: elinde bulunduran herkes, süresi
          dolana kadar kullanıcı adına işlem yapabilir. Bu çözücü tamamen tarayıcınızda çalışır.
          Token bir sunucuya gönderilmez, kaydedilmez ve saklanmaz; paylaşım bağlantısı da
          yoktur. Yine de mümkün olduğunda test token&apos;larını veya süresi dolmuş token&apos;ları
          tercih edin ve yapıştırdığınız bir üretim token&apos;ına parola gibi davranın.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Tek tek bölümler için{" "}
            <ToolLink id="base64-text" locale="tr">Base64 kodlayıcı ve çözücü</ToolLink>.
          </Item>
          <Item>
            Büyük payload&apos;ları incelemek için{" "}
            <ToolLink id="json-formatter" locale="tr">JSON biçimlendirici</ToolLink>.
          </Item>
          <Item>
            <C>exp</C>, <C>iat</C> ve <C>nbf</C> değerleri için{" "}
            <ToolLink id="epoch-converter" locale="tr">Epoch dönüştürücü</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir JWT'yi nasıl çözerim?",
      answer:
        "Token'ı JWT token alanına yapıştırın. Header ve payload hemen biçimlendirilmiş JSON olarak görünür; iat, exp ve nbf de yerel saatinizde tarih olarak gösterilir.",
    },
    {
      question: "Bu araç JWT imzasını doğrular mı?",
      answer:
        "Hayır. Yalnızca header ve payload'u çözer ve imza bölümünü gösterir. Herhangi bir claim'e güvenmeden önce token'ları sunucuda bir JWT kütüphanesi ve doğru anahtarla doğrulayın.",
    },
    {
      question: "Bir JWT'yi buraya yapıştırmak güvenli mi?",
      answer:
        "Token tarayıcınızda çözülür; bir sunucuya gönderilmez veya saklanmaz. Yine de JWT bir kimlik bilgisidir; bu yüzden test veya süresi dolmuş token'ları tercih edin ve canlı bir token'ı asla paylaşmayın.",
    },
    {
      question: "Neden Geçersiz base64 kodlaması hatası alıyorum?",
      answer:
        "Girdi genellikle hâlâ bir Authorization header'ından gelen Bearer önekini içeriyordur ya da token kopyalanırken kesilmiştir. Yalnızca noktayla ayrılmış üç bölümü yapıştırın.",
    },
    {
      question: "exp, iat ve nbf ne anlama gelir?",
      answer:
        "Bunlar saniye cinsinden Unix zaman damgalarıdır: exp token'ın süresinin dolduğu zaman, iat oluşturulduğu zaman, nbf ise öncesinde geçerli olmadığı zamandır.",
    },
  ],
};
