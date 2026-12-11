import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "JavaScript-Formatter und -Minifier",
  features: [
    "JavaScript, TypeScript und JSX im Standardstil von Prettier formatieren",
    "JavaScript mit Terser minifizieren: Kommentare und Leerraum entfernt, lokale Namen gekürzt",
    "Strings, Template-Literale, Kommentare und Code ohne Semikolons werden korrekt behandelt",
    "Syntaxfehler mit Zeile und Spalte",
    "Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="JavaScript formatieren oder minifizieren">
        <P>
          Wähle <strong>Formatieren</strong> oder <strong>Minifizieren</strong>, füge Code in{" "}
          <strong>JavaScript- / TypeScript-Eingabe</strong> ein und klicke auf{" "}
          <strong>Code formatieren</strong> oder <strong>Code minifizieren</strong>. Das Ergebnis
          erscheint in <strong>Formatierter Code</strong> oder{" "}
          <strong>Minifizierter Code</strong> mit einem Kopieren-Button. Ein Wechsel des Modus
          leert das Ergebnis, und <strong>Zurücksetzen</strong> leert beide Felder.
        </P>
        <Pre label="Eingabe">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="Formatierter Code">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="Minifizierter Code">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="So funktioniert Formatieren">
        <P>
          Formatieren parst den Code mit <Ext href="https://prettier.io/">Prettier</Ext> und gibt
          ihn im Standardstil von Prettier neu aus: 2 Leerzeichen Einrückung, doppelte
          Anführungszeichen, Semikolons am Ende von Anweisungen, abschließende Kommas, wo sie
          erlaubt sind, und Zeilenumbruch bei 80 Zeichen. Code, der in eine Zeile passt, bleibt in
          einer Zeile, und längere Ketten werden aufgeteilt:
        </P>
        <Pre label="Formatierter Code">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="Formatierter Code">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          Weil der Code geparst wird, ändert sich der Text in Strings, Template-Literalen und
          regulären Ausdrücken nie, abgesehen vom Anführungszeichenstil, und Kommentare bleiben,
          wo du sie geschrieben hast. Code ohne Semikolons wird so gelesen, wie eine
          JavaScript-Engine ihn liest, daher setzt die formatierte Version sie an den richtigen
          Stellen:
        </P>
        <Pre label="Eingabe">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="Formatierter Code">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          TypeScript und JSX werden ebenfalls formatiert. Der TypeScript-Parser liest auch reines
          JavaScript, und Babel übernimmt bei Syntax, die nur Babel kennt, etwa Flow-Typen oder
          Proposals wie den Pipeline-Operator.
        </P>
        <Pre label="Formatierter Code">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="So funktioniert Minifizieren">
        <P>
          Minifizieren führt <Ext href="https://terser.org/">Terser</Ext> mit den
          Standardeinstellungen aus. Es entfernt Kommentare und Leerraum, benennt lokale Variablen
          und Parameter in kurze Namen um und schreibt einfachen Code in ein kürzeres Äquivalent
          um, etwa indem es Deklarationen zusammenfasst oder eine einmal verwendete Konstante
          inline einsetzt. Auf oberster Ebene deklarierte Namen bleiben erhalten, damit andere
          Skripte sie weiterhin aufrufen können. Blockkommentare, die mit <C>{"/*!"}</C> beginnen
          oder <C>@license</C>, <C>@preserve</C> oder <C>@copyright</C> enthalten, bleiben
          erhalten.
        </P>
        <Pre label="Minifizierter Code">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          Strings und Semikolon-Regeln werden respektiert, daher wird das Beispiel oben mit der URL
          und den fehlenden Semikolons zu funktionierendem Code minifiziert:
        </P>
        <Pre label="Minifizierter Code">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          Minifizieren akzeptiert nur JavaScript. TypeScript-Typen sind dort ein Syntaxfehler,
          formatiere TypeScript also oder kompiliere es zuerst zu JavaScript und minifiziere dann
          das Ergebnis.
        </P>
      </Section>

      <Section title="Syntaxfehler">
        <P>
          Wenn sich der Code nicht parsen lässt, wird kein Ergebnis angezeigt. Stattdessen nennt
          ein Fehler das Problem mit Zeile und Spalte, zum Beispiel{" "}
          <C>Expression expected. (1:11)</C> beim Formatieren oder{" "}
          <C>Unexpected token: punc (;) (1:11)</C> beim Minifizieren für <C>const x = ;</C>.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Prettier und Terser laufen in deinem Browser. Der Code wird weder an einen Server
          gesendet noch ausgeführt noch gespeichert.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="de">
              JSON-Formatter
            </ToolLink>{" "}
            für JSON, das er parst und validiert.
          </Item>
          <Item>
            <ToolLink id="css-formatter" locale="de">
              CSS-Formatter
            </ToolLink>{" "}
            und{" "}
            <ToolLink id="html-formatter" locale="de">
              HTML-Formatter
            </ToolLink>{" "}
            für den Rest einer Seite.
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="de">
              Diff-Viewer
            </ToolLink>
            , um die Ausgabe mit deinem ursprünglichen Code zu vergleichen.
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="de">
              Regex-Tester
            </ToolLink>{" "}
            für die regulären Ausdrücke in deinem Code.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie formatiere ich minifiziertes JavaScript?",
      answer:
        "Wähle Formatieren, füge den Code ein und klicke auf Code formatieren. Prettier parst den Code und gibt ihn mit 2 Leerzeichen Einrückung, doppelten Anführungszeichen und Semikolons aus, mit Zeilenumbruch bei 80 Zeichen. Syntaxfehler werden mit Zeile und Spalte gemeldet.",
    },
    {
      question: "Wie minifiziere ich JavaScript?",
      answer:
        "Wähle Minifizieren, füge den Code ein und klicke auf Code minifizieren. Terser entfernt Kommentare und Leerraum, kürzt lokale Namen und komprimiert einfache Ausdrücke. Strings und Code ohne Semikolons werden korrekt behandelt.",
    },
    {
      question: "Unterstützt der Formatter TypeScript?",
      answer:
        "Formatieren schon: Es nutzt den TypeScript-Parser von Prettier, der auch JavaScript und JSX liest. Minifizieren akzeptiert nur JavaScript, kompiliere TypeScript also vor dem Minifizieren zu JavaScript.",
    },
    {
      question: "Benennt das Minifizieren Variablen um?",
      answer:
        "Ja, lokale Variablen und Parameter bekommen kurze Namen. Namen auf oberster Ebene bleiben erhalten, sodass Funktionen und Variablen, die andere Skripte nutzen, weiter funktionieren.",
    },
  ],
};
