import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSV-zu-JSON-Konverter, und JSON zurück zu CSV",
  features: [
    "CSV beim Tippen in ein JSON-Array von Objekten umwandeln",
    "JSON-Array von Objekten zurück in CSV umwandeln",
    "Komma, Semikolon oder Tab als Trennzeichen",
    "Erste Zeile als Header oder generierte Namen column1, column2",
    "Felder in Anführungszeichen mit Trennzeichen, doppelten Anführungszeichen und Zeilenumbrüchen",
    "Tauschen-Button zum Umkehren der Richtung",
  ],
  body: (
    <>
      <Section title="CSV in JSON umwandeln">
        <P>
          Füge CSV in das Feld <strong>CSV</strong> ein, und schon beim Tippen erscheint im Feld{" "}
          <strong>JSON</strong> ein JSON-Array, ein Objekt pro Zeile, hübsch formatiert mit 2
          Leerzeichen. Bearbeitest du das JSON-Feld, wird in die andere Richtung umgewandelt. Über
          den Feldern sitzen zwei Optionsgruppen:
        </P>
        <List>
          <Item>
            <strong>Trennzeichen</strong>: <strong>Komma (,)</strong>, <strong>Semikolon (;)</strong>{" "}
            oder <strong>Tab</strong>. Gilt für beide Richtungen.
          </Item>
          <Item>
            <strong>Erste Zeile</strong>: <strong>Enthält Header</strong> nutzt die erste Zeile als
            Eigenschaftsnamen; <strong>Keine Header</strong> behandelt sie als Daten und benennt
            die Spalten <C>column1</C>, <C>column2</C> und so weiter.
          </Item>
        </List>
        <P>
          Wenn du eine Option änderst, wird aus dem zuletzt bearbeiteten Feld neu umgewandelt. Der
          runde Button <strong>Tauschen</strong> kehrt die Richtung um: Das Feld, das unten war,
          wandert als Quelle nach oben und wird erneut umgewandelt, sodass das untere Feld immer
          zum oberen passt. Tauschst du bei <C>{`name,note`}</C> und{" "}
          <C>{`Ada," hi, there "`}</C>, steht das JSON-Array oben, und darunter werden dieselben
          zwei CSV-Zeilen wieder ausgegeben.
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="Regeln für Anführungszeichen in CSV">
        <P>
          CSV hat keinen strengen Standard, aber die meisten Tools folgen{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: Ein Feld, das das
          Trennzeichen oder ein doppeltes Anführungszeichen enthält, wird in doppelte
          Anführungszeichen gesetzt, und ein Anführungszeichen darin wird verdoppelt. Der Konverter
          liest und schreibt Felder genau so, wie das Beispiel oben zeigt:{" "}
          <C>&quot;Turing, Alan&quot;</C> bleibt ein Wert, und{" "}
          <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> wird zu <C>says &quot;hi&quot;</C>.
        </P>
        <P>
          Die Semikolon-Option ist für Dateien aus Tabellenkalkulationen in Sprachräumen gedacht,
          die das Komma als Dezimaltrennzeichen verwenden. Mit <strong>Semikolon (;)</strong>{" "}
          bleiben Dezimalkommas innerhalb ihrer Werte:
        </P>
        <Pre label="Semikolon (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="Sonderfälle">
        <Table
          caption="Wie der Konverter ungewöhnliches CSV behandelt"
          head={["Eingabe", "Ergebnis"]}
          rows={[
            ["Jeder Wert", <span key="s">Ein String, auch Zahlen: <C>&quot;1815&quot;</C></span>],
            ["Leerzeichen um einen Wert ohne Anführungszeichen", "Werden entfernt"],
            ["Leerzeichen in einem Wert in Anführungszeichen", <span key="q">Bleiben erhalten: <C>&quot; Ada &quot;</C> bleibt <C>&quot; Ada &quot;</C></span>],
            ["Zeile mit weniger Zellen als der Header", <span key="f">Fehlende Zellen werden zu <C>&quot;&quot;</C></span>],
            ["Zeile mit mehr Zellen als der Header", <span key="m">Bleiben unter <C>column3</C>, <C>column4</C> und so weiter erhalten, benannt nach ihrer Position</span>],
            ["Zeilenumbruch in einem Feld in Anführungszeichen", "Bleibt im Wert erhalten"],
            ["Leerzeilen und Windows-Zeilenenden (CRLF)", "Leerzeilen werden übersprungen, CRLF funktioniert wie LF"],
            ["Ein Anführungszeichen, das nie geschlossen wird", <C key="u">Nicht geschlossenes Anführungszeichen: Das Feld in Anführungszeichen ab Zeile 2 endet nie</C>],
            ["Leere Eingabe oder nur Leerzeichen", <C key="e">CSV-Eingabe ist leer</C>],
          ]}
        />
        <P>
          Zeilenumbrüche sind wichtig bei Exporten mit Freitextspalten wie Kommentaren oder
          Adressen. Ein Feld in Anführungszeichen kann sich über mehrere Zeilen erstrecken und
          ergibt trotzdem einen Wert:
        </P>
        <Pre label="Zeilenumbruch in Anführungszeichen">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          Zellen jenseits des Headers werden nicht verworfen. Die Zeile <C>1,2,3</C> unter dem
          Header <C>a,b</C> ergibt <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>, sodass eine
          Zeile mit einem Trennzeichen ohne Anführungszeichen auffällt, statt stillschweigend Daten
          zu verlieren. Öffnet ein Anführungszeichen ein Feld und wird nie geschlossen, bricht der
          Konverter mit der Zeile ab, in der das Anführungszeichen begann, statt den Rest der Datei
          als einen Wert zu lesen.
        </P>
      </Section>

      <Section title="JSON in CSV umwandeln">
        <P>
          Füge ein JSON-Array von Objekten in das JSON-Feld ein. Die Header-Zeile listet jeden
          Schlüssel, der in irgendeinem Objekt vorkommt, in der Reihenfolge des ersten Auftretens,
          und Objekte ohne einen Schlüssel bekommen eine leere Zelle. Werte, die das Trennzeichen,
          ein doppeltes Anführungszeichen, einen Zeilenumbruch oder Leerzeichen an einem der beiden
          Enden enthalten, werden in Anführungszeichen gesetzt, sodass das Zurücklesen des CSV
          dieselben Strings ergibt.
        </P>
        <Pre label="JSON zu CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          Verschachtelte Arrays und Objekte werden als kompakter JSON-Text in eine Zelle
          geschrieben, damit keine Daten verloren gehen; liest du dieses CSV zurück, erhältst du den
          JSON-Text als String. Array-Elemente, die keine Objekte sind, etwa{" "}
          <C>[1,&quot;two&quot;,null]</C>, landen in einer Spalte <C>value</C> mit je einer Zeile,
          und ein leerer Wert in einer Datei mit nur einer Spalte wird als <C>&quot;&quot;</C>{" "}
          geschrieben, damit die Zeile nicht für eine Leerzeile gehalten wird. Mit{" "}
          <strong>Tab</strong> ergibt <C>{`[{"name":"Ada","born":1815}]`}</C> einen durch Tabs
          getrennten Header <C>name</C>, <C>born</C> und die Zeile <C>Ada</C>, <C>1815</C>, die
          sich direkt in Tabellenzellen einfügen lässt.
        </P>
        <P>
          Ein JSON-Wert, der kein Array ist, zeigt <C>JSON muss ein Array von Objekten sein</C>, ein
          leeres Array zeigt <C>JSON-Array ist leer</C>, und ungültiges JSON zeigt die Meldung des
          Parsers deines Browsers.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Parsen und Umwandeln laufen in deinem Browser. Das Tool lädt die Daten nicht hoch und
          speichert sie nicht, es eignet sich also auf einem Gerät, dem du vertraust, auch für
          Exporte mit Kundendaten oder internen Zahlen.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="de">JSON zu CSV</ToolLink> ist ein Konverter in
            nur eine Richtung, mit einem Button zum Konvertieren und Komma als Ausgabe-Trennzeichen.
          </Item>
          <Item>
            Der <ToolLink id="json-formatter" locale="de">JSON-Formatter</ToolLink> validiert JSON,
            bevor du es umwandelst, und{" "}
            <ToolLink id="json-path" locale="de">JSON Path</ToolLink> holt das Array aus einer
            größeren Antwort heraus.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="de">JSON zu YAML</ToolLink> und{" "}
            <ToolLink id="json-toon" locale="de">JSON zu TOON</ToolLink> schreiben dieselben
            Datensätze in anderen Formaten.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="de">Duplikate entfernen</ToolLink> und der{" "}
            <ToolLink id="line-sorter" locale="de">Zeilen-Sortierer</ToolLink> räumen eine Spalte
            mit Werten auf.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich CSV in JSON um?",
      answer:
        "Füge das CSV in das CSV-Feld ein. Mit „Enthält Header“ liefert die erste Zeile die Eigenschaftsnamen, und jede folgende Zeile wird zu einem Objekt in einem JSON-Array. Wähle „Semikolon (;)“ oder „Tab“, wenn deine Datei ein anderes Trennzeichen verwendet.",
    },
    {
      question: "Warum sind Zahlen in der JSON-Ausgabe Strings?",
      answer:
        "CSV kennt keine Datentypen, deshalb behält der Konverter jeden Wert als String, zum Beispiel \"1815\". Wandle die Felder, die du als Zahlen brauchst, in deinem eigenen Code um.",
    },
    {
      question: "Was, wenn mein CSV keine Header-Zeile hat?",
      answer:
        "Wähle „Keine Header“. Die erste Zeile wird dann als Daten behandelt, und die Eigenschaften heißen column1, column2 und so weiter, bis zur breitesten Zeile.",
    },
    {
      question: "Kommt der Konverter mit Kommas und Anführungszeichen in Werten klar?",
      answer:
        "Ja. Ein Wert in doppelten Anführungszeichen kann das Trennzeichen enthalten, und zwei doppelte Anführungszeichen darin stehen für eines. Ein Wert in Anführungszeichen kann sich auch über mehrere Zeilen erstrecken und bleibt trotzdem ein Wert.",
    },
    {
      question: "Kann ich hier auch JSON in CSV umwandeln?",
      answer:
        "Ja. Füge ein JSON-Array von Objekten in das JSON-Feld ein. Der Header listet jeden Schlüssel aus allen Objekten, fehlende Werte bleiben leer, verschachtelte Arrays und Objekte werden als JSON-Text geschrieben, und das gewählte Trennzeichen wird verwendet. „Tauschen“ bringt das JSON-Feld nach oben.",
    },
  ],
};
