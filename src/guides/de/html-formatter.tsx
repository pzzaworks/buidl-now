import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML-Formatter: HTML online verschönern oder minifizieren",
  features: [
    "HTML mit Prettier formatieren, 2 Leerzeichen pro Verschachtelungsebene",
    "Inline-Elemente, pre-Blöcke sowie Inline-Skripte und -Styles werden korrekt behandelt",
    "HTML minifizieren, indem Kommentare und vom Browser nicht dargestellter Leerraum entfernt werden",
    "Fehlerhaftes Markup wird beim Formatieren mit Zeile und Spalte gemeldet",
    "Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="HTML formatieren oder minifizieren">
        <P>
          Wähle oben einen Modus, <strong>Formatieren</strong> oder <strong>Minifizieren</strong>,
          füge dein Markup in <strong>HTML-Eingabe</strong> ein und klicke auf{" "}
          <strong>HTML formatieren</strong> oder <strong>HTML minifizieren</strong>. Das Ergebnis
          erscheint darunter als <strong>Formatiertes HTML</strong> oder{" "}
          <strong>Minifiziertes HTML</strong> mit einem Kopieren-Button. Ein Wechsel des Modus
          leert das vorherige Ergebnis, und <strong>Zurücksetzen</strong> leert beide Felder.
        </P>
        <P>
          Formatieren parst das Markup mit <Ext href="https://prettier.io/">Prettier</Ext> und
          rückt Kindelemente um zwei Leerzeichen ein. Kurze Elemente wie eine Überschrift oder ein
          Listeneintrag bleiben in einer Zeile. Void-Elemente, also die, die der{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            HTML-Standard
          </Ext>{" "}
          ohne schließenden Tag definiert (<C>meta</C>, <C>img</C>, <C>br</C>, <C>input</C>,{" "}
          <C>link</C> und die übrigen), bekommen ein <C>{" />"}</C> am Ende, und Kommentare bleiben
          erhalten:
        </P>
        <Pre label="Eingabe">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="HTML formatieren">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          Minifizieren entfernt bei derselben Eingabe den Kommentar und den Leerraum zwischen den
          Tags und behält alles andere:
        </P>
        <Pre label="HTML minifizieren">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="Wie Formatieren dein Markup liest">
        <P>
          Weil das Markup geparst wird, weiß der Formatter, welche Elemente inline sind. Text mit
          Links und Hervorhebungen bleibt als Absatz zusammen und wird bei 80 Zeichen umbrochen,
          ohne zu ändern, wo der Browser Leerzeichen anzeigt:
        </P>
        <Pre label="HTML formatieren">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          Wenn zwei Inline-Elemente ohne Leerzeichen aneinanderstoßen, würde ein Zeilenumbruch ein
          sichtbares Leerzeichen hinzufügen. Prettier bricht deshalb innerhalb des Tags um, sodass
          das <C>{">"}</C> in die nächste Zeile rutscht. Das sieht ungewohnt aus, aber die Seite
          wird genau wie vorher dargestellt:
        </P>
        <Pre label="HTML formatieren">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          Der Inhalt von <C>{"<script>"}</C> und <C>{"<style>"}</C> wird als JavaScript und CSS
          formatiert, daher ist ein <C>{"<"}</C> in einem Skript ein Vergleich und kein Tag.{" "}
          <C>{"<pre>"}</C>-Inhalt behält seinen exakten Leerraum; der Formatter fügt nur direkt nach{" "}
          <C>{"<pre>"}</C> einen Zeilenumbruch ein, den Browser ignorieren:
        </P>
        <Pre label="HTML formatieren">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="HTML formatieren">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          Markup, das der Parser nicht lesen kann, wird gemeldet statt formatiert. Bei{" "}
          <C>{"<div><span>x</div>"}</C> beginnt der Fehler mit{" "}
          <C>{'Unexpected closing tag "div".'}</C> und endet mit der Position <C>(1:13)</C>. Der
          Formatter ist allerdings kein Validator: Für eine vollständige Prüfung nutze den{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext>.
        </P>
      </Section>

      <Section title="Was Minifizieren entfernt">
        <P>
          Minifizieren liest das Markup als Tags, Text und Rohtext. Es entfernt Kommentare, fasst
          jede Folge von Leerraum im Text zu einem Leerzeichen zusammen und streicht Leerraum, der
          an einen Block-Tag wie <C>p</C>, <C>div</C>, <C>li</C> oder <C>body</C> grenzt oder
          zwischen den Elementen von <C>head</C> steht, weil Browser ihn dort nicht darstellen.
          Zwischen Inline-Elementen bleibt das einzelne Leerzeichen erhalten, damit die Wörter nicht
          zusammenlaufen:
        </P>
        <Pre label="Eingabe">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="HTML minifizieren">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          Innerhalb von Tags wird Leerraum zwischen Attributen zu einem Leerzeichen, während
          Attributwerte wie geschrieben bleiben. Der Inhalt von <C>pre</C>, <C>textarea</C>,{" "}
          <C>script</C>, <C>style</C> und <C>title</C> wird unverändert übernommen, sodass ein{" "}
          <C>pre</C>-Block mit <C>a</C>, einem Zeilenumbruch und einem eingerückten <C>b</C> genau
          so bleibt, wie er war. Inline-Skripte und -Styles werden nicht minifiziert; schicke sie
          bei Bedarf vorher durch den{" "}
          <ToolLink id="js-formatter" locale="de">
            JavaScript
          </ToolLink>
          - oder{" "}
          <ToolLink id="css-formatter" locale="de">
            CSS
          </ToolLink>
          -Minifier.
        </P>
        <P>
          Minifizieren prüft das Markup nicht und entscheidet anhand des Tag-Namens, was inline
          ist. Wenn dein CSS ein Inline-Element zu einem Block macht oder umgekehrt oder{" "}
          <C>white-space: pre</C> auf ein anderes Element als <C>pre</C> setzt, prüfe diesen Teil
          der Ausgabe.
        </P>
      </Section>

      <Section title="Wann formatieren, wann minifizieren">
        <P>
          Formatiere, um Markup zu lesen, das du nicht selbst geschrieben hast: einen
          Seitenquelltext, ein von einem Framework gerendertes Template, ein E-Mail-Template oder
          HTML, das du aus den Entwicklertools des Browsers kopiert hast. Es ist auch ein schneller
          Weg, um vor dem Bearbeiten von Hand zu sehen, welches Element wo endet.
        </P>
        <P>
          Minifiziere, wenn die Größe wichtiger ist als die Lesbarkeit, etwa bei einem HTML-Snippet
          in einem JSON-String oder einer Umgebungsvariable. Bei Produktionsseiten spart die
          gzip- oder Brotli-Kompression des Servers meist mehr als das Entfernen von Leerraum, und
          Build-Tools können Inline-Skripte und -Styles gleich mit minifizieren.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Formatieren und Minifizieren laufen in deinem Browser. Das Tool sendet dein Markup
          nirgendwohin, speichert es nicht und hat keine Teilen-Links. Ein eingefügtes Template mit
          internen URLs oder Kundendaten wird also nicht veröffentlicht.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Um HTML als Text innerhalb einer Seite anzuzeigen, maskiere es mit dem{" "}
          <ToolLink id="html-encoder" locale="de">
            HTML-Encoder
          </ToolLink>
          . Um Markdown in HTML umzuwandeln, nutze{" "}
          <ToolLink id="markdown-html" locale="de">
            Markdown zu HTML
          </ToolLink>{" "}
          oder sieh es live gerendert in der{" "}
          <ToolLink id="markdown-preview" locale="de">
            Markdown-Vorschau
          </ToolLink>
          . Für XML-Dokumente und Feeds prüft der{" "}
          <ToolLink id="xml-formatter" locale="de">
            XML-Formatter
          </ToolLink>{" "}
          zusätzlich, ob die Eingabe wohlgeformt ist.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie verschönere ich HTML online?",
      answer:
        "Wähle Formatieren, füge das HTML in die Eingabe ein und klicke auf HTML formatieren. Prettier rückt es um zwei Leerzeichen pro Verschachtelungsebene ein, hält Inline-Elemente bei ihrem Text und formatiert Inline-Skripte und -Styles, und du kannst das Ergebnis kopieren.",
    },
    {
      question: "Validiert der HTML-Formatter mein HTML?",
      answer:
        "Formatieren meldet Markup, das es nicht parsen kann, etwa einen nicht passenden schließenden Tag, mit Zeile und Spalte. Es ist kein vollständiger Validator; nutze dafür den W3C Nu HTML Checker. Minifizieren prüft das Markup nicht.",
    },
    {
      question: "Was entfernt das Minifizieren von HTML?",
      answer:
        "Kommentare, Leerraum neben Block-Tags und zwischen den Elementen von head, überzählige Leerzeichen in Tags sowie wiederholten Leerraum im Text, der zu einem einzelnen Leerzeichen wird. Attributwerte sowie die Inhalte von pre, textarea, script und style bleiben erhalten.",
    },
    {
      question: "Kann das Minifizieren von HTML meine Seite kaputtmachen?",
      answer:
        "Es behält den Leerraum, den Browser standardmäßig darstellen: ein Leerzeichen zwischen Inline-Elementen und alles innerhalb von pre und textarea. Nur CSS, das display oder white-space eines Elements ändert, kann ein entferntes Leerzeichen relevant machen.",
    },
    {
      question: "Wird mein HTML an einen Server gesendet?",
      answer:
        "Nein. Formatieren und Minifizieren passieren in deinem Browser, und das Tool lädt das Markup weder hoch noch speichert es.",
    },
  ],
};
