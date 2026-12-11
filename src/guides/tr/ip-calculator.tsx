import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/ip-calculator-guide.test.tsx.

const prefixRows = [
  ["192.168.1.100/24", "255.255.255.0", "192.168.1.0", "192.168.1.255", "192.168.1.1 - 192.168.1.254", "256 / 254"],
  ["172.20.3.4/20", "255.255.240.0", "172.20.0.0", "172.20.15.255", "172.20.0.1 - 172.20.15.254", "4,096 / 4,094"],
  ["10.0.0.1/30", "255.255.255.252", "10.0.0.0", "10.0.0.3", "10.0.0.1 - 10.0.0.2", "4 / 2"],
  ["10.0.0.0/31", "255.255.255.254", "10.0.0.0", "10.0.0.1", "10.0.0.0 - 10.0.0.1", "2 / 2"],
  ["10.0.0.5/32", "255.255.255.255", "10.0.0.5", "10.0.0.5", "10.0.0.5 - 10.0.0.5", "1 / 1"],
].map(([input, mask, network, broadcast, hosts, counts]) => [
  <C key="i">{input}</C>,
  <C key="m">{mask}</C>,
  <C key="n">{network}</C>,
  <C key="b">{broadcast}</C>,
  hosts,
  counts,
]);

export const guide: ToolGuide = {
  heading: "IP adresi ve alt ağ hesaplayıcı",
  features: [
    "Bir IPv4 adresi ve prefix'ten alt ağ maskesi, wildcard maskesi, ağ adresi ve broadcast adresi",
    "İlk ve son kullanılabilir host, toplam adres sayısı ve kullanılabilir host sayısı",
    "/31 ve /32 için RFC 3021'e uygun işleme",
    "Sınıflı adres sınıfı (A'dan E'ye)",
    "IANA özel amaçlı adres kaydına göre adres türü: özel, CGNAT, dokümantasyon, loopback, link-local, multicast, ayrılmış, broadcast veya genel",
    "Adresin ve alt ağ maskesinin ikilik gösterimi",
  ],
  body: (
    <>
      <Section title="Bir IP adresinden alt ağ hesaplayın">
        <P>
          <strong>IP adresi</strong> alanına bir IPv4 adresi yazın ve <strong>Hesapla</strong>{" "}
          düğmesine basın. Prefix uzunluğu doğrudan adresin içine (<C>192.168.1.100/24</C>) ya da{" "}
          <strong>CIDR öneki (isteğe bağlı)</strong> alanına yazılabilir. İkisi de doluysa eğik
          çizgiden sonra yazılan prefix geçerli olur; hiçbiri dolu değilse araç <C>/24</C>{" "}
          kullanır. Yani tek başına <C>8.8.8.8</C>, <C>8.8.8.8/24</C> olarak hesaplanır.
        </P>
        <P>Sonuç dört kutuya ayrılır:</P>
        <List>
          <Item>
            <strong>Ağ bilgisi</strong>: prefix&apos;iyle birlikte adres, alt ağ maskesi, wildcard
            maskesi, ağ ve broadcast adresleri ve sınıflı IP sınıfı.
          </Item>
          <Item>
            <strong>Host aralığı</strong>: ilk ve son host, bloktaki toplam adres sayısı ve
            bunlardan kaçının host&apos;lar tarafından kullanılabileceği.
          </Item>
          <Item>
            <strong>Adres türü</strong>: yazdığınız adresin genel olup olmadığı ya da özel, CGNAT,
            dokümantasyon veya loopback alanı gibi özel amaçlı bir bloğa düşüp düşmediği.
          </Item>
          <Item>
            <strong>İkilik gösterim</strong>: adres ve maske, noktalarla ayrılmış dört oktet
            hâlinde 32 bit olarak yazılır; böylece ağ kısmının nerede bittiğini görebilirsiniz.
          </Item>
        </List>
        <P>
          <C>192.168.1.100/24</C> için ikilik görünüm ikisini yan yana koyar. Maskedeki 24 adet
          bir, ağ kısmı olan ilk üç okteti kapsar; son oktet host kısmıdır:
        </P>
        <Pre label="İkilik gösterim">{`
IP adresi       11000000.10101000.00000001.01100100
Alt ağ maskesi  11111111.11111111.11111111.00000000
`}</Pre>
      </Section>

      <Section title="Sayılar nasıl hesaplanır">
        <P>
          <C>/n</C> prefix uzunluğu, 32 bitin ilk <C>n</C> tanesinin ağı tanımladığı anlamına
          gelir. Geri kalan her şey,{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> (CIDR) içinde
          anlatıldığı gibi buradan çıkar:
        </P>
        <List>
          <Item>
            <strong>Alt ağ maskesi</strong>: <C>n</C> adet bir bitinin ardından sıfırlar.{" "}
            <C>/20</C>, <C>255.255.240.0</C>&apos;dır.
          </Item>
          <Item>
            <strong>Wildcard maskesi</strong>: tüm bitleri ters çevrilmiş maske; <C>/20</C> için{" "}
            <C>0.0.15.255</C>. Cisco ACL&apos;leri ve OSPF network ifadeleri maske yerine bu
            biçimi alır.
          </Item>
          <Item>
            <strong>Ağ adresi</strong>: adres AND maske; böylece tüm host bitleri sıfır olur.
          </Item>
          <Item>
            <strong>Broadcast adresi</strong>: tüm host bitleri bire ayarlanmış ağ adresi.
          </Item>
          <Item>
            <strong>Toplam adres</strong>: <C>2^(32 - n)</C>. <strong>Kullanılabilir host</strong>{" "}
            bu sayının 2 eksiğidir, çünkü ağ ve broadcast adresleri host&apos;lara atanmaz.
          </Item>
        </List>
        <Table
          caption="Örnek alt ağ hesaplamaları"
          head={["Girdi", "Maske", "Ağ", "Broadcast", "Host aralığı", "Toplam / kullanılabilir"]}
          rows={prefixRows}
        />
        <P>
          Yazdığınız adresin ağ adresi olması gerekmez. <C>172.20.3.4/20</C>,{" "}
          <C>172.20.0.0/20</C> içindeki bir host&apos;tur ve araç bu bloğu raporlar.
        </P>
      </Section>

      <Section title="/31 ve /32 özeldir">
        <P>
          En küçük bloklarda iki adres çıkarmak anlamsızdır; bu yüzden araç onları
          router&apos;ların yaptığı gibi ele alır. Bir <C>/31</C>&apos;in iki adresi vardır ve
          ikisi de kullanılabilir:{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext>, broadcast adresine
          gerek olmayan noktadan noktaya bağlantılarda buna izin verir. Bir <C>/32</C>, loopback
          arayüzlerinde ve güvenlik duvarı kurallarında kullanılan tek host&apos;luk bir
          route&apos;tur. Her iki durumda da ilk host ağ adresi, son host ise broadcast
          adresidir.
        </P>
        <P>
          <C>/30</C>, klasik noktadan noktaya bloktur: dört adres, bunlardan ikisi kullanılabilir.
          Onun yerine <C>/31</C> kullanmak her bağlantıda alanın yarısını kazandırır.
        </P>
      </Section>

      <Section title="Adres sınıfı ve adres türü">
        <P>
          <strong>IP sınıfı</strong>, eski sınıflı şemaya göre ilk oktetten belirlenir: 128&apos;in
          altı A, 128 ile 191 arası B, 192 ile 223 arası C, 224 ile 239 arası D (multicast) ve
          240 ve üzeri E (ayrılmış). Yönlendirmede sınıfların yerini CIDR aldı; bu yüzden sınıf
          yalnızca eski bir sistemin varsayacağı varsayılan maskeyi söyler. Bir{" "}
          <C>10.1.2.3/16</C> ağı yine de Sınıf A olarak raporlanır.
        </P>
        <P>
          <strong>Adres türü</strong>, bloğun geri kalanına değil, girdiğiniz adrese bakar ve onu{" "}
          <Ext href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">
            IANA IPv4 özel amaçlı adres kaydına
          </Ext>{" "}
          ve multicast aralığına göre kontrol eder:
        </P>
        <Table
          caption="Hesaplayıcının tanıdığı adres türleri"
          head={["Gösterim", "Aralık", "Tanımlandığı yer"]}
          rows={[
            ["Bu ağ", <C key="r">0.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</Ext>],
            [<>Özel (<C>10.0.0.0/8</C>)</>, <C key="r">10.0.0.0 - 10.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</Ext>],
            ["Paylaşılan adres alanı (CGNAT)", <C key="r">100.64.0.0/10</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6598">RFC 6598</Ext>],
            ["Loopback", <C key="r">127.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</Ext>],
            ["Link-local", <C key="r">169.254.0.0/16</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</Ext>],
            [<>Özel (<C>172.16.0.0/12</C>)</>, <C key="r">172.16.0.0 - 172.31.255.255</C>, "RFC 1918"],
            ["IETF protokol atamaları", <C key="r">192.0.0.0/24</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6890">RFC 6890</Ext>],
            [<>Dokümantasyon (<C>192.0.2.0/24</C>)</>, "TEST-NET-1", <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5737">RFC 5737</Ext>],
            [<>Özel (<C>192.168.0.0/16</C>)</>, <C key="r">192.168.0.0 - 192.168.255.255</C>, "RFC 1918"],
            ["Performans testi", <C key="r">198.18.0.0/15</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc2544">RFC 2544</Ext>],
            [<>Dokümantasyon (<C>198.51.100.0/24</C>)</>, "TEST-NET-2", "RFC 5737"],
            [<>Dokümantasyon (<C>203.0.113.0/24</C>)</>, "TEST-NET-3", "RFC 5737"],
            ["Multicast", <C key="r">224.0.0.0 - 239.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5771">RFC 5771</Ext>],
            ["Ayrılmış", <C key="r">240.0.0.0 - 255.255.255.254</C>, "RFC 1112"],
            ["Sınırlı yayın", <C key="r">255.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc919">RFC 919</Ext>],
            ["Genel", "diğer her şey", ""],
          ]}
        />
        <P>
          Genel dışındaki her şey sıradan internet unicast alanı değildir. Örneğin{" "}
          <C>100.64.1.1</C>, operatörlerin NAT&apos;larının arkasında kullandığı aralık olan{" "}
          <C>Paylaşılan adres alanı (CGNAT)</C> olarak, <C>192.0.2.10</C>{" "}
          <C>Dokümantasyon (192.0.2.0/24)</C> olarak ve <C>0.0.0.0</C> da <C>Bu ağ</C> olarak
          gösterilir. Kayıtta küresel olarak erişilebilir diye listelenen AS112 blokları gibi
          birkaç küçük blok Genel olarak raporlanır.
        </P>
      </Section>

      <Section title="Girdi kuralları ve hatalar">
        <List>
          <Item>
            Yalnızca IPv4. <C>2001:db8::1</C> gibi bir IPv6 adresi{" "}
            <C>Geçersiz IP adresi formatı. Şu formatı kullanın: x.x.x.x</C> hatası verir;{" "}
            <C>/64</C> gibi bir prefix ile önce <C>CIDR 0 ile 32 arasında olmalıdır</C> hatasını
            alırsınız.
          </Item>
          <Item>
            Adresin, yalnızca ondalık rakamlarla yazılmış, 0 ile 255 arasında tam olarak dört
            okteti olmalıdır. <C>192.168.1/24</C>, <C>192.168.1.300</C> ve{" "}
            <C>192.168.1.1abc</C> aynı format hatasıyla reddedilir. Prefix de rakamlardan
            oluşmalıdır: <C>10.1.2.3/24abc</C>, <C>CIDR 0 ile 32 arasında olmalıdır</C> hatası
            verir.
          </Item>
          <Item>
            Baştaki sıfırlar ondalık olarak okunur: <C>010.000.000.001/8</C>,{" "}
            <C>10.0.0.1</C>&apos;dir. <C>inet_aton</C> gibi bazı sistem fonksiyonları baştaki
            sıfırı sekizlik olarak okur; bu yüzden yapılandırma dosyalarında sıfırla doldurmaktan
            kaçının.
          </Item>
          <Item>
            Boş bir alan <C>Lütfen bir IP adresi girin</C> hatası verir. <strong>Sıfırla</strong>{" "}
            iki alanı da ve sonucu temizler.
          </Item>
        </List>
        <P>
          Hesaplama, tarayıcınızda yapılan düz bit aritmetiğidir. Adres hiçbir yere gönderilmez;
          bu yüzden iç ağ aralıklarını güvenle yapıştırabilirsiniz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Bir başlangıç ve bitiş adresi için CIDR bloklarını listelemek ya da bir bloğu daha küçük
          alt ağlara bölmek için{" "}
          <ToolLink id="cidr-calculator" locale="tr">CIDR hesaplayıcıyı</ToolLink> kullanın. Tek
          bir okteti ya da bir maskeyi ikilik, ondalık ve hex arasında dönüştürmek için{" "}
          <ToolLink id="number-base" locale="tr">sayı tabanı dönüştürücüyü</ToolLink> kullanın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir IP'nin ağ adresini nasıl bulurum?",
      answer:
        "Alt ağ maskesini adrese bit düzeyinde AND ile uygulayın; bu, tüm host bitlerini sıfıra ayarlar. 172.20.3.4/20 için maske 255.255.240.0, ağ adresi ise 172.20.0.0'dır. Sonucu doğrudan almak için adresi ve prefix'i hesaplayıcıya girin.",
    },
    {
      question: "Bir /24'te kaç kullanılabilir host vardır?",
      answer:
        "Bir /24'te 256 adres vardır. Ağ adresi ve broadcast adresi ayrılmıştır; geriye 254 kullanılabilir host kalır, örneğin 192.168.1.0/24 içinde 192.168.1.1 ile 192.168.1.254 arası.",
    },
    {
      question: "Bir /31 neden 2 kullanılabilir host gösteriyor?",
      answer:
        "RFC 3021, ağ adresine ya da broadcast adresine gerek olmayan noktadan noktaya bağlantılarda /31 ağlarına izin verir; böylece iki adres de atanabilir. Hesaplayıcı /31 için bu kuralı izler ve bir /32'yi tek bir kullanılabilir host olarak ele alır.",
    },
    {
      question: "Wildcard maskesi nedir?",
      answer:
        "Tüm bitleri ters çevrilmiş alt ağ maskesidir: 0 bitleri eşleşmesi gereken kısmı, 1 bitleri ise değişebilen kısmı işaretler. Bir /24 için maske 255.255.255.0, wildcard maskesi ise 0.0.0.255'tir. Cisco erişim listeleri ve OSPF yapılandırması bunu kullanır.",
    },
    {
      question: "Hesaplayıcı IPv6'yı destekliyor mu?",
      answer:
        "Hayır. /0 ile /32 arasındaki prefix'lerle IPv4 adresleri üzerinde çalışır. Bir IPv6 adresi geçersiz format hatasıyla reddedilir.",
    },
  ],
};
