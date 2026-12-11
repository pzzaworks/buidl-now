import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "Passwort-Generator: starke zufällige Passwörter online",
  features: [
    "Länge von 4 bis 128 Zeichen, standardmäßig 16",
    "Kleinbuchstaben, Großbuchstaben, Zahlen und Symbole, jeweils abschaltbar",
    "Gleichverteilte Zufallszeichen aus crypto.getRandomValues, ohne Modulo-Bias",
    "Das Passwort mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Ein starkes Passwort generieren">
        <P>
          Stelle die <strong>Passwortlänge (4-128)</strong> ein, wähle die{" "}
          <strong>Zeichentypen</strong> und drücke <strong>Passwort generieren</strong>. Das
          Ergebnis erscheint unter <strong>Generiertes Passwort</strong> mit einem Kopier-Button.
          Jeder Klick liefert ein neues Passwort.
        </P>
        <P>
          Die Länge steht anfangs auf 16. Alles unter 4, auch 0, wird auf 4 angehoben, alles über
          128 auf 128 gesenkt, und ein leeres Feld fällt auf 16 zurück. Wenn du alle vier
          Zeichentypen abwählst, gibt es nichts, woraus gezogen werden kann, daher wird kein
          Passwort angezeigt.
        </P>
        <Table
          caption="Zeichentypen und ihre Größe"
          head={["Option", "Zeichen", "Anzahl"]}
          rows={[
            ["Kleinbuchstaben (a-z)", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["Großbuchstaben (A-Z)", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["Zahlen (0-9)", <C key="c">0123456789</C>, "10"],
            ["Symbole", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["Alle vier (Standard)", "", "88"],
          ]}
        />
      </Section>

      <Section title="Wie die Zeichen ausgewählt werden">
        <P>
          Die gewählten Typen werden zu einem Pool zusammengefasst, und jede Position wird
          unabhängig daraus gezogen, mit{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , der kryptografisch sicheren Zufallsquelle des Browsers. Ein einfaches{" "}
          <C>value % 88</C> auf eine zufällige 32-Bit-Zahl würde manche Zeichen ganz leicht
          bevorzugen, daher werden Ziehungen aus dem unvollständigen oberen Bereich verworfen und
          neu gezogen (Rejection Sampling). Jedes Zeichen im Pool hat exakt dieselbe Chance.
        </P>
        <P>
          Weil jede Position unabhängig ist, erzwingt das Tool nicht ein Zeichen jedes Typs. Bei
          16 Zeichen aus allen 88 hat etwa jedes siebte Passwort (14,5 %) keine Ziffer. Wenn eine
          Website auf einer Ziffer oder einem Symbol besteht und das Ergebnis keines enthält,
          generiere ein neues.
        </P>
      </Section>

      <Section title="Wie lang sollte ein Passwort sein?">
        <P>
          Die Stärke eines zufälligen Passworts ist seine Entropie in Bit: Länge × log₂(Poolgröße).
          Jedes Zeichen aus dem Pool mit 88 Zeichen fügt etwa 6,46 Bit hinzu, eine Ziffer allein
          nur 3,32, und jedes zusätzliche Bit verdoppelt die Anzahl der Versuche, die ein
          Brute-Force-Angriff braucht.
        </P>
        <Table
          caption="Entropie in Bit nach Länge und Zeichenpool"
          head={["Länge", "Kleinbuchstaben (26)", "Kleinbuchstaben + Zahlen (36)", "Buchstaben + Zahlen (62)", "Alle vier (88)"]}
          rows={entropyRows}
        />
        <P>
          Länge bringt mehr als Vielfalt: 16 Kleinbuchstaben (75 Bit) schlagen 8 Zeichen aus allen
          vier Typen (52 Bit). Der Standard von 16 Zeichen aus allen vier Typen ergibt etwa 103
          Bit. Wenn eine Website Symbole ablehnt, gleichen zwei zusätzliche Zeichen das aus: 18
          Buchstaben und Ziffern ergeben etwa 107 Bit. Diese Werte gelten nur für zufällig
          generierte Passwörter; ein Passwort, das du dir selbst ausdenkst, hat weit weniger
          Entropie, als seine Länge vermuten lässt.
        </P>
        <P>
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext> des NIST
          weist in dieselbe Richtung. Es verlangt von Diensten, mindestens 15 Zeichen zu fordern,
          wenn das Passwort der einzige Faktor ist (8 mit einem zweiten Faktor), mindestens 64 zu
          akzeptieren, Zusammensetzungsregeln wie „ein Großbuchstabe und ein Symbol“ abzuschaffen,
          keine regelmäßigen Änderungen mehr zu erzwingen und Passwortmanager sowie Einfügen zu
          erlauben.
        </P>
      </Section>

      <Section title="Symbole, die Ärger machen">
        <P>
          Der Symbolsatz enthält keine Anführungszeichen, keinen Backslash, keinen Backtick, keinen
          Schrägstrich und kein Leerzeichen, was die schlimmsten Escaping-Probleme vermeidet. Einige
          seiner Zeichen brauchen trotzdem Sorgfalt, wenn ein Passwort außerhalb eines
          Login-Formulars landet:
        </P>
        <List>
          <Item>
            <C>$</C> wird in Shell-Strings mit doppelten Anführungszeichen expandiert, setze den
            Wert auf der Kommandozeile also in einfache Anführungszeichen.
          </Item>
          <Item>
            <C>#</C> leitet in Shell-Skripten und vielen <C>.env</C>-Parsern einen Kommentar ein,
            wenn der Wert nicht in Anführungszeichen steht.
          </Item>
          <Item>
            <C>@</C>, <C>:</C>, <C>?</C>, <C>#</C> und <C>&amp;</C> haben in URLs eine Bedeutung,
            daher muss ein Passwort in einem Connection-String wie{" "}
            <C>postgres://user:pass@host</C> prozentkodiert werden. Der{" "}
            <ToolLink id="url-encoder" locale="de">
              URL-Encoder
            </ToolLink>{" "}
            erledigt das.
          </Item>
        </List>
        <P>
          Für ein Maschinengeheimnis, das nur in Konfigurationsdateien lebt, ist es oft einfacher,
          Symbole abzuwählen und die Länge zu erhöhen, oder den{" "}
          <ToolLink id="random-string-generator" locale="de">
            Zufallszeichenketten-Generator
          </ToolLink>{" "}
          mit dem Zeichensatz Hex oder Alphanumerisch zu verwenden.
        </P>
      </Section>

      <Section title="Ist ein Online-Passwort-Generator sicher?">
        <P>
          Das hängt davon ab, woher der Zufall kommt und wohin das Ergebnis geht. Hier stammt der
          Zufall aus <C>crypto.getRandomValues</C>, nicht aus <C>Math.random</C>, das nicht für
          Geheimnisse gedacht ist. Das Passwort wird in deinem Browser erzeugt; das Tool sendet es
          nicht an einen Server und speichert es nicht. Wenn du die Seite schließt, ohne es zu
          kopieren, ist es also weg. Füge es direkt in deinen Passwortmanager ein statt in
          Notizen, Chats oder Screenshots.
        </P>
        <List>
          <Item>
            Verwende für jeden Account ein anderes Passwort, damit ein Leak ein einzelnes Leak
            bleibt.
          </Item>
          <Item>Aktiviere die Zwei-Faktor-Authentifizierung, wo der Dienst sie anbietet.</Item>
          <Item>
            Ändere ein Passwort, wenn es einen Grund gibt, etwa ein gemeldetes Datenleck, nicht
            nach Zeitplan.
          </Item>
        </List>
        <P>
          Ein Passwort ist kein Wallet-Backup. Um eine Wiederherstellungsphrase für eine
          Krypto-Wallet zu erstellen, nutze den{" "}
          <ToolLink id="mnemonic-generator" locale="de">
            BIP39-Mnemonic-Generator
          </ToolLink>
          , und um einen Fingerabdruck von Text zu erstellen, statt einen Account zu schützen,
          nutze den{" "}
          <ToolLink id="hash-generator" locale="de">
            Hash-Generator
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie lang sollte mein Passwort sein?",
      answer:
        "Mindestens 15 Zeichen, wenn das Passwort das Einzige ist, was den Account schützt; das ist das Minimum, das NIST SP 800-63B-4 von Diensten verlangt. Der Standard hier, 16 Zeichen aus allen vier Typen, ergibt etwa 103 Bit Entropie. Mit einem Passwortmanager kosten 20 oder mehr nichts.",
    },
    {
      question: "Enthält jedes generierte Passwort eine Zahl und ein Symbol?",
      answer:
        "Nicht unbedingt. Jedes Zeichen wird unabhängig aus dem gewählten Pool gezogen, daher hat etwa jedes siebte Passwort mit 16 Zeichen keine Ziffer. Wenn eine Website eine verlangt, generiere erneut.",
    },
    {
      question: "Ist dieser Passwort-Generator sicher?",
      answer:
        "Der Zufall stammt aus dem kryptografischen Generator des Browsers, crypto.getRandomValues, mit Rejection Sampling, damit jedes Zeichen gleich wahrscheinlich ist. Das Passwort wird in deinem Browser erzeugt und weder irgendwohin gesendet noch gespeichert.",
    },
    {
      question: "Sollte ich Symbole verwenden?",
      answer:
        "Symbole erhöhen die Entropie pro Zeichen, aber Länge bringt mehr. Wenn eine Website oder eine Konfigurationsdatei Probleme mit Symbolen hat, wähle sie ab und füge zwei Zeichen hinzu: 18 Buchstaben und Ziffern ergeben etwa 107 Bit, mehr als 16 Zeichen mit Symbolen.",
    },
    {
      question: "Werden die Passwörter, die ich generiere, gespeichert?",
      answer:
        "Nein. Das Tool hält das Passwort nur auf der Seite und sendet oder speichert es nicht. Beim Neuladen oder Schließen der Seite geht es verloren, kopiere es also vorher in deinen Passwortmanager.",
    },
  ],
};
