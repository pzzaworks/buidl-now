import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/morse-code-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Morse-Übersetzer mit Audio",
  features: [
    "Text in Morsecode übersetzen",
    "Morsecode in Text dekodieren",
    "Buchstaben, Ziffern und 18 Satzzeichen",
    "Morsecode als 600-Hz-Ton abspielen",
    "Eingebaute Referenztabelle für A-Z und 0-9",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Text in Morsecode übersetzen und zurück">
        <P>
          Wähle <strong>Text zu Morse</strong> oder <strong>Morse zu Text</strong>, tippe oder
          füge deine Eingabe ein und drücke <strong>In Morse umwandeln</strong> oder{" "}
          <strong>In Text umwandeln</strong>. Das Ergebnis erscheint darunter mit einem
          Kopier-Button. <strong>Zurücksetzen</strong> leert Eingabe und Ergebnis und stoppt eine
          laufende Wiedergabe. Unter dem Tool listet die <strong>Morsecode-Referenz</strong> die
          Codes für A bis Z und 0 bis 9 auf.
        </P>
        <Pre label="Text zu Morse">{`
Hello, World!

.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--
`}</Pre>
        <P>
          Die Ausgabe verwendet <C>.</C> für einen Punkt und <C>-</C> für einen Strich, ein
          Leerzeichen zwischen Buchstaben und <C>/</C> zwischen Wörtern. Groß- und
          Kleinbuchstaben ergeben denselben Code, weil Morse keine Groß-/Kleinschreibung kennt.
        </P>
        <P>
          Zeilenumbrüche bleiben erhalten. Jede Zeile wird für sich übersetzt, daher ergibt Text
          über mehrere Zeilen Morse über dieselbe Anzahl Zeilen, und beim Dekodieren dieses
          Morsecodes werden die Zeilenumbrüche wiederhergestellt:
        </P>
        <Pre label="Zwei Zeilen">{`
Hello
World

.... . .-.. .-.. ---
.-- --- .-. .-.. -..
`}</Pre>
      </Section>

      <Section title="Morsecode dekodieren">
        <P>
          Schreibe den Code auf dieselbe Weise: Punkte und Striche, ein einzelnes Leerzeichen
          zwischen Buchstaben und <C>/</C> zwischen Wörtern. Zwei Leerzeichen hintereinander
          zählen ebenfalls als Wortabstand, und jede Zeile Morse wird zu einer Zeile Text
          dekodiert. Der dekodierte Text erscheint in Großbuchstaben.
        </P>
        <Table
          caption="Beispiele zum Dekodieren"
          head={["Morsecode-Eingabe", "Textausgabe"]}
          rows={[
            [<C key="i">... --- ...</C>, <C key="o">SOS</C>],
            [<C key="i">.... . .-.. .-.. --- / .-- --- .-. .-.. -..</C>, <C key="o">HELLO WORLD</C>],
            [<C key="i">{".-  -..."}</C>, <C key="o">A B</C>],
            [<C key="i">........ .-</C>, <C key="o">?A</C>],
          ]}
        />
        <P>
          Ein Code, der zu keinem Zeichen passt, wird als <C>?</C> angezeigt, so findest du
          Tippfehler leicht. Nur der ASCII-Punkt und der Bindestrich werden als Punkt und Strich
          gelesen. Codes, die von einer Seite kopiert wurden, die den Aufzählungspunkt <C>•</C>{" "}
          oder das Minuszeichen <C>−</C> verwendet oder Buchstaben mit <C>|</C> trennt, werden zu{" "}
          <C>?</C> dekodiert; ersetze diese Zeichen vorher.
        </P>
      </Section>

      <Section title="Unterstützte Zeichen">
        <P>
          Der Übersetzer kennt die 26 Buchstaben, die 10 Ziffern und 18 Satzzeichen:{" "}
          <C>{`. , ? ' ! / ( ) & : ; = + - _ " $ @`}</C>. Die Buchstaben, Ziffern und die meisten
          Satzzeichen folgen dem internationalen Standard{" "}
          <Ext href="https://www.itu.int/rec/R-REC-M.1677-1-200910-I/">ITU-R M.1677-1</Ext>.
          Einige der Symbole, etwa <C>!</C>, <C>$</C>, <C>_</C> und <C>;</C>, stehen nicht in
          dieser Empfehlung, sind aber unter Funkamateuren weit verbreitet.
        </P>
        <Table
          caption="Ausgewählte Codes für Satzzeichen"
          head={["Zeichen", "Code", "Zeichen", "Code"]}
          rows={[
            [<C key="a">.</C>, <C key="b">.-.-.-</C>, <C key="c">?</C>, <C key="d">..--..</C>],
            [<C key="a">,</C>, <C key="b">--..--</C>, <C key="c">@</C>, <C key="d">.--.-.</C>],
            [<C key="a">/</C>, <C key="b">-..-.</C>, <C key="c">=</C>, <C key="d">-...-</C>],
          ]}
        />
        <P>Beim Kodieren werden Zeichen außerhalb dieser Menge ohne Warnung weggelassen:</P>
        <List>
          <Item>
            Buchstaben mit Akzent, andere Schriften und Symbole wie <C>#</C> fallen weg, aber die
            Leerzeichen um sie herum erzeugen trotzdem Wortabstände: <C># ok</C> wird zu{" "}
            <C>/ --- -.-</C>.
          </Item>
          <Item>
            Prosigns werden nicht unterstützt. <C>SOS</C> wird als drei Buchstaben mit Abständen
            kodiert, <C>... --- ...</C>, während Funker es als ein ununterbrochenes Signal senden.
          </Item>
        </List>
      </Section>

      <Section title="Den Code anhören">
        <P>
          Nachdem du Text in Morse umgewandelt hast, drücke <strong>Audio abspielen</strong>, um
          ihn zu hören; während der Wiedergabe wird der Button zu <strong>Audio stoppen</strong>.
          Der Ton wird im Browser mit der Web Audio API als 600-Hz-Sinuston erzeugt:
        </P>
        <List>
          <Item>Ein Punkt dauert 80 ms und ein Strich 240 ms, also dreimal so lang;</Item>
          <Item>
            die Pause zwischen den Punkten und Strichen eines Buchstabens beträgt 80 ms (1 Einheit);
          </Item>
          <Item>
            die Pause zwischen Buchstaben beträgt 240 ms (3 Einheiten) und zwischen Wörtern 560
            ms (7 Einheiten). Ein Zeilenumbruch wird als Wortabstand abgespielt.
          </Item>
        </List>
        <P>
          Das sind die Standardzeiten, und ein Punkt von 80 ms entspricht nach dem üblichen
          PARIS-Standard einer Geschwindigkeit von 15 Wörtern pro Minute, daher eignet sich die
          Wiedergabe auch zum Üben des Timings.
        </P>
      </Section>

      <Section title="Wie Morsecode aufgebaut ist">
        <P>
          Morsecode gibt häufigen Buchstaben kurze Codes: <C>E</C> ist ein einzelner Punkt und{" "}
          <C>T</C> ein einzelner Strich, während seltenere Buchstaben wie <C>Q</C> (<C>--.-</C>)
          vier Elemente brauchen. Den Rest der Bedeutung trägt das Timing: Ein Strich ist drei
          Punkte lang, der Abstand innerhalb eines Buchstabens beträgt einen Punkt, zwischen
          Buchstaben drei Punkte und zwischen Wörtern sieben Punkte. Geschriebenes Morse ersetzt
          diese Abstände durch Leerzeichen und Schrägstriche.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Übersetzung und Audio laufen beide in deinem Browser. Das Tool sendet nichts über das
          Netzwerk und speichert nichts.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="de">
              Binär-zu-Text-Konverter
            </ToolLink>{" "}
            für einen anderen Code aus zwei Symbolen.
          </Item>
          <Item>
            <ToolLink id="rot13" locale="de">
              ROT13-Encoder
            </ToolLink>{" "}
            für eine einfache Buchstabenersetzung.
          </Item>
          <Item>
            <ToolLink id="ascii-art" locale="de">
              ASCII-Art-Generator
            </ToolLink>{" "}
            für große Textbanner.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie übersetze ich Text in Morsecode?",
      answer:
        "Wähle Text zu Morse, tippe den Text und drücke In Morse umwandeln. Buchstaben werden durch Leerzeichen getrennt und Wörter durch einen Schrägstrich, zum Beispiel wird SOS zu ... --- ...",
    },
    {
      question: "Wie dekodiere ich Morsecode?",
      answer:
        "Wähle Morse zu Text, gib Punkte und Striche mit einem Leerzeichen zwischen Buchstaben und einem Schrägstrich zwischen Wörtern ein und drücke In Text umwandeln. Unbekannte Codes werden als Fragezeichen angezeigt.",
    },
    {
      question: "Behält der Übersetzer Zeilenumbrüche bei?",
      answer:
        "Ja. Jede Zeile wird separat übersetzt, daher werden Hello und World in zwei Zeilen zu .... . .-.. .-.. --- und .-- --- .-. .-.. -.. in zwei Zeilen, und das Dekodieren ergibt wieder HELLO und WORLD in zwei Zeilen.",
    },
    {
      question: "Kann ich den Morsecode anhören?",
      answer:
        "Ja. Nachdem du Text in Morse umgewandelt hast, drücke Audio abspielen. Der Code wird als 600-Hz-Ton mit Punkten von 80 ms abgespielt, etwa 15 Wörter pro Minute, mit den Standardabständen von 1, 3 und 7 Punktlängen. Audio stoppen beendet die Wiedergabe.",
    },
    {
      question: "Welche Zeichen werden unterstützt?",
      answer:
        "Die Buchstaben A bis Z, die Ziffern 0 bis 9 und 18 Satzzeichen: . , ? ' ! / ( ) & : ; = + - _ \" $ @. Andere Zeichen, etwa Buchstaben mit Akzent, werden beim Kodieren übersprungen, Zeilenumbrüche bleiben dagegen erhalten.",
    },
  ],
};
