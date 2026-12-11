import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SQL biçimlendirici: her ifadeyi kendi satırına koyun",
  features: [
    "Standart SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake ve daha fazlası için sorguları biçimlendirin",
    "Her ifadeyi kendi satırında başlatın ve içeriğini 2 boşlukla girintileyin",
    "SQL anahtar kelimelerini büyük harfe çevirin ve LEFT JOIN gibi çok kelimeli anahtar kelimeleri bir arada tutun",
    "Metin değişmezlerini, tırnaklı tanımlayıcıları ve yorumları tam olarak yazıldığı gibi bırakın",
    "Seçilen lehçenin okuyamadığı sorguları bildirin",
    "Sonucu tek tıkla kopyalayın",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir SQL sorgusunu biçimlendirin">
        <P>
          <strong>SQL lehçesi</strong> alanından veritabanınızı seçin, bir sorguyu{" "}
          <strong>SQL girdisi</strong> alanına yapıştırın ve <strong>SQL&apos;i biçimlendir</strong>{" "}
          düğmesine basın. Sonuç, kopyalama düğmesiyle birlikte{" "}
          <strong>Biçimlendirilmiş SQL</strong> alanında görünür; <strong>Sıfırla</strong> iki
          kutuyu da temizler. Bir logdan ya da bir ORM&apos;den gelen tek satırlık bir sorgu bir
          bakışta okunabilir hale gelir:
        </P>
        <Pre label="SQL girdisi">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="Biçimlendirilmiş SQL">{`
SELECT
  status,
  count(*) AS total
FROM
  orders
GROUP BY
  status
HAVING
  count(*) > 5
ORDER BY
  total DESC
`}</Pre>
      </Section>

      <Section title="Biçimlendirici ne yapar">
        <P>
          Biçimlendirme, açık kaynaklı{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>{" "}
          kütüphanesiyle yapılır; bu kütüphane herhangi bir boşluğu değiştirmeden önce sorguyu
          seçilen lehçenin kurallarına göre token&apos;lara böler.
        </P>
        <List>
          <Item>
            Her ifade anahtar kelimesi (<C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>,{" "}
            <C>GROUP BY</C>, <C>ORDER BY</C> vb.) bir satır başlatır ve ifadenin içeriği, her
            satırda bir sütun ya da koşul olacak şekilde iki boşlukla girintilenir.
          </Item>
          <Item>
            <C>AS</C>, <C>DESC</C> ve <C>TRUE</C> gibi anahtar kelimeler büyük harfe çevrilir.{" "}
            <C>count</C> gibi fonksiyon adları ile tablo ve sütun adlarınız harf büyüklüklerini
            korur.
          </Item>
          <Item>
            Join&apos;ler koşullarıyla birlikte tek satırda kalır, kısa listeler satır içinde kalır
            ve alt sorgular parantezlerinin içinde girintilenir:
          </Item>
        </List>
        <Pre label="Biçimlendirilmiş SQL">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="Biçimlendirilmiş SQL">{`
SELECT
  name,
  (
    SELECT
      count(*)
    FROM
      orders o
    WHERE
      o.user_id = u.id
  ) AS orders
FROM
  users u
`}</Pre>
        <P>
          <C>;</C> ile ayrılmış birden fazla deyim, aralarında boş bir satır bırakılarak art arda
          biçimlendirilir. SQL anahtar kelimeleri büyük/küçük harfe duyarlı değildir, bu yüzden
          onları büyük harfe çevirmek veritabanı için hiçbir şeyi değiştirmez; örneğin{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            PostgreSQL sözcüksel yapı
          </Ext>{" "}
          belgelerine bakın.
        </P>
      </Section>

      <Section title="Metinlere ve yorumlara dokunulmaz">
        <P>
          Metin değişmezleri, tırnaklı tanımlayıcılar ve yorumlar tek bir token&apos;dır; bu yüzden
          içlerindeki kelimeler ve virgüller hiçbir zaman büyük harfe çevrilmez ya da bölünmez.{" "}
          <C>{`'where are you, and why'`}</C> ile karşılaştırma yapan bir sorgu bu değeri olduğu
          gibi korur:
        </P>
        <Pre label="Biçimlendirilmiş SQL">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          Bir <C>--</C> satır yorumu satır sonunu korur; böylece ondan sonra gelen kod bir sonraki
          satırda etkin kalır:
        </P>
        <Pre label="SQL girdisi">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="Biçimlendirilmiş SQL">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="Lehçe seçimi">
        <P>
          Veritabanları tanımlayıcıları tırnaklama ve yer tutucu yazma biçimlerinde farklılık
          gösterir; bu yüzden sorgunun yazıldığı lehçeyi seçin. <strong>Standart SQL</strong>{" "}
          <C>?</C> yer tutucularını kabul eder ama PostgreSQL&apos;in numaralı <C>$1</C> yer
          tutucusunu kabul etmez; <strong>PostgreSQL</strong> seçiliyken{" "}
          <C>select * from t where id = $1 and x = ?</C> şöyle biçimlendirilir:
        </P>
        <Pre label="Biçimlendirilmiş SQL">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          <C>`name`</C> gibi MySQL ters tırnaklı tanımlayıcıları ve <C>[name]</C> gibi SQL Server
          köşeli parantezli tanımlayıcıları kendi lehçeleriyle çalışır. Yer tutucular olduğu gibi
          korunur; böylece önce bir ORM sorgusunu biçimlendirip değerleri sonradan yerine
          koyabilirsiniz.
        </P>
      </Section>

      <Section title="Hatalar">
        <P>
          Seçilen lehçe sorguyu okuyamadığında araç bir sonuç yerine satır ve sütun bilgisiyle bir
          hata gösterir. <strong>Standart SQL</strong> seçiliyken yukarıdaki <C>$1</C> sorgusu şunu
          verir:
        </P>
        <Pre label="Hata">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          Kapatılmamış bir metin ya da parantez de aynı şekilde bildirilir. Yine de biçimlendirici
          bir doğrulayıcı değildir: yalnızca sorguyu düzenlemek için ihtiyaç duyduğu şeyleri
          kontrol eder; bu yüzden tablo adı eksik ya da bilinmeyen bir sütun içeren bir sorgu yine
          de biçimlendirilebilir. Kontrol etmek için sorguyu veritabanınızda çalıştırın.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Biçimlendirme tarayıcınızda çalışır. Sorgu bir sunucuya gönderilmez, çalıştırılmaz ve
          saklanmaz; bu yüzden içindeki tablo adları, sütun adları ve değerler makinenizde kalır.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            JSON olarak dönen sorgu sonuçları için{" "}
            <ToolLink id="json-formatter" locale="tr">JSON biçimlendirici</ToolLink>.
          </Item>
          <Item>
            Dışa aktarılan sonuç kümeleri için{" "}
            <ToolLink id="csv-json" locale="tr">CSV&apos;den JSON&apos;a</ToolLink>.
          </Item>
          <Item>
            Biçimlendirilmiş sorguyu orijinaliyle karşılaştırmak için{" "}
            <ToolLink id="text-comparer" locale="tr">metin karşılaştırıcı</ToolLink>.
          </Item>
          <Item>
            Zaman damgası sütunları için{" "}
            <ToolLink id="epoch-converter" locale="tr">epoch dönüştürücü</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir SQL sorgusunu nasıl biçimlendiririm?",
      answer:
        "SQL lehçesini seçin, sorguyu yapıştırın ve SQL'i biçimlendir düğmesine basın. SELECT, FROM, WHERE, GROUP BY ve ORDER BY gibi her ifade bir satır başlatır, içeriği iki boşlukla girintilenir ve anahtar kelimeler büyük harfe çevrilir.",
    },
    {
      question: "SQL biçimlendirici sorgumu doğrular mı?",
      answer:
        "Yalnızca kısmen. Seçilen lehçenin okuyamadığı bir sorgu, örneğin kapatılmamış bir metin ya da parantez veya başka bir veritabanına ait sözdizimi, satır ve sütun bilgisiyle bildirilir. Eksik tablolar, bilinmeyen sütunlar ve veritabanının yakalayacağı diğer hatalar kontrol edilmez.",
    },
    {
      question: "Biçimlendirme sorgumun yaptığı işi değiştirebilir mi?",
      answer:
        "Hayır. Yalnızca boşluklar ve anahtar kelimelerin harf büyüklüğü değişir. Metin değişmezleri, tırnaklı tanımlayıcılar ve yorumlar tam olarak yazıldığı gibi korunur; bir -- satır yorumu da satır sonunu korur, bu yüzden ondan sonra gelen kod yoruma dönüşmez.",
    },
    {
      question: "Hangi SQL lehçeleri destekleniyor?",
      answer:
        "Standart SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Amazon Redshift, DuckDB, Spark SQL, Trino / Presto, Hive ve Db2. Tanımlayıcıların, yer tutucuların ve anahtar kelimelerin tanınması için sorgunun yazıldığı lehçeyi seçin.",
    },
  ],
};
