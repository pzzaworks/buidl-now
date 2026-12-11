import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "Bild-Farbwähler: HEX und RGB aus einem Bild auslesen",
  features: [
    "Auf einen beliebigen Punkt eines Bildes klicken und seine Farbe auslesen",
    "Ausgewählte Farbe als HEX, RGB und HSL",
    "Bis zu 5 dominante Farben extrahieren, ähnliche Töne gruppiert und Transparenz übersprungen",
    "Jeden Wert mit einem Klick kopieren",
    "Bilder bis 5 MB, im Browser gelesen und nie hochgeladen",
  ],
  body: (
    <>
      <Section title="Eine Farbe aus einem Bild auswählen">
        <List ordered>
          <Item>
            Wähle unter <strong>Bild auswählen</strong> einen Screenshot, ein Logo, ein Foto oder
            ein Mockup von deinem Gerät. Jeder Bildtyp, den dein Browser anzeigen kann,
            funktioniert, bis 5 MB.
          </Item>
          <Item>
            Das Bild erscheint unter{" "}
            <strong>Klicke auf das Bild, um eine Farbe auszuwählen</strong>, mit einem
            Fadenkreuz-Cursor. Klicke auf die gewünschte Stelle.
          </Item>
          <Item>
            <strong>Ausgewählte Farbe</strong> zeigt ein Farbfeld und die Farbe als{" "}
            <strong>HEX</strong>, <strong>RGB</strong> und <strong>HSL</strong>, jeweils mit einem
            Kopieren-Button. Klicke erneut irgendwohin, um sie zu ersetzen.
          </Item>
        </List>
        <P>Ein Pixel mit Rot 98, Grün 126 und Blau 234 wird so ausgelesen:</P>
        <Pre label="Ausgewählte Farbe">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          Eine Datei, die kein Bild ist, zeigt <strong>Bitte wähle eine gültige Bilddatei</strong>,
          und eine über dem Limit zeigt <strong>Die Bildgröße muss kleiner als 5 MB sein</strong>.{" "}
          <strong>Zurücksetzen</strong> entfernt das Bild und alle Ergebnisse.
        </P>
      </Section>

      <Section title="Wie der Farbwähler ein Pixel liest">
        <P>
          Das Bild wird in voller Auflösung auf ein verstecktes Canvas gezeichnet, und das Tool
          liest ein Pixel mit der Canvas-API{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>
          . Deine Klickposition wird von der angezeigten Größe auf die echte Bildgröße
          umgerechnet, sodass auch ein großes, auf dem Bildschirm verkleinert dargestelltes Bild
          das Pixel unter deinem Cursor liefert.
        </P>
        <P>
          Es liest genau ein Pixel, ohne Mittelwertbildung. Das ist präzise bei flächigen Farben in
          Logos, UI-Screenshots und Icons, aber in Fotos und JPEG-Dateien unterscheiden sich
          benachbarte Pixel wegen Rauschen und Kompression oft um ein paar Stufen. Klicke ein paar
          Punkte im Bereich an und vergleiche, oder nutze die dominanten Farben weiter unten für
          einen breiteren Überblick.
        </P>
      </Section>

      <Section title="Dominante Farben extrahieren">
        <P>
          Klicke auf <strong>Dominante Farben extrahieren</strong>, um unter{" "}
          <strong>Dominante Farben</strong> bis zu fünf der häufigsten Farben im ganzen Bild
          aufzulisten, die häufigste zuerst. Jeder Eintrag zeigt ein Farbfeld, seine HEX- und
          RGB-Werte und einen Kopieren-Button, der den HEX-Code kopiert.
        </P>
        <P>Wenn du weißt, wie die Liste entsteht, kannst du sie besser lesen:</P>
        <Table
          caption="So werden dominante Farben berechnet"
          head={["Schritt", "Was er für das Ergebnis bedeutet"]}
          rows={[
            [
              "Bei Bildern bis 250.000 Pixel wird jedes Pixel gelesen",
              "Größere Bilder werden auf einem gleichmäßigen Raster gelesen, bei 1000×1000 zum Beispiel jedes 2. Pixel in beide Richtungen, damit das Ergebnis schnell bleibt",
            ],
            [
              "Überwiegend transparente Pixel werden übersprungen",
              <span key="t">
                Pixel mit einem Alpha unter 128 (von 255) werden nicht gezählt, sodass der
                transparente Hintergrund eines Logos nicht als Schwarz auftaucht. Ein Bild ohne
                sichtbare Pixel zeigt{" "}
                <strong>
                  Das Bild hat keine sichtbaren Pixel: Es ist ganz oder fast ganz transparent.
                </strong>
              </span>,
            ],
            [
              "Ähnliche Töne werden gruppiert",
              <span key="e">
                Farben mit einem Abstand von höchstens 24 im RGB-Raum zählen als eine Farbe und
                werden als ihr Mittelwert angezeigt. Rauschen, Anti-Aliasing und JPEG-Artefakte
                spalten eine Farbe daher nicht in Beinahe-Duplikate auf
              </span>,
            ],
          ]}
        />
        <P>
          Ein 10×10-Logo mit 50 transparenten Pixeln, 30 Pixeln <C>#627EEA</C>, 10 Pixeln des
          Anti-Aliasing-Tons <C>#637EEA</C>, 6 Pixeln <C>#FF5733</C> und 4 weißen listet zum
          Beispiel <C>#627EEA</C>, <C>#FF5733</C> und <C>#FFFFFF</C> in dieser Reihenfolge. Die
          beiden Blautöne verschmelzen zu einem Eintrag, und der transparente Bereich bleibt außen
          vor.
        </P>
        <P>
          Weil gruppierte Farben Mittelwerte sind, kann ein Eintrag um ein oder zwei Stufen von
          jedem einzelnen Pixel abweichen. Für exakte Markenfarben nutzt du die dominante Liste, um
          die Hauptkandidaten zu finden, und klickst dann auf den Bereich, um den exakten Wert zu
          lesen. Kann der Browser die Bildpixel nicht lesen, zeigt das Tool{" "}
          <strong>
            Dein Browser konnte die Bildpixel nicht lesen. Versuche es erneut oder nutze einen
            anderen Browser.
          </strong>
        </P>
      </Section>

      <Section title="HEX, RGB und HSL">
        <P>
          Die drei Ausgaben beschreiben dieselbe sRGB-Farbe. HEX schreibt Rot, Grün und Blau als
          jeweils zwei hexadezimale Ziffern, RGB schreibt sie von 0 bis 255, und HSL gibt
          Farbtonwinkel, Sättigung und Helligkeit an, auf ganze Zahlen gerundet. Alle drei lassen
          sich direkt in CSS verwenden; sie sind im{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext> definiert.
          Das Alpha eines ausgewählten Pixels wird nicht angezeigt.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Das Bild wird mit dem FileReader des Browsers geladen und auf einem Canvas in der Seite
          analysiert. Nichts wird hochgeladen und nichts gespeichert, sodass unveröffentlichte
          Designs und Screenshots mit privaten Daten auf deinem Gerät bleiben.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Wandle das ausgewählte HEX mit dem{" "}
            <ToolLink id="color-converter" locale="de">
              Farbkonverter
            </ToolLink>{" "}
            in HSV um oder prüfe ein anderes Format.
          </Item>
          <Item>
            Baue aus einer ausgewählten Grundfarbe mit dem{" "}
            <ToolLink id="color-palette-generator" locale="de">
              Farbpaletten-Generator
            </ToolLink>{" "}
            eine ganze Palette oder mit dem{" "}
            <ToolLink id="gradient-generator" locale="de">
              Verlaufs-Generator
            </ToolLink>{" "}
            einen CSS-Hintergrund.
          </Item>
          <Item>
            Bette das Bild selbst mit{" "}
            <ToolLink id="image-base64" locale="de">
              Bild zu Base64
            </ToolLink>{" "}
            in HTML oder CSS ein.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie bekomme ich den HEX-Code einer Farbe in einem Bild?",
      answer:
        "Wähle das Bild unter Bild auswählen und klicke auf die gewünschte Stelle. Der Bereich Ausgewählte Farbe zeigt ihre HEX-, RGB- und HSL-Werte, jeweils mit einem Kopieren-Button.",
    },
    {
      question: "Wird mein Bild hochgeladen?",
      answer:
        "Nein. Das Bild wird mit dem FileReader des Browsers gelesen und auf einem Canvas in der Seite analysiert. Das Tool stellt keine Netzwerkanfrage und speichert nichts.",
    },
    {
      question: "Warum bekomme ich leicht unterschiedliche Farben, wenn ich benachbarte Punkte anklicke?",
      answer:
        "Der Farbwähler liest genau ein Pixel ohne Mittelwertbildung. Fotos und JPEG-Dateien haben Rauschen und Kompressionsartefakte, daher können sich benachbarte Pixel um ein paar Stufen unterscheiden. Flächige Grafiken wie Logos und UI-Screenshots liefern einheitliche Werte.",
    },
    {
      question: "Zählt ein transparenter Hintergrund als dominante Farbe?",
      answer:
        "Nein. Pixel mit einem Alpha unter 128 von 255 werden übersprungen, sodass der transparente Bereich um ein Logo nicht als Schwarz oder Weiß aufgeführt wird. Nur die sichtbaren Farben werden gezählt.",
    },
  ],
};
