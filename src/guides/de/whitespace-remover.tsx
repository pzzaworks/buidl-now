import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "Whitespace-Entferner: Leerzeichen trimmen, zusammenfassen oder entfernen",
  features: [
    "Führenden und nachfolgenden Leerraum aus jeder Zeile entfernen",
    "Sämtlichen Leerraum entfernen, auch Tabs und Zeilenumbrüche",
    "Normalisieren: Folgen von Leerraum zusammenfassen und Leerzeilen entfernen",
    "Verarbeitet Tabs und geschützte Leerzeichen",
    "Das Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Drei Wege, Leerraum aufzuräumen">
        <P>
          Füge deinen Text in <strong>Eingabetext</strong> ein und klicke auf einen der drei Buttons.
          Jeder geht von deiner ursprünglichen Eingabe aus, sodass du sie nacheinander ausprobieren und
          vergleichen kannst. Das Ergebnis erscheint in <strong>Ausgabe</strong> mit einem Kopier-Button;{" "}
          <strong>Zurücksetzen</strong> leert alles.
        </P>
        <Table
          caption="Was jeder Button macht"
          head={["Button", "Was er ändert", "Was er beibehält"]}
          rows={[
            [
              <strong key="b">Zeilen trimmen</strong>,
              "Entfernt Leerzeichen und Tabs am Anfang und Ende jeder Zeile",
              "Zeilenumbrüche, Leerzeilen und Abstände innerhalb einer Zeile",
            ],
            [
              <strong key="b">Alles entfernen</strong>,
              "Löscht jedes Leerraumzeichen: Leerzeichen, Tabs und Zeilenumbrüche",
              "Nur die sichtbaren Zeichen, direkt aneinandergereiht",
            ],
            [
              <strong key="b">Normalisieren</strong>,
              "Trimmt jede Zeile, macht aus jeder Folge von Leerraum ein Leerzeichen und entfernt Leerzeilen",
              "Eine Zeile pro nicht leerer Eingabezeile, mit einfachen Abständen",
            ],
          ]}
        />
      </Section>

      <Section title="Ein Beispiel für jeden Modus">
        <P>
          Die Eingabe unten hat eine Folge von vier Leerzeichen zwischen Wörtern, Leerzeichen am Zeilenende, eine
          Leerzeile sowie einen Tab am Anfang und in der Mitte der dritten Zeile. Um die unsichtbaren
          Zeichen sichtbar zu machen, markiert <C>·</C> ein Leerzeichen und <C>→</C> einen Tab:
        </P>
        <Pre label="Eingabe">{visible(whitespaceExample.input)}</Pre>
        <Pre label="Zeilen trimmen">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="Alles entfernen">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="Normalisieren">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          Zeilen trimmen hat die vier Leerzeichen und den inneren Tab unangetastet gelassen und die Leerzeile behalten.
          Normalisieren hat beide durch ein einzelnes Leerzeichen ersetzt und die Leerzeile entfernt. Alles entfernen
          hat alles zu einem einzigen Wort zusammengefügt.
        </P>
      </Section>

      <Section title="Welche Zeichen als Leerraum gelten">
        <P>
          Das Tool verwendet die Definition von JavaScript selbst: <C>trim()</C> für die Zeilenenden und
          die Regex-Klasse <C>\s</C> für alles andere. Beide umfassen Leerzeichen, Tab,
          Zeilenvorschub, Wagenrücklauf, Seitenvorschub, vertikalen Tab, das geschützte Leerzeichen (U+00A0) und
          die übrigen Unicode-Leerzeichentrenner. Die vollständige Liste steht in der{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">White-Space-Tabelle von ECMAScript</Ext>{" "}
          und auf{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            der MDN-Seite zu Zeichenklassen
          </Ext>
          .
        </P>
        <P>
          Geschützte Leerzeichen sind ein häufiger Grund, warum Text, der aus einer Webseite oder einer
          Textverarbeitung kopiert wurde, nicht matcht: Sie sehen aus wie normale Leerzeichen, sind aber ein anderes Zeichen.
          Alle drei Modi behandeln sie als Leerraum, daher macht Normalisieren aus zwei aufeinanderfolgenden
          ein einfaches Leerzeichen.
        </P>
        <P>
          Das Zero-Width Space (U+200B) ist in JavaScript <strong>kein</strong> Leerraum und wird
          von jedem Modus stehen gelassen. Wenn ein Wert nach dem Aufräumen immer noch nicht matcht, ist ein
          unsichtbares Zeichen wie dieses eine wahrscheinliche Ursache; das{" "}
          <ToolLink id="unicode-escape" locale="de">Unicode-Escape-Tool</ToolLink> macht es sichtbar als{" "}
          <C>​</C>.
        </P>
      </Section>

      <Section title="Wann du welchen Modus nimmst">
        <List>
          <Item>
            <strong>Zeilen trimmen</strong> für Listen und Konfigurationswerte, die mit überzähliger Einrückung
            oder Leerzeichen am Ende kopiert wurden, wenn die Zeilenstruktur exakt so bleiben muss.
          </Item>
          <Item>
            <strong>Normalisieren</strong> für Fließtext und kopierte Absätze: Doppelte Leerzeichen, Tabs und
            Leerzeilen sind weg, aber die Wörter bleiben getrennt.
          </Item>
          <Item>
            <strong>Alles entfernen</strong> für Werte, die nie Leerraum enthalten sollten, etwa
            einen Hex-String, einen Base64-Blob oder eine Wallet-Adresse, die über mehrere Zeilen verteilt ist. Verwende es nicht für
            Sätze, weil die Wörter sonst aneinanderkleben.
          </Item>
        </List>
        <P>
          Keiner der Modi geht intelligent mit Code-Einrückung um: Normalisieren und Zeilen trimmen entfernen
          führende Einrückung, was Python oder YAML kaputt macht. Nutze für Code stattdessen einen Formatter.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Alle drei Operationen laufen in deinem Browser. Das Tool stellt mit deinem Text keine Netzwerkanfrage
          und speichert ihn nicht.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="remove-duplicates" locale="de">Doppelte Zeilen entfernen</ToolLink> nach dem Trimmen, damit
            Zeilen, die sich nur durch ein Leerzeichen am Ende unterschieden, zu einer zusammenfallen.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="de">Zeichen und Wörter zählen</ToolLink>, vor und nach dem
            Aufräumen.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="de">Einen Titel in einen URL-Slug umwandeln</ToolLink>, was ebenfalls
            Leerzeichen ersetzt.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="de">Die Schreibweise</ToolLink> des aufgeräumten Texts ändern.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie entferne ich überzählige Leerzeichen zwischen Wörtern?",
      answer:
        "Füge den Text ein und klicke auf Normalisieren. Jede Folge von Leerzeichen oder Tabs wird zu einem einzelnen Leerzeichen, jede Zeile wird getrimmt, und Leerzeilen werden entfernt.",
    },
    {
      question: "Wie entferne ich sämtlichen Leerraum einschließlich Zeilenumbrüchen?",
      answer:
        "Klicke auf Alles entfernen. Das löscht jedes Leerraumzeichen, also Leerzeichen, Tabs, Zeilenumbrüche und geschützte Leerzeichen, und fügt den Rest zu einer Zeile zusammen.",
    },
    {
      question: "Entfernt Zeilen trimmen Leerzeilen?",
      answer:
        "Nein. Zeilen trimmen entfernt nur Leerraum am Anfang und Ende jeder Zeile und behält Leerzeilen bei. Normalisieren entfernt Leerzeilen.",
    },
    {
      question: "Warum enthält mein Text nach dem Aufräumen immer noch ein unsichtbares Zeichen?",
      answer:
        "Wahrscheinlich ist es ein Zero-Width Space (U+200B) oder ein ähnliches Formatzeichen. JavaScript zählt diese nicht als Leerraum, daher entfernt sie keiner der Modi.",
    },
  ],
};
