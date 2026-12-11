import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Slug-Generator: aus einem Titel einen URL-Slug machen",
  features: [
    "URL-freundlicher Slug, der beim Tippen erzeugt wird",
    "Bindestrich oder Unterstrich als Trennzeichen",
    "Optionale Umwandlung in Kleinbuchstaben",
    "Transliteration lateinischer Buchstaben mit Akzent (é zu e, ő zu o, İ zu I, ß zu ss, ł zu l)",
    "Satzzeichen und Symbole werden entfernt, wiederholte Trennzeichen zusammengefasst",
    "Slug mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="Einen Slug generieren">
        <P>
          Tippe oder füge einen Titel in <strong>Texteingabe</strong> ein. Der Slug erscheint beim
          Tippen in <strong>Generierter Slug</strong>, mit einem Kopier-Button; es gibt keinen
          Button, den du drücken musst. Aus <C>Hello World!</C> wird <C>hello-world</C>.
        </P>
        <P>Drei Optionen verändern das Ergebnis, und der Slug aktualisiert sich, sobald du eine davon änderst:</P>
        <List>
          <Item>
            <strong>In Kleinbuchstaben umwandeln</strong> (standardmäßig an). Schalte es aus, um
            die ursprünglichen Großbuchstaben zu behalten: <C>Hello-World</C>.
          </Item>
          <Item>
            <strong>Sonderzeichen transliterieren</strong> (standardmäßig an). Ersetzt lateinische
            Buchstaben mit Akzent durch einfache, bevor irgendetwas anderes passiert.
          </Item>
          <Item>
            <strong>Trennzeichen</strong>: <strong>Bindestrich (-)</strong> oder{" "}
            <strong>Unterstrich (_)</strong>. Mit Unterstrich wird aus <C>Hello World!</C>{" "}
            <C>hello_world</C>.
          </Item>
        </List>
        <P>
          <strong>Zurücksetzen</strong> leert den Text und lässt deine Optionen, wie sie sind.
        </P>
      </Section>

      <Section title="Wie der Slug gebildet wird">
        <List ordered>
          <Item>
            Buchstaben mit Akzent werden transliteriert, wenn diese Option an ist: <C>é</C> zu{" "}
            <C>e</C>, <C>ş</C> zu <C>s</C>, <C>İ</C> zu <C>I</C>, <C>ß</C> zu <C>ss</C>, <C>æ</C>{" "}
            zu <C>ae</C>, <C>ł</C> zu <C>l</C>. Großbuchstaben bleiben Großbuchstaben.
          </Item>
          <Item>Der Text wird in Kleinbuchstaben umgewandelt, wenn diese Option an ist.</Item>
          <Item>
            Jedes Zeichen, das kein ASCII-Buchstabe, keine Ziffer, kein Unterstrich, kein
            Bindestrich und kein Leerzeichen ist, wird gelöscht. Apostrophe verschwinden, ohne eine
            Lücke zu hinterlassen, daher wird aus <C>Don&apos;t</C> <C>dont</C>.
          </Item>
          <Item>
            Jede Folge von Leerzeichen, Bindestrichen und Unterstrichen wird zu einem Trennzeichen,
            und Trennzeichen am Anfang und Ende werden entfernt.
          </Item>
        </List>
        <Table
          caption="Beispiel-Slugs mit den Standardoptionen"
          head={["Eingabe", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="Akzente, andere Schriften und Symbole">
        <P>
          Die Transliteration wendet zuerst die kanonische Unicode-Zerlegung (
          <Ext href="https://unicode.org/reports/tr15/">NFD</Ext>) an, die einen Buchstaben wie{" "}
          <C>é</C>, <C>ő</C> oder <C>İ</C> in seinen Grundbuchstaben und seine Akzentzeichen
          zerlegt, und verwirft dann die Zeichen. Das deckt jeden lateinischen Buchstaben mit
          Akzent ab, den Unicode zerlegen kann, in jeder Sprache: Aus <C>Szőlő és bor</C> wird{" "}
          <C>szolo-es-bor</C>. Buchstaben ohne Zerlegung kommen aus einer kleinen Tabelle:{" "}
          <C>æ</C>, <C>œ</C>, <C>ß</C>, <C>ð</C>, <C>đ</C>, <C>þ</C>, <C>ø</C>, <C>ł</C>,{" "}
          <C>ı</C> und ein paar seltenere, daher wird aus <C>Đorđe Łódź</C> <C>dorde-lodz</C>.
          Jeder Buchstabe wird auf eine einzige einfache Form abgebildet, daher verlieren deutsche
          Umlaute ihre Punkte, statt ein <C>e</C> zu bekommen: Aus <C>Ärger über Straße</C> wird{" "}
          <C>arger-uber-strasse</C>, nicht <C>aerger-ueber-strasse</C>.
        </P>
        <P>Ein paar Ergebnisse, die man leicht übersieht:</P>
        <List>
          <Item>
            <strong>Großbuchstaben überstehen die Transliteration.</strong> Ist{" "}
            <strong>In Kleinbuchstaben umwandeln</strong> aus, wird aus{" "}
            <C>İstanbul&apos;da Şehir Gezisi</C> <C>Istanbulda-Sehir-Gezisi</C> und aus{" "}
            <C>Ærø Øl Straße</C> <C>Aero-Ol-Strasse</C>.
          </Item>
          <Item>
            <strong>Nicht-lateinische Schriften verschwinden komplett.</strong> Kyrillisch,
            Griechisch, Arabisch, Chinesisch und andere Schriften werden nicht transliteriert,
            daher bleibt von <C>Привет мир</C> nichts übrig, und es wird kein Slug angezeigt.
            Schreib für solche Seiten einen lateinischen Titel oder behalte die Originalschrift
            und lass den Browser sie prozentkodieren.
          </Item>
          <Item>
            <strong>Symbole tragen keine Bedeutung.</strong> <C>C++</C> und <C>C#</C> werden
            beide zu <C>c</C>, und <C>&amp;</C> wird entfernt statt ausgeschrieben. Schreib{" "}
            <C>and</C>, <C>plus</C> oder <C>sharp</C> in den Titel, wenn der Unterschied wichtig
            ist.
          </Item>
          <Item>
            <strong>Ohne Transliteration werden Buchstaben mit Akzent gelöscht.</strong>{" "}
            <C>Crème Brûlée &amp; Café</C> ergibt dann <C>crme-brle-caf</C>, lass die Option also
            an, außer deine Eingabe ist reines ASCII.
          </Item>
        </List>
      </Section>

      <Section title="Bindestriche oder Unterstriche?">
        <P>
          Nimm für URLs Bindestriche. Googles{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            Richtlinien zur URL-Struktur
          </Ext>{" "}
          empfehlen Bindestriche statt Unterstrichen zum Trennen von Wörtern, und die meisten
          Blogs, CMS und Frameworks erzeugen Slugs mit Bindestrichen. Unterstriche sind praktisch
          für Bezeichner, die keine URLs sind, etwa Dateinamen, Datenbank-Keys oder Namen im Stil
          von Umgebungsvariablen.
        </P>
        <P>
          Beide Trennzeichen gehören zu den nicht reservierten Zeichen von{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, zusammen
          mit ASCII-Buchstaben, Ziffern, dem Punkt und der Tilde. Weil ein Slug aus diesem Tool
          nur diese Zeichen enthält, muss er nie prozentkodiert werden und liest sich in der
          Adressleiste, in Logs und in Links gleich.
        </P>
        <P>
          Das Tool kürzt Slugs nicht und entfernt keine Wörter wie <C>a</C> oder <C>the</C>, ein
          langer Titel ergibt also einen langen Slug. Kürze den Titel oder bearbeite den Slug von
          Hand, wenn du eine kompakte URL willst.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Der Slug wird beim Tippen in deinem Browser berechnet. Nichts wird an einen Server
          gesendet oder gespeichert.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="case-converter" locale="de">Zwischen camelCase, snake_case und kebab-case umwandeln</ToolLink>{" "}
            für Bezeichner im Code.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="de">Text URL-kodieren</ToolLink>, wenn du Zeichen
            behalten musst, die ein Slug verwerfen würde.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="de">Einen internationalisierten Domainnamen umwandeln</ToolLink>{" "}
            in seine <C>xn--</C>-Form.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="de">Leerzeichen bereinigen</ToolLink> im
            Ausgangstext.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was ist ein URL-Slug?",
      answer:
        "Ein Slug ist der lesbare Teil einer URL, der eine Seite benennt, etwa hello-world in example.com/blog/hello-world. Er enthält normalerweise nur Kleinbuchstaben, Ziffern und Bindestriche.",
    },
    {
      question: "Sollten Slugs Bindestriche oder Unterstriche verwenden?",
      answer:
        "Bindestriche. Google empfiehlt Bindestriche statt Unterstrichen, um Wörter in URLs zu trennen. Dieses Tool verwendet standardmäßig einen Bindestrich und bietet eine Unterstrich-Option für Bezeichner, die keine URLs sind.",
    },
    {
      question: "Wie werden Zeichen mit Akzent behandelt?",
      answer:
        "Ist Sonderzeichen transliterieren an, werden Akzente über die Unicode-Zerlegung entfernt, sodass é zu e, ő zu o und İ zu I wird, und Buchstaben ohne Zerlegung kommen aus einer kleinen Tabelle, zum Beispiel wird ß zu ss und ł zu l. Nicht-lateinische Schriften werden entfernt.",
    },
    {
      question: "Warum ist mein Slug leer?",
      answer:
        "Alles, was kein ASCII-Buchstabe, keine Ziffer, kein Leerzeichen, kein Bindestrich und kein Unterstrich ist, wird entfernt. Ein Titel, der nur in Kyrillisch, Chinesisch oder einer anderen nicht-lateinischen Schrift oder nur aus Symbolen besteht, hinterlässt nichts.",
    },
  ],
};
