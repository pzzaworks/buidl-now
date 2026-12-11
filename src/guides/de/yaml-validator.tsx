import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "YAML-Validator: YAML prüfen und als JSON ansehen",
  features: [
    "YAML 1.2 prüfen und das geparste Ergebnis als JSON anzeigen",
    "Mappings, Listen, Listen von Mappings und Flow-Collections",
    "Literal- und Folded-Block-Strings (| und >)",
    "Anker, Aliase und <<-Merge-Keys",
    "Mehrere durch --- getrennte Dokumente, angezeigt als JSON-Array",
    "Doppelte Keys und Syntaxfehler werden mit Zeile und Spalte gemeldet",
    "Das JSON mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="YAML validieren">
        <P>
          Füge YAML in <strong>YAML-Eingabe</strong> ein und klicke auf <strong>YAML validieren</strong>.
          Ein grünes Banner <strong>Gültiges YAML</strong> bedeutet, dass der Text geparst wurde, und das Ergebnis
          erscheint darunter als <strong>Als JSON geparst</strong>, mit 2 Leerzeichen eingerückt und bereit zum
          Kopieren. Ein rotes Banner <strong>Ungültiges YAML</strong> kommt mit einer Meldung, die Zeile
          und Spalte nennt, sowie den Zeilen rund um das Problem. <strong>Zurücksetzen</strong> leert
          alles.
        </P>
        <Pre label="YAML-Eingabe">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="Als JSON geparst">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          Das JSON zu sehen ist der schnellste Weg, um zu bestätigen, dass das YAML das bedeutet, was du denkst: Hier
          wurde <C>8080</C> zu einer Zahl, <C>true</C> zu einem Boolean und <C>~</C> zu null, und die
          Einrückung hat <C>host</C>, <C>port</C> und <C>debug</C> zu Kindern von{" "}
          <C>server</C> gemacht.
        </P>
      </Section>

      <Section title="Was der Validator versteht">
        <P>
          Das Tool parst mit js-yaml, einer vollständigen Implementierung der{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">YAML-1.2-Spezifikation</Ext>, mit dem Core-Schema
          plus <C>&lt;&lt;</C>-Merge-Keys. Das deckt ab, was Kubernetes-Manifeste, GitHub-Actions-Workflows
          und Docker-Compose-Dateien verwenden:
        </P>
        <List>
          <Item>
            <strong>Listen</strong>: <C>hobbies:</C> gefolgt von <C>{"  - reading"}</C> und{" "}
            <C>{"  - coding"}</C> ergibt <C>{`"hobbies": ["reading", "coding"]`}</C>. Listen von
            Mappings, Listen auf oberster Ebene und Listen, die auf derselben Einrückung wie ihr Key stehen, funktionieren
            ebenfalls.
          </Item>
          <Item>
            <strong>Flow-Collections</strong>: <C>tags: [a, b]</C> ergibt ein Array und{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> ein Objekt.
          </Item>
          <Item>
            <strong>Kommentare</strong>: Alles ab einem <C>#</C> nach einem Leerzeichen bis zum Ende der
            Zeile wird übersprungen, daher ergibt <C>port: 8080 # comment</C> die Zahl <C>8080</C>.
          </Item>
          <Item>
            <strong>Block-Strings</strong>: <C>|</C> behält Zeilenumbrüche bei, und <C>&gt;</C> faltet
            Zeilen zu einer zusammen, daher ergibt <C>&gt;</C> über den Zeilen <C>line one</C> und <C>line two</C>{" "}
            den Wert <C>&quot;line one line two\n&quot;</C>.
          </Item>
          <Item>
            <strong>Anker und Merge-Keys</strong>: <C>&lt;&lt;: *base</C> kopiert die Keys des
            Mappings, das mit <C>&amp;base</C> verankert ist, und daneben geschriebene Keys haben Vorrang.
          </Item>
          <Item>
            <strong>Mehrere Dokumente</strong>: Eine Zeile <C>---</C> beginnt ein neues Dokument. Ein einzelnes
            Dokument wird als sein JSON-Wert angezeigt; <C>a: 1</C>, <C>---</C>, <C>b: 2</C> wird als{" "}
            <C>{`[{"a": 1}, {"b": 2}]`}</C> mit dem Hinweis{" "}
            <C>2 Dokumente, als JSON-Array angezeigt</C> dargestellt.
          </Item>
        </List>
        <P>
          Jeder YAML-Wert ist ein gültiges Dokument, daher ist auch ein einfacher Satz wie <C>just text</C>{" "}
          gültig und wird als String <C>&quot;just text&quot;</C> geparst.
        </P>
      </Section>

      <Section title="Fehlermeldungen">
        <P>
          Fehler stammen vom Parser und werden mit Zeile und Spalte (ab 1 gezählt) angezeigt, gefolgt von
          den Zeilen rund um das Problem mit einem Caret unter genau der Stelle. Für <C>a: 1</C>{" "}
          gefolgt von <C>a: 2</C>:
        </P>
        <Pre label="Ungültiges YAML">{`Zeile 2, Spalte 1: duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="Häufige Fehlermeldungen und ihre Ursache"
          head={["Eingabe", "Meldung"]}
          rows={[
            [
              <>
                <C>a: 1</C>, dann <C>a: 2</C>
              </>,
              <C key="m">Zeile 2, Spalte 1: duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">Zeile 1, Spalte 5: bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>, <C>{"  b: 1"}</C>, dann <C>{" c: 2"}</C>
              </>,
              <C key="m">Zeile 3, Spalte 2: bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">Zeile 2, Spalte 1: unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                Zeile 2, Spalte 1: unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">Zeile 1, Spalte 12: unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          Doppelte Keys werden abgelehnt, weil die YAML-Spezifikation sie verbietet; viele Parser
          behalten stattdessen stillschweigend den letzten Wert, was Fehler in langen Konfigurationsdateien verschleiert. Eine
          Meldung, die hinter das Ende der Eingabe zeigt, etwa auf Zeile 2 einer einzeiligen Datei,
          bedeutet, dass der Parser das Ende erreicht hat, während noch etwas offen war, meist eine Klammer oder
          ein Anführungszeichen.
        </P>
      </Section>

      <Section title="Typ-Überraschungen, auf die du achten solltest">
        <P>
          YAML errät Typen daraus, wie ein Wert aussieht, und die JSON-Ausgabe macht diese Vermutungen
          sichtbar. Werte ohne Anführungszeichen, die wie Zahlen aussehen, werden zu Zahlen, was Leute bei Werten
          kalt erwischt, die eigentlich Text sind:
        </P>
        <Table
          caption="Werte, die ihren Typ ändern"
          head={["YAML", "Geparst als", "Lösung"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          Wörter wie <C>yes</C>, <C>no</C>, <C>on</C> und <C>off</C> bleiben hier Strings, wie in
          YAML 1.2, und Datumsangaben wie <C>2024-01-01</C> bleiben ebenfalls Strings. Ältere YAML-1.1-Parser,
          die in manchen Tools noch verbreitet sind, lesen sie als Booleans und Datumswerte, also setze sie in Anführungszeichen, wenn eine
          Datei von mehreren Tools genutzt wird. Anführungszeichen werden nur um einen ganzen Wert entfernt:{" "}
          <C>title: &quot;It&apos;s fine&quot;</C> ergibt <C>&quot;It&apos;s fine&quot;</C>.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Das Parsen läuft in deinem Browser. Das YAML wird weder hochgeladen noch gespeichert, sodass Konfigurationen mit
          Hostnamen, Ports oder Zugangsdaten auf deinem Rechner bleiben. Entferne trotzdem echte Secrets,
          bevor du eine Konfiguration irgendwo einfügst.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="json-yaml" locale="de">JSON-zu-YAML-Konverter</ToolLink>, um schon beim Tippen in beide
            Richtungen umzuwandeln.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="de">JSON-Formatter</ToolLink>, um die JSON-Ausgabe zu validieren und zu
            formatieren.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="de">TOML-zu-JSON-Konverter</ToolLink> für TOML-Konfigurationsdateien.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="de">XML-Formatter</ToolLink> für XML-Konfigurationen.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="de">Text-Vergleicher</ToolLink>, um zwei Versionen einer
            Konfiguration zu vergleichen.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie validiere ich YAML online?",
      answer:
        "Füge das YAML ein und klicke auf YAML validieren. Lässt es sich parsen, zeigt das Tool Gültiges YAML und das Ergebnis als JSON; andernfalls zeigt es Ungültiges YAML mit Zeile und Spalte des Problems und den Zeilen drumherum.",
    },
    {
      question: "Unterstützt der Validator YAML-Listen?",
      answer:
        "Ja. Block-Listen mit Bindestrichen, Listen von Mappings, Listen auf oberster Ebene und Flow-Listen wie [a, b] werden alle geparst und als JSON-Arrays angezeigt.",
    },
    {
      question: "Erkennt er doppelte Keys?",
      answer:
        "Ja. Ein Key, der im selben Mapping wiederholt wird, wird als duplicated mapping key mit Zeile und Spalte gemeldet, weil die YAML-Spezifikation das nicht erlaubt.",
    },
    {
      question: "Warum hat sich meine Versionsnummer von 1.10 in 1.1 geändert?",
      answer:
        "Ein 1.10 ohne Anführungszeichen sieht aus wie eine Zahl und wird daher als die Zahl 1.1 geparst. Setze Werte, die eigentlich Text sind, in Anführungszeichen, etwa Versionen, Postleitzahlen und Hex-Strings.",
    },
    {
      question: "Kann ich eine Datei mit mehreren YAML-Dokumenten validieren?",
      answer:
        "Ja. Durch --- getrennte Dokumente werden alle geparst, und das Ergebnis wird als JSON-Array mit einem Eintrag pro Dokument angezeigt.",
    },
  ],
};
