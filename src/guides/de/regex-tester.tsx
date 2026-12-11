import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Regex-Tester: reguläre Ausdrücke in JavaScript online testen",
  features: [
    "Ein Pattern mit der JavaScript-Regex-Engine des Browsers gegen Text testen",
    "Flags g, i, m, s, u und die übrigen, die JavaScript unterstützt",
    "Jeder Treffer mit Position und Capture-Gruppen",
    "Fehlermeldung der Engine bei ungültigen Patterns oder Flags",
    "Alle Treffer als Text kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Einen regulären Ausdruck testen">
        <P>
          Tippe ein Pattern ohne die umschließenden Slashes in{" "}
          <strong>Regulärer-Ausdruck-Pattern</strong>, setze die <strong>Flags</strong> (das Feld
          startet mit <C>g</C>) und füge deinen Text in <strong>Test-String</strong> ein. Die
          Ergebnisse aktualisieren sich, sobald sich eines der drei Felder ändert, egal ob du
          tippst, einfügst oder löschst.
        </P>
        <P>
          Unter <strong>Treffer</strong> bekommst du die Anzahl und einen Eintrag pro Treffer: den
          gefundenen Text, seine <strong>Position</strong> (ein nullbasierter Zeichenindex im
          Test-String) und, wenn das Pattern Capture-Gruppen hat, die <strong>Gruppen</strong> als{" "}
          <C>$1</C>, <C>$2</C> und so weiter. Wenn nichts passt, siehst du{" "}
          <strong>Keine Treffer gefunden</strong>.
        </P>
        <Pre label="Pattern, Flags und Test-String">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="Treffer (2)">{`
Treffer 1: "alice@example.com"
Position: 0
Gruppen: $1="alice", $2="example"
Treffer 2: "bob@test.com"
Position: 19
Gruppen: $1="bob", $2="test"
`}</Pre>
        <P>
          Der Kopier-Button neben der Anzahl legt die ganze Liste in deine Zwischenablage, einen
          Treffer pro Zeile:
        </P>
        <Pre label="Kopierter Text">{`
Treffer 1: "alice@example.com" (Position: 0) [Gruppen: $1="alice", $2="example"]
Treffer 2: "bob@test.com" (Position: 19) [Gruppen: $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="Flags">
        <P>
          Das Pattern wird mit dem <C>RegExp</C> von JavaScript kompiliert, Syntax und Flags sind
          also die der{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            regulären Ausdrücke in JavaScript
          </Ext>
          , definiert in der{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript-Spezifikation
          </Ext>
          . Ein Pattern, das hier funktioniert, funktioniert genauso in Node.js und in
          Browser-Code.
        </P>
        <Table
          caption="Regex-Flags und ihre Wirkung, mit Ergebnissen aus diesem Tool"
          head={["Flag", "Wirkung", "Beispiel"]}
          rows={[
            [
              <C key="f">g</C>,
              "Findet jeden Treffer. Ohne das Flag wird nur der erste Treffer aufgeführt.",
              "Das E-Mail-Pattern oben ergibt mit g 2 Treffer und ohne 1.",
            ],
            [
              <C key="f">i</C>,
              "Ignoriert Groß-/Kleinschreibung.",
              <span key="e">
                <C>error</C> mit <C>gi</C> findet Error, error und ERROR.
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> und <C>$</C> passen an jedem Zeilenumbruch, nicht nur an Anfang und Ende.
              </span>,
              <span key="e">
                <C>^\w+</C> auf zwei Zeilen: 1 Treffer mit <C>g</C>, 2 mit <C>gm</C>.
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> passt auch auf Zeilenumbrüche.
              </span>,
              <span key="e">
                <C>a.c</C> findet <C>a</C>, Zeilenumbruch, <C>c</C> nur mit <C>s</C>.
              </span>,
            ],
            [<C key="f">u</C>, "Unicode-Modus: Codepoints, \\u{...}-Escapes und Property-Escapes wie \\p{L}.", "-"],
          ]}
        />
        <P>
          Die Engine akzeptiert außerdem <C>y</C> (sticky), <C>d</C> (Match-Indizes) und{" "}
          <C>v</C> (den neueren Unicode-Sets-Modus) in Browsern, die sie unterstützen. Buchstaben,
          die sie nicht kennt, erzeugen einen Fehler.
        </P>
      </Section>

      <Section title="Fehler und Überraschungen">
        <Table
          caption="Ungültige Patterns und Flags und die angezeigte Meldung"
          head={["Eingabe", "Meldung (Chromium, Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          Die Meldung kommt vom Browser, daher formulieren Firefox und Safari sie anders. Ein paar
          weitere Dinge, die du wissen solltest:
        </P>
        <List>
          <Item>
            <strong>Benannte Gruppen werden nummeriert.</strong>{" "}
            <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C> auf <C>v2024-05 and 2025-11</C> listet{" "}
            <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C> auf; die Namen werden nicht angezeigt.
          </Item>
          <Item>
            <strong>Gruppen, die nicht beteiligt waren</strong>, werden mit{" "}
            <C>(nicht getroffen)</C> markiert: <C>(a)(b)?</C> auf <C>a ab</C> ergibt{" "}
            <C>$1=&quot;a&quot;, $2 (nicht getroffen)</C> für den ersten Treffer und{" "}
            <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C> für den zweiten. Eine Gruppe, die einen leeren
            String gefunden hat, erscheint als <C>&quot;&quot;</C>, sodass die beiden Fälle
            unterscheidbar bleiben.
          </Item>
          <Item>
            <strong>Nur einmal escapen.</strong> Tippe das Pattern so, wie du es zwischen Slashes
            schreiben würdest: <C>\d+</C>, nicht das verdoppelte <C>\\d+</C>, das du in einem String
            im Quellcode brauchst.
          </Item>
          <Item>
            <strong>Leere Treffer werden aufgeführt.</strong> Patterns, die nichts matchen können,
            etwa <C>a*</C> oder <C>^</C>, passen auch auf den leeren String zwischen Zeichen. Das
            Tool rückt nach jedem leeren Treffer um ein Zeichen weiter, wie es{" "}
            <C>String.prototype.matchAll</C> tut, daher ergibt <C>a*</C> auf <C>baac</C> 4 Treffer:{" "}
            <C>&quot;&quot;</C> bei 0, <C>&quot;aa&quot;</C> bei 1, <C>&quot;&quot;</C> bei 3 und{" "}
            <C>&quot;&quot;</C> bei 4. Mit <C>u</C> oder <C>v</C> rückt es um einen ganzen Codepoint
            weiter, sodass ein Emoji nie zerteilt wird.
          </Item>
          <Item>
            <strong>Lange Ergebnisse werden gekappt.</strong> Die Anzahl umfasst jeden Treffer, aber
            nur die ersten 1.000 werden aufgeführt und kopiert, mit einem entsprechenden Hinweis.
          </Item>
        </List>
      </Section>

      <Section title="Patterns für Web3-Daten">
        <P>
          Ein schneller Weg, Hex-Werte aus Logs, Traces oder Explorer-Seiten herauszuziehen, ist
          eine Zeichenklasse mit fester Länge. <C>0x[0-9a-fA-F]{"{40}"}</C> findet EVM-Adressen:
        </P>
        <Pre label="Test-String">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="Treffer (1)">{`
Treffer 1: "0x52908400098527886E0F7030069857D2E4169EE7"
Position: 3
`}</Pre>
        <P>
          Nimm <C>{"0x[0-9a-fA-F]{64}"}</C> für Transaktions-Hashes und Storage-Slots und{" "}
          <C>{"0x[0-9a-fA-F]{8}"}</C> für Funktionsselektoren. Eine Regex prüft nur die Form: Um die
          Prüfsumme einer Adresse zu verifizieren, nutze das{" "}
          <ToolLink id="address-checksum" locale="de">Adress-Prüfsummen-Tool</ToolLink>.
        </P>
      </Section>

      <Section title="Verwandte Tools und Datenschutz">
        <P>
          Brauchst du ein Ausgangs-Pattern für E-Mails, URLs oder Datumsangaben? Der{" "}
          <ToolLink id="regex-generator" locale="de">Regex-Generator</ToolLink> baut gängige
          Patterns mit Erklärung. Um die gefundenen Zeilen aufzuräumen, sortiere und dedupliziere
          sie mit dem <ToolLink id="line-sorter" locale="de">Zeilensortierer</ToolLink>.
        </P>
        <P>
          Patterns und Test-Strings werden von der JavaScript-Engine in deinem Browser
          ausgewertet. Das Tool macht damit keine Netzwerkanfrage und speichert nichts, du kannst
          also mit echten Logzeilen testen.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Welche Regex-Variante verwendet dieser Tester?",
      answer:
        "JavaScript. Das Pattern wird mit dem RegExp des Browsers kompiliert, Syntax, Flags und Fehlermeldungen sind also dieselben wie in Browser-JavaScript und Node.js. Lookbehind, benannte Gruppen und Unicode-Property-Escapes funktionieren in aktuellen Browsern.",
    },
    {
      question: "Warum findet meine Regex nur den ersten Treffer?",
      answer:
        "Das Flag g fehlt. Ohne g wird nur der erste Treffer aufgeführt. Das Feld Flags startet mit g, prüfe also, ob es entfernt wurde.",
    },
    {
      question: "Wie matche ich über mehrere Zeilen?",
      answer:
        "Füge m hinzu, damit ^ und $ an Anfang und Ende jeder Zeile passen, und füge s hinzu, damit der Punkt auch Zeilenumbrüche matcht.",
    },
    {
      question: "Was bedeutet Position in den Ergebnissen?",
      answer:
        "Es ist der nullbasierte Index des ersten Zeichens des Treffers im Test-String. Position 0 ist das allererste Zeichen.",
    },
    {
      question: "Werden meine Test-Strings an einen Server gesendet?",
      answer:
        "Nein. Das Matching läuft in deinem Browser mit dessen eigener Regex-Engine, und das Tool sendet oder speichert nicht, was du eingibst.",
    },
  ],
};
