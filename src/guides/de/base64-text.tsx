import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Text in Base64 kodieren und dekodieren",
  features: [
    "Text als UTF-8 in Standard-Base64 kodieren",
    "Base64 zurück in UTF-8-Text dekodieren, inklusive Akzenten, CJK und Emoji",
    "Akzeptiert Base64 ohne Padding sowie mit Leerzeichen oder Zeilenumbrüchen",
    "Klare Fehlermeldungen bei ungültigem Base64 und Binärdaten",
    "Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Base64 kodieren oder dekodieren">
        <P>
          Wähle oben <strong>Kodieren</strong> oder <strong>Dekodieren</strong>, füge deine
          Eingabe ein und klicke auf den gleichnamigen Button unter dem Feld. Das Ergebnis
          erscheint im unteren Feld mit einem Kopier-Button. Ein Wechsel des Modus löscht das
          Ergebnis; <strong>Zurücksetzen</strong> leert beide Felder.
        </P>
        <Table
          caption="Base64-Beispiele"
          head={["Modus", "Eingabe", "Ergebnis"]}
          rows={[
            ["Kodieren", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["Dekodieren", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["Dekodieren, ohne Padding", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["Dekodieren, mit Leerzeichen", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          Das Dekodieren ist nachsichtig: Leerzeichen und Zeilenumbrüche werden ignoriert, und
          fehlendes <C>=</C>-Padding wird akzeptiert, sodass umbrochenes Base64 aus einer E-Mail
          oder einer PEM-Datei unverändert dekodiert werden kann.
        </P>
      </Section>

      <Section title="So funktioniert Base64">
        <P>
          Base64, definiert in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>, schreibt
          Binärdaten mit 64 sicheren Zeichen: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> und{" "}
          <C>/</C>. Es nimmt die Eingabe in Gruppen von 3 Bytes (24 Bit) und schreibt sie als 4
          Zeichen zu je 6 Bit. Ist die Eingabelänge kein Vielfaches von 3, wird die letzte Gruppe
          mit einem oder zwei <C>=</C>-Zeichen aufgefüllt.
        </P>
        <P>
          Die Ausgabe ist daher etwa ein Drittel größer als die Eingabe. <C>Hello, World!</C> ist
          13 Bytes lang und wird zu 20 Zeichen: vier volle Gruppen zu 3 Bytes, dann ein
          übriges Byte, geschrieben als 2 Zeichen plus <C>==</C>.
        </P>
        <P>
          Base64 ist eine Kodierung, keine Verschlüsselung. Jeder kann es dekodieren, es verbirgt
          also weder Passwörter noch API-Schlüssel oder personenbezogene Daten. Es dient dazu,
          Bytes über Kanäle zu transportieren, die für Text gebaut sind: E-Mail-Anhänge (MIME),
          Data-URLs, JSON-Felder, HTTP-Basic-Auth-Header und PEM-Zertifikate.
        </P>
      </Section>

      <Section title="Akzente, andere Schriften und Emoji">
        <P>
          Base64 kodiert Bytes, Text muss also zuerst in Bytes umgewandelt werden. Das Tool nutzt
          UTF-8, genau wie JavaScripts TextEncoder, Python, Node.js und der Befehl{" "}
          <C>base64</C>, daher stimmt seine Ausgabe mit deren überein:
        </P>
        <Table
          caption="UTF-8-Beispiele"
          head={["Text", "UTF-8-Bytes", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          Beim Dekodieren werden die Bytes wieder als UTF-8 gelesen, sodass <C>Y2Fmw6k=</C> zu{" "}
          <C>café</C> dekodiert und <C>8J+YgA==</C> zu <C>😀</C>. Dieselbe Umwandlung im Code:
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="Fehler">
        <List>
          <Item>
            <strong>URL-sicheres Base64.</strong> Die Variante base64url (
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648, Abschnitt 5</Ext>
            ), die in JWTs und vielen URLs verwendet wird, schreibt <C>-</C> und <C>_</C> statt{" "}
            <C>+</C> und <C>/</C>. Dieses Tool akzeptiert nur das Standardalphabet, daher zeigt{" "}
            <C>PDw_Pz8-Pg==</C> „Ungültiges Base64“, während <C>PDw/Pz8+Pg==</C> zu{" "}
            <C>{"<<???>>"}</C> dekodiert. Ersetze vorher die zwei Zeichen oder nutze für Tokens
            den <ToolLink id="jwt-decoder" locale="de">JWT-Decoder</ToolLink>.
          </Item>
          <Item>
            <strong>Ungültige Zeichen oder Länge.</strong> Zeichen außerhalb des Alphabets wie{" "}
            <C>$</C> oder eine Länge, die ein einzelnes überzähliges Zeichen übrig lässt, wie{" "}
            <C>A</C>, zeigen dieselbe Meldung „Ungültiges Base64“.
          </Item>
          <Item>
            <strong>Binärdaten.</strong> Enthält das Base64 Bytes, die kein UTF-8-Text sind, etwa
            einen PNG-Header (<C>iVBORw0KGgo=</C>) oder Latin-1-Text (<C>6Q==</C> ist <C>é</C>{" "}
            als einzelnes Byte), meldet das Tool, dass die Bytes kein gültiger UTF-8-Text sind,
            statt verstümmelte Zeichen anzuzeigen. Für Bilder nutze den{" "}
            <ToolLink id="image-base64" locale="de">Bild-zu-Base64-Konverter</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Kodieren und Dekodieren laufen in deinem Browser. Das Tool sendet nichts über das
          Netzwerk und speichert nichts. Base64 verpackt oft Zugangsdaten, etwa
          Basic-Auth-Header, daher ist es gut zu wissen, dass das Dekodieren hier sie nicht
          preisgibt, solange du dem Gerät vertraust, an dem du sitzt.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="de">Text zu Hex</ToolLink> und{" "}
            <ToolLink id="binary-text" locale="de">Text zu Binär</ToolLink> zeigen dieselben
            Bytes in anderen Schreibweisen.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="de">URL-Encoder</ToolLink> für die
            Prozentkodierung von Query-Werten.
          </Item>
          <Item>
            <ToolLink id="jwt-decoder" locale="de">JWT-Decoder</ToolLink> für Tokens aus
            base64url-Segmenten.
          </Item>
          <Item>
            <ToolLink id="hash-generator" locale="de">Hash-Generator</ToolLink>, wenn du einen
            Fingerabdruck statt einer umkehrbaren Kodierung brauchst.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie dekodiere ich einen Base64-String?",
      answer:
        "Wähle Dekodieren, füge das Base64 ein und klicke auf Dekodieren. So wird zum Beispiel SGVsbG8sIFdvcmxkIQ== zu Hello, World! dekodiert. Leerzeichen, Zeilenumbrüche und fehlendes Padding werden akzeptiert.",
    },
    {
      question: "Ist Base64 eine Verschlüsselung?",
      answer:
        "Nein. Base64 ist eine umkehrbare Kodierung ohne Schlüssel. Jeder kann es dekodieren, daher darf es nicht zum Schutz von Geheimnissen verwendet werden.",
    },
    {
      question: "Warum endet Base64 mit = oder ==?",
      answer:
        "Base64 kodiert 3 Bytes als 4 Zeichen. Ist die Eingabelänge kein Vielfaches von 3, wird die letzte Gruppe mit einem oder zwei =-Zeichen aufgefüllt.",
    },
    {
      question: "Kommt es mit Akzenten und Emoji klar?",
      answer:
        "Ja. Text wird als UTF-8 kodiert, sodass é zu w6k= und 😀 zu 8J+YgA== wird, genau wie bei Node.js, Python und dem Befehl base64. Beim Dekodieren werden die Bytes wieder als UTF-8 gelesen; sind sie kein gültiges UTF-8, sagt das Tool das, statt verstümmelte Zeichen anzuzeigen.",
    },
    {
      question: "Unterstützt dieses Tool URL-sicheres Base64?",
      answer:
        "Nein. Es akzeptiert das Standardalphabet mit + und /. Ersetze vor dem Dekodieren von base64url-Eingaben - durch + und _ durch /.",
    },
  ],
};
