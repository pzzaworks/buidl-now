import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Zeilen-Sortierer: Zeilen alphabetisch sortieren und Duplikate entfernen",
  features: [
    "Zeilen aufsteigend (A bis Z) oder absteigend (Z bis A) sortieren",
    "Vergleich mit oder ohne Beachtung der Groß-/Kleinschreibung",
    "Doppelte Zeilen entfernen, das erste Vorkommen bleibt erhalten",
    "Leere Zeilen und Zeilen nur aus Leerraum entfernen",
    "Das sortierte Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine Liste von Zeilen sortieren">
        <P>
          Füge deine Liste in <strong>Eingabetext (ein Element pro Zeile)</strong> ein, wähle eine{" "}
          <strong>Sortierreihenfolge</strong>, stelle die drei Optionen ein und drücke{" "}
          <strong>Zeilen sortieren</strong>. Das Ergebnis erscheint in{" "}
          <strong>Sortierte Ausgabe</strong> mit einem Kopier-Button. Vor dem Klick auf den
          Button passiert nichts, du kannst die Optionen also beliebig oft ändern und neu
          sortieren. <strong>Zurücksetzen</strong> leert Eingabe und Ausgabe.
        </P>
        <List>
          <Item>
            <strong>Aufsteigend (A → Z)</strong> oder <strong>Absteigend (Z → A)</strong> legt
            die Richtung fest. Beim Öffnen der Seite ist Aufsteigend ausgewählt.
          </Item>
          <Item>
            <strong>Groß-/Kleinschreibung beachten</strong> (standardmäßig aus) entscheidet, ob{" "}
            <C>Apple</C> und <C>apple</C> als derselbe Text gelten, sowohl beim Sortieren als auch
            beim Entfernen von Duplikaten.
          </Item>
          <Item>
            <strong>Duplikate entfernen</strong> (standardmäßig aus) behält nur das erste
            Vorkommen jeder Zeile.
          </Item>
          <Item>
            <strong>Leerzeilen entfernen</strong> (standardmäßig an) entfernt leere Zeilen und
            Zeilen, die nur Leerzeichen oder Tabs enthalten.
          </Item>
        </List>
        <P>
          Die Schritte laufen immer in derselben Reihenfolge: Zuerst werden leere Zeilen
          entfernt, dann Duplikate, und erst danach werden die übrigen Zeilen sortiert.
        </P>
      </Section>

      <Section title="Wie die Optionen das Ergebnis verändern">
        <P>Alle vier Ergebnisse unten gehen von denselben sechs Zeilen aus, eine davon leer:</P>
        <Pre label="Eingabe">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="Sortierte Ausgabe für jede Kombination von Optionen"
          head={["Optionen", "Sortierte Ausgabe"]}
          rows={[
            ["Standard (aufsteigend, ohne Beachtung der Groß-/Kleinschreibung)", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["Duplikate entfernen", <C key="o">Apple, banana, cherry</C>],
            ["Duplikate entfernen + Groß-/Kleinschreibung beachten", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["Duplikate entfernen + Absteigend (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          Die Ausgabe enthält ein Element pro Zeile; die Tabelle verbindet sie nur aus Platzgründen
          mit Kommas. Ein paar Details solltest du kennen:
        </P>
        <List>
          <Item>
            Ist Groß-/Kleinschreibung beachten aus, sind Zeilen, die sich nur in der
            Groß-/Kleinschreibung unterscheiden, gleich und behalten daher ihre Reihenfolge aus der
            Eingabe: <C>Apple</C> stand vor <C>apple</C> und <C>banana</C> vor <C>Banana</C>.
          </Item>
          <Item>
            Beim Entfernen von Duplikaten bleibt die Schreibweise erhalten, die zuerst vorkam.{" "}
            <C>banana</C> steht in der Eingabe vor <C>Banana</C>, daher überlebt die
            kleingeschriebene Variante.
          </Item>
          <Item>
            Ist Groß-/Kleinschreibung beachten an, kommt die kleingeschriebene Zeile vor der
            großgeschriebenen, wenn sie sonst gleich sind. Das ist Wörterbuchreihenfolge, nicht die
            ASCII-Reihenfolge eines einfachen <C>sort</C>-Befehls, bei der jeder Großbuchstabe vor
            jedem Kleinbuchstaben kommt.
          </Item>
        </List>
      </Section>

      <Section title="Sortierreihenfolge und Kollation">
        <P>
          Zeilen werden mit{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          aus JavaScript verglichen, das den Kollationsregeln der Sprache deines Browsers folgt.
          Diese Regeln stammen aus dem{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>,
          daher werden Buchstaben mit Akzent neben ihrem Grundbuchstaben einsortiert (<C>é</C>{" "}
          bei <C>e</C>) statt hinter <C>z</C>. Manche Sprachen haben eigene Regeln, etwa das
          Schwedische, das <C>å</C> hinter <C>z</C> einordnet, daher kann die genaue Reihenfolge
          nicht englischer Texte von der Spracheinstellung des Browsers abhängen.
        </P>
      </Section>

      <Section title="Häufige Überraschungen">
        <List>
          <Item>
            <strong>Zahlen werden als Text sortiert.</strong> Der Vergleich erfolgt Zeichen für
            Zeichen, daher wird aus <C>10</C>, <C>9</C>, <C>100</C>, <C>2</C> die Folge{" "}
            <C>10</C>, <C>100</C>, <C>2</C>, <C>9</C>. Fülle Zahlen mit führenden Nullen auf (
            <C>002</C>, <C>009</C>, <C>010</C>), wenn du numerische Reihenfolge brauchst.
          </Item>
          <Item>
            <strong>Führende Leerzeichen zählen.</strong> Zeilen werden nicht getrimmt, und ein
            Leerzeichen wird vor Buchstaben einsortiert, daher landet <C>{"  zebra"}</C> über{" "}
            <C>apple</C>. Entferne Einrückungen vorher, wenn sie keine Bedeutung haben.
          </Item>
          <Item>
            <strong>Leerzeichen am Ende verhindern das Entfernen von Duplikaten.</strong>{" "}
            <C>apple</C> und <C>{"apple "}</C> (mit einem Leerzeichen am Ende) sind verschiedene
            Zeilen, daher bleiben beide erhalten.
          </Item>
          <Item>
            <strong>Leere Zeilen landen oben.</strong> Wenn du Leerzeilen entfernen ausschaltest,
            wird eine leere Zeile bei aufsteigender Reihenfolge vor allem anderen einsortiert:{" "}
            <C>b</C>, leer, <C>a</C> ergibt eine leere erste Zeile, gefolgt von <C>a</C> und{" "}
            <C>b</C>.
          </Item>
          <Item>
            <strong>Leere Eingabe ergibt nichts.</strong> Wenn du ein leeres Feld sortierst,
            erscheint keine Ausgabe, und dasselbe gilt für Eingaben, die nach dem Entfernen leerer
            Zeilen leer sind.
          </Item>
        </List>
      </Section>

      <Section title="Verwandte Text-Tools">
        <List>
          <Item>
            Um herauszufinden, welche Zeilen in einer Liste vorkommen, aber nicht in einer
            anderen, nutze den{" "}
            <ToolLink id="list-comparer" locale="de">
              Listen-Vergleicher
            </ToolLink>
            .
          </Item>
          <Item>
            Um zu sehen, was sich zwischen zwei Versionen einer Datei geändert hat, nutze den{" "}
            <ToolLink id="text-comparer" locale="de">
              Text-Vergleicher
            </ToolLink>{" "}
            oder den{" "}
            <ToolLink id="diff-viewer" locale="de">
              Diff-Viewer
            </ToolLink>
            . Wenn du vorher beide Seiten sortierst, verschwinden Änderungen, die nur die
            Reihenfolge betreffen.
          </Item>
          <Item>
            Um zu zählen, wie oft jedes Wort in einem Text vorkommt, nutze den{" "}
            <ToolLink id="word-frequency" locale="de">
              Worthäufigkeitszähler
            </ToolLink>
            .
          </Item>
          <Item>
            Um die Groß-/Kleinschreibung vor dem Sortieren zu vereinheitlichen, schicke die Zeilen
            durch den{" "}
            <ToolLink id="case-converter" locale="de">
              Schreibweisen-Konverter
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Sortieren, Entfernen von Duplikaten und Entfernen leerer Zeilen passieren alle in deinem
          Browser. Das Tool sendet deine Liste nirgendwohin und speichert sie nicht, daher eignet
          es sich auch für Listen mit E-Mail-Adressen, Hostnamen oder Wallet-Adressen, solange du
          dem Gerät vertraust, an dem du arbeitest.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie sortiere ich Zeilen alphabetisch?",
      answer:
        "Füge deinen Text mit einem Element pro Zeile ein, lass Aufsteigend (A → Z) ausgewählt und drücke Zeilen sortieren. Wähle Absteigend (Z → A) für umgekehrte Reihenfolge. Das Ergebnis erscheint in Sortierte Ausgabe mit einem Kopier-Button.",
    },
    {
      question: "Wie entferne ich doppelte Zeilen?",
      answer:
        "Aktiviere Duplikate entfernen, bevor du Zeilen sortieren drückst. Das erste Vorkommen jeder Zeile bleibt erhalten. Ist Groß-/Kleinschreibung beachten aus, gelten Zeilen, die sich nur in Groß- und Kleinbuchstaben unterscheiden, als Duplikate.",
    },
    {
      question: "Warum kommt 10 vor 2?",
      answer:
        "Der Sortierer vergleicht Zeilen als Text, Zeichen für Zeichen, und das Zeichen 1 kommt vor 2. Um Zahlen mit diesem Tool nach ihrem Wert zu sortieren, fülle sie mit führenden Nullen auf, damit alle dieselbe Länge haben.",
    },
    {
      question: "Warum wurden zwei Zeilen, die gleich aussehen, beide behalten?",
      answer:
        "Zeilen werden exakt so verglichen, wie sie geschrieben sind, daher macht ein Leerzeichen am Ende, ein Tab oder eine andere Art von Leerzeichen sie verschieden. Ist Groß-/Kleinschreibung beachten an, bleiben auch Zeilen, die sich in der Großschreibung unterscheiden, beide erhalten.",
    },
  ],
};
