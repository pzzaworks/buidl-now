import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "NanoID-Generator: kurze, URL-sichere eindeutige IDs",
  features: [
    "Nano IDs aus dem URL-sicheren Alphabet mit 64 Zeichen",
    "Länge von 1 bis 128 Zeichen, standardmäßig 21",
    "Massengenerierung, 1 bis 100 IDs auf einmal",
    "Live-Schätzung der Kollisionswahrscheinlichkeit für die gewählte Länge",
    "Kryptografisch sicherer Zufall über crypto.getRandomValues",
    "Eine ID pro Zeile, alle mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="Nano IDs generieren">
        <P>
          Stelle <strong>Länge (1-128)</strong> und <strong>Anzahl der IDs (1-100)</strong> ein
          und drücke <strong>Nanoid generieren</strong> (der Button heißt{" "}
          <strong>Nanoids generieren</strong>, wenn du mehr als eine anforderst). Eine einzelne ID
          erscheint in einem Feld; mehrere erscheinen eine pro Zeile, und der Kopier-Button
          kopiert die ganze Liste.
        </P>
        <P>
          Beide Felder akzeptieren nur ganze Zahlen. Eine Länge von 0, ein leeres Feld, eine
          Dezimalzahl oder ein Wert über 128 zeigt{" "}
          <strong>Die Länge muss eine ganze Zahl von 1 bis 128 sein.</strong> unter dem Feld an,
          und für die Anzahl erscheint auf dieselbe Weise{" "}
          <strong>Die Anzahl der IDs muss eine ganze Zahl von 1 bis 100 sein.</strong> Solange ein
          Feld ungültig ist, generiert ein Klick auf den Button nichts und leert eine frühere
          Ausgabe.
        </P>
      </Section>

      <Section title="Das Alphabet und der Zufall">
        <P>
          Jedes Zeichen stammt aus demselben Alphabet mit 64 Symbolen, das die Bibliothek{" "}
          <Ext href="https://github.com/ai/nanoid">nanoid</Ext> standardmäßig verwendet:{" "}
          <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>_</C> und <C>-</C>. Das ist der
          base64url-Zeichensatz aus{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext>, und alle
          Zeichen gehören zur Menge der nicht reservierten Zeichen aus{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, daher
          kann eine ID ohne Prozentkodierung in einen URL-Pfad oder Query-String.
        </P>
        <P>
          Das Tool hat eine eigene kleine Implementierung, statt das Paket zu laden. Es füllt ein
          Byte-Array über{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          und behält die unteren 6 Bit jedes Bytes. Weil 256 ein exaktes Vielfaches von 64 ist,
          ist jedes Zeichen gleich wahrscheinlich, und es gibt keinen Modulo-Bias. Jedes Zeichen
          trägt genau 6 Bit, eine ID mit 21 Zeichen hat also 126 Zufallsbits.
        </P>
      </Section>

      <Section title="Wie lang sollte eine ID sein?">
        <P>
          Die Frage ist, wie viele IDs du erzeugst, bevor zwei davon kollidieren. Unter dem Feld{" "}
          <strong>Länge</strong> zeigt das Tool die Antwort für die eingegebene Länge, berechnet
          aus der Größe des Alphabets und der Länge. Für die Standardlänge von 21 Zeichen lautet
          sie:
        </P>
        <Pre label="Kollisionsschätzung bei Länge 21">{`
Nach etwa 1,3 × 10¹⁸ IDs liegt die Wahrscheinlichkeit einer Kollision bei 1 %. Bei 1 Million IDs pro Sekunde dauert das 41,4 Tausend Jahre.
`}</Pre>
        <P>
          Es verwendet dieselbe Formel der Geburtstagsschranke wie der{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">Nano ID collision calculator</Ext>: Die
          Anzahl der IDs für eine Wahrscheinlichkeit von 1 % für mindestens eine Kollision ist die
          Quadratwurzel aus 2 × 2<sup>Bits</sup> × ln(1 / 0,99). Die Schätzung aktualisiert sich,
          wenn du die Länge änderst:
        </P>
        <Table
          caption="Länge der Nano ID, Zufallsbits und die Kollisionsschätzung des Tools"
          head={["Länge", "Zufallsbits", "IDs für 1 % Wahrscheinlichkeit einer Kollision", "Dauer bei 1 Million IDs pro Sekunde"]}
          rows={[
            ["8", "48", "2,38 Millionen", "2 Sekunden"],
            ["10", "60", "152 Millionen", "3 Minuten"],
            ["12", "72", "9,74 Milliarden", "3 Stunden"],
            ["16", "96", "39,9 Billionen", "1,26 Jahre"],
            ["21 (Standard)", "126", "1,3 × 10¹⁸", "41,4 Tausend Jahre"],
            ["32", "192", "1,1 × 10²⁸", "356 Billionen Jahre"],
          ]}
        />
        <P>
          Kurze IDs kollidieren schnell: 8 Zeichen wirken zufällig, erreichen aber nach ein paar
          Millionen IDs eine Kollisionswahrscheinlichkeit von 1 %. Eine kurze ID als
          Datenbankschlüssel braucht daher einen Unique-Constraint und einen erneuten Versuch bei
          einem Konflikt. Der oben verlinkte Rechner berücksichtigt auch andere Alphabete und
          Erzeugungsraten.
        </P>
      </Section>

      <Section title="Worauf du achten solltest">
        <List>
          <Item>
            <strong>
              IDs können mit <C>-</C> oder <C>_</C> beginnen.
            </strong>{" "}
            Eine ID wie <C>-abc…</C>, die an ein Kommandozeilen-Tool übergeben wird, kann als
            Option gelesen werden, setze sie also in Anführungszeichen oder hinter <C>--</C>.
          </Item>
          <Item>
            <strong>Groß-/Kleinschreibung zählt.</strong> <C>aBc</C> und <C>abc</C> sind
            verschiedene IDs. Eine Spalten-Collation oder ein Dateisystem ohne Unterscheidung der
            Groß-/Kleinschreibung legt sie zusammen und verringert stillschweigend die Anzahl
            möglicher Werte.
          </Item>
          <Item>
            <strong>Wortauswahl.</strong> Viele Editoren und Terminals beenden eine Auswahl per
            Doppelklick bei <C>-</C>, sodass du vielleicht nur eine halbe ID kopierst. Nutze den
            Kopier-Button.
          </Item>
          <Item>
            <strong>Nicht sortierbar.</strong> Nano IDs sind zufällig, sie sagen also nichts über
            die Erstellungsreihenfolge aus und verteilen Einfügungen über einen B-Baum-Index, wie
            UUID v4.
          </Item>
        </List>
      </Section>

      <Section title="Nano ID oder UUID">
        <P>
          Eine UUID v4 hat 36 Zeichen mit Bindestrichen und trägt 122 Zufallsbits. Eine Nano ID
          mit Standardlänge hat 21 Zeichen und trägt 126, weil jedes Zeichen 6 Bit enthält statt
          der 4 Bit einer Hex-Ziffer. Nimm eine UUID, wenn eine Datenbankspalte, API oder
          Bibliothek dieses Format erwartet, und eine Nano ID, wenn der Wert in URLs, Dateinamen
          oder irgendwo auftaucht, wo ihn ein Mensch liest. Der{" "}
          <ToolLink id="uuid-generator" locale="de">
            UUID-Generator
          </ToolLink>{" "}
          erzeugt UUIDs v4, und der{" "}
          <ToolLink id="random-string-generator" locale="de">
            Zufallszeichenketten-Generator
          </ToolLink>{" "}
          deckt andere Alphabete ab, etwa Hex oder nur Ziffern.
        </P>
        <Pre label="JavaScript (Paket nanoid)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          IDs werden in deinem Browser generiert. Das Tool sendet sie nirgendwohin und speichert
          sie nicht, und nach dem Neuladen der Seite sind sie weg, kopiere also vorher, was du
          brauchst.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was ist eine Nano ID?",
      answer:
        "Eine kurze zufällige ID aus URL-sicheren Zeichen: A-Z, a-z, 0-9, Unterstrich und Bindestrich. Die Standardlänge beträgt 21 Zeichen, die 126 Zufallsbits enthalten.",
    },
    {
      question: "Ist eine Nano ID kürzer als eine UUID?",
      answer:
        "Ja. Eine Nano ID mit Standardlänge hat 21 Zeichen gegenüber 36 bei einer UUID mit Bindestrichen, und sie hat etwas mehr Zufall: 126 Bit gegenüber 122 bei einer UUID v4.",
    },
    {
      question: "Wie wahrscheinlich ist eine Kollision bei Nano IDs?",
      answer:
        "Bei der Standardlänge von 21 Zeichen brauchst du etwa 1,3 × 10¹⁸ IDs für eine Wahrscheinlichkeit von 1 % für eine einzige Kollision, was bei 1 Million IDs pro Sekunde 41,4 Tausend Jahre dauert. Kürzere IDs kollidieren viel früher: Bei 8 Zeichen ist dieselbe Wahrscheinlichkeit von 1 % schon nach etwa 2,38 Millionen IDs erreicht. Das Tool zeigt diese Schätzung unter dem Feld Länge für jede eingegebene Länge an.",
    },
    {
      question: "Kann ich eine Nano ID in einer URL verwenden?",
      answer:
        "Ja. Jedes Zeichen gehört zur Menge der nicht reservierten Zeichen aus RFC 3986, daher braucht die ID in einem Pfad oder Query-String keine Prozentkodierung.",
    },
    {
      question: "Kann ich viele Nano IDs auf einmal generieren?",
      answer:
        "Ja. Stelle Anzahl der IDs auf einen beliebigen Wert von 1 bis 100 und drücke Nanoids generieren. Die IDs erscheinen eine pro Zeile, und ein Kopier-Button kopiert alle.",
    },
  ],
};
