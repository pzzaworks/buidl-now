import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "Alle 15 Minuten", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "in Minute 0, zur Stunde 9, an Werktagen 1-5", "0 9 * * 1-5"],
  ["0 */2 * * *", "in Minute 0, alle 2 Stunden", "0 */2 * * *"],
  ["30 4 1,15 * *", "in Minute 30, zur Stunde 4, am Tag 1,15 des Monats", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "in Minute 0, zur Stunde 12, in den Monaten 1,7", "0 12 * 1,7 *"],
  ["5 4 * * sun", "in Minute 5, zur Stunde 4, am Sonntag", "5 4 * * 0"],
  ["@weekly", "in Minute 0, zur Stunde 0, am Sonntag", "0 0 * * 0"],
  ["@yearly", "in Minute 0, zur Stunde 0, am Tag 1 des Monats, im Januar", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "Läuft gemäß Zeitplan", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru: Crontab-Zeitplan erklären",
  features: [
    "Verständliche Beschreibung eines Crontab-Zeitplans mit 5 Feldern",
    "Feldaufschlüsselung mit Namen und Makros in Zahlen umgewandelt",
    "Nächste 5 Ausführungszeiten in ISO 8601 UTC",
    "Standard-Makros: @yearly, @annually, @monthly, @weekly, @daily und @hourly",
    "Zwölf gängige Ausdrücke per Klick laden",
  ],
  body: (
    <>
      <Section title="Eine Crontab-Zeile erklären">
        <P>
          Tippe die fünf Zeitplanfelder einer Crontab-Zeile in <strong>Cron-Ausdruck</strong> ein
          und klick auf <strong>Ausdruck parsen</strong> oder drück Enter. Lass den Befehlsteil
          weg: <C>30 4 1,15 * *</C>, nicht <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>. Das
          Ergebnis besteht aus drei Teilen:
        </P>
        <List>
          <Item>einer einzeiligen Beschreibung des Zeitplans;</Item>
          <Item>
            der <strong>Feldaufschlüsselung</strong>, die jedes der fünf Felder unter seinem Namen
            (Minute, Stunde, Tag des Monats, Monat, Wochentag) nach der Normalisierung zeigt, also
            so, wie es tatsächlich wirkt;
          </Item>
          <Item>
            der Liste <strong>Nächste 5 Ausführungszeiten (UTC)</strong> mit ISO-8601-Timestamps.
          </Item>
        </List>
        <P>
          Die Liste <strong>Gängige Cron-Ausdrücke</strong> lädt per Klick einen von zwölf
          typischen Zeitplänen, jeweils mit seiner Beschreibung beschriftet. Geparst wird mit der
          Open-Source-Bibliothek{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> in deinem
          Browser; nichts wird an einen Server gesendet.
        </P>
      </Section>

      <Section title="Die fünf Crontab-Felder">
        <Pre label="Crontab-Zeile">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          Jedes Feld akzeptiert <C>*</C> für einen beliebigen Wert, eine Zahl, eine Liste (
          <C>1,15</C>), einen Bereich (<C>1-5</C>) oder einen Schritt (<C>*/15</C>,{" "}
          <C>0-20/2</C>). Bei Monats- und Wochentagsnamen spielt Groß- und Kleinschreibung keine
          Rolle. Das Format ist in der Manpage{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext>{" "}
          beschrieben und, als POSIX-Grundlage, in der{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX-crontab
          </Ext>
          -Spezifikation, die keine Namen, Schritte oder Makros enthält.
        </P>
      </Section>

      <Section title="Beispiel-Zeitpläne">
        <P>
          Die Beschreibung und die normalisierten Felder, die das Tool für jeden Ausdruck zeigt.
          Namen werden zu Zahlen, <C>7</C> wird für Sonntag zu <C>0</C>, und Makros werden
          aufgelöst:
        </P>
        <Table
          caption="Crontab-Beispiele mit Beschreibung und Feldaufschlüsselung des Tools"
          head={["Ausdruck", "Beschreibung", "Feldaufschlüsselung"]}
          rows={exampleRows}
        />
        <P>
          Die Beschreibungen setzen sich aus kurzen Phrasen zusammen und decken einfache Zahlen,
          Listen, Bereiche und <C>*/n</C>-Schritte ab. Für alles andere, etwa einen Bereich mit
          Schritt (<C>0-20/2</C>), <C>L</C>, <C>#</C> oder einen Zeitplan, der beide Tagesfelder
          setzt, sagt das Tool <C>Läuft gemäß Zeitplan</C>, statt zu raten, und die Liste der
          Ausführungen ist die Stelle zum Nachprüfen.
        </P>
      </Section>

      <Section title="Nächste Ausführungszeiten und Zeitzonen">
        <P>
          Die Ausführungen werden in der lokalen Zeitzone deines Browsers berechnet und in UTC
          ausgegeben. Gestartet um 10:07 UTC listet <C>*/15 * * * *</C>:
        </P>
        <Pre label="Nächste 5 Ausführungszeiten (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          Bei festen Stunden zählt die Zeitzone. Der Cron-Daemon auf einem Server verwendet die
          Zeitzone des Servers (oft UTC), dort läuft <C>0 9 * * *</C> also um 09:00. In einem
          Browser mit Zeitzone Berlin im Winter listet das Tool denselben Ausdruck um{" "}
          <C>08:00:00.000Z</C>, weil es 09:00 Berliner Zeit auswertet. Vergleich die UTC-Zeiten mit
          der Uhr des Servers, nicht mit deiner eigenen.
        </P>
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Tag des Monats und Wochentag zusammen</strong>: Cron läuft, wenn eines der
            beiden Felder passt. <C>0 0 1-7 * 1</C> feuert an jedem Montag und an jedem der Tage 1
            bis 7, nicht nur am ersten Montag, und das Tool weist unter der Beschreibung darauf hin.
            Ein Feld, das jeden Tag abdeckt, etwa <C>1-31</C>, macht den Zeitplan deshalb täglich:{" "}
            <C>0 0 1-31 * 1</C> wird als <C>0 0 * * *</C> angezeigt, <C>Um Mitternacht jeden Tag</C>.
          </Item>
          <Item>
            <strong>Ein Tagesfeld, das mit <C>*</C> beginnt</strong>, kehrt die Regel um. Vixie
            cron und cronie laufen dann nur an Tagen, die zu beiden Feldern passen, deshalb feuert{" "}
            <C>0 0 */2 * 1</C> an Montagen, die auf einen ungeraden Tag des Monats fallen (im Januar
            2026 am 5. und am 19.), nicht an jedem Montag und jedem ungeraden Tag. Die Liste der
            Ausführungen folgt dieser Regel, cron-parser allein tut das nicht.
          </Item>
          <Item>
            <strong>Sechs Felder</strong>: Crontab hat kein Sekundenfeld, deshalb wird{" "}
            <C>0 30 9 * * *</C> abgelehnt mit{" "}
            <C>
              Ein Crontab-Zeitplan hat genau 5 Felder (Minute Stunde Tag-des-Monats Monat Wochentag)
              oder ist ein Makro wie @daily.
            </C>{" "}
            Dieselbe Meldung erscheint bei <C>@reboot</C>, das keinen anzeigbaren Zeitplan hat, und
            bei Makros, die Cron nicht definiert, etwa <C>@midnight</C>.
          </Item>
          <Item>
            <strong>Werte außerhalb des Bereichs</strong>: <C>60 * * * *</C> ergibt{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>, und <C>0 0 * * 8</C> ergibt{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>.
          </Item>
          <Item>
            <strong>Nicht unterstützte Zeichen</strong>: <C>a b c d e</C> ergibt{" "}
            <C>Invalid characters, got value: a</C>.
          </Item>
          <Item>
            <strong>Erweiterungen</strong>: Das Tool akzeptiert auch die cron-parser-Erweiterungen{" "}
            <C>L</C>, <C>#</C> und <C>?</C>. Standard-Vixie-cron und cronie tun das nicht, teste
            solche Zeitpläne also auf dem System, das sie ausführen wird.
          </Item>
          <Item>
            <strong>Prozentzeichen</strong>: Im Befehlsteil einer echten Crontab-Zeile startet ein
            nicht maskiertes <C>%</C> die Standardeingabe, deshalb muss <C>date +%F</C> als{" "}
            <C>date +\%F</C> geschrieben werden.
          </Item>
        </List>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Für bis zu 20 Ausführungszeiten, Ausdrücke mit 6 Feldern inklusive Sekunden und die
          vollständige Syntax-Referenz nutze den{" "}
          <ToolLink id="cron-parser" locale="de">Cron-Ausdruck-Parser</ToolLink>. Um einen Ausdruck
          über Dropdowns zu bauen, statt ihn zu tippen, nutze den{" "}
          <ToolLink id="cron-generator" locale="de">Cron-Generator</ToolLink>. Um eine
          Ausführungszeit mit einem Unix-Timestamp in deinen Logs zu vergleichen, nutze den{" "}
          <ToolLink id="epoch-converter" locale="de">Epoch-Konverter</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was bedeutet */15 * * * * in Crontab?",
      answer:
        "Er läuft alle 15 Minuten: in den Minuten 0, 15, 30 und 45 jeder Stunde, jeden Tag. Das */15 im Minutenfeld ist ein Schritt über den gesamten Bereich 0-59.",
    },
    {
      question: "Wie lasse ich einen Cron-Job nur an Werktagen laufen?",
      answer:
        "Trag 1-5 (oder MON-FRI) ins Wochentagsfeld ein. 0 9 * * 1-5 läuft von Montag bis Freitag um 09:00, was das Tool als „in Minute 0, zur Stunde 9, an Werktagen 1-5“ beschreibt.",
    },
    {
      question: "Ist Sonntag in Cron 0 oder 7?",
      answer:
        "Beides. Wochentag 0 und 7 sind Sonntag, und das Tool normalisiert 7 in der Feldaufschlüsselung zu 0. Montag ist 1 und Samstag ist 6.",
    },
    {
      question: "Warum lehnt das Tool meinen Ausdruck mit 6 Feldern ab?",
      answer:
        "Eine Crontab-Zeile hat genau fünf Zeitplanfelder, beginnend mit der Minute. Ein sechstes Feld für Sekunden ist ein Feature mancher Bibliotheken und Scheduler, nicht von Cron. Für Ausdrücke mit 6 Feldern nutze den CRON-Ausdruck-Parser auf dieser Seite.",
    },
    {
      question: "Welche Zeitzone verwendet Cron?",
      answer:
        "Die Zeitzone der Maschine oder des Dienstes, auf dem der Cron-Daemon läuft, und das ist auf vielen Servern UTC. Dieses Tool wertet den Zeitplan in der Zeitzone deines Browsers aus und listet die Ausführungen in UTC, prüf also die Zeitzone des Servers, bevor du dich auf eine feste Stunde verlässt.",
    },
  ],
};
