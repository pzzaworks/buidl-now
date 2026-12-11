import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON-Path-Finder: Werte mit JSONPath extrahieren",
  features: [
    "Punkt- und Klammernotation für Eigenschaften",
    "Array-Indizes, auch negative Indizes vom Ende",
    "Wildcards für jedes Element oder jede Eigenschaft",
    "Rekursiver Abstieg mit ..",
    "Array-Slices mit [start:end:step] und Unions wie [0,2]",
    "Filterausdrücke und Funktionen nach RFC 9535, etwa [?@.price < 10]",
    "Klare Fehler bei ungültigen Pfaden statt eines leeren Ergebnisses",
    "Trefferanzahl und Ergebnisse als formatiertes JSON",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Werte aus JSON extrahieren">
        <P>
          Füge ein Dokument in <strong>JSON-Daten</strong> ein, tippe einen Ausdruck in{" "}
          <strong>Path-Ausdruck</strong> und klicke auf <strong>Werte extrahieren</strong>. Das
          Tool meldet, wie viele Werte gefunden wurden, zum Beispiel{" "}
          <strong>3 Treffer gefunden</strong>, und zeigt sie unter{" "}
          <strong>Extrahierte Werte</strong> mit einem Kopieren-Button. Ein einzelner Treffer wird
          als der Wert selbst ausgegeben, mehrere als JSON-Array. <strong>Zurücksetzen</strong>{" "}
          leert alles.
        </P>
        <P>Alle Beispiele auf dieser Seite verwenden dieses Dokument:</P>
        <Pre label="JSON-Daten">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="Unterstützte Pfadsyntax">
        <P>
          JSONPath begann als informeller Vorschlag von Stefan Goessner und wurde in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext> standardisiert. Das
          Tool wertet Pfade mit{" "}
          <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext> aus, einer Implementierung
          des vollständigen Standards, einschließlich Unions, Slices mit Schrittweite, Filtern und
          den Standard-Filterfunktionen:
        </P>
        <Table
          caption="JSONPath-Syntax mit Ergebnissen für das Beispieldokument"
          head={["Syntax", "Bedeutung", "Beispiel", "Ergebnis"]}
          rows={[
            [<C key="s">$</C>, "Die Wurzel; am Anfang optional", <C key="e">$</C>, "Das ganze Dokument"],
            [<C key="s">.name</C>, "Eine Eigenschaft", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "Eine Eigenschaft in Klammernotation", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "Ein Array-Element, ab 0 gezählt", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "Ein Element, vom Ende gezählt", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "Jedes Element oder jeder Eigenschaftswert", <C key="e">$.store.books[*].title</C>, "3 Treffer"],
            [<C key="s">[start:end]</C>, "Ein Slice; end ist ausgeschlossen", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "Ein Slice bis zum Ende", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "Ein Slice, das jedes step-te Element nimmt", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "Ein negativer Schritt läuft rückwärts", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "Eine Union mehrerer Selektoren", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "Eine Union von Eigenschaften", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "Die Eigenschaft in beliebiger Tiefe", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "Elemente, für die der Filter wahr ist", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          Verwende Klammernotation für Schlüssel, die Punkte, Leerzeichen oder andere Zeichen
          enthalten, die den Namen sonst beenden würden, etwa <C>$[&apos;content-type&apos;]</C>.
          Der rekursive Abstieg listet bei <C>$..price</C> die drei Buchpreise, gefolgt vom Preis
          des Fahrrads.
        </P>
      </Section>

      <Section title="Filterausdrücke">
        <P>
          Ein Filter behält die Array-Elemente oder Objekt-Member-Werte, für die seine Bedingung
          wahr ist. Innerhalb des Filters ist <C>@</C> das geprüfte Element. Bedingungen
          vergleichen mit <C>==</C>, <C>!=</C>, <C>&lt;</C>, <C>&lt;=</C>, <C>&gt;</C> und{" "}
          <C>&gt;=</C>, werden mit <C>&amp;&amp;</C>, <C>||</C> und <C>!</C> kombiniert und dürfen
          in Klammern stehen, sodass auch die ältere Form <C>[?(@.price &lt; 10)]</C> funktioniert.
        </P>
        <Table
          caption="Filterbeispiele für das Beispieldokument"
          head={["Pfad", "Ergebnis"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          Die Standardfunktionen sind <C>length()</C>, <C>count()</C>, <C>match()</C> (der ganze
          String muss auf den regulären Ausdruck passen), <C>search()</C> (ein beliebiger Teil darf
          passen) und <C>value()</C>. JavaScript-Ausdrücke werden nicht ausgewertet, ein Pfad kann
          also keinen Code in der Seite ausführen.
        </P>
      </Section>

      <Section title="Fehler und leere Ergebnisse">
        <P>
          Ein Pfad, der nicht RFC 9535 entspricht, wird mit{" "}
          <strong>Ungültiger Pfadausdruck:</strong> und dem Grund abgelehnt, statt stillschweigend
          nichts zurückzugeben. Punktnotation für Array-Indizes ist ein Beispiel; schreibe{" "}
          <C>$.store.books[0]</C> statt <C>$.store.books.0</C>, das Folgendes zeigt:
        </P>
        <Pre label="Fehler">{`Ungültiger Pfadausdruck: expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          Unbekannte Funktionen wie <C>first()</C> ergeben &quot;unknown function
          &apos;first&apos;&quot;, und eine Funktion an einer Stelle, an der eine Wahr-/Falsch-Antwort
          gebraucht wird, etwa <C>[?count(@.price)]</C>, ergibt &quot;result of count() must be
          compared&quot;.
        </P>
        <P>
          Das JSON wird mit <C>JSON.parse</C> des Browsers geparst, daher zeigen ungültige
          Eingaben die eigene Meldung des Parsers. Einfache Anführungszeichen ergeben in
          Chromium-basierten Browsern zum Beispiel:
        </P>
        <Pre label="Fehler">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          Lässt sich das JSON nicht parsen, korrigiere es zuerst mit dem{" "}
          <ToolLink id="json-formatter" locale="de">
            JSON-Formatter
          </ToolLink>
          . Ein leeres JSON-Feld zeigt <strong>Bitte gib JSON-Daten ein</strong>, und ein leerer
          Pfad zeigt <strong>Bitte gib einen Path-Ausdruck ein</strong>. Ein gültiger Pfad, der
          auf nichts zeigt, etwa <C>$.missing</C>, ist kein Fehler: Er zeigt{" "}
          <strong>0 Treffer gefunden</strong>. Eigenschaftsnamen unterscheiden Groß- und
          Kleinschreibung, daher findet <C>$.Store</C> im Beispiel nichts.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Parsen und Pfadauswertung laufen in deinem Browser. Das Tool stellt mit deinem JSON keine
          Netzwerkanfrage und speichert es nicht, sodass API-Antworten mit Tokens,
          Benutzerdatensätzen oder internen Kennungen auf deinem Gerät bleiben.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Um ein Array von Objekten als Zeilen und Spalten zu sehen, nutze{" "}
          <ToolLink id="json-to-table" locale="de">
            JSON zu Tabelle
          </ToolLink>
          . Wandle die extrahierten Daten mit{" "}
          <ToolLink id="json-yaml" locale="de">
            JSON zu YAML
          </ToolLink>{" "}
          oder{" "}
          <ToolLink id="csv-json" locale="de">
            CSV zu JSON
          </ToolLink>{" "}
          um, oder vergleiche zwei Antworten mit dem{" "}
          <ToolLink id="text-comparer" locale="de">
            Text-Vergleicher
          </ToolLink>
          . Für Contract-Metadaten prüft der{" "}
          <ToolLink id="nft-metadata-validator" locale="de">
            NFT-Metadaten-Validator
          </ToolLink>{" "}
          die Felder, die Marktplätze auslesen.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie hole ich mit JSONPath einen Wert aus JSON?",
      answer:
        "Füge das JSON ein, gib einen Pfad wie $.store.books[0].title ein und klicke auf Werte extrahieren. Das Tool zeigt die Anzahl der Treffer und die gefundenen Werte als formatiertes JSON.",
    },
    {
      question: "Was bedeutet $.. in JSONPath?",
      answer:
        "Zwei Punkte stehen für rekursiven Abstieg: $..price findet jede price-Eigenschaft in beliebiger Tiefe des Dokuments. Im Beispieldokument listet es die drei Buchpreise, danach den des Fahrrads.",
    },
    {
      question: "Unterstützt dieses Tool JSONPath-Filterausdrücke?",
      answer:
        "Ja. Filter folgen RFC 9535: $.store.books[?@.price < 10].title liefert Dune und Neuromancer, und die ältere Form [?(@.price < 10)] mit Klammern funktioniert ebenfalls. Die Standardfunktionen length, count, match, search und value sind verfügbar. Ungültige Filter zeigen einen Fehler statt eines leeren Ergebnisses.",
    },
    {
      question: "Muss der Pfad mit $ beginnen?",
      answer:
        "Nein. Das führende $ ist optional, daher liefern store.bicycle.color und $.store.bicycle.color dasselbe Ergebnis.",
    },
    {
      question: "Wird mein JSON an einen Server gesendet?",
      answer: "Nein. Das JSON wird in deinem Browser geparst und abgefragt und weder hochgeladen noch gespeichert.",
    },
  ],
};
