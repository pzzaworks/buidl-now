import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Zufallsstring-Generator: Tokens, Hex und API-Keys",
  features: [
    "Zeichensätze Alphanumerisch, Hex, Numerisch und Benutzerdefiniert",
    "Benutzerdefinierter Satz aus Kleinbuchstaben, Großbuchstaben, Zahlen und Symbolen",
    "Länge von 1 bis 512 Zeichen, standardmäßig 32",
    "Massengenerierung, 1 bis 100 Strings auf einmal",
    "Gleichverteilte Zufallszeichen aus crypto.getRandomValues, ohne Modulo-Bias",
  ],
  body: (
    <>
      <Section title="Zufällige Strings generieren">
        <P>
          Wähle einen <strong>Zeichentyp</strong>, stelle <strong>Länge (1-512)</strong> und{" "}
          <strong>Anzahl der Strings (1-100)</strong> ein und klicke dann auf{" "}
          <strong>String generieren</strong> (oder <strong>Strings generieren</strong>, wenn du
          mehr als einen anforderst). Ein einzelner String erscheint in einem Feld mit
          Kopier-Button; mehrere erscheinen einer pro Zeile, und der Kopier-Button kopiert alle.
        </P>
        <P>
          Die Länge startet bei 32. Beide Felder nehmen nur ganze Zahlen an: Eine Länge von 0, ein
          leeres Feld oder ein Wert über 512 zeigt{" "}
          <strong>Die Länge muss eine ganze Zahl von 1 bis 512 sein.</strong> unter dem Feld, und
          die Anzahl zeigt auf dieselbe Weise{" "}
          <strong>Die Anzahl der Zeichenfolgen muss eine ganze Zahl von 1 bis 100 sein.</strong>{" "}
          Solange ein Feld ungültig ist, erzeugt ein Klick auf den Button nichts und löscht jede
          frühere Ausgabe.
        </P>
      </Section>

      <Section title="Zeichensätze">
        <Table
          caption="Zeichentypen, ihre Zeichen und die Entropie pro Zeichen"
          head={["Zeichentyp", "Zeichen", "Größe des Zeichenvorrats", "Bit pro Zeichen"]}
          rows={[
            ["Alphanumerisch (Standard)", <C key="c">a-z A-Z 0-9</C>, "62", "5,95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["Numerisch", <C key="c">0-9</C>, "10", "3,32"],
            ["Benutzerdefiniert, alle vier angehakt", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6,46"],
          ]}
        />
        <P>
          <strong>Benutzerdefiniert</strong> zeigt vier Checkboxen unter{" "}
          <strong>Zeichen einschließen</strong>: Kleinbuchstaben, Großbuchstaben und Zahlen sind
          anfangs angehakt, Symbole nicht. Der Symbolsatz besteht aus den 26 Zeichen{" "}
          <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>. Hex-Ausgabe ist kleingeschrieben und hat kein{" "}
          <C>0x</C>-Präfix.
        </P>
        <P>
          Jedes Zeichen wird mit{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          gezogen, und Ziehungen, die manche Zeichen wahrscheinlicher machen würden als andere,
          werden verworfen und neu gezogen, sodass jedes Zeichen im Satz genau dieselbe Chance hat.
          Das ist derselbe Generator, den der{" "}
          <ToolLink id="password-generator" locale="de">Passwort-Generator</ToolLink> verwendet.
        </P>
      </Section>

      <Section title="Wie lang sollte ein Token sein?">
        <P>
          Die Entropie ist Länge × Bit pro Zeichen. 128 Bit sind ein übliches Ziel für Tokens, die
          nicht erraten werden dürfen, und das{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          verlangt für eine Session-ID mindestens 64 Bit.
        </P>
        <Table
          caption="Übliche Längen und ihre Entropie"
          head={["Einstellung", "Entropie", "Typische Verwendung"]}
          rows={[
            ["Numerisch, 6 Zeichen", "etwa 19,9 Bit", "Einmalcodes, nur mit Rate Limiting"],
            ["Hex, 32 Zeichen", "128 Bit (16 Byte)", "Request-IDs, CSRF-Tokens"],
            ["Alphanumerisch, 22 Zeichen", "etwa 131 Bit", "Kürzester alphanumerischer String über 128 Bit"],
            ["Alphanumerisch, 32 Zeichen (Standard)", "etwa 190,5 Bit", "API-Keys, Session-Tokens"],
            ["Hex, 64 Zeichen", "256 Bit (32 Byte)", "Signatur-Secrets, Verschlüsselungs-Keys in der Konfiguration"],
          ]}
        />
        <P>
          Zwei Hex-Zeichen ergeben ein Byte; wenn eine Bibliothek also ein 32-Byte-Secret in Hex
          verlangt, generiere 64 Hex-Zeichen.
        </P>
      </Section>

      <Section title="Sonderfälle">
        <List>
          <Item>
            <strong>Führende Nullen.</strong> Numerische und Hex-Strings können mit <C>0</C>{" "}
            beginnen. Speichere sie als Text; wenn du <C>000123</C> in einer Integer-Spalte oder
            einer Tabellenkalkulation ablegst, wird daraus <C>123</C>.
          </Item>
          <Item>
            <strong>Symbole in Konfigurationsdateien.</strong> <C>$</C>, <C>#</C> und{" "}
            <C>&amp;</C> können in Shells, <C>.env</C>-Dateien und URLs als Variablen, Kommentare
            oder Trennzeichen gelesen werden. Alphanumerisch oder Hex vermeidet das.
          </Item>
          <Item>
            <strong>Leerer benutzerdefinierter Satz.</strong> Wenn keine Box angehakt ist, gibt es
            nichts, woraus gezogen werden kann, also zeigt das Tool{" "}
            <strong>Wähle mindestens einen Zeichensatz aus, um eine Zeichenfolge zu erzeugen.</strong>{" "}
            und erzeugt nichts, bis du eine Box anhakst.
          </Item>
          <Item>
            <strong>Nicht von Haus aus eindeutig.</strong> Zufällige Strings sind nur in der Praxis
            eindeutig, und kurze wiederholen sich früher, als du erwartest. Für IDs füge einen
            Unique-Constraint hinzu oder nutze den{" "}
            <ToolLink id="uuid-generator" locale="de">UUID-Generator</ToolLink> oder den{" "}
            <ToolLink id="nanoid-generator" locale="de">Nano-ID-Generator</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Dasselbe im Code">
        <P>
          Wenn ein Skript oder eine Deploy-Pipeline ein Secret braucht, erzeuge es dort, wo es
          verwendet wird, statt es von einer Webseite zu kopieren:
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>
          Beide geben 64 Hex-Zeichen aus, wie der Typ Hex mit einer Länge von 64.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Strings werden in deinem Browser generiert und weder an einen Server gesendet noch
          gespeichert. Beim Neuladen der Seite gehen sie verloren, kopiere also vorher, was du
          brauchst. Um einen Fingerabdruck eines vorhandenen Werts zu erstellen, statt einen neuen
          zu erzeugen, nutze den{" "}
          <ToolLink id="hash-generator" locale="de">Hash-Generator</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie generiere ich einen zufälligen API-Key?",
      answer:
        "Wähle Alphanumerisch, lass die Länge bei 32 und klicke auf String generieren. Das ergibt etwa 190 Bit Entropie. Wähle Hex mit einer Länge von 64, wenn das System einen 32-Byte-Key in Hex erwartet.",
    },
    {
      question: "Sind die Strings kryptografisch sicher?",
      answer:
        "Ja. Jedes Zeichen wird mit crypto.getRandomValues gezogen, der kryptografisch sicheren Zufallsquelle des Browsers, mit Rejection Sampling, sodass jedes Zeichen im Satz gleich wahrscheinlich ist.",
    },
    {
      question: "Wie nehme ich Symbole mit auf?",
      answer:
        "Wähle Benutzerdefiniert und hake Symbole an. Der Symbolsatz ist !@#$%^&*()_+-=[]{}|;:,.<>? und lässt sich mit Kleinbuchstaben, Großbuchstaben und Zahlen kombinieren.",
    },
    {
      question: "Wie viele Strings kann ich auf einmal generieren?",
      answer:
        "Bis zu 100, jeder bis zu 512 Zeichen lang. Sie erscheinen einer pro Zeile, und ein einziger Kopier-Button kopiert alle.",
    },
  ],
};
