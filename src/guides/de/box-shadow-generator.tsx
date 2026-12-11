import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS-box-shadow-Generator mit geschichteten Schatten",
  features: [
    "Bis zu 5 geschichtete Schatten",
    "Horizontaler und vertikaler Versatz, Weichzeichnung, Ausbreitung, Farbe und Deckkraft pro Schatten",
    "Innenschatten (inset)",
    "Sechs Presets: Dezent, Mittel, Groß, XL, Innen und Umriss",
    "Live-Vorschau auf einer Hintergrundfarbe deiner Wahl",
    "Als CSS oder als Tailwind-Arbitrary-Wert kopieren",
  ],
  body: (
    <>
      <Section title="Einen Box-Shadow gestalten">
        <P>
          Starte mit einem Preset oder mit dem standardmäßigen zweischichtigen Schatten und passe
          dann jeden Schatten unter <strong>Schatten</strong> an. Jeder Schatten hat Regler für
          den Versatz <strong>Horizontal</strong> und <strong>Vertikal</strong> (-50 bis 50px),{" "}
          <strong>Weichzeichnen</strong> (0 bis 100px) und <strong>Ausbreitung</strong> (-50 bis
          50px), einen Farbwähler <strong>Farbe</strong> mit Textfeld, einen Regler{" "}
          <strong>Deckkraft</strong> und eine Checkbox <strong>Innen</strong>.{" "}
          <strong>Schatten hinzufügen</strong> fügt eine weitere Ebene hinzu, bis zu fünf, und{" "}
          <strong>Entfernen</strong> löscht eine, solange mehr als eine übrig ist.
        </P>
        <P>
          Die <strong>Vorschau</strong> zeigt ein weißes abgerundetes Quadrat auf der Farbe aus{" "}
          <strong>Vorschauhintergrund</strong>, sodass du prüfen kannst, wie ein Schatten auf der
          Farbe deiner Seite wirkt. Darunter enthält <strong>CSS-Code</strong> die Deklaration
          und <strong>Tailwind-Arbitrary-Wert</strong> denselben Schatten als Tailwind-Klasse:
        </P>
        <Pre label="Standardschatten">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="Die Presets">
        <P>
          Ein Klick auf ein Preset ersetzt alle aktuellen Schatten. Die Elevation-Presets
          stapeln zwei weiche schwarze Ebenen, eine größere, stärker weichgezeichnete und eine
          engere, was natürlicher wirkt als ein einzelner Schatten.
        </P>
        <Table
          caption="box-shadow-Presets und ihr CSS"
          head={["Preset", "box-shadow-Wert"]}
          rows={[
            ["Dezent", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["Mittel", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["Groß", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["Innen", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["Umriss", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          Umriss hat weder Versatz noch Weichzeichnung, nur Ausbreitung, und zeichnet daher einen
          massiven Ring, der den abgerundeten Ecken des Elements folgt. Das macht ihn zu einem
          gängigen Fokusindikator. Anders als <C>border</C> nimmt ein Schatten keinen Platz im
          Layout ein, sein Hinzufügen verschiebt also nie benachbarte Elemente.
        </P>
      </Section>

      <Section title="So funktionieren box-shadow-Werte">
        <P>
          Die Syntax ist im{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>{" "}
          definiert. Jeder Schatten wird als{" "}
          <C>[inset] offset-x offset-y blur spread color</C> geschrieben, mehrere Schatten werden
          durch Kommas getrennt.
        </P>
        <List>
          <Item>
            <strong>Versätze</strong> schieben den Schatten nach rechts und unten; negative Werte
            schieben ihn nach links und oben.
          </Item>
          <Item>
            <strong>Weichzeichnen</strong> macht die Kante weicher. Der Wert darf nicht negativ
            sein, deshalb endet der Regler bei 0.
          </Item>
          <Item>
            <strong>Ausbreitung</strong> vergrößert den Schatten vor dem Weichzeichnen; eine
            negative Ausbreitung verkleinert ihn, was verhindert, dass ein weicher Schatten an den
            Seiten des Elements sichtbar wird.
          </Item>
          <Item>
            <strong>Innen</strong> zeichnet den Schatten innerhalb des Rahmens, als wäre das
            Element eingedrückt.
          </Item>
          <Item>
            <strong>Die Reihenfolge</strong> zählt: Der erste Schatten in der Liste wird oben
            gezeichnet. Schatten 1 im Tool ist der erste im CSS.
          </Item>
        </List>
        <P>
          Farbe und Deckkraft werden zu einem einzigen <C>rgba()</C>-Wert kombiniert, ein
          schwarzer Schatten mit 10 % Deckkraft wird also zu <C>rgba(0, 0, 0, 0.1)</C>. Ein
          neuer Schatten aus Schatten hinzufügen startet mit{" "}
          <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>.
        </P>
      </Section>

      <Section title="Farbformate">
        <P>
          Das Farbfeld akzeptiert die vier HEX-Formen von CSS, mit oder ohne führendes{" "}
          <C>#</C>: <C>#rgb</C>, <C>#rgba</C>, <C>#rrggbb</C> und <C>#rrggbbaa</C>. Kurzformen
          werden erweitert, sodass <C>#f00</C> beim Preset Umriss{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C> ergibt, genau wie <C>#ff0000</C>. Ein
          Alphawert im Code wird mit dem Regler Deckkraft multipliziert: <C>#ff000080</C> (etwa
          50 % Alpha) bei 50 % Deckkraft ergibt <C>rgba(255, 0, 0, 0.251)</C>.
        </P>
        <P>
          Alles andere, etwa ein Farbname wie <C>red</C> oder ein <C>rgb()</C>-Wert, zeigt eine
          Fehlermeldung unter dem Feld und lässt die Felder CSS-Code und Tailwind leer, bis die
          Farbe korrigiert ist, sodass du nie einen Schatten in der falschen Farbe kopierst.
          Andere Formate wandelst du mit dem{" "}
          <ToolLink id="color-converter" locale="de">Farbkonverter</ToolLink> in HEX um. Das Feld
          Vorschauhintergrund akzeptiert dieselben Formen.
        </P>
      </Section>

      <Section title="Den Tailwind-Wert verwenden">
        <P>
          Tailwind-Klassennamen dürfen keine Leerzeichen enthalten, daher ersetzt das Tool jedes
          Leerzeichen durch einen Unterstrich, und Tailwind verwandelt die Unterstriche beim
          Erzeugen des CSS wieder in Leerzeichen. Das ist die Syntax für{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            beliebige Werte
          </Ext>{" "}
          (arbitrary values), die Klasse funktioniert also, ohne dass du deinem Tailwind-Theme
          einen Schatten hinzufügst. Füge die Klasse unverändert ein: Verwandelst du die
          Unterstriche zurück in Leerzeichen, zerfällt sie in mehrere kaputte Klassen.
        </P>
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Schatten, die schmutzig wirken.</strong> Hohe Deckkraft mit starker
            Weichzeichnung wird zu einem grauen Schleier. Zwei Ebenen mit geringer Deckkraft, wie
            in den Presets, sehen meist sauberer aus als ein einzelner kräftiger Schatten.
          </Item>
          <Item>
            <strong>Abgeschnittene Schatten.</strong> Ein Elternelement mit{" "}
            <C>overflow: hidden</C> schneidet den Teil des Schattens ab, der außerhalb liegt. Gib
            dem Elternelement Padding oder verschiebe den Schatten auf das Elternelement.
          </Item>
          <Item>
            <strong>Schatten auf Text.</strong> <C>box-shadow</C> folgt der Box des Elements,
            nicht seinen Glyphen. Text braucht <C>text-shadow</C>.
          </Item>
        </List>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Schatten folgen <C>border-radius</C>, forme also zuerst die Ecken mit dem{" "}
          <ToolLink id="border-radius-generator" locale="de">Border-Radius-Generator</ToolLink>.
          Kombiniere die Karte mit einem Hintergrund aus dem{" "}
          <ToolLink id="gradient-generator" locale="de">Verlaufsgenerator</ToolLink>, wähle mit
          dem <ToolLink id="color-palette-generator" locale="de">Farbpaletten-Generator</ToolLink>{" "}
          eine Markenfarbe für einen farbigen Ring und räum das fertige Stylesheet mit dem{" "}
          <ToolLink id="css-formatter" locale="de">CSS-Formatierer</ToolLink> auf.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Der Schatten-String wird in deinem Browser erzeugt und angezeigt. Das Tool stellt keine
          Netzwerkanfrage und speichert nichts; ein Neuladen der Seite stellt den
          Standardschatten wieder her.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie füge ich mehr als einen Box-Shadow hinzu?",
      answer:
        "Klicke auf Schatten hinzufügen, um eine weitere Ebene hinzuzufügen, bis zu fünf. Das Tool schreibt sie als einen durch Kommas getrennten box-shadow-Wert, und der erste Schatten in der Liste wird oben gezeichnet.",
    },
    {
      question: "Was bewirkt spread bei box-shadow?",
      answer:
        "Spread (Ausbreitung) vergrößert den Schatten auf allen Seiten, bevor er weichgezeichnet wird, und ein negativer Spread verkleinert ihn. Ohne Versatz und ohne Weichzeichnung zeichnet Spread allein einen massiven Ring, wie beim Preset Umriss.",
    },
    {
      question: "Wie verwende ich den Schatten in Tailwind CSS?",
      answer:
        "Kopiere das Feld Tailwind-Arbitrary-Wert, zum Beispiel shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)] für das Preset Umriss. Die Unterstriche stehen für Leerzeichen, und Tailwind wandelt sie beim Erzeugen des CSS zurück.",
    },
    {
      question: "Welche Farbformate kann ich für einen Schatten eingeben?",
      answer:
        "Jede HEX-Form von CSS: #rgb, #rgba, #rrggbb oder #rrggbbaa, mit oder ohne #. Ein Alphawert im Code wird mit dem Regler Deckkraft multipliziert. Farbnamen und rgb()-Werte zeigen eine Fehlermeldung, und die CSS-Felder bleiben leer, bis du einen HEX-Code eingibst.",
    },
  ],
};
