import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Zeichenkette umkehren: Text online rückwärts schreiben",
  features: [
    "Text beim Tippen Zeichen für Zeichen umkehren",
    "Emoji, Flaggen und Buchstaben mit Akzent bleiben intakt",
    "Funktioniert mit mehrzeiligem Text",
    "Umgekehrten Text zurück in die Eingabe tauschen",
    "Zeichen- und Wortzahl für die Eingabe",
    "Umgekehrten Text mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Beliebigen Text umkehren">
        <P>
          Tippe oder füge etwas in <strong>Eingabetext</strong> ein, und die umgekehrte Version
          erscheint schon beim Tippen in <strong>Umgekehrter Text</strong>, mit einem
          Kopier-Button. Es gibt keinen Button, den du drücken musst. Unter den beiden Feldern
          zeigen <strong>Zeichen</strong> und <strong>Wörter</strong> die Zahlen für die Eingabe.
        </P>
        <Pre label="Eingabetext → Umgekehrter Text">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          Hier zeigt <strong>Zeichen</strong> 13 und <strong>Wörter</strong> 2. Wörter werden als
          Textabschnitte gezählt, die durch Leerzeichen, Tabs oder Zeilenumbrüche getrennt sind,
          Satzzeichen gehören also zu dem Wort, an dem sie stehen.
        </P>
        <List>
          <Item>
            <strong>Eingabe/Ausgabe tauschen</strong> kopiert den umgekehrten Text in die Eingabe,
            wodurch er erneut umgekehrt wird. Ein Tausch bei <C>stressed</C> ergibt{" "}
            <C>desserts</C> in der Eingabe und wieder <C>stressed</C> in der Ausgabe. Der Button
            ist deaktiviert, solange es nichts zu tauschen gibt.
          </Item>
          <Item>
            <strong>Zurücksetzen</strong> leert die Eingabe und damit auch die Ausgabe und die
            Zahlen.
          </Item>
        </List>
      </Section>

      <Section title="Was umgekehrt wird">
        <P>
          Die gesamte Eingabe wird als ein einziger String umgekehrt, einschließlich Leerzeichen,
          Satzzeichen und Zeilenumbrüchen. Dadurch kehrt sich sowohl die Reihenfolge der Zeilen um
          als auch die Buchstaben darin, und die Reihenfolge der Wörter ebenfalls. Das Tool kehrt
          nicht die Wortreihenfolge um und lässt dabei jedes Wort lesbar.
        </P>
        <Table
          caption="Beispiele für umgekehrten Text"
          head={["Eingabetext", "Umgekehrter Text", "Hinweis"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "Satzzeichen und Leerzeichen wandern mit"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "Ein Palindrom: dieselben Buchstaben, die Leerzeichen landen woanders"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "Ein Semordnilap: rückwärts ein anderes Wort"],
            [<C key="i">first / second (two lines)</C>, <C key="o">dnoces / tsrif</C>, "Die zweite Zeile kommt zuerst"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "Pro Zeichen umgekehrt, nicht pro Byte"],
          ]}
        />
        <P>
          Die letzte Zeile ist für Hex-Daten wichtig. Wenn du <C>0x1234</C> Zeichen für Zeichen
          umkehrst, erhältst du <C>4321x0</C>, und das ist kein Byte-Tausch: Die Bytes{" "}
          <C>12 34</C> in umgekehrter Reihenfolge sind <C>34 12</C>. Wenn du zwischen Big-Endian
          und Little-Endian umwandelst, kehre stattdessen die Bytes in Paaren von Hex-Ziffern um.
        </P>
      </Section>

      <Section title="Emoji und Buchstaben mit Akzent">
        <P>
          Das Tool kehrt Graphem-Cluster um, also die Einheiten, die ein Leser als ein Zeichen
          wahrnimmt, wie sie in den Regeln zur{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">Unicode-Textsegmentierung</Ext>{" "}
          definiert sind. Viele Zeichen werden als mehr als eine Code-Unit gespeichert, und wenn
          man die rohen Code-Units umkehrt, würden sie auseinanderbrechen. Ganze Cluster zu
          behalten bedeutet:
        </P>
        <List>
          <Item>
            <strong>Emoji bleiben intakt.</strong> <C>a😀b</C> wird zu <C>b😀a</C> umgekehrt.
            Flaggen, mit Joinern zusammengesetzte Familien-Emoji und Emoji mit Hautton sind jeweils
            ein Cluster, daher wird <C>🇹🇷 👨‍👩‍👧 👍🏽</C> zu <C>👍🏽 👨‍👩‍👧 🇹🇷</C>.
          </Item>
          <Item>
            <strong>Akzente bleiben auf ihrem Buchstaben.</strong> Wenn <C>café</C> als <C>e</C>{" "}
            plus kombinierender Akzent U+0301 eingegeben wird, wandert der Akzent mit dem{" "}
            <C>e</C>, und das Ergebnis ist <C>éfac</C>, genau wie beim vorkomponierten <C>é</C>{" "}
            (U+00E9).
          </Item>
          <Item>
            <strong>Zeichen zählt, was du siehst.</strong> Ein Emoji zählt als 1, daher zeigt{" "}
            <C>a😀b</C> 3 und <C>🇹🇷 👨‍👩‍👧 👍🏽</C> 5, Leerzeichen eingeschlossen.
          </Item>
        </List>
        <P>
          Um dasselbe in deinem eigenen Code zu machen, zerlege den Text mit{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          statt mit <C>split(&quot;&quot;)</C>:
        </P>
        <Pre label="JavaScript: nach Graphem-Clustern umkehren">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="Wann umgekehrter Text nützlich ist">
        <List>
          <Item>Prüfen, ob ein Wort oder eine Wortfolge ein Palindrom ist.</Item>
          <Item>Test-Strings für Parser, Suchindizes und Sortierroutinen erzeugen.</Item>
          <Item>Rätsel, Wortspiele und einfache Spiegelschrift-Effekte.</Item>
        </List>
        <P>
          Umkehren ist weder Verschlüsselung noch Verschleierung: Jeder kann es mit demselben Tool
          rückgängig machen.
        </P>
      </Section>

      <Section title="Verwandte Text-Tools">
        <P>
          Für eine weitere einfache Buchstabentransformation probiere die{" "}
          <ToolLink id="rot13" locale="de">ROT13-Chiffre</ToolLink>. Um die Code-Units und
          Escapes hinter einem Emoji oder Akzent zu sehen, nutze den{" "}
          <ToolLink id="unicode-escape" locale="de">Unicode-Escape-Encoder</ToolLink> oder den{" "}
          <ToolLink id="hex-text" locale="de">Hex-Encoder</ToolLink>. Um die Groß- und
          Kleinschreibung zu ändern, nutze den{" "}
          <ToolLink id="case-converter" locale="de">Case-Konverter</ToolLink>, und für Statistiken
          zu Wörtern, Sätzen und Lesezeit den{" "}
          <ToolLink id="text-analyzer" locale="de">Textanalysator</ToolLink>.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Der Text wird beim Tippen in deinem Browser umgekehrt. Das Tool macht mit deiner Eingabe
          keine Netzwerkanfrage und speichert sie nicht.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie kehre ich eine Zeichenkette online um?",
      answer:
        "Tippe oder füge deinen Text in Eingabetext ein. Die umgekehrte Version erscheint sofort in Umgekehrter Text, mit einem Kopier-Button. Eingabe/Ausgabe tauschen verschiebt das Ergebnis zurück in die Eingabe.",
    },
    {
      question: "Kehrt das Tool Wörter oder Buchstaben um?",
      answer:
        "Buchstaben. Der ganze Text wird Zeichen für Zeichen umgekehrt, einschließlich Leerzeichen und Zeilenumbrüchen, daher werden sowohl die Buchstaben in jedem Wort als auch die Reihenfolge der Wörter umgedreht.",
    },
    {
      question: "Funktioniert es mit Emoji und Buchstaben mit Akzent?",
      answer:
        "Ja. Das Tool kehrt Graphem-Cluster um statt UTF-16-Code-Units, daher bleiben Emoji, Flaggen, Hauttöne und Buchstaben mit kombinierenden Akzenten intakt. a😀b wird zu b😀a umgekehrt, und das Emoji zählt als ein Zeichen.",
    },
    {
      question: "Wie prüfe ich, ob ein Wort ein Palindrom ist?",
      answer:
        "Füge es ein und vergleiche die Eingabe mit dem umgekehrten Text: racecar wird zu racecar umgekehrt. Bei Wortfolgen entferne zuerst Leerzeichen und Satzzeichen und bring alles in eine einheitliche Schreibweise, denn der Text wird genau so umgekehrt, wie er geschrieben ist, daher kommt never odd or even als neve ro ddo reven zurück.",
    },
  ],
};
