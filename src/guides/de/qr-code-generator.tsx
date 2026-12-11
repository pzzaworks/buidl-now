import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "QR-Code-Generator: Text und URLs als PNG",
  features: [
    "QR-Codes aus beliebigem Text, URLs oder strukturierten Payloads",
    "Bildgröße von 128 bis 1024 Pixeln, standardmäßig 256",
    "Download als PNG-Datei in genau der gewählten Größe",
    "Standardmäßige Ruhezone von 4 Modulen (ISO/IEC 18004)",
    "Kleinste QR-Version wird automatisch gewählt, Fehlerkorrekturstufe M",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Einen QR-Code erstellen">
        <P>
          Tippe oder füge etwas in <strong>Text oder URL</strong> ein, stelle die{" "}
          <strong>QR-Code-Größe (128-1024)</strong> in Pixeln ein und klicke auf{" "}
          <strong>QR-Code generieren</strong>. Der Code erscheint darunter als Bild in Schwarz auf
          Weiß, und <strong>QR-Code herunterladen</strong> speichert ihn als <C>qrcode.png</C>.
        </P>
        <P>
          Die Größe startet bei 256 und nimmt ganze Zahlen von 128 bis 1024 an. Alles andere,
          auch 0 oder ein leeres Feld, zeigt{" "}
          <strong>Die Größe muss eine ganze Pixelzahl von 128 bis 1024 sein.</strong> unter dem
          Feld und erzeugt nichts. Eine leere Eingabe oder eine, die nur aus Leerzeichen besteht,
          zeigt <strong>Bitte gib Text oder URL ein</strong>. Eine Eingabe, die für jeden QR-Code
          zu groß ist, zeigt <strong>QR-Code konnte nicht generiert werden</strong>. Abgesehen von
          dieser Prüfung wird der Text genau so kodiert, wie er eingegeben wurde, ein Leerzeichen
          oder Zeilenumbruch am Ende wird also Teil der Daten.
        </P>
      </Section>

      <Section title="Was in den Code kommt">
        <P>
          Das Tool verwendet die Bibliothek{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext>, die dem
          QR-Code-Standard ISO/IEC 18004 folgt. Sie wählt die kleinste der 40 QR-Versionen, in die
          deine Daten passen, von 21 × 21 Modulen (Version 1) bis 177 × 177 (Version 40), und
          teilt den Text in numerische, alphanumerische und Byte-Segmente auf, damit der Code klein
          bleibt. Die Fehlerkorrektur ist fest auf Stufe M eingestellt, die rund 15 % beschädigter
          oder verdeckter Module wiederherstellen kann.
        </P>
        <Table
          caption="Beispieleingaben und die QR-Version, die sie brauchen"
          head={["Eingabe", "Version", "Module"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          Weniger Zeichen bedeuten weniger und größere Module, die sich aus der Entfernung oder
          klein gedruckt leichter scannen lassen, kürze lange URLs also, wo du kannst.
        </P>
      </Section>

      <Section title="Wie viel in einen QR-Code passt">
        <Table
          caption="Maximale Datenmenge bei Fehlerkorrekturstufe M (Version 40)"
          head={["Inhalt", "Maximum"]}
          rows={[
            ["Nur Ziffern", "5.596 Ziffern"],
            ["Großbuchstaben A-Z, Ziffern, Leerzeichen und $%*+-./:", "3.391 Zeichen"],
            ["Jeder andere Text (UTF-8-Bytes)", "2.331 Byte"],
          ]}
        />
        <P>
          Alles außerhalb des alphanumerischen Zeichensatzes, auch Kleinbuchstaben, nutzt den
          Byte-Modus, und Nicht-ASCII-Zeichen belegen in UTF-8 jeweils mehr als ein Byte:{" "}
          <C>é</C> hat 2 Byte, daher passen nur 1.165 davon hinein. Codes nahe an diesen Grenzen
          sind dicht und mit einem Handy schwer zu scannen; beschränke Payloads auf ein paar hundert
          Zeichen, wenn Menschen sie scannen sollen.
        </P>
      </Section>

      <Section title="Payload-Formate für WLAN, Kontakte und mehr">
        <P>
          Ein QR-Code speichert nur Text. Handys reagieren auf diesen Text, wenn er einem bekannten
          Format folgt, und das Tool kodiert genau das, was du eingibst, das Format schreibst du
          also selbst. Die Seite{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing Barcode Contents
          </Ext>{" "}
          dokumentiert die Formate, die die meisten Scanner-Apps verstehen:
        </P>
        <Pre label="Gängige Payloads">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          In <C>WIFI:</C>-Payloads müssen die Zeichen <C>\</C>, <C>;</C>,{" "}
          <C>,</C>, <C>:</C> und <C>&quot;</C> innerhalb eines Werts mit einem Backslash escapt
          werden, sonst wird ein Netzwerkname oder Passwort, das sie enthält, abgeschnitten.
          Query-Parameter in einer URL solltest du mit dem{" "}
          <ToolLink id="url-encoder" locale="de">URL-Encoder</ToolLink> prozentkodieren, und eine
          internationalisierte Domain kannst du mit dem{" "}
          <ToolLink id="punycode" locale="de">Punycode-Konverter</ToolLink> in ihrer ASCII-Form
          schreiben.
        </P>
      </Section>

      <Section title="Größe, Ränder und Drucken">
        <List>
          <Item>
            <strong>Pixelgröße.</strong> Das heruntergeladene PNG hat genau die Größe, die du
            eingestellt hast. Jedes Modul bekommt dieselbe ganze Zahl an Pixeln, sodass kein Modul
            verschwommen oder breiter als seine Nachbarn ist, und die übrigen Pixel verbreitern den
            weißen Rand. Zum Beispiel hat <C>https://example.com</C> bei 256 Pixeln Module von 7
            Pixeln mit einem Rand von 40 Pixeln oben und links und 41 Pixeln unten und rechts.
            5.596 Ziffern bei 1024 Pixeln bekommen Module von 5 Pixeln.
          </Item>
          <Item>
            <strong>Daten zu dicht für die Größe.</strong> Ein Code braucht mindestens ein Pixel
            pro Modul plus den Rand. Passt er nicht, zeigt das Tool eine Meldung wie{" "}
            <strong>
              Für diesen Text muss die Größe mindestens 185 Pixel betragen, damit jedes Modul ein
              ganzes Pixel erhält. Erhöhe die Größe oder kürze den Text.
            </strong>{" "}
            (5.596 Ziffern bei 128 Pixeln), statt eine größere Datei zu erzeugen.
          </Item>
          <Item>
            <strong>Ruhezone.</strong> Das Tool fügt auf jeder Seite einen weißen Rand von
            mindestens 4 Modulen hinzu, wie ISO/IEC 18004 es verlangt. Halte diesen Rand weiß, wenn
            du den Code auf einen dunklen oder unruhigen Hintergrund setzt.
          </Item>
          <Item>
            <strong>Kontrast.</strong> Halte den Code dunkel auf hell. Invertierte Farben oder
            Farben mit wenig Kontrast scheitern bei manchen Scannern.
          </Item>
          <Item>
            <strong>Statischer Inhalt.</strong> Die Daten stecken im Bild selbst. Es gibt keine
            Weiterleitung, keinen Scan-Zähler und kein Ablaufdatum, und einen gedruckten Code kannst
            du später nicht mehr ändern, teste ihn also vor dem Druck mit einem Handy.
          </Item>
        </List>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Der QR-Code wird in deinem Browser gezeichnet, und das PNG wird dort als Data-URL
          erzeugt. Dein Text wird weder an einen Server gesendet noch gespeichert, du kannst also
          ein WLAN-Passwort kodieren, ohne dass es über einen Drittanbieterdienst läuft. Um das Bild
          in HTML oder CSS einzubetten, macht der{" "}
          <ToolLink id="image-base64" locale="de">Bild-zu-Base64-Konverter</ToolLink> aus dem
          heruntergeladenen PNG eine Data-URI.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie erstelle ich einen QR-Code für eine URL?",
      answer:
        "Füge die vollständige URL einschließlich https:// in Text oder URL ein, wähle eine Größe und klicke auf QR-Code generieren. Klicke dann auf QR-Code herunterladen, um ihn als PNG zu speichern.",
    },
    {
      question: "Wie erstelle ich einen QR-Code für WLAN?",
      answer:
        "Gib einen Payload wie WIFI:T:WPA;S:YourNetwork;P:YourPassword;; ein und generiere den Code. Escape jeden Backslash, jedes Semikolon, Komma, jeden Doppelpunkt und jedes doppelte Anführungszeichen im Namen oder Passwort mit einem Backslash.",
    },
    {
      question: "Laufen die QR-Codes ab?",
      answer:
        "Nein. Der Inhalt steckt im Bild selbst, ohne Weiterleitung oder Tracking-Dienst, der Code funktioniert also, solange der Inhalt gültig ist. Nach dem Drucken lässt er sich auch nicht mehr bearbeiten.",
    },
    {
      question: "Wie viel Text passt in einen QR-Code?",
      answer:
        "Mit der Fehlerkorrekturstufe, die dieses Tool verwendet (M), bis zu 5.596 Ziffern, 3.391 alphanumerische Großbuchstaben-Zeichen oder 2.331 Byte anderen Text. Bei längerer Eingabe erscheint QR-Code konnte nicht generiert werden.",
    },
    {
      question: "Werden meine Daten irgendwohin gesendet?",
      answer:
        "Nein. Der QR-Code wird in deinem Browser generiert, und der Text wird weder hochgeladen noch gespeichert.",
    },
  ],
};
