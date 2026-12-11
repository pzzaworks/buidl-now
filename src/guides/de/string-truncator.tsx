import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Zeichenketten-Kürzer: Text mit Auslassungszeichen kürzen",
  features: [
    "Text auf eine maximale Länge kürzen, Auslassungszeichen eingeschlossen",
    "Auslassung am Ende, in der Mitte oder am Anfang",
    "Optionale Wortgrenzen, damit Wörter nicht halbiert werden",
    "Eigene Auslassungszeichen, etwa …",
    "Eingabe- und Ausgabelänge live angezeigt, Emoji zählen als ein Zeichen",
    "Ergebnis mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="Eine Zeichenkette kürzen">
        <P>
          Füge Text in <strong>Texteingabe</strong> ein und stelle die{" "}
          <strong>Maximale Länge</strong> ein (standardmäßig 50). Das Ergebnis erscheint beim
          Tippen in <strong>Gekürzter Text</strong>, und eine Zeile über den Optionen zeigt die
          Eingabe- und die Ausgabelänge in Zeichen. Text, der bereits passt, wird unverändert
          zurückgegeben.
        </P>
        <P>Die übrigen Einstellungen:</P>
        <List>
          <Item>
            <strong>Auslassungszeichen</strong>: was den Schnitt markiert, standardmäßig{" "}
            <C>...</C>. Du kannst das einzelne Zeichen <C>…</C> (U+2026) verwenden, um zwei
            Zeichen zu sparen, oder jede andere Markierung. Ein leeres Feld fällt auf <C>...</C>{" "}
            zurück.
          </Item>
          <Item>
            <strong>Position der Auslassung</strong>: <strong>Ende</strong> behält den Anfang,{" "}
            <strong>Anfang</strong> behält das Ende, und <strong>Mitte</strong> behält beide
            Enden.
          </Item>
          <Item>
            <strong>Wortgrenzen beachten (Wörter nicht abschneiden)</strong>, standardmäßig an,
            verschiebt den Schnitt an ein Leerzeichen, sodass kein Wort geteilt wird.
          </Item>
        </List>
        <P>
          Die Auslassungszeichen zählen zum Limit, eine Maximale Länge von 20 ergibt also immer
          höchstens 20 Zeichen, Markierung eingeschlossen. <strong>Zurücksetzen</strong> leert den
          Text und stellt alle Standardwerte wieder her.
        </P>
      </Section>

      <Section title="Ende, Mitte und Anfang im Vergleich">
        <P>
          Alle Zeilen unten kürzen <C>The quick brown fox jumps over the lazy dog</C> (43
          Zeichen) auf eine Maximale Länge von 20 mit dem Standard <C>...</C>:
        </P>
        <Table
          caption="Kürzungsergebnisse nach Position und Einstellung der Wortgrenzen"
          head={["Position", "Wortgrenzen", "Ergebnis", "Länge"]}
          rows={[
            ["Ende", "An", <C key="r">The quick brown...</C>, "18"],
            ["Ende", "Aus", <C key="r">The quick brown f...</C>, "20"],
            ["Mitte", "An oder aus", <C key="r">The quick...lazy dog</C>, "20"],
            ["Anfang", "An", <C key="r">...the lazy dog</C>, "15"],
            ["Anfang", "Aus", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          Mit Wortgrenzen kann das Ergebnis kürzer als das Limit sein: Das Tool verzichtet lieber
          auf ein paar Zeichen, als <C>f...</C> hängen zu lassen. Es verschiebt den Schnitt nur,
          wenn ein Leerzeichen einigermaßen nah ist. Am Ende muss das letzte Leerzeichen hinter
          den ersten 30 % des Limits liegen; andernfalls wird das Wort dort abgeschnitten, wo das
          Limit liegt, sodass auch ein einzelnes sehr langes Wort oder eine URL gekürzt wird.
        </P>
        <P>
          Mit <C>…</C> als Auslassungszeichen wird das Ergebnis für Ende zu{" "}
          <C>The quick brown…</C>, 16 Zeichen.
        </P>
      </Section>

      <Section title="Wann welche Position passt">
        <List>
          <Item>
            <strong>Ende</strong> für Titel, Vorschauen, Meta-Beschreibungen und Tabellenzellen,
            bei denen der Anfang die Bedeutung trägt.
          </Item>
          <Item>
            <strong>Mitte</strong> für Bezeichner, bei denen beide Enden zählen, etwa Dateipfade,
            Transaktions-Hashes und Wallet-Adressen.
          </Item>
          <Item>
            <strong>Anfang</strong> für Werte, bei denen das Ende am wichtigsten ist, etwa das
            Ende eines langen Pfads oder einer Logzeile.
          </Item>
        </List>
        <P>
          Eine Ethereum-Adresse mit 42 Zeichen, in der Mitte auf 13 Zeichen gekürzt, behält das
          Präfix <C>0x</C> mit drei weiteren Zeichen und die letzten fünf:
        </P>
        <Pre label="Adresse, dann Mitte bei Maximaler Länge 13">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          Wenn du eine gekürzte Adresse anzeigst, halte den vollen Wert zum Kopieren bereit und
          vergleiche vor dem Senden von Geldern mehr als die sichtbaren Zeichen.
          Doppelgänger-Adressen werden gezielt so gebaut, dass die ersten und letzten paar Zeichen
          übereinstimmen.
        </P>
      </Section>

      <Section title="Sonderfälle">
        <List>
          <Item>
            <strong>Emoji und Buchstaben mit Akzent zählen als ein Zeichen.</strong> Längen werden
            in Zeichen gezählt, wie du sie siehst (Graphem-Cluster, ermittelt mit{" "}
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>
            ), nicht in UTF-16-Code-Units, daher wird <C>Hi 😀😀😀 there</C> als 12 Zeichen
            angezeigt, und ein Schnitt fällt nie mitten in ein Emoji. Bei Maximaler Länge 7, Ende,
            ohne Wortgrenzen wird daraus <C>Hi 😀...</C>. Ein Familien-Emoji wie <C>👨‍👩‍👧</C>, das
            aus mehreren Codepoints besteht, zählt ebenfalls als eins und wird als Ganzes
            behalten oder verworfen: <C>👨‍👩‍👧 family photo</C> bei Maximaler Länge 6 ergibt{" "}
            <C>👨‍👩‍👧 f...</C>.
          </Item>
          <Item>
            <strong>Das Ergebnis überschreitet nie die Maximale Länge.</strong> Ist das Limit
            nicht länger als die Auslassungszeichen, bleibt kein Platz für Text, also werden die
            Auslassungszeichen selbst auf das Limit gekürzt, wie es CSS <C>text-overflow</C> tut:
            Maximale Länge 2 ergibt <C>..</C> und 3 ergibt <C>...</C>. Im Modus Mitte geht ein
            ungerades Zeichen an den Anfang, daher ergibt Maximale Länge 4 <C>T...</C> und 5{" "}
            <C>T...g</C>.
          </Item>
          <Item>
            <strong>0 oder eine leere Maximale Länge bedeutet 50.</strong> Das Feld fällt auf
            seinen Standardwert zurück, statt einen leeren String zu erzeugen.
          </Item>
          <Item>
            <strong>Byte-Limits sind etwas anderes.</strong> Datenbankspalten, SMS-Segmente und
            manche APIs begrenzen Bytes, nicht Zeichen. In UTF-8 belegen Buchstaben mit Akzent 2
            Byte und Emoji 4, ein String mit 50 Zeichen kann also deutlich mehr als 50 Byte haben.
          </Item>
        </List>
      </Section>

      <Section title="Kürzen im Code und in CSS">
        <P>Nur für die Anzeige kann CSS die Auslassungszeichen hinzufügen, ohne den Text zu ändern:</P>
        <Pre label="CSS (einzeilig)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          Siehe{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            text-overflow auf MDN
          </Ext>
          . Kürze den String selbst, wenn das Limit Teil der Daten ist, zum Beispiel bei einem
          Seitentitel, einer Benachrichtigung oder einem Feld mit maximaler Länge.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Das Kürzen läuft beim Tippen in deinem Browser. Das Tool sendet oder speichert deinen
          Text nicht.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="de">Zeichen, Wörter und Zeilen zählen</ToolLink>,
            bevor du ein Limit wählst.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="de">Einen URL-Slug generieren</ToolLink> aus
            einem Titel.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="de">Überflüssige Leerzeichen zusammenfassen</ToolLink>,
            damit Leerzeichen nicht das Limit aufbrauchen.
          </Item>
          <Item>
            <ToolLink id="address-checksum" locale="de">Die Prüfsumme einer Ethereum-Adresse prüfen</ToolLink>,
            bevor du sie für die Anzeige kürzt.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Zählen die Auslassungszeichen zur maximalen Länge?",
      answer:
        "Ja. Mit Maximaler Länge 20 und den standardmäßigen drei Punkten bleiben höchstens 17 Zeichen Text erhalten, das Ergebnis ist also nie länger als 20 Zeichen. Ist das Limit nicht größer als die Auslassungszeichen, werden die Auslassungszeichen selbst passend gekürzt.",
    },
    {
      question: "Wie kürze ich, ohne Wörter zu halbieren?",
      answer:
        "Lass Wortgrenzen beachten eingeschaltet. Der Schnitt rückt zum nächsten Leerzeichen zurück, daher kann das Ergebnis ein paar Zeichen kürzer als das Limit sein. The quick brown fox jumps over the lazy dog wird bei 20 Zeichen zu The quick brown... statt The quick brown f...",
    },
    {
      question: "Wie kürze ich eine Wallet-Adresse oder einen Hash in der Mitte?",
      answer:
        "Wähle Mitte als Position der Auslassung und stelle die gewünschte Länge ein. Eine Ethereum-Adresse wird bei Maximaler Länge 13 zu den ersten fünf und letzten fünf Zeichen mit ... dazwischen, zum Beispiel 0x71C...8976F.",
    },
    {
      question: "Wie werden Emoji und Buchstaben mit Akzent gezählt?",
      answer:
        "Jeweils als ein Zeichen. Das Tool zählt Graphem-Cluster, also die Zeichen, die du siehst, daher zählt ein Emoji, eine Flagge oder ein Buchstabe mit kombinierendem Akzent einmal und wird nie halbiert. Die String-Länge in JavaScript zählt dagegen UTF-16-Code-Units und liefert für Emoji eine höhere Zahl.",
    },
  ],
};
