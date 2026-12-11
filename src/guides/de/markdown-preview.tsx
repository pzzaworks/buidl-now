import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Markdown-Vorschau: gerendertes Markdown schon beim Tippen sehen",
  features: [
    "Live-Vorschau, die sich bei jedem Tastendruck aktualisiert",
    "CommonMark-Syntax plus Tabellen, Durchstreichen und Aufgabenlisten",
    "Nackte URLs werden zu Links",
    "Einfache Zeilenumbrüche bleiben Zeilenumbrüche",
    "Rohes HTML ist erlaubt und wird vor dem Rendern bereinigt",
    "Generierte HTML-Ausgabe mit Kopier-Button",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Markdown live in der Vorschau ansehen">
        <P>
          Tippe oder füge Markdown in <strong>Markdown-Eingabe</strong> ein. Der Bereich{" "}
          <strong>Live-Vorschau</strong> rendert es schon beim Tippen, ohne dass du einen Button
          drücken musst, und das Feld <strong>Generiertes HTML</strong> darunter zeigt das HTML
          hinter der Vorschau, bereit zum Kopieren in eine Seite, ein CMS oder eine
          E-Mail-Vorlage. Bei leerer Eingabe zeigt die Vorschau stattdessen einen kurzen
          Platzhaltertext.
        </P>
        <Pre label="Markdown-Eingabe">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="Generiertes HTML">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          Über die Grundsyntax hinaus ist dreierlei passiert: Der einfache Zeilenumbruch wurde zu
          einem <C>{"<br>"}</C>, die nackte URL wurde zu einem Link, und <C>~~one~~</C> wurde zu
          durchgestrichenem Text.
        </P>
      </Section>

      <Section title="Welches Markdown unterstützt wird">
        <P>
          Das Tool rendert mit{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>, das der{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark-Spezifikation</Ext> folgt und die
          Tabellen und das Durchstreichen aus{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext> ergänzt. Das
          Tool fügt obendrein GFM-Aufgabenlisten hinzu. Vier Optionen von markdown-it sind
          eingeschaltet:
        </P>
        <Table
          caption="Render-Optionen und ihre Wirkung"
          head={["Option", "Wirkung", "Beispiel"]}
          rows={[
            ["Zeilenumbrüche", "Ein einfacher Zeilenumbruch innerhalb eines Absatzes wird zu <br>", "Zwei Zeilen bleiben zwei Zeilen"],
            ["Linkify", "Nackte URLs werden zu Links", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "Gerade Anführungszeichen werden typografisch, (c) wird zu ©, ... wird zu …",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            ["HTML", "Rohe HTML-Tags in der Eingabe werden nach dem Bereinigen gerendert", <C key="e">{"<kbd>Ctrl</kbd>"}</C>],
          ]}
        />
        <P>
          Überschriften, Hervorhebungen, Links, Bilder, Blockzitate, nummerierte und
          unnummerierte Listen, Inline-Code, umzäunte Codeblöcke, horizontale Linien und
          Pipe-Tabellen werden alle gerendert. Ein umzäunter Block mit Sprache, etwa{" "}
          <C>```js</C>, erhält <C>class=&quot;language-js&quot;</C> an seinem <C>code</C>-Element,
          damit ein Highlighter auf deiner eigenen Website ihn aufgreifen kann; die Vorschau selbst
          färbt Code nicht ein.
        </P>
      </Section>

      <Section title="Aufgabenlisten">
        <P>
          Ein Listenpunkt, der mit <C>[ ]</C> oder <C>[x]</C> (oder <C>[X]</C>) gefolgt von einem
          Leerzeichen beginnt, wird wie auf GitHub zu einer Checkbox. Die Checkboxen sind
          deaktiviert, sie zeigen also den im Markdown geschriebenen Zustand und lassen sich in der
          Vorschau nicht anhaken. Punkte ohne Markierung in derselben Liste behalten ihr
          Aufzählungszeichen.
        </P>
        <Pre label="Markdown-Eingabe">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="Generiertes HTML">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          Die Klassennamen sind dieselben wie bei GitHub, daher funktionieren Stylesheets für
          Aufgabenlisten im GitHub-Stil auch mit dem kopierten HTML. Die Markierung muss am Anfang
          des Punkts stehen und von einem Leerzeichen gefolgt werden: <C>- [ ]x</C> bleibt ein
          normaler Listenpunkt mit dem Text <C>[ ]x</C>. Aufgabenlisten funktionieren auch in
          nummerierten, verschachtelten und lockeren Listen.
        </P>
      </Section>

      <Section title="Unterschiede zu GitHub">
        <P>
          Die Vorschau ist nah an GitHub, aber nicht identisch, und das ist wichtig, wenn du eine
          README vor dem Pushen prüfst:
        </P>
        <Table
          caption="Wo die Vorschau von GitHub abweicht"
          head={["Eingabe", "Diese Vorschau", "GitHub-README"]}
          rows={[
            [<C key="i">Text[^1]</C>, "Keine Fußnote; [^1] mit einer Definition wird als Link gerendert", "Eine nummerierte Fußnote"],
            ["Ein einfacher Zeilenumbruch", "Ein <br>-Zeilenumbruch", "Ein Leerzeichen; die Zeilen werden verbunden"],
            [<C key="i">{'"quotes"'}</C>, "Typografische Anführungszeichen", "Gerade Anführungszeichen"],
          ]}
        />
        <P>
          In Issues und Pull-Request-Kommentaren macht GitHub einfache Zeilenumbrüche durchaus zu{" "}
          <C>{"<br>"}</C>, dort stimmt die Vorschau also überein. Für README-Dateien beendest du
          eine Zeile mit zwei Leerzeichen oder einem Backslash, wenn du einen harten Umbruch
          brauchst, den auch GitHub anzeigt.
        </P>
      </Section>

      <Section title="Rohes HTML und Sicherheit">
        <P>
          Markdown erlaubt rohes HTML, daher kann eine eingefügte README Tags enthalten. Bevor
          etwas angezeigt wird, durchläuft das gerenderte HTML{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>, das Skripte und
          Event-Handler-Attribute entfernt. markdown-it weigert sich außerdem, <C>javascript:</C>
          -URLs zu verlinken, und lässt sie als normalen Text stehen:
        </P>
        <Pre label="Markdown-Eingabe">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="Generiertes HTML">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          Das Generierte HTML ist diese bereinigte Version. Wenn du es in eine andere Website
          einfügst, sollte diese Website Inhalte, die sie nicht selbst geschrieben hat, trotzdem
          bereinigen.
        </P>
      </Section>

      <Section title="Datenschutz">
        <P>
          Das Rendern passiert in deinem Browser; das Markdown wird weder hochgeladen noch
          gespeichert. Eine Ausnahme ergibt sich aus dem Inhalt selbst: Ein Bild wie{" "}
          <C>![logo](https://example.com/logo.png)</C> lädt dein Browser von dieser Adresse, um es
          in der Vorschau anzuzeigen, wie jedes Bild auf einer Webseite.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Um Markdown ohne Live-Vorschau zu HTML zu konvertieren, nutze{" "}
          <ToolLink id="markdown-html" locale="de">
            Markdown zu HTML
          </ToolLink>
          . Beginne eine Projekt-README mit dem{" "}
          <ToolLink id="readme-generator" locale="de">
            README-Generator
          </ToolLink>{" "}
          und sieh sie dir hier in der Vorschau an. Räume generiertes Markup mit dem{" "}
          <ToolLink id="html-formatter" locale="de">
            HTML-Formatter
          </ToolLink>{" "}
          auf oder baue mit dem{" "}
          <ToolLink id="ascii-table" locale="de">
            ASCII-Tabellen-Generator
          </ToolLink>{" "}
          aus Daten eine Markdown-Tabelle.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie sehe ich Markdown online in der Vorschau an?",
      answer:
        "Tippe oder füge Markdown in die Eingabe ein. Die Live-Vorschau aktualisiert sich beim Tippen, und das Feld Generiertes HTML darunter zeigt das HTML, das du kopieren kannst.",
    },
    {
      question: "Unterstützt die Vorschau GitHub Flavored Markdown?",
      answer:
        "Größtenteils. Tabellen, Durchstreichen, Checkboxen für Aufgabenlisten und automatische Links werden gerendert. Fußnoten nicht, und einfache Zeilenumbrüche werden zu Zeilenumbrüchen, was GitHub in Kommentaren macht, aber nicht in README-Dateien.",
    },
    {
      question: "Kann ich HTML im Markdown verwenden?",
      answer:
        "Ja. Rohe HTML-Tags werden gerendert, aber die Ausgabe wird vorher bereinigt, daher werden Skripte, Event-Handler-Attribute und javascript:-Links entfernt oder als Text belassen.",
    },
    {
      question: "Warum sehen meine Anführungszeichen im HTML anders aus?",
      answer:
        "Die Option Typographer ist eingeschaltet, daher werden gerade Anführungszeichen zu typografischen, und Folgen wie (c) und ... werden zu © und …. GitHub macht das nicht.",
    },
    {
      question: "Wird mein Markdown an einen Server gesendet?",
      answer:
        "Nein. Es wird in deinem Browser gerendert und nicht gespeichert. Im Markdown referenzierte Bilder werden von ihren URLs geladen, damit die Vorschau sie anzeigen kann.",
    },
  ],
};
