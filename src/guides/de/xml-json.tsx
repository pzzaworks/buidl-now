import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "XML-zu-JSON-Konverter und JSON zurück zu XML",
  features: [
    "XML schon beim Tippen in JSON umwandeln, mit dem XML-Parser des Browsers",
    "Attribute werden auf ein @attributes-Objekt abgebildet, Text neben Attributen oder Kindelementen auf #text",
    "Wiederholte Kindelemente werden zu Arrays gruppiert",
    "JSON zurück in eingerücktes, escaptes XML umwandeln",
    "Zeigt den Bericht des Parsers bei fehlerhaftem XML",
    "Tauschen-Button, um die Richtung umzukehren",
  ],
  body: (
    <>
      <Section title="XML in JSON umwandeln">
        <P>
          Füge XML in das Feld <strong>XML</strong> ein, und das Feld <strong>JSON</strong> darunter
          füllt sich schon beim Tippen, mit 2 Leerzeichen formatiert. Es geht auch umgekehrt: Bearbeite
          das JSON, und das XML wird neu aufgebaut. Der runde Button <strong>Tauschen</strong> zwischen den
          Feldern kehrt die Richtung um: Das Feld, das unten war, rückt als Quelle nach oben und
          wird erneut umgewandelt, sodass das untere Feld immer zum oberen passt.
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="Wie XML auf JSON abgebildet wird">
        <P>
          XML und JSON haben nicht dasselbe Datenmodell: XML hat Attribute, gemischten Text und
          geordnete Elemente mit wiederholten Namen, während JSON Objekte, Arrays und typisierte Werte hat.
          Es gibt keine einheitliche Standardabbildung zwischen beiden. Dieses Tool verwendet die folgenden Regeln:
        </P>
        <Table
          caption="Abbildungsregeln von XML zu JSON"
          head={["XML", "JSON"]}
          rows={[
            ["Wurzelelement", "Ein Objekt mit einem Schlüssel, dem Namen der Wurzel"],
            ["Element nur mit Text", <span key="t">Ein String: <C>{`"title": "Dune"`}</C></span>],
            ["Leeres Element", <span key="e">Ein leerer String: <C>{`<b/>`}</C> ergibt <C>{`"b": ""`}</C></span>],
            ["Attribute", <span key="a">Ein <C>@attributes</C>-Objekt aus Strings</span>],
            ["Text in einem Element, das Attribute oder Kindelemente hat", <span key="x">Ein Schlüssel <C>#text</C></span>],
            ["Kindelement, das einmal vorkommt", "Ein Schlüssel, der seinen Wert enthält"],
            ["Kindelement, das sich wiederholt", "Ein Schlüssel, der ein Array von Werten enthält"],
          ]}
        />
        <Pre label="Text neben Attributen">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          Jeder Wert ist ein String, auch Zahlen wie <C>&quot;9.99&quot;</C> und{" "}
          <C>&quot;42&quot;</C>, weil XML keinen Zahlentyp hat. Wandle sie in deinem eigenen Code um, wenn
          du Zahlen brauchst.
        </P>
      </Section>

      <Section title="Grenzfälle, auf die du achten solltest">
        <List>
          <Item>
            <strong>Ein Element oder mehrere.</strong> Ein Kind, das einmal vorkommt, ist ein Wert, dasselbe
            Kind, das zweimal vorkommt, ist ein Array. Code, der das JSON liest, sollte beides akzeptieren, sonst
            bringt ihn ein Feed mit einem einzigen <C>&lt;tag&gt;</C> zum Absturz.
          </Item>
          <Item>
            <strong>Gemischter Inhalt.</strong> Text zwischen Kindelementen landet unter{" "}
            <C>#text</C>, jedes Stück getrimmt und mit einem Leerzeichen verbunden:{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C> wird zu{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>. Die Position des Texts
            relativ zu den Kindelementen bleibt nicht erhalten, daher eignet sich diese Abbildung besser für Daten-XML
            als für Dokumente wie XHTML.
          </Item>
          <Item>
            <strong>Kommentare und CDATA.</strong> Kommentare werden ignoriert. CDATA-Inhalt bleibt als
            einfacher Text erhalten: <C>{`<a><![CDATA[x < y]]></a>`}</C> ergibt <C>{`"a": "x < y"`}</C>.
          </Item>
          <Item>
            <strong>Leerraum.</strong> Text wird an beiden Enden getrimmt.
          </Item>
          <Item>
            <strong>Namespaces.</strong> Namen mit Präfix wie <C>soap:Body</C> bleiben so, wie sie
            geschrieben sind, und <C>xmlns</C>-Deklarationen erscheinen als gewöhnliche Attribute.
          </Item>
          <Item>
            <strong>Fehlerhaftes XML.</strong> Die Meldung beginnt mit <C>Ungültiges XML:</C>, gefolgt vom
            eigenen Bericht des Browsers, der das Problem benennt, etwa ein nicht geschlossenes Tag. Der
            Wortlaut unterscheidet sich zwischen Chrome, Firefox und Safari.
          </Item>
        </List>
        <P>
          Der Parser ist der{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>{" "}
          des Browsers im XML-Modus, der die Wohlgeformtheit gemäß{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext> durchsetzt. Um die genaue Zeile eines Syntaxfehlers
          zu finden, lass das Dokument durch den{" "}
          <ToolLink id="xml-formatter" locale="de">XML-Formatter</ToolLink> laufen.
        </P>
      </Section>

      <Section title="JSON in XML umwandeln">
        <P>
          Wenn du ins JSON-Feld tippst, wird das XML mit 2 Leerzeichen Einrückung neu aufgebaut, nach denselben
          Regeln in umgekehrter Richtung: <C>@attributes</C> wird zu Attributen, <C>#text</C> wird zum Text,
          ein Array wird zu wiederholten Elementen und <C>null</C> zu einem selbstschließenden Tag. Im Text werden{" "}
          <C>&amp;</C>, <C>&lt;</C> und <C>&gt;</C> als <C>&amp;amp;</C>,{" "}
          <C>&amp;lt;</C> und <C>&amp;gt;</C> geschrieben, und Attributwerte escapen außerdem <C>&quot;</C> als{" "}
          <C>&amp;quot;</C>, sodass das Ergebnis immer wohlgeformt ist.
        </P>
        <Pre label="JSON zu XML">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="Escapter Text und Attribute">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML hat ein einziges Wurzelelement. Ein JSON-Objekt mit einem Schlüssel auf oberster Ebene verwendet diesen Schlüssel als
            Wurzel. Bei mehreren Schlüsseln auf oberster Ebene oder einem Schlüssel, der ein Array enthält, werden die Elemente
            in <C>&lt;root&gt;</C> eingeschlossen: <C>{`{"a":1,"b":2}`}</C> ergibt{" "}
            <C>{`<root>`}</C> mit <C>{`<a>1</a>`}</C> und <C>{`<b>2</b>`}</C> darin. Ein Array auf oberster Ebene
            wird genauso eingeschlossen, mit einem <C>&lt;item&gt;</C> pro Eintrag.
          </Item>
          <Item>
            <C>#text</C> neben Kindelementen wird in einer eigenen Zeile vor diese geschrieben:{" "}
            <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C> ergibt <C>{`<p>`}</C> mit der Zeile{" "}
            <C>Hello !</C>, gefolgt von <C>{`<b>world</b>`}</C>.
          </Item>
          <Item>Schlüssel müssen gültige XML-Namen sein; ein Schlüssel mit Leerzeichen erzeugt ein ungültiges Tag.</Item>
        </List>
      </Section>

      <Section title="Läuft in deinem Browser">
        <P>
          Beide Richtungen laufen in deinem Browser; XML wird vom eingebauten Parser des Browsers geparst,
          und nichts wird an einen Server gesendet oder gespeichert.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Der <ToolLink id="xml-formatter" locale="de">XML-Formatter</ToolLink> rückt XML ein und prüft, ob es
            wohlgeformt ist.
          </Item>
          <Item>
            Der <ToolLink id="json-formatter" locale="de">JSON-Formatter</ToolLink> validiert die JSON-Seite, und{" "}
            <ToolLink id="json-path" locale="de">JSON-Path</ToolLink> holt einzelne Werte aus dem Ergebnis.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="de">JSON zu YAML</ToolLink> und{" "}
            <ToolLink id="csv-json" locale="de">CSV zu JSON</ToolLink> decken andere Datenformate ab.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wandle ich XML in JSON um?",
      answer:
        "Füge das XML in das Feld XML ein, und das JSON erscheint schon beim Tippen darunter. Attribute landen in einem @attributes-Objekt, wiederholte Elemente werden zu Arrays und Elemente nur mit Text zu Strings.",
    },
    {
      question: "Wie werden XML-Attribute in JSON dargestellt?",
      answer:
        "Unter einem Schlüssel @attributes im Objekt des Elements, als Strings. Hat das Element auch Text, landet der Text daneben unter einem Schlüssel #text.",
    },
    {
      question: "Warum sind Zahlen in der JSON-Ausgabe Strings?",
      answer:
        "XML hat keine Datentypen für Elementinhalte oder Attribute, daher ist jeder Wert Text. Der Konverter behält sie als Strings, statt zu raten, welche davon Zahlen sind.",
    },
    {
      question: "Warum ist ein Feld manchmal ein Array und manchmal nicht?",
      answer:
        "Ein Kindelement, das einmal vorkommt, wird zu einem einzelnen Wert, und eines, das mehr als einmal vorkommt, zu einem Array. Code, der das JSON liest, sollte beide Formen verarbeiten.",
    },
    {
      question: "Kann ich JSON zurück in XML umwandeln?",
      answer:
        "Ja. Tippe oder füge JSON in das Feld JSON ein, oder klicke auf Tauschen, um JSON nach oben zu holen. Ein einzelner Schlüssel auf oberster Ebene wird zum Wurzelelement, mehrere Schlüssel werden in ein <root>-Element eingeschlossen, und &, < und > in Werten werden escapet, damit das XML wohlgeformt ist.",
    },
  ],
};
