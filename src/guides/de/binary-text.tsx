import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiBinaryTable } from "@/guides/en/binary-text";

const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercase = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";

// The 8-bit codes come from the shared English table, so both guides show the same rows.
const bitsByChar = new Map(asciiBinaryTable);
const toBits = (char: string) => bitsByChar.get(char) ?? "";

const asciiRows = Array.from(uppercase, (upper, index) => {
  const lower = lowercase[index];
  const digit = digits[index];
  return [
    upper,
    <C key="upper">{toBits(upper)}</C>,
    lower,
    <C key="lower">{toBits(lower)}</C>,
    digit ?? "",
    digit ? <C key="digit">{toBits(digit)}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "Binär-Decoder: Binär in Text und Text in Binär umwandeln",
  features: [
    "Binärcode (8-Bit-Gruppen) in Text dekodieren",
    "Text in durch Leerzeichen getrennte 8-Bit-Binärwerte kodieren",
    "UTF-8-Unterstützung für Buchstaben mit Akzent, CJK-Zeichen und Emoji",
    "Leerzeichen und Zeilenumbrüche beim Dekodieren optional",
    "Klare Fehlermeldungen bei ungültigen Ziffern, unvollständigen Bytes und ungültigem UTF-8",
  ],
  body: (
    <>
      <Section title="Binär dekodieren oder Text kodieren">
        <P>
          Wähle einen Modus, füge deine Eingabe ein und klicke auf den Button.{" "}
          <strong>Dekodieren</strong> macht aus einer Folge von 0en und 1en Text:{" "}
          <C>01001000 01101001</C> wird zu <C>Hi</C>. <strong>Kodieren</strong> geht den
          umgekehrten Weg und schreibt jedes Byte deines Textes als 8 Binärziffern, getrennt
          durch einzelne Leerzeichen.
        </P>
        <P>
          Beim Dekodieren werden Leerzeichen, Tabs und Zeilenumbrüche ignoriert, sodass{" "}
          <C>0100100001101001</C> und ein über mehrere Zeilen verteilter Bit-Dump gleich
          dekodiert werden. Text wird als UTF-8 behandelt, daher lassen sich Buchstaben mit
          Akzent, chinesische, japanische oder koreanische Zeichen und Emoji in beide Richtungen
          umwandeln, nicht nur reines ASCII. Die Umwandlung läuft in deinem Browser; das Tool
          sendet und speichert deine Eingabe nicht.
        </P>
      </Section>

      <Section title="So funktioniert Binär zu Text">
        <P>
          Computer speichern Text als Bytes, und ein Byte hat 8 Bit. Das Dekodieren besteht aus
          drei Schritten: Die Bits in Gruppen zu 8 aufteilen, jede Gruppe als Zahl von 0 bis 255
          lesen und dann diese Bytefolge als UTF-8-Text dekodieren. Bei reinem ASCII ist jedes
          Zeichen genau ein Byte:
        </P>
        <Table
          caption="Dekodieren von 01001000 01101001"
          head={["Binär", "Dezimal", "Hex", "Zeichen"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          Zeichen außerhalb von ASCII brauchen in UTF-8 zwei bis vier Bytes. Die ersten Bits
          jedes Bytes zeigen, wohin es gehört: <C>0xxxxxxx</C> ist ein Ein-Byte-Zeichen,{" "}
          <C>110xxxxx</C>, <C>1110xxxx</C> und <C>11110xxx</C> beginnen ein Zwei-, Drei- oder
          Vier-Byte-Zeichen, und <C>10xxxxxx</C> markiert ein Folgebyte. Deshalb kann der Encoder
          mehr Gruppen ausgeben, als dein Text Zeichen hat:
        </P>
        <Table
          caption="UTF-8-Bytes einiger Zeichen"
          head={["Zeichen", "Codepoint", "Bytes", "Binär"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı (türkisches i ohne Punkt)", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          Der Aufbau der Bytes ist in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629, Abschnitt 3</Ext>{" "}
          definiert. Kodieren ist einfach der umgekehrte Weg: zuerst UTF-8-Bytes, dann jedes
          Byte auf 8 Binärziffern aufgefüllt.
        </P>
      </Section>

      <Section title="Fehlermeldungen, die dir begegnen können">
        <P>Statt zu raten, bricht der Decoder mit einer Meldung ab, wenn die Eingabe kein Text sein kann:</P>
        <List>
          <Item>
            <strong>Ungültige Binärzeichenkette. Nur 0 und 1 sind erlaubt.</strong> In der
            Eingabe steht etwas anderes als 0, 1 oder Leerraum, etwa eine <C>2</C>, ein statt
            einer Null getipptes <C>O</C> oder ein Komma zwischen den Bytes. Eine leere Eingabe
            liefert dieselbe Meldung.
          </Item>
          <Item>
            <strong>Die Länge der Binärzeichenkette muss ein Vielfaches von 8 sein.</strong> Die
            Anzahl der Bits lässt sich nicht in ganze Bytes aufteilen. Die übliche Ursache ist
            eine verlorene führende Null: <C>1001000 01101001</C> hat nur 15 Bit, weil <C>H</C>{" "}
            seine erste <C>0</C> verloren hat. Füll jede Gruppe wieder auf 8 Ziffern auf.
          </Item>
          <Item>
            <strong>Diese Bytes sind kein gültiger UTF-8-Text.</strong> Die Bits ergeben ganze
            Bytes, lassen sich aber nicht als UTF-8 dekodieren, zum Beispiel ein einzelnes{" "}
            <C>11101001</C> (ein Startbyte für drei Bytes, auf das nichts folgt), ein verirrtes
            Folgebyte wie <C>10000000</C> oder ein abgeschnittenes Emoji. Prüf, ob ein Byte fehlt
            oder zu viel ist.
          </Item>
        </List>
      </Section>

      <Section title="ASCII-Binärtabelle (A-Z, a-z, 0-9)">
        <P>
          Großbuchstaben beginnen mit <C>010</C>, Kleinbuchstaben mit <C>011</C> und Ziffern mit{" "}
          <C>0011</C>, gefolgt von der Ziffer in vier Bit. Groß- und Kleinschreibung
          unterscheiden sich in einem einzigen Bit (Wert 32).
        </P>
        <Table
          caption="Binärcodes von A-Z, a-z und 0-9"
          head={["Zeichen", "Binär", "Zeichen", "Binär", "Ziffer", "Binär"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="Verwandte Kodierungen">
        <P>
          Dieselben Bytes lassen sich auch in anderen Schreibweisen darstellen. Nutze den{" "}
          <ToolLink id="hex-text" locale="de">Hex-zu-Text-Konverter</ToolLink> für zwei
          Hex-Ziffern pro Byte und den{" "}
          <ToolLink id="base64-text" locale="de">Base64-Encoder und -Decoder</ToolLink> für
          kompakten, textsicheren Transport. Wenn die Bits eine Zahl statt Text sind,{" "}
          <ToolLink id="number-base" locale="de">wandle Binärzahlen in Dezimal oder Hex um</ToolLink>{" "}
          mit dem Zahlensystem-Konverter. Für Punkte und Striche statt Bits probier den{" "}
          <ToolLink id="morse-code" locale="de">Morsecode-Übersetzer</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich Binär in Text um?",
      answer:
        "Wähle Dekodieren, füge die Bits ein und klicke auf Dekodieren. Das Tool entfernt Leerraum, teilt die Bits in 8-Bit-Bytes auf und dekodiert sie als UTF-8, sodass 01001000 01101001 zu Hi wird.",
    },
    {
      question: "Was bedeutet 01001000 01101001?",
      answer:
        "Es ist das Wort Hi. 01001000 ist 72, der ASCII-Code von H, und 01101001 ist 105, der Code von i.",
    },
    {
      question: "Warum muss Binär ein Vielfaches von 8 Bit sein?",
      answer:
        "Text wird als Bytes gespeichert, und jedes Byte hat 8 Bit, daher braucht der Decoder ganze Bytes. Stimmt die Anzahl nicht, hat meist eine Gruppe eine führende Null verloren: Füll sie wieder auf 8 Ziffern auf.",
    },
    {
      question: "Wie wandle ich Text in Binär um?",
      answer:
        "Wähle Kodieren, tippe oder füge den Text ein und klicke auf Kodieren. Jedes UTF-8-Byte wird als 8 Binärziffern geschrieben, getrennt durch ein Leerzeichen, sodass A zu 01000001 wird.",
    },
    {
      question: "Funktioniert Binär zu Text mit UTF-8-Zeichen?",
      answer:
        "Ja. Kodiert wird mit UTF-8, sodass é zu 11000011 10101001 und 中 zu drei Bytes wird, und beim Dekodieren wird wieder UTF-8 gelesen. Bytes, die kein gültiges UTF-8 sind, erzeugen eine Fehlermeldung statt verstümmelten Text.",
    },
  ],
};
