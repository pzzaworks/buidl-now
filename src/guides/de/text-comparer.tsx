import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Textvergleich: die Unterschiede zwischen zwei Texten finden",
  features: [
    "Diff auf Wortebene für Fließtext, E-Mails und Verträge",
    "Diff auf Zeichenebene für IDs, Hashes und Tippfehler in einem Buchstaben",
    "Hinzugefügter Text grün hervorgehoben, entfernter Text rot und durchgestrichen",
    "Zähler für Hinzufügungen, Löschungen und Unverändertes",
    "Läuft in deinem Browser, kein Konto nötig",
  ],
  body: (
    <>
      <Section title="Zwei Texte online vergleichen">
        <P>
          Füge den ursprünglichen Text in das erste Feld (<strong>Ursprünglicher Text</strong>)
          und die geänderte Version in das zweite (<strong>Geänderter Text</strong>) ein, wähle{" "}
          <strong>Wortebene</strong> oder <strong>Zeichenebene</strong> und klicke auf{" "}
          <strong>Texte vergleichen</strong>. Das Ergebnis zeigt beide Versionen zu einer
          zusammengeführt: hinzugefügter Text in Grün, entfernter Text in Rot und durchgestrichen,
          der Rest unverändert. Darüber melden drei Zähler die Anzahl der Hinzufügungen,
          Löschungen und unveränderten Teile.
        </P>
        <P>
          Es ist kostenlos, braucht kein Konto, und der Vergleich läuft in deinem Browser: Das Tool
          sendet oder speichert die Texte nicht, die du einfügst.
        </P>
      </Section>

      <Section title="So vergleichst du zwei Texte">
        <List ordered>
          <Item>Füge den ursprünglichen Text in <strong>Ursprünglicher Text</strong> ein.</Item>
          <Item>Füge den geänderten Text in <strong>Geänderter Text</strong> ein.</Item>
          <Item>
            Wähle <strong>Wortebene</strong> (Standard) oder <strong>Zeichenebene</strong>.
          </Item>
          <Item>
            Klicke auf <strong>Texte vergleichen</strong>. Wenn du danach den Modus wechselst,
            klicke erneut darauf, um neu zu berechnen.
          </Item>
          <Item>
            Lies das Feld <strong>Unterschiede</strong> (grün für hinzugefügt, rot durchgestrichen
            für entfernt) und die Zähler <strong>Hinzufügungen</strong>,{" "}
            <strong>Löschungen</strong> und <strong>Unverändert</strong>.
          </Item>
        </List>
      </Section>

      <Section title="Diff nach Wort, Zeichen oder Zeile: welcher passt">
        <P>
          Der Modus bestimmt, was als eine Änderungseinheit zählt. Wähle den, der zum Aufbau deines
          Texts passt:
        </P>
        <Table
          caption="Diff-Modi und wofür sie am besten geeignet sind"
          head={["Modus", "Am besten für", "Beispiel"]}
          rows={[
            ["Wort (dieses Tool)", "Fließtext, E-Mails, Verträge, Release Notes", <C key="w">brown fox</C>],
            ["Zeichen (dieses Tool)", "IDs, Hashes, Tippfehler in einem Buchstaben, Rechtschreibung", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="de">Zeile (Diff-Viewer)</ToolLink>,
              "Quellcode, Konfigurationsdateien, CSV, formatiertes JSON",
              <C key="l2">one changed line</C>,
            ],
          ]}
        />
        <SubSection title="Wortmodus">
          <P>
            Der Wortmodus zerlegt den Text in Wörter und Leerraumfolgen und vergleicht diese
            Tokens. Ein geändertes Wort erscheint als entferntes altes Wort und hinzugefügtes neues
            Wort, so wie Menschen Änderungen an Sätzen lesen. Satzzeichen bleiben an ihrem Wort,
            daher sind <C>grey.</C> und <C>gray.</C> zwei verschiedene Wörter.
          </P>
        </SubSection>
        <SubSection title="Zeichenmodus">
          <P>
            Der Zeichenmodus vergleicht ein Zeichen nach dem anderen. Nutze ihn, wenn die Änderung
            innerhalb eines Worts liegt: ein Tippfehler, eine Ziffer in einer Rechnungsnummer, ein
            Buchstabe in einem Hash oder einer Adresse. Bei ganzen Sätzen kann er unübersichtlich
            werden, weil er auch einzelne Buchstaben zuordnet, die zwei verschiedene Wörter
            zufällig gemeinsam haben.
          </P>
        </SubSection>
        <SubSection title="Zeilenmodus (Diff-Viewer)">
          <P>
            Dieses Tool hat keinen Zeilenmodus. Für Code und Konfigurationsdateien nutze den{" "}
            <ToolLink id="diff-viewer" locale="de">zeilenweisen Diff mit Zeilennummern</ToolLink>:
            Er markiert jede Zeile als hinzugefügt (+) oder entfernt (-) und nummeriert die Zeilen
            beider Versionen, und genau das willst du, wenn eine Datei Hunderte Zeilen hat und sich
            nur wenige geändert haben.
          </P>
        </SubSection>
      </Section>

      <Section title="Das Ergebnis lesen">
        <P>
          Grüner Text existiert nur in der geänderten Version (eine Hinzufügung). Roter,
          durchgestrichener Text existiert nur im Original (eine Löschung). Alles andere ist
          unverändert und erscheint einmal. Wird ein Wort ersetzt, steht das entfernte Wort zuerst,
          dann das hinzugefügte.
        </P>
        <P>
          Hier ein durchgerechnetes Beispiel im Wortmodus. Unten steht <C>[-x-]</C> für roten,
          durchgestrichenen Text und <C>{"{+x+}"}</C> für grünen Text:
        </P>
        <Pre label="Wortmodus">{`
Original: The quick brown fox jumps over the lazy dog.
Modified: The quick red fox jumped over the lazy dog.

Result:   The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
Counters: Additions: 2  Deletions: 2  Unchanged: 15
`}</Pre>
        <P>
          Die Zähler zählen Teile, nicht Zeilen oder Zeichen des Texts. Im Wortmodus ist ein Teil
          ein Wort oder eine Leerraumfolge, die 15 unveränderten Teile sind also 7 Wörter plus die
          8 Leerzeichen dazwischen. Im Zeichenmodus ist jedes Zeichen ein Teil. Dasselbe kurze Paar
          zeigt den Unterschied zwischen den Modi:
        </P>
        <Pre label="Wort vs. Zeichen">{`
Original: The colour is grey.
Modified: The color is gray.

Word:      The [-colour-]{+color+} is [-grey.-]{+gray.+}
Character: The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          Der Wortmodus meldet zwei ersetzte Wörter (2 Hinzufügungen, 2 Löschungen). Der
          Zeichenmodus findet die genauen Buchstaben: ein entferntes <C>u</C>, ein durch{" "}
          <C>a</C> ersetztes <C>e</C> (1 Hinzufügung, 2 Löschungen). Für eine ID wie{" "}
          <C>INV-2024-0042</C> gegenüber <C>INV-2024-0043</C> zeigt der Zeichenmodus{" "}
          <C>INV-2024-004[-2-]{"{+3+}"}</C>.
        </P>
      </Section>

      <Section title="Dateien, Listen, Code und Webseiten vergleichen">
        <SubSection title="Zwei Textdateien">
          <P>
            Das Tool öffnet keine Dateien. Öffne jede Datei in einem Editor, kopiere ihren Inhalt
            und füge ihn in die beiden Felder ein. Das funktioniert für jedes Klartextformat: .txt,
            .md, .csv, Logs, Untertitel. Bei Word- oder PDF-Dokumenten musst du den Text zuerst
            herauskopieren.
          </P>
        </SubSection>
        <SubSection title="Zwei Listen (Reihenfolge egal)">
          <P>
            Ein Text-Diff achtet auf die Reihenfolge: Dieselben Einträge in anderer Reihenfolge
            erscheinen als Änderungen. Um herauszufinden, welche E-Mails, SKUs oder Adressen in
            einer Liste fehlen, nutze stattdessen{" "}
            <ToolLink id="list-comparer" locale="de">zwei Listen vergleichen</ToolLink>. Es liefert
            die Einträge, die nur in Liste 1, nur in Liste 2 und in beiden stehen.
          </P>
        </SubSection>
        <SubSection title="Code und Konfigurationsdateien">
          <P>
            Code ist in Zeilen organisiert, daher lässt sich ein Zeilen-Diff leichter prüfen. Nutze
            den <ToolLink id="diff-viewer" locale="de">Diff-Viewer</ToolLink>. Für kompilierte
            Smart Contracts vergleicht der{" "}
            <ToolLink id="bytecode-differ" locale="de">Bytecode-Differ</ToolLink> EVM-Bytecode und
            trennt die Compiler-Metadaten am Ende ab, die sich oft unterscheiden, selbst wenn die
            Logik gleich ist.
          </P>
        </SubSection>
        <SubSection title="Zwei Webseiten">
          <P>
            Das Tool ruft keine URLs ab. Kopiere den sichtbaren Text jeder Seite (oder ihren
            Quelltext, wenn dir das Markup wichtig ist) und füge beide Versionen ein. Den Quelltext
            zweier Deployments zu kopieren ist ein schneller Weg, ein geändertes Meta-Tag oder
            Skript zu entdecken.
          </P>
        </SubSection>
        <SubSection title="JSON und XML">
          <P>
            Zwei JSON- oder XML-Dokumente mit denselben Daten können sich nur in Abständen und
            Zeilenumbrüchen unterscheiden. Schick beide zuerst durch den{" "}
            <ToolLink id="json-formatter" locale="de">JSON-Formatter</ToolLink> oder den{" "}
            <ToolLink id="xml-formatter" locale="de">XML-Formatter</ToolLink>, damit sie dasselbe
            Layout haben, und vergleiche dann die formatierte Ausgabe, am besten zeilenweise im
            Diff-Viewer.
          </P>
        </SubSection>
      </Section>

      <Section title="Privat durch Design: verarbeitet in deinem Browser">
        <P>
          Der Vergleich ist reines JavaScript, das in der Seite läuft. Das Tool macht mit deinem
          Text keine Netzwerkanfrage, speichert ihn nicht und erstellt keine Teilen-Links, Entwürfe,
          Verträge oder Kundendaten, die du einfügst, werden also weder an das Tool gesendet noch
          von ihm gespeichert. Es gibt keinen Login und nichts zu installieren. Schließen oder Neuladen
          des Tabs leert beide Felder.
        </P>
      </Section>

      <Section title="Wie der Vergleich funktioniert">
        <P>
          Das Tool berechnet die{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            längste gemeinsame Teilfolge
          </Ext>{" "}
          (LCS) der beiden Token-Listen: Wörter und Leerraumfolgen im Wortmodus, Zeichen im
          Zeichenmodus. Tokens in dieser gemeinsamen Teilfolge sind unverändert. Tokens des
          Originals, die nicht darin vorkommen, sind Löschungen, und Tokens des geänderten Texts,
          die nicht darin vorkommen, sind Hinzufügungen. Das ist dieselbe Idee wie beim klassischen
          Programm <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext>, angewendet auf
          Wörter oder Zeichen statt auf Zeilen. Der Abgleich ist exakt, Groß-/Kleinschreibung und
          Abstände zählen also.
        </P>
      </Section>

      <Section title="Grenzen, die du kennen solltest">
        <List>
          <Item>
            <strong>Größe.</strong> LCS füllt eine Tabelle mit einer Zelle pro Token-Paar, der
            Aufwand wächst also mit dem Produkt der beiden Längen. Zwei Texte mit je 5.000 Zeichen
            im Zeichenmodus bedeuten etwa 25 Millionen Zellen. Seitenweise Text ist kein Problem;
            sehr große Eingaben werden langsam und können den Tab einfrieren. Der Wortmodus
            verkraftet längere Texte als der Zeichenmodus.
          </Item>
          <Item>
            <strong>Keine Ignorieren-Optionen.</strong> Es gibt keinen Schalter, um Groß- und
            Kleinschreibung oder Leerraum zu ignorieren: <C>Hello</C> und <C>hello</C>{" "}
            unterscheiden sich, ebenso ein und zwei Leerzeichen. Normalisiere beide Texte zuerst mit
            dem <ToolLink id="case-converter" locale="de">Case-Konverter</ToolLink> oder dem{" "}
            <ToolLink id="whitespace-remover" locale="de">Leerzeichen-Entferner</ToolLink>.
          </Item>
          <Item>
            <strong>Kein Zusammenführen, kein Speichern.</strong> Das Tool zeigt Unterschiede; es
            führt keine Versionen zusammen, hält keinen Verlauf und erstellt keine Links zu einem
            Vergleich.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie vergleiche ich zwei Texte online?",
      answer:
        "Füge das Original in Ursprünglicher Text und die geänderte Version in Geänderter Text ein, wähle Wortebene oder Zeichenebene und klicke auf Texte vergleichen. Hinzugefügter Text erscheint grün, entfernter Text rot und durchgestrichen, und Zähler zeigen die Anzahl der Hinzufügungen, Löschungen und unveränderten Teile.",
    },
    {
      question: "Wird mein Text beim Vergleichen hochgeladen oder gespeichert?",
      answer:
        "Nein. Der Vergleich läuft als JavaScript in deinem Browser. Das Tool sendet deinen Text nicht an einen Server, speichert ihn nicht und erstellt keine Teilen-Links.",
    },
    {
      question: "Was ist der Unterschied zwischen dem Vergleich nach Wörtern und nach Zeichen?",
      answer:
        "Der Wortmodus vergleicht ganze Wörter, ein geändertes Wort erscheint also als ein entferntes und ein hinzugefügtes Wort. Der Zeichenmodus vergleicht einzelne Zeichen und findet einen geänderten Buchstaben oder eine geänderte Ziffer genau, was gut zu IDs, Hashes und Tippfehlern passt, bei Fließtext aber unübersichtlicher ist.",
    },
    {
      question: "Kann ich zwei Dateien online vergleichen?",
      answer:
        "Ja, indem du ihren Inhalt einfügst: Öffne jede Datei, kopiere den Text und füge ihn in die beiden Felder ein. Das Tool selbst lädt keine Dateien hoch und öffnet keine. Für Code oder Konfigurationsdateien zeigt der Diff-Viewer einen zeilenweisen Diff mit Zeilennummern.",
    },
    {
      question: "Wie vergleiche ich zwei Listen und finde fehlende Einträge?",
      answer:
        "Nutze den Listen-Vergleicher, der die Reihenfolge ignoriert und die Einträge liefert, die nur in Liste 1, nur in Liste 2 und in beiden stehen. Ein Text-Diff achtet auf die Reihenfolge und meldet umsortierte Einträge daher als Änderungen.",
    },
    {
      question: "Kann ich zwei Webseiten vergleichen?",
      answer:
        "Nicht per URL: Das Tool ruft keine Seiten ab. Kopiere den sichtbaren Text oder den Quelltext jeder Seite und füge beide Versionen ein, um zu sehen, was sich geändert hat.",
    },
    {
      question: "Gibt es eine Größenbeschränkung?",
      answer:
        "Es gibt kein festes Limit, aber der Vergleich baut in deinem Browser eine Tabelle auf, deren Größe das Produkt der beiden Eingabelängen ist. Seitenweise Text wird schnell verglichen; sehr lange Eingaben, vor allem im Zeichenmodus, werden langsam und können den Tab einfrieren.",
    },
    {
      question: "Ignoriert es Groß-/Kleinschreibung oder zusätzliche Leerzeichen?",
      answer:
        "Nein. Der Abgleich ist exakt, daher zählt eine Änderung der Groß-/Kleinschreibung oder der Anzahl der Leerzeichen als Unterschied. Normalisiere beide Texte zuerst mit dem Case-Konverter oder dem Leerzeichen-Entferner, wenn diese Änderungen für dich keine Rolle spielen.",
    },
  ],
};
