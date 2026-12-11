import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Doppelte Zeilen aus einer Liste entfernen",
  features: [
    "Wiederholte Zeilen entfernen und das erste Vorkommen behalten",
    "Ursprüngliche Reihenfolge der Zeilen bleibt erhalten",
    "Standardmäßig ohne Beachtung der Groß-/Kleinschreibung, mit Option zum Beachten",
    "Anzahl der ursprünglichen Zeilen, eindeutigen Zeilen und entfernten Duplikate",
    "Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Doppelte Zeilen entfernen">
        <P>
          Füge deine Liste in <strong>Eingabetext (eine Zeile pro Element)</strong> ein und klicke
          auf <strong>Duplikate entfernen</strong>. Jede Zeile ist ein Element. Das Tool geht die
          Zeilen von oben nach unten durch, behält eine Zeile, wenn es sie zum ersten Mal sieht,
          und verwirft jede spätere Kopie. Es wird nichts sortiert, das Ergebnis behält also die
          Reihenfolge deiner ursprünglichen Liste.
        </P>
        <P>
          Über dem Ergebnis bekommst du drei Zahlen: <strong>Ursprüngliche Zeilen</strong>,{" "}
          <strong>Eindeutige Zeilen</strong> und <strong>Entfernte Duplikate</strong>. Die
          bereinigte Liste erscheint in <strong>Ausgabe (Duplikate entfernt)</strong> mit einem
          Kopier-Button. <strong>Zurücksetzen</strong> leert beide Felder.
        </P>
        <Pre label="Eingabe">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="Ausgabe (Standard, ohne Beachtung der Groß-/Kleinschreibung)">{`
apple
banana
cherry
`}</Pre>
        <P>
          Hier lauten die Zahlen 6 ursprüngliche Zeilen, 3 eindeutige Zeilen und 3 entfernte
          Duplikate. Beachte, dass <C>Apple</C> in Zeile 3 verworfen wird, weil <C>apple</C> zuerst
          kam: Wenn sich zwei Zeilen nur in der Groß-/Kleinschreibung unterscheiden, gewinnt die
          Schreibweise der ersten.
        </P>
      </Section>

      <Section title="Mit oder ohne Beachtung der Groß-/Kleinschreibung">
        <P>
          Standardmäßig ignoriert der Vergleich die Groß-/Kleinschreibung, daher zählen{" "}
          <C>Apple</C>, <C>apple</C> und <C>APPLE</C> als dasselbe Element. Hake{" "}
          <strong>Groß-/Kleinschreibung beachten</strong> an, um sie als verschiedene Zeilen zu
          behandeln. Eine Änderung der Option leert das aktuelle Ergebnis, klicke danach also
          erneut auf den Button.
        </P>
        <Table
          caption="Dieselbe Eingabe mit und ohne Groß-/Kleinschreibung beachten"
          head={["Modus", "Ausgabe", "Ursprünglich", "Eindeutig", "Entfernt"]}
          rows={[
            ["Standard", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["Groß-/Kleinschreibung beachten", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          Zum Ignorieren der Groß-/Kleinschreibung wird vor dem Vergleich auf jede Zeile{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>{" "}
          von JavaScript angewendet. Das ist eine einfache Abbildung auf Kleinbuchstaben, kein
          vollständiges Unicode-Case-Folding, daher bleiben ein paar Paare getrennt, die Menschen
          als gleich lesen: <C>Straße</C> und <C>STRASSE</C> sind zwei verschiedene Zeilen, ebenso
          das türkische <C>İstanbul</C> und <C>istanbul</C>.
        </P>
      </Section>

      <Section title="Was als Duplikat zählt">
        <P>
          Abgesehen von der Option zur Groß-/Kleinschreibung müssen zwei Zeilen Zeichen für Zeichen
          übereinstimmen. Die häufigste Überraschung sind Leerzeichen:
        </P>
        <List>
          <Item>
            <strong>Leerzeichen am Ende und am Anfang zählen.</strong> <C>apple</C>,{" "}
            <C>{"apple "}</C> (mit einem Leerzeichen am Ende) und <C>{" apple"}</C> (mit einem
            Leerzeichen am Anfang) sind drei verschiedene Zeilen, also wird nichts entfernt.
            Bereinige die Liste zuerst mit dem{" "}
            <ToolLink id="whitespace-remover" locale="de">Leerzeichen-Entferner</ToolLink>, klicke
            auf Zeilen trimmen und entferne danach die Duplikate.
          </Item>
          <Item>
            <strong>Leere Zeilen sind auch Zeilen.</strong> Die erste leere Zeile bleibt erhalten,
            spätere leere Zeilen werden wie jede andere Wiederholung entfernt. Die Eingabe{" "}
            <C>a</C>, leer, <C>b</C>, leer, <C>c</C> ergibt <C>a</C>, leer, <C>b</C>, <C>c</C>: 5
            ursprüngliche Zeilen, 4 eindeutige, 1 entfernt.
          </Item>
          <Item>
            <strong>Es werden nur ganze Zeilen verglichen.</strong> Kommas, Tabs und andere
            Trennzeichen innerhalb einer Zeile gehören zur Zeile. Um eine kommagetrennte Liste zu
            deduplizieren, setze zuerst jedes Element in eine eigene Zeile.
          </Item>
        </List>
      </Section>

      <Section title="Dasselbe im Code">
        <P>
          Wenn die Liste in einer Datei oder einem Skript liegt, behalten diese Varianten wie
          dieses Tool das erste Vorkommen und die ursprüngliche Reihenfolge:
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C> entfernt ebenfalls Duplikate, sortiert die Zeilen aber auch, und{" "}
          <C>uniq</C> allein entfernt nur Wiederholungen, die direkt nebeneinander stehen.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Die Zeilen werden in deinem Browser verglichen. Das Tool macht mit deinem Text keine
          Netzwerkanfrage und speichert ihn nicht, es eignet sich also für E-Mail-Listen,
          Wallet-Adresslisten oder Logzeilen, die du lieber nicht hochladen möchtest.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="line-sorter" locale="de">Zeilen sortieren</ToolLink>, von A bis Z oder
            von Z bis A, sobald die Liste eindeutig ist.
          </Item>
          <Item>
            <ToolLink id="list-comparer" locale="de">Zwei Listen vergleichen</ToolLink>, um
            Elemente zu finden, die in der einen Liste stehen, aber nicht in der anderen.
          </Item>
          <Item>
            <ToolLink id="word-frequency" locale="de">Worthäufigkeit zählen</ToolLink>, wenn du
            wissen willst, wie oft sich jedes Element wiederholt, statt die Wiederholungen nur zu
            entfernen.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="de">Zwei Texte vergleichen</ToolLink>, Zeile für
            Zeile, um zu sehen, was sich geändert hat.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie entferne ich doppelte Zeilen aus einer Liste?",
      answer:
        "Füge die Liste mit einem Element pro Zeile ein und klicke auf Duplikate entfernen. Das Tool behält das erste Vorkommen jeder Zeile, entfernt spätere Kopien und behält die ursprüngliche Reihenfolge bei.",
    },
    {
      question: "Beachtet der Vergleich die Groß-/Kleinschreibung?",
      answer:
        "Standardmäßig nicht: Apple und apple zählen als dieselbe Zeile, und die erste Schreibweise bleibt erhalten. Hake Groß-/Kleinschreibung beachten an, um Zeilen, die sich nur in der Groß-/Kleinschreibung unterscheiden, als verschiedene Elemente zu behandeln.",
    },
    {
      question: "Warum werden manche Duplikate nicht entfernt?",
      answer:
        "Zeilen müssen Zeichen für Zeichen übereinstimmen, daher macht ein Leerzeichen am Ende oder am Anfang zwei Zeilen unterschiedlich. Trimme die Zeilen zuerst mit einem Leerzeichen-Entferner und entferne dann erneut die Duplikate.",
    },
    {
      question: "Ändert das Entfernen von Duplikaten die Reihenfolge meiner Zeilen?",
      answer:
        "Nein. Die Zeilen bleiben in ihrer ursprünglichen Reihenfolge, und nur spätere Wiederholungen werden entfernt. Sortiere das Ergebnis separat, wenn du es sortiert brauchst.",
    },
  ],
};
