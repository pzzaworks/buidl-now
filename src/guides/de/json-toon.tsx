import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JSON-zu-TOON-Konverter für LLM-Prompts",
  features: [
    "JSON während der Eingabe in TOON umwandeln, gemäß der TOON-Spezifikation",
    "Arrays von Objekten mit denselben Schlüsseln als ein Header plus Datenzeilen",
    "Jedes TOON-Dokument zurück in JSON umwandeln, mit Prüfung von Längen und Zeilen",
    "Behält die Schlüsselreihenfolge und lässt Werte in Anführungszeichen wie \"007\" als Strings",
    "Tausch-Button, um die Ausgabe zur Eingabe zu machen und in die andere Richtung umzuwandeln",
  ],
  body: (
    <>
      <Section title="JSON in TOON umwandeln">
        <P>
          Füge JSON in das Feld <strong>JSON</strong> ein, und das Feld <strong>TOON</strong>{" "}
          darunter füllt sich während der Eingabe. Umgekehrt funktioniert es auch: Tippe TOON in
          das untere Feld, und das JSON wird neu aufgebaut, schön formatiert mit 2 Leerzeichen. Der
          runde Button <strong>Tauschen</strong> kehrt die Richtung um: Das TOON wandert als
          Eingabe nach oben, und das JSON darunter wird aus diesem TOON neu umgewandelt. Unter den
          Feldern fasst <strong>Über das TOON-Format</strong> die Idee hinter dem Format zusammen.
        </P>
        <P>
          Die größte Ersparnis bringen Arrays von Objekten, die alle dieselben Schlüssel haben.
          Statt jeden Schlüssel in jedem Objekt zu wiederholen, werden die Schlüssel einmal
          deklariert, gefolgt von einer Wertezeile pro Objekt:
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> ist die Anzahl der Zeilen, und <C>{`{id,name,role}`}</C> listet die Felder.
          Das JSON oben hat selbst minifiziert 84 Zeichen, die TOON-Version 50. Tokens sind keine
          Zeichen, aber für ein Sprachmodell kosten die wiederholten Schlüssel, Anführungszeichen
          und geschweiften Klammern von JSON in jeder Zeile Tokens, und genau die entfernt TOON.
        </P>
      </Section>

      <Section title="Was TOON ist">
        <P>
          TOON, Token-Oriented Object Notation, ist eine Textkodierung des JSON-Datenmodells, die
          dafür gedacht ist, strukturierte Daten an große Sprachmodelle zu übergeben. Sie
          kombiniert YAML-artige Einrückung für Objekte mit CSV-artigen Zeilen für einheitliche
          Arrays. Das Format ist in der{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">TOON-Spezifikation</Ext>{" "}
          beschrieben, und dieses Tool konvertiert mit deren Referenzimplementierung{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>, die Version 4.4
          der Spezifikation folgt.
        </P>
        <P>
          Die Ersparnis hängt von der Form der Daten ab. Lange Arrays flacher Datensätze mit
          denselben Schlüsseln schrumpfen am stärksten. Tief verschachtelte Objekte oder Arrays, in
          denen jedes Element andere Schlüssel hat, gewinnen wenig, und für solche Daten kann
          einfaches minifiziertes JSON genauso kompakt sein.
        </P>
      </Section>

      <Section title="Wie aus JSON TOON wird">
        <P>
          Die Form jedes Werts ergibt sich aus seiner Struktur, wie es die Spezifikation verlangt.
          Schlüssel behalten ihre Reihenfolge aus dem JSON, und Tabellenspalten folgen der
          Schlüsselreihenfolge des ersten Objekts:
        </P>
        <Pre label="Array auf oberster Ebene">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="JSON-Strukturen und das TOON, das dieses Tool schreibt"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: dann - a: 1 und - b: 2`}</C>],
          ]}
        />
        <P>
          Verschachtelte Objekte werden wie in YAML um 2 Leerzeichen eingerückt. Ein Array, dessen
          Objekte unterschiedliche Schlüssel haben, wird zu einer Liste mit einem Eintrag{" "}
          <C>- </C> pro Element, das erste Feld in der Zeile mit dem Bindestrich:
        </P>
        <Pre label="Objekte mit unterschiedlichen Schlüsseln">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          Zwei weitere Tabellenformen sparen Platz bei strukturierten Datensätzen. Enthält eine
          Spalte Objekte, die alle dieselben Schlüssel haben, wandern diese Schlüssel in den Header,
          und die Zeile bleibt flach. Ein Objekt, dessen Werte einheitliche Objekte sind, wird zu
          einer Tabelle mit Schlüsseln, gekennzeichnet durch den Doppelpunkt in <C>[2:]</C>, mit
          dem Schlüssel des Eintrags am Anfang jeder Zeile:
        </P>
        <Pre label="Verschachtelte Felder und Zeilen mit Schlüsseln">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            Strings werden nur dann in Anführungszeichen gesetzt, wenn sie sonst als etwas anderes
            gelesen würden: leere Strings, Strings, die wie eine Zahl, <C>true</C>, <C>false</C>{" "}
            oder <C>null</C> aussehen, Strings mit Komma, Doppelpunkt, Anführungszeichen, eckiger
            oder geschweifter Klammer sowie Strings, die mit <C>-</C> oder <C>#</C> beginnen. So
            ergibt <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C> die Zeilen{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> und <C>&quot;008&quot;,&quot;&quot;</C>, und{" "}
            <C>{`{"flag":"true"}`}</C> ergibt <C>flag: &quot;true&quot;</C>.
          </Item>
          <Item>
            Ein leeres JSON-Objekt ergibt ein leeres TOON-Dokument, wie es die Spezifikation
            verlangt.
          </Item>
        </List>
      </Section>

      <Section title="TOON zurück in JSON umwandeln">
        <P>
          Das TOON-Feld liest jedes TOON-Dokument: Schlüssel-Wert-Zeilen wie <C>name: Ada</C>,
          verschachtelte Objekte, Inline-Arrays, Listen und beide Tabellenformen. Zahlen ohne
          Anführungszeichen, <C>true</C>, <C>false</C> und <C>null</C> werden zu ihren JSON-Typen;
          alles andere bleibt ein String.
        </P>
        <Pre label="TOON zu JSON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            Werte in Anführungszeichen bleiben Strings, ebenso Zahlen mit führender Null: Die
            Zeilen <C>&quot;007&quot;,&quot;a, b&quot;</C> und <C>008,</C> ergeben{" "}
            <C>{`{"id": "007", "note": "a, b"}`}</C> und <C>{`{"id": "008", "note": ""}`}</C>.
          </Item>
          <Item>
            Der Leser ist strikt, wie es die Spezifikation standardmäßig verlangt. Zeilen setzen
            eine Einrückung von 2 Leerzeichen voraus, und die deklarierten Längen und Zeilenbreiten
            werden geprüft.
          </Item>
        </List>
        <Table
          caption="TOON-Eingaben, die fehlschlagen, und ihre Meldung"
          head={["Eingabe", "Meldung"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: mit 2 Zeilen</C>,
              <C key="m">TOON konnte nicht geparst werden: Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">1,Ada,x unter users[2]{"{id,name}"}:</C>,
              <C key="m">TOON konnte nicht geparst werden: Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada, dann name: Bob</C>,
              <C key="m">TOON konnte nicht geparst werden: Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Die Umwandlung läuft in deinem Browser und stellt keine Netzwerkanfrage, sodass die
          Daten, die du für einen Prompt vorbereitest, nirgendwohin gesendet werden, bis du sie
          selbst in ein Modell einfügst.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Der{" "}
            <ToolLink id="json-formatter" locale="de">
              JSON-Formatter
            </ToolLink>{" "}
            validiert und minifiziert JSON, die Basis, mit der du TOON vergleichst.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="de">
              CSV zu JSON
            </ToolLink>{" "}
            macht aus Tabellenexporten die Arrays von Objekten, die TOON am besten komprimiert.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="de">
              JSON zu YAML
            </ToolLink>{" "}
            ist die einrückungsbasierte Alternative für verschachtelte Daten.
          </Item>
          <Item>
            Die{" "}
            <ToolLink id="text-analyzer" locale="de">
              Textanalyse
            </ToolLink>{" "}
            zählt Zeichen und Wörter im Ergebnis.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was ist TOON?",
      answer:
        "TOON, Token-Oriented Object Notation, ist eine kompakte Textkodierung von JSON-Daten für Prompts an Sprachmodelle. Arrays von Objekten mit denselben Schlüsseln schreibt es als einen Header, der die Felder auflistet, etwa users[2]{id,name,role}:, gefolgt von einer kommagetrennten Zeile pro Objekt.",
    },
    {
      question: "Wie viel kleiner ist TOON als JSON?",
      answer:
        "Das hängt von den Daten ab. Große Arrays flacher Objekte mit identischen Schlüsseln schrumpfen am stärksten, weil die Schlüssel nur einmal geschrieben werden. Im Beispiel auf dieser Seite werden aus 84 Zeichen minifiziertem JSON 50 Zeichen TOON. Verschachtelte oder unregelmäßige Daten sparen deutlich weniger.",
    },
    {
      question: "Kann ich TOON zurück in JSON umwandeln?",
      answer:
        "Ja. Tippe oder füge TOON in das TOON-Feld ein, und das JSON erscheint darüber. Der Leser folgt der TOON-Spezifikation im strikten Modus, daher zeigen eine falsche Zeilenanzahl, eine Zeile mit zu vielen Zellen oder ein wiederholter Schlüssel einen Fehler mit der Zeilennummer.",
    },
    {
      question: "Ist die Ausgabe mit anderen TOON-Parsern kompatibel?",
      answer:
        "Ja. Das Tool nutzt die Referenzimplementierung der TOON-Spezifikation in Version 4.4, daher verwendet die Ausgabe die Standard-Header-Form, behält die Schlüsselreihenfolge und schreibt Arrays einfacher Werte inline, etwa tags[2]: math,poetry.",
    },
  ],
};
