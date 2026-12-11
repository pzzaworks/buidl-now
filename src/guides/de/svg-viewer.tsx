import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "SVG-Viewer: SVG-Code online in der Vorschau ansehen",
  features: [
    "Live-Vorschau von eingefügtem SVG-Markup",
    "Einstellbare Breite und Höhe der Vorschau",
    "Codeansicht mit Syntaxhervorhebung und Zeilennummern",
    "Code-Länge in Zeichen und Dateigröße in KB",
    "Sichere Vorschau: SVG wird als Bild angezeigt, Skripte laufen also nicht",
    "Beispiel-SVG zum Einstieg",
  ],
  body: (
    <>
      <Section title="SVG-Code in der Vorschau ansehen">
        <P>
          Füge SVG-Markup in <strong>SVG-Code</strong> ein. Sobald der Text ein{" "}
          <C>{"<svg"}</C>-Tag enthält, zeigt das Tool:
        </P>
        <List>
          <Item>
            <strong>SVG-Vorschau</strong>: die Zeichnung, skaliert auf die Box, die durch{" "}
            <strong>Vorschaubreite (px)</strong> und <strong>Vorschauhöhe (px)</strong>{" "}
            festgelegt ist (standardmäßig 300 mal 300), unter Beibehaltung des
            Seitenverhältnisses;
          </Item>
          <Item>
            eine Kopie des Codes mit Syntaxhervorhebung, Zeilennummern und einem Kopier-Button;
          </Item>
          <Item>
            <strong>Code-Länge</strong> in Zeichen und <strong>Dateigröße</strong> in KB, gemessen
            in UTF-8-Bytes.
          </Item>
        </List>
        <P>
          <strong>Beispiel-SVG laden</strong> füllt ein kleines Smiley-Gesicht ein, mit dem du das
          Tool ausprobieren kannst: 351 Zeichen, angezeigt als 0.34 KB.{" "}
          <strong>Zurücksetzen</strong> leert den Code und setzt die Vorschaugröße wieder auf 300
          mal 300.
        </P>
        <P>
          Enthält das Feld nur Leerzeichen, bittet dich das Tool, SVG-Code einzugeben. Ohne{" "}
          <C>{"<svg>"}</C>-Tag zeigt es statt einer Vorschau{" "}
          <strong>Ungültiges SVG: Muss ein &lt;svg&gt;-Tag enthalten</strong>. SVG ist XML, und
          dort wird bei Tag-Namen zwischen Groß- und Kleinschreibung unterschieden, daher würde ein
          großgeschriebenes <C>{"<SVG>"}</C> oder <C>{"<Svg>"}</C> nicht gezeichnet: In diesen
          Fällen meldet das Tool{" "}
          <strong>
            Ungültiges SVG: Bei Tag-Namen wird Groß- und Kleinschreibung unterschieden, schreibe
            &lt;svg&gt; also klein
          </strong>
          .
        </P>
      </Section>

      <Section title="Warum die Vorschau ein Bild ist">
        <P>
          Die Vorschau wird so gezeichnet, wie ein <C>{"<img>"}</C>-Tag eine SVG-Datei zeichnet,
          nicht indem das Markup in die Seite eingefügt wird. Browser wenden auf SVG, das als Bild
          verwendet wird, strenge Regeln an:
        </P>
        <List>
          <Item>
            <C>{"<script>"}</C>-Elemente und Event-Handler wie <C>onload</C> laufen nicht, eine
            eingefügte Datei kann also innerhalb dieser Website nichts ausführen.
          </Item>
          <Item>
            Externe Ressourcen werden nicht geladen: Bilder, Schriften und Stylesheets, die per URL
            referenziert werden, bleiben leer. Bette sie als Data-URLs ein, wenn sie angezeigt
            werden müssen.
          </Item>
          <Item>
            Animationen, die in SMIL oder CSS innerhalb der Datei geschrieben sind, laufen
            trotzdem.
          </Item>
        </List>
        <P>
          Deshalb kannst du hier SVG-Dateien aus unbekannten Quellen gefahrlos öffnen. Es bedeutet
          auch, dass die Vorschau dem entspricht, wie die Datei auf einer Webseite über{" "}
          <C>{"<img>"}</C> oder ein CSS-<C>background-image</C> aussehen wird. Hat das SVG kein{" "}
          <C>xmlns</C>-Attribut, das Inline-SVG in HTML nicht braucht, fügt das Tool für die
          Vorschau <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C> hinzu, damit der Browser es
          trotzdem als SVG lesen kann. Dein Code wird nicht verändert.
        </P>
      </Section>

      <Section title="Wenn die Vorschau leer bleibt oder falsch aussieht">
        <List>
          <Item>
            <strong>Kaputtes XML.</strong> Das Tool prüft nur auf das <C>{"<svg"}</C>-Tag; es
            parst das Markup nicht. Ein nicht geschlossenes Tag, ein nicht escaptes{" "}
            <C>&amp;</C> oder ein verirrtes Anführungszeichen sorgt dafür, dass das ganze Bild
            nicht gezeichnet wird.
          </Item>
          <Item>
            <strong>Keine viewBox.</strong> Ohne <C>viewBox</C> kann ein SVG seinen Inhalt nicht
            auf die Vorschaubox skalieren, daher erscheint die Zeichnung in ihrer eigenen Größe
            oder wird abgeschnitten. Füge eine <C>viewBox</C> hinzu, die zum Koordinatensystem
            passt, zum Beispiel <C>viewBox=&quot;0 0 24 24&quot;</C> für ein 24-Pixel-Icon.
          </Item>
          <Item>
            <strong>Zeichnen außerhalb der viewBox.</strong> Formen, deren Koordinaten außerhalb
            der <C>viewBox</C> liegen, werden abgeschnitten.
          </Item>
          <Item>
            <strong>Füllungen mit currentColor.</strong> Icons, die{" "}
            <C>fill=&quot;currentColor&quot;</C> verwenden, übernehmen ihre Farbe vom umgebenden
            Text, und ein Bild hat keinen, daher werden sie schwarz dargestellt.
          </Item>
        </List>
        <Pre label="Ein minimales, gültiges SVG">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          Die Elemente und Attribute sind in der{" "}
          <Ext href="https://www.w3.org/TR/SVG2/">SVG-2-Spezifikation</Ext> definiert; die{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            viewBox-Referenz auf MDN
          </Ext>{" "}
          erklärt das Koordinatensystem.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Die Vorschau wird in deinem Browser aus einer Data-URL erzeugt. Das SVG wird weder
          hochgeladen noch gespeichert und hat keinen Teilen-Link, interne Icons und
          unveröffentlichte Grafiken bleiben also auf deinem Rechner.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="image-base64" locale="de">Bild zu Base64</ToolLink>, um eine Bilddatei
            in eine Data-URL umzuwandeln.
          </Item>
          <Item>
            <ToolLink id="favicon-generator" locale="de">Favicon-Generator</ToolLink>, um
            Website-Icons zu erstellen.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="de">XML-Formatter</ToolLink>, um SVG-Markup
            einzurücken und zu prüfen, ob es wohlgeformt ist.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="de">Farbkonverter</ToolLink> für Füll- und
            Strichfarben.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie sehe ich SVG-Code in der Vorschau an?",
      answer:
        "Füge das SVG-Markup in das Feld SVG-Code ein. Die Vorschau erscheint, sobald der Text ein <svg>-Tag enthält, zusammen mit einer hervorgehobenen Kopie des Codes und seiner Größe.",
    },
    {
      question: "Ist es sicher, hier ein SVG aus einer unbekannten Quelle zu öffnen?",
      answer:
        "Ja. Die Vorschau wird als Bild gerendert, und Browser führen in SVG-Bildern weder Skripte noch Event-Handler aus und laden keine externen Ressourcen. Die Datei wird außerdem nirgendwohin hochgeladen.",
    },
    {
      question: "Warum wird mein SVG nicht angezeigt?",
      answer:
        "Häufige Ursachen sind fehlerhaftes XML, etwa ein nicht geschlossenes Tag oder ein nicht escaptes kaufmännisches Und, ein fehlendes <svg>-Tag oder eine fehlende viewBox, ohne die sich die Zeichnung nicht auf die Vorschaubox skalieren lässt.",
    },
    {
      question: "Warum wird mein Icon schwarz dargestellt?",
      answer:
        "Wahrscheinlich verwendet es fill=\"currentColor\", das seine Farbe vom umgebenden Text übernimmt. Ein als Bild angezeigtes SVG hat keine umgebende Textfarbe, daher fällt es auf Schwarz zurück.",
    },
  ],
};
