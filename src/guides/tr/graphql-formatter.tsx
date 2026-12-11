import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "GraphQL biçimlendirici: sorguları ve şemaları girintileyin",
  features: [
    "GraphQL sorgularını, mutation'ları, fragment'ları ve şema tanımlarını Prettier ile biçimlendirme",
    "Her satırda bir alan, her seviye için 2 boşluk girinti",
    "String'ler ve # yorumları yazıldığı gibi korunur",
    "Sözdizimi hataları satır ve sütun bilgisiyle bildirilir",
    "Sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir GraphQL sorgusunu biçimlendirin">
        <P>
          Bir query, mutation, subscription, fragment veya şemayı{" "}
          <strong>GraphQL sorgusu / şeması</strong> alanına yapıştırın ve{" "}
          <strong>GraphQL biçimlendir</strong> düğmesine basın. Sonuç, kopyalama düğmesiyle
          birlikte <strong>Biçimlendirilmiş GraphQL</strong> olarak görünür;{" "}
          <strong>Sıfırla</strong> ise iki alanı da temizler. En çok bir ağ kaydından, bir cURL
          komutundan veya bir JSON istek gövdesinden kopyalanan tek satırlık sorgular için
          işe yarar:
        </P>
        <Pre label="Girdi">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="GraphQL biçimlendir">{`
query GetUser($id: ID!) {
  user(id: $id) {
    name
    email
    posts(first: 5) {
      title
    }
  }
}
`}</Pre>
      </Section>

      <Section title="Biçimlendirici neleri değiştirir">
        <P>
          Araç belgeyi ayrıştırır ve{" "}
          <Ext href="https://prettier.io/docs/">Prettier</Ext>&apos;ın GraphQL yazıcısıyla
          yeniden yazdırır; bu yüzden düzen, sorgunun nasıl yazıldığına değil yapısına bağlıdır:
        </P>
        <List>
          <Item>
            girdide alanlar boşluklarla, satır sonlarıyla veya{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              anlamsız virgüllerle
            </Ext>{" "}
            ayrılmış olsun, bir selection set&apos;in her alanı kendi satırına yazılır;
          </Item>
          <Item>her süslü parantez seviyesi 2 boşlukla girintilenir;</Item>
          <Item>
            argümanlar ve değişken tanımları 80 karaktere sığdığı sürece aralarında <C>, </C>{" "}
            ile tek satırda kalır, sığmadıklarında her biri ayrı bir satıra yazılır;
          </Item>
          <Item>
            iki noktadan sonra bir boşluk, açılış süslü parantezinden önce de bir boşluk
            bırakılır.
          </Item>
        </List>
        <Pre label="Girdi">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="GraphQL biçimlendir">{`
query Search(
  $term: String!
  $first: Int = 10
  $after: String
  $orderBy: SearchOrder
) {
  search(term: $term, first: $first, after: $after, orderBy: $orderBy) {
    id
  }
}
`}</Pre>
        <P>
          String değerleri ve yorumlar yazıldığı gibi korunur. Bir string içindeki iki nokta veya
          virgül değerin parçasıdır; bir <C>#</C> yorumu da kendi satırında ya da yazıldığı
          satırın sonunda kalır:
        </P>
        <Pre label="Girdi">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="GraphQL biçimlendir">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="GraphQL biçimlendir">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="Sözdizimi hataları">
        <P>
          Geçerli GraphQL sözdizimine sahip olmayan bir belge biçimlendirilmez. Bunun yerine hata
          sorunu satır ve sütunuyla birlikte belirtir; örneğin tamamlanmamış{" "}
          <C>{"query { user {"}</C> için{" "}
          <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C> ya da fazladan bir kapanış
          süslü parantezi için <C>{'Syntax Error: Unexpected "}". (1:32)'}</C>.{" "}
          <C>{"posts(first: 5) { title }"}</C> gibi tek başına bir alan seçimi de bir belge
          değildir; önce onu <C>{"query { ... }"}</C> içine alın.
        </P>
        <P>
          Araç yalnızca sözdizimini kontrol eder. Şemanızı bilmediği için yanlış yazılmış bir
          alan veya eksik bir argüman uyarı verilmeden biçimlendirilir. Sorguları şemaya karşı
          sunucunuz ya da bir GraphQL IDE&apos;si kontrol eder.
        </P>
      </Section>

      <Section title="Kısaca GraphQL belgeleri">
        <P>
          <Ext href="https://spec.graphql.org/October2021/">GraphQL spesifikasyonu</Ext>, bu
          aracın biçimlendirebildiği iki tür belge tanımlar. Çalıştırılabilir belgeler
          operasyonları ve fragment&apos;ları içerir. Şema tanımlama dili (SDL) ise bir sunucunun
          sunduğu türleri tanımlar.
        </P>
        <Table
          caption="Yaygın GraphQL anahtar sözcükleri"
          head={["Anahtar sözcük", "Tür", "Amaç"]}
          rows={[
            [<C key="k">query</C>, "Operasyon", "Veri okur; anonim bir sorguda anahtar sözcük yazılmayabilir"],
            [<C key="k">mutation</C>, "Operasyon", "Veriyi değiştirir ve sonucu döndürür"],
            [<C key="k">subscription</C>, "Operasyon", "Olaylar gerçekleştikçe bir sonuç akışı alır"],
            [<C key="k">fragment</C>, "Çalıştırılabilir", "...Name ile yayılan, yeniden kullanılabilir bir selection set"],
            [<C key="k">type</C>, "Şema", "Alanları olan bir nesne türü"],
            [<C key="k">input</C>, "Şema", "Argüman olarak kullanılan bir nesne türü"],
            [<C key="k">enum</C>, "Şema", "İzin verilen değerlerin sabit bir kümesi"],
            [<C key="k">interface</C>, "Şema", "Birden fazla nesne türünün paylaştığı alanlar"],
          ]}
        />
        <P>Şema tanımları da selection set&apos;ler gibi her satırda bir alan alır:</P>
        <Pre label="GraphQL biçimlendir">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Biçimlendirme tarayıcınızda çalışır. Araç sorgunuzu herhangi bir GraphQL endpoint&apos;ine
          veya başka bir yere göndermez ve saklamaz; böylece ID&apos;ler, argümanlarda token&apos;lar
          veya şirket içi alan adları içeren sorgular cihazınızda kalır.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <P>
          GraphQL yanıtları JSON&apos;dur: bunları{" "}
          <ToolLink id="json-formatter" locale="tr">JSON biçimlendirici</ToolLink> ile
          biçimlendirin ve iç içe alanları{" "}
          <ToolLink id="json-path" locale="tr">JSON path bulucu</ToolLink> ile çıkarın.
          Veritabanı sorguları için{" "}
          <ToolLink id="sql-formatter" locale="tr">SQL biçimlendirici</ToolLink>, resolver kodu
          için de <ToolLink id="js-formatter" locale="tr">JavaScript biçimlendirici</ToolLink>{" "}
          kullanın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir GraphQL sorgusunu çevrimiçi nasıl biçimlendiririm?",
      answer:
        "Sorguyu girdi alanına yapıştırın ve GraphQL biçimlendir düğmesine basın. Araç sorguyu ayrıştırır, her seviyede iki boşluk girintiyle her satıra bir alan yazar ve sonucu kopyalayabilirsiniz.",
    },
    {
      question: "Argümanlarım neden tek satırda?",
      answer:
        "Argümanlar ve değişken tanımları, satır 80 karaktere sığdığı sürece tek satırda kalır. Daha uzun listeler her satırda bir argüman olacak şekilde bölünür.",
    },
    {
      question: "GraphQL biçimlendirici sorgumu doğrular mı?",
      answer:
        "Sözdizimini kontrol eder: geçersiz belgeler sonuç yerine satır ve sütun bilgisi içeren bir hata gösterir. Alanları veya argümanları bir şemaya karşı kontrol etmez; bunun için GraphQL sunucunuzu veya IDE'nizi kullanın.",
    },
    {
      question: "Biçimlendirici sorgumu değiştirebilir mi?",
      answer:
        "Yalnızca düzenini. String'ler, yorumlar, adlar ve değerler yazıldığı gibi korunur; bu yüzden biçimlendirilmiş sorgu, orijinaliyle tamamen aynı anlama gelir.",
    },
    {
      question: "GraphQL sorgum bir yere gönderiliyor mu?",
      answer:
        "Hayır. Sorgu tarayıcınızda biçimlendirilir; bir GraphQL sunucusuna gönderilmez ve saklanmaz.",
    },
  ],
};
