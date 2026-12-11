import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JavaScript biçimlendirici ve küçültücü",
  features: [
    "JavaScript, TypeScript ve JSX'i Prettier'ın varsayılan stiliyle biçimlendirme",
    "JavaScript'i Terser ile küçültme: yorumlar ve boşluklar kaldırılır, yerel adlar kısaltılır",
    "Dizeler, template literal'lar, yorumlar ve noktalı virgülsüz kod doğru şekilde işlenir",
    "Söz dizimi hataları satır ve sütun bilgisiyle bildirilir",
    "Sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="JavaScript'i biçimlendirin veya küçültün">
        <P>
          <strong>Biçimlendir</strong> veya <strong>Küçült</strong> seçeneğini belirleyin, kodu{" "}
          <strong>JavaScript / TypeScript girişi</strong> alanına yapıştırın ve{" "}
          <strong>Kodu biçimlendir</strong> ya da <strong>Kodu küçült</strong> düğmesine basın.
          Sonuç, kopyalama düğmesiyle birlikte <strong>Biçimlendirilmiş kod</strong> veya{" "}
          <strong>Küçültülmüş kod</strong> alanında görünür. Mod değiştirmek sonucu temizler,{" "}
          <strong>Sıfırla</strong> ise iki kutuyu da temizler.
        </P>
        <Pre label="Girdi">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="Biçimlendirilmiş kod">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="Küçültülmüş kod">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="Biçimlendir nasıl çalışır?">
        <P>
          Biçimlendir, kodu <Ext href="https://prettier.io/">Prettier</Ext> ile ayrıştırır ve
          Prettier&apos;ın varsayılan stiliyle yeniden yazdırır: 2 boşluklu girinti, çift tırnak,
          ifadelerin sonunda noktalı virgül, izin verilen yerlerde sondaki virgüller ve 80
          karakterde kaydırılan satırlar. Tek satıra sığan kod tek satırda kalır, daha uzun
          zincirler ise bölünür:
        </P>
        <Pre label="Biçimlendirilmiş kod">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="Biçimlendirilmiş kod">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          Kod ayrıştırıldığı için dizelerin, template literal&apos;ların ve düzenli ifadelerin
          içindeki metin, tırnak stili dışında asla değiştirilmez ve yorumlar yazdığınız yerde
          kalır. Noktalı virgülleri atlayan kod, bir JavaScript motorunun okuduğu şekilde okunur;
          bu yüzden biçimlendirilmiş sürüm noktalı virgülleri doğru yerlere ekler:
        </P>
        <Pre label="Girdi">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="Biçimlendirilmiş kod">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          TypeScript ve JSX de biçimlendirilir. TypeScript ayrıştırıcısı düz JavaScript&apos;i de
          okur; yalnızca Babel&apos;in bildiği söz dizimi (Flow tipleri veya pipeline operatörü
          gibi öneriler) için ise Babel devreye girer.
        </P>
        <Pre label="Biçimlendirilmiş kod">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="Küçült nasıl çalışır?">
        <P>
          Küçült, <Ext href="https://terser.org/">Terser</Ext>&apos;ı varsayılan ayarlarıyla
          çalıştırır. Yorumları ve boşlukları kaldırır, yerel değişkenleri ve parametreleri kısa
          adlarla yeniden adlandırır ve basit kodu daha kısa bir eşdeğeriyle yeniden yazar; örneğin
          bildirimleri birleştirir veya bir kez kullanılan bir sabiti yerinde açar. En üst düzeyde
          bildirilen adlar korunur, böylece diğer betikler onları çağırmaya devam edebilir.{" "}
          <C>{"/*!"}</C> ile başlayan veya <C>@license</C>, <C>@preserve</C> ya da{" "}
          <C>@copyright</C> içeren blok yorumları korunur.
        </P>
        <Pre label="Küçültülmüş kod">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          Dizeler ve noktalı virgül kuralları dikkate alınır; bu yüzden yukarıdaki URL&apos;li ve
          noktalı virgülleri eksik örnek, çalışan bir koda küçültülür:
        </P>
        <Pre label="Küçültülmüş kod">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          Küçült yalnızca JavaScript kabul eder. TypeScript tipleri orada bir söz dizimi hatasıdır;
          bu yüzden TypeScript&apos;i biçimlendirin ya da önce JavaScript&apos;e derleyin, ardından
          sonucu küçültün.
        </P>
      </Section>

      <Section title="Söz dizimi hataları">
        <P>
          Kod ayrıştırılamadığında hiçbir sonuç gösterilmez. Bunun yerine bir hata, sorunu ve
          satırını ve sütununu belirtir; örneğin <C>const x = ;</C> için Biçimlendir&apos;den{" "}
          <C>Expression expected. (1:11)</C> veya Küçült&apos;ten{" "}
          <C>Unexpected token: punc (;) (1:11)</C>.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Prettier ve Terser tarayıcınızda çalışır. Kod bir sunucuya gönderilmez, çalıştırılmaz ve
          saklanmaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="tr">
              JSON biçimlendirici
            </ToolLink>
            : JSON için; JSON&apos;u ayrıştırır ve doğrular.
          </Item>
          <Item>
            <ToolLink id="css-formatter" locale="tr">
              CSS biçimlendirici
            </ToolLink>{" "}
            ve{" "}
            <ToolLink id="html-formatter" locale="tr">
              HTML biçimlendirici
            </ToolLink>
            : sayfanın geri kalanı için.
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="tr">
              Diff görüntüleyici
            </ToolLink>
            : çıktıyı orijinal kodunuzla karşılaştırmak için.
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="tr">
              Regex test aracı
            </ToolLink>
            : kodunuzdaki düzenli ifadeler için.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Küçültülmüş JavaScript nasıl biçimlendirilir?",
      answer:
        "Biçimlendir'i seçin, kodu yapıştırın ve Kodu biçimlendir düğmesine basın. Prettier kodu ayrıştırır ve 2 boşluklu girinti, çift tırnak ve noktalı virgüllerle, satırları 80 karakterde kaydırarak yazdırır. Söz dizimi hataları satır ve sütunlarıyla bildirilir.",
    },
    {
      question: "JavaScript nasıl küçültülür?",
      answer:
        "Küçült'ü seçin, kodu yapıştırın ve Kodu küçült düğmesine basın. Terser yorumları ve boşlukları kaldırır, yerel adları kısaltır ve basit ifadeleri sıkıştırır. Dizeler ve noktalı virgülsüz kod doğru şekilde işlenir.",
    },
    {
      question: "Biçimlendirici TypeScript'i destekliyor mu?",
      answer:
        "Biçimlendir destekler: Prettier'ın JavaScript ve JSX'i de okuyan TypeScript ayrıştırıcısını kullanır. Küçült yalnızca JavaScript kabul eder; bu yüzden TypeScript'i küçültmeden önce JavaScript'e derleyin.",
    },
    {
      question: "Küçültme değişkenleri yeniden adlandırır mı?",
      answer:
        "Evet, yerel değişkenler ve parametreler kısa adlar alır. En üst düzeydeki adlar korunur; böylece diğer betiklerin kullandığı fonksiyonlar ve değişkenler çalışmaya devam eder.",
    },
  ],
};
