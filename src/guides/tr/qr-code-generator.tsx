import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "QR kod oluşturucu: metin ve URL'lerden PNG'ye",
  features: [
    "Herhangi bir metinden, URL'den ya da yapılandırılmış veriden QR kod",
    "128 ile 1024 piksel arasında görsel boyutu, varsayılan 256",
    "Tam olarak seçilen boyutta PNG dosyası olarak indirme",
    "Standart 4 modüllük sessiz bölge (ISO/IEC 18004)",
    "En küçük QR sürümü otomatik seçilir, hata düzeltme seviyesi M",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir QR kod oluşturun">
        <P>
          <strong>Metin veya URL</strong> alanına yazın ya da yapıştırın,{" "}
          <strong>QR kod boyutu (128-1024)</strong> değerini piksel cinsinden ayarlayın ve{" "}
          <strong>QR kodu oluştur</strong> düğmesine basın. Kod, aşağıda beyaz zemin üzerinde
          siyah bir görsel olarak görünür; <strong>QR kodunu indir</strong> ise onu{" "}
          <C>qrcode.png</C> olarak kaydeder.
        </P>
        <P>
          Boyut 256&apos;dan başlar ve 128 ile 1024 arasında tam sayılar alır. 0 ya da boş alan
          dahil başka her değer, alanın altında{" "}
          <strong>Boyut 128 ile 1024 arasında tam sayı bir piksel değeri olmalıdır.</strong>{" "}
          mesajını gösterir ve hiçbir şey üretmez. Boş ya da yalnızca boşluk içeren bir girdi{" "}
          <strong>Lütfen metin veya URL girin</strong> mesajını gösterir. Hiçbir QR koda sığmayacak
          kadar büyük bir girdi ise <strong>QR kodu oluşturulamadı</strong> mesajını gösterir. Bu
          kontrol dışında metin tam yazıldığı gibi kodlanır; bu yüzden sondaki bir boşluk ya da
          satır sonu da verinin parçası olur.
        </P>
      </Section>

      <Section title="Koda neler girer?">
        <P>
          Araç, QR Code standardı ISO/IEC 18004&apos;ü izleyen{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext> kütüphanesini
          kullanır. 21 × 21 modülden (sürüm 1) 177 × 177 modüle (sürüm 40) kadar uzanan 40 QR
          sürümünden verinize sığan en küçüğünü seçer ve kodu küçük tutmak için metni sayısal,
          alfanümerik ve bayt segmentlerine böler. Hata düzeltme, hasar görmüş ya da üzeri örtülmüş
          modüllerin kabaca %15&apos;ini geri getirebilen M seviyesinde sabittir.
        </P>
        <Table
          caption="Örnek girdiler ve gerektirdikleri QR sürümü"
          head={["Girdi", "Sürüm", "Modül"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          Daha az karakter, uzaktan ya da küçük basıldığında daha kolay taranan, daha az sayıda ve
          daha büyük modül demektir; bu yüzden mümkün olduğunda uzun URL&apos;leri kısaltın.
        </P>
      </Section>

      <Section title="Bir QR koda ne kadar veri sığar?">
        <Table
          caption="M hata düzeltme seviyesinde (sürüm 40) azami veri"
          head={["İçerik", "Azami"]}
          rows={[
            ["Yalnızca rakamlar", "5.596 rakam"],
            ["Büyük harf A-Z, rakamlar, boşluk ve $%*+-./:", "3.391 karakter"],
            ["Diğer tüm metinler (UTF-8 baytları)", "2.331 bayt"],
          ]}
        />
        <P>
          Küçük harfler dahil alfanümerik kümenin dışındaki her şey bayt modunu kullanır ve ASCII
          dışı karakterler UTF-8&apos;de birden fazla bayt kaplar: <C>é</C> 2 bayttır, bu yüzden
          bundan yalnızca 1.165 tane sığar. Bu sınırlara yakın kodlar yoğundur ve telefonla zor
          taranır; insanların tarayacağı her şey için veriyi birkaç yüz karakterle sınırlı tutun.
        </P>
      </Section>

      <Section title="Wi-Fi, kişiler ve daha fazlası için veri biçimleri">
        <P>
          Bir QR kod yalnızca metin saklar. Telefonlar bu metin bilinen bir biçime uyduğunda ona
          göre işlem yapar; araç ise ne yazarsanız onu kodlar, yani biçimi kendiniz yazarsınız.{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing barkod içerikleri
          </Ext>{" "}
          sayfası, çoğu tarayıcı uygulamasının anladığı biçimleri belgeler:
        </P>
        <Pre label="Yaygın veri biçimleri">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          <C>WIFI:</C> verilerinde bir değerin içindeki <C>\</C>, <C>;</C>, <C>,</C>, <C>:</C> ve{" "}
          <C>&quot;</C> karakterleri ters eğik çizgiyle kaçışlanmalıdır; aksi halde bunları içeren
          bir ağ adı ya da parola yarıda kesilir. Bir URL&apos;deki sorgu parametreleri{" "}
          <ToolLink id="url-encoder" locale="tr">
            URL kodlayıcıyla
          </ToolLink>{" "}
          yüzde kodlamasına (percent-encoding) çevrilmelidir; uluslararası bir alan adı ise{" "}
          <ToolLink id="punycode" locale="tr">
            Punycode dönüştürücüyle
          </ToolLink>{" "}
          ASCII biçiminde yazılabilir.
        </P>
      </Section>

      <Section title="Boyut, kenar boşlukları ve baskı">
        <List>
          <Item>
            <strong>Piksel boyutu.</strong> İndirilen PNG tam olarak ayarladığınız boyuttadır. Her
            modül aynı tam sayıda piksel alır; böylece hiçbir modül bulanık ya da komşularından
            geniş olmaz, artan pikseller ise beyaz kenarlığı genişletir. Örneğin 256 pikselde{" "}
            <C>https://example.com</C>, üst ve solda 40 piksellik, alt ve sağda 41 piksellik bir
            kenarlıkla 7 piksellik modüllere sahiptir. 1024 pikselde 5.596 rakam 5 piksellik
            modüller alır.
          </Item>
          <Item>
            <strong>Boyuta göre fazla yoğun veri.</strong> Bir kod, modül başına en az bir piksel
            artı kenarlık gerektirir. Sığmazsa araç daha büyük bir dosya üretmek yerine{" "}
            <strong>
              Her modülün tam bir piksel alabilmesi için bu metin en az 185 piksellik bir boyut
              gerektirir. Boyutu büyütün veya metni kısaltın.
            </strong>{" "}
            (128 pikselde 5.596 rakam) gibi bir mesaj gösterir.
          </Item>
          <Item>
            <strong>Sessiz bölge.</strong> Araç, ISO/IEC 18004&apos;ün gerektirdiği gibi her
            kenara en az 4 modüllük beyaz bir kenarlık ekler. Kodu koyu ya da karmaşık bir arka
            plana yerleştirdiğinizde bu kenarlığı beyaz tutun.
          </Item>
          <Item>
            <strong>Kontrast.</strong> Kodu açık zemin üzerinde koyu tutun. Ters çevrilmiş ya da
            düşük kontrastlı renkler bazı tarayıcılarda başarısız olur.
          </Item>
          <Item>
            <strong>Statik içerik.</strong> Veri görselin kendisindedir. Yönlendirme, tarama
            sayacı ya da son kullanma tarihi yoktur ve basılmış bir kodu sonradan
            değiştiremezsiniz; bu yüzden basmadan önce bir telefonla test edin.
          </Item>
        </List>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          QR kod tarayıcınızda çizilir ve PNG orada bir data URL olarak oluşturulur. Metniniz bir
          sunucuya gönderilmez ya da saklanmaz; bu yüzden bir Wi-Fi parolasını üçüncü taraf bir
          hizmetten geçirmeden kodlayabilirsiniz. Görseli HTML ya da CSS&apos;e gömmek için{" "}
          <ToolLink id="image-base64" locale="tr">
            görselden Base64&apos;e dönüştürücü
          </ToolLink>{" "}
          indirilen PNG&apos;yi bir data URI&apos;ye çevirir.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir URL için nasıl QR kod oluştururum?",
      answer:
        "https:// dahil URL'nin tamamını Metin veya URL alanına yapıştırın, bir boyut seçin ve QR kodu oluştur düğmesine basın. Ardından PNG olarak kaydetmek için QR kodunu indir düğmesine basın.",
    },
    {
      question: "Wi-Fi için nasıl QR kod oluştururum?",
      answer:
        "WIFI:T:WPA;S:YourNetwork;P:YourPassword;; gibi bir veri girin ve kodu oluşturun. Ağ adındaki ya da paroladaki her ters eğik çizgiyi, noktalı virgülü, virgülü, iki noktayı ya da çift tırnağı bir ters eğik çizgiyle kaçışlayın.",
    },
    {
      question: "QR kodların süresi doluyor mu?",
      answer:
        "Hayır. İçerik, herhangi bir yönlendirme ya da izleme hizmeti olmadan görselin kendisinde saklanır; bu yüzden kod, içerik geçerli olduğu sürece çalışır. Bastıktan sonra da düzenlenemez.",
    },
    {
      question: "Bir QR kod ne kadar metin tutabilir?",
      answer:
        "Bu aracın kullandığı hata düzeltme seviyesiyle (M) 5.596 rakama, 3.391 büyük harfli alfanümerik karaktere ya da 2.331 baytlık diğer metne kadar. Daha uzun girdi QR kodu oluşturulamadı mesajını gösterir.",
    },
    {
      question: "Verilerim bir yere gönderiliyor mu?",
      answer:
        "Hayır. QR kod tarayıcınızda oluşturulur ve metin yüklenmez ya da saklanmaz.",
    },
  ],
};
