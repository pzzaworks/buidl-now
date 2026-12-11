import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "ROT13-Decoder und -Encoder",
  features: [
    "ROT13-Text dekodieren",
    "Text mit ROT13 kodieren",
    "Behält Groß- und Kleinschreibung bei",
    "Lässt Ziffern, Satzzeichen, Leerzeichen und Zeilenumbrüche unverändert",
    "Ergebnis mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="ROT13 dekodieren oder kodieren">
        <P>
          Füge deinen Text ein und klicke auf <strong>Umwandeln (ROT13)</strong>. Derselbe Button
          dekodiert und kodiert, denn wenn du ROT13 zweimal anwendest, bekommst du den
          ursprünglichen Text zurück: Aus <C>Uryyb</C> wird <C>Hello</C>, und aus <C>Hello</C>{" "}
          wird <C>Uryyb</C>.
        </P>
        <P>
          Nur die 26 lateinischen Buchstaben A-Z und a-z verschieben sich. Jeder rückt um 13
          Stellen weiter und behält seine Groß- oder Kleinschreibung. Ziffern, Satzzeichen,
          Leerzeichen und Zeilenumbrüche bleiben genau dort, wo sie sind, ebenso Buchstaben mit
          Akzent und andere Schriften: Aus <C>café</C> wird <C>pnsé</C>. Die Umwandlung läuft in
          deinem Browser; das Tool sendet oder speichert deinen Text nicht.
        </P>
      </Section>

      <Section title="Wie ROT13 funktioniert">
        <P>
          ROT13 bedeutet „um 13 Stellen rotieren“. Schreib das Alphabet in einen Kreis und ersetze
          jeden Buchstaben durch den, der 13 Schritte weiter steht. Da das Alphabet 26 Buchstaben
          hat, sind 13 genau der halbe Kreis, also tauschen A und N, B und O und so weiter:
        </P>
        <Table
          caption="ROT13-Ersetzungstabelle"
          head={["Buchstabe", "Wird zu", "Buchstabe", "Wird zu"]}
          rows={alphabetRows}
        />
        <P>
          Kleinbuchstaben folgen derselben Tabelle. Ein durchgerechnetes Beispiel: Aus{" "}
          <C>Hello, World!</C> wird <C>Uryyb, Jbeyq!</C>. H wird zu U, e zu r, beide l zu y, o zu
          b, und Komma, Leerzeichen und Ausrufezeichen werden unverändert übernommen.
        </P>
      </Section>

      <Section title="Wie du ROT13-Text erkennst">
        <P>ROT13 behält Wortlängen, Abstände und Satzzeichen bei, daher sieht englischer Text immer noch wie Sätze aus, nur mit seltsamer Schreibweise. Achte auf diese Hinweise:</P>
        <List>
          <Item>
            Kurze Wörter, die immer wieder vorkommen: <C>gur</C> (the), <C>naq</C> (and),{" "}
            <C>vf</C> (is), <C>bs</C> (of), <C>gb</C> (to). Eine Zeile wie{" "}
            <C>Gur dhvpx oebja sbk</C> wird zu <C>The quick brown fox</C> dekodiert.
          </Item>
          <Item>Der Name selbst kodiert: <C>EBG13</C> ist ROT13.</Item>
          <Item>
            Zahlen und Symbole, die einen Sinn ergeben, während die Buchstaben es nicht tun, etwa
            ein Datum, ein Preis oder eine URL-Struktur rund um unlesbare Wörter.
          </Item>
          <Item>
            Doppelbuchstaben an seltsamen Stellen: Englisches „ll“ wird zu <C>yy</C> und „ee“ wird
            zu <C>rr</C>.
          </Item>
        </List>
        <P>
          Wenn du unsicher bist, wandle den Text einmal um. Echtes ROT13 wird sofort zu lesbarem
          Text; alles andere bleibt durcheinander.
        </P>
      </Section>

      <Section title="ROT13 vs. Caesar-Chiffre vs. ROT47">
        <P>
          ROT13 ist eine Caesar-Chiffre mit einer festen Verschiebung von 13. Eine allgemeine{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">Caesar-Chiffre</Ext> kann jede
          Verschiebung von 1 bis 25 verwenden, und zum Dekodieren braucht man dann die
          entgegengesetzte Verschiebung. Nur 13 ist zu sich selbst invers, deshalb reicht hier ein
          einziger Button.
        </P>
        <P>
          ROT47 rotiert die 94 druckbaren ASCII-Zeichen von <C>!</C> (33) bis <C>~</C> (126) um 47
          Stellen, daher ändern sich auch Ziffern und Satzzeichen. ROT5 rotiert nur die Ziffern 0-9
          um 5, und ROT18 kombiniert ROT13 für Buchstaben mit ROT5 für Ziffern. Dieses Tool macht
          nur ROT13: Es lässt Ziffern und Symbole, wie sie sind.
        </P>
      </Section>

      <Section title="Ist ROT13 eine Verschlüsselung?">
        <P>
          Nein. Es gibt keinen Schlüssel, und jeder kann es in einem Schritt umkehren, ROT13 bietet
          also überhaupt keine Geheimhaltung. Es verbirgt Text vor einem flüchtigen Blick, und
          genau dafür wird es verwendet: Spoiler und Pointen im Usenet, Hinweise für Rätsel und
          Geocaches und Aufwärm-Challenges bei CTF-Wettbewerben.
        </P>
        <P>
          Um Daten zu schützen, nutze echte Verschlüsselung aus einer geprüften Bibliothek. Um
          einen Fingerabdruck von Daten zu bilden oder sie zu vergleichen, ohne sie zu speichern,
          nutze einen Hash, zum Beispiel mit dem{" "}
          <ToolLink id="hash-generator" locale="de">Hash-Generator</ToolLink>. Für andere
          spielerische Kodierungen probiere den{" "}
          <ToolLink id="morse-code" locale="de">Morsecode-Übersetzer</ToolLink> oder den{" "}
          <ToolLink id="binary-text" locale="de">Binär-Decoder</ToolLink>.
        </P>
      </Section>

      <Section title="Beispiele">
        <Table
          caption="ROT13-Beispiele"
          head={["Fall", "Eingabe", "Ausgabe"]}
          rows={[
            ["Einfacher Text", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["Mit Zahlen und Symbolen", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["Doppelte Umwandlung ergibt das Original", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie dekodiere ich ROT13?",
      answer:
        "Füge den ROT13-Text ein und klicke auf Umwandeln (ROT13). Dekodieren und Kodieren sind dieselbe Operation, daher ist die Ausgabe der ursprüngliche Text, zum Beispiel wird aus Uryyb, Jbeyq! wieder Hello, World!.",
    },
    {
      question: "Warum heben sich zwei ROT13-Verschlüsselungen gegenseitig auf?",
      answer:
        "Das Alphabet hat 26 Buchstaben, und ROT13 verschiebt um 13, also ergeben zwei Verschiebungen zusammen 26, einen vollen Kreis zurück zum Ausgangsbuchstaben. Dadurch ist ROT13 zu sich selbst invers.",
    },
    {
      question: "Was ist der Unterschied zwischen ROT13 und der Caesar-Chiffre?",
      answer:
        "ROT13 ist eine Caesar-Chiffre mit fest auf 13 eingestellter Verschiebung. Eine Caesar-Chiffre kann jede Verschiebung verwenden, und nur bei einer Verschiebung von 13 dekodiert derselbe Schritt, der kodiert hat.",
    },
    {
      question: "Wie erkenne ich ROT13-Text?",
      answer:
        "Achte auf normale Wortlängen und Satzzeichen bei seltsamer Schreibweise und auf häufige Wörter wie gur (the), naq (and) und vf (is). Einmal umwandeln klärt es: Echtes ROT13 wird zu lesbarem Text.",
    },
    {
      question: "Ist ROT13 sicher?",
      answer:
        "Nein. Es hat keinen Schlüssel, und jeder kann es sofort umkehren. Nutze es, um Spoiler oder Rätsellösungen zu verbergen, aber nie, um Passwörter oder private Daten zu schützen.",
    },
    {
      question: "Was ist ROT47?",
      answer:
        "ROT47 rotiert alle 94 druckbaren ASCII-Zeichen von ! bis ~ um 47 Stellen, daher ändern sich neben Buchstaben auch Ziffern und Symbole. Dieses Tool wendet nur ROT13 an und lässt Ziffern und Symbole unverändert.",
    },
  ],
};
