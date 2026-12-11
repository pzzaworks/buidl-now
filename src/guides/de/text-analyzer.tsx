import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Textanalyse: Wortzahl, Zeichenzahl und Lesezeit",
  features: [
    "Zeichenzahl mit und ohne Leerraum",
    "Anzahl der Zeilen und Absätze",
    "Gesamtzahl der Wörter und Zahl der eindeutigen Wörter",
    "Durchschnittliche Wortlänge und durchschnittliche Satzlänge",
    "Type-Token-Verhältnis (Vielfalt des Wortschatzes)",
    "Zählt Wörter in jeder Sprache, auch Buchstaben mit Akzent und Text ohne Leerzeichen",
    "Längstes und kürzestes Wort",
    "Lesezeit bei 200 Wörtern pro Minute",
    "Die 15 häufigsten Buchstaben und Ziffern",
    "Aktualisiert sich beim Tippen, in deinem Browser",
  ],
  body: (
    <>
      <Section title="Einen Text analysieren">
        <P>
          Tippe oder füge etwas in <strong>Text zum Analysieren eingeben</strong> ein. Die
          Statistiken erscheinen unter dem Feld, sobald Text vorhanden ist, und aktualisieren sich
          bei jedem Tastendruck; es gibt keinen Button, den du drücken musst. Sie sind in drei
          Blöcke gegliedert:
        </P>
        <List>
          <Item>
            <strong>Grundlegende Zählungen</strong>: Zeichen, Zeichen (ohne Leerzeichen), Zeilen
            und Absätze.
          </Item>
          <Item>
            <strong>Wortstatistik</strong>: Wörter gesamt, Eindeutige Wörter, Durchschnittliche
            Wortlänge, Type-Token-Verhältnis, Längstes Wort, Kürzestes Wort, Durchschnittliche
            Satzlänge und Lesezeit.
          </Item>
          <Item>
            <strong>Zeichenhäufigkeitsverteilung</strong>: die 15 häufigsten Buchstaben und
            Ziffern, jeweils mit einem Balken, ihrer Anzahl und ihrem Anteil an allen Buchstaben
            und Ziffern.
          </Item>
        </List>
        <P>Das meldet das Tool für einen kurzen Text mit zwei Absätzen:</P>
        <Pre label="Text zum Analysieren eingeben">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="Statistiken für den Beispieltext"
          head={["Metrik", "Wert"]}
          rows={[
            ["Zeichen", "81"],
            ["Zeichen (ohne Leerzeichen)", "66"],
            ["Zeilen", "3"],
            ["Absätze", "2"],
            ["Wörter gesamt", "15"],
            ["Eindeutige Wörter", "12"],
            ["Durchschnittliche Wortlänge", "4.20"],
            ["Type-Token-Verhältnis", "80.0%"],
            ["Längstes Wort", "paragraph (9 Zeichen)"],
            ["Kürzestes Wort", "a (1 Zeichen)"],
            ["Durchschnittliche Satzlänge", "5.0 Wörter"],
            ["Lesezeit", "1 Minute"],
            ["Häufigste Buchstaben", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="Wie jede Zahl gezählt wird">
        <Table
          caption="Zählregeln"
          head={["Metrik", "Regel"]}
          rows={[
            ["Zeichen", "Jedes Zeichen, wie du es siehst, einschließlich Leerzeichen und Zeilenumbrüchen; ein Emoji zählt als 1"],
            ["Zeichen (ohne Leerzeichen)", "Zeichen abzüglich Leerzeichen, Tabs und Zeilenumbrüchen"],
            ["Zeilen", "Zeilenumbrüche plus eins, ein Zeilenumbruch am Ende fügt also eine leere Zeile hinzu"],
            ["Absätze", "Blöcke, die durch mindestens eine leere Zeile getrennt sind"],
            ["Wörter", "Unicode-Wortsegmentierung: Buchstaben und Ziffern in jeder Schrift, wobei Apostrophe, Bindestriche und Dezimalpunkte innerhalb des Worts bleiben"],
            ["Eindeutige Wörter", "Verschiedene Wörter, ohne Beachtung der Groß-/Kleinschreibung: The und the sind ein Wort"],
            ["Sätze", "Unicode-Satzsegmentierung, daher beenden 3.14, e.g. und Titel wie Mr. und Dr. keinen Satz"],
            ["Lesezeit", "Gesamtzahl der Wörter geteilt durch 200, aufgerundet auf ganze Minuten"],
            ["Zeichenhäufigkeit", "Buchstaben und Ziffern in jeder Schrift, ohne Unterscheidung der Groß-/Kleinschreibung, die häufigsten 15"],
          ]}
        />
        <P>
          Das <strong>Type-Token-Verhältnis</strong> ist die Zahl der eindeutigen Wörter (Types)
          geteilt durch die Gesamtzahl der Wörter (Tokens), als Prozentwert. Es ist ein einfaches
          Maß für die{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">lexikalische Vielfalt</Ext>{" "}
          und nicht dasselbe wie die{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">lexikalische Dichte</Ext>, die
          Inhaltswörter (Substantive, Verben, Adjektive) ins Verhältnis zu allen Wörtern setzt. Das
          Verhältnis sinkt, je länger ein Text wird, weil sich häufige Wörter wiederholen: 201
          Kopien desselben Worts ergeben 0,5 %. Vergleiche es nur zwischen Texten ähnlicher Länge.
        </P>
      </Section>

      <Section title="Wörter, Sätze und Zeichen in jeder Sprache">
        <P>
          Wörter und Sätze werden über{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          mit den Regeln der{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode-Textsegmentierung</Ext>{" "}
          ermittelt, die Browser für die Wortauswahl und den Zeilenumbruch verwenden. Zeichen
          werden genauso gezählt, als die Zeichen, die ein Leser sieht. Einige Beispiele:
        </P>
        <Table
          caption="Wie gängige Eingaben gezählt werden"
          head={["Eingabe", "Ergebnis", "Warum"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "Wörter gesamt 2, Längstes Wort e-mail", "Apostrophe und Bindestriche innerhalb eines Worts halten es zusammen"],
            [<C key="i">café</C>, "Wörter gesamt 1, Längstes Wort café (4 Zeichen)", "Buchstaben mit Akzent sind Buchstaben, ob vorkomponiert oder mit kombinierendem Akzent eingegeben"],
            [<C key="i">Привет мир</C>, "Wörter gesamt 2, Lesezeit 1 Minute", "Jede Schrift zählt"],
            [<C key="i">你好世界，我是学生</C>, "Wörter gesamt 4", "Chinesisch, Japanisch und Thai werden ohne Leerzeichen in Wörter zerlegt"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "Wörter gesamt 5, Durchschnittliche Satzlänge 5.0 Wörter", "Ein Dezimalpunkt oder eine Abkürzung beendet keinen Satz"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "Wörter gesamt 7, Durchschnittliche Satzlänge 3.5 Wörter", "Titel wie Mr. und Dr. beenden keinen Satz"],
            [<C key="i">😀 👍🏽</C>, "Zeichen 3, Zeichen (ohne Leerzeichen) 2", "Ein Emoji ist ein Zeichen, auch mit Hautton"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "Zeilen 3", "Der Zeilenumbruch am Ende beginnt eine dritte Zeile"],
          ]}
        />
        <P>
          Weil Zeichen so gezählt werden, wie sie auf dem Bildschirm erscheinen, können die Zahlen
          niedriger sein als die{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String-Länge
          </Ext>{" "}
          in JavaScript oder ein HTML-Limit <C>maxlength</C>, die UTF-16-Code-Units zählen, wobei
          ein Emoji 2 oder mehr belegt. Die Satzerkennung kennt gängige englische Abkürzungen; eine
          ungewöhnliche Abkürzung, auf die ein Großbuchstabe folgt, kann trotzdem einen neuen Satz
          beginnen.
        </P>
      </Section>

      <Section title="Lesezeit">
        <P>
          Die Lesezeit geht von 200 Wörtern pro Minute aus und rundet immer auf, daher zeigen 1
          bis 200 Wörter <strong>1 Minute</strong> und 201 Wörter <strong>2 Minuten</strong>. Text
          ohne zählbare Wörter zeigt <strong>0 Minuten</strong>. Erwachsene lesen englische
          Sachtexte meist etwas schneller als 200 Wörter pro Minute, betrachte den Wert also als
          vorsichtige Schätzung für einen Blogpost oder eine README, nicht als Messung.
        </P>
      </Section>

      <Section title="Verwandte Text-Tools">
        <List>
          <Item>
            Für eine vollständige Tabelle, wie oft jedes Wort vorkommt, nutze die{" "}
            <ToolLink id="word-frequency" locale="de">Worthäufigkeit</ToolLink>.
          </Item>
          <Item>
            Um Text auf ein Zeichenlimit zu kürzen, nutze den{" "}
            <ToolLink id="string-truncator" locale="de">Zeichenketten-Kürzer</ToolLink>.
          </Item>
          <Item>
            Um eine Liste zu sortieren oder zu deduplizieren, nutze den{" "}
            <ToolLink id="line-sorter" locale="de">Zeilensortierer</ToolLink>.
          </Item>
          <Item>
            Um ein Layout mit Beispieltext bekannter Länge zu füllen, nutze den{" "}
            <ToolLink id="lorem-ipsum" locale="de">Lorem-Ipsum-Generator</ToolLink>.
          </Item>
          <Item>
            Um zwei Entwürfe zu vergleichen, nutze den{" "}
            <ToolLink id="text-comparer" locale="de">Textvergleich</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Das gesamte Zählen passiert beim Tippen in deinem Browser. Das Tool macht mit deinem
          Text keine Netzwerkanfrage und speichert ihn nicht, Entwürfe, Verträge und interne
          Dokumente bleiben also auf deinem Gerät.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie zähle ich Wörter und Zeichen in einem Text?",
      answer:
        "Füge den Text in Text zum Analysieren eingeben ein. Zeichen, Zeichen (ohne Leerzeichen), Zeilen, Absätze und Wörter gesamt erscheinen sofort unter dem Feld und aktualisieren sich, während du bearbeitest.",
    },
    {
      question: "Wie wird die Lesezeit berechnet?",
      answer:
        "Die Gesamtzahl der Wörter wird durch 200 Wörter pro Minute geteilt und auf eine ganze Minute aufgerundet, daher liest sich jeder Text mit 1 bis 200 Wörtern in 1 Minute.",
    },
    {
      question: "Was ist das Type-Token-Verhältnis?",
      answer:
        "Es ist die Zahl der eindeutigen Wörter geteilt durch die Gesamtzahl der Wörter, als Prozentwert angezeigt, ein Maß für die Vielfalt des Wortschatzes. Es sinkt, je länger ein Text wird, vergleiche es also nur zwischen Texten ähnlicher Länge.",
    },
    {
      question: "Warum weicht meine Wortzahl von der meiner Textverarbeitung ab?",
      answer:
        "Dieses Tool nutzt die Unicode-Wortsegmentierung, statt an Leerzeichen zu trennen, daher sind allein stehende Satzzeichen, Gedankenstriche und Symbole keine Wörter, während don't und e-mail jeweils als ein Wort zählen. Chinesischer und japanischer Text wird in Wörter aus dem Wörterbuch zerlegt, während manche Textverarbeitungen jedes Zeichen als Wort zählen.",
    },
    {
      question: "Wie werden Emoji gezählt?",
      answer:
        "Jeweils als ein Zeichen. Das Tool zählt die Zeichen, die du siehst (Graphem-Cluster), daher zählt ein Emoji, eine Flagge oder ein Emoji mit Hautton einmal, auch wenn die String-Länge in JavaScript es als zwei oder mehr zählt.",
    },
  ],
};
