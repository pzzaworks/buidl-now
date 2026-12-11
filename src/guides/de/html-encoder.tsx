import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "HTML-Entitäten kodieren und dekodieren",
  features: [
    "& < > \" ' und / als HTML-Entitäten maskieren",
    "Dieselben Entitäten plus &apos; zurück in Zeichen dekodieren, jeweils eine Ebene",
    "Zwei bearbeitbare Felder, Kodieren und Dekodieren in beide Richtungen",
    "Nicht-ASCII-Text bleibt unverändert",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="HTML-Entitäten kodieren oder dekodieren">
        <P>
          Das Tool hat zwei Felder. Tippe oder füge Text in <strong>Klartext</strong> ein und
          klicke auf <strong>Kodieren</strong>, um <strong>HTML-kodierter Text</strong> mit der
          maskierten Version zu füllen. Füge maskierten Text ins untere Feld ein und klicke auf{" "}
          <strong>Dekodieren</strong>, um die Zeichen im oberen zurückzubekommen. Beide Felder
          bleiben bearbeitbar, du kannst also hin- und herwechseln; <strong>Zurücksetzen</strong>{" "}
          leert beide.
        </P>
        <Pre label="Klartext">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="HTML-kodierter Text">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          In eine Seite eingefügt, zeigt die kodierte Version das Markup als Text, statt einen
          Link zu erzeugen. So zeigen Dokumentationen HTML-Quelltext, und so verhindern Templates,
          dass Benutzereingaben zu Tags werden.
        </P>
      </Section>

      <Section title="Welche Zeichen kodiert werden">
        <Table
          caption="Zeichen, die der Encoder ersetzt"
          head={["Zeichen", "Entität", "Warum es wichtig ist"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "Leitet jede Entität ein, daher muss ein wörtliches & zuerst maskiert werden"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "Beginnt einen Tag"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "Beendet einen Tag"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "Beendet einen Attributwert in doppelten Anführungszeichen"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "Beendet einen Attributwert in einfachen Anführungszeichen"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "Von HTML nicht gefordert; aus zusätzlicher Vorsicht maskiert, unschädlich"],
          ]}
        />
        <P>
          Alles andere bleibt unverändert, auch Buchstaben mit Akzent, Symbole und Emoji:{" "}
          <C>café © 2024 →</C> bleibt genau so, wie es ist. Das ist richtig für Seiten, die als
          UTF-8 ausgeliefert werden, also heute fast jede Seite. Das Tool wandelt Zeichen nicht in
          benannte Entitäten wie <C>{"&copy;"}</C> oder <C>{"&eacute;"}</C> um.
        </P>
        <P>
          Die Regeln für Entitäten, auch Zeichenreferenzen genannt, stehen im{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          .
        </P>
      </Section>

      <Section title="Was Dekodieren versteht">
        <P>
          Dekodieren kehrt genau die Entitäten des Encoders um, plus <C>{"&apos;"}</C>:{" "}
          <C>{"&amp;"}</C>, <C>{"&lt;"}</C>, <C>{"&gt;"}</C>, <C>{"&quot;"}</C>, <C>{"&#39;"}</C>,{" "}
          <C>{"&#x2F;"}</C> und <C>{"&apos;"}</C>. So wird{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> zu{" "}
          <C>{"<p>Fish & Chips</p>"}</C>.
        </P>
        <P>Es ist kein vollständiger HTML-Entitäten-Decoder. Diese bleiben, wie sie sind:</P>
        <List>
          <Item>
            Andere benannte Entitäten wie <C>{"&copy;"}</C>, <C>{"&nbsp;"}</C> oder{" "}
            <C>{"&eacute;"}</C>.
          </Item>
          <Item>
            Numerische Referenzen in anderer Schreibweise wie <C>{"&#60;"}</C>, <C>{"&#x27;"}</C>{" "}
            oder das kleingeschriebene <C>{"&#x2f;"}</C>.
          </Item>
          <Item>
            Entitäten in anderer Groß-/Kleinschreibung wie <C>{"&QUOT;"}</C>.
          </Item>
        </List>
        <P>
          Dekodieren entfernt genau eine Ebene der Maskierung und ist damit die Umkehrung von
          Kodieren. Zweifach maskierter Text, <C>{"&amp;lt;b&amp;gt;"}</C>, wird zu{" "}
          <C>{"&lt;b&gt;"}</C>; dieses Ergebnis noch einmal zu dekodieren, ergibt <C>{"<b>"}</C>.
          So siehst du leicht, wie oft ein Wert maskiert wurde. Für numerische Referenzen beliebiger
          Zeichen dekodiert das{" "}
          <ToolLink id="unicode-escape" locale="de">
            Unicode-Escape-Tool
          </ToolLink>{" "}
          in seinem HTML-Modus die Formen <C>{"&#x...;"}</C> und <C>{"&#...;"}</C>.
        </P>
      </Section>

      <Section title="Maskierung und XSS">
        <P>
          Cross-Site-Scripting (XSS) entsteht, wenn Benutzereingaben als Markup in eine Seite
          gelangen. Das Kodieren der Eingabe macht aus <C>{"<script>alert(1)</script>"}</C>{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>, was der Browser als Text anzeigt
          und nie ausführt.
        </P>
        <P>
          Diese Art der Maskierung schützt zwei Stellen: Text zwischen Tags und Attributwerte in
          Anführungszeichen. Sie macht Eingaben nicht sicher in einem <C>{"<script>"}</C>-Block,
          einem Event-Handler wie <C>onclick</C>, einer URL (ein <C>javascript:</C>-Link braucht
          überhaupt keine Sonderzeichen), CSS oder einem Attribut ohne Anführungszeichen. Das{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>{" "}
          beschreibt die Regel für jeden Kontext.
        </P>
        <P>
          Im Anwendungscode verlässt du dich besser auf die Maskierung deines Frameworks: React,
          Vue, Angular, Svelte und die meisten serverseitigen Template-Engines maskieren
          interpolierte Werte standardmäßig. Nutze dieses Tool für einmalige Aufgaben, etwa um
          HTML-Beispiele in Dokumentation zu schreiben, ein Snippet für ein CMS-Feld vorzubereiten
          oder zu prüfen, wie ein Wert maskiert aussieht.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Kodieren und Dekodieren sind einfache Textersetzungen in deinem Browser. Das Tool sendet
          nichts über das Netzwerk und speichert nichts.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="de">
              URL-Encoder
            </ToolLink>{" "}
            für Werte in einer URL oder einem Query-String.
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="de">
              Strings maskieren und demaskieren
            </ToolLink>{" "}
            mit Backslash-Sequenzen wie <C>{"\\n"}</C> und <C>{'\\"'}</C>, wie in String-Literalen.
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="de">
              HTML-Formatter
            </ToolLink>
            , um Markup einzurücken, bevor du es maskierst.
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="de">
              Markdown zu HTML
            </ToolLink>
            , um das Markup überhaupt erst zu erzeugen.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie maskiere ich HTML-Sonderzeichen?",
      answer:
        "Füge den Text in Klartext ein und klicke auf Kodieren. Die Zeichen & < > \" ' und / werden durch &amp; &lt; &gt; &quot; &#39; und &#x2F; ersetzt, alles andere bleibt unverändert.",
    },
    {
      question: "Wie dekodiere ich HTML-Entitäten?",
      answer:
        "Füge den kodierten Text in HTML-kodierter Text ein und klicke auf Dekodieren. Dekodiert werden &amp; &lt; &gt; &quot; &#39; &#x2F; und &apos;. Andere benannte und numerische Entitäten wie &copy; oder &#60; bleiben, wie sie sind.",
    },
    {
      question: "Verhindert HTML-Kodierung XSS?",
      answer:
        "Sie verhindert XSS in Text zwischen Tags und in Attributwerten mit Anführungszeichen. Nicht ausreichend ist sie in Script-Blöcken, Event-Handler-Attributen, URLs, CSS oder Attributen ohne Anführungszeichen, die jeweils eine eigene Kodierung oder Validierung brauchen.",
    },
    {
      question: "Warum werden Buchstaben mit Akzent und Emoji nicht kodiert?",
      answer:
        "Sie haben in HTML keine besondere Bedeutung. Auf einer als UTF-8 ausgelieferten Seite können sie unverändert erscheinen, daher maskiert das Tool nur die Zeichen, die das Markup verändern können.",
    },
  ],
};
