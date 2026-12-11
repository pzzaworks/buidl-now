import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "TOML-zu-JSON-Konverter und JSON zurück zu TOML",
  features: [
    "TOML zu JSON schon beim Tippen, mit 2 Leerzeichen eingerückt",
    "JSON zu TOML schon beim Tippen, mit Tabellen und Arrays von Tabellen",
    "Parsing nach TOML 1.0, einschließlich Arrays mit gemischten Typen, lokaler Uhrzeiten und 64-Bit-Ganzzahlen",
    "Parserfehler, die die betroffene Zeile zitieren und mit einem Caret unter das Problem zeigen",
    "Tauschen-Button, um die Inhalte der beiden Felder zu vertauschen",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="TOML und JSON in beide Richtungen umwandeln">
        <P>
          Füge TOML in das Feld <strong>TOML</strong> ein, und das Feld <strong>JSON</strong> darunter
          füllt sich schon beim Tippen, mit 2 Leerzeichen eingerückt. Es geht auch umgekehrt: Bearbeite das JSON,
          und das TOML wird neu geschrieben. Der runde Button <strong>Tauschen</strong> vertauscht die beiden Texte,
          ohne sie umzuwandeln. Wenn sich der Text, den du gerade tippst, nicht parsen lässt, erscheint der Fehler
          zwischen den Feldern, und die andere Seite behält ihr letztes gültiges Ergebnis.
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          Jeder <C>[table]</C>-Header wird zu einem verschachtelten JSON-Objekt, und Inline-Tabellen wie{" "}
          <C>{"{ version = \"1.0\" }"}</C> werden ebenfalls zu Objekten. Ein Array von Tabellen, geschrieben als
          wiederholte <C>[[servers]]</C>-Header, wird zu einem JSON-Array von Objekten.
        </P>
      </Section>

      <Section title="JSON zu TOML">
        <P>
          Einfache Werte kommen zuerst, dann ein <C>[section]</C> pro verschachteltem Objekt, und Arrays von
          Objekten werden zu <C>[[array]]</C>-Blöcken:
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          Zahlen werden als einfache Ziffern geschrieben, <C>8080</C> bleibt also <C>8080</C>. TOML kennt kein null,
          daher stoppt ein <C>null</C> irgendwo im JSON die Umwandlung mit einer Meldung, die es benennt,
          zum Beispiel <C>TOML kennt keinen Null-Wert. Entferne servers[0].ip oder gib ihm einen Wert.</C>{" "}
          Entferne den Schlüssel oder gib ihm einen Wert, etwa einen leeren String.
        </P>
      </Section>

      <Section title="Wie TOML-Typen auf JSON abgebildet werden">
        <P>
          TOML hat mehr Typen als JSON, daher ändern manche Werte bei der Ausgabe ihre Form. Der Parser ist{" "}
          <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>, der{" "}
          <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext> implementiert, einschließlich Arrays mit gemischten Typen
          wie <C>{`a = [1, "x"]`}</C>.
        </P>
        <Table
          caption="TOML-Werte und das JSON, das dieses Tool erzeugt"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          Datums- und Zeitwerte werden zu Strings, die ihre ursprüngliche Form behalten: Ein Datum mit Uhrzeit und Offset
          behält seinen Offset, und lokale Datums-Zeit-Werte, Datumsangaben und Uhrzeiten bleiben lokal, ergänzt um Millisekunden.{" "}
          <C>inf</C> und <C>nan</C> haben keine JSON-Form und werden als <C>null</C> ausgegeben.
        </P>
        <P>
          TOML-Ganzzahlen sind 64-Bit-Werte, daher werden Werte wie <C>-9223372036854775808</C> mit jeder Ziffer
          ins JSON geschrieben. Viele JSON-Leser, darunter <C>JSON.parse</C>{" "}
          in JavaScript, runden Ganzzahlen über 2^53, also lies solche Werte mit einem Parser, der
          große Ganzzahlen erhält, oder behandle sie als Text.
        </P>
      </Section>

      <Section title="Fehler und Grenzfälle">
        <P>
          TOML-Fehler nennen zuerst das Problem und zitieren dann die umliegenden Zeilen mit ihren
          Zeilennummern und einem Caret unter der Spalte:
        </P>
        <Pre label="TOML-Fehler">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          Wird derselbe Schlüssel zweimal definiert, etwa <C>a = 1</C> gefolgt von <C>a = 2</C>, ergibt das{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>.
        </P>
        <List>
          <Item>
            <strong>Oberste Ebene.</strong> Ein TOML-Dokument ist immer eine Tabelle, daher muss das JSON ein
            Objekt sein. <C>[1,2]</C> ergibt{" "}
            <C>Ein TOML-Dokument ist eine Tabelle, daher muss das JSON ein Objekt sein.</C>
          </Item>
          <Item>
            <strong>Gleitkommazahlen, die ganz aussehen.</strong> <C>{`{"n":1.0}`}</C> wird zu <C>n = 1</C>, einer
            Ganzzahl, weil JSON den Unterschied zwischen 1.0 und 1 nicht bewahrt.
          </Item>
          <Item>
            <strong>Punktierte Schlüssel.</strong> <C>a.b.c = 1</C> wird zu verschachtelten Objekten erweitert:{" "}
            <C>{`{"a": {"b": {"c": 1}}}`}</C>.
          </Item>
        </List>
        <P>
          Ungültiges JSON zeigt die eigene Parsermeldung des Browsers, zum Beispiel{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>. Der{" "}
          <ToolLink id="json-formatter" locale="de">JSON-Formatter</ToolLink> hilft, die Stelle zu finden.
        </P>
      </Section>

      <Section title="Wo TOML vorkommt">
        <P>
          <C>Cargo.toml</C> von Rust, <C>pyproject.toml</C> von Python,{" "}
          <C>foundry.toml</C> von Foundry sowie die Konfigurationen von Hugo und Netlify sind alle TOML. Eine davon in JSON
          umzuwandeln ist ein schneller Weg, ihre tatsächliche Struktur zu sehen, zu prüfen, wozu ein punktierter Schlüssel wie <C>a.b.c = 1</C>{" "}
          erweitert wird, oder die Werte an ein Skript zu übergeben, das nur JSON liest. Für YAML-Konfigurationen nutze{" "}
          <ToolLink id="json-yaml" locale="de">JSON zu YAML</ToolLink> oder prüfe die Syntax mit dem{" "}
          <ToolLink id="yaml-validator" locale="de">YAML-Validator</ToolLink>.
        </P>
      </Section>

      <Section title="Datenschutz">
        <P>
          Parsing und Umwandlung laufen in deinem Browser. Das Tool sendet nichts über das Netzwerk und
          speichert nichts, sodass Konfigurationsdateien mit Hostnamen oder Schlüsseln auf deinem Gerät bleiben. Entferne echte
          Secrets aus einer Konfiguration, bevor du sie irgendwo einfügst, das du nicht kontrollierst.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich TOML in JSON um?",
      answer:
        "Füge das TOML in das Feld TOML ein. Das JSON erscheint schon beim Tippen darunter, mit Tabellen als verschachtelten Objekten und Arrays von Tabellen als Arrays von Objekten.",
    },
    {
      question: "Welche TOML-Version unterstützt der Konverter?",
      answer:
        "TOML 1.0. Arrays mit gemischten Typen wie [1, \"x\"], lokale Uhrzeiten wie 07:32:00 und 64-Bit-Ganzzahlen werden alle gelesen, und Ganzzahlen über 2^53 behalten im JSON jede Ziffer.",
    },
    {
      question: "Was passiert mit null-Werten bei der Umwandlung von JSON in TOML?",
      answer:
        "TOML kennt kein null, daher stoppt die Umwandlung mit einer Meldung, die das erste null benennt, etwa servers[0].ip. Entferne diesen Schlüssel oder gib ihm einen Wert, dann erscheint das TOML.",
    },
    {
      question: "Wie werden TOML-Datumswerte in JSON umgewandelt?",
      answer:
        "Sie werden zu Strings, die ihre ursprüngliche Form behalten. Ein Datum mit Uhrzeit und Offset wie 1979-05-27T00:32:00-07:00 ergibt 1979-05-27T00:32:00.000-07:00, und ein reines Datum bleibt 1979-05-27.",
    },
    {
      question: "Wird meine Konfigurationsdatei an einen Server gesendet?",
      answer: "Nein. Die Umwandlung läuft in deinem Browser, und das Tool lädt deine Eingabe weder hoch noch speichert es sie.",
    },
  ],
};
