import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/cidr-calculator-guide.test.tsx.

const prefixRows = [
  ["/8", "255.0.0.0", "16,777,216", "16,777,214"],
  ["/16", "255.255.0.0", "65,536", "65,534"],
  ["/20", "255.255.240.0", "4,096", "4,094"],
  ["/22", "255.255.252.0", "1,024", "1,022"],
  ["/24", "255.255.255.0", "256", "254"],
  ["/26", "255.255.255.192", "64", "62"],
  ["/28", "255.255.255.240", "16", "14"],
  ["/29", "255.255.255.248", "8", "6"],
  ["/30", "255.255.255.252", "4", "2"],
  ["/31", "255.255.255.254", "2", "2 (noktadan noktaya)"],
  ["/32", "255.255.255.255", "1", "1"],
].map(([prefix, mask, total, usable]) => [<C key="p">{prefix}</C>, <C key="m">{mask}</C>, total, usable]);

export const guide: ToolGuide = {
  heading: "CIDR hesaplayıcı: aralıklar, bloklar ve alt ağ bölme",
  features: [
    "Bir CIDR bloğunu ilk ve son adresine, alt ağ maskesine ve boyutuna dönüştürme",
    "Başlangıç ve bitiş IPv4 adresini en kısa CIDR blok listesine dönüştürme",
    "Bir CIDR bloğunu daha uzun önekli eşit alt ağlara bölme, sayfa başına 256 sonuç",
    "Her alt ağ için kullanılabilir host sayısı, /31 ve /32 dahil",
    "Yaygın önek boyutları için hızlı referans",
  ],
  body: (
    <>
      <Section title="Üç CIDR dönüşümü tek yerde">
        <P>Hesaplayıcıda birbirinden bağımsız üç panel vardır. Her birinin kendi düğmesi bulunur:</P>
        <List>
          <Item>
            <strong>CIDR&apos;den IP aralığına</strong>: <C>10.0.0.0/8</C> gibi bir blok girin ve{" "}
            <strong>Aralığa dönüştür</strong> düğmesine basın; <strong>Başlangıç IP</strong>,{" "}
            <strong>Bitiş IP</strong>, <strong>Alt ağ maskesi</strong> ve{" "}
            <strong>Toplam adres</strong> değerlerini alırsınız.
          </Item>
          <Item>
            <strong>IP aralığından CIDR&apos;ye</strong>: bir başlangıç ve bir bitiş adresi girip{" "}
            <strong>CIDR&apos;ye dönüştür</strong> düğmesine basın; bu aralığı tam olarak kapsayan
            blok listesini alırsınız.
          </Item>
          <Item>
            <strong>CIDR&apos;yi daha küçük alt ağlara böl</strong>: bir blok ve bir{" "}
            <strong>Yeni önek</strong> girip <strong>Alt ağı böl</strong> düğmesine basın; blok
            içindeki o boyuttaki tüm alt ağlar listelenir.
          </Item>
        </List>
        <P>
          Hangi panelden gelirse gelsin hatalar aracın üstündeki tek bir uyarı alanında görünür;{" "}
          <strong>Tümünü sıfırla</strong> ise üç paneli birden temizler. Her şey tarayıcınızda 32
          bitlik tamsayı aritmetiğiyle hesaplanır; hiçbir adres sayfadan dışarı çıkmaz.
        </P>
      </Section>

      <Section title="Kısaca CIDR gösterimi">
        <P>
          Bir CIDR bloğu, bir IPv4 adresi ve ardından gelen önek uzunluğundan oluşur:{" "}
          <C>192.168.1.0/24</C>, ilk 24 bitin sabit olduğunu ve son 8 bitin her değeri
          alabileceğini anlatır; bu da 2^8 = 256 adres eder. Biçim{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> içinde tanımlanır. Önek
          uzunluğu bir azaldıkça blok iki katına çıkar ve bir blok her zaman kendi boyutunun bir
          katında başlar.
        </P>
        <Table
          caption="Yaygın IPv4 önek boyutları"
          head={["Önek", "Alt ağ maskesi", "Adres", "Kullanılabilir host"]}
          rows={prefixRows}
        />
        <P>
          Araç bu tablonun kısa bir sürümünü <strong>Hızlı referans</strong> altında gösterir.
          Kullanılabilir host sayısı, toplamdan ağ ve yayın (broadcast) adresleri çıkarılarak
          bulunur. İki istisna vardır: <C>/31</C>, çünkü{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> noktadan noktaya
          bağlantılarda iki adresin de kullanılmasına izin verir, ve tek bir host olan <C>/32</C>.
        </P>
      </Section>

      <Section title="CIDR'den IP aralığına">
        <P>
          Adres kısmının bloğun başlangıcı olması gerekmez. Araç önce host bitlerini maskeler; bu
          yüzden bir host adresi girdiğinizde ait olduğu blok gösterilir:
        </P>
        <Pre label="Aralığa dönüştür">{`
192.168.1.77/26

Başlangıç IP     192.168.1.64
Bitiş IP         192.168.1.127
Alt ağ maskesi   255.255.255.192
Toplam adres     64
`}</Pre>
        <P>
          Eğik çizgi ve önek içermeyen bir girdi{" "}
          <C>Geçersiz CIDR gösterimi. Şu formatı kullanın: x.x.x.x/önek</C> hatasıyla
          reddedilir. Adres, düz ondalık rakamlarla yazılmış 0 ile 255 arasında dört oktetten
          oluşmalıdır; bu yüzden <C>192.168.1.1abc/24</C> de reddedilir. Önek ise 0 ile 32
          arasında olmalıdır.
        </P>
      </Section>

      <Section title="IP aralığından CIDR bloklarına">
        <P>
          Güvenlik duvarı kuralları, bulut güvenlik grupları ve izin listeleri çoğu zaman yalnızca
          CIDR bloğu kabul eder. Bir aralık ikinin kuvveti olan bir sınıra denk gelmiyorsa onu
          kapsamak için birkaç blok gerekir. Araç başlangıç adresinden ilerler ve her adımda bitiş
          adresini aşmadan sığan en büyük hizalı bloğu seçer:
        </P>
        <Pre label="CIDR'ye dönüştür: 10.0.0.5 - 10.0.0.20">{`
CIDR blokları (5)
10.0.0.5/32 (1 adres)
10.0.0.6/31 (2 adres)
10.0.0.8/29 (8 adres)
10.0.0.16/30 (4 adres)
10.0.0.20/32 (1 adres)
`}</Pre>
        <P>
          Beş blok toplamda <C>.5</C> ile <C>.20</C> arasındaki 16 adresi boşluk ve çakışma
          olmadan kapsar. Hizalı bir aralık tek bir bloğa iner: <C>192.168.0.0</C> ile{" "}
          <C>192.168.3.255</C> arası <C>192.168.0.0/22 (1,024 adres)</C> verir. Aralıklar adres
          alanının ortası dahil her sınırı aşabilir: <C>127.255.255.254</C> ile <C>128.0.0.1</C>{" "}
          arası <C>127.255.255.254/31</C> ve <C>128.0.0.0/31</C> verir; <C>0.0.0.0</C> ile{" "}
          <C>255.255.255.255</C> arasındaki tüm alan ise <C>0.0.0.0/0</C> bloğudur. Başlangıç
          adresi bitişten büyükse <C>Geçersiz IP aralığı</C>, alanlardan biri boş bırakılırsa{" "}
          <C>Lütfen hem başlangıç hem de bitiş IP adreslerini girin</C> hatası alırsınız.
        </P>
      </Section>

      <Section title="Bir bloğu alt ağlara bölmek">
        <P>
          Bir adres planı bölerek çıkarılır: bir VPC&apos;yi bölge başına alt ağlara, bir site
          bloğunu VLAN&apos;lara ayırmak gibi. <C>/p</C> önekinden <C>/n</C> önekine geçmek, her
          biri 2^(32 - n) adres içeren 2^(n - p) alt ağ üretir. Her satırda alt ağ, ilk ve son
          adresi ve kullanılabilir host sayısı yer alır:
        </P>
        <Pre label="Alt ağı böl: 10.0.0.0/16, /18 alt ağlarına">{`
Ortaya çıkan alt ağlar (4)
10.0.0.0/18    10.0.0.0 - 10.0.63.255 (16.382 kullanılabilir)
10.0.64.0/18   10.0.64.0 - 10.0.127.255 (16.382 kullanılabilir)
10.0.128.0/18  10.0.128.0 - 10.0.191.255 (16.382 kullanılabilir)
10.0.192.0/18  10.0.192.0 - 10.0.255.255 (16.382 kullanılabilir)
`}</Pre>
        <List>
          <Item>
            Yeni önek mevcut önekten uzun olmalıdır. Bir <C>/24</C> bloğunu <C>/24</C> alt ağlarına
            bölmek{" "}
            <C>Geçersiz CIDR veya önek. Yeni önek mevcut önekten büyük olmalıdır.</C>{" "}
            döndürür.
          </Item>
          <Item>
            <strong>Yeni önek</strong> boş bırakılırsa{" "}
            <C>Lütfen geçerli bir önek uzunluğu girin</C> hatası alırsınız.
          </Item>
          <Item>
            Bir host adresi önce ağına indirgenir: <C>10.0.0.77/24</C>, <C>/25</C> alt ağlarına
            bölündüğünde her biri 126 kullanılabilir adresli <C>10.0.0.0/25</C> ve{" "}
            <C>10.0.0.128/25</C> verir.
          </Item>
          <Item>
            <C>/31</C> alt ağlarına bölerken RFC 3021&apos;e uygun olarak alt ağ başına 2
            kullanılabilir adres sayılır.
          </Item>
          <Item>
            Büyük bölmeler sayfa başına 256 alt ağ olarak gösterilir. <C>10.0.0.0/8</C> bloğunu{" "}
            <C>/30</C> alt ağlarına bölmek <C>Ortaya çıkan alt ağlar (4,194,304)</C> verir ve{" "}
            <C>4,194,304 alt ağdan 1 ile 256 arası gösteriliyor</C> ile başlar; listede gezinmek için{" "}
            <strong>Önceki</strong>, <strong>Sonraki</strong> ya da <strong>Sayfa</strong> alanını
            (burada 1 ile 16.384 arası) kullanın. 16.384. sayfa <C>10.255.255.252/30</C> ile biter.
          </Item>
        </List>
        <P>
          Bulut sağlayıcıları ağ ve yayın adreslerinin yanı sıra her alt ağda bazı adresleri daha
          ayırır. Örneğin AWS{" "}
          <Ext href="https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html">
            her alt ağda beş adres ayırır
          </Ext>
          ; bu yüzden orada bir <C>/24</C> bloğunda 254 değil 251 kullanılabilir adres bulunur.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          Tek bir adresin wildcard maskesi, adres sınıfı, adres türü ve ikili görünümü için{" "}
          <ToolLink id="ip-calculator" locale="tr">
            IP adresi hesaplayıcısını
          </ToolLink>{" "}
          kullanın. Bir maskeyi ya da okteti ikili veya onaltılık olarak kontrol etmek için{" "}
          <ToolLink id="number-base" locale="tr">
            sayı tabanı dönüştürücüsünü
          </ToolLink>{" "}
          kullanın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir CIDR bloğunda kaç IP adresi vardır?",
      answer:
        "2 üzeri (32 eksi önek uzunluğu). Bir /24'te 256, bir /16'da 65.536, bir /8'de 16.777.216 adres vardır. Kullanılabilir host sayısı /31 ve /32 dışında bundan iki eksiktir.",
    },
    {
      question: "Bir IP aralığını CIDR'ye nasıl dönüştürürüm?",
      answer:
        "Başlangıç ve bitiş adresini IP aralığından CIDR'ye paneline girin ve CIDR'ye dönüştür düğmesine basın. Araç, aralığı tam olarak kapsayan en kısa hizalı blok listesini döndürür. 10.0.0.5 ile 10.0.0.20 arası için bu liste 10.0.0.5/32, 10.0.0.6/31, 10.0.0.8/29, 10.0.0.16/30 ve 10.0.0.20/32'dir.",
    },
    {
      question: "Bir /24 bloğunu daha küçük alt ağlara nasıl bölerim?",
      answer:
        "Daha uzun bir önek seçin: /25 128 adreslik 2 alt ağ, /26 64 adreslik 4 alt ağ, /27 ise 32 adreslik 8 alt ağ verir. Araçta 192.168.1.0/24 girip Yeni önek olarak 26 yazarsanız her biri 62 kullanılabilir host içeren 192.168.1.0/26, .64/26, .128/26 ve .192/26 alt ağlarını alırsınız.",
    },
    {
      question: "10.0.0.0/8 bloğunun ilk ve son IP adresi nedir?",
      answer:
        "İlk adres 10.0.0.0, son adres 10.255.255.255'tir; alt ağ maskesi 255.0.0.0'dır ve toplam 16.777.216 adres içerir.",
    },
  ],
};
