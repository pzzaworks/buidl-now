import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SQL-Formatter: jede Klausel in eine eigene Zeile",
  features: [
    "Abfragen formatieren für Standard-SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake und mehr",
    "Jede Klausel beginnt in einer eigenen Zeile, ihr Inhalt wird um 2 Leerzeichen eingerückt",
    "SQL-Schlüsselwörter in Großbuchstaben, mehrteilige Schlüsselwörter wie LEFT JOIN bleiben zusammen",
    "String-Literale, Identifier in Anführungszeichen und Kommentare bleiben exakt wie geschrieben",
    "Meldet Abfragen, die der gewählte Dialekt nicht lesen kann",
    "Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine SQL-Abfrage formatieren">
        <P>
          Wähle deine Datenbank in <strong>SQL-Dialekt</strong>, füge eine Abfrage in{" "}
          <strong>SQL-Eingabe</strong> ein und klicke auf <strong>SQL formatieren</strong>. Das
          Ergebnis erscheint in <strong>Formatiertes SQL</strong> mit einem Kopier-Button;{" "}
          <strong>Zurücksetzen</strong> leert beide Felder. Eine einzeilige Abfrage aus einem Log
          oder einem ORM wird auf einen Blick lesbar:
        </P>
        <Pre label="SQL-Eingabe">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="Formatiertes SQL">{`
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

      <Section title="Was der Formatter macht">
        <P>
          Die Formatierung übernimmt die Open-Source-Bibliothek{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>, die
          die Abfrage nach den Regeln des gewählten Dialekts in Tokens zerlegt, bevor sie
          irgendeinen Leerraum ändert.
        </P>
        <List>
          <Item>
            Jedes Klausel-Schlüsselwort (<C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>,{" "}
            <C>GROUP BY</C>, <C>ORDER BY</C> und so weiter) beginnt eine Zeile, und der Inhalt der
            Klausel wird um zwei Leerzeichen eingerückt, eine Spalte oder Bedingung pro Zeile.
          </Item>
          <Item>
            Schlüsselwörter wie <C>AS</C>, <C>DESC</C> und <C>TRUE</C> werden großgeschrieben.
            Funktionsnamen wie <C>count</C> sowie deine Tabellen- und Spaltennamen behalten ihre
            Schreibweise.
          </Item>
          <Item>
            Joins bleiben mit ihrer Bedingung in einer Zeile, kurze Listen bleiben inline, und
            Subqueries werden innerhalb ihrer Klammern eingerückt:
          </Item>
        </List>
        <Pre label="Formatiertes SQL">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="Formatiertes SQL">{`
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
          Mehrere durch <C>;</C> getrennte Anweisungen werden nacheinander formatiert, mit einer
          Leerzeile dazwischen. SQL-Schlüsselwörter unterscheiden nicht zwischen Groß- und
          Kleinschreibung, das Großschreiben ändert für die Datenbank also nichts; siehe zum
          Beispiel die Dokumentation zur{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            lexikalischen Struktur von PostgreSQL
          </Ext>
          .
        </P>
      </Section>

      <Section title="Strings und Kommentare bleiben unberührt">
        <P>
          String-Literale, Identifier in Anführungszeichen und Kommentare sind jeweils ein
          einzelnes Token, daher werden Wörter und Kommas darin nie großgeschrieben oder
          aufgeteilt. Eine Abfrage, die mit <C>{`'where are you, and why'`}</C> vergleicht,
          behält diesen Wert unverändert:
        </P>
        <Pre label="Formatiertes SQL">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          Ein Zeilenkommentar mit <C>--</C> behält seinen Zeilenumbruch, daher bleibt der Code
          danach in der nächsten Zeile aktiv:
        </P>
        <Pre label="SQL-Eingabe">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="Formatiertes SQL">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="Einen Dialekt wählen">
        <P>
          Datenbanken unterscheiden sich darin, wie sie Identifier quoten und Platzhalter
          schreiben, wähle also den Dialekt, für den die Abfrage geschrieben wurde.{" "}
          <strong>Standard-SQL</strong> akzeptiert <C>?</C>-Platzhalter, aber nicht die
          nummerierten <C>$1</C> von PostgreSQL; mit <strong>PostgreSQL</strong> als Auswahl wird{" "}
          <C>select * from t where id = $1 and x = ?</C> so formatiert:
        </P>
        <Pre label="Formatiertes SQL">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          MySQL-Identifier in Backticks wie <C>`name`</C> und SQL-Server-Identifier in eckigen
          Klammern wie <C>[name]</C> funktionieren mit ihren eigenen Dialekten. Platzhalter
          bleiben, wie sie sind, du kannst also zuerst eine ORM-Abfrage formatieren und die Werte
          danach einsetzen.
        </P>
      </Section>

      <Section title="Fehler">
        <P>
          Wenn der gewählte Dialekt die Abfrage nicht lesen kann, zeigt das Tool statt eines
          Ergebnisses einen Fehler mit Zeile und Spalte. In <strong>Standard-SQL</strong> ergibt
          die <C>$1</C>-Abfrage von oben:
        </P>
        <Pre label="Fehler">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          Ein nicht geschlossener String oder eine nicht geschlossene Klammer wird genauso
          gemeldet. Der Formatter ist allerdings kein Validator: Er prüft nur, was er für das
          Layout der Abfrage braucht, daher kann eine Abfrage mit fehlendem Tabellennamen oder
          unbekannter Spalte trotzdem formatiert werden. Führe die Abfrage in deiner Datenbank
          aus, um sie zu prüfen.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Die Formatierung läuft in deinem Browser. Die Abfrage wird weder an einen Server
          gesendet noch ausgeführt oder gespeichert, Tabellennamen, Spaltennamen und Werte darin
          bleiben also auf deinem Rechner.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="de">JSON-Formatter</ToolLink> für
            Abfrageergebnisse, die als JSON zurückkommen.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="de">CSV zu JSON</ToolLink> für exportierte
            Ergebnismengen.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="de">Textvergleich</ToolLink>, um die formatierte
            Abfrage mit dem Original zu vergleichen.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="de">Epoch-Konverter</ToolLink> für
            Zeitstempel-Spalten.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie formatiere ich eine SQL-Abfrage?",
      answer:
        "Wähle den SQL-Dialekt, füge die Abfrage ein und klicke auf SQL formatieren. Jede Klausel wie SELECT, FROM, WHERE, GROUP BY und ORDER BY beginnt eine Zeile, ihr Inhalt wird um zwei Leerzeichen eingerückt, und Schlüsselwörter werden großgeschrieben.",
    },
    {
      question: "Validiert der SQL-Formatter meine Abfrage?",
      answer:
        "Nur teilweise. Eine Abfrage, die der gewählte Dialekt nicht lesen kann, etwa wegen eines nicht geschlossenen Strings, einer nicht geschlossenen Klammer oder Syntax einer anderen Datenbank, wird mit Zeile und Spalte gemeldet. Fehlende Tabellen, unbekannte Spalten und andere Fehler, die die Datenbank finden würde, werden nicht geprüft.",
    },
    {
      question: "Kann das Formatieren ändern, was meine Abfrage tut?",
      answer:
        "Nein. Es ändern sich nur Leerraum und die Schreibweise der Schlüsselwörter. String-Literale, Identifier in Anführungszeichen und Kommentare bleiben exakt wie geschrieben, und ein Zeilenkommentar mit -- behält seinen Zeilenumbruch, sodass der Code danach nicht auskommentiert wird.",
    },
    {
      question: "Welche SQL-Dialekte werden unterstützt?",
      answer:
        "Standard-SQL, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Amazon Redshift, DuckDB, Spark SQL, Trino / Presto, Hive und Db2. Wähle den, für den die Abfrage geschrieben wurde, damit ihre Identifier, Platzhalter und Schlüsselwörter erkannt werden.",
    },
  ],
};
