import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Unicode escape ve unescape: \\u, \\U, CSS ve HTML",
  features: [
    "Metni JavaScript \\uXXXX, Python \\u / \\U, CSS \\XXXX veya HTML &#x...; dizileri olarak escape'leme",
    "Aynı dört biçimi yeniden metne çözme",
    "Emoji ve U+FFFF üzerindeki diğer karakterler desteklenir, JavaScript'te surrogate çiftleri olarak",
    "ASCII dahil her karakteri escape'leme seçeneği",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Unicode metni escape'leyin veya escape'lerini çözün">
        <P>
          <strong>Kodla</strong> veya <strong>Çöz</strong>&apos;ü seçin, bir{" "}
          <strong>Escape biçimi</strong> (<strong>JavaScript</strong>, <strong>Python</strong>,{" "}
          <strong>CSS</strong> veya <strong>HTML</strong>) belirleyin, metninizi yapıştırın ve
          girdinin altındaki <strong>Kodla</strong> veya <strong>Çöz</strong> düğmesine basın.
          Biçim düğmelerinin altındaki satır, seçili biçimin sözdizimini gösterir. Sonuç, bir
          kopyalama düğmesiyle birlikte <strong>Escape&apos;lenmiş çıktı</strong> veya{" "}
          <strong>Çözümlenmiş metin</strong> alanında görünür.
        </P>
        <P>
          Kodlama sırasında yazdırılabilir ASCII karakterleri (boşluktan <C>~</C>&apos;ye, U+0020
          ile U+007E arası) olduğu gibi kalır; satır sonları ve sekmeler dahil geri kalan her şey
          escape&apos;lenir. Her karakteri escape&apos;lemek için{" "}
          <strong>Tüm karakterleri kodla (ASCII dahil)</strong> seçeneğini işaretleyin.
        </P>
        <Table
          caption="café 😀 metni ve ardından bir satır sonu, her biçimde escape'lenmiş hâliyle"
          head={["Biçim", "Escape'lenmiş çıktı"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          Tümünü kodla işaretliyken <C>Hi!</C>, JavaScript&apos;te{" "}
          <C>{"\\u0048\\u0069\\u0021"}</C>, CSS&apos;te <C>{"\\48 \\69 \\21 "}</C>, HTML&apos;de
          ise <C>{"&#x48;&#x69;&#x21;"}</C> olur.
        </P>
      </Section>

      <Section title="Dört biçim">
        <List>
          <Item>
            <strong>JavaScript</strong>: <C>{"\\u"}</C> ve tam olarak dört hex basamağı;{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              ECMAScript string literal&apos;larının
            </Ext>{" "}
            ve JSON string&apos;lerinin (
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>)
            sözdizimi. U+FFFF üzerindeki bir karakter dört basamağa sığmaz, bu yüzden UTF-16
            surrogate çifti olarak yazılır: 😀 (U+1F600), <C>{"\\ud83d\\ude00"}</C> olur.
          </Item>
          <Item>
            <strong>Python</strong>:{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              Python&apos;un escape dizilerinde
            </Ext>{" "}
            açıklandığı gibi, Temel Çok Dilli Düzlem için dört basamaklı <C>{"\\u"}</C>, onun
            üzerindekiler için sekiz basamaklı <C>{"\\U"}</C>. 😀, <C>{"\\U0001f600"}</C> olur.
          </Item>
          <Item>
            <strong>CSS</strong>:{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>
            &apos;e göre bir ters eğik çizgi ve bir ila altı hex basamağı, ardından escape&apos;i
            sonlandıran bir boşluk. Bu boşluk escape&apos;e aittir ve görüntülenmez. Bu yüzden{" "}
            <C>café 😀</C> için aracın çıktısında <C>{"\\e9"}</C> escape&apos;inden sonra iki
            boşluk gelir: biri escape&apos;i sonlandırır, diğeri metindeki boşluktur.
          </Item>
          <Item>
            <strong>HTML</strong>:{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              HTML standardında
            </Ext>{" "}
            tanımlandığı gibi onaltılık sayısal karakter referansı: <C>{"&#x"}</C>, kod noktası ve{" "}
            <C>;</C>.
          </Item>
        </List>
        <P>Dört biçimin hepsi kodlarken hex basamaklarını küçük harfle yazar, çözerken ise iki harf büyüklüğünü de kabul eder.</P>
      </Section>

      <Section title="Çözme neleri kabul eder?">
        <Table
          caption="Çözme örnekleri"
          head={["Biçim", "Escape'lenmiş girdi", "Çözümlenmiş metin"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          JavaScript girdisindeki surrogate çiftleri yeniden tek bir karakterde birleştirilir. HTML
          modu hem onaltılık (<C>{"&#x48;"}</C>) hem de ondalık (<C>{"&#105;"}</C>) referansları
          okur. Seçili biçimin tanımadığı her şey değiştirilmeden bırakılır:
        </P>
        <List>
          <Item>
            JavaScript&apos;in <C>{"\\u{1F600}"}</C> ve <C>{"\\x41"}</C> biçimleri ile{" "}
            <C>{"\\n"}</C> gibi escape&apos;ler.
          </Item>
          <Item>
            Python&apos;un <C>{"\\N{BULLET}"}</C> gibi adlandırılmış escape&apos;leri.
          </Item>
          <Item>
            <C>{"&amp;"}</C> veya <C>{"&eacute;"}</C> gibi adlandırılmış HTML entity&apos;leri;
            yaygın olanlar için{" "}
            <ToolLink id="html-encoder" locale="tr">
              HTML entity çözücüyü
            </ToolLink>{" "}
            kullanın.
          </Item>
        </List>
        <P>
          CSS escape&apos;i <C>{"\\110000"}</C> gibi U+10FFFF ötesinde bir kod noktasını belirten
          bir dizi çözülemez ve çıktı <C>Hata: Geçersiz girdi</C> gösterir.
        </P>
      </Section>

      <Section title="Tipik kullanımlar">
        <List>
          <Item>
            <strong>Görünmez karakterleri bulmak.</strong> Eşleşmeyi reddeden bir dizeyi kodlayın;
            sıfır genişlikli bir boşluk <C>{"\\u200b"}</C>, bölünemez bir boşluk ise{" "}
            <C>{"\\u00a0"}</C> olarak ortaya çıkar.
          </Item>
          <Item>
            <strong>Yalnızca ASCII içeren kaynak dosyalar.</strong> Bazı derleme araçları, Java
            properties dosyaları ve eski sistemler, ASCII dışı metnin <C>{"\\uXXXX"}</C>{" "}
            escape&apos;leri olarak yazılmasını gerektirir.
          </Item>
          <Item>
            <strong>CSS ikonları ve içerik.</strong> İkon fontları ve <C>content</C> özelliği
            karakterlere çoğu zaman kod noktasıyla başvurur, örneğin → için{" "}
            <C>{'content: "\\2192"'}</C>.
          </Item>
          <Item>
            <strong>Logları ve JSON&apos;u okumak.</strong> Serileştiriciler ASCII dışı metni
            çoğu zaman escape&apos;ler; orijinalini okumak için çözün.
          </Item>
        </List>
        <P>
          Kodlama yalnızca yazdırılabilir ASCII dışındaki karakterleri escape&apos;ler. Tırnakları
          veya ters eğik çizgileri escape&apos;lemez, bu yüzden çıktı tek başına eksiksiz bir
          string literal değildir; bunun için{" "}
          <ToolLink id="escape-unescape" locale="tr">
            escape ve unescape aracını
          </ToolLink>{" "}
          da kullanın.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Escape&apos;leme ve escape çözme tarayıcınızda çalışır. Araç ağ üzerinden hiçbir şey
          göndermez ve hiçbir şey saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Yüzde kodlamalı UTF-8 baytları için{" "}
            <ToolLink id="url-encoder" locale="tr">
              URL kodlayıcı
            </ToolLink>
            .
          </Item>
          <Item>
            Uluslararasılaştırılmış alan adları için{" "}
            <ToolLink id="punycode" locale="tr">
              Punycode dönüştürücü
            </ToolLink>
            .
          </Item>
          <Item>
            Bayt düzeyinde görünümler için{" "}
            <ToolLink id="hex-text" locale="tr">
              metinden hex&apos;e
            </ToolLink>{" "}
            ve{" "}
            <ToolLink id="binary-text" locale="tr">
              metinden ikiliye
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Metni \\u escape dizilerine nasıl dönüştürürüm?",
      answer:
        "Kodla'yı ve JavaScript biçimini seçin, metni yapıştırın ve Kodla'ya basın. Yazdırılabilir ASCII dışındaki karakterler \\uXXXX olur; örneğin é, \\u00e9 olur.",
    },
    {
      question: "Emoji JavaScript'te nasıl escape'lenir?",
      answer:
        "\\u tam olarak dört hex basamağı aldığı için iki \\u escape'inden oluşan bir UTF-16 surrogate çifti olarak. 😀 (U+1F600), \\ud83d\\ude00 olur. Python'da ise \\U0001f600'dür.",
    },
    {
      question: "\\u0048\\u0069'u nasıl çözerim?",
      answer:
        "Çöz'ü ve JavaScript ya da Python biçimini seçin, escape'lenmiş metni yapıştırın ve Çöz'e basın. \\u0048\\u0069, Hi olarak çözülür.",
    },
    {
      question: "CSS çıktısında neden her escape'ten sonra bir boşluk var?",
      answer:
        "CSS'te bir hex escape en fazla altı basamak uzunluğunda olabilir ve ardından gelen tek bir boşluk escape'i sonlandırır. Boşluk escape'in bir parçasıdır ve sayfada gösterilmez.",
    },
  ],
};
