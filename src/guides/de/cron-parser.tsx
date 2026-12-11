import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "Alle 5 Minuten", "10:10, 10:15, 10:20 am 15. Jan."],
  ["30 3 * * *", "Täglich um 03:30", "16., 17., 18. Jan. um 03:30"],
  ["0 9 * * 1-5", "Werktags um 09:00", "Fr 16. Jan., Mo 19. Jan., Di 20. Jan. um 09:00"],
  ["0 0 1 * *", "Mitternacht am 1. jedes Monats", "1. Feb., 1. März, 1. Apr. um 00:00"],
  ["0 */6 * * *", "Alle 6 Stunden, zur vollen Stunde", "15. Jan. 12:00, 15. Jan. 18:00, 16. Jan. 00:00"],
  ["*/15 9-17 * * 1-5", "Alle 15 Minuten, 09:00 bis 17:45, werktags", "10:15, 10:30, 10:45 am 15. Jan."],
  ["0 0 1,15 * *", "Mitternacht am 1. und 15.", "1. Feb., 15. Feb., 1. März"],
  ["0 12 * * SUN", "Sonntags um 12 Uhr mittags", "18. Jan., 25. Jan., 1. Feb. um 12:00"],
  ["0 0 L * *", "Mitternacht am letzten Tag des Monats", "31. Jan., 28. Feb., 31. März"],
  ["0 0 * * 5L", "Mitternacht am letzten Freitag des Monats", "30. Jan., 27. Feb., 27. März"],
  ["0 0 * * 1#1", "Mitternacht am ersten Montag des Monats", "2. Feb., 2. März, 6. Apr."],
  ["@weekly", "Sonntags um Mitternacht", "18. Jan., 25. Jan., 1. Feb."],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Cron-Ausdruck-Parser",
  features: [
    "Verständliche Beschreibung eines Cron-Ausdrucks in Klartext",
    "Nächste 1 bis 20 Ausführungszeiten in ISO 8601 UTC",
    "Ausdrücke mit 5 Feldern und mit 6 Feldern (Sekunden)",
    "Bereiche, Listen, Schritte, L, #, H und Makros im Stil von @daily",
    "Presets für gängige Zeitpläne per Klick",
  ],
  body: (
    <>
      <Section title="Cron-Ausdruck parsen">
        <P>
          Tippe oder füge einen Ausdruck wie <C>*/5 * * * *</C> ein, wähle, wie viele kommende
          Ausführungen du sehen willst (1 bis 20), und klick auf <strong>Ausdruck parsen</strong>.
          Du bekommst eine einzeilige Beschreibung des Zeitplans und die nächsten
          Ausführungszeiten als ISO-8601-Timestamps in UTC, fertig zum Kopieren. Bei einem
          ungültigen Ausdruck erscheint stattdessen der Fehler des Parsers, zum Beispiel{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>.
        </P>
        <P>
          Der Zeitplan wird mit der Open-Source-Bibliothek{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> (Version 5.4) in
          deinem Browser berechnet, in der lokalen Zeitzone deines Browsers, und dann in UTC
          ausgegeben. Das Tool sendet den Ausdruck an keinen Server und speichert ihn nicht. Die
          Beschreibung deckt Minuten, Stunden, Tage, Monate und Wochentage ab; für Formen, für die
          sie keinen Satz hat (ein Sekundenwert ungleich 0, <C>L</C>, <C>#</C> oder beide
          Tagesfelder gesetzt), sagt sie „Läuft gemäß Zeitplan“, und maßgeblich ist dann die Liste
          der Ausführungen. Um{" "}
          <ToolLink id="cron-generator" locale="de">einen Cron-Ausdruck visuell zu bauen</ToolLink>
          , nutze den Generator und füge das Ergebnis dann hier ein.
        </P>
      </Section>

      <Section title="Cron-Syntax-Spickzettel">
        <P>
          Ein Standard-Ausdruck hat fünf Felder, getrennt durch Leerzeichen. Gibst du sechs an, ist
          das erste die Sekunde.
        </P>
        <Table
          head={["Feld", "Erlaubte Werte", "Hinweise"]}
          rows={[
            ["Sekunde (optional, nur bei 6 Feldern)", "0-59", "Erstes Feld, wenn es sechs gibt"],
            ["Minute", "0-59", ""],
            ["Stunde", "0-23", "24-Stunden-Uhr"],
            ["Tag des Monats", "1-31", <>Auch <C>L</C></>],
            ["Monat", "1-12", <><C>JAN</C>-<C>DEC</C> funktionieren auch</>],
            ["Wochentag", "0-7", <>0 und 7 sind Sonntag; <C>SUN</C>-<C>SAT</C> funktionieren auch</>],
          ]}
        />
        <Table
          head={["Syntax", "Bedeutung", "Beispiel"]}
          rows={[
            [<C key="c">*</C>, "Beliebiger Wert", <><C>* * * * *</C> jede Minute</>],
            [<C key="c">?</C>, "Beliebiger Wert (Alias für *)", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "Liste", <><C>0 0 1,15 * *</C> am 1. und 15.</>],
            [<C key="c">-</C>, "Bereich", <><C>0 9 * * 1-5</C> Montag bis Freitag</>],
            [<C key="c">/</C>, "Schritt", <><C>*/5</C> jeder 5. Wert; <C>5/15</C> bedeutet 5, 20, 35, 50</>],
            [<C key="c">L</C>, "Letzter", <><C>L</C> im Tag des Monats ist der letzte Tag; <C>5L</C> im Wochentag ist der letzte Freitag</>],
            [<C key="c">#</C>, "N-ter Wochentag des Monats", <><C>1#1</C> erster Montag, <C>2#3</C> dritter Dienstag</>],
            [<C key="c">H</C>, "Ein für dich gewählter Wert", <><C>H 3 * * *</C> läuft einmal in Stunde 3; hier ist die Minute bei jedem Parsen zufällig</>],
          ]}
        />
        <P>
          Makros: <C>@yearly</C> (dasselbe wie <C>@annually</C>), <C>@monthly</C>, <C>@weekly</C>,{" "}
          <C>@daily</C>, <C>@hourly</C>, außerdem <C>@minutely</C>, <C>@secondly</C>,{" "}
          <C>@weekdays</C> und <C>@weekends</C>. Sie müssen kleingeschrieben sein. <C>@reboot</C>,{" "}
          <C>@midnight</C> und das Quartz-<C>W</C> (nächster Werktag) werden nicht unterstützt und
          liefern einen Fehler.
        </P>
      </Section>

      <Section title="Gängige Cron-Beispiele">
        <P>
          Die nächsten drei Ausführungen jedes Ausdrucks, gezählt ab 2026-01-15 10:07 UTC (einem
          Donnerstag), mit UTC als Zeitzone. Klick im Tool auf ein Preset oder füge eine beliebige
          Zeile ein, um sie mit deiner eigenen Uhr abzugleichen.
        </P>
        <Table head={["Ausdruck", "Bedeutung", "Nächste 3 Ausführungen (UTC)"]} rows={exampleRows} />
        <P>
          Eine Falle: Wenn Tag des Monats und Wochentag beide gesetzt sind, läuft Cron, sobald{" "}
          <em>einer von beiden</em> passt. <C>0 0 1-7 * 1</C> ist nicht „der erste Montag“; er
          feuert an jedem Montag und an jedem der Tage 1 bis 7 (19. Jan., 26. Jan., 1. Feb., 2.
          Feb.). Nimm <C>0 0 * * 1#1</C> für den ersten Montag.
        </P>
      </Section>

      <Section title="5 Felder vs. 6 Felder (Sekunden) vs. Quartz">
        <List>
          <Item>
            <strong>Unix-Cron (5 Felder)</strong>: Minute, Stunde, Tag des Monats, Monat, Wochentag.
            Das verwenden crontab-Dateien, und die kleinste Einheit ist eine Minute.
          </Item>
          <Item>
            <strong>6 Felder mit Sekunden zuerst</strong>: verwendet von cron-parser und mehreren
            anderen JavaScript-Schedulern. <C>0 30 9 * * *</C> ist jeden Tag 09:30:00, und{" "}
            <C>*/10 * * * * *</C> läuft alle 10 Sekunden (10:07:10, 10:07:20, 10:07:30).
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>{" "}
            (Java): 6 oder 7 Felder, Sekunden zuerst und optional ein Jahr am Ende. Eines der beiden
            Tagesfelder muss <C>?</C> sein, und der Wochentag läuft von 1 bis 7 mit 1 als Sonntag.
          </Item>
        </List>
        <P>
          Dieser Parser liest die Unix-Nummerierung, ein eingefügter Quartz-Ausdruck kann hier also
          etwas anderes bedeuten: Quartz <C>0 0 12 ? * 2</C> ist Montag 12 Uhr, hier aber ist Tag 2
          ein Dienstag. Ein Ausdruck mit 7 Feldern samt Jahr wird mit „too many fields“
          abgelehnt. Bevor du einen Zeitplan zwischen Systemen kopierst, prüf, welchen Dialekt das
          Zielsystem verwendet.
        </P>
      </Section>

      <Section title="Zeitzonen und Sommerzeit">
        <P>
          Ein Cron-Daemon wertet den Ausdruck in seiner eigenen Zeitzone aus, und das ist auf vielen
          Servern und gehosteten Schedulern UTC. <C>0 9 * * *</C> auf einer UTC-Maschine läuft um
          09:00 UTC, also im Winter um 04:00 in New York. Dieses Tool wertet den Ausdruck in der
          Zeitzone deines Browsers aus und gibt UTC aus; auf einem Laptop mit Zeitzone Berlin im
          Januar listet <C>0 9 * * *</C> deshalb <C>08:00:00.000Z</C>. Läuft dein Server in UTC,
          kannst du den Stundenanteil der Ausgabe nur dann als die Stunde lesen, zu der der Job dort
          läuft, wenn deine eigene Uhr ebenfalls auf UTC steht.
        </P>
        <P>
          Die Sommerzeit verschiebt lokale Zeitpläne gegenüber UTC. Mit der Zeitzone{" "}
          <C>America/New_York</C> läuft <C>0 9 * * *</C> bis zum 7. März 2026 um 14:00Z und ab dem
          8. März um 13:00Z. In dieser Nacht gibt es 02:30 nicht, und cron-parser führt{" "}
          <C>30 2 * * *</C> stattdessen um 03:30 Ortszeit aus; am 1. November 2026, wenn 01:30
          zweimal vorkommt, führt er <C>30 1 * * *</C> nur einmal aus. Andere Cron-Implementierungen
          behandeln diese Stunden anders, also halte Jobs aus dem Fenster von 01:00 bis 03:00 heraus
          oder plane in UTC. Zum Abgleich mit Logs kannst du{" "}
          <ToolLink id="epoch-converter" locale="de">
            Ausführungszeiten in Unix-Timestamps umrechnen
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Cron im Code parsen">
        <P>
          Dieselbe Bibliothek läuft in Node.js. Übergib <C>tz</C>, um die Zeitzone festzulegen, und{" "}
          <C>currentDate</C>, um ab einem festen Zeitpunkt zu zählen:
        </P>
        <Pre label="JavaScript (npm install cron-parser)">{`
import { CronExpressionParser } from "cron-parser";

const interval = CronExpressionParser.parse("*/15 9-17 * * 1-5", {
  currentDate: "2026-01-15T10:07:00Z",
  tz: "UTC",
});

for (const date of interval.take(3)) {
  console.log(date.toDate().toISOString());
}
// 2026-01-15T10:15:00.000Z
// 2026-01-15T10:30:00.000Z
// 2026-01-15T10:45:00.000Z
`}</Pre>
        <P>
          In Python erledigt <Ext href="https://pypi.org/project/croniter/">croniter</Ext> dieselbe
          Aufgabe:
        </P>
        <Pre label="Python (pip install croniter)">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          Ein <C>try</C>/<C>catch</C> um <C>CronExpressionParser.parse</C> dient gleichzeitig als
          Validator: Es wirft bei Werten außerhalb des Bereichs, unbekannten Zeichen und mehr als
          sechs Feldern. Hintergrund zum Format findest du auf{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipedia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie lese ich einen Cron-Ausdruck?",
      answer:
        "Lies die fünf Felder von links nach rechts: Minute, Stunde, Tag des Monats, Monat und Wochentag. Ein Stern steht für jeden Wert, 30 3 * * * ist also Minute 30 der Stunde 3 an jedem Tag, das heißt täglich um 03:30. Bei sechs Feldern ist das erste die Sekunde.",
    },
    {
      question: "Was bedeutet */5 in Cron?",
      answer:
        "Das ist ein Schritt: jeder fünfte Wert des Feldes, beginnend beim kleinsten. Im Minutenfeld bedeutet */5 die Minuten 0, 5, 10 und so weiter bis 55, der Job läuft also alle 5 Minuten. Ein Startwert verschiebt den Versatz: 5/15 bedeutet die Minuten 5, 20, 35 und 50.",
    },
    {
      question: "Wie sehe ich die nächsten Ausführungszeiten eines Cron-Jobs?",
      answer:
        "Füge den Ausdruck oben in den Parser ein, wähle, wie viele Ausführungen du willst (bis zu 20), und klick auf „Ausdruck parsen“. Das Tool listet die kommenden Ausführungen als ISO-8601-Timestamps in UTC, berechnet in der Zeitzone deines Browsers. Im Code liefern take() von cron-parser oder get_next() von croniter dieselbe Liste.",
    },
    {
      question: "Was ist der Unterschied zwischen Cron mit 5 und mit 6 Feldern?",
      answer:
        "Ein Ausdruck mit 5 Feldern beginnt mit Minuten, das kürzeste Intervall ist also eine Minute. Ein Ausdruck mit 6 Feldern fügt vorne ein Sekundenfeld hinzu, das Bibliotheken wie cron-parser unterstützen: 0 30 9 * * * ist jeden Tag 09:30:00. Auch Quartz stellt die Sekunden an den Anfang und erlaubt ein siebtes Feld für das Jahr.",
    },
    {
      question: "Verwendet Cron UTC oder Ortszeit?",
      answer:
        "Cron verwendet die Zeitzone der Maschine oder des Dienstes, auf dem es läuft, und viele Server und gehostete Scheduler nutzen UTC. Dieses Tool wertet den Ausdruck in der Zeitzone deines Browsers aus und gibt die Ergebnisse in UTC aus. Wenn ein Job zu einer unerwarteten Stunde feuert, vergleich die Zeitzone des Servers mit der, die du im Kopf hattest.",
    },
    {
      question: "Was bedeuten L und # in Cron?",
      answer:
        "L steht für „letzter“: L im Feld Tag des Monats ist der letzte Tag des Monats, und 5L im Feld Wochentag ist der letzte Freitag. # wählt den n-ten Wochentag des Monats, 1#1 ist also der erste Montag und 2#3 der dritte Dienstag. Beides sind Erweiterungen, die die klassische Unix-crontab nicht akzeptiert, cron-parser aber schon.",
    },
  ],
};
