import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON zu CSV: ein JSON-Array in eine Tabelle umwandeln",
  features: [
    "Ein JSON-Array von Objekten in kommagetrenntes CSV umwandeln",
    "Kopfzeile aus jedem Schlüssel, der in irgendeinem Objekt vorkommt",
    "Fehlende Schlüssel und null-Werte werden als leere Zellen geschrieben",
    "Werte mit Kommas, doppelten Anführungszeichen oder Zeilenumbrüchen werden in Anführungszeichen gesetzt und maskiert",
    "Verschachtelte Arrays und Objekte als JSON-Text, einfache Werte als value-Spalte",
    "Zeigt bei ungültiger Eingabe die Fehlermeldung des JSON-Parsers",
    "CSV mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="Ein JSON-Array in CSV umwandeln">
        <P>
          Füge ein JSON-Array von Objekten in <strong>JSON-Array</strong> ein und klicke auf{" "}
          <strong>In CSV konvertieren</strong>. Jedes Objekt wird zu einer Zeile und jeder
          Schlüssel zu einer Spalte. Das Ergebnis erscheint in <strong>CSV-Ausgabe</strong> mit
          einem Kopieren-Button, bereit zum Einfügen in eine Tabellenkalkulation, einen
          Datenbankimport oder ein Ticket. <strong>Zurücksetzen</strong> leert beide Felder.
        </P>
        <P>
          Die Kopfzeile ist die Vereinigung der Schlüssel aller Objekte, in der Reihenfolge ihres
          ersten Auftretens. Ein Objekt, dem ein Schlüssel fehlt, bekommt in dieser Spalte eine
          leere Zelle, sodass auch Datensätze mit unterschiedlicher Form sauber untereinander
          stehen:
        </P>
        <Pre label="JSON-Array">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="CSV-Ausgabe">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada hat kein <C>field</C> und Alan kein <C>languages</C>, daher endet jede Zeile mit
          einer leeren Zelle. Der Wert <C>English, French</C> enthält ein Komma und wird deshalb
          in doppelte Anführungszeichen gesetzt, damit er in einer Spalte bleibt.
        </P>
      </Section>

      <Section title="Wie Werte geschrieben werden">
        <P>
          Die Ausgabe folgt den gängigen CSV-Konventionen aus{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: Felder werden durch
          Kommas getrennt, ein Feld mit einem Komma, einem doppelten Anführungszeichen, einem
          Zeilenumbruch oder Leerzeichen an einem der Enden wird in doppelte Anführungszeichen
          gesetzt, und ein doppeltes Anführungszeichen innerhalb eines solchen Felds wird
          verdoppelt. Für Spaltennamen gilt dieselbe Regel. Zeilen werden durch einen einzelnen
          Zeilenvorschub getrennt.
        </P>
        <Table
          caption="Wie JSON-Werte in der CSV-Ausgabe erscheinen"
          head={["JSON-Wert", "CSV-Zelle"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "Leere Zelle"],
            ["Schlüssel fehlt im Objekt", "Leere Zelle"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">In Anführungszeichen, mit dem Zeilenumbruch innerhalb der Anführungszeichen</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          Zahlen und Booleans werden als Text geschrieben, daher entscheidet eine
          Tabellenkalkulation beim Import, wie sie sie liest. Strings werden ohne umgebende
          Anführungszeichen geschrieben, sofern sie keine brauchen.
        </P>
      </Section>

      <Section title="Fehler und Sonderfälle">
        <List>
          <Item>
            <strong>Kein Array.</strong> Ein einzelnes Objekt wie <C>{`{"name":"Ada"}`}</C> zeigt{" "}
            <C>Die Eingabe muss ein JSON-Array sein</C>. Setze es in eckige Klammern, um eine
            Tabelle mit einer Zeile zu bekommen.
          </Item>
          <Item>
            <strong>Leeres Array.</strong> <C>[]</C> zeigt <C>Array ist leer</C>, weil es keine
            Zeile gibt, aus der sich eine Kopfzeile bilden ließe.
          </Item>
          <Item>
            <strong>Ungültiges JSON.</strong> Das Tool zeigt die eigene Meldung des
            Browser-Parsers. Für <C>{`[{"name": "Ada",}]`}</C> melden Chromium-basierte Browser{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>.
            Ist die Ursache nicht offensichtlich, schicke es zuerst durch den{" "}
            <ToolLink id="json-formatter" locale="de">
              JSON-Formatter
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Verschachtelte Objekte und Arrays.</strong> Das Tool teilt verschachtelte Daten
            nicht in zusätzliche Spalten auf. Jeder verschachtelte Wert wird als kompakter
            JSON-Text in seine Zelle geschrieben, sodass nichts verloren geht und ein Programm ihn
            zurückparsen kann. Um ein verschachteltes Feld als eigene Spalte zu bekommen, hole es
            zuerst mit{" "}
            <ToolLink id="json-path" locale="de">
              JSON-Path
            </ToolLink>{" "}
            heraus.
          </Item>
          <Item>
            <strong>Zeilenumbrüche in Werten.</strong> Ein String mit einem Zeilenumbruch wird in
            Anführungszeichen gesetzt, sodass der Umbruch in einer Zelle bleibt, wenn eine
            Tabellenkalkulation oder ein CSV-Parser die Datei liest.
          </Item>
          <Item>
            <strong>Kommas in Schlüsseln.</strong> Spaltennamen werden wie Werte in
            Anführungszeichen gesetzt, daher ergibt <C>{`[{"city, country":"London, UK"}]`}</C>{" "}
            die Kopfzeile <C>&quot;city, country&quot;</C> und die Zeile{" "}
            <C>&quot;London, UK&quot;</C>.
          </Item>
          <Item>
            <strong>Arrays einfacher Werte.</strong> Ein Array wie <C>[1,2,3]</C> ergibt eine
            einzige Spalte <C>value</C> mit einer Zeile pro Element. In einem gemischten Array wie{" "}
            <C>{`[{"name":"Ada"},"Alan"]`}</C> füllen Objekte ihre eigenen Spalten, und einfache
            Werte landen in der Spalte <C>value</C>: <C>name,value</C>, dann <C>Ada,</C> und{" "}
            <C>,Alan</C>.
          </Item>
        </List>
        <Pre label="Verschachtelte Werte, Anführungszeichen und ein Zeilenumbruch">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="Array einfacher Werte">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="Die CSV-Datei in einer Tabellenkalkulation öffnen">
        <P>
          Die Ausgabe ist immer kommagetrennt. Excel erwartet in Regionen, die das Komma als
          Dezimaltrennzeichen verwenden, etwa in weiten Teilen Europas, Semikolons, wenn du eine{" "}
          <C>.csv</C>-Datei direkt öffnest. Nutze in dem Fall den Importdialog (Daten, Aus
          Text/CSV) und wähle das Komma als Trennzeichen, oder konvertiere mit{" "}
          <ToolLink id="csv-json" locale="de">
            CSV zu JSON
          </ToolLink>
          , das aus demselben JSON semikolon- oder tabulatorgetrennte Ausgaben schreiben kann.
        </P>
        <P>
          Google Sheets und LibreOffice erkennen das Komma automatisch, wenn du den Text einfügst
          oder importierst.
        </P>
      </Section>

      <Section title="Läuft in deinem Browser">
        <P>
          Parsen und Konvertieren passieren in deinem Browser mit dem eingebauten{" "}
          <C>JSON.parse</C>. Das Tool stellt mit deinen Daten keine Netzwerkanfrage und speichert
          sie nicht, daher eignet es sich auf einem Gerät, dem du vertraust, auch für Exporte mit
          Kundendatensätzen oder internen Feldern.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="de">
              CSV zu JSON
            </ToolLink>{" "}
            konvertiert in beide Richtungen und lässt dich Komma, Semikolon oder Tab wählen.
          </Item>
          <Item>
            Der{" "}
            <ToolLink id="json-formatter" locale="de">
              JSON-Formatter
            </ToolLink>{" "}
            validiert die Eingabe und formatiert sie lesbar, bevor du sie konvertierst.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="de">
              JSON zu YAML
            </ToolLink>{" "}
            und{" "}
            <ToolLink id="json-toon" locale="de">
              JSON zu TOON
            </ToolLink>{" "}
            wandeln dieselben Daten in andere Textformate um.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich JSON in CSV um?",
      answer:
        "Füge ein JSON-Array von Objekten in das Feld JSON-Array ein und klicke auf In CSV konvertieren. Jedes Objekt wird zu einer Zeile, und jeder Schlüssel, der in irgendeinem Objekt vorkommt, wird zu einer Spalte. Kopiere das Ergebnis aus CSV-Ausgabe.",
    },
    {
      question: "Warum meldet das Tool „Die Eingabe muss ein JSON-Array sein“?",
      answer:
        "Die Eingabe ließ sich als JSON parsen, ist aber kein Array, meist ein einzelnes Objekt. Setze sie in eckige Klammern, zum Beispiel [{\"name\":\"Ada\"}], oder hole das Array zuerst aus einer größeren Antwort heraus.",
    },
    {
      question: "Was passiert mit verschachtelten Objekten und Arrays?",
      answer:
        "Sie werden als kompakter JSON-Text in eine Zelle geschrieben, zum Beispiel {\"x\":1}, in Anführungszeichen und mit verdoppelten inneren Anführungszeichen. Nichts geht verloren, aber sie werden nicht in separate Spalten aufgeteilt; hole verschachtelte Felder zuerst heraus, wenn du sie als eigene Spalten brauchst.",
    },
    {
      question: "Was ist, wenn meine Objekte unterschiedliche Schlüssel haben?",
      answer:
        "Die Kopfzeile enthält jeden Schlüssel, der in irgendeinem Objekt vorkommt, in der Reihenfolge des ersten Auftretens. Zeilen ohne einen Schlüssel bekommen in dieser Spalte eine leere Zelle, und null-Werte werden ebenfalls als leere Zellen geschrieben.",
    },
  ],
};
