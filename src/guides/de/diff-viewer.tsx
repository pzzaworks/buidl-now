import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Diff-Viewer: zwei Texte Zeile für Zeile vergleichen",
  features: [
    "Zeilenweiser Diff mit Zeilennummern für beide Versionen",
    "Wortweiser Diff mit Hervorhebung im Text",
    "Zähler für Hinzufügungen, Löschungen und Unverändertes",
    "Original- und geänderten Text mit einem Klick tauschen",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Zwei Versionen eines Textes vergleichen">
        <P>
          Füge die alte Version in <strong>Originaltext</strong> und die neue in{" "}
          <strong>Geänderter Text</strong> ein. Unter <strong>Diff-Modus</strong> behältst du{" "}
          <strong>Zeile für Zeile</strong> (Standard) oder wählst <strong>Wort für Wort</strong>,
          dann klickst du auf <strong>Vergleichen</strong>. <strong>Tauschen</strong> vertauscht
          die beiden Eingaben, und <strong>Zurücksetzen</strong> leert alles. Sobald ein Ergebnis
          angezeigt wird, berechnen <strong>Tauschen</strong> und die Modus-Buttons es sofort neu,
          sodass es immer zu den Eingaben und zum gewählten Modus passt.
        </P>
        <P>
          Das Ergebnis besteht aus zwei Teilen. <strong>Statistiken</strong> zählt
          Hinzufügungen, Löschungen und unveränderte Elemente (Zeilen im Zeilenmodus, Wörter im
          Wortmodus). <strong>Unterschiede</strong> zeigt die zusammengeführte Ansicht:
          hinzugefügte Inhalte in Grün, entfernte in Rot, der Rest unverändert.
        </P>
        <P>
          Im Zeilenmodus hat jede Zeile vier Spalten: die Zeilennummer im Original, die
          Zeilennummer im geänderten Text, eine Markierung <C>+</C> oder <C>-</C> und die Zeile
          selbst. Hier eine kleine Konfigurationsdatei, in der sich ein Wert geändert hat und eine
          Zeile angehängt wurde:
        </P>
        <Table
          caption="Zeilen-Diff zweier Konfigurationsdateien"
          head={["Original", "Geändert", "", "Zeile"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          Die Statistiken für dieses Paar lauten <strong>Hinzufügungen: 2</strong>,{" "}
          <strong>Löschungen: 1</strong>, <strong>Unverändert: 2</strong>.
        </P>
      </Section>

      <Section title="Wie der Diff berechnet wird">
        <P>
          Das Tool sucht die{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            längste gemeinsame Teilfolge
          </Ext>{" "}
          (LCS) der beiden Eingaben: die größte Menge von Zeilen (oder Tokens), die in beiden in
          derselben Reihenfolge vorkommen. Alles im Original, was nicht dazugehört, ist eine
          Löschung, alles im geänderten Text, was nicht dazugehört, ist eine Hinzufügung. Dieselbe
          Idee steckt hinter dem klassischen{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext> von
          Unix.
        </P>
        <P>Ein paar Folgen, die du beim Lesen der Ausgabe kennen solltest:</P>
        <List>
          <Item>
            Es gibt keinen Typ „geänderte Zeile“. Eine geänderte Zeile erscheint als entfernte
            Zeile, gefolgt von einer hinzugefügten, wie bei <C>port=8080</C> und <C>port=9090</C>{" "}
            oben.
          </Item>
          <Item>
            Zeilen werden als exakte Strings verglichen. Groß- und Kleinschreibung, Einrückung und
            Leerzeichen am Ende zählen alle, deshalb ergeben <C>x</C> und <C>x</C> mit zwei
            folgenden Leerzeichen eine Löschung und eine Hinzufügung.
          </Item>
          <Item>
            Die LCS-Tabelle hat eine Zelle pro Zeilenpaar, der Aufwand wächst also mit dem Produkt
            der beiden Zeilenzahlen. Dateien mit ein paar tausend Zeilen sind kein Problem; sehr
            große Dateien machen die Seite langsam.
          </Item>
        </List>
      </Section>

      <Section title="Zeile für Zeile vs. Wort für Wort">
        <P>
          <strong>Zeile für Zeile</strong> eignet sich für Code, Konfigurationsdateien, CSV und
          alles andere, bei dem die Zeile die Einheit der Änderung ist. Du bekommst Zeilennummern
          für beide Seiten, sodass du eine Änderung in deinem Editor leicht findest.
        </P>
        <P>
          <strong>Wort für Wort</strong> teilt beide Texte an Folgen von Leerraum und vergleicht
          die entstehenden Tokens, eignet sich also für Fließtext, Commit-Messages und einzelne
          lange Zeilen. Das Ergebnis ist ein einziger Textblock: entfernte Wörter in Rot und
          durchgestrichen, hinzugefügte Wörter in Grün. Vergleichst du{" "}
          <C>the quick brown fox</C> mit <C>the quick red fox</C>, wird <C>brown</C> als entfernt
          und <C>red</C> als hinzugefügt markiert.
        </P>
        <P>
          Die Statistiken zählen nur Wörter. Dieses Beispiel meldet{" "}
          <strong>Hinzufügungen: 1</strong>, <strong>Löschungen: 1</strong> und{" "}
          <strong>Unverändert: 3</strong>: <C>the</C>, <C>quick</C> und <C>fox</C>. Der Leerraum
          zwischen Wörtern wird trotzdem verglichen und in der Ausgabe behalten, eine reine
          Änderung der Abstände wird also hervorgehoben, erhöht aber keinen Zähler: <C>a</C> und{" "}
          <C>b</C>, getrennt durch ein Leerzeichen, gegen dieselben Wörter mit zwei Leerzeichen
          meldet 0 Hinzufügungen, 0 Löschungen und 2 unverändert. Der Wortmodus zeigt keine
          Zeilennummern. Für Unterschiede auf Zeichenebene, etwa einen falschen Buchstaben in einem
          Hash oder einer ID, nutze den{" "}
          <ToolLink id="text-comparer" locale="de">Text-Vergleicher</ToolLink> in seinem
          Zeichenmodus.
        </P>
      </Section>

      <Section title="Sonderfälle und Überraschungen">
        <List>
          <Item>
            <strong>Zeilenumbruch am Ende.</strong> Die Eingabe wird an Zeilenumbrüchen geteilt,
            ein Text, der mit einem Zeilenumbruch endet, hat also eine zusätzliche, leere letzte
            Zeile. Vergleichst du <C>a</C>, <C>b</C> plus abschließendem Zeilenumbruch mit
            denselben zwei Zeilen ohne ihn, wird eine Löschung gemeldet: eine leere Zeile 3.
          </Item>
          <Item>
            <strong>Eine leere Seite.</strong> Ein leeres Feld hat keine Zeilen. Mit leerem
            Original und <C>hello</C> als geändertem Text bekommst du genau eine Hinzufügung und
            sonst nichts.
          </Item>
          <Item>
            <strong>Zeilenenden.</strong> Browser normalisieren die Zeilenumbrüche in einem
            Textfeld zu LF, deshalb gelten eine Datei mit Windows-CRLF-Enden und dieselbe Datei mit
            Unix-LF-Enden als identisch. Um Zeilenenden zu prüfen, nutze <C>git diff</C> oder{" "}
            <C>file</C> auf der Kommandozeile.
          </Item>
          <Item>
            <strong>Bearbeiten nach dem Vergleich.</strong> Tippen in einem der Felder aktualisiert
            das Ergebnis nicht; klick erneut auf <strong>Vergleichen</strong>.{" "}
            <strong>Tauschen</strong> und die Modus-Buttons aktualisieren es dagegen: Tauschst du{" "}
            <C>a</C> gegen <C>a</C>, <C>b</C>, wird aus einer Hinzufügung eine Löschung.
          </Item>
          <Item>
            <strong>Rauschen durch Formatierung.</strong> Neu formatiertes JSON oder umsortierte
            Zeilen erscheinen als große Änderungen. Formatiere beide Seiten vorher gleich mit dem{" "}
            <ToolLink id="json-formatter" locale="de">JSON-Formatter</ToolLink>, entferne
            überzählige Leerzeichen mit dem{" "}
            <ToolLink id="whitespace-remover" locale="de">Whitespace-Entferner</ToolLink> oder
            sortiere beide Listen mit dem{" "}
            <ToolLink id="line-sorter" locale="de">Zeilen-Sortierer</ToolLink>, wenn die
            Reihenfolge keine Rolle spielt.
          </Item>
        </List>
      </Section>

      <Section title="Derselbe Diff auf der Kommandozeile">
        <P>
          Die Zeilenansicht enthält dieselben Informationen wie ein{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            Unified Diff
          </Ext>
          . Für das Konfigurationsbeispiel oben gibt <C>diff -u a.conf b.conf</C> nach den zwei
          Datei-Kopfzeilen diesen Hunk aus:
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git kann mit <C>--no-index</C> zwei beliebige Dateien vergleichen, ob versioniert oder
          nicht, und <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> liefert die
          Wortansicht im Terminal:
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="Datenschutz und verwandte Tools">
        <P>
          Der Vergleich läuft vollständig in deinem Browser. Die eingefügten Texte werden weder
          hochgeladen noch gespeichert, du kannst also private Konfigurationsdateien oder
          unveröffentlichte Entwürfe vergleichen.
        </P>
        <P>
          Um zwei Listen als Mengen zu vergleichen (Einträge nur in A, nur in B oder in beiden),
          nutze den <ToolLink id="list-comparer" locale="de">Listen-Vergleicher</ToolLink>. Für
          deployte Smart Contracts vergleicht der{" "}
          <ToolLink id="bytecode-differ" locale="de">Bytecode-Differ</ToolLink> kompilierten Code.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie vergleiche ich zwei Texte und sehe, was sich geändert hat?",
      answer:
        "Füge die alte Version in „Originaltext“ und die neue in „Geänderter Text“ ein, wähle „Zeile für Zeile“ oder „Wort für Wort“ und klick auf „Vergleichen“. Entfernte Zeilen oder Wörter erscheinen in Rot, hinzugefügte in Grün, und das Feld „Statistiken“ zählt Hinzufügungen, Löschungen und unveränderte Elemente.",
    },
    {
      question: "Warum erscheint eine geänderte Zeile als eine Löschung und eine Hinzufügung?",
      answer:
        "Der Diff wird aus der längsten gemeinsamen Teilfolge der beiden Texte gebildet, und zwei Zeilen stimmen entweder exakt überein oder nicht. Eine geänderte Zeile kommt nicht in beiden Texten vor, deshalb wird sie als aus dem Original entfernt und im geänderten Text hinzugefügt aufgeführt.",
    },
    {
      question: "Soll ich den Zeilen- oder den Wortmodus verwenden?",
      answer:
        "Nimm „Zeile für Zeile“ für Code, Konfigurationsdateien und Daten, wenn du Zeilennummern für beide Versionen willst. Nimm „Wort für Wort“ für Fließtext oder lange einzelne Zeilen, bei denen die Änderung eines Wortes sonst die ganze Zeile als verschieden markieren würde.",
    },
    {
      question: "Warum zeigt der Diff eine leere Zeile als entfernt an?",
      answer:
        "Der Text wird an Zeilenumbrüchen geteilt, ein Text, der mit einem Zeilenumbruch endet, hat also eine leere letzte Zeile, die die andere Version vielleicht nicht hat. Entferne den abschließenden Zeilenumbruch auf einer Seite oder ignoriere diese Zeile.",
    },
    {
      question: "Wird mein Text an einen Server gesendet?",
      answer:
        "Nein. Der Diff wird in deinem Browser berechnet, und die Texte werden weder hochgeladen noch gespeichert.",
    },
  ],
};
