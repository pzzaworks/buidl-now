import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown-zu-HTML-Konverter und HTML zurück zu Markdown",
  features: [
    "Markdown zu HTML schon beim Tippen, mit Tabellen und Durchstreichen aus GitHub Flavored Markdown",
    "HTML zu Markdown schon beim Tippen, mit ATX-Überschriften und umzäunten Codeblöcken",
    "Aus Markdown erzeugtes HTML wird bereinigt: Skripte, Event-Handler und javascript:-Links werden entfernt",
    "Tauschen-Button, um die Inhalte der beiden Felder zu vertauschen",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Markdown und HTML in beide Richtungen konvertieren">
        <P>
          Die Seite hat zwei Felder, oben <strong>Markdown</strong> und darunter{" "}
          <strong>HTML</strong>. Tippe oder füge in eines davon ein, und das andere wird bei jedem
          Tastendruck neu geschrieben, einen Konvertieren-Button gibt es also nicht. Der runde
          Button <strong>Tauschen</strong> zwischen den Feldern vertauscht die beiden Texte so,
          wie sie sind, ohne sie erneut zu konvertieren; das ist praktisch, wenn du ein Ergebnis
          in das andere Feld verschieben und von dort aus weiterbearbeiten willst.
        </P>
        <P>
          Leerst du ein Feld, wird auch das andere geleert, damit es nie ein Ergebnis zeigt, das
          nicht mehr passt. Wirft der Parser einen Fehler, wird das andere Feld geleert und die
          Meldung erscheint in einem roten Kasten zwischen den Feldern.
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="Welche Markdown-Variante gelesen wird">
        <P>
          Markdown zu HTML verwendet den Parser{" "}
          <Ext href="https://marked.js.org/">marked</Ext> mit seinen Standardeinstellungen, die{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext> plus den Erweiterungen von{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext> folgen. In der
          Praxis heißt das:
        </P>
        <List>
          <Item>
            Pipe-Tabellen werden zu <C>{"<table>"}</C> mit <C>{"<thead>"}</C> und{" "}
            <C>{"<tbody>"}</C>.
          </Item>
          <Item>
            <C>~~old~~ new</C> wird zu <C>{"<p><del>old</del> new</p>"}</C>.
          </Item>
          <Item>
            Ein Codezaun mit Sprache, etwa <C>```js</C>, fügt dem <C>{"<code>"}</C>-Element{" "}
            <C>class=&quot;language-js&quot;</C> hinzu, bereit für einen Syntax-Highlighter.
          </Item>
          <Item>
            Ein einzelner Zeilenumbruch innerhalb eines Absatzes bleibt im HTML als Zeilenumbruch
            erhalten und wird nicht zu <C>{"<br>"}</C>: <C>line one</C> und <C>line two</C> in zwei
            Zeilen bleiben in einem <C>{"<p>"}</C>. Beende die Zeile mit zwei Leerzeichen oder
            einem Backslash oder lass eine Leerzeile, um sie umzubrechen.
          </Item>
        </List>
      </Section>

      <Section title="HTML zu Markdown">
        <P>
          Die umgekehrte Richtung verwendet{" "}
          <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>, eingestellt auf
          Überschriften im <C>#</C>-Stil, umzäunte Codeblöcke und <C>*</C> für Hervorhebungen.
          Listen verwenden <C>*</C> gefolgt von drei Leerzeichen, was jeder Markdown-Renderer
          akzeptiert.
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          Zeichen, die in Markdown eine Bedeutung hätten, werden maskiert, wenn sie in normalem
          Text vorkommen: <C>{"<p>Use * and _ literally</p>"}</C> wird zu{" "}
          <C>Use \* and \_ literally</C>.
        </P>
      </Section>

      <Section title="Was den Hin- und Rückweg nicht übersteht">
        <P>
          Markdown kann weniger als HTML, daher geht bei der Konvertierung von HTML zu Markdown
          alles verloren, wofür es in Markdown keine Entsprechung gibt. Diese Fälle stammen direkt
          aus dem Konverter:
        </P>
        <Table
          caption="HTML, das sich bei der Konvertierung zu Markdown ändert"
          head={["HTML-Eingabe", "Markdown-Ausgabe", "Warum"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "Jede Zelle in einem eigenen Absatz",
              "Tabellen gehören nicht zu den hier verwendeten Regeln für HTML zu Markdown",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "Fett und kursiv bleiben erhalten, Durchstreichen fällt weg",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "Tags ohne Markdown-Form behalten nur ihren Text",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "Script- und Style-Blöcke sind Code und werden daher komplett weggelassen",
            ],
          ]}
        />
      </Section>

      <Section title="Rohes HTML in Markdown wird bereinigt">
        <P>
          Markdown erlaubt rohes HTML, und der Parser reicht es durch, wie CommonMark es verlangt.
          Weil das HTML-Feld dafür gedacht ist, in eine Seite eingefügt zu werden, durchläuft das
          erzeugte HTML vor der Anzeige{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>, wie ein Hinweis unter
          dem Feld erklärt. Skripte, <C>iframe</C>-Elemente, Event-Handler-Attribute wie{" "}
          <C>onerror</C> und <C>javascript:</C>-Linkziele werden entfernt; harmlose Tags wie{" "}
          <C>{"<kbd>"}</C>, <C>{"<details>"}</C> und <C>{"<img>"}</C> bleiben.
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          Ein Markdown-Feld, das nur <C>{"<script>alert(1)</script>"}</C> enthält, ergibt ein
          leeres HTML-Feld. Das Bereinigen normalisiert außerdem das Markup: Attributwerte stehen
          immer in Anführungszeichen, und Zeichen wie <C>&quot;</C>, die der Parser maskiert hat,
          werden als normale Zeichen geschrieben, wo HTML das erlaubt. Was du selbst in das
          HTML-Feld tippst oder einfügst, wird nicht bereinigt, weil dieser Text nur zu Markdown
          konvertiert wird.
        </P>
      </Section>

      <Section title="Typische Anwendungen">
        <List>
          <Item>
            Eine README oder einen Changelog-Eintrag in HTML für eine Website, einen Newsletter
            oder ein CMS-Feld umwandeln.
          </Item>
          <Item>
            Eine Seite aus einem CMS oder einem Rich-Text-Editor als Markdown in ein
            Docs-Repository übernehmen.
          </Item>
          <Item>
            Prüfen, wie ein Stück Markdown geparst wird, zum Beispiel ob eine Liste oder ein
            Codezaun erkannt wird.
          </Item>
        </List>
        <P>
          Um das gerenderte Ergebnis statt des HTML-Quelltexts zu sehen, nutze die{" "}
          <ToolLink id="markdown-preview" locale="de">
            Markdown-Vorschau
          </ToolLink>
          . Um das erzeugte HTML einzurücken, füge es in den{" "}
          <ToolLink id="html-formatter" locale="de">
            HTML-Formatter
          </ToolLink>{" "}
          ein, und um HTML als wörtlichen Text auf einer Seite anzuzeigen, maskiere es mit dem{" "}
          <ToolLink id="html-encoder" locale="de">
            HTML-Encoder
          </ToolLink>
          . Du fängst eine README bei null an? Der{" "}
          <ToolLink id="readme-generator" locale="de">
            README-Generator
          </ToolLink>{" "}
          baut das Markdown für dich.
        </P>
      </Section>

      <Section title="Datenschutz">
        <P>
          Beide Konverter sind JavaScript-Bibliotheken, die in deinem Browser laufen. Das Tool
          stellt mit deinem Text keine Netzwerkanfrage und speichert ihn nicht, daher bleiben
          Entwürfe, interne Dokumente und unveröffentlichte Beiträge auf deinem Gerät.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie konvertiere ich Markdown zu HTML?",
      answer:
        "Füge das Markdown in das Feld Markdown ein. Das HTML erscheint schon beim Tippen im Feld HTML, nach den Regeln von CommonMark plus Tabellen und Durchstreichen aus GitHub Flavored Markdown.",
    },
    {
      question: "Kann ich HTML zurück zu Markdown konvertieren?",
      answer:
        "Ja. Füge HTML in das Feld HTML ein, und das Feld Markdown wird beim Tippen neu geschrieben, mit #-Überschriften, umzäunten Codeblöcken und * für Hervorhebungen und Listenpunkte.",
    },
    {
      question: "Warum ist meine HTML-Tabelle bei der Konvertierung zu Markdown verschwunden?",
      answer:
        "Die hier verwendeten Regeln für HTML zu Markdown unterstützen keine Tabellen, daher wird der Text jeder Zelle zu einem eigenen Absatz. Durchstreichen und Styling-Tags wie span fallen ebenfalls weg, nur ihr Text bleibt.",
    },
    {
      question: "Entfernt der Konverter Script-Tags aus Markdown?",
      answer:
        "Ja. Das aus Markdown erzeugte HTML wird mit DOMPurify bereinigt, daher werden Script-Tags, iframes, Event-Handler-Attribute wie onerror und javascript:-Links entfernt. Harmloses HTML wie kbd, details und img bleibt erhalten.",
    },
    {
      question: "Wird mein Text irgendwohin hochgeladen?",
      answer:
        "Nein. Beide Konvertierungen laufen in deinem Browser, und das Tool sendet oder speichert deine Eingabe nicht.",
    },
  ],
};
