import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Zahlenbasis-Konverter: dezimal, binär, oktal und hexadezimal",
  features: [
    "Zwischen dezimal, binär, oktal und hexadezimal umrechnen",
    "Live-Umrechnung: Bearbeite eines der vier Felder",
    "Exakte Ergebnisse für ganze Zahlen beliebiger Größe",
    "Negative Zahlen in jeder Basis",
    "Markiert ungültige Ziffern, statt zu raten",
    "Hexadezimale Ausgabe in Großbuchstaben",
    "Jeden Wert mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine Zahl zwischen Basen umrechnen">
        <P>
          Das Tool hat vier verknüpfte Felder: <strong>Dezimal (Basis 10)</strong>,{" "}
          <strong>Binär (Basis 2)</strong>, <strong>Oktal (Basis 8)</strong> und{" "}
          <strong>Hexadezimal (Basis 16)</strong>. Tippe in eines davon, und die anderen drei
          aktualisieren sich beim Tippen; einen Umrechnen-Button gibt es nicht. Jedes Feld hat
          einen Kopier-Button, und <strong>Zurücksetzen</strong> setzt alle vier auf <C>0</C>{" "}
          zurück. Ein Feld zu leeren hat dieselbe Wirkung.
        </P>
        <Table
          caption="Beispielumrechnungen"
          head={["Dezimal", "Binär", "Oktal", "Hexadezimal"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          Die hexadezimale Ausgabe erscheint in Großbuchstaben. Das Feld, in das du tippst,
          behält deinen Text so, wie du ihn eingegeben hast, daher bleibt <C>ff</C> klein, während
          das Dezimalfeld <C>255</C> zeigt. Jedes Feld akzeptiert außerdem sein übliches Präfix, in
          Groß- oder Kleinschreibung: <C>0b</C> für binär, <C>0o</C> für oktal und <C>0x</C> für
          hexadezimal. Binär <C>0b1010</C> ergibt <C>10</C>, oktal <C>0o755</C> ergibt <C>493</C>{" "}
          und hexadezimal <C>0x1F</C> ergibt <C>31</C>.
        </P>
      </Section>

      <Section title="Wie Stellenwertsysteme funktionieren">
        <P>
          In einem Stellenwertsystem wird jede Ziffer mit der Basis hoch ihrer Position
          multipliziert, gezählt ab 0 von rechts. Derselbe Wert sieht in jeder Basis anders aus:
        </P>
        <Pre label="1000 in jeder Basis">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          Eine Hex-Ziffer entspricht genau vier Bit und eine Oktalziffer drei, deshalb ist Hex die
          übliche Schreibweise für Bytes, Adressen und Farben, und Oktal hat in
          Unix-Dateiberechtigungen wie <C>755</C> überlebt. Das Tool liest die Ziffern einzeln in
          einen JavaScript-
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>{" "}
          ein und schreibt das Ergebnis mit <C>BigInt.prototype.toString(radix)</C>.
        </P>
      </Section>

      <Section title="Große Zahlen bleiben exakt">
        <P>
          Weil die Werte große Ganzzahlen und keine Gleitkommazahlen sind, gibt es keine
          Obergrenze und keine Rundung, auch jenseits von{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>{" "}
          (2<sup>53</sup> - 1):
        </P>
        <List>
          <Item>
            Dezimal <C>9007199254740993</C> wird zu hexadezimal <C>20000000000001</C>.
          </Item>
          <Item>
            Hexadezimal <C>ffffffffffffffff</C>, der größte vorzeichenlose 64-Bit-Wert, ergibt
            dezimal <C>18446744073709551615</C>.
          </Item>
          <Item>
            Vierundsechzig <C>F</C>-Ziffern, der größte <C>uint256</C>, ergeben dezimal{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>.
          </Item>
        </List>
        <P>
          Damit eignet sich das Tool für 64-Bit-IDs, <C>uint256</C>-Werte, Hashes und Private Keys
          in Zahlenform. Für Token-Beträge mit Nachkommastellen übernimmt der{" "}
          <ToolLink id="eth-unit-converter" locale="de">
            ETH-Einheiten-Konverter
          </ToolLink>{" "}
          die Skalierung der Einheiten.
        </P>
      </Section>

      <Section title="Negative Zahlen">
        <P>
          Jedes Feld akzeptiert ein führendes Minuszeichen, und das Ergebnis behält das Vorzeichen
          in allen vier Basen. Dezimal <C>-255</C> zeigt binär <C>-11111111</C>, oktal{" "}
          <C>-377</C> und hexadezimal <C>-FF</C>; binär <C>-101</C> zeigt <C>-5</C>. Das Minus
          steht vor dem Präfix, wie in <C>-0x1F</C>. Das Tool zeigt vorzeichenbehaftete Werte,
          kein Bitmuster im Zweierkomplement.
        </P>
      </Section>

      <Section title="Ungültige Eingabe">
        <P>
          Jedes Zeichen muss eine Ziffer der Basis des Felds sein. Ist eines das nicht, nennt das
          Tool es unter dem Feld, leert die anderen drei Felder und behält deinen Text, damit du
          ihn korrigieren kannst:
        </P>
        <Table
          caption="Meldungen bei ungültiger Eingabe"
          head={["Feld", "Deine Eingabe", "Meldung"]}
          rows={[
            ["Dezimal", <C key="i">12abc</C>, <C key="m">„a“ ist keine gültige Ziffer zur Basis 10</C>],
            ["Dezimal", <C key="i">3.9</C>, <C key="m">„.“ ist keine gültige Ziffer zur Basis 10</C>],
            ["Dezimal", <C key="i">1e3</C>, <C key="m">„e“ ist keine gültige Ziffer zur Basis 10</C>],
            ["Binär", <C key="i">1012</C>, <C key="m">„2“ ist keine gültige Ziffer zur Basis 2</C>],
            ["Hexadezimal", <C key="i">1G</C>, <C key="m">„G“ ist keine gültige Ziffer zur Basis 16</C>],
          ]}
        />
        <P>
          Brüche und wissenschaftliche Notation werden nicht unterstützt, daher werden <C>3.9</C>{" "}
          und <C>1e3</C> abgelehnt, statt als <C>3</C> oder <C>1</C> gelesen zu werden. Solange du
          nur ein Minuszeichen oder ein Präfix wie <C>0x</C> getippt hast, wartet das Tool ohne
          Fehlermeldung auf Ziffern.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Jede Umrechnung läuft in deinem Browser. Das Tool sendet nichts über das Netzwerk und
          speichert nichts.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Wandle Text mit{" "}
            <ToolLink id="hex-text" locale="de">
              Hex zu Text
            </ToolLink>{" "}
            und{" "}
            <ToolLink id="binary-text" locale="de">
              Binär zu Text
            </ToolLink>{" "}
            in seine Hex- oder Binärbytes um.
          </Item>
          <Item>
            Berechne oktale Dateimodi wie <C>755</C> mit dem{" "}
            <ToolLink id="chmod-calculator" locale="de">
              chmod-Rechner
            </ToolLink>
            .
          </Item>
          <Item>
            Wandle eine Hex-Farbe mit dem{" "}
            <ToolLink id="color-converter" locale="de">
              Farbkonverter
            </ToolLink>{" "}
            in RGB und HSL um.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie rechne ich dezimal in hexadezimal um?",
      answer:
        "Tippe die Zahl in das Feld Dezimal (Basis 10). Das Feld Hexadezimal (Basis 16) aktualisiert sich beim Tippen, in Großbuchstaben: 255 wird zu FF und 1000 zu 3E8.",
    },
    {
      question: "Kann ich einen Hex-Wert mit dem Präfix 0x einfügen?",
      answer:
        "Ja. Im Hexadezimalfeld wird 0x1F als 31 gelesen. Das Binärfeld akzeptiert auf dieselbe Weise 0b und das Oktalfeld 0o. Das Präfix bleibt in dem Feld stehen, in das du getippt hast, während die anderen Felder den umgerechneten Wert zeigen.",
    },
    {
      question: "Kommt es mit sehr großen Zahlen zurecht?",
      answer:
        "Ja. Die Umrechnung verwendet BigInt, daher gibt es keine Größenbeschränkung und keine Rundung: Hex ffffffffffffffff ergibt exakt 18446744073709551615, und auch 256-Bit-Werte werden exakt umgerechnet.",
    },
    {
      question: "Unterstützt der Konverter negative Zahlen oder Brüche?",
      answer:
        "Negative Zahlen werden in jedem Feld unterstützt: Ein führendes Minuszeichen ergibt in allen Basen ein vorzeichenbehaftetes Ergebnis, daher wird dezimal -255 zu hexadezimal -FF und binär -101 zu -5. Ein Zweierkomplement erzeugt er nicht. Brüche werden nicht unterstützt, und 3.9 wird als ungültige Ziffer gemeldet.",
    },
  ],
};
