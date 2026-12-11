import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "String-Terminator in C"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "Tabulator"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Zeilenende unter Linux und macOS"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "Zusammen mit LF (CR LF) unter Windows und in HTTP-Headern"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "Leitet Terminal-Sequenzen für Farben und Cursor ein"],
  ["127", "0x7F", "DEL", "", "Löschen"],
];

export const guide: ToolGuide = {
  heading: "ASCII-Tabelle: Dezimal-, Hex-, Oktal- und Binärcodes",
  features: [
    "Alle 128 ASCII-Zeichen mit Dezimal-, Hex-, Oktal- und 8-Bit-Binärwerten",
    "Namen und Abkürzungen für die 33 Steuerzeichen",
    "Suche nach Dezimalwert, Hex-Wert, Zeichen oder Beschreibung",
    "Filter nach Dezimalbereich",
    "Nur druckbare oder nur Steuerzeichen anzeigen",
  ],
  body: (
    <>
      <Section title="Einen Zeichencode finden">
        <P>
          Die Tabelle listet alle 128 ASCII-Zeichen auf, eines pro Zeile, mit den Spalten{" "}
          <strong>Dez</strong>, <strong>Hex</strong>, <strong>Okt</strong>, <strong>Binär</strong>,{" "}
          <strong>Zeichen</strong> und <strong>Beschreibung</strong>. Eingrenzen kannst du sie
          auf drei Arten, die sich kombinieren lassen:
        </P>
        <List>
          <Item>
            <strong>Suchen</strong> vergleicht den Dezimalwert, den Hex-Wert, das Zeichen und die
            Namen der Steuerzeichen, ohne auf Groß- und Kleinschreibung zu achten. Hex-, Oktal-
            und Binärwerte mit Präfix wie <C>0x41</C> werden exakt nachgeschlagen.
          </Item>
          <Item>
            <strong>Nach Bereich filtern (Dezimal)</strong> behält die Zeilen von Start bis Ende,
            beide eingeschlossen. 48 bis 57 ergibt die zehn Ziffern.
          </Item>
          <Item>
            <strong>Alle (128)</strong>, <strong>Druckbar (95)</strong> und{" "}
            <strong>Steuerzeichen (33)</strong> wechseln zwischen Zeichengruppen.{" "}
            <strong>Zurücksetzen</strong> löscht alle Filter.
          </Item>
        </List>
        <P>Eine Suche nach <C>65</C> liefert zwei Zeilen, weil 65 ein Dezimalwert und ein Hex-Wert ist:</P>
        <Table
          caption="Suchergebnis für 65"
          head={["Dez", "Hex", "Okt", "Binär", "Zeichen", "Beschreibung"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "Zeichen „A“"],
            ["101", "0x65", "145", "01100101", "e", "Zeichen „e“"],
          ]}
        />
      </Section>

      <Section title="Tipps zur Suche">
        <List>
          <Item>
            <strong>Zahlen mit Präfix sind exakt.</strong> <C>0x41</C> oder <C>\x41</C> (hex),{" "}
            <C>0o101</C> (oktal) und <C>0b1000001</C> (binär) liefern jeweils nur die Zeile für
            65, <C>A</C>.
          </Item>
          <Item>
            <strong>Zahlen ohne Präfix passen überall in Dez oder Hex.</strong> <C>41</C> findet
            sowohl 41 (<C>)</C>) als auch 0x41 (<C>A</C>).
          </Item>
          <Item>
            <strong>Ein einzelnes Zeichen findet genau dieses Zeichen.</strong> <C>a</C> (oder{" "}
            <C>&apos;a&apos;</C> mit Anführungszeichen) liefert <C>A</C> und <C>a</C>, da die
            Suche Groß- und Kleinschreibung ignoriert. Eine einzelne Ziffer trifft außerdem den
            Code mit diesem Dezimalwert: <C>5</C> liefert ENQ (5) und die Ziffer <C>5</C> (53).
          </Item>
          <Item>
            <strong>Steuerzeichen nach Namen suchen.</strong> <C>LF</C> findet Line Feed (10),{" "}
            <C>del</C> findet 127, und <C>esc</C> findet sowohl ESC (27) als auch DLE (16), dessen
            Name Data Link Escape lautet. Die Beschriftung „Zeichen „X““ der druckbaren Zeilen
            wird nicht durchsucht, ein Wort wie <C>character</C> findet also nichts.
          </Item>
          <Item>
            <strong>Leerzeichen um die Suchanfrage werden ignoriert.</strong> Das Einfügen von{" "}
            <C> 65 </C> funktioniert genauso wie <C>65</C>.
          </Item>
          <Item>
            <strong>Start muss kleiner als Ende sein.</strong> Ein Bereich wie 90 bis 65 zeigt
            keine Zeilen.
          </Item>
        </List>
      </Section>

      <Section title="Wie ASCII aufgebaut ist">
        <P>
          ASCII ist ein 7-Bit-Code: 128 Werte, 0 bis 127, standardisiert als ANSI X3.4 und für
          den Einsatz im Netzwerk in <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>{" "}
          beschrieben. Das Tool zeigt die Binärspalte mit 8 Stellen, da der Wert in einem Byte
          mit gelöschtem obersten Bit steht.
        </P>
        <Table
          caption="ASCII-Bereiche"
          head={["Bereich (dezimal)", "Hex", "Inhalt"]}
          rows={[
            ["0-31 und 127", "0x00-0x1F, 0x7F", "Steuerzeichen (33)"],
            ["32", "0x20", "Leerzeichen, in der Spalte Zeichen als ␣ dargestellt"],
            ["48-57", "0x30-0x39", "Ziffern 0-9"],
            ["65-90", "0x41-0x5A", "Großbuchstaben A-Z"],
            ["97-122", "0x61-0x7A", "Kleinbuchstaben a-z"],
            ["Rest von 33-126", "", "Satzzeichen und Symbole"],
          ]}
        />
        <P>Der Aufbau hat ein paar nützliche Eigenschaften:</P>
        <List>
          <Item>
            Ein Großbuchstabe und seine Kleinform unterscheiden sich um 32 (<C>0x20</C>, ein
            einzelnes Bit): <C>A</C> ist 65 und <C>a</C> ist 97, das Umschalten dieses Bits
            ändert also die Schreibweise.
          </Item>
          <Item>
            Der Wert einer Ziffer ist ihr Code minus 48: <C>7</C> ist 55.
          </Item>
          <Item>
            Die Gruppe Druckbar (32 bis 126) schließt das Leerzeichen ein. Die Gruppe
            Steuerzeichen umfasst 0 bis 31 plus 127 (DEL), deshalb hat sie 33 Einträge.
          </Item>
        </List>
      </Section>

      <Section title="Steuerzeichen, die dir begegnen werden">
        <Table
          caption="Häufige Steuerzeichen"
          head={["Dez", "Hex", "Name", "Escape", "Wo du es siehst"]}
          rows={controlRows}
        />
        <P>
          Zeilenenden sind die übliche Fehlerquelle: Eine unter Windows geschriebene Datei
          beendet jede Zeile mit CR LF (13 10), während Unix-Tools nur LF erwarten. Ein
          verirrtes <C>\r</C> am Zeilenende bringt Shell-Skripte und String-Vergleiche aus dem
          Tritt. Der <ToolLink id="hex-text" locale="de">Hex-Encoder/Decoder</ToolLink> zeigt dir
          die rohen Bytes eines Textes, sodass du <C>0d 0a</C>-Paare erkennst.
        </P>
      </Section>

      <Section title="ASCII im Code">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="Jenseits von 127">
        <P>
          Die Tabelle endet bei 127, weil ASCII dort endet. Die Werte 128 bis 255 sind kein
          ASCII: Die sogenannten erweiterten ASCII-Tabellen sind eigene Codepages wie ISO-8859-1
          oder Windows 1252, die sich gegenseitig widersprechen. Heute ist Text fast immer{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>, das 0 bis 127 exakt wie
          ASCII belässt und jedes andere Zeichen mit zwei bis vier Bytes kodiert, jedes davon 128
          oder höher. Jede ASCII-Datei ist daher auch gültiges UTF-8.
        </P>
        <P>
          Für Nicht-ASCII-Zeichen nutze den{" "}
          <ToolLink id="unicode-escape" locale="de">Unicode-Escape-Encoder</ToolLink>; um ganze
          Strings umzuwandeln, den{" "}
          <ToolLink id="binary-text" locale="de">Binär-Encoder/Decoder</ToolLink>; und für
          einzelne Werte in beliebiger Basis den{" "}
          <ToolLink id="number-base" locale="de">Zahlensystem-Konverter</ToolLink>.
        </P>
      </Section>

      <Section title="Datenschutz">
        <P>
          Die Tabelle wird in deinem Browser erzeugt, und die Suche verlässt nie die Seite. Nichts,
          was du eintippst, wird an einen Server gesendet.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Welchen ASCII-Code hat A?",
      answer:
        "Großes A ist 65 dezimal, 0x41 hexadezimal, 101 oktal und 01000001 binär. Kleines a ist 97 (0x61), genau 32 höher, und das gilt für jeden Buchstaben.",
    },
    {
      question: "Wie viele ASCII-Zeichen gibt es?",
      answer:
        "128, nummeriert von 0 bis 127. 95 davon sind druckbar (32 bis 126, einschließlich des Leerzeichens) und 33 sind Steuerzeichen (0 bis 31 plus 127 für DEL).",
    },
    {
      question: "Was ist der Unterschied zwischen LF und CR?",
      answer:
        "LF (Line Feed, 10, \\n) beendet eine Zeile unter Linux und macOS. CR (Carriage Return, 13, \\r) wird zusammen mit LF als CR LF unter Windows und in Protokollen wie HTTP verwendet. Wer sie mischt, verursacht häufig kaputte Skripte und fehlschlagende Textvergleiche.",
    },
    {
      question: "Wie schlage ich ein Zeichen über seinen Hex-Code nach?",
      answer:
        "Tippe den Code mit seinem Präfix ein, etwa 0x41 oder \\x41, und die Tabelle zeigt genau diese Zeile (65, A). Ohne Präfix wird 41 überall in den Spalten Dezimal und Hex gesucht, liefert also sowohl 41 als auch 0x41. Die Präfixe für Oktal (0o101) und Binär (0b1000001) funktionieren genauso.",
    },
    {
      question: "Ist erweitertes ASCII (128 bis 255) enthalten?",
      answer:
        "Nein. ASCII definiert nur 0 bis 127. Werte darüber gehören zu anderen Kodierungen wie ISO-8859-1, Windows 1252 oder UTF-8 und bedeuten in jeder davon andere Zeichen, deshalb führt die Tabelle sie nicht auf.",
    },
  ],
};
