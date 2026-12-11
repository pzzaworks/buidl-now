import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Epoch-Konverter: Unix-Timestamp in Datum und zurück",
  features: [
    "Aktuelle Unix-Epochenzeit live",
    "Unix-Timestamp in ISO-8601-Datum (UTC)",
    "Datum in Unix-Timestamp",
    "Automatische Erkennung von Sekunden, Millisekunden, Mikrosekunden und Nanosekunden",
    "Stapelkonvertierung, ein Timestamp pro Zeile",
    "Sekunden in Tage, Stunden, Minuten und Sekunden",
  ],
  body: (
    <>
      <Section title="Einen Unix-Timestamp umrechnen">
        <P>
          Das Feld ganz oben zeigt die aktuelle Unix-Epochenzeit in Sekunden, jede Sekunde
          aktualisiert, und darunter denselben Moment als UTC-Datum. Darunter liegen vier Bereiche:
        </P>
        <List>
          <Item>
            <strong>Timestamp und Datum.</strong> Tippe oder füge einen Timestamp ein, und das
            ISO-8601-Datum erscheint schon beim Tippen, mit der erkannten Einheit (<C>s</C>,{" "}
            <C>ms</C>, <C>µs</C> oder <C>ns</C>) neben dem Feld. Es geht auch andersherum: Tippe
            ein Datum in das zweite Feld, und der Timestamp in Sekunden erscheint. Ein Klick auf{" "}
            <strong>Timestamp in menschenlesbares Datum</strong> bei leerem Feld lädt die aktuelle
            Sekunde.
          </Item>
          <Item>
            <strong>Manuelle Datumseingabe.</strong> Trag Jahr, Monat und Tag ein, optional
            Stunde, Minute und Sekunde, um den Timestamp in Sekunden zu erhalten. Diese Felder
            werden in der lokalen Zeitzone deines Browsers gelesen.
          </Item>
          <Item>
            <strong>Stapelkonvertierung.</strong> Füge viele Timestamps ein, einen pro Zeile, und
            rechne sie alle auf einmal um.
          </Item>
          <Item>
            <strong>Sekunden in Tage, Stunden, Minuten.</strong> Zerlegt eine Dauer in ihre Teile:{" "}
            <C>90061</C> wird zu <C>1 Tag, 1 Stunde, 1 Minute, 1 Sekunde</C>.
          </Item>
        </List>
        <P>
          Alles wird in deinem Browser berechnet; das Tool sendet und speichert deine Timestamps
          nicht.
        </P>
      </Section>

      <Section title="Sekunden oder Millisekunden?">
        <P>
          Ein Unix-Timestamp zählt die Zeit seit 1970-01-01T00:00:00Z, aber Systeme zählen in
          unterschiedlichen Einheiten: Unix-Tools und die meisten APIs nutzen Sekunden,
          JavaScript nutzt Millisekunden, und manche Datenbanken, Tracing-Systeme und
          hochauflösende Logs nutzen Mikro- oder Nanosekunden. Der Konverter wählt die Einheit
          anhand der Größe der Zahl:
        </P>
        <Table
          caption="Timestamp-Einheiten und wie sie erkannt werden"
          head={["Einheit", "Stellen heute", "In dieser Einheit gelesen, wenn der Wert", "2024-01-01T00:00:00Z"]}
          rows={[
            ["Sekunden (s)", "10", "unter 10^11 liegt", <C key="e">1704067200</C>],
            ["Millisekunden (ms)", "13", "von 10^11 bis 10^14 reicht", <C key="e">1704067200000</C>],
            ["Mikrosekunden (µs)", "16", "von 10^14 bis 10^17 reicht", <C key="e">1704067200000000</C>],
            ["Nanosekunden (ns)", "19", "10^17 oder mehr beträgt", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          Größenordnungen zu vergleichen statt Stellen zu zählen, hält kurze und negative Werte
          korrekt. <C>946684800</C> hat nur 9 Stellen, wird aber als Sekunden gelesen und ergibt{" "}
          <C>2000-01-01T00:00:00.000Z</C>, <C>0</C> ist die Epoche selbst, und <C>-86400</C> ist
          einen Tag früher, <C>1969-12-31T00:00:00.000Z</C>. Auch ein Dezimalbruch wird
          akzeptiert, ein Python-Wert aus <C>time.time()</C> wie <C>1700000000.123</C> wird also
          zu <C>2023-11-14T22:13:20.123Z</C>.
        </P>
        <P>
          Zwei Grenzen solltest du kennen. Die Ausgabe hat Millisekunden-Genauigkeit, zusätzliche
          Mikro- und Nanosekunden-Stellen fallen also weg: <C>1704067200123456789</C> erscheint als{" "}
          <C>2024-01-01T00:00:00.123Z</C>. Und die Bereiche überschneiden sich nur an den Rändern:
          Ein Millisekunden-Timestamp von vor dem 1973-03-03 (unter 10^11) wird als Sekunden
          gelesen, und ein Sekundenwert nach dem Jahr 5138 würde als Millisekunden gelesen.
        </P>
      </Section>

      <Section title="Die aktuelle Epoche in deiner Sprache">
        <P>
          Jede Zeile sagt dazu, ob sie Sekunden oder Millisekunden liefert; beides zu
          verwechseln, ist der häufigste Timestamp-Bug.
        </P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC, ISO 8601 und Zeitzonen">
        <P>
          Ein Unix-Timestamp hat keine Zeitzone: Er bezeichnet einen einzigen Zeitpunkt, überall
          derselbe. Der Konverter gibt diesen Zeitpunkt im ISO-8601-Format in UTC aus, zum
          Beispiel <C>2024-01-01T00:00:00.000Z</C>. Das <C>Z</C> am Ende bedeutet UTC (Offset
          null). Um ihn in Ortszeit zu lesen, addierst du deinen Offset: Derselbe Zeitpunkt ist
          09:00 am 1. Januar in Tokio (UTC+9) und 19:00 am 31. Dezember in New York (UTC-5).
          Unix-Zeit ignoriert außerdem Schaltsekunden, jeder Tag hat also genau 86.400 Sekunden.
        </P>
        <SubSection title="Wie eingegebene Datumsangaben gelesen werden">
          <List>
            <Item>
              Mit <C>Z</C> oder einem Offset ist das Datum eindeutig:{" "}
              <C>2024-01-01T03:00:00+03:00</C> ergibt <C>1704067200</C>.
            </Item>
            <Item>
              Ein Datum allein, etwa <C>2024-01-01</C>, ist Mitternacht UTC und ergibt ebenfalls{" "}
              <C>1704067200</C>.
            </Item>
            <Item>
              Datum und Uhrzeit ohne Offset, etwa <C>2024-01-01T00:00:00</C>, sowie die Felder
              der Manuellen Datumseingabe verwenden die lokale Zeitzone deines Browsers. Häng{" "}
              <C>Z</C> an, wenn du UTC meinst.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Timestamps im Stapel umrechnen">
        <P>
          Kopiere eine Spalte mit Timestamps aus einem Log, einer CSV-Datei oder einem
          Datenbankergebnis, füge sie in die Stapelkonvertierung ein und klick auf den Button.
          Jede Zeile wird einzeln umgerechnet, mit eigener Einheitenerkennung, Sekunden und
          Millisekunden dürfen also gemischt sein. Leerzeilen werden übersprungen, und alles, was
          kein Timestamp ist, wird als Ungültig markiert:
        </P>
        <Pre label="Timestamps (einer pro Zeile)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="Ergebnisse">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → Invalid`}</Pre>
        <P>
          Das Ergebnis hat einen Kopier-Button, sodass du die umgerechnete Spalte zurück in deine
          Notizen oder dein Ticket einfügen kannst.
        </P>
      </Section>

      <Section title="Das Jahr-2038-Problem">
        <P>
          Viele ältere Systeme speichern Unix-Zeit als vorzeichenbehafteten 32-Bit-Integer in
          Sekunden. Sein größter Wert ist 2<sup>31</sup> - 1 = <C>2147483647</C>, also{" "}
          <C>2038-01-19T03:14:07.000Z</C>. Eine Sekunde später springt der Zähler auf{" "}
          <C>-2147483648</C> um, was diese Systeme als <C>1901-12-13T20:45:52.000Z</C> lesen.
        </P>
        <P>
          Die Lösung ist ein 64-Bit-Zeitwert, den moderne 64-Bit-Betriebssysteme und -Sprachen
          bereits nutzen. Das Risiko steckt in alten 32-Bit-Geräten, Dateiformaten, Protokollen
          und Datenbankspalten: Der Typ <C>TIMESTAMP</C> von MySQL endet zum Beispiel am
          2038-01-19 03:14:07 UTC. Vorzeichenlose 32-Bit-Felder halten länger, bis{" "}
          <C>4294967295</C> = <C>2106-02-07T06:28:15.000Z</C>. JavaScript-Datumswerte sind nicht
          betroffen: Sie zählen Millisekunden in einem 64-Bit-Float und reichen weit über beide
          Daten hinaus.
        </P>
      </Section>

      <Section title="Blockchain-Timestamps">
        <P>
          Ethereum und andere EVM-Chains nutzen dieselbe Uhr. In Solidity ist{" "}
          <C>block.timestamp</C> die Zeit des Blocks in Unix-Sekunden als <C>uint256</C>, du
          kannst ihn also direkt in den Konverter einfügen. Seit dem Merge liegen Ethereum-Slots
          12 Sekunden auseinander, der Abstand zwischen zwei Mainnet-Blöcken ist also immer ein
          Vielfaches von 12 Sekunden. Denk daran, dass der Timestamp zum Block gehört, nicht zu
          dem Moment, in dem eine Transaktion gesendet wurde.
        </P>
        <P>
          Um von einer Blockhöhe zu ihrer Zeit zu kommen, nutze{" "}
          <ToolLink id="block-timestamp-converter" locale="de">Blocknummer in Timestamp</ToolLink>.
          Hintergrund zur Epoche selbst findest du unter{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">Unix-Zeit auf Wikipedia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie spät ist es gerade in Unix-Epochenzeit?",
      answer:
        "Das ist die Anzahl der Sekunden seit 1970-01-01T00:00:00Z, und das Feld ganz oben auf dieser Seite zeigt sie live an, jede Sekunde aktualisiert. Im Code liefern Math.floor(Date.now() / 1000) in JavaScript oder int(time.time()) in Python denselben Wert.",
    },
    {
      question: "Warum hat mein Timestamp 13 Stellen?",
      answer:
        "Er ist in Millisekunden, der Einheit, die Date.now() in JavaScript verwendet. Teile durch 1000 für Sekunden oder füge ihn unverändert ein: Der Konverter erkennt Millisekunden automatisch, ebenso Mikrosekunden mit 16 und Nanosekunden mit 19 Stellen.",
    },
    {
      question: "Wie rechne ich Epochenzeit in ein Datum um?",
      answer:
        "Füge den Timestamp in das Feld „Unix-Timestamp“ ein, und das ISO-8601-Datum in UTC erscheint schon beim Tippen. Aus 1704067200 wird zum Beispiel 2024-01-01T00:00:00.000Z.",
    },
    {
      question: "Ist ein Unix-Timestamp in UTC?",
      answer:
        "Ein Unix-Timestamp hat keine eigene Zeitzone: Er zählt die Sekunden seit Mitternacht UTC am 1. Januar 1970, dieselbe Zahl bedeutet also überall denselben Zeitpunkt. Dieser Konverter zeigt ihn als UTC-Datum mit Z am Ende.",
    },
    {
      question: "Was passiert 2038?",
      answer:
        "Am 2038-01-19T03:14:07Z überschreitet die Unix-Zeit 2147483647, den größten vorzeichenbehafteten 32-Bit-Integer. Systeme, die Zeit noch in 32 Bit speichern, springen auf einen negativen Wert um, der als Dezember 1901 gelesen wird; 64-Bit-Systeme sind nicht betroffen.",
    },
    {
      question: "Wie bekomme ich den aktuellen Timestamp in JavaScript oder Python?",
      answer:
        "In JavaScript liefert Date.now() Millisekunden und Math.floor(Date.now() / 1000) Sekunden. In Python liefert int(time.time()) Sekunden und time.time_ns() Nanosekunden.",
    },
  ],
};
