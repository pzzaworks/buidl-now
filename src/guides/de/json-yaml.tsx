import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON-zu-YAML-Konverter und YAML zurück zu JSON",
  features: [
    "JSON während der Eingabe in YAML im Blockstil umwandeln",
    "YAML zurück in JSON mit 2 Leerzeichen Einrückung umwandeln",
    "Bearbeitung in beide Richtungen: Tippe in eines der beiden Felder",
    "Setzt Strings in Anführungszeichen, die sonst als Zahlen, Booleans, null oder Datumsangaben gelesen würden",
    "Vollständiges Lesen von YAML 1.2: Listen von Mappings, Flow-Stil, Kommentare, Block-Strings, Anker und Merge Keys",
    "Fehlermeldungen mit Zeile und Spalte",
    "Tausch-Button, um die Richtung umzukehren und umzuwandeln",
  ],
  body: (
    <>
      <Section title="Zwischen JSON und YAML umwandeln">
        <P>
          Die Seite hat zwei Felder, <strong>JSON</strong> oben und <strong>YAML</strong> darunter.
          Tippe oder füge Text in eines davon ein, und das andere aktualisiert sich während der
          Eingabe. JSON wird zu YAML mit 2 Leerzeichen Einrückung pro Ebene; YAML wird zu JSON,
          schön formatiert mit 2 Leerzeichen.
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          Objekte werden zu eingerückten <C>key: value</C>-Blöcken und Arrays zu Listen mit{" "}
          <C>- </C>-Einträgen. Ein Objekt innerhalb eines Arrays beginnt in der Zeile mit dem
          Bindestrich:
        </P>
        <Pre label="Array von Objekten">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          Der runde Button zwischen den Feldern, <strong>Tauschen</strong>, kehrt die Richtung um:
          Das YAML-Feld wandert nach oben, und das JSON darunter wird aus diesem YAML neu
          umgewandelt. Klicke erneut, um JSON wieder nach oben zu bringen. Beide Felder bleiben in
          jedem Fall bearbeitbar.
        </P>
      </Section>

      <Section title="JSON und YAML in Kürze">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext> verwendet geschweifte und
          eckige Klammern sowie Strings in Anführungszeichen.{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext> beschreibt dieselben Daten mit
          Einrückung und wurde als Obermenge von JSON entworfen, daher lesen die meisten
          YAML-Parser auch JSON. YAML im Blockstil ist das, was man in Konfigurationsdateien
          üblicherweise von Hand schreibt. Die Tabelle zeigt, wie sich die wichtigsten Bausteine
          entsprechen:
        </P>
        <Table
          caption="JSON und das YAML, das dieses Tool schreibt"
          head={["JSON", "Vom Tool geschriebenes YAML"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="Strings behalten ihren Typ">
        <P>
          Einfache Strings werden ohne Anführungszeichen geschrieben. Ein String, den ein
          YAML-Parser als etwas anderes lesen würde oder der YAML-Syntax enthält, wird in einfache
          Anführungszeichen gesetzt, damit er beim Zurücklesen des YAML ein String bleibt:
        </P>
        <Pre label="Strings, die Anführungszeichen brauchen">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            <C>&apos;1.0&apos;</C> wäre sonst die Zahl 1, und <C>&apos;yes&apos;</C> und{" "}
            <C>&apos;2024-01-01&apos;</C> stehen in Anführungszeichen, weil YAML-1.1-Parser, die
            viele Tools noch verwenden, sie als Boolean und als Datum lesen.
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> steht in Anführungszeichen, weil ein Doppelpunkt mit folgendem
            Leerzeichen ein neues Mapping beginnen würde.
          </Item>
          <Item>
            Leere Strings, Arrays und Objekte werden als <C>&apos;&apos;</C>, <C>[]</C> und{" "}
            <C>{`{}`}</C> geschrieben, damit sie nicht zu <C>null</C> werden.
          </Item>
        </List>
        <P>Ein String mit Zeilenumbrüchen wird zu einem Literal-Block:</P>
        <Pre label="Mehrzeiliger String">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          Ungültiges JSON zeigt die Meldung des Browser-Parsers, zum Beispiel{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>{" "}
          für <C>{`{"name": "Ada",}`}</C> in Chromium-basierten Browsern.
        </P>
      </Section>

      <Section title="YAML lesen">
        <P>
          Die Richtung YAML zu JSON nutzt einen vollständigen YAML-1.2-Parser (js-yaml mit dem
          Core-Schema). Listen von Mappings, Flow-Collections und Kommentare nach einem Wert
          funktionieren alle:
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="Block-Strings, Anker und Merge Keys">
          <P>
            <C>|</C> behält Zeilenumbrüche, und <C>&gt;</C> faltet Zeilen zu einer zusammen, daher
            ergibt <C>folded: &gt;</C> über den Zeilen <C>one</C> und <C>two</C>{" "}
            <C>&quot;one two\n&quot;</C>, während <C>literal: |</C>{" "}
            <C>&quot;one\ntwo\n&quot;</C> ergibt. Anker, Aliase und <C>&lt;&lt;</C>-Merge-Keys, wie
            sie in Docker-Compose- und CI-Dateien üblich sind, werden aufgelöst:
          </P>
          <Pre label="Merge Key">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="Wie Werte typisiert werden">
          <List>
            <Item>
              Anführungszeichen werden nur um einen ganzen Wert entfernt, daher ergibt{" "}
              <C>title: &quot;It&apos;s fine&quot;</C> den Wert <C>&quot;It&apos;s fine&quot;</C>.
            </Item>
            <Item>
              Zahlen ohne Anführungszeichen sind Zahlen: <C>version: 1.10</C> ergibt <C>1.1</C>.
              Setze sie in Anführungszeichen, <C>&quot;1.10&quot;</C>, um den Text zu behalten.
            </Item>
            <Item>
              Verwendet wird das Core-Schema von YAML 1.2, daher bleiben <C>yes</C>, <C>no</C>,{" "}
              <C>on</C> und <C>off</C> Strings, und Datumsangaben wie <C>2024-01-01</C> bleiben
              Strings, statt in Zeitstempel umgewandelt zu werden.
            </Item>
            <Item>
              <C>.inf</C> und <C>.nan</C> haben keine Entsprechung in JSON und werden zu{" "}
              <C>null</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Fehler">
          <P>
            Syntaxfehler nennen Zeile und Spalte, mit den betroffenen Zeilen darunter. Ein im
            selben Mapping wiederholter Schlüssel ist ein Fehler, wie es die YAML-Spezifikation
            verlangt: <C>a: 1</C>, gefolgt von <C>a: 2</C>, ergibt{" "}
            <C>Zeile 2, Spalte 1: duplicated mapping key</C>. Das JSON-Feld enthält einen Wert,
            daher ergibt eine Datei mit mehreren durch <C>---</C> getrennten Dokumenten{" "}
            <C>expected a single document in the stream, but found more</C>; der{" "}
            <ToolLink id="yaml-validator" locale="de">
              YAML-Validator
            </ToolLink>{" "}
            liest solche Dateien als Array.
          </P>
        </SubSection>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Beide Richtungen laufen in deinem Browser. Das Tool stellt mit deiner Eingabe keine
          Netzwerkanfrage und speichert sie nicht, sodass Konfigurationsdateien mit Hostnamen oder
          internen Einstellungen auf deinem Gerät bleiben. Trotzdem solltest du Secrets wie
          API-Schlüssel aus einer Datei entfernen, bevor du sie auf einem gemeinsam genutzten
          Computer irgendwo einfügst.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Der{" "}
            <ToolLink id="json-formatter" locale="de">
              JSON-Formatter
            </ToolLink>{" "}
            validiert die JSON-Seite und formatiert sie lesbar.
          </Item>
          <Item>
            Der{" "}
            <ToolLink id="yaml-validator" locale="de">
              YAML-Validator
            </ToolLink>{" "}
            prüft eine YAML-Datei, auch Dateien mit mehreren Dokumenten.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="de">
              TOML zu JSON
            </ToolLink>{" "}
            deckt das andere gängige Konfigurationsformat ab.
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="de">
              XML zu JSON
            </ToolLink>{" "}
            und{" "}
            <ToolLink id="csv-json" locale="de">
              CSV zu JSON
            </ToolLink>{" "}
            wandeln Daten aus anderen Formaten um.
          </Item>
          <Item>
            Der{" "}
            <ToolLink id="text-comparer" locale="de">
              Text-Vergleicher
            </ToolLink>{" "}
            zeigt, was sich zwischen zwei Versionen einer Konfiguration geändert hat.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich JSON in YAML um?",
      answer:
        "Füge das JSON in das Feld JSON ein. Das YAML-Feld füllt sich während der Eingabe, mit 2 Leerzeichen Einrückung, Objekten als key: value-Blöcken und Arrays als Listen mit Bindestrichen. Strings, die ihren Typ ändern würden, etwa \"1.0\" oder \"yes\", werden in Anführungszeichen gesetzt.",
    },
    {
      question: "Kann ich mit diesem Tool YAML in JSON umwandeln?",
      answer:
        "Ja. Tippe oder füge YAML in das Feld YAML ein, oder klicke auf Tauschen, um es nach oben zu bringen. Das Tool nutzt einen vollständigen YAML-1.2-Parser, daher funktionieren Listen von Mappings, Flow-Stil wie [a, b], Kommentare, Block-Strings mit | und >, Anker und Merge Keys. Doppelte Schlüssel und Syntaxfehler werden mit Zeile und Spalte gemeldet.",
    },
    {
      question: "Warum steht mein String im YAML in Anführungszeichen?",
      answer:
        "Ohne Anführungszeichen würde ein YAML-Parser ihn als anderen Typ oder als YAML-Syntax lesen: \"1.0\" als Zahl, \"yes\" in YAML 1.1 als Boolean, \"2024-01-01\" als Datum, \"a: b\" als verschachteltes Mapping. Die Anführungszeichen sorgen dafür, dass er beim Zurücklesen des YAML ein String bleibt.",
    },
    {
      question: "Ist YAML eine Obermenge von JSON?",
      answer:
        "YAML 1.2 wurde so entworfen, dass gültiges JSON auch gültiges YAML ist, daher können die meisten YAML-Parser JSON direkt lesen. Die Umwandlung in YAML im Blockstil dient vor allem der Lesbarkeit.",
    },
  ],
};
