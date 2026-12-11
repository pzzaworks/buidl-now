import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "XML-Formatter: XML online formatieren und prüfen",
  features: [
    "XML mit 2 Leerzeichen pro Ebene einrücken",
    "Prüfung auf Wohlgeformtheit mit dem XML-Parser des Browsers",
    "Fehlermeldung des Parsers statt einer Ausgabe bei fehlerhaftem XML",
    "Text, CDATA-Abschnitte, Kommentare und gemischter Inhalt bleiben exakt so, wie sie geschrieben sind",
    "Das Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="XML online formatieren">
        <P>
          Füge XML in <strong>XML-Eingabe</strong> ein und klicke auf <strong>XML formatieren</strong>. Ist das
          Dokument wohlgeformt, zeigt die Box <strong>Formatiertes XML</strong> es mit 2 Leerzeichen
          pro Ebene eingerückt an, bereit zum Kopieren. Ist es das nicht, erhältst du statt einer Ausgabe die Fehlermeldung
          des XML-Parsers deines Browsers, sodass ein kaputtes Dokument nie stillschweigend
          „repariert“ wird.
        </P>
        <P>
          Der Formatter ändert nur den Leerraum zwischen Tags. Jedes Element, das nur
          Kindelemente enthält, wird auf eingerückte Zeilen umgebrochen. Ein Element, das Text, einen CDATA-Abschnitt
          oder gar nichts enthält, wird exakt so übernommen, wie es geschrieben ist, in einer Zeile, wodurch auch gemischter
          Inhalt wie <C>{"<p>Hello <b>world</b>, again.</p>"}</C> erhalten bleibt. Kommentare, Processing
          Instructions, die XML-Deklaration und der DOCTYPE werden wörtlich übernommen, Attribute behalten
          ihre Reihenfolge und Anführungszeichen, und Entities wie <C>&amp;amp;</C> werden nicht dekodiert.
        </P>
      </Section>

      <Section title="So formatierst du XML">
        <List ordered>
          <Item>Füge dein XML, minifiziert oder schlecht eingerückt, in XML-Eingabe ein.</Item>
          <Item>Klicke auf <strong>XML formatieren</strong>.</Item>
          <Item>
            Kopiere das Ergebnis aus Formatiertes XML, oder lies den Fehler und korrigiere die Stelle, auf die er zeigt.{" "}
            <strong>Zurücksetzen</strong> leert beide Boxen.
          </Item>
        </List>
        <P>Ein einzeiliger SOAP-Request, vorher und nachher:</P>
        <Pre label="Eingabe">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="Formatiertes XML">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="Wohlgeformtes vs. gültiges XML">
        <P>
          Diese beiden Begriffe bedeuten in der{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML-Spezifikation</Ext> Unterschiedliches, und dieses Tool prüft nur
          den ersten.
        </P>
        <SubSection title="Was „wohlgeformt“ bedeutet">
          <P>
            Ein wohlgeformtes Dokument folgt den Syntaxregeln von XML: genau ein Wurzelelement, jedes
            Start-Tag wird durch ein passendes End-Tag in der richtigen Reihenfolge geschlossen (oder als leeres Tag
            wie <C>{"<item/>"}</C> geschrieben), Attributwerte stehen in Anführungszeichen, kein Attribut kommt in einem Tag doppelt vor,
            und <C>&amp;</C> und <C>&lt;</C> sind im Text escapet. Das Tool prüft das vor dem Formatieren mit dem
            eingebauten <C>DOMParser</C> des Browsers.
          </P>
        </SubSection>
        <SubSection title="Was Schemavalidierung (XSD/DTD) hinzufügt">
          <P>
            Ein gültiges Dokument ist wohlgeformt und entspricht zusätzlich einem Schema, einer XSD oder einer DTD, das
            festlegt, welche Elemente und Attribute vorkommen dürfen, in welcher Reihenfolge und mit welchen
            Datentypen. Dieses Tool validiert nicht gegen eine XSD oder DTD: Ein wohlgeformtes{" "}
            <C>{"<price>cheap</price>"}</C> geht durch, selbst wenn dein Schema eine Dezimalzahl verlangt. Nutze für diesen Schritt einen
            schemafähigen Validator, etwa <C>xmllint --schema</C> oder deine IDE.
          </P>
        </SubSection>
      </Section>

      <Section title="Häufige XML-Fehler und wie du sie behebst">
        <P>
          Der Fehlertext stammt vom XML-Parser deines Browsers, daher unterscheidet sich der Wortlaut zwischen
          Browsern. Ein nicht passendes Tag wird zum Beispiel in manchen Browsern als „mismatched tag“ gemeldet und
          in anderen als „opening and ending tag mismatch“, während
          „not well-formed“ eine allgemeine Meldung für ein Zeichen ist, das der Parser an dieser Stelle nicht
          akzeptieren kann, oft ein nicht escaptes <C>&amp;</C> oder <C>&lt;</C>. Die meisten Meldungen
          enthalten Zeile und Spalte; sieh dort und kurz davor nach.
        </P>
        <Table
          caption="Häufige XML-Fehler, ihre Ursache und die Lösung"
          head={["Fehler", "Beispiel", "Lösung"]}
          rows={[
            [
              "Nicht passendes oder nicht geschlossenes Tag",
              <C key="e">{"<a><b></a>"}</C>,
              "Innere Elemente vor äußeren schließen, in umgekehrter Reihenfolge des Öffnens",
            ],
            [
              "Nicht escaptes Kaufmanns-Und",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                Schreibe <C>&amp;amp;</C>
              </>,
            ],
            [
              "Nicht escaptes Kleiner-als-Zeichen",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                Schreibe <C>&amp;lt;</C> oder setze den Text in einen CDATA-Abschnitt
              </>,
            ],
            [
              "HTML-Entity",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML definiert nur 5 Entities vor; verwende eine numerische Referenz wie{" "}
                <C>&amp;#160;</C>
              </>,
            ],
            [
              "Kein einzelnes Wurzelelement",
              <C key="e">{"<a/><b/>"}</C>,
              "Alles in ein Wurzelelement einschließen",
            ],
            [
              "Attribut ohne Anführungszeichen",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                Jeden Wert in Anführungszeichen setzen: <C>{'x="1"'}</C>
              </>,
            ],
            [
              "Doppeltes Attribut",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "Nur eines davon behalten",
            ],
            [
              "Text vor der XML-Deklaration",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "Die Deklaration muss ganz am Anfang stehen; lösche jedes Leerzeichen und jede Zeile davor",
            ],
          ]}
        />
      </Section>

      <Section title="Beispiele">
        <P>Jede Eingabe unten ist eine Zeile; die Ausgabe ist genau das, was XML formatieren liefert.</P>
        <Pre label="Einfaches XML-Dokument">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="XML mit Attributen">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="Verschachtelte Struktur">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>Ein RSS-Item. Das HTML innerhalb des CDATA-Abschnitts bleibt unangetastet:</P>
        <Pre label="RSS-Item">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>Eine Build-Datei im Maven-Stil. Der Kommentar bekommt eine eigene eingerückte Zeile:</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="XML in JSON oder YAML umwandeln">
        <P>
          Sobald das XML wohlgeformt ist, kannst du{" "}
          <ToolLink id="xml-json" locale="de">XML in JSON umwandeln</ToolLink> und dieses JSON dann mit{" "}
          <ToolLink id="json-yaml" locale="de">JSON zu YAML</ToolLink> in YAML überführen. Wenn du direkt mit JSON arbeitest,
          formatiert und validiert der <ToolLink id="json-formatter" locale="de">JSON-Formatter</ToolLink> es auf
          dieselbe Weise. Um zu sehen, was sich zwischen zwei Versionen einer Datei geändert hat, formatiere beide und{" "}
          <ToolLink id="diff-viewer" locale="de">vergleiche zwei XML-Dateien Zeile für Zeile</ToolLink>: Bei gleicher
          Einrückung auf beiden Seiten tauchen nur echte Änderungen auf.
        </P>
      </Section>

      <Section title="Datenschutz">
        <P>
          Parsing und Formatierung laufen in deinem Browser mit dem eingebauten <C>DOMParser</C> und reinem
          JavaScript. Das Tool stellt mit deinem XML keine Netzwerkanfrage und speichert es nicht, daher
          eignet es sich für Konfigurationen, SOAP-Payloads oder Build-Dateien mit internen Hostnamen, solange
          du dem Gerät vertraust, an dem du arbeitest.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie formatiere ich XML online?",
      answer:
        "Füge dein XML in XML-Eingabe ein und klicke auf XML formatieren. Ist es wohlgeformt, zeigt die Box Formatiertes XML es mit 2 Leerzeichen Einrückung und einem Kopier-Button an; wenn nicht, siehst du die Fehlermeldung des Parsers.",
    },
    {
      question: "Validiert dieser XML-Formatter gegen eine XSD?",
      answer:
        "Nein. Er prüft mit dem XML-Parser des Browsers, ob das XML wohlgeformt ist, validiert aber nicht gegen ein XSD- oder DTD-Schema. Nutze dafür einen schemafähigen Validator wie xmllint oder deine IDE.",
    },
    {
      question: "Was ist der Unterschied zwischen wohlgeformtem und gültigem XML?",
      answer:
        "Wohlgeformtes XML folgt den Syntaxregeln: ein Wurzelelement, passende und korrekt verschachtelte Tags, Attribute in Anführungszeichen und escapte Sonderzeichen. Gültiges XML ist wohlgeformt und entspricht zusätzlich einem Schema (XSD oder DTD), das die erlaubten Elemente, Attribute und Typen festlegt.",
    },
    {
      question: "Warum erhalte ich Fehler wie „mismatched tag“ oder „not well-formed“?",
      answer:
        "„mismatched tag“ bedeutet, dass ein End-Tag nicht zum zuletzt geöffneten Element passt, meist weil Tags in der falschen Reihenfolge geschlossen werden oder eines fehlt. „not well-formed“ verweist meist auf ein Zeichen, das der Parser an dieser Stelle nicht akzeptieren kann, am häufigsten ein nicht escaptes & oder < im Text; schreibe stattdessen &amp; und &lt;.",
    },
    {
      question: "Wird mein XML irgendwohin hochgeladen?",
      answer:
        "Nein. Das XML wird von deinem Browser geparst und formatiert. Das Tool sendet es an keinen Server und speichert es nicht.",
    },
    {
      question: "Wie wandle ich XML in JSON um?",
      answer:
        "Formatiere und prüfe das XML zuerst hier und füge es dann in den Konverter XML zu JSON ein. Von JSON aus kannst du mit dem Tool JSON zu YAML zu YAML weitergehen.",
    },
  ],
};
