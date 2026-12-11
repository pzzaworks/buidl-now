import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SQL formátovač: každá klauzula na vlastnom riadku",
  features: [
    "Formátovanie dotazov pre štandardné SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake a ďalšie",
    "Každá klauzula začína na vlastnom riadku a jej obsah je odsadený o 2 medzery",
    "Kľúčové slová SQL veľkými písmenami, viacslovné kľúčové slová ako LEFT JOIN zostanú spolu",
    "Reťazcové literály, identifikátory v úvodzovkách a komentáre zostanú presne tak, ako sú napísané",
    "Nahlásenie dotazov, ktoré zvolený dialekt nedokáže prečítať",
    "Kopírovanie výsledku jedným kliknutím",
    "Beží vo vašom prehliadači",
  ],
  body: (
    <>
      <Section title="Naformátujte SQL dotaz">
        <P>
          Vyberte svoju databázu v časti <strong>Dialekt SQL</strong>, vložte dotaz do poľa{" "}
          <strong>Vstup SQL</strong> a stlačte <strong>Formátovať SQL</strong>. Výsledok sa
          zobrazí v poli <strong>Formátovaný SQL</strong> s tlačidlom na kopírovanie;{" "}
          <strong>Obnoviť</strong> vymaže obe polia. Jednoriadkový dotaz z logu alebo ORM sa tak
          stane čitateľným na prvý pohľad:
        </P>
        <Pre label="Vstup SQL">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="Formátovaný SQL">{`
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

      <Section title="Čo formátovač robí">
        <P>
          Formátovanie zabezpečuje open source knižnica{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>,
          ktorá dotaz rozdelí na tokeny podľa pravidiel zvoleného dialektu ešte predtým, ako
          zmení akékoľvek medzery.
        </P>
        <List>
          <Item>
            Každé kľúčové slovo klauzuly (<C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>,{" "}
            <C>GROUP BY</C>, <C>ORDER BY</C> a tak ďalej) začína riadok a obsah klauzuly je
            odsadený o dve medzery, jeden stĺpec alebo podmienka na riadok.
          </Item>
          <Item>
            Kľúčové slová ako <C>AS</C>, <C>DESC</C> a <C>TRUE</C> sa prevedú na veľké písmená.
            Názvy funkcií ako <C>count</C> a vaše názvy tabuliek a stĺpcov si zachovajú veľkosť
            písmen.
          </Item>
          <Item>
            Joiny zostanú na jednom riadku so svojou podmienkou, krátke zoznamy zostanú v riadku
            a poddotazy sú odsadené vnútri svojich zátvoriek:
          </Item>
        </List>
        <Pre label="Formátovaný SQL">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="Formátovaný SQL">{`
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
          Viacero príkazov oddelených znakom <C>;</C> sa naformátuje jeden po druhom s prázdnym
          riadkom medzi nimi. Kľúčové slová SQL nerozlišujú veľkosť písmen, takže ich prevod na
          veľké písmená pre databázu nič nemení; pozrite napríklad dokumentáciu{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            lexikálnej štruktúry PostgreSQL
          </Ext>
          .
        </P>
      </Section>

      <Section title="Reťazce a komentáre zostanú nedotknuté">
        <P>
          Reťazcové literály, identifikátory v úvodzovkách a komentáre sú jednotlivé tokeny, takže
          slová a čiarky v nich sa nikdy neprevedú na veľké písmená ani nerozdelia. Dotaz, ktorý
          porovnáva s <C>{`'where are you, and why'`}</C>, si túto hodnotu zachová tak, ako je:
        </P>
        <Pre label="Formátovaný SQL">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          Riadkový komentár <C>--</C> si zachová zalomenie riadku, takže kód za ním zostane
          aktívny na ďalšom riadku:
        </P>
        <Pre label="Vstup SQL">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="Formátovaný SQL">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="Výber dialektu">
        <P>
          Databázy sa líšia v tom, ako uzatvárajú identifikátory do úvodzoviek a ako zapisujú
          zástupné symboly, preto vyberte dialekt, pre ktorý bol dotaz napísaný.{" "}
          <strong>Štandardné SQL</strong> prijíma zástupné symboly <C>?</C>, ale nie číslované{" "}
          <C>$1</C> z PostgreSQL; so zvoleným <strong>PostgreSQL</strong> sa{" "}
          <C>select * from t where id = $1 and x = ?</C> naformátuje na:
        </P>
        <Pre label="Formátovaný SQL">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          Identifikátory MySQL v spätných apostrofoch ako <C>`name`</C> a identifikátory SQL
          Server v hranatých zátvorkách ako <C>[name]</C> fungujú so svojimi dialektmi. Zástupné
          symboly zostanú tak, ako sú, takže môžete najprv naformátovať dotaz z ORM a hodnoty
          dosadiť až potom.
        </P>
      </Section>

      <Section title="Chyby">
        <P>
          Keď zvolený dialekt dotaz nedokáže prečítať, nástroj namiesto výsledku zobrazí chybu s
          riadkom a stĺpcom. V režime <strong>Štandardné SQL</strong> dá vyššie uvedený dotaz s{" "}
          <C>$1</C>:
        </P>
        <Pre label="Chyba">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          Neuzavretý reťazec alebo zátvorka sa nahlási rovnako. Formátovač však nie je
          validátor: kontroluje iba to, čo potrebuje na rozloženie dotazu, takže aj dotaz s
          chýbajúcim názvom tabuľky alebo neznámym stĺpcom sa dá naformátovať. Na overenie
          dotaz spustite vo svojej databáze.
        </P>
      </Section>

      <Section title="Súkromné v predvolenom stave">
        <P>
          Formátovanie prebieha vo vašom prehliadači. Dotaz sa neodosiela na server, nespúšťa sa
          ani neukladá, takže názvy tabuliek, stĺpcov a hodnoty v ňom zostanú vo vašom
          počítači.
        </P>
      </Section>

      <Section title="Súvisiace nástroje">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="sk">JSON formátovač</ToolLink> pre výsledky
            dotazov vrátené ako JSON.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="sk">CSV na JSON</ToolLink> pre exportované sady
            výsledkov.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="sk">Porovnávač textu</ToolLink> na porovnanie
            naformátovaného dotazu s originálom.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="sk">Prevodník epoch času</ToolLink> pre stĺpce
            s časovými značkami.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ako naformátovať SQL dotaz?",
      answer:
        "Vyberte dialekt SQL, vložte dotaz a stlačte Formátovať SQL. Každá klauzula ako SELECT, FROM, WHERE, GROUP BY a ORDER BY začína riadok, jej obsah je odsadený o dve medzery a kľúčové slová sa prevedú na veľké písmená.",
    },
    {
      question: "Overuje SQL formátovač môj dotaz?",
      answer:
        "Iba čiastočne. Dotaz, ktorý zvolený dialekt nedokáže prečítať, napríklad neuzavretý reťazec či zátvorka alebo syntax z inej databázy, sa nahlási s riadkom a stĺpcom. Chýbajúce tabuľky, neznáme stĺpce a ďalšie chyby, ktoré by zachytila databáza, sa nekontrolujú.",
    },
    {
      question: "Môže formátovanie zmeniť, čo môj dotaz robí?",
      answer:
        "Nie. Menia sa iba medzery a veľkosť písmen kľúčových slov. Reťazcové literály, identifikátory v úvodzovkách a komentáre sa zachovajú presne tak, ako sú napísané, a riadkový komentár -- si zachová zalomenie riadku, takže kód za ním sa nezakomentuje.",
    },
    {
      question: "Ktoré dialekty SQL sú podporované?",
      answer:
        "Štandardné SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Amazon Redshift, DuckDB, Spark SQL, Trino / Presto, Hive a Db2. Vyberte ten, pre ktorý bol dotaz napísaný, aby sa rozpoznali jeho identifikátory, zástupné symboly a kľúčové slová.",
    },
  ],
};
