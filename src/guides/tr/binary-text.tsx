import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercase = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";

const toBits = (char: string) => char.charCodeAt(0).toString(2).padStart(8, "0");

const asciiRows = Array.from(uppercase, (upper, index) => {
  const lower = lowercase[index];
  const digit = digits[index];
  return [
    upper,
    <C key="upper">{toBits(upper)}</C>,
    lower,
    <C key="lower">{toBits(lower)}</C>,
    digit ?? "",
    digit ? <C key="digit">{toBits(digit)}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "İkili kod çözücü: ikiliyi metne, metni ikiliye dönüştürün",
  features: [
    "İkili değeri (8 bitlik gruplar) metne çözme",
    "Metni boşlukla ayrılmış 8 bitlik ikiliye kodlama",
    "Aksanlı harfler, CJK karakterleri ve emoji için UTF-8 desteği",
    "Çözerken boşluklar ve satır sonları isteğe bağlı",
    "Geçersiz rakamlar, eksik baytlar ve geçersiz UTF-8 için anlaşılır hatalar",
  ],
  body: (
    <>
      <Section title="İkiliyi çözün veya metni kodlayın">
        <P>
          Bir mod seçin, girdinizi yapıştırın ve düğmeye basın. <strong>Çöz</strong>, 0 ve 1&apos;lerden
          oluşan bir diziyi metne çevirir: <C>01001000 01101001</C>, <C>Hi</C> olur.{" "}
          <strong>Kodla</strong> ise ters yönde çalışır ve metninizin her baytını tek boşluklarla
          ayrılmış 8 ikili rakam olarak yazar.
        </P>
        <P>
          Çözme sırasında boşluklar, sekmeler ve satır sonları yok sayılır; bu yüzden{" "}
          <C>0100100001101001</C> ile birkaç satıra bölünmüş bir bit dökümü aynı şekilde çözülür.
          Metin UTF-8 olarak işlenir, yani yalnızca düz ASCII değil, aksanlı harfler, Çince,
          Japonca veya Korece karakterler ve emoji de her iki yönde dönüştürülür. Dönüştürme
          tarayıcınızda çalışır; araç girdinizi hiçbir yere göndermez ve saklamaz.
        </P>
      </Section>

      <Section title="İkiliden metne dönüştürme nasıl çalışır?">
        <P>
          Bilgisayarlar metni bayt olarak saklar ve bir bayt 8 bittir. Çözme üç adımdan oluşur:
          bitleri 8&apos;li gruplara ayırın, her grubu 0 ile 255 arasında bir sayı olarak okuyun,
          ardından bu bayt dizisini UTF-8 metin olarak çözün. Düz ASCII&apos;de her karakter tam
          olarak bir bayttır:
        </P>
        <Table
          caption="01001000 01101001 değerinin çözülmesi"
          head={["İkili", "Ondalık", "Hex", "Karakter"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          ASCII dışındaki karakterler UTF-8&apos;de iki ila dört bayt gerektirir. Her baytın ilk
          bitleri o baytın nereye ait olduğunu söyler: <C>0xxxxxxx</C> tek baytlık bir karakterdir;{" "}
          <C>110xxxxx</C>, <C>1110xxxx</C> ve <C>11110xxx</C> iki, üç veya dört baytlık bir
          karakteri başlatır; <C>10xxxxxx</C> ise bir devam baytını belirtir. Kodlayıcının,
          metninizdeki karakter sayısından daha fazla grup üretebilmesinin nedeni budur:
        </P>
        <Table
          caption="Birkaç karakterin UTF-8 baytları"
          head={["Karakter", "Kod noktası", "Bayt", "İkili"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı (Türkçe noktasız i)", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          Bayt düzeni{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629, bölüm 3</Ext>
          &apos;te tanımlanmıştır. Kodlama bunun tam tersidir: önce UTF-8 baytları elde edilir,
          sonra her bayt 8 ikili rakama tamamlanır.
        </P>
      </Section>

      <Section title="Karşılaşabileceğiniz hatalar">
        <P>Girdi metin olamıyorsa kod çözücü tahmin yürütmek yerine bir mesajla durur:</P>
        <List>
          <Item>
            <strong>Geçersiz ikili dizi. Yalnızca 0 ve 1&apos;e izin verilir.</strong> Girdide 0,
            1 veya boşluk dışında bir şey var; örneğin bir <C>2</C>, sıfır yerine yazılmış bir{" "}
            <C>O</C> ya da baytlar arasında bir virgül. Boş bir girdi de aynı mesajı verir.
          </Item>
          <Item>
            <strong>İkili dizi uzunluğu 8&apos;in katı olmalıdır.</strong> Bit sayısı tam baytlara
            bölünmüyor. Bunun olağan nedeni, baştaki bir sıfırın düşmesidir:{" "}
            <C>1001000 01101001</C> yalnızca 15 bittir, çünkü <C>H</C> ilk <C>0</C>&apos;ını
            kaybetmiştir. Her grubu yeniden 8 rakama tamamlayın.
          </Item>
          <Item>
            <strong>Bu baytlar geçerli bir UTF-8 metni değil.</strong> Bitler tam baytlar
            oluşturuyor, ancak UTF-8 olarak çözülmüyor; örneğin tek başına bir{" "}
            <C>11101001</C> (arkasından hiçbir şey gelmeyen üç baytlık bir başlangıç baytı),{" "}
            <C>10000000</C> gibi yersiz bir devam baytı veya yarıda kesilmiş bir emoji. Eksik ya da
            fazla bir bayt olup olmadığını kontrol edin.
          </Item>
        </List>
      </Section>

      <Section title="ASCII ikili tablosu (A-Z, a-z, 0-9)">
        <P>
          Büyük harfler <C>010</C> ile, küçük harfler <C>011</C> ile, rakamlar ise <C>0011</C> ve
          ardından dört bitlik rakamın kendisiyle başlar. Büyük ve küçük harf arasındaki fark tek
          bir bittir (değeri 32).
        </P>
        <Table
          caption="A-Z, a-z ve 0-9 için ikili kodlar"
          head={["Karakter", "İkili", "Karakter", "İkili", "Rakam", "İkili"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="İlgili kodlamalar">
        <P>
          Aynı baytlar başka gösterimlerle de yazılabilir. Bayt başına iki hex rakamı için{" "}
          <ToolLink id="hex-text" locale="tr">
            hex&apos;ten metne dönüştürücüyü
          </ToolLink>
          , metin açısından güvenli ve kompakt aktarım için{" "}
          <ToolLink id="base64-text" locale="tr">
            Base64 kodlayıcı ve çözücüyü
          </ToolLink>{" "}
          kullanın. Bitler metin değil de bir sayıysa, sayı tabanı dönüştürücüyle{" "}
          <ToolLink id="number-base" locale="tr">
            ikili sayıları ondalık veya hex&apos;e dönüştürün
          </ToolLink>
          . Bitler yerine nokta ve çizgiler için{" "}
          <ToolLink id="morse-code" locale="tr">
            Mors kodu çeviricisini
          </ToolLink>{" "}
          deneyin.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "İkiliyi metne nasıl dönüştürürüm?",
      answer:
        "Çöz'ü seçin, bitleri yapıştırın ve Çöz'e basın. Araç boşlukları kaldırır, bitleri 8 bitlik baytlara ayırır ve bunları UTF-8 olarak çözer; böylece 01001000 01101001, Hi olur.",
    },
    {
      question: "01001000 01101001 ne anlama gelir?",
      answer:
        "Hi kelimesidir. 01001000, H'nin ASCII kodu olan 72'dir; 01101001 ise i'nin kodu olan 105'tir.",
    },
    {
      question: "İkili değer neden 8 bitin katı olmalı?",
      answer:
        "Metin bayt olarak saklanır ve her bayt 8 bittir, bu yüzden kod çözücünün tam baytlara ihtiyacı vardır. Sayı tutmuyorsa genellikle bir grup baştaki sıfırını kaybetmiştir: onu yeniden 8 rakama tamamlayın.",
    },
    {
      question: "Metni ikiliye nasıl dönüştürürüm?",
      answer:
        "Kodla'yı seçin, metni yazın veya yapıştırın ve Kodla'ya basın. Her UTF-8 baytı bir boşlukla ayrılmış 8 ikili rakam olarak yazılır; böylece A, 01000001 olur.",
    },
    {
      question: "İkiliden metne dönüştürme UTF-8 karakterleriyle çalışır mı?",
      answer:
        "Evet. Kodlama UTF-8 kullanır, bu yüzden é 11000011 10101001 olur, 中 ise üç bayta dönüşür; çözme de UTF-8'i geri okur. Geçerli UTF-8 olmayan baytlar bozuk metin yerine bir hata üretir.",
    },
  ],
};
