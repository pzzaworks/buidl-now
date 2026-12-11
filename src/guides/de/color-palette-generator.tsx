import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every color value below is asserted in
// src/tools/__tests__/color-palette-generator-guide.test.tsx, with Math.random
// fixed so the base color is #3B82F6.

export const guide: ToolGuide = {
  heading: "Farbpaletten-Generator: zufällig, komplementär, analog und monochrom",
  features: [
    "Zufällige Paletten mit 2 bis 10 Farben",
    "Komplementäre, analoge und monochrome Paletten aus einer zufälligen Grundfarbe",
    "Jede Farbe als HEX, RGB und HSL angezeigt",
    "Einen HEX-Code oder alle kopieren, einen pro Zeile",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine Farbpalette generieren">
        <P>
          Wähle einen <strong>Palettentyp</strong> und klicke dann auf{" "}
          <strong>Palette generieren</strong>. Jede Farbe erscheint als Farbfeld mit ihrem
          HEX-Code (großgeschrieben), einem <C>rgb()</C>-Wert und einem <C>hsl()</C>-Wert. Der
          runde Button neben einem HEX-Code kopiert diese eine Farbe, und{" "}
          <strong>Alle Hex-Codes kopieren</strong> kopiert jeden HEX-Code der Palette, einen pro
          Zeile, bereit für eine Design-Token-Datei oder eine Liste von CSS Custom Properties.
          Beide bestätigen das Kopieren: Der runde Button zeigt ein Häkchen, und Alle Hex-Codes
          kopieren zeigt zwei Sekunden lang <strong>Kopiert!</strong> an.
        </P>
        <P>
          Jeder Klick startet mit einer neuen zufälligen Farbe, du kannst also keine Farbe, die
          dir gefällt, festhalten und den Rest neu würfeln. Kopiere die Codes, die du behalten
          willst, bevor du erneut generierst.
        </P>
        <Table
          caption="Palettentypen und wie viele Farben jeder erzeugt"
          head={["Palettentyp", "Farben", "Wie sie gebildet werden"]}
          rows={[
            ["Zufällig", "2 bis 10", "Jede Farbe ist ein unabhängiger zufälliger RGB-Wert"],
            ["Komplementär", "2", "Eine zufällige Grundfarbe und der gegenüberliegende Farbton (180 Grad entfernt)"],
            ["Analog", "3", "Eine zufällige Grundfarbe und die Farbtöne 30 Grad zu beiden Seiten"],
            ["Monochrom", "5", "Die Grundfarbe und vier weitere Helligkeitsstufen ihres Farbtons"],
          ]}
        />
        <P>
          <strong>Anzahl der Farben (2-10)</strong> erscheint nur bei Zufällig und nimmt eine
          ganze Zahl von 2 bis 10 an. Alles andere, etwa 0, 1, 25, 2.5 oder ein leeres Feld,
          zeigt <strong>Gib eine ganze Zahl von 2 bis 10 ein.</strong> unter dem Feld und
          deaktiviert Palette generieren, bis der Wert korrigiert ist, sodass du nie eine andere
          Anzahl bekommst, als du angefordert hast.
        </P>
      </Section>

      <Section title="Wie jeder Palettentyp funktioniert">
        <P>
          Die Schemata sind Drehungen auf dem HSL-Farbkreis, bei dem der Farbton ein Winkel von 0
          bis 360 Grad ist und Sättigung und Helligkeit Prozentwerte sind. HSL ist im{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext>{" "}
          definiert. Mit derselben Grundfarbe, <C>#3B82F6</C> (<C>hsl(217, 91%, 60%)</C>),
          erzeugt das Tool:
        </P>
        <Pre label="Komplementär">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="Analog">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="Monochrom">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          Komplementär behält Sättigung und Helligkeit und dreht den Farbton um 180 Grad, von 217
          auf 37, sodass ein helles Blau ein ebenso helles Orange bekommt. Analog behält
          Sättigung und Helligkeit und verschiebt den Farbton um +30 und -30 Grad.
        </P>
        <P>
          Monochrom behält Farbton und Sättigung und geht von festen Helligkeitsstufen von 20,
          35, 50, 65 und 80 Prozent aus. Die Grundfarbe ersetzt immer die Stufe, die ihrer
          eigenen Helligkeit am nächsten liegt, sodass sie in ihrer eigenen Palette vorkommt und
          die Abstufungen von dunkel nach hell geordnet bleiben. Hier ersetzt die Grundfarbe mit
          60 % die Stufe 65 %.
        </P>
        <P>
          Die generierten Farben gehen von den HSL-Werten der Grundfarbe nach dem Runden auf
          ganze Zahlen aus. Die Rückumwandlung in RGB kann daher eine Stufe neben einer
          mathematisch exakten Drehung landen, was optisch keine Rolle spielt, aber kleine
          Abweichungen gegenüber anderen Tools erklärt. Um einen HEX-Code in einem anderen Format
          zu prüfen, nutze den{" "}
          <ToolLink id="color-converter" locale="de">Farbkonverter</ToolLink>.
        </P>
      </Section>

      <Section title="Häufige Stolperfallen">
        <List>
          <Item>
            <strong>Zufällig heißt zufällig.</strong> Der Modus Zufällig zieht jeden Kanal aus{" "}
            <C>Math.random()</C> ohne Harmonieregel, er ist also eine schnelle Ideenquelle, kein
            fertiges Schema. Nutze einen der anderen Modi, wenn die Farben zueinander passen
            sollen.
          </Item>
          <Item>
            <strong>Der Kontrast wird nicht geprüft.</strong> Benachbarte Farben in einer
            analogen Palette können für Text auf einem Hintergrund zu ähnlich sein. Prüf Paare aus
            Text und Hintergrund vor der Verwendung gegen das{" "}
            <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">WCAG-Kontrastminimum</Ext>{" "}
            (4,5:1 für normalen Text).
          </Item>
          <Item>
            <strong>Sehr dunkle oder graue Grundfarben.</strong> Hat die Grundfarbe eine geringe
            Sättigung, liegt auch jede analoge und monochrome Farbe nahe an Grau, weil die
            Sättigung unverändert übernommen wird.
          </Item>
          <Item>
            <strong>Die Anzahl gilt nur für Zufällig.</strong> Die anderen Modi liefern immer 2, 3
            oder 5 Farben, egal was vor dem Wechsel im Feld stand.
          </Item>
        </List>
      </Section>

      <Section title="Die Farben verwenden">
        <P>
          Alle Hex-Codes kopieren liefert einfache Zeilen wie <C>#3B82F6</C>, die sich direkt in
          eine Liste von CSS Custom Properties oder eine Theme-Datei einfügen lassen. Von dort
          aus baust du einen Hintergrund mit dem{" "}
          <ToolLink id="gradient-generator" locale="de">CSS-Verlaufsgenerator</ToolLink>, einen
          farbigen Fokusring mit dem{" "}
          <ToolLink id="box-shadow-generator" locale="de">Box-Shadow-Generator</ToolLink> oder ein
          Website-Icon in den Farben der Palette mit dem{" "}
          <ToolLink id="favicon-generator" locale="de">Favicon-Generator</ToolLink>. Um mit Farben
          zu starten, die du bereits in einem Screenshot oder Logo hast, nimm sie mit dem{" "}
          <ToolLink id="image-color-picker" locale="de">Bild-Farbwähler</ToolLink> auf.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Paletten werden per JavaScript in deinem Browser generiert. Das Tool stellt keine
          Netzwerkanfrage, speichert nichts und hat keine Teilen-Links, sodass nichts über die
          von dir generierten Farben dein Gerät verlässt.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie generiere ich eine Farbpalette?",
      answer:
        "Wähle unter Palettentyp Zufällig, Komplementär, Analog oder Monochrom und klicke auf Palette generieren. Jede Farbe wird als HEX, RGB und HSL angezeigt, und Alle Hex-Codes kopieren kopiert die ganze Palette mit einem Code pro Zeile.",
    },
    {
      question: "Wie viele Farben kann eine Palette haben?",
      answer:
        "Zufällige Paletten haben 2 bis 10 Farben, eingestellt unter Anzahl der Farben. Komplementär liefert immer 2 Farben, Analog 3 und Monochrom 5.",
    },
    {
      question: "Was ist der Unterschied zwischen analogen und monochromen Farben?",
      answer:
        "Analoge Farben haben benachbarte Farbtöne, hier 30 Grad zu beiden Seiten der Grundfarbe, mit gleicher Sättigung und Helligkeit. Monochrome Farben teilen sich einen Farbton und eine Sättigung und unterscheiden sich nur in der Helligkeit: die Grundfarbe plus vier der Stufen 20, 35, 50, 65 und 80 Prozent, wobei die Grundfarbe die Stufe ersetzt, die ihrer eigenen Helligkeit am nächsten liegt.",
    },
    {
      question: "Wie wird die Komplementärfarbe berechnet?",
      answer:
        "Der Farbton wird auf dem HSL-Farbkreis um 180 Grad gedreht, während Sättigung und Helligkeit gleich bleiben, sodass #3B82F6, hsl(217, 91%, 60%), zu #F6AF3C, hsl(37, 91%, 60%), wird. Jedes Farbfeld zeigt seine eigenen HEX-, RGB- und HSL-Werte.",
    },
    {
      question: "Prüft der Palettengenerator den Farbkontrast?",
      answer:
        "Nein. Er misst keinen Kontrast zwischen Farben, prüf also Paare aus Text und Hintergrund vor der Verwendung gegen das WCAG-Minimum von 4,5:1 für normalen Text.",
    },
  ],
};
