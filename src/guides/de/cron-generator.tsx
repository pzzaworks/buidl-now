import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Cron-Ausdruck-Generator",
  features: [
    "5-Feld-Cron-Ausdruck über Dropdowns zusammenstellen",
    "Sechs Presets für gängige Zeitpläne per Klick",
    "Schrittwerte für Minuten und Stunden, Werktage und Wochenenden",
    "Verständliche Beschreibung des Ausdrucks in Klartext",
    "Ausdruck mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Cron-Ausdruck über Dropdowns zusammenstellen">
        <P>
          Wähle in jedem der fünf Dropdowns einen Wert, <strong>Minute</strong>,{" "}
          <strong>Stunde</strong>, <strong>Tag des Monats</strong>, <strong>Monat</strong> und{" "}
          <strong>Wochentag</strong>, und das Feld <strong>Cron-Ausdruck</strong> aktualisiert sich
          laufend, mit einem Kopier-Button daneben. Darunter liest dir das Feld{" "}
          <strong>Menschenlesbare Beschreibung</strong> den Ausdruck in Klartext vor, damit du
          prüfen kannst, ob du gebaut hast, was du wolltest. Jedes Feld startet mit{" "}
          <strong>Jede (*)</strong>, was <C>* * * * *</C> ergibt, „Jede Minute“, und{" "}
          <strong>Auf Standard zurücksetzen</strong> bringt dich dorthin zurück.
        </P>
        <P>
          Die Zeile <strong>Schnell-Presets</strong> füllt alle fünf Felder auf einmal: Jede
          Minute, Jede Stunde, Jeden Tag um Mitternacht, Jeden Tag um 12 Uhr mittags, Jeden Montag
          um 9 Uhr und Jeden Werktag um 9 Uhr. Ein Preset ist nur ein Ausgangspunkt; danach kannst
          du jedes Dropdown ändern. Jeden Werktag um 9 Uhr setzt zum Beispiel <C>0 9 * * 1-5</C>,
          beschrieben als „In Minute 0, um 9:00, an Werktagen“.
        </P>
      </Section>

      <Section title="Was die einzelnen Dropdowns bieten">
        <Table
          caption="Verfügbare Werte in jedem Feld"
          head={["Feld", "Optionen", "Bereich"]}
          rows={[
            ["Minute", <>Jede, <C>*/5</C>, <C>*/10</C>, <C>*/15</C>, <C>*/30</C> oder eine einzelne Minute</>, "0-59"],
            ["Stunde", <>Jede, <C>*/2</C>, <C>*/4</C>, <C>*/6</C>, <C>*/12</C> oder eine einzelne Stunde</>, "0-23"],
            ["Tag des Monats", "Jede oder ein einzelner Tag", "1-31"],
            ["Monat", "Jede oder ein Monat nach Namen (gespeichert als seine Nummer)", "1-12"],
            ["Wochentag", <>Jede, Werktage (<C>1-5</C>), Wochenenden (<C>0,6</C>) oder ein einzelner Tag</>, "0-6, Sonntag ist 0"],
          ]}
        />
        <P>
          Die Stundenliste zeigt Werte als <C>09:00</C>, damit du sie schnell überfliegen kannst,
          aber nur die Stunde landet im Ausdruck; die Minuten kommen aus dem Feld Minute. Minute 30
          mit Stunde <C>*/2</C> ergibt also <C>30 */2 * * *</C>, „In Minute 30, alle 2 Stunden“,
          und Minute 0, Stunde 0, Tag des Monats 1 und Monat Januar ergeben <C>0 0 1 1 *</C>, „In
          Minute 0, um 0:00, am 1. Tag des Monats, im Januar“.
        </P>
        <P>
          Die Dropdowns decken Einzelwerte, ein paar Schrittwerte und die zwei Wochentag-Sets ab.
          Cron selbst akzeptiert auch Listen wie <C>0,30</C>, Bereiche wie <C>9-17</C>, Schritte in
          jedem Feld sowie Monats- und Tagesnamen. Dafür kopierst du den erzeugten Ausdruck,
          bearbeitest ihn von Hand und fügst ihn dann in den{" "}
          <ToolLink id="cron-parser" locale="de">Cron-Ausdruck-Parser</ToolLink> ein, um die
          nächsten Ausführungszeiten zu sehen. Die Anleitung zum Parser enthält auch den
          vollständigen Syntax-Spickzettel.
        </P>
      </Section>

      <Section title="Die Beschreibung richtig lesen">
        <P>
          Die Beschreibung wird Feld für Feld aufgebaut und mit Kommas verbunden. Sie ist ein
          schneller Check, kein Zeitplan-Simulator, folgt aber den Regeln, die Cron beim Ausführen
          des Jobs anwendet:
        </P>
        <List>
          <Item>
            <strong>Eine Schritt- oder <C>*</C>-Minute mit fester Stunde läuft mehrmals.</strong>{" "}
            <C>*/15 9 * * *</C> wird als „Alle 15 Minuten, von 9:00 bis 9:45“ beschrieben: vier
            Ausführungen, um 09:00, 09:15, 09:30 und 09:45. <C>* 9 * * *</C> lautet „Jede Minute,
            von 9:00 bis 9:59“, also 60 Ausführungen. Für eine einzige Ausführung setzt du das Feld
            Minute auf eine Zahl: Minute 0 mit Stunde 9 ergibt <C>0 9 * * *</C>, „In Minute 0, um
            9:00“.
          </Item>
          <Item>
            <strong>Eine Schritt-Minute mit einer Schritt-Stunde.</strong> <C>*/15 */2 * * *</C>{" "}
            lautet „Alle 15 Minuten, alle 2 Stunden“. Beide Schritte gelten: Der Job läuft alle 15
            Minuten in jeder zweiten Stunde, von 00:00 bis 00:45, dann von 02:00 bis 02:45 und so
            weiter.
          </Item>
          <Item>
            <strong>Tag des Monats und Wochentag zusammen bedeuten: einer der beiden Tage.</strong>{" "}
            <C>0 0 15 * 1</C> wird als „In Minute 0, um 0:00, am 15. Tag des Monats oder am Montag“
            beschrieben. Standard-Cron führt den Job am 15. <em>und</em> an jedem Montag aus: Wenn
            beide Tagesfelder eingeschränkt sind, zählt ein Tag, der zu einem der beiden passt. Das{" "}
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)-Handbuch</Ext>{" "}
            beschreibt das ausdrücklich. Ein Monat schränkt trotzdem beide ein, deshalb lautet{" "}
            <C>0 9 1 1 1-5</C> „In Minute 0, um 9:00, am 1. Tag des Monats oder an Werktagen, im
            Januar“. Lass eines der beiden Tagesfelder auf Jede, um nur nach dem anderen
            einzuschränken.
          </Item>
          <Item>
            <strong>Uhrzeiten erscheinen im 24-Stunden-Format.</strong> Stunde 0 ist 0:00
            (Mitternacht) und Stunde 12 ist 12:00 (Mittag). Der Ausdruck selbst verwendet immer die
            24-Stunden-Uhr.
          </Item>
        </List>
        <P>
          Im Zweifel fügst du den Ausdruck in den{" "}
          <ToolLink id="cron-parser" locale="de">Parser</ToolLink> oder in{" "}
          <ToolLink id="crontab-guru" locale="de">Crontab Guru</ToolLink> ein, die die tatsächlichen
          nächsten Ausführungszeiten auflisten.
        </P>
      </Section>

      <Section title="Wo du den Ausdruck verwendest">
        <P>
          Die Ausgabe ist das klassische Fünf-Feld-Format aus Unix-Cron, beschrieben in der{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX-crontab-Spezifikation
          </Ext>
          . Dieselben fünf Felder funktionieren in den meisten Schedulern, mit kleinen
          Unterschieden:
        </P>
        <Pre label="crontab -e">{`
# minute hour day-of-month month day-of-week  command
0 9 * * 1-5  /usr/local/bin/backup.sh
`}</Pre>
        <Pre label="GitHub Actions">{`
on:
  schedule:
    - cron: "0 9 * * 1-5"
`}</Pre>
        <Pre label="Kubernetes CronJob">{`
spec:
  schedule: "0 9 * * 1-5"
  timeZone: "Etc/UTC"
`}</Pre>
        <List>
          <Item>
            Eine crontab-Zeile läuft in der Zeitzone des Servers.{" "}
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              Zeitpläne in GitHub Actions
            </Ext>{" "}
            laufen immer in UTC, können verspätet starten, wenn die Runner ausgelastet sind, und
            laufen höchstens alle 5 Minuten.
          </Item>
          <Item>
            Ein{" "}
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              Kubernetes-CronJob
            </Ext>{" "}
            nutzt die Zeitzone des Controllers, solange du nicht <C>timeZone</C> setzt.
          </Item>
          <Item>
            Quartz und Spring erwarten sechs oder mehr Felder, beginnend mit Sekunden, deshalb
            braucht ein Fünf-Feld-Ausdruck aus diesem Tool dort eine führende <C>0</C>. Quartz
            verlangt außerdem <C>?</C> in einem der beiden Tagesfelder.
          </Item>
        </List>
        <P>
          Weil die gewählte Stunde in der Zeitzone gelesen wird, die der Scheduler verwendet, solltest
          du die zuerst klären. 9 Uhr auf einem UTC-Server ist nicht 9 Uhr in deinem Büro. Um eine
          geplante Ausführung in einen Unix-Timestamp umzurechnen und mit Logs zu vergleichen,
          nutze den <ToolLink id="epoch-converter" locale="de">Epoch-Konverter</ToolLink>.
        </P>
      </Section>

      <Section title="Läuft in deinem Browser">
        <P>
          Ausdruck und Beschreibung werden per JavaScript direkt auf der Seite erzeugt, während du
          die Dropdowns änderst. Nichts wird an einen Server gesendet oder gespeichert, und das Tool
          plant oder startet nichts: Es schreibt nur den Text, den du in deinen eigenen Scheduler
          einfügst.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie erstelle ich einen Cron-Ausdruck für jeden Werktag um 9 Uhr?",
      answer:
        "Klick auf das Preset „Jeden Werktag um 9 Uhr“ oder setze Minute auf 0, Stunde auf 9 und Wochentag auf Werktage (1-5). Das Ergebnis ist 0 9 * * 1-5. Er läuft um 09:00 in der Zeitzone des Schedulers, in den du ihn einfügst.",
    },
    {
      question: "Was bedeutet */15 in einem Cron-Ausdruck?",
      answer:
        "Das ist ein Schritt: jeder 15. Wert des Feldes, beginnend beim kleinsten. Im Minutenfeld läuft */15 in den Minuten 0, 15, 30 und 45 jeder Stunde, die die anderen Felder zulassen.",
    },
    {
      question: "Warum läuft mein Job an mehr Tagen als erwartet?",
      answer:
        "Wenn du sowohl Tag des Monats als auch Wochentag setzt, führt Standard-Cron den Job aus, sobald eines von beiden passt, und die Beschreibung sagt das auch: 0 0 15 * 1 lautet „am 15. Tag des Monats oder am Montag“ und läuft am 15. und an jedem Montag. Lass eines der beiden Felder auf Jede (*), um nur nach dem anderen einzuschränken.",
    },
    {
      question: "Kann ich Ausdrücke mit Bereichen oder Listen bauen?",
      answer:
        "Die Dropdowns bieten Einzelwerte, ein paar Schrittwerte und die Sets für Werktage und Wochenenden. Für Listen wie 0,30 oder Bereiche wie 9-17 kopierst du den Ausdruck, bearbeitest ihn von Hand und prüfst die Ausführungszeiten mit dem Cron-Ausdruck-Parser.",
    },
    {
      question: "Verwendet der Cron-Generator meine Zeitzone?",
      answer:
        "Nein. Ein Cron-Ausdruck hat keine eigene Zeitzone. Die gewählten Stunden werden in der Zeitzone des Systems gelesen, das den Job ausführt, und das ist bei GitHub Actions und vielen Servern UTC.",
    },
  ],
};
