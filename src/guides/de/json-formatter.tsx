import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON-Formatter und -Validator online",
  features: [
    "JSON mit 2 Leerzeichen Einrückung schön formatieren",
    "JSON auf eine einzige Zeile minifizieren",
    "JSON validieren und die Fehlermeldung des Parsers anzeigen",
    "Zahlen, String-Escapes und Schlüsselreihenfolge bleiben genau wie geschrieben",
    "Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="JSON formatieren, minifizieren oder validieren">
        <P>
          Füge JSON in <strong>JSON-Eingabe</strong> ein und klicke auf{" "}
          <strong>Formatieren (Pretty)</strong>, um es mit 2 Leerzeichen pro Ebene einzurücken,
          oder auf <strong>Minifizieren</strong>, um es ohne überflüssigen Leerraum in eine Zeile
          zu bringen. Beide Buttons validieren zuerst. Gültige Eingaben zeigen{" "}
          <strong>Gültiges JSON</strong> und das Ergebnis mit einem Kopieren-Button. Ungültige
          Eingaben zeigen <strong>Ungültiges JSON:</strong>, gefolgt von der Meldung des Parsers
          deines Browsers, damit du weißt, was wo kaputt ist.
        </P>
        <P>
          Die Validierung nutzt das eingebaute <C>JSON.parse</C> des Browsers, das dem
          JSON-Standard folgt (<Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>).
          Die Ausgabe wird dann aus deinem ursprünglichen Text erzeugt, nicht aus den geparsten
          Werten, daher kommen Zahlen, String-Escapes wie <C>é</C> und die
          Schlüsselreihenfolge genau so heraus, wie du sie geschrieben hast. Das ist bei großen
          Ganzzahlen wichtig: Ein Durchlauf aus Parsen und Stringifizieren würde{" "}
          <C>9007199254740993</C> in <C>9007199254740992</C> verwandeln.
        </P>
        <Pre label="Formatieren (Pretty)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="Häufige JSON-Fehler und ihre Behebung">
        <P>
          Das meiste ungültige JSON entsteht, wenn man JavaScript-Objektsyntax schreibt oder wenn
          Text durch ein Textverarbeitungsprogramm gegangen ist. Die Meldungen unten sind die, die
          Chromium-basierte Browser und Node.js (beide nutzen die V8-Engine) für jedes Beispiel
          ausgeben. Firefox und Safari formulieren sie anders, und der Wortlaut kann sich zwischen
          Browserversionen ändern, aber die Ursache ist dieselbe.
        </P>
        <Table
          caption="Häufige JSON-Fehler, die V8-Meldung und die Behebung"
          head={["Problem", "Ungültige Eingabe", "Meldung (Chromium, Node.js)", "Behebung"]}
          rows={[
            [
              "Abschließendes Komma",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "Lösche das Komma nach dem letzten Element",
            ],
            [
              "Einfache Anführungszeichen",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Verwende doppelte Anführungszeichen für Schlüssel und Strings",
            ],
            [
              "Schlüssel ohne Anführungszeichen",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Setze jeden Schlüssel in Anführungszeichen: \"name\"",
            ],
            [
              "Kommentar",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Entferne //- und /* */-Kommentare; JSON kennt keine",
            ],
            [
              "NaN oder undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "Verwende null, eine Zahl oder einen String",
            ],
            [
              "Typografische Anführungszeichen",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Ersetze geschwungene Anführungszeichen durch gerade doppelte",
            ],
            [
              "Fehlendes Komma",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Füge ein Komma zwischen den Einträgen ein",
            ],
            [
              "Abgeschnittene Eingabe",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "Kopiere die vollständige Antwort, einschließlich der schließenden Klammern",
            ],
            [
              "Überzählige schließende Klammer",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "Entferne, was nach dem Wert auf oberster Ebene folgt",
            ],
          ]}
        />
        <P>
          <strong>Die Position lesen.</strong> Die Position ist ein nullbasierter Zeichenindex,
          Zeile und Spalte werden ab 1 gezählt, Position 29 ist also das 30. Zeichen. Springe in
          deinem Editor dorthin und schau direkt davor: Ein abschließendes Komma wird zum Beispiel
          an der schließenden Klammer gemeldet, die darauf folgt. Ältere Versionen von Chrome und
          Node.js nutzten eine kürzere Form wie <C>{"Unexpected token } in JSON at position 29"}</C>.
        </P>
        <P>
          <strong>Unsichtbare Zeichen.</strong> Eine mit Byte Order Mark (BOM) gespeicherte Datei
          beginnt mit dem unsichtbaren Zeichen U+FEFF, das <C>JSON.parse</C> mit{" "}
          <C>Unexpected token</C> und einem scheinbar leeren Zitat ablehnt. Lösche das erste
          Zeichen oder speichere die Datei erneut als UTF-8 ohne BOM.
        </P>
      </Section>

      <Section title="Schön formatieren vs. minifizieren">
        <P>
          Schönes Formatieren ist für Menschen: zum Prüfen einer API-Antwort, zum Lesen einer
          Konfiguration oder zum Committen einer Datei, deren Diff andere lesen. Minifizieren ist
          für Maschinen: Es entfernt jedes Leerzeichen und jeden Zeilenumbruch außerhalb von
          Strings, was Payloads, Fixtures und Umgebungsvariablen kleiner macht und einen Wert in
          einer Zeile hält. Das Beispiel oben hat minifiziert 83 Zeichen und schön formatiert 113
          Zeichen, also etwa 36 % mehr für dieselben Daten. Der Abstand wächst mit der
          Verschachtelung, weil jede Ebene jeder Zeile darin zwei Leerzeichen hinzufügt.
        </P>
        <P>
          Beide Operationen ändern nur den Leerraum zwischen Tokens. Werte, Schlüsselreihenfolge
          und doppelte Schlüssel bleiben, wie sie sind; es gibt keine Sortierung der Schlüssel.
        </P>
      </Section>

      <Section title="Mit API-Antworten arbeiten">
        <List ordered>
          <Item>
            Öffne in den Entwicklertools deines Browsers den Tab „Netzwerk“, wähle die Anfrage aus
            und kopiere ihre Antwort.
          </Item>
          <Item>
            Füge sie hier ein und klicke auf Formatieren (Pretty), um sie zu lesen oder um zu
            sehen, warum sie sich nicht parsen lässt.
          </Item>
          <Item>
            <ToolLink id="json-path" locale="de">
              Durchsuche JSON mit einem Pfad
            </ToolLink>
            , um das benötigte Feld herauszuholen, oder zeige ein Array von Objekten mit{" "}
            <ToolLink id="json-to-table" locale="de">
              JSON zu Tabelle
            </ToolLink>{" "}
            als Raster an.
          </Item>
          <Item>
            Wandle sie mit{" "}
            <ToolLink id="json-yaml" locale="de">
              JSON zu YAML
            </ToolLink>{" "}
            oder{" "}
            <ToolLink id="csv-json" locale="de">
              CSV zu JSON
            </ToolLink>{" "}
            um, wenn ein anderes System ein anderes Format braucht.
          </Item>
          <Item>
            Um zu sehen, was sich zwischen zwei Antworten geändert hat, formatiere beide und{" "}
            <ToolLink id="text-comparer" locale="de">
              vergleiche die zwei JSON-Dokumente
            </ToolLink>
            . Durch das vorherige Formatieren haben beide dasselbe Layout, sodass nur echte
            Änderungen auftauchen.
          </Item>
        </List>
        <P>
          Du arbeitest stattdessen mit XML? Der{" "}
          <ToolLink id="xml-formatter" locale="de">
            XML-Formatter
          </ToolLink>{" "}
          rückt XML ein und prüft, ob es wohlgeformt ist.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Formatierung und Validierung laufen in deinem Browser mit dem eingebauten JSON-Parser.
          Das Tool stellt mit deiner Eingabe keine Netzwerkanfrage, speichert sie nicht und hat
          keine Speicher- oder Teilen-Links, sodass nichts, was du einfügst, unter einer
          öffentlichen URL erreichbar wird. Damit eignet es sich auch für Antworten mit Tokens,
          internen Hostnamen oder Kundendaten, sofern du dem Gerät vertraust, an dem du sitzt.
        </P>
      </Section>

      <Section title="JSON für Web3-Entwickler">
        <P>
          Contract-ABIs, Compiler-Artefakte und NFT-Metadaten sind alle JSON. Formatiere ein ABI,
          um eine Funktions- oder Event-Signatur zu finden, und kodiere oder dekodiere dann Aufrufe
          mit dem{" "}
          <ToolLink id="abi-encoder" locale="de">
            ABI-Encoder
          </ToolLink>
          . Bei Token-Metadaten prüft diese Seite die Syntax, und der{" "}
          <ToolLink id="nft-metadata-validator" locale="de">
            NFT-Metadaten-Validator
          </ToolLink>{" "}
          prüft die Felder, die Marktplätze erwarten, etwa name, image und attributes.
        </P>
        <P>
          Weil die Ausgabe jede Zahl so behält, wie sie geschrieben ist, überstehen Werte wie das
          Maximum von <C>uint256</C> oder ein Guthaben in Wei das Formatieren Ziffer für Ziffer,
          selbst wenn sie als JSON-Zahlen statt als Strings gespeichert sind. Dein eigener Code
          braucht trotzdem Sorgfalt: Ein einfaches <C>JSON.parse</C> in JavaScript macht aus
          solchen Zahlen Gleitkommawerte und verliert oberhalb von 2^53 an Genauigkeit.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie formatiere ich JSON online?",
      answer:
        "Füge dein JSON in die Eingabe ein und klicke auf Formatieren (Pretty). Das Tool validiert es und gibt es mit 2 Leerzeichen Einrückung aus, bereit zum Kopieren. Klicke stattdessen auf Minifizieren, um es in eine Zeile zu bringen.",
    },
    {
      question: "Warum ist mein JSON ungültig?",
      answer:
        "Die häufigsten Ursachen sind ein abschließendes Komma, einfache Anführungszeichen, Schlüssel ohne Anführungszeichen, Kommentare, Werte wie NaN oder undefined, typografische Anführungszeichen aus einem Textverarbeitungsprogramm und abgeschnittene Eingaben. Die Fehlermeldung zeigt die Position des Problems; schau dir dieses Zeichen und das direkt davor an.",
    },
    {
      question: "Erlaubt JSON abschließende Kommas oder Kommentare?",
      answer:
        "Nein. Standard-JSON (RFC 8259) erlaubt keins von beiden, und JSON.parse lehnt beide ab. Formate wie JSON5 oder JSONC akzeptieren sie, brauchen aber einen eigenen Parser.",
    },
    {
      question: "Was ist der Unterschied zwischen Formatieren und Minifizieren von JSON?",
      answer:
        "Formatieren fügt Zeilenumbrüche und Einrückung hinzu, damit Menschen die Struktur lesen können. Minifizieren entfernt allen Leerraum außerhalb von Strings, um die Daten so klein wie möglich zu machen. Beide behalten dieselben Werte.",
    },
    {
      question: "Ist es sicher, JSON in einen Online-Formatter einzufügen?",
      answer:
        "Bei diesem Tool wird das JSON von JavaScript in deinem Browser geparst und formatiert, nicht an einen Server gesendet oder gespeichert, und es gibt keine teilbaren Links. Trotzdem solltest du auf einem gemeinsam genutzten oder nicht vertrauenswürdigen Computer keine aktiven Secrets einfügen.",
    },
    {
      question: "Wie validiere ich JSON?",
      answer:
        "Füge es ein und klicke auf Formatieren (Pretty) oder Minifizieren. Gültige Eingaben zeigen Gültiges JSON; ungültige zeigen die Fehlermeldung des Parsers mit der Position des Problems. Geprüft wird die JSON-Syntax, kein JSON-Schema.",
    },
  ],
};
