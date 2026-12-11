import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Sayı tabanı dönüştürücü: ondalık, ikilik, sekizlik ve onaltılık",
  features: [
    "Ondalık, ikilik, sekizlik ve onaltılık arasında dönüştürme",
    "Canlı dönüştürme: dört alandan herhangi birini düzenleyin",
    "Her boyuttaki tam sayı için kesin sonuçlar",
    "Her tabanda negatif sayılar",
    "Tahmin yürütmek yerine geçersiz basamakları işaretler",
    "Büyük harfli onaltılık çıktı",
    "Her değeri tek tıklamayla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir sayıyı tabanlar arasında dönüştürün">
        <P>
          Aracın birbirine bağlı dört alanı vardır: <strong>Ondalık (taban 10)</strong>,{" "}
          <strong>İkilik (taban 2)</strong>, <strong>Sekizlik (taban 8)</strong> ve{" "}
          <strong>Onaltılık (taban 16)</strong>. Herhangi birine yazın, diğer üçü siz yazarken
          güncellenir; dönüştür düğmesi yoktur. Her alanın bir kopyalama düğmesi vardır ve{" "}
          <strong>Sıfırla</strong> dördünü de <C>0</C>&apos;a geri getirir. Bir alanı temizlemek de
          aynı şeyi yapar.
        </P>
        <Table
          caption="Örnek dönüştürmeler"
          head={["Ondalık", "İkilik", "Sekizlik", "Onaltılık"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          Onaltılık çıktı büyük harflidir. Yazdığınız alan metninizi yazdığınız gibi tutar; bu
          yüzden <C>ff</C> küçük harf kalırken ondalık alan <C>255</C> gösterir. Her alan kendi
          olağan önekini büyük veya küçük harfle kabul eder: ikilik için <C>0b</C>, sekizlik için{" "}
          <C>0o</C> ve hex için <C>0x</C>. İkilik <C>0b1010</C>, <C>10</C>; sekizlik{" "}
          <C>0o755</C>, <C>493</C>; hex <C>0x1F</C> ise <C>31</C> verir.
        </P>
      </Section>

      <Section title="Konumsal tabanlar nasıl çalışır?">
        <P>
          Konumsal bir sistemde her basamak, sağdan 0&apos;dan başlayarak sayılan konumunun
          kuvvetine yükseltilmiş tabanla çarpılır. Aynı değer her tabanda farklı okunur:
        </P>
        <Pre label="Her tabanda 1000">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          Bir hex basamağı tam olarak dört bit, bir sekizlik basamak ise üç bittir; bu yüzden hex,
          baytları, adresleri ve renkleri yazmanın olağan yoludur, sekizlik ise <C>755</C> gibi
          Unix dosya izinlerinde yaşamaya devam eder. Araç basamakları tek tek bir JavaScript{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>
          &apos;ine okur ve sonucu <C>BigInt.prototype.toString(radix)</C> ile yazar.
        </P>
      </Section>

      <Section title="Büyük sayılar kesin kalır">
        <P>
          Değerler kayan noktalı sayılar değil büyük tam sayılar olduğu için{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>{" "}
          (2<sup>53</sup> - 1) aşıldığında bile üst sınır ve yuvarlama yoktur:
        </P>
        <List>
          <Item>
            Ondalık <C>9007199254740993</C>, hex <C>20000000000001</C>&apos;e dönüşür.
          </Item>
          <Item>
            En büyük 64 bitlik işaretsiz değer olan hex <C>ffffffffffffffff</C>, ondalık{" "}
            <C>18446744073709551615</C> verir.
          </Item>
          <Item>
            En büyük <C>uint256</C> olan altmış dört <C>F</C> basamağı, ondalık{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            verir.
          </Item>
        </List>
        <P>
          Bu da aracı 64 bitlik ID&apos;ler, <C>uint256</C> değerleri, hash&apos;ler ve sayı
          olarak yazılmış özel anahtarlar için güvenli kılar. Ondalıklı token miktarları için{" "}
          <ToolLink id="eth-unit-converter" locale="tr">
            ETH birim dönüştürücü
          </ToolLink>{" "}
          birim ölçeklemesini halleder.
        </P>
      </Section>

      <Section title="Negatif sayılar">
        <P>
          Her alan baştaki tek bir eksi işaretini kabul eder ve sonuç dört tabanın hepsinde işareti
          korur. Ondalık <C>-255</C>, ikilik <C>-11111111</C>, sekizlik <C>-377</C> ve hex{" "}
          <C>-FF</C> gösterir; ikilik <C>-101</C> ise <C>-5</C> gösterir. Eksi işareti,{" "}
          <C>-0x1F</C>&apos;te olduğu gibi önekten önce gelir. Araç ikiye tümleyen bit desenini
          değil, işaretli değerleri gösterir.
        </P>
      </Section>

      <Section title="Geçersiz girdi">
        <P>
          Her karakter alanın tabanına ait bir basamak olmalıdır. Olmadığında araç, o karakteri
          alanın altında belirtir, diğer üç alanı temizler ve düzeltebilmeniz için metninizi
          korur:
        </P>
        <Table
          caption="Geçersiz girdi mesajları"
          head={["Alan", "Yazdığınız", "Mesaj"]}
          rows={[
            ["Ondalık", <C key="i">12abc</C>, <C key="m">“a”, 10 tabanında geçerli bir basamak değil</C>],
            ["Ondalık", <C key="i">3.9</C>, <C key="m">“.”, 10 tabanında geçerli bir basamak değil</C>],
            ["Ondalık", <C key="i">1e3</C>, <C key="m">“e”, 10 tabanında geçerli bir basamak değil</C>],
            ["İkilik", <C key="i">1012</C>, <C key="m">“2”, 2 tabanında geçerli bir basamak değil</C>],
            ["Onaltılık", <C key="i">1G</C>, <C key="m">“G”, 16 tabanında geçerli bir basamak değil</C>],
          ]}
        />
        <P>
          Kesirler ve bilimsel gösterim desteklenmez; bu yüzden <C>3.9</C> ve <C>1e3</C>,{" "}
          <C>3</C> veya <C>1</C> olarak okunmak yerine reddedilir. Yalnızca bir eksi işareti veya{" "}
          <C>0x</C> gibi bir önek yazdığınız sürece araç hata vermeden basamakları bekler.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Her dönüştürme tarayıcınızda çalışır. Araç ağ üzerinden hiçbir şey göndermez ve hiçbir
          şey saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Metni hex veya ikili baytlarına{" "}
            <ToolLink id="hex-text" locale="tr">
              hex&apos;ten metne
            </ToolLink>{" "}
            ve{" "}
            <ToolLink id="binary-text" locale="tr">
              ikiliden metne
            </ToolLink>{" "}
            araçlarıyla dönüştürün.
          </Item>
          <Item>
            <C>755</C> gibi sekizlik dosya modlarını{" "}
            <ToolLink id="chmod-calculator" locale="tr">
              chmod hesaplayıcı
            </ToolLink>{" "}
            ile hesaplayın.
          </Item>
          <Item>
            Bir hex rengi{" "}
            <ToolLink id="color-converter" locale="tr">
              renk dönüştürücü
            </ToolLink>{" "}
            ile RGB ve HSL&apos;ye dönüştürün.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ondalığı onaltılığa nasıl dönüştürürüm?",
      answer:
        "Sayıyı Ondalık (taban 10) alanına yazın. Onaltılık (taban 16) alanı siz yazarken büyük harflerle güncellenir: 255, FF; 1000 ise 3E8 olur.",
    },
    {
      question: "0x önekli bir hex değeri yapıştırabilir miyim?",
      answer:
        "Evet. Onaltılık alanda 0x1F, 31 olarak okunur. İkilik alan 0b'yi, sekizlik alan da 0o'yu aynı şekilde kabul eder. Önek yazdığınız alanda kalır, diğer alanlar ise dönüştürülmüş değeri gösterir.",
    },
    {
      question: "Çok büyük sayıları işleyebilir mi?",
      answer:
        "Evet. Dönüştürme BigInt kullanır, bu yüzden boyut sınırı ve yuvarlama yoktur: hex ffffffffffffffff tam olarak 18446744073709551615 verir ve 256 bitlik değerler de kesin olarak dönüştürülür.",
    },
    {
      question: "Dönüştürücü negatif sayıları veya kesirleri destekliyor mu?",
      answer:
        "Negatif sayılar her alanda desteklenir: baştaki bir eksi işareti tüm tabanlarda işaretli bir sonuç verir; bu yüzden ondalık -255, hex -FF olur, ikilik -101 ise -5 olur. İkiye tümleyen üretmez. Kesirler desteklenmez ve 3.9 geçersiz bir basamak olarak bildirilir.",
    },
  ],
};
