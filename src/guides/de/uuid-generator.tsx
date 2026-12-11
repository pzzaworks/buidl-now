import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "UUID-Generator: zufällige v4-UUIDs online",
  features: [
    "Zufällige UUIDs der Version 4 generieren",
    "Massengenerierung, 1 bis 100 UUIDs auf einmal",
    "Kryptografisch sicherer Zufall über crypto.randomUUID()",
    "Eine UUID pro Zeile, alle mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="UUIDs generieren">
        <P>
          Gib ein, wie viele UUIDs du brauchst, von 1 bis 100, und klicke auf <strong>UUID generieren</strong>. Eine
          UUID erscheint in einem einzelnen Feld; mehrere erscheinen eine pro Zeile, bereit zum Einfügen in Code,
          Fixtures, Seed-Dateien oder Datenbankzeilen. Der Kopier-Button kopiert die ganze Liste. Eine Zahl
          über 100 wird auf 100 begrenzt, und 0 oder ein leeres Feld ergibt eine UUID.
        </P>
        <P>
          Jeder Wert ist eine zufällige UUID der Version 4 aus{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>{" "}
          des Browsers, das aus einem kryptografisch sicheren Zufallszahlengenerator schöpft. Die UUIDs werden
          in deinem Browser erzeugt und vom Tool weder gesendet noch gespeichert.
        </P>
      </Section>

      <Section title="So sieht eine v4-UUID aus">
        <P>
          Eine UUID besteht aus 128 Bit, geschrieben als 32 Hexadezimalziffern in fünf Gruppen, 8-4-4-4-12, also 36
          Zeichen mit den Bindestrichen. In einer UUID der Version 4 sind nur zwei Stellen fest:
        </P>
        <Pre label="Aufbau">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="Bestandteile einer v4-UUID"
          head={["Teil", "Im Beispiel", "Bedeutung"]}
          rows={[
            ["Erste Ziffer von Gruppe 3", <C key="v">4</C>, "Version 4: zufällig"],
            [
              "Erste Ziffer von Gruppe 4",
              <C key="y">a</C>,
              "Variantenbits 10, daher ist diese Ziffer immer 8, 9, a oder b",
            ],
            ["Die übrigen 30 Ziffern und die unteren 2 Bit von y", "Zufälliges Hex", "122 Zufallsbits"],
          ]}
        />
        <P>
          128 Bit minus 4 Versionsbits minus 2 Variantenbits ergibt 122 Zufallsbits. Beide Felder
          sind in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext> definiert, der 2024 RFC
          4122 abgelöst hat.
        </P>
      </Section>

      <Section title="Kollidieren zwei UUIDs jemals?">
        <P>
          Theoretisch ja, praktisch nein. Bei 2<sup>122</sup> möglichen Werten (etwa 5,32 ×
          10<sup>36</sup>) besagt die Geburtstagsschranke, dass du ungefähr die Quadratwurzel dieser Anzahl
          an UUIDs brauchst, bevor eine Wiederholung wahrscheinlich wird:
        </P>
        <Pre label="Geburtstagsschranke">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          Das sind etwa 2,71 Trillionen v4-UUIDs für eine Wahrscheinlichkeit von 50 % für eine einzige Kollision, oder etwa
          86 Jahre, in denen jede Sekunde eine Milliarde UUIDs generiert werden. Selbst bei 103 Billionen UUIDs bleibt die
          Wahrscheinlichkeit irgendeiner Kollision bei etwa eins zu einer Milliarde.
        </P>
        <P>
          Diese Zahlen setzen eine gute Zufallsquelle voraus. Ein schwacher Generator wie{" "}
          <C>Math.random()</C> kann sich weit früher wiederholen, weshalb dieses Tool{" "}
          <C>crypto.randomUUID()</C> verwendet.
        </P>
      </Section>

      <Section title="UUID v4 vs. v7 vs. v1 als Datenbankschlüssel">
        <Table
          caption="UUID-Versionen im Vergleich"
          head={["Version", "Aufgebaut aus", "Zeitlich sortierbar", "Worauf du achten musst"]}
          rows={[
            ["v4", "122 Zufallsbits", "Nein", "Zufällige Inserts verteilen sich über einen B-Tree-Index"],
            [
              "v7",
              "48-Bit-Unix-Zeit in Millisekunden, dann Zufallsbits",
              "Ja",
              "Verrät, wann die ID erstellt wurde",
            ],
            [
              "v1",
              "60-Bit-Zeitstempel, Clock Sequence und Node-ID",
              "Nicht als Text",
              "Die Node-ID ist oft die MAC-Adresse",
            ],
          ]}
        />
        <P>
          v4 ist die sichere Standardwahl für IDs, die nichts verraten dürfen. Als Primärschlüssel in einem B-Tree-Index
          (PostgreSQL, MySQL InnoDB) landet allerdings jeder neue Zufallswert auf einer zufälligen Seite,
          was bei großen Tabellen Page Splits und Cache-Misses kostet. Version 7 beginnt mit einem
          Zeitstempel, sodass neue IDs nebeneinander am Ende des Index landen und dennoch
          über Maschinen hinweg eindeutig bleiben. RFC 9562 empfiehlt für neue Systeme v7 statt v1 und v6.
          PostgreSQL 18 bringt eine Funktion <C>uuidv7()</C> mit, und Python 3.14 ergänzt{" "}
          <C>uuid.uuid7()</C>. Dieses Tool generiert nur v4.
        </P>
      </Section>

      <Section title="UUID vs. GUID vs. Nano ID">
        <P>
          GUID (Globally Unique Identifier) ist der Name von Microsoft für denselben 128-Bit-Wert,
          und RFC 9562 hält fest, dass UUIDs auch als GUIDs bekannt sind. Microsoft-Tools geben GUIDs oft in
          Großbuchstaben oder in geschweiften Klammern aus, und die Windows-Struktur <C>GUID</C> speichert die ersten
          drei Gruppen in Little-Endian-Bytereihenfolge, aber die Textform bezeichnet denselben Wert.
        </P>
        <P>
          Wenn 36 Zeichen für eine URL oder einen Kurzcode zu lang sind, nutze{" "}
          <ToolLink id="nanoid-generator" locale="de">kürzere URL-sichere IDs</ToolLink>: Eine Standard-Nano-ID hat
          21 Zeichen aus einem Alphabet mit 64 Symbolen, also 126 Zufallsbits. Um Inhalte mit einem Fingerabdruck zu versehen,
          statt sie zu benennen, nutze einen{" "}
          <ToolLink id="hash-generator" locale="de">Hash-Generator</ToolLink>.
        </P>
      </Section>

      <Section title="Eine UUID im Code generieren">
        <Pre label="JavaScript / TypeScript (Browser, Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          In Browsern braucht <C>crypto.randomUUID()</C> einen sicheren Kontext (HTTPS oder localhost).
          Ältere Node.js-Versionen exportieren es aus <C>node:crypto</C>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie generiere ich online eine UUID?",
      answer:
        "Lass die Anzahl auf 1, klicke auf UUID generieren und kopiere dann den Wert. Die UUID ist ein zufälliger Wert der Version 4, der in deinem Browser erzeugt wird.",
    },
    {
      question: "Sind UUID-v4-Werte eindeutig?",
      answer:
        "Nicht garantiert, aber eine Kollision ist äußerst unwahrscheinlich. Eine v4-UUID hat 122 Zufallsbits, du bräuchtest also etwa 2,71 Trillionen davon für eine Wahrscheinlichkeit von 50 % für ein einziges Duplikat, sofern die Zufallsquelle kryptografisch sicher ist.",
    },
    {
      question: "Was ist der Unterschied zwischen UUID v4 und v7?",
      answer:
        "v4 ist bis auf die Versions- und Variantenbits vollständig zufällig. v7 beginnt mit einem 48-Bit-Unix-Zeitstempel in Millisekunden, daher sortieren sich v7-IDs nach Erstellungszeit und eignen sich besser als indizierte Datenbankschlüssel, verraten aber, wann sie erzeugt wurden.",
    },
    {
      question: "Ist eine UUID dasselbe wie eine GUID?",
      answer:
        "Ja. GUID ist der Name von Microsoft für denselben 128-Bit-Identifier. Microsoft-Tools zeigen ihn eventuell in Großbuchstaben oder in geschweiften Klammern, aber der Wert ist derselbe.",
    },
    {
      question: "Kann ich UUIDs in großer Zahl generieren?",
      answer:
        "Ja. Setze die Anzahl auf eine beliebige Zahl von 1 bis 100 und klicke auf UUIDs generieren. Sie erscheinen eine pro Zeile, und der Kopier-Button kopiert die ganze Liste.",
    },
    {
      question: "Kann ich eine v4-UUID bedenkenlos als geheimes Token verwenden?",
      answer:
        "Nicht als einzigen Schutz. Werte aus crypto.randomUUID() sind schwer zu erraten, aber RFC 9562 warnt davor, anzunehmen, dass UUIDs schwer zu erraten sind, und davor, sie als Sicherheitsmerkmal zu verwenden. Für Session-Tokens oder API-Keys nutze einen eigenen Generator für Zufallstokens und behandle das Token als Geheimnis.",
    },
  ],
};
