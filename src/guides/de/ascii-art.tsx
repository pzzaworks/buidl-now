import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "ASCII-Art-Generator für Text",
  features: [
    "Text beim Tippen in ASCII-Art-Banner verwandeln",
    "10 FIGlet-Schriften: Standard, Banner, Doom, Big, Slant, Small, Script, Mini, Block und Lean",
    "Ausgabe als reiner Text zum Kopieren in Code, READMEs und Terminals",
    "Dunkles Vorschaufenster",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="ASCII-Art aus Text erstellen">
        <P>
          Tippe ein Wort oder eine kurze Zeile in <strong>Texteingabe</strong> und wähle unter{" "}
          <strong>Schriftstil</strong> eine Schrift. Die Art erscheint schon beim Tippen in{" "}
          <strong>ASCII-Art-Ausgabe</strong>, mit einem Kopier-Button, und noch einmal in einem
          Bereich <strong>Vorschau</strong> mit hellem Text auf dunklem Hintergrund, ungefähr
          so, wie sie in einem Terminal aussieht. <strong>Zurücksetzen</strong> löscht den Text
          und schaltet zurück auf die Schrift Standard.
        </P>
        <P>
          Die Ausgabe ist reiner Text aus gewöhnlichen Tastaturzeichen wie <C>_</C>,{" "}
          <C>|</C>, <C>/</C> und <C>#</C>, lässt sich also überall einfügen, wo eine
          Monospace-Schrift angezeigt wird. Hier ist <C>Hi</C> in der Schrift Standard, in einen
          JavaScript-Kommentar eingefügt:
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>Dasselbe Wort in Small und Mini, als Shell-Kommentare:</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="Die Schriften">
        <P>
          Gezeichnet wird die Art von{" "}
          <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext>, einer
          JavaScript-Portierung von <Ext href="http://www.figlet.org/">FIGlet</Ext>, dem
          Programm, das seit 1991 Text-Banner erzeugt. Jede Schrift ist eine FIGlet-Fontdatei,
          die jedes Zeichen als kleinen Block aus Zeilen definiert, dazu Regeln, wie sich
          benachbarte Buchstaben überlappen dürfen. Das Tool nutzt jeweils den
          Standardabstand der Schrift.
        </P>
        <Table
          caption="Die zehn Schriften und die Höhe ihrer Ausgabe"
          head={["Schrift", "Aussehen", "Zeilen für Hi"]}
          rows={[
            ["Standard", "Der klassische FIGlet-Look, gezeichnet mit | und _", "6"],
            ["Small", "Eine kompakte Version von Standard", "5"],
            ["Mini", "Zwei Zeilen aus Strichen, die kleinste Schrift hier", "4"],
            ["Big", "Eine höhere Version von Standard", "8"],
            ["Doom", "Hohe Buchstaben wie bei Big, mit abgeschrägten Ecken", "8"],
            ["Slant", "Kursive, nach rechts geneigte Buchstaben, gezeichnet mit / und _", "6"],
            ["Banner", "Buchstaben aus #-Zeichen", "8"],
            ["Block", "Buchstaben aus _|-Strichen", "8"],
            ["Lean", "Schräge Buchstaben aus _/-Strichen", "8"],
            ["Script", "Dünne Buchstaben im Handschriftstil", "7"],
          ]}
        />
        <P>
          Die Zeilenzahlen enthalten die leeren Füllzeilen, die manche Schriften über oder unter
          den Buchstaben einfügen. Jede Schrift ist breiter als normaler Text, prüf also die
          Breite von langem Text, bevor du ihn in ein Terminal einfügst, das bei 80 Spalten
          umbricht.
        </P>
      </Section>

      <Section title="Zeichen, die nicht dargestellt werden">
        <P>
          FIGlet-Schriften decken die druckbaren ASCII-Zeichen ab, manche ergänzen ein paar
          Buchstaben mit Akzenten. Zeichen, die eine Schrift nicht definiert, werden ohne
          Fehlermeldung übersprungen:
        </P>
        <List>
          <Item>
            Emoji verschwinden: Bei <C>Hello 😀 World</C> werden nur die zwei Wörter und die
            Leerzeichen um das Emoji gezeichnet.
          </Item>
          <Item>
            Symbole außerhalb von ASCII, etwa <C>€</C> in der Schrift Standard, ergeben gar keine
            Ausgabe, wenn sie die einzige Eingabe sind.
          </Item>
          <Item>Nicht-lateinische Schriften wie Kyrillisch, Griechisch oder Chinesisch werden nicht gezeichnet.</Item>
        </List>
        <P>
          Damit jede Zeile der Art sauber ausgerichtet ist, braucht sie außerdem eine
          Monospace-Schrift. In Proportionalschriften, wie in den meisten Chat-Apps und
          Textverarbeitungen, fallen die Buchstaben auseinander. Pack die Art in einen Codeblock
          (drei Backticks in Markdown), wenn du sie in eine README, ein Issue oder einen Chat
          einfügst.
        </P>
      </Section>

      <Section title="Wo ASCII-Banner zum Einsatz kommen">
        <List>
          <Item>
            <strong>CLI-Tools und Server</strong> geben beim Start eines mit Name und Version aus.
          </Item>
          <Item>
            <strong>Quelldateien</strong> nutzen sie als Abschnittsüberschriften in langen
            Konfigurationsdateien oder als Signatur oben in einem Contract oder Skript.
          </Item>
          <Item>
            <strong>READMEs</strong> nutzen sie als Text-Logo, das ohne Bilder funktioniert.
          </Item>
          <Item>
            <strong>Logs</strong> markieren damit den Start eines Deploys oder Testlaufs, damit
            man ihn beim Scrollen leicht findet.
          </Item>
        </List>
        <P>
          Das Rendern passiert in deinem Browser mit Schriften, die in die Seite eingebunden
          sind; der Text wird nirgendwohin gesendet.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="ascii-table" locale="de">ASCII-Tabelle</ToolLink>, um Zeichencodes
            nachzuschlagen.
          </Item>
          <Item>
            <ToolLink id="readme-generator" locale="de">README-Generator</ToolLink>, um den Rest
            der README um dein Banner herum aufzubauen.
          </Item>
          <Item>
            <ToolLink id="morse-code" locale="de">Morsecode-Übersetzer</ToolLink> und{" "}
            <ToolLink id="binary-text" locale="de">Binär-Text-Konverter</ToolLink> für andere
            Arten, Text zu schreiben.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie erstelle ich ASCII-Art aus Text?",
      answer:
        "Tippe deinen Text, wähle eine der 10 Schriften und kopiere das Ergebnis aus ASCII-Art-Ausgabe. Die Art aktualisiert sich beim Tippen.",
    },
    {
      question: "Was ist FIGlet?",
      answer:
        "FIGlet ist ein Programm von 1991, das mithilfe von Fontdateien große Buchstaben aus gewöhnlichen Zeichen zeichnet. Dieses Tool nutzt figlet.js, eine JavaScript-Portierung, mit 10 mitgelieferten FIGlet-Schriften.",
    },
    {
      question: "Warum werden manche Zeichen nicht angezeigt?",
      answer:
        "FIGlet-Schriften definieren nur druckbares ASCII und ein paar zusätzliche Buchstaben. Emoji, die meisten Symbole außerhalb von ASCII und nicht-lateinische Schriften werden ohne Fehlermeldung übersprungen.",
    },
    {
      question: "Warum sieht meine ASCII-Art nach dem Einfügen kaputt aus?",
      answer:
        "ASCII-Art braucht eine Monospace-Schrift. Füge sie in einen Codeblock oder ein Terminal ein; in Proportionalschriften stimmen die Spalten nicht mehr überein.",
    },
  ],
};
