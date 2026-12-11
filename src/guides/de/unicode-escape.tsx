import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Unicode escapen und unescapen: \\u, \\U, CSS und HTML",
  features: [
    "Text als JavaScript-\\uXXXX-, Python-\\u- / \\U-, CSS-\\XXXX- oder HTML-&#x...;-Sequenzen escapen",
    "Dieselben vier Formate zurück in Text dekodieren",
    "Emojis und andere Zeichen über U+FFFF werden verarbeitet, in JavaScript als Surrogatpaare",
    "Option, jedes Zeichen zu escapen, auch ASCII",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Unicode-Text escapen oder unescapen">
        <P>
          Wähle <strong>Kodieren</strong> oder <strong>Dekodieren</strong>, such dir ein{" "}
          <strong>Escape-Format</strong> aus (<strong>JavaScript</strong>, <strong>Python</strong>,{" "}
          <strong>CSS</strong> oder <strong>HTML</strong>), füge deinen Text ein und klicke auf den Button{" "}
          <strong>Kodieren</strong> bzw. <strong>Dekodieren</strong> unter der Eingabe. Die Zeile
          unter den Format-Buttons zeigt die Syntax des gewählten Formats. Das Ergebnis erscheint
          in <strong>Escapte Ausgabe</strong> bzw. <strong>Dekodierter Text</strong> mit einem Kopier-Button.
        </P>
        <P>
          Beim Kodieren bleiben druckbare ASCII-Zeichen (Leerzeichen bis <C>~</C>, U+0020 bis U+007E) unverändert,
          und alles andere wird escapet, auch Zeilenumbrüche und Tabs. Setze ein Häkchen bei{" "}
          <strong>Alle Zeichen kodieren (einschließlich ASCII)</strong>, um jedes Zeichen zu escapen.
        </P>
        <Table
          caption="Der Text café 😀, gefolgt von einem Zeilenumbruch, in jedem Format escapet"
          head={["Format", "Escapte Ausgabe"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          Mit aktivierter Option „Alle Zeichen kodieren“ wird <C>Hi!</C> in JavaScript zu <C>{"\\u0048\\u0069\\u0021"}</C>,
          in CSS zu <C>{"\\48 \\69 \\21 "}</C> und in HTML zu <C>{"&#x48;&#x69;&#x21;"}</C>.
        </P>
      </Section>

      <Section title="Die vier Formate">
        <List>
          <Item>
            <strong>JavaScript</strong>: <C>{"\\u"}</C> und genau vier Hex-Ziffern, die Syntax
            von{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              ECMAScript-String-Literalen
            </Ext>{" "}
            und von JSON-Strings (
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>). Ein
            Zeichen über U+FFFF passt nicht in vier Ziffern und wird daher als sein UTF-16-Surrogatpaar
            geschrieben: 😀 (U+1F600) wird zu <C>{"\\ud83d\\ude00"}</C>.
          </Item>
          <Item>
            <strong>Python</strong>: <C>{"\\u"}</C> mit vier Ziffern für die Basic Multilingual
            Plane und <C>{"\\U"}</C> mit acht Ziffern darüber, wie in{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              den Escape-Sequenzen von Python
            </Ext>{" "}
            beschrieben. 😀 wird zu <C>{"\\U0001f600"}</C>.
          </Item>
          <Item>
            <strong>CSS</strong>: ein Backslash und eine bis sechs Hex-Ziffern, gefolgt von einem Leerzeichen, das
            das Escape beendet, gemäß{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>.
            Dieses Leerzeichen gehört zum Escape und wird nicht angezeigt. In <C>café 😀</C> folgen auf das{" "}
            <C>{"\\e9"}</C>-Escape in der Ausgabe des Tools daher zwei Leerzeichen:
            eines beendet das Escape, das andere ist das Leerzeichen aus dem Text.
          </Item>
          <Item>
            <strong>HTML</strong>: eine hexadezimale numerische Zeichenreferenz,{" "}
            <C>{"&#x"}</C>, der Codepoint und <C>;</C>, wie im{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              HTML-Standard
            </Ext>{" "}
            definiert.
          </Item>
        </List>
        <P>Alle vier Formate schreiben Hex-Ziffern beim Kodieren in Kleinbuchstaben und akzeptieren beim Dekodieren beide Schreibweisen.</P>
      </Section>

      <Section title="Was Dekodieren akzeptiert">
        <Table
          caption="Beispiele zum Dekodieren"
          head={["Format", "Escapte Eingabe", "Dekodierter Text"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          Surrogatpaare in JavaScript-Eingaben werden wieder zu einem Zeichen zusammengefügt. Der HTML-Modus
          liest sowohl hexadezimale (<C>{"&#x48;"}</C>) als auch dezimale (<C>{"&#105;"}</C>) Referenzen.
          Alles, was das gewählte Format nicht erkennt, bleibt unverändert:
        </P>
        <List>
          <Item>
            Die JavaScript-Formen <C>{"\\u{1F600}"}</C> und <C>{"\\x41"}</C> sowie Escapes wie{" "}
            <C>{"\\n"}</C>.
          </Item>
          <Item>
            Benannte Escapes in Python wie <C>{"\\N{BULLET}"}</C>.
          </Item>
          <Item>
            Benannte HTML-Entities wie <C>{"&amp;"}</C> oder <C>{"&eacute;"}</C>; für die gängigen nutze den{" "}
            <ToolLink id="html-encoder" locale="de">HTML-Entity-Decoder</ToolLink>.
          </Item>
        </List>
        <P>
          Eine Sequenz, die einen Codepoint jenseits von U+10FFFF bezeichnet, etwa das CSS-Escape{" "}
          <C>{"\\110000"}</C>, lässt sich nicht dekodieren, und die Ausgabe zeigt{" "}
          <C>Fehler: Ungültige Eingabe</C>.
        </P>
      </Section>

      <Section title="Typische Einsatzzwecke">
        <List>
          <Item>
            <strong>Unsichtbare Zeichen finden.</strong> Kodiere einen String, der partout nicht matchen will,
            und ein Zero-Width Space taucht als <C>{"\\u200b"}</C> auf, ein geschütztes Leerzeichen als{" "}
            <C>{"\\u00a0"}</C>.
          </Item>
          <Item>
            <strong>Quelldateien nur mit ASCII.</strong> Manche Build-Tools, Java-Properties-Dateien und
            ältere Systeme verlangen, dass Nicht-ASCII-Text als <C>{"\\uXXXX"}</C>-Escapes geschrieben wird.
          </Item>
          <Item>
            <strong>CSS-Icons und -Inhalte.</strong> Icon-Fonts und die Eigenschaft <C>content</C>{" "}
            verweisen oft per Codepoint auf Zeichen, etwa <C>{'content: "\\2192"'}</C> für →.
          </Item>
          <Item>
            <strong>Logs und JSON lesen.</strong> Serializer escapen Nicht-ASCII-Text oft; dekodiere
            ihn, um das Original zu lesen.
          </Item>
        </List>
        <P>
          Das Kodieren escapet nur Zeichen außerhalb des druckbaren ASCII-Bereichs. Anführungszeichen und
          Backslashes werden nicht escapet, die Ausgabe ist also für sich allein kein vollständiges String-Literal; dafür nutze
          zusätzlich das <ToolLink id="escape-unescape" locale="de">Escape-/Unescape-Tool</ToolLink>.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Escapen und Unescapen laufen in deinem Browser. Das Tool sendet nichts über das Netzwerk und
          speichert nichts.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="de">URL-Encoder</ToolLink> für prozentkodierte UTF-8-Bytes.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="de">Punycode-Konverter</ToolLink> für internationalisierte
            Domainnamen.
          </Item>
          <Item>
            <ToolLink id="hex-text" locale="de">Text zu Hex</ToolLink> und{" "}
            <ToolLink id="binary-text" locale="de">Text zu Binär</ToolLink> für eine Ansicht auf Byte-Ebene.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich Text in \\u-Escape-Sequenzen um?",
      answer:
        "Wähle Kodieren und das Format JavaScript, füge den Text ein und klicke auf Kodieren. Zeichen außerhalb des druckbaren ASCII-Bereichs werden zu \\uXXXX, zum Beispiel wird é zu \\u00e9.",
    },
    {
      question: "Wie werden Emojis in JavaScript escapet?",
      answer:
        "Als UTF-16-Surrogatpaar aus zwei \\u-Escapes, weil \\u genau vier Hex-Ziffern nimmt. 😀 (U+1F600) wird zu \\ud83d\\ude00. In Python ist es \\U0001f600.",
    },
    {
      question: "Wie dekodiere ich \\u0048\\u0069?",
      answer:
        "Wähle Dekodieren und das Format JavaScript oder Python, füge den escapten Text ein und klicke auf Dekodieren. \\u0048\\u0069 wird zu Hi dekodiert.",
    },
    {
      question: "Warum hat die CSS-Ausgabe nach jedem Escape ein Leerzeichen?",
      answer:
        "In CSS kann ein Hex-Escape bis zu sechs Ziffern lang sein, und ein einzelnes Leerzeichen danach beendet das Escape. Das Leerzeichen gehört zum Escape und wird auf der Seite nicht angezeigt.",
    },
  ],
};
