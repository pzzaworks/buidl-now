import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Bild zu Base64: ein Bild in eine Data-URL umwandeln",
  features: [
    "PNG-, JPG-, GIF-, SVG-, WebP- und andere Bilddateien in eine Base64-Data-URL umwandeln",
    "Bildvorschau",
    "Original- und kodierte Größe nebeneinander",
    "Data-URL mit einem Klick kopieren",
    "Dateien bis 5 MB",
    "Die Datei wird in deinem Browser gelesen, nie hochgeladen",
  ],
  body: (
    <>
      <Section title="Ein Bild in Base64 umwandeln">
        <P>
          Wähle unter <strong>Bild auswählen</strong> eine Datei von deinem Gerät. Das Tool liest
          sie sofort ein und zeigt eine <strong>Bildvorschau</strong>, die{" "}
          <strong>Originalgröße</strong> der Datei, die <strong>Kodierte Größe</strong> des
          Ergebnisses und die vollständige <strong>Base64-Data-URL</strong> mit einem
          Kopieren-Button. <strong>Zurücksetzen</strong> leert alles, damit du eine andere Datei
          wählen kannst.
        </P>
        <P>
          Die Dateiauswahl akzeptiert jeden Bildtyp, den dein Browser erkennt, darunter PNG, JPEG,
          GIF, SVG und WebP, bis 5 MB. Eine Datei, die kein Bild ist, zeigt{" "}
          <strong>Bitte wähle eine gültige Bilddatei</strong>, und eine größere zeigt{" "}
          <strong>Die Bildgröße muss kleiner als 5 MB sein</strong>.
        </P>
        <P>Ein 70 Byte großes PNG mit 1×1 Pixel ergibt diese 118 Zeichen lange Data-URL:</P>
        <Pre label="Base64-Data-URL">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="Was eine Data-URL ist">
        <P>
          Eine Data-URL trägt eine Datei in der URL selbst, statt auf sie zu verweisen. Das Format
          ist in <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext> definiert:
        </P>
        <Pre label="Aufbau einer Data-URL">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          Der Medientyp stammt aus der Datei, die der Browser gelesen hat, etwa <C>image/png</C>,{" "}
          <C>image/jpeg</C> oder <C>image/svg+xml</C>. Die Daten sind die Bytes der Datei in
          Standard-Base64 nach <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>:
          Je 3 Bytes werden zu 4 Zeichen aus <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> und{" "}
          <C>/</C>, mit <C>=</C>-Padding am Ende. Die Ausgabe stammt von{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>{" "}
          des Browsers, die Bytes werden also exakt so kodiert, wie sie sind; das Bild wird weder
          skaliert noch neu komprimiert.
        </P>
      </Section>

      <Section title="Wie viel größer das kodierte Bild wird">
        <P>
          Base64 macht Daten etwa ein Drittel größer, weil aus 3 Bytes 4 Zeichen werden. Die{" "}
          <strong>Kodierte Größe</strong> zählt die Zeichen der gesamten Data-URL, einschließlich
          des Präfixes <C>data:image/png;base64,</C>. Größen rechnen mit 1024 Bytes pro KB.
        </P>
        <Table
          caption="Original- und kodierte Größen"
          head={["Datei", "Originalgröße", "Kodierte Größe", "Zuwachs im Hinweis"]}
          rows={[
            ["1×1-PNG", "70 Bytes", "118 Bytes", "69%"],
            ["Kleines SVG-Icon", "110 Bytes", "174 Bytes", "58%"],
            ["PNG mit 30.000 Bytes", "29.3 KB", "39.08 KB", "33%"],
          ]}
        />
        <P>
          Unter der Data-URL nennt ein Hinweis den Zuwachs für deine Datei, zum Beispiel{" "}
          <strong>
            Hinweis: Die Data-URL ist 33 % größer als die Originaldatei. Base64 vergrößert jede
            Datei um etwa 33 %, verweise bei großen Bildern daher besser direkt auf die Datei.
          </strong>{" "}
          Bei sehr kleinen Dateien ist der Wert höher, weil das Präfix{" "}
          <C>data:image/png;base64,</C> und das Padding einen großen Anteil am Ergebnis haben.
        </P>
      </Section>

      <Section title="Wann sich ein Inline-Bild lohnt">
        <P>
          Inlining spart eine HTTP-Anfrage und hält eine Datei in sich geschlossen. Füge die URL
          überall dort ein, wo eine URL erwartet wird:
        </P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>Gut geeignet:</strong> kleine Icons und Platzhalter, Bilder in HTML-E-Mails
            oder Berichten aus einer einzigen Datei, Test-Fixtures und On-Chain-NFT-Metadaten, bei
            denen das Feld <C>image</C> oft eine <C>data:image/svg+xml;base64,</C>-URL enthält.
          </Item>
          <Item>
            <strong>Schlecht geeignet:</strong> große Fotos und Bilder, die auf vielen Seiten
            verwendet werden. Ein Inline-Bild lässt sich nicht separat cachen, wird mit jeder Seite
            oder jedem Stylesheet, das es enthält, erneut heruntergeladen und vergrößert das zu
            parsende HTML oder CSS.
          </Item>
          <Item>
            <strong>SVG:</strong> Das Tool kodiert SVG wie jede andere Datei in Base64. SVG ist
            Text, daher kannst du es für CSS stattdessen auch URL-kodieren, was oft kleiner ist.
          </Item>
        </List>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Die Datei wird mit der FileReader-API des Browsers gelesen und verlässt nie dein Gerät:
          Das Tool lädt nichts hoch, stellt keine Netzwerkanfrage und speichert nichts. Damit
          eignet es sich auch für Screenshots und unveröffentlichte Designs, sofern du dem Gerät
          vertraust, an dem du sitzt.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Kodiere oder dekodiere Base64-Text mit{" "}
            <ToolLink id="base64-text" locale="de">
              Base64 zu Text
            </ToolLink>
            .
          </Item>
          <Item>
            Zeige SVG-Markup mit dem{" "}
            <ToolLink id="svg-viewer" locale="de">
              SVG-Viewer
            </ToolLink>{" "}
            an und untersuche es, oder erstelle Icon-Größen mit dem{" "}
            <ToolLink id="favicon-generator" locale="de">
              Favicon-Generator
            </ToolLink>
            .
          </Item>
          <Item>
            Setze die Data-URL in das Feld <C>image</C> deiner NFT-Metadaten, mache aus den
            Metadaten mit dem{" "}
            <ToolLink id="token-uri-generator" locale="de">
              Token-URI-Generator
            </ToolLink>{" "}
            eine Token-URI und prüfe sie mit dem{" "}
            <ToolLink id="nft-metadata-validator" locale="de">
              NFT-Metadaten-Validator
            </ToolLink>
            , der <C>data:</C>-Bild-URLs akzeptiert.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich ein Bild in Base64 um?",
      answer:
        "Wähle die Datei unter Bild auswählen. Das Tool liest sie in deinem Browser ein und zeigt die Base64-Data-URL zum Kopieren, zusammen mit einer Vorschau sowie der Original- und der kodierten Größe.",
    },
    {
      question: "Wird mein Bild auf einen Server hochgeladen?",
      answer:
        "Nein. Das Bild wird mit der FileReader-API des Browsers gelesen und auf deinem Gerät kodiert. Das Tool stellt keine Netzwerkanfrage und speichert die Datei nicht.",
    },
    {
      question: "Warum ist die Base64-Version größer als das Bild?",
      answer:
        "Base64 macht aus je 3 Bytes 4 Textzeichen, die Daten wachsen also um etwa ein Drittel, plus das Präfix data:image/...;base64,. Eine Datei mit 30.000 Bytes wird zu einer Data-URL mit 40.022 Zeichen.",
    },
    {
      question: "Wie verwende ich ein Base64-Bild in HTML oder CSS?",
      answer:
        "Verwende die ganze Data-URL überall dort, wo eine URL hingehört: als src eines img-Tags oder innerhalb von url(\"...\") in einem CSS-background-image. Beschränke dich auf kleine Bilder, denn Inline-Bilder lassen sich nicht separat cachen.",
    },
  ],
};
