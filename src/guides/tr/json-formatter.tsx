import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Çevrimiçi JSON biçimlendirici ve doğrulayıcı",
  features: [
    "JSON'u 2 boşluk girintiyle okunaklı biçimde yazdırma",
    "JSON'u tek satıra küçültme",
    "JSON'u doğrulama ve ayrıştırıcının hata mesajını gösterme",
    "Sayılar, dize kaçış dizileri ve anahtar sırası tam yazıldığı gibi korunur",
    "Sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="JSON'u biçimlendirin, küçültün ya da doğrulayın">
        <P>
          JSON&apos;u <strong>JSON girişi</strong> alanına yapıştırın ve her seviye için 2 boşluk
          girintiyle düzenlemek için <strong>Biçimlendir (düzgün)</strong>, fazladan boşluk
          olmadan tek satıra indirmek için <strong>Küçült</strong> düğmesine basın. İki düğme de
          önce doğrulama yapar. Geçerli girdi <strong>Geçerli JSON</strong> ifadesini ve sonucu bir
          kopyalama düğmesiyle gösterir. Geçersiz girdi ise <strong>Geçersiz JSON:</strong>{" "}
          ifadesini ve ardından tarayıcınızın kendi ayrıştırıcı mesajını gösterir; böylece neyin
          nerede bozulduğunu bilirsiniz.
        </P>
        <P>
          Doğrulama, JSON standardına (
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>) uyan, tarayıcının
          yerleşik <C>JSON.parse</C> fonksiyonuyla yapılır. Çıktı ise ayrıştırılmış değerlerden
          değil, özgün metninizden üretilir; bu yüzden sayılar, <C>é</C> gibi dize kaçış
          dizileri ve anahtar sırası tam yazdığınız gibi çıkar. Bu, büyük tamsayılar için
          önemlidir: ayrıştırıp yeniden dizeye çevirmek <C>9007199254740993</C> değerini{" "}
          <C>9007199254740992</C> yapardı.
        </P>
        <Pre label="Biçimlendir (düzgün)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="Yaygın JSON hataları ve çözümleri">
        <P>
          Geçersiz JSON&apos;un çoğu, JavaScript nesne sözdizimiyle yazmaktan ya da bir kelime
          işlemciden geçmiş metinden kaynaklanır. Aşağıdaki mesajlar, Chromium tabanlı
          tarayıcıların ve Node.js&apos;in (ikisi de V8 motorunu kullanır) her örnek için
          yazdırdığı mesajlardır. Firefox ve Safari bunları farklı ifade eder ve ifadeler tarayıcı
          sürümleri arasında değişebilir, ama neden aynıdır.
        </P>
        <Table
          caption="Yaygın JSON hataları, V8 mesajı ve çözümü"
          head={["Sorun", "Geçersiz girdi", "Mesaj (Chromium, Node.js)", "Çözüm"]}
          rows={[
            [
              "Sondaki virgül",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "Son öğeden sonraki virgülü silin",
            ],
            [
              "Tek tırnak",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Anahtarlar ve dizeler için çift tırnak kullanın",
            ],
            [
              "Tırnaksız anahtar",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Her anahtarı tırnak içine alın: \"name\"",
            ],
            [
              "Yorum",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "// ve /* */ yorumlarını kaldırın; JSON'da yorum yoktur",
            ],
            [
              "NaN ya da undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "null, bir sayı ya da bir dize kullanın",
            ],
            [
              "Akıllı tırnaklar",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Kıvrık tırnakları düz çift tırnakla değiştirin",
            ],
            [
              "Eksik virgül",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Üyeler arasına virgül ekleyin",
            ],
            [
              "Yarıda kesilmiş girdi",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "Kapanış parantezleri dahil yanıtın tamamını kopyalayın",
            ],
            [
              "Fazladan kapanış süslü parantezi",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "En üst düzey değerden sonra gelenleri kaldırın",
            ],
          ]}
        />
        <P>
          <strong>Konumu okumak.</strong> Konum (position) sıfırdan başlayan bir karakter
          indeksidir; satır ve sütun ise 1&apos;den sayılır. Yani 29. konum 30. karakterdir.
          Editörünüzde oraya gidin ve hemen öncesine bakın: örneğin sondaki bir virgül, onu izleyen
          kapanış süslü parantezinde raporlanır. Chrome ve Node.js&apos;in eski sürümleri{" "}
          <C>{"Unexpected token } in JSON at position 29"}</C> gibi daha kısa bir biçim
          kullanıyordu.
        </P>
        <P>
          <strong>Görünmez karakterler.</strong> Bayt sırası işaretiyle (BOM) kaydedilmiş bir
          dosya, görünmez U+FEFF karakteriyle başlar; <C>JSON.parse</C> bunu{" "}
          <C>Unexpected token</C> ve hiçbir şey göstermiyor gibi duran bir tırnakla reddeder. İlk
          karakteri silin ya da dosyayı BOM olmadan UTF-8 olarak yeniden kaydedin.
        </P>
      </Section>

      <Section title="Okunaklı yazdırma ve küçültme">
        <P>
          Okunaklı yazdırma insanlar içindir: bir API yanıtını incelemek, bir yapılandırmayı okumak
          ya da başkalarının diff alacağı bir dosyayı commit etmek gibi. Küçültme makineler
          içindir: dizelerin dışındaki her boşluğu ve satır sonunu kaldırır; bu da payload&apos;ları,
          fixture&apos;ları ve ortam değişkenlerini küçültür ve bir değeri tek satırda tutar.
          Yukarıdaki örnek küçültülmüş haliyle 83, okunaklı haliyle 113 karakterdir; aynı veri
          için yaklaşık %36 daha fazla. Fark iç içe geçme arttıkça büyür, çünkü her seviye, içindeki
          her satıra iki boşluk ekler.
        </P>
        <P>
          İki işlem de yalnızca token&apos;lar arasındaki boşlukları değiştirir. Değerler,
          anahtar sırası ve yinelenen anahtarlar olduğu gibi kalır; anahtar sıralama yapılmaz.
        </P>
      </Section>

      <Section title="API yanıtlarıyla çalışmak">
        <List ordered>
          <Item>
            Tarayıcınızın geliştirici araçlarında Network sekmesini açın, isteği seçin ve yanıtını
            kopyalayın.
          </Item>
          <Item>
            Buraya yapıştırın ve okumak ya da neden ayrıştırılamadığını görmek için Biçimlendir
            (düzgün) düğmesine basın.
          </Item>
          <Item>
            İhtiyacınız olan alanı çekip çıkarmak için{" "}
            <ToolLink id="json-path" locale="tr">
              JSON&apos;u bir path ile sorgulayın
            </ToolLink>{" "}
            ya da bir nesne dizisini{" "}
            <ToolLink id="json-to-table" locale="tr">
              JSON&apos;dan tabloya
            </ToolLink>{" "}
            aracıyla ızgara olarak görüntüleyin.
          </Item>
          <Item>
            Başka bir sistem başka bir biçime ihtiyaç duyduğunda{" "}
            <ToolLink id="json-yaml" locale="tr">
              JSON&apos;dan YAML&apos;a
            </ToolLink>{" "}
            ya da{" "}
            <ToolLink id="csv-json" locale="tr">
              CSV&apos;den JSON&apos;a
            </ToolLink>{" "}
            ile dönüştürün.
          </Item>
          <Item>
            İki yanıt arasında neyin değiştiğini görmek için ikisini de biçimlendirin, ardından{" "}
            <ToolLink id="text-comparer" locale="tr">
              iki JSON belgesini karşılaştırın
            </ToolLink>
            . Önce biçimlendirmek ikisine de aynı düzeni verir; böylece yalnızca gerçek
            değişiklikler görünür.
          </Item>
        </List>
        <P>
          Bunun yerine XML ile mi çalışıyorsunuz?{" "}
          <ToolLink id="xml-formatter" locale="tr">
            XML biçimlendirici
          </ToolLink>{" "}
          XML&apos;i girintiler ve iyi biçimli (well-formed) olup olmadığını kontrol eder.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Biçimlendirme ve doğrulama, yerleşik JSON ayrıştırıcısıyla tarayıcınızda çalışır. Araç
          girdinizle hiçbir ağ isteği yapmaz, onu saklamaz ve kaydetme ya da paylaşma bağlantısı
          sunmaz; bu yüzden yapıştırdığınız hiçbir şey herkese açık bir URL&apos;den erişilebilir
          hale gelmez. Bu da onu token, iç ağ host adı ya da müşteri verisi içeren yanıtlar için
          uygun kılar; yeter ki kullandığınız cihaza güvenin.
        </P>
      </Section>

      <Section title="Web3 geliştiricileri için JSON">
        <P>
          Kontrat ABI&apos;leri, derleyici çıktıları (artifact) ve NFT metadata&apos;sı JSON&apos;dur.
          Bir fonksiyon ya da event imzasını bulmak için bir ABI&apos;yi biçimlendirin, ardından
          çağrıları{" "}
          <ToolLink id="abi-encoder" locale="tr">
            ABI kodlayıcıyla
          </ToolLink>{" "}
          kodlayın ya da çözün. Token metadata&apos;sı için bu sayfa sözdizimini,{" "}
          <ToolLink id="nft-metadata-validator" locale="tr">
            NFT metadata doğrulayıcı
          </ToolLink>{" "}
          ise name, image ve attributes gibi pazar yerlerinin beklediği alanları kontrol eder.
        </P>
        <P>
          Çıktı her sayıyı yazıldığı gibi koruduğu için, bir <C>uint256</C> maksimum değeri ya da
          wei cinsinden bir bakiye gibi değerler, dize yerine JSON sayısı olarak saklansalar bile
          biçimlendirmeden basamağı basamağına aynı çıkar. Kendi kodunuzda yine de dikkatli olun:
          JavaScript&apos;teki düz <C>JSON.parse</C> bu tür sayıları kayan noktalı değerlere
          çevirir ve 2^53&apos;ün üzerinde hassasiyet kaybeder.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "JSON'u çevrimiçi nasıl biçimlendiririm?",
      answer:
        "JSON'unuzu girdi alanına yapıştırın ve Biçimlendir (düzgün) düğmesine basın. Araç onu doğrular ve kopyalanmaya hazır şekilde 2 boşluk girintiyle yazdırır. Tek satırda almak için bunun yerine Küçült düğmesine basın.",
    },
    {
      question: "JSON'um neden geçersiz?",
      answer:
        "En yaygın nedenler; sondaki virgül, tek tırnaklar, tırnaksız anahtarlar, yorumlar, NaN ya da undefined gibi değerler, bir kelime işlemciden gelen akıllı tırnaklar ve yarıda kesilmiş girdidir. Hata mesajı sorunun konumunu gösterir; o karaktere ve hemen öncesindekine bakın.",
    },
    {
      question: "JSON sondaki virgüllere ya da yorumlara izin verir mi?",
      answer:
        "Hayır. Standart JSON (RFC 8259) ikisine de izin vermez ve JSON.parse ikisini de reddeder. JSON5 ya da JSONC gibi biçimler bunları kabul eder, ancak kendi ayrıştırıcılarına ihtiyaç duyarlar.",
    },
    {
      question: "JSON'u biçimlendirmek ile küçültmek arasındaki fark nedir?",
      answer:
        "Biçimlendirme, insanların yapıyı okuyabilmesi için satır sonları ve girinti ekler. Küçültme, veriyi olabildiğince küçültmek için dizelerin dışındaki tüm boşlukları kaldırır. İkisi de aynı değerleri korur.",
    },
    {
      question: "JSON'u çevrimiçi bir biçimlendiriciye yapıştırmak güvenli mi?",
      answer:
        "Bu araçla JSON, tarayıcınızda JavaScript tarafından ayrıştırılır ve biçimlendirilir; bir sunucuya gönderilmez ya da saklanmaz ve paylaşılabilir bağlantı yoktur. Yine de ortak ya da güvenilmeyen bir bilgisayara canlı gizli bilgiler (secret) yapıştırmaktan kaçının.",
    },
    {
      question: "JSON'u nasıl doğrularım?",
      answer:
        "Yapıştırın ve Biçimlendir (düzgün) ya da Küçült düğmesine basın. Geçerli girdi Geçerli JSON ifadesini gösterir; geçersiz girdi ise ayrıştırıcının hata mesajını sorunun konumuyla birlikte gösterir. Bu, bir JSON Schema'yı değil, JSON sözdizimini kontrol eder.",
    },
  ],
};
