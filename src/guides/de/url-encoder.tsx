import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "URL-Encoder und -Decoder (Prozentkodierung)",
  features: [
    "Text für die Verwendung in einer URL-Komponente prozentkodieren",
    "Prozentkodierten Text zurück in lesbare Zeichen dekodieren",
    "UTF-8-Kodierung für Akzentbuchstaben, CJK-Zeichen und Emojis",
    "Zwei bearbeitbare Felder, Kodieren und Dekodieren in beide Richtungen",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine URL-Komponente kodieren oder dekodieren">
        <P>
          Tippe in <strong>Dekodierter Text</strong> und klicke auf <strong>Kodieren</strong>, um{" "}
          <strong>URL-kodierter Text</strong> zu füllen. Füge einen kodierten Wert in das untere Feld ein und klicke auf{" "}
          <strong>Dekodieren</strong>, um den lesbaren Text im oberen Feld zu erhalten. Beide Felder bleiben
          bearbeitbar; <strong>Zurücksetzen</strong> leert sie.
        </P>
        <Table
          caption="Beispiele für URL-Kodierung"
          head={["Dekodiert", "Kodiert"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          Das Tool verwendet die JavaScript-Funktionen{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          und{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>
          . Es ist für jeweils ein Stück einer URL gedacht: den Wert eines Query-Parameters, ein Pfadsegment
          oder ein Fragment.
        </P>
      </Section>

      <Section title="So funktioniert die Prozentkodierung">
        <P>
          Eine URL darf nur eine begrenzte Menge an ASCII-Zeichen enthalten, und einige davon, etwa{" "}
          <C>?</C>, <C>&amp;</C>, <C>=</C>, <C>/</C> und <C>#</C>, geben ihr Struktur. Die Prozentkodierung,
          definiert in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>, schreibt
          jedes andere Byte als <C>%</C> gefolgt von zwei Hex-Ziffern. Text wird zuerst in UTF-8-Bytes
          umgewandelt, sodass <C>é</C> (2 Bytes) zu <C>%C3%A9</C> wird und das Emoji <C>😀</C> (4 Bytes)
          zu <C>%F0%9F%98%80</C>.
        </P>
        <P>
          Unverändert bleiben: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C> und <C>{"- _ . ! ~ * ' ( )"}</C>.
          Jedes andere Zeichen wird kodiert, auch alle strukturgebenden, und genau darum geht es:
          Ein Wert wie <C>a+b=c&amp;d</C> bleibt als ein einziger Parameter erhalten, statt in
          mehrere aufgeteilt zu werden.
        </P>
        <P>
          RFC 3986 führt nur <C>- _ . ~</C> als immer sicher auf. Die fünf zusätzlichen Zeichen{" "}
          <C>{"! * ' ( )"}</C> sind an den meisten Stellen erlaubt, haben in manchen Schemata aber eine reservierte
          Bedeutung. Wenn eine API Anfragen mit strikter RFC-3986-Kodierung signiert, wie OAuth 1.0 und AWS
          Signature Version 4, kodiere auch diese fünf.
        </P>
      </Section>

      <Section title="Leerzeichen: %20 oder +?">
        <P>
          Dieses Tool schreibt ein Leerzeichen als <C>%20</C> und dekodiert <C>+</C> als wörtliches Pluszeichen:{" "}
          <C>a+b%20c</C> wird zu <C>a+b c</C> dekodiert. Das ist für Pfade und für die meisten APIs korrekt.
        </P>
        <P>
          HTML-Formulare und <C>URLSearchParams</C> verwenden ein anderes Format,{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          , in dem ein Leerzeichen als <C>+</C> geschrieben wird. Um einen Query-String zu dekodieren, der aus einem
          Formularversand kopiert wurde, ersetze zuerst jedes <C>+</C> durch ein Leerzeichen oder dekodiere ihn im Code:
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Eine ganze URL kodieren.</strong> Weil das Tool auch <C>:</C>, <C>/</C>{" "}
            und <C>?</C> kodiert, wird <C>https://example.com/a b?q=1</C> zu{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>, und das ist kein funktionierender Link mehr.
            Kodiere nur die Werte, die du einsetzt, und setze dann die URL zusammen.
          </Item>
          <Item>
            <strong>Fehlerhafte Eingabe beim Dekodieren.</strong> Ein einzelnes <C>%</C> wie in <C>100%</C>, eine
            abgeschnittene Sequenz wie <C>%E0%A4%A</C> oder ein Byte, das kein gültiges UTF-8 ist, etwa
            die alte Latin-1-Form <C>caf%E9</C>, lassen sich nicht dekodieren. Das Feld Dekodierter Text wird dann
            geleert, statt einen Fehler anzuzeigen.
          </Item>
          <Item>
            <strong>Doppelte Kodierung.</strong> Wenn du einen bereits kodierten Wert erneut kodierst, wird{" "}
            <C>%20</C> zu <C>%2520</C>. Siehst du <C>%25</C> in einer URL, dekodiere einmal und prüfe,
            ob sie doppelt kodiert wurde.
          </Item>
        </List>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Kodieren und Dekodieren laufen in deinem Browser mit den eingebauten JavaScript-Funktionen. Das
          Tool sendet nichts über das Netzwerk und speichert nichts, was wichtig ist, wenn die URL
          Tokens, signierte Parameter oder E-Mail-Adressen enthält.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="html-encoder" locale="de">HTML-Entity-Encoder</ToolLink> für Text, der in HTML
            statt in einer URL steht.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="de">Base64-Encoder</ToolLink> für binärsicheren Text.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="de">Punycode-Konverter</ToolLink> für internationale Domainnamen,
            die statt der Prozentkodierung eine eigene Kodierung verwenden.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="de">Slug-Generator</ToolLink> für lesbare URL-Pfade, die
            überhaupt keine Kodierung brauchen.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie kodiere ich einen String für eine URL?",
      answer:
        "Tippe ihn in Dekodierter Text ein und klicke auf Kodieren. Jedes Zeichen außer Buchstaben, Ziffern und - _ . ! ~ * ' ( ) wird durch % und den Hex-Wert seiner UTF-8-Bytes ersetzt, ein Leerzeichen wird also zu %20.",
    },
    {
      question: "Warum bleibt ein + beim Dekodieren ein +?",
      answer:
        "In der Prozentkodierung ist ein + ein wörtliches Pluszeichen. Nur die HTML-Formularkodierung verwendet + für ein Leerzeichen. Ersetze + vor dem Dekodieren von Formulardaten durch ein Leerzeichen oder verwende im Code URLSearchParams.",
    },
    {
      question: "Sollte ich mit diesem Tool eine ganze URL kodieren?",
      answer:
        "Nein. Es kodiert auch : / ? & = und #, was die Struktur der URL zerstört. Kodiere jeden Parameterwert oder jedes Pfadsegment einzeln und baue dann die URL zusammen.",
    },
    {
      question: "Warum ist das dekodierte Ergebnis leer?",
      answer:
        "Die Eingabe ist keine gültige Prozentkodierung: ein %, auf das keine zwei Hex-Ziffern folgen, eine abgeschnittene Sequenz oder Bytes, die kein gültiges UTF-8 sind. Korrigiere die Eingabe und klicke erneut auf Dekodieren.",
    },
  ],
};
