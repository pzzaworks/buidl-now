import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "CSS-Formatter und -Minifier",
  features: [
    "CSS mit Prettier formatieren: eine Deklaration pro Zeile, verschachtelte Blöcke eingerückt",
    "CSS minifizieren, indem Kommentare und von CSS ignorierte Leerzeichen entfernt werden",
    "Strings, url()-Werte und bedeutungstragende Leerzeichen in Selektoren bleiben erhalten",
    "Syntaxfehler beim Formatieren mit Zeile und Spalte gemeldet",
    "Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="CSS formatieren oder minifizieren">
        <P>
          Wähle oben <strong>Formatieren</strong> oder <strong>Minifizieren</strong>, füge dein
          Stylesheet in <strong>CSS-Eingabe</strong> ein und klick auf den Button darunter, der
          genauso heißt wie der Modus. Das Ergebnis erscheint in <strong>Formatiertes CSS</strong>{" "}
          oder <strong>Minifiziertes CSS</strong> mit einem Kopier-Button. Ein Wechsel des Modus
          leert das Ergebnis, und <strong>Zurücksetzen</strong> leert beide Felder.
        </P>
        <Pre label="CSS-Eingabe">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="Formatiertes CSS">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="So funktioniert Formatieren">
        <P>
          Formatieren parst das Stylesheet mit <Ext href="https://prettier.io/">Prettier</Ext> und
          gibt es neu aus: jeder Selektor einer Liste in einer eigenen Zeile, jede Deklaration in
          einer eigenen Zeile mit einem Leerzeichen nach dem Doppelpunkt und einem abschließenden
          Semikolon, und jede Verschachtelungsebene um zwei weitere Leerzeichen eingerückt. Das
          gilt auch für Regeln in <C>@media</C> und <C>@supports</C> sowie für natives
          CSS-Nesting:
        </P>
        <Pre label="Formatiertes CSS">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="Formatiertes CSS">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          Kommentare bleiben erhalten. Strings und <C>url()</C>-Werte bleiben so, wie sie
          geschrieben sind, ein Semikolon in <C>{`content: "a;b"`}</C> oder in einer Data-URL
          bleibt also an seinem Platz:
        </P>
        <Pre label="Formatiertes CSS">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          Weil das Stylesheet geparst wird, wird ungültiges CSS gemeldet statt formatiert:{" "}
          <C>{".a { color: red"}</C> zeigt <C>CssSyntaxError: Unclosed block (1:1)</C>.
        </P>
      </Section>

      <Section title="Was Minifizieren entfernt">
        <P>
          Minifizieren liest das Stylesheet Token für Token. Es löscht Kommentare, auch
          Lizenzkommentare mit <C>{"/*!"}</C>, Zeilenumbrüche und Einrückungen und entfernt die
          Leerzeichen um <C>{"{"}</C>, <C>{"}"}</C>, <C>;</C>, <C>,</C>, <C>{">"}</C> und{" "}
          <C>~</C>, nach <C>:</C> und <C>(</C> sowie vor <C>)</C> und <C>!</C>. Andere Folgen von
          Leerzeichen werden zu einem einzigen Leerzeichen, sodass Werte wie <C>4px 8px</C> und die
          Leerzeichen, die <C>calc()</C> um <C>+</C> und <C>-</C> braucht, ihr Trennzeichen
          behalten.
        </P>
        <Pre label="CSS-Eingabe">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="Minifiziertes CSS">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          Strings, <C>url()</C>-Werte und maskierte Zeichen werden unverändert übernommen. Ein
          Leerzeichen vor einem Doppelpunkt bleibt erhalten, weil es in einem Selektor der
          Nachfahren-Kombinator ist: <C>.list :first-child</C> (jedes erste Kind innerhalb von{" "}
          <C>.list</C>) ist nicht dasselbe wie <C>.list:first-child</C>.
        </P>
        <Pre label="Minifiziertes CSS">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          Minifizieren prüft die Syntax nicht und schreibt keine Werte um: Farben, Einheiten,
          Nullen und das letzte Semikolon einer Regel bleiben, wie sie sind, und doppelte Regeln
          werden nicht zusammengeführt. Build-Tools wie{" "}
          <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> oder{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> gehen weiter und sparen meist
          mehr. Server komprimieren CSS zusätzlich mit gzip oder Brotli, was wiederholte
          Leerzeichen gut schrumpft; Minifizieren lohnt sich daher vor allem bei Inline-Styles und
          in Umgebungen mit Größenlimit.
        </P>
      </Section>

      <Section title="Wie Leerzeichen in CSS funktionieren">
        <P>
          Außerhalb von Strings behandelt CSS jede Folge von Leerzeichen, Tabs und Zeilenumbrüchen
          wie ein einziges Leerzeichen, und um geschweifte Klammern, Semikolons und Kommas sind
          Leerzeichen optional. Deshalb können beide Modi das Layout frei ändern, ohne die
          Bedeutung zu ändern. Die Ausnahmen sind der Nachfahren-Kombinator, bei dem ein
          Leerzeichen im Selektor selbst ein Operator ist, und die Operatoren <C>+</C> und{" "}
          <C>-</C> in <C>calc()</C>, die Leerzeichen um sich herum brauchen. Die Regeln stehen im{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Formatieren und Minifizieren laufen in deinem Browser. Das Tool sendet nichts über das
          Netzwerk und speichert nichts.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="html-formatter" locale="de">HTML-Formatter</ToolLink> und{" "}
            <ToolLink id="js-formatter" locale="de">JavaScript-Formatter</ToolLink> für den Rest
            der Seite.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="de">Farbkonverter</ToolLink> für HEX-, RGB- und
            HSL-Werte.
          </Item>
          <Item>
            <ToolLink id="box-shadow-generator" locale="de">Box-Shadow-Generator</ToolLink>,{" "}
            <ToolLink id="gradient-generator" locale="de">Verlaufs-Generator</ToolLink> und{" "}
            <ToolLink id="border-radius-generator" locale="de">Border-Radius-Generator</ToolLink>,
            um Deklarationen visuell zu erstellen.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie formatiere ich CSS online?",
      answer:
        "Wähle „Formatieren“, füge das CSS ein und klick auf „Formatieren“. Prettier setzt jede Deklaration in eine eigene Zeile, rückt verschachtelte Blöcke um 2 Leerzeichen ein und lässt Kommentare, Strings und url()-Werte so, wie sie geschrieben sind.",
    },
    {
      question: "Wie minifiziere ich CSS?",
      answer:
        "Wähle „Minifizieren“, füge das CSS ein und klick auf „Minifizieren“. Kommentare, Zeilenumbrüche und die von CSS ignorierten Leerzeichen werden entfernt, während Strings, url()-Werte und das Leerzeichen eines Nachfahren-Selektors erhalten bleiben.",
    },
    {
      question: "Prüft der Formatter mein CSS?",
      answer:
        "Formatieren tut das: Es parst das Stylesheet und zeigt einen Syntaxfehler, etwa einen nicht geschlossenen Block, mit Zeile und Spalte an. Minifizieren prüft die Syntax nicht.",
    },
    {
      question: "Kann Minifizieren mein CSS kaputt machen?",
      answer:
        "Es ist so gebaut, dass das nicht passiert. Es entfernt nur Kommentare und Leerzeichen, die CSS ignoriert, und behält Strings, url()-Werte, den Nachfahren-Kombinator vor einer Pseudoklasse und die Leerzeichen, die calc() braucht.",
    },
  ],
};
