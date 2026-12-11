import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Text in Hex und Hex in Text umwandeln",
  features: [
    "Text als hexadezimale UTF-8-Bytes in Kleinbuchstaben kodieren, zwei Ziffern pro Byte",
    "Hex zurück in UTF-8-Text dekodieren, mit klaren Fehlermeldungen bei ungültiger Eingabe",
    "Akzeptiert ein 0x- oder 0X-Präfix sowie Leerzeichen oder Zeilenumbrüche zwischen Bytes",
    "Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Text in Hex umwandeln und zurück">
        <P>
          Wähle <strong>Kodieren (Text → Hex)</strong> oder <strong>Dekodieren (Hex → Text)</strong>,
          füge deine Eingabe ein und klicke auf <strong>In Hex kodieren</strong> oder{" "}
          <strong>In Text dekodieren</strong>. Das Ergebnis erscheint darunter mit einem
          Kopieren-Button. Ein Wechsel des Modus leert das Ergebnis, und{" "}
          <strong>Zurücksetzen</strong> leert beide Felder.
        </P>
        <Table
          caption="Beispiele für die Hex-Umwandlung"
          head={["Modus", "Eingabe", "Ergebnis"]}
          rows={[
            ["Kodieren", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["Kodieren", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["Dekodieren", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["Dekodieren", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["Dekodieren", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          Die kodierte Ausgabe ist in Kleinbuchstaben, ohne Trennzeichen und ohne <C>0x</C>-Präfix.
          Beim Dekodieren werden zuerst Leerzeichen, Tabs und Zeilenumbrüche entfernt, sodass ein
          in Byte-Paare oder Zeilen aufgeteilter Hex-Dump genauso dekodiert wird, und ein
          führendes <C>0x</C> oder <C>0X</C> wird akzeptiert.
        </P>
      </Section>

      <Section title="So funktioniert die Hex-Kodierung">
        <P>
          Hexadezimal ist Basis 16: die Ziffern <C>0-9</C> und die Buchstaben <C>a-f</C>. Eine
          Hex-Ziffer fasst 4 Bit, also beschreiben zwei Ziffern ein Byte, von <C>00</C> bis{" "}
          <C>ff</C>. In ASCII ist jedes Zeichen ein Byte: <C>H</C> ist 72, in Hex <C>48</C>, und{" "}
          <C>e</C> ist 101, in Hex <C>65</C>. Schreibt man diese Bytes hintereinander, ergibt sich{" "}
          <C>48656c6c6f</C> für <C>Hello</C>. Ein Leerzeichen ist <C>20</C> und ein
          Zeilenvorschub <C>0a</C>.
        </P>
        <P>
          Die vollständige Zuordnung findest du in der{" "}
          <ToolLink id="ascii-table" locale="de">
            ASCII-Tabelle
          </ToolLink>
          , und <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> ist der
          ursprüngliche ASCII-Standard für den Netzwerkeinsatz.
        </P>
      </Section>

      <Section title="Akzente, andere Schriften und Emoji">
        <P>
          Text wird in seine UTF-8-Bytes umgewandelt, bevor er als Hex geschrieben wird, daher
          stimmt die Ausgabe mit <C>xxd</C>, Node.js und viem überein. ASCII-Zeichen bleiben ein
          Byte; andere Zeichen belegen zwei bis vier Bytes, und beim Dekodieren werden die Bytes
          wieder als UTF-8 gelesen:
        </P>
        <Table
          caption="UTF-8-Hex für Nicht-ASCII-Zeichen"
          head={["Text", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="Eingaben, die der Decoder ablehnt">
        <P>Das Dekodieren zeigt eine Fehlermeldung und lässt das Ergebnis leer, wenn:</P>
        <List>
          <Item>
            das Hex eine ungerade Anzahl Ziffern hat, etwa <C>48656c6c6</C>, meist eine fehlende
            führende Null oder eine abgeschnittene Kopie;
          </Item>
          <Item>
            es etwas anderes enthält als Hex-Ziffern, Leerraum und ein führendes <C>0x</C> oder{" "}
            <C>0X</C>, etwa die Doppelpunkte in <C>48:65</C> oder das <C>G</C> in <C>4G</C>;
          </Item>
          <Item>
            die Bytes kein gültiger UTF-8-Text sind, etwa <C>e9</C> (<C>é</C> in Latin-1) oder{" "}
            <C>d83d</C> (die Hälfte eines UTF-16-Emojis).
          </Item>
        </List>
      </Section>

      <Section title="Hex-Strings in Web3">
        <P>
          Ethereum-Tools schreiben Bytes als Hex mit <C>0x</C>-Präfix, daher taucht kurzer Text oft
          als Hex in Calldata, Event-Daten, Storage-Slots und <C>bytes32</C>-Werten auf. Wenn du{" "}
          <C>0x48656c6c6f</C> hier einfügst, erscheint <C>Hello</C>. In Solidity ist{" "}
          <C>bytes(&quot;Hello&quot;)</C> genau dieses <C>0x48656c6c6f</C>.
        </P>
        <P>
          Ein <C>bytes32</C>-Wert wird rechts mit Null-Bytes aufgefüllt, die zu unsichtbaren
          NUL-Zeichen dekodiert werden; entferne zuerst die abschließenden <C>00</C>-Paare. Im Code
          nutzt du eine UTF-8-fähige Hilfsfunktion:
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Revert-Meldungen sind ABI-kodiert, kein einfacher Hex-Text; dekodiere sie mit dem{" "}
          <ToolLink id="revert-reason-decoder" locale="de">
            Revert-Reason-Decoder
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Die Umwandlung läuft in deinem Browser. Das Tool sendet nichts über das Netzwerk und
          speichert nichts.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="de">
              Binär zu Text
            </ToolLink>{" "}
            zeigt dieselben Bytes als Nullen und Einsen, mit UTF-8-Unterstützung.
          </Item>
          <Item>
            <ToolLink id="number-base" locale="de">
              Zahlenbasis-Konverter
            </ToolLink>{" "}
            für einzelne Zahlen in Hex, Dezimal und Binär.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="de">
              Base64-Encoder
            </ToolLink>{" "}
            für eine kompaktere Textkodierung von Bytes.
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="de">
              Keccak-256-Hash
            </ToolLink>{" "}
            zum Hashen von Text- oder Hex-Eingaben.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich Hex in Text um?",
      answer:
        "Wähle Dekodieren (Hex → Text), füge das Hex ein und klicke auf In Text dekodieren. Leerzeichen, Zeilenumbrüche und ein führendes 0x werden akzeptiert, daher werden 0x48656c6c6f und 48 65 6c 6c 6f beide zu Hello dekodiert.",
    },
    {
      question: "Was ist Hello in Hex?",
      answer:
        "48656c6c6f. Jedes ASCII-Zeichen ist ein Byte, geschrieben als zwei Hex-Ziffern: 48 65 6c 6c 6f.",
    },
    {
      question: "Kommt es mit Akzenten und Emoji zurecht?",
      answer:
        "Ja. Text wird als UTF-8-Bytes kodiert, also wird é zu c3a9, € zu e282ac und 😀 zu f09f9880, genau wie bei xxd, Node.js und viem. Beim Dekodieren werden die Bytes wieder als UTF-8 gelesen.",
    },
    {
      question: "Warum zeigt das Dekodieren einen Fehler?",
      answer:
        "Die Eingabe hat eine ungerade Anzahl Hex-Ziffern, enthält andere Zeichen als 0-9, a-f, Leerraum und ein führendes 0x, oder ihre Bytes sind kein gültiger UTF-8-Text. Die Meldung unter den Buttons sagt dir, was davon zutrifft.",
    },
  ],
};
