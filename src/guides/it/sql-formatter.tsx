import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formattatore SQL: ogni clausola sulla sua riga",
  features: [
    "Formatta query per SQL standard, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake e altri",
    "Inizia ogni clausola su una nuova riga e ne indenta il contenuto di 2 spazi",
    "Mette in maiuscolo le parole chiave SQL e tiene unite quelle composte da più parole, come LEFT JOIN",
    "Lascia letterali stringa, identificatori tra virgolette e commenti esattamente come sono scritti",
    "Segnala le query che il dialetto scelto non riesce a leggere",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Formatta una query SQL">
        <P>
          Scegli il tuo database in <strong>Dialetto SQL</strong>, incolla una query in{" "}
          <strong>Input SQL</strong> e premi <strong>Formatta SQL</strong>. Il risultato compare
          in <strong>SQL formattato</strong> con un pulsante di copia; <strong>Reimposta</strong>{" "}
          svuota entrambi i riquadri. Una query su una sola riga presa da un log o da un ORM
          diventa leggibile a colpo d&apos;occhio:
        </P>
        <Pre label="Input SQL">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="SQL formattato">{`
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

      <Section title="Cosa fa il formattatore">
        <P>
          La formattazione è affidata alla libreria open source{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>,
          che divide la query in token secondo le regole del dialetto selezionato prima di
          modificare qualsiasi spazio bianco.
        </P>
        <List>
          <Item>
            Ogni parola chiave di clausola (<C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>,{" "}
            <C>GROUP BY</C>, <C>ORDER BY</C> e così via) inizia una riga, e il contenuto della
            clausola è indentato di due spazi, una colonna o una condizione per riga.
          </Item>
          <Item>
            Parole chiave come <C>AS</C>, <C>DESC</C> e <C>TRUE</C> vengono messe in maiuscolo. I
            nomi di funzione come <C>count</C> e i nomi delle tue tabelle e colonne mantengono le
            loro maiuscole e minuscole.
          </Item>
          <Item>
            I join restano su una riga con la loro condizione, gli elenchi brevi restano in linea
            e le subquery vengono indentate all&apos;interno delle loro parentesi:
          </Item>
        </List>
        <Pre label="SQL formattato">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="SQL formattato">{`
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
          Più istruzioni separate da <C>;</C> vengono formattate una dopo l&apos;altra con una
          riga vuota tra di loro. Le parole chiave SQL non distinguono tra maiuscole e minuscole,
          quindi metterle in maiuscolo non cambia nulla per il database; vedi ad esempio la
          documentazione sulla{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            struttura lessicale di PostgreSQL
          </Ext>
          .
        </P>
      </Section>

      <Section title="Stringhe e commenti restano intatti">
        <P>
          Letterali stringa, identificatori tra virgolette e commenti sono token singoli, quindi
          le parole e le virgole al loro interno non vengono mai messe in maiuscolo né divise.
          Una query che confronta con <C>{`'where are you, and why'`}</C> mantiene quel valore
          così com&apos;è:
        </P>
        <Pre label="SQL formattato">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          Un commento di riga <C>--</C> mantiene il suo a capo, quindi il codice che lo segue
          resta attivo sulla riga successiva:
        </P>
        <Pre label="Input SQL">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="SQL formattato">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="Scegliere un dialetto">
        <P>
          I database differiscono nel modo in cui racchiudono gli identificatori e scrivono i
          placeholder, quindi scegli il dialetto per cui è stata scritta la query.{" "}
          <strong>SQL standard</strong> accetta i placeholder <C>?</C>, ma non i <C>$1</C>{" "}
          numerati di PostgreSQL; con <strong>PostgreSQL</strong> selezionato,{" "}
          <C>select * from t where id = $1 and x = ?</C> viene formattata così:
        </P>
        <Pre label="SQL formattato">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          Gli identificatori MySQL tra backtick come <C>`name`</C> e quelli di SQL Server tra
          parentesi quadre come <C>[name]</C> funzionano con i rispettivi dialetti. I placeholder
          vengono mantenuti così come sono, quindi puoi prima formattare una query di un ORM e
          sostituire i valori in seguito.
        </P>
      </Section>

      <Section title="Errori">
        <P>
          Quando il dialetto selezionato non riesce a leggere la query, lo strumento mostra un
          errore con riga e colonna invece di un risultato. In <strong>SQL standard</strong>, la
          query con <C>$1</C> vista sopra dà:
        </P>
        <Pre label="Errore">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          Una stringa o una parentesi non chiusa viene segnalata allo stesso modo. Il
          formattatore però non è un validatore: controlla solo ciò che gli serve per impaginare
          la query, quindi una query con il nome di una tabella mancante o una colonna
          sconosciuta può comunque essere formattata. Esegui la query nel tuo database per
          verificarla.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          La formattazione avviene nel tuo browser. La query non viene inviata a un server, non
          viene eseguita e non viene salvata, quindi i nomi di tabelle e colonne e i valori che
          contiene restano sul tuo computer.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="it">Formattatore JSON</ToolLink> per i risultati
            delle query restituiti come JSON.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="it">Da CSV a JSON</ToolLink> per i set di risultati
            esportati.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="it">Comparatore di testi</ToolLink> per confrontare
            la query formattata con l&apos;originale.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="it">Convertitore di timestamp Epoch</ToolLink>{" "}
            per le colonne di timestamp.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come formatto una query SQL?",
      answer:
        "Scegli il dialetto SQL, incolla la query e premi Formatta SQL. Ogni clausola come SELECT, FROM, WHERE, GROUP BY e ORDER BY inizia una riga, il suo contenuto è indentato di due spazi e le parole chiave vengono messe in maiuscolo.",
    },
    {
      question: "Il formattatore SQL valida la mia query?",
      answer:
        "Solo in parte. Una query che il dialetto selezionato non riesce a leggere, come una stringa o una parentesi non chiusa o la sintassi di un altro database, viene segnalata con riga e colonna. Tabelle mancanti, colonne sconosciute e altri errori che il database rileverebbe non vengono controllati.",
    },
    {
      question: "La formattazione può cambiare ciò che fa la mia query?",
      answer:
        "No. Cambiano solo gli spazi bianchi e le maiuscole delle parole chiave. Letterali stringa, identificatori tra virgolette e commenti restano esattamente come sono scritti, e un commento di riga -- mantiene il suo a capo, quindi il codice che lo segue non viene commentato.",
    },
    {
      question: "Quali dialetti SQL sono supportati?",
      answer:
        "SQL standard, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Amazon Redshift, DuckDB, Spark SQL, Trino / Presto, Hive e Db2. Scegli quello per cui è stata scritta la query, così i suoi identificatori, placeholder e parole chiave vengono riconosciuti.",
    },
  ],
};
