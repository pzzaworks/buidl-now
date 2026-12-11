import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS-Verlaufs-Generator: lineare und radiale Gradienten",
  features: [
    "Lineare Gradienten mit einem Winkel von 0 bis 360 Grad",
    "Zentrierte kreisförmige radiale Gradienten",
    "2 bis 5 Farb-Stopps mit Farbwähler, Textfeld und Positionsregler",
    "Zufälliger zweifarbiger Gradient mit zufälligem Winkel",
    "Live-Vorschau",
    "Kopieren als background-Deklaration, als reiner Wert oder als background-image-Deklaration",
  ],
  body: (
    <>
      <Section title="Einen CSS-Gradienten erstellen">
        <P>
          Wähle unter <strong>Gradiententyp</strong> entweder <strong>Linear</strong> oder{" "}
          <strong>Radial</strong>. Bei einem linearen Gradienten ziehst du den Regler{" "}
          <strong>Winkel</strong>, um die Richtung festzulegen. Unter <strong>Farb-Stopps</strong>{" "}
          hat jeder Stopp einen Farbwähler, ein Textfeld für die Farbe und einen Regler für seine
          Position von 0 % bis 100 %. Die <strong>Gradienten-Vorschau</strong> aktualisiert sich
          bei jeder Änderung.
        </P>
        <P>
          <strong>Farb-Stopp hinzufügen</strong> fügt eine zufällige Farbe bei 50 % hinzu, bis zu
          fünf Stopps, und <strong>Entfernen</strong> erscheint an jedem Stopp, solange es mehr als
          zwei gibt. <strong>Zufälligen Gradienten generieren</strong> ersetzt alle Stopps durch
          zwei zufällige Farben bei 0 % und 100 % und wählt einen zufälligen Winkel; den
          Gradiententyp ändert es nicht.
        </P>
        <P>Das Tool startet mit diesem Gradienten, gezeigt in drei kopierfertigen Formen:</P>
        <Pre label="CSS-Code / CSS-Eigenschaftswert / Background Image">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="Welche Ausgabe du kopieren solltest">
        <Table
          caption="Die drei Ausgabefelder"
          head={["Feld", "Verwende es, wenn"]}
          rows={[
            [
              "CSS-Code",
              <>
                du einen vollständigen Regelkörper willst. <C>background</C> ist eine
                Kurzschreibweise und setzt daher auch <C>background-color</C>,{" "}
                <C>background-size</C> und die anderen zuvor am Element gesetzten
                Background-Eigenschaften zurück.
              </>,
            ],
            [
              "CSS-Eigenschaftswert",
              "du den reinen Wert brauchst: für eine Custom Property, ein Style-Objekt in JavaScript oder eine mask bzw. border-image.",
            ],
            [
              "Background Image",
              <>
                du eine Fallback-<C>background-color</C> oder andere Background-Einstellungen am
                selben Element behalten willst.
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="Winkel, Stopps und radiale Form">
        <P>
          Gradienten sind im{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>{" "}
          definiert. Bei <C>linear-gradient</C> zeigt <C>0deg</C> nach oben, und Winkel drehen im
          Uhrzeigersinn, sodass <C>90deg</C> von links nach rechts, <C>180deg</C> von oben nach
          unten und <C>270deg</C> von rechts nach links verläuft. <C>360deg</C> ist dieselbe
          Richtung wie <C>0deg</C>.
        </P>
        <P>
          Die Stopps werden nach Position sortiert geschrieben, egal in welcher Reihenfolge sie in
          der Liste stehen. Einen Stopp hinzuzufügen und dann den ersten auf 80 % zu verschieben,
          ergibt:
        </P>
        <Pre label="Stopps nach Position sortiert">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          Zwischen zwei Stopps mischt der Browser die Farben. Teilen sich zwei Stopps eine
          Position, wechselt die Farbe dort ohne Übergang; so entstehen Streifen und harte Kanten.
        </P>
        <P>
          Der Typ Radial schreibt immer <C>radial-gradient(circle, ...)</C>: einen im Element
          zentrierten Kreis, der bis zur entferntesten Ecke wächst, die Standardgröße in CSS. Mit
          den Standard-Stopps ist das <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>.
          Für eine Ellipse, einen nicht zentrierten Ursprung oder eine andere Größe bearbeitest du
          den kopierten Wert, zum Beispiel <C>radial-gradient(ellipse at top left, ...)</C>.
        </P>
      </Section>

      <Section title="Farben eintippen">
        <P>
          Das Textfeld jedes Stopps akzeptiert die vier HEX-Formen von CSS: <C>#rgb</C>,{" "}
          <C>#rgba</C>, <C>#rrggbb</C> und <C>#rrggbbaa</C>. Der Code wird so ins CSS geschrieben,
          wie du ihn eintippst, also ergibt <C>#f00</C>{" "}
          <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>, und ein fehlendes <C>#</C> wird
          für dich ergänzt. Die Alpha-Formen erzeugen durchsichtige Stopps: <C>#667eea00</C> ist
          die erste Standardfarbe vollständig transparent, praktisch, um ein Bild in die Seite
          auszublenden.
        </P>
        <P>
          Alles andere, etwa ein fünfstelliger Code wie <C>#66eea</C>, ein Farbname wie{" "}
          <C>tomato</C> oder ein <C>rgb()</C>-Wert, zeigt unter diesem Stopp einen Fehler und lässt
          die drei Ausgabefelder leer, bis er behoben ist. Eine einzige ungültige Farbe würde einen
          Browser die gesamte Deklaration verwerfen lassen, daher bietet das Tool dieses CSS nie
          zum Kopieren an. Andere Formate wandelst du mit dem{" "}
          <ToolLink id="color-converter" locale="de">
            Farbkonverter
          </ToolLink>{" "}
          in HEX um. Der Farbwähler zeigt den RGB-Teil des Codes und ignoriert dessen Alpha.
        </P>
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Gradient in <C>background-color</C>.</strong> Ein Gradient ist ein Bild und
            funktioniert daher nur in <C>background</C> oder <C>background-image</C> (und anderen
            Bild-Eigenschaften), nie in <C>background-color</C>.
          </Item>
          <Item>
            <strong>Text über einem Gradienten.</strong> Der Kontrast ändert sich entlang des
            Gradienten. Prüfe, ob der Text vor beiden Endfarben lesbar bleibt, nicht nur in der
            Mitte.
          </Item>
          <Item>
            <strong>Mehr Kontrolle erwarten.</strong> Es gibt keine Optionen für wiederholende oder
            konische Gradienten und keinen Winkel für radiale Gradienten. Das ist gültiges CSS,
            aber du musst den kopierten Wert dafür von Hand bearbeiten.
          </Item>
        </List>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Du brauchst Farben, die zusammenpassen? Starte mit dem{" "}
          <ToolLink id="color-palette-generator" locale="de">
            Farbpaletten-Generator
          </ToolLink>{" "}
          oder rechne eine Farbe mit dem{" "}
          <ToolLink id="color-converter" locale="de">
            Farbkonverter
          </ToolLink>{" "}
          zwischen HEX, RGB und HSL um. Um eine Karte oder einen Button fertigzustellen, gib ihr mit
          dem{" "}
          <ToolLink id="box-shadow-generator" locale="de">
            Box-Shadow-Generator
          </ToolLink>{" "}
          Tiefe und runde ihre Ecken mit dem{" "}
          <ToolLink id="border-radius-generator" locale="de">
            Border-Radius-Generator
          </ToolLink>{" "}
          ab.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Der Gradient wird als String zusammengesetzt und von deinem Browser in der Vorschau
          angezeigt. Das Tool stellt keine Netzwerkanfrage und speichert nichts; nach dem Neuladen
          der Seite erscheint wieder der Standard-Gradient.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie erstelle ich einen CSS-Gradienten?",
      answer:
        "Wähle Linear oder Radial, stelle bei einem linearen Gradienten den Winkel ein und wähle dann Farben und Positionen der Farb-Stopps. Kopiere das Ergebnis aus CSS-Code, CSS-Eigenschaftswert oder Background Image.",
    },
    {
      question: "Wie viele Farb-Stopps kann ein Gradient hier haben?",
      answer:
        "Zwischen 2 und 5. Farb-Stopp hinzufügen fügt eine zufällige Farbe bei 50 % hinzu, und jeder Stopp lässt sich entfernen, solange es mehr als zwei gibt.",
    },
    {
      question: "In welche Richtung zeigt ein CSS-Gradientenwinkel?",
      answer:
        "0deg zeigt nach oben, und Winkel drehen im Uhrzeigersinn, sodass 90deg von links nach rechts und 180deg von oben nach unten verläuft.",
    },
    {
      question: "Sollte ich für einen Gradienten background oder background-image verwenden?",
      answer:
        "Beides funktioniert. background ist eine Kurzschreibweise, die auch die anderen Background-Eigenschaften wie background-color zurücksetzt. Verwende background-image, wenn du eine Fallback-Farbe oder andere Background-Einstellungen am Element behalten willst.",
    },
    {
      question: "Welche Farbformate kann ich in einen Farb-Stopp eintippen?",
      answer:
        "HEX-Codes in einer der vier CSS-Formen: #rgb, #rgba, #rrggbb oder #rrggbbaa. Andere Werte, etwa Farbnamen oder ein HEX-Code mit fünf Stellen, zeigen einen Fehler, und die Ausgabefelder bleiben leer, bis die Farbe korrigiert ist, sodass du nie einen Gradienten kopierst, den der Browser verwerfen würde.",
    },
  ],
};
