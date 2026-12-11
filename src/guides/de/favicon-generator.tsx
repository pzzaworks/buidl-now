import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Favicon-Generator: Text- und Emoji-Favicons als PNG",
  features: [
    "Favicons aus einem oder zwei Buchstaben oder einem Emoji",
    "Presets für Buchstaben, Emojis und Farben",
    "Eigene Hintergrund- und Textfarbe, Schriftfamilie, Schriftgröße und Eckenradius",
    "Vorschau in 64, 32 und 16 Pixeln und in einem Browser-Tab",
    "PNG-Downloads in 16, 32, 48, 64, 128, 180, 192 und 512 Pixeln",
    "Base64-Data-URL des 128-px-Icons und ein Link-Tag zum direkten Einfügen",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Ein Favicon aus Text oder einem Emoji erstellen">
        <P>
          Tippe ein oder zwei Zeichen in <strong>Text oder Emoji</strong> oder wähle eines der{" "}
          <strong>Buchstaben-Presets</strong> (B, A, X, N, S, D) oder <strong>Emoji-Presets</strong>.
          Ein Farbfeld unter <strong>Farb-Presets</strong> setzt Hintergrund- und Textfarbe
          zusammen; <strong>Hintergrundfarbe</strong> und <strong>Textfarbe</strong> setzen sie
          einzeln, per Farbwähler oder HEX-Code. Wähle dann eine <strong>Schriftfamilie</strong>,
          eine <strong>Schriftgröße</strong> und einen <strong>Border Radius</strong> für die
          Ecken.
        </P>
        <P>
          Die <strong>Vorschau</strong> zeigt das Icon in 64, 32 und 16 Pixeln neben einem
          nachgebauten Browser-Tab, und genau dort merkst du, ob zwei Buchstaben bei 16 px noch
          lesbar sind. Unter <strong>Herunterladen</strong> speichert jeder Größen-Button ein PNG,
          das nach seiner Größe benannt ist, etwa <C>favicon-32x32.png</C>.
        </P>
      </Section>

      <Section title="Wie das Icon gezeichnet wird">
        <P>
          Das Tool zeichnet das Icon mit der{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">Canvas</Ext>-API des
          Browsers: ein abgerundetes Quadrat in der Hintergrundfarbe, darauf zentriert der Text. Die
          Vorschau und die <strong>Base64-Data-URL</strong> stammen von einem Canvas mit 128 x 128
          Pixeln. Jeder Download-Button zeichnet das Icon in seiner eigenen Größe neu, statt die
          Vorschau zu skalieren, sodass auch ein 512-px-Icon scharf bleibt.
        </P>
        <Table
          caption="Favicon-Einstellungen und wie sie skalieren"
          head={["Einstellung", "Bereich", "Wirkung"]}
          rows={[
            [
              "Schriftgröße",
              "24 bis 96 px",
              "Gemessen auf dem 128-px-Canvas und mit dem Icon skaliert: Aus 64 px werden im 32x32-Download 16 px",
            ],
            [
              "Border Radius",
              "0 bis 100 %",
              "Ein Anteil der halben Icon-Breite: 20 % ergeben bei 128 px Ecken von 12,8 px und bei 32 px von 3,2 px",
            ],
          ]}
        />
        <P>
          Bei 100 % treffen sich die Ecken in der Mitte jeder Seite, und das Icon ist fast, aber
          nicht ganz ein Kreis, weil die Ecken als Kurven und nicht als Kreisbögen gezeichnet
          werden. Die abgerundeten Ecken sind im PNG transparent.
        </P>
      </Section>

      <Section title="Welche Größen du herunterladen solltest">
        <Table
          caption="Gängige Favicon-Größen und ihre Verwendung"
          head={["Größe", "Typische Verwendung"]}
          rows={[
            ["16x16, 32x32, 48x48", "Browser-Tabs, Lesezeichen und Adressleiste, bei normaler und hoher Pixeldichte"],
            ["180x180", "Apple Touch Icon für iOS-Homescreens"],
            ["192x192, 512x512", "Icons im Manifest einer Web-App, für Android und installierte Web-Apps"],
            ["64x64, 128x128", "Größere Verwendung auf der Seite oder als Quelle für andere Tools"],
          ]}
        />
        <P>
          Browser wählen ein Icon aus den <C>link</C>-Elementen im Head deiner Seite. Das{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            rel=&quot;icon&quot; des HTML-Standards
          </Ext>{" "}
          erlaubt es, mehrere Größen aufzuführen, und das{" "}
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">Web-App-Manifest</Ext> hat
          seine eigene Icon-Liste. Mit den heruntergeladenen Dateien im Root deiner Website sieht ein
          typischer Head so aus:
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS rundet Homescreen-Icons selbst ab, setz Border Radius vor dem Herunterladen der
          180x180-Datei also auf 0. Das Tool erzeugt nur PNG; es erstellt keine <C>.ico</C>-Datei,
          kein SVG-Icon und keine Manifest-Datei.
        </P>
      </Section>

      <Section title="Die Felder für Link-Tag und Data-URL">
        <P>
          Das Feld <strong>HTML-Link-Tag</strong> enthält ein vollständiges Tag mit der ganzen
          Data-URL, in der Form{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>. Kopiere es
          in den Head deiner Seite, und das Icon funktioniert ganz ohne Datei. Das Feld{" "}
          <strong>Base64-Data-URL</strong> enthält dieselbe Data-URL allein.
        </P>
        <P>
          Eine Data-URL bettet das 128-px-PNG in dein HTML ein, das Icon braucht also keine
          zusätzliche Anfrage. Der Preis ist eine längere HTML-Datei, die Browser nicht getrennt
          cachen können, was für Prototypen und interne Tools in Ordnung ist, für eine öffentliche
          Website aber meist schlechter als eine Datei. Um ein vorhandenes Bild in eine Data-URL
          umzuwandeln, nutze den{" "}
          <ToolLink id="image-base64" locale="de">Bild-zu-Base64-Konverter</ToolLink>.
        </P>
      </Section>

      <Section title="Häufige Stolperfallen">
        <List>
          <Item>
            <strong>Emojis sehen auf anderen Systemen anders aus.</strong> Das Emoji wird mit der
            Emoji-Schrift deines Betriebssystems gezeichnet, das heruntergeladene PNG zeigt also
            das Apple-, Windows- oder Google-Design des Emojis, das du siehst. Alle Besucher deiner
            Website sehen dann genau dieses Bild.
          </Item>
          <Item>
            <strong>Schriften müssen installiert sein.</strong> Der Canvas kann nur Schriften auf
            deinem Gerät verwenden. Fehlt eine der aufgeführten Schriften, weicht der Browser ohne
            Warnung auf eine andere aus, prüf also die Vorschau vor dem Herunterladen.
          </Item>
          <Item>
            <strong>Höchstens zwei Zeichen.</strong> Das Feld behält zwei Zeichen, so wie du sie
            siehst. Ein Emoji aus mehreren Codepunkten, etwa eine Flagge, eine Hautton-Variante
            oder ein Familien-Emoji, zählt als eines, du kannst also zwei davon oder einen
            Buchstaben und ein Emoji kombinieren. Tippst oder fügst du mehr ein, bleiben nur die
            ersten zwei.
          </Item>
          <Item>
            <strong>Wenig Kontrast bei 16 px.</strong> Dünne Schriften und ähnliche Farben
            verschwimmen in einem Tab. Fette Buchstaben und stark kontrastierende Farben halten
            sich bei kleinen Größen am besten.
          </Item>
        </List>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Wähle Markenfarben mit dem{" "}
          <ToolLink id="color-palette-generator" locale="de">Farbpaletten-Generator</ToolLink> oder
          rechne einen Farbcode mit dem{" "}
          <ToolLink id="color-converter" locale="de">Farbkonverter</ToolLink> um. Ist dein Logo ein
          SVG, sieh es dir zuerst im <ToolLink id="svg-viewer" locale="de">SVG-Viewer</ToolLink>{" "}
          an.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Das Icon wird auf einem Canvas in deinem Browser gezeichnet, und die Downloads entstehen
          lokal aus diesem Canvas. Das Tool stellt keine Netzwerkanfrage und lädt nichts hoch.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie erstelle ich ein Favicon aus einem Buchstaben oder Emoji?",
      answer:
        "Tippe bis zu zwei Zeichen in „Text oder Emoji“ oder wähle ein Buchstaben- oder Emoji-Preset und dann Farben, Schrift, Schriftgröße und Border Radius. Flaggen, Hautton-Varianten und andere mehrteilige Emojis zählen als ein Zeichen. Lade die benötigten Größen als PNG-Dateien herunter.",
    },
    {
      question: "Welche Favicon-Größen brauche ich?",
      answer:
        "Meist 16x16 und 32x32 für Browser-Tabs, 180x180 für das Apple Touch Icon sowie 192x192 und 512x512 für ein Web-App-Manifest. Das Tool lädt all diese Größen als PNG-Dateien herunter.",
    },
    {
      question: "Kann ich das HTML-Link-Tag direkt kopieren?",
      answer:
        "Ja. Das Feld „HTML-Link-Tag“ enthält die vollständige Data-URL des 128-px-Icons, du kannst das Tag also unverändert in den Head deiner Seite einfügen. Für eine öffentliche Website ist es meist besser, auf heruntergeladene PNG-Dateien zu verlinken, weil Browser sie cachen können.",
    },
    {
      question: "Erstellt der Favicon-Generator eine .ico-Datei?",
      answer:
        "Nein. Er erstellt nur PNG-Dateien. Alle aktuellen Browser akzeptieren PNG-Favicons über ein Tag link rel=\"icon\".",
    },
    {
      question: "Wird mein Favicon irgendwo hochgeladen?",
      answer:
        "Nein. Das Icon wird auf einem Canvas in deinem Browser gezeichnet, und die PNG-Dateien entstehen auf deinem Gerät.",
    },
  ],
};
