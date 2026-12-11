import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "Metinden ASCII art üretici",
  features: [
    "Siz yazarken metni ASCII art banner'larına dönüştürür",
    "10 FIGlet yazı tipi: Standard, Banner, Doom, Big, Slant, Small, Script, Mini, Block ve Lean",
    "Koda, README dosyalarına ve terminallere kopyalanacak düz metin çıktısı",
    "Koyu önizleme paneli",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Metinden ASCII art oluşturun">
        <P>
          <strong>Metin girişi</strong> alanına bir kelime ya da kısa bir satır yazın ve{" "}
          <strong>Yazı tipi stili</strong> altından bir yazı tipi seçin. Siz yazdıkça çizim, kopyalama
          düğmesi olan <strong>ASCII sanat çıktısı</strong> alanında görünür; ayrıca koyu arka plan
          üzerinde açık renk metin gösteren bir <strong>Önizleme</strong> panelinde, kabaca terminalde
          göründüğü haliyle tekrar yer alır. <strong>Sıfırla</strong> metni temizler ve Standard yazı
          tipine geri döner.
        </P>
        <P>
          Çıktı, <C>_</C>, <C>|</C>, <C>/</C> ve <C>#</C> gibi sıradan klavye karakterlerinden
          oluşan düz metindir; bu yüzden eş aralıklı (monospace) yazı tipi kullanan her yere
          yapıştırılabilir. İşte Standard yazı tipinde, bir JavaScript yorumuna yapıştırılmış{" "}
          <C>Hi</C>:
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>Aynı kelime Small ve Mini yazı tiplerinde, shell yorumu olarak:</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="Yazı tipleri">
        <P>
          Çizimi, 1991&apos;den beri metin banner&apos;ları üreten program olan{" "}
          <Ext href="http://www.figlet.org/">FIGlet</Ext>&apos;in JavaScript portu{" "}
          <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext> yapar. Her yazı tipi, her
          karakteri küçük bir satır bloğu olarak tanımlayan ve komşu harflerin nasıl üst üste
          binebileceğine dair kurallar içeren bir FIGlet font dosyasıdır. Araç, her yazı tipinin
          kendi varsayılan aralığını kullanır.
        </P>
        <Table
          caption="On yazı tipi ve çıktılarının yüksekliği"
          head={["Yazı tipi", "Görünüm", "Hi için satır sayısı"]}
          rows={[
            ["Standard", "| ve _ ile çizilen klasik FIGlet görünümü", "6"],
            ["Small", "Standard'ın kompakt bir sürümü", "5"],
            ["Mini", "İki satırlık çizgiler, buradaki en küçük yazı tipi", "4"],
            ["Big", "Standard'ın daha uzun bir sürümü", "8"],
            ["Doom", "Big gibi uzun harfler, açılı köşelerle", "8"],
            ["Slant", "/ ve _ ile çizilen, sağa yatık italik harfler", "6"],
            ["Banner", "# karakterleriyle çizilen harfler", "8"],
            ["Block", "_| çizgileriyle çizilen harfler", "8"],
            ["Lean", "_/ çizgileriyle çizilen eğik harfler", "8"],
            ["Script", "İnce, el yazısı tarzı harfler", "7"],
          ]}
        />
        <P>
          Satır sayılarına, bazı yazı tiplerinin harflerin üstüne veya altına eklediği boş dolgu
          satırları da dahildir. Her yazı tipi düz metinden daha geniştir; bu yüzden uzun metni 80
          sütunda satır kaydıran bir terminale yapıştırmadan önce genişliğini kontrol edin.
        </P>
      </Section>

      <Section title="Çizilmeyen karakterler">
        <P>
          FIGlet yazı tipleri yazdırılabilir ASCII karakterlerini kapsar, bazıları birkaç aksanlı
          harf de ekler. Bir yazı tipinin tanımlamadığı karakterler hata verilmeden atlanır:
        </P>
        <List>
          <Item>
            Emojiler kaybolur: <C>Hello 😀 World</C> içinde yalnızca iki kelime ve emojinin
            etrafındaki boşluklar çizilir.
          </Item>
          <Item>
            Standard yazı tipindeki <C>€</C> gibi ASCII dışındaki semboller, tek girdi olduklarında
            hiç çıktı üretmez.
          </Item>
          <Item>Kiril, Yunan veya Çin alfabesi gibi Latin dışı yazı sistemleri çizilmez.</Item>
        </List>
        <P>
          Çizimin her satırının hizalanması için ayrıca eş aralıklı bir yazı tipi gerekir. Çoğu
          sohbet uygulaması ve kelime işlemci gibi orantılı yazı tiplerinde harfler dağılır. Çizimi
          bir README&apos;ye, bir issue&apos;ya veya bir sohbete yapıştırırken bir kod bloğuna
          (Markdown&apos;da üç backtick) alın.
        </P>
      </Section>

      <Section title="ASCII banner'ların kullanıldığı yerler">
        <List>
          <Item>
            <strong>CLI araçları ve sunucular</strong> açılışta ad ve sürümle birlikte bir banner
            yazdırır.
          </Item>
          <Item>
            <strong>Kaynak dosyalar</strong> bunları uzun yapılandırma dosyalarında bölüm başlığı
            olarak veya bir kontratın ya da betiğin en üstünde imza olarak kullanır.
          </Item>
          <Item>
            <strong>README dosyaları</strong> bunları görsel gerektirmeyen bir metin logosu olarak
            kullanır.
          </Item>
          <Item>
            <strong>Loglar</strong> bunları bir deploy&apos;un veya test koşusunun başlangıcını
            işaretlemek için kullanır; böylece kaydırırken kolayca bulunur.
          </Item>
        </List>
        <P>
          Çizim, sayfaya gömülü yazı tipleriyle tarayıcınızda yapılır; metin hiçbir yere
          gönderilmez.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Karakter kodlarına bakmak için{" "}
            <ToolLink id="ascii-table" locale="tr">
              ASCII tablosu
            </ToolLink>
            .
          </Item>
          <Item>
            README&apos;nin geri kalanını banner&apos;ınızın etrafında oluşturmak için{" "}
            <ToolLink id="readme-generator" locale="tr">
              README üretici
            </ToolLink>
            .
          </Item>
          <Item>
            Metni yazmanın başka yolları için{" "}
            <ToolLink id="morse-code" locale="tr">
              Mors kodu çevirici
            </ToolLink>{" "}
            ve{" "}
            <ToolLink id="binary-text" locale="tr">
              ikili metin dönüştürücü
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Metinden nasıl ASCII art oluştururum?",
      answer:
        "Metninizi yazın, 10 yazı tipinden birini seçin ve sonucu ASCII sanat çıktısı alanından kopyalayın. Çizim siz yazdıkça güncellenir.",
    },
    {
      question: "FIGlet nedir?",
      answer:
        "FIGlet, font dosyaları kullanarak sıradan karakterlerden büyük harfler çizen, 1991'den kalma bir programdır. Bu araç, JavaScript portu olan figlet.js'i 10 gömülü FIGlet yazı tipiyle kullanır.",
    },
    {
      question: "Neden bazı karakterler görünmüyor?",
      answer:
        "FIGlet yazı tipleri yalnızca yazdırılabilir ASCII karakterlerini ve birkaç ek harfi tanımlar. Emojiler, ASCII dışındaki çoğu sembol ve Latin dışı yazı sistemleri hata verilmeden atlanır.",
    },
    {
      question: "ASCII art'ım yapıştırdıktan sonra neden bozuk görünüyor?",
      answer:
        "ASCII art eş aralıklı bir yazı tipi gerektirir. Bir kod bloğuna veya terminale yapıştırın; orantılı yazı tiplerinde sütunlar artık hizalanmaz.",
    },
  ],
};
