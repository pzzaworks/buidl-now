import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Chrome 120 auf Windows", "Chrome 120.0.0.0", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Edge 120 auf Windows", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Opera 106 auf Windows", "Opera 106.0.0.0", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Safari 17 auf einem Mac", "Safari 17.2", "macOS 10.15.7", "Desktop", "WebKit 605.1"],
  ["Firefox 121 auf Ubuntu", "Firefox 121.0", "Ubuntu", "Desktop", "Gecko 121.0"],
  ["Safari auf einem iPhone", "Safari 17.0", "iOS 17.0", "Mobilgerät, Apple, iPhone", "WebKit 605.1"],
  ["Safari auf einem iPad", "Safari 17.2", "iOS 17.2", "Tablet, Apple, iPad", "WebKit 605.1"],
  ["Chrome auf einem iPhone", "Chrome 120.0.6099.119", "iOS 17.2", "Mobilgerät, Apple, iPhone", "WebKit 605.1"],
  ["Chrome auf einem Samsung Galaxy S9", "Chrome 74.0.3729.157", "Android 9", "Mobilgerät, Samsung, SM-G960F", "Blink 74.0.3729.157"],
  ["Chrome auf einem Android-Tablet", "Chrome 120.0.0.0", "Android 13", "Tablet", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "Desktop", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "Unbekannt", "Unbekannt", "Desktop", "Unbekannt"],
];

export const guide: ToolGuide = {
  heading: "Parser für User-Agent-Strings",
  features: [
    "Browsername und -version: Chrome, Edge, Firefox, Safari, Opera und Internet Explorer",
    "Betriebssystem und Version: Windows, macOS, Android, iOS, Linux-Distributionen und Chrome OS",
    "Gerätetyp (Desktop, Mobilgerät, Tablet, Smart-TV), mit Hersteller und Modell, sofern der String sie enthält",
    "Rendering-Engine und Version: Blink, WebKit, Gecko, Trident und Presto",
    "Den User-Agent deines eigenen Browsers mit einem Klick parsen",
    "Beispiel-Strings zum Ausprobieren",
  ],
  body: (
    <>
      <Section title="Einen User-Agent-String parsen">
        <P>
          Füge einen String in <strong>User-Agent-String</strong> ein und klicke auf{" "}
          <strong>User-Agent parsen</strong>, oder klicke auf <strong>Meinen User-Agent parsen</strong>, um
          den String einzusetzen und zu parsen, den dein eigener Browser meldet und der oben im Tool angezeigt wird.
          Die drei Buttons unter <strong>Beispiel-User-Agents</strong> (Chrome auf Windows, Safari
          auf iPhone, Chrome auf macOS) laden und parsen einen Beispiel-String. Das Ergebnis besteht aus vier Boxen:
        </P>
        <List>
          <Item>
            <strong>Browser</strong>: Name und Version.
          </Item>
          <Item>
            <strong>Betriebssystem</strong>: Name und Version.
          </Item>
          <Item>
            <strong>Gerät</strong>: Typ, Hersteller und Modell.
          </Item>
          <Item>
            <strong>Rendering-Engine</strong>: Name und Version.
          </Item>
        </List>
        <P>
          Felder, die der Parser nicht findet, zeigen bei Namen <strong>Unbekannt</strong> und bei
          Versionen, Herstellern und Modellen <strong>N/A</strong>. Das Parsen geschieht in deinem Browser
          mit einer Reihe von String-Prüfungen; der Text, den du einfügst, wird nirgendwohin gesendet.
        </P>
      </Section>

      <Section title="Was ein User-Agent-String enthält">
        <P>
          Browser senden den String im Request-Header <C>User-Agent</C>, der in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext> als
          Liste von Produkt-Tokens mit optionalen Kommentaren in Klammern definiert ist. In der Praxis beginnt fast jeder
          Browser aus Gründen der historischen Kompatibilität mit <C>Mozilla/5.0</C> und nennt dann die
          Plattform und die Engines, als die er behandelt werden möchte:
        </P>
        <Pre label="Chrome 120 auf Windows">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          Chrome erwähnt hier WebKit, KHTML, Gecko und Safari, aber nur <C>Chrome/120.0.0.0</C>{" "}
          benennt den tatsächlichen Browser. Deshalb prüfen Parser Tokens in einer festen Reihenfolge: Strings von Edge und
          Opera enthalten ebenfalls ein Chrome-Token und Strings von Chrome ein Safari-Token, daher werden Edge und
          Opera vor Chrome geprüft und Chrome vor Safari.
        </P>
        <Table
          caption="Parse-Ergebnisse für gängige User-Agent-Strings"
          head={["String", "Browser", "OS", "Gerät", "Engine"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="Wie der Parser entscheidet">
        <List>
          <Item>
            <strong>Browser</strong>: geprüft in der Reihenfolge <C>Firefox/</C> oder <C>FxiOS/</C>,{" "}
            <C>Edg/</C> (auch <C>EdgA/</C> und <C>EdgiOS/</C>), <C>OPR/</C> oder <C>Opera/</C>,{" "}
            <C>CriOS/</C> oder <C>Chrome/</C>, <C>Safari/</C> (wobei die Version aus{" "}
            <C>Version/</C> stammt), dann <C>MSIE</C> oder <C>Trident/</C>. Der erste Treffer gewinnt, daher wird Opera
            als Opera mit seiner <C>OPR/</C>-Version gemeldet, nicht als Chrome.
          </Item>
          <Item>
            <strong>Windows</strong>: Die NT-Version wird einem Release zugeordnet. <C>Windows NT 10.0</C> wird
            als <C>10/11</C> angezeigt, weil Windows 11 immer noch 10.0 sendet; 6.3 ist 8.1, 6.2 ist 8 und 6.1
            ist 7.
          </Item>
          <Item>
            <strong>Mobile Apple-Geräte</strong>: Ein String mit <C>iPhone</C>, <C>iPad</C> oder{" "}
            <C>iPod</C> ist iOS, wobei die Version aus <C>OS 17_2</C> als 17.2 übernommen wird. Diese Strings
            enthalten auch <C>like Mac OS X</C>, daher werden sie vor macOS geprüft.
          </Item>
          <Item>
            <strong>Andere Systeme</strong>: <C>Mac OS X 10_15_7</C> wird zu macOS 10.15.7, die
            Android-Version wird nach <C>Android</C> gelesen, und Linux-Strings, die Ubuntu,
            Fedora oder Debian erwähnen, zeigen diese Distribution. <C>CrOS</C> ist Chrome OS.
          </Item>
          <Item>
            <strong>Gerät</strong>: <C>iPad</C> ist Tablet, <C>iPhone</C> und <C>iPod</C> sind
            Mobilgerät, jeweils mit Apple als Hersteller. <C>TV</C> ist Smart-TV. Ein <C>Android</C>-String
            ist Mobilgerät, wenn er <C>Mobile</C> enthält, und Tablet, wenn nicht, denn so unterscheiden
            Android-Browser die beiden. Andere Strings mit <C>Mobile</C> sind Mobilgerät, mit{" "}
            <C>Tablet</C> Tablet, und alles andere ist Desktop. Bei Android ist das Modell der
            Text vor <C>Build/</C>, und Modelle, die mit <C>SM-</C> beginnen oder Pixel,
            Xiaomi oder Redmi enthalten, erhalten Samsung, Google bzw. Xiaomi als Hersteller.
          </Item>
          <Item>
            <strong>Engine</strong>: Jeder Browser auf iPhone, iPad und iPod ist WebKit, weil
            Apple das vorschreibt. Ansonsten ist <C>Gecko/</C> Gecko mit der <C>rv:</C>-Version, ein{" "}
            <C>Chrome/</C>-Token bedeutet Blink (Chrome, Edge, Opera und andere Chromium-Browser) mit
            der Chromium-Version, und jeder andere <C>AppleWebKit/</C>-String, etwa Safari auf einem
            Mac, ist WebKit. Trident und Presto decken den alten Internet Explorer und das alte Opera ab.
          </Item>
        </List>
      </Section>

      <Section title="Grenzen des User-Agent-Parsings">
        <P>
          Ein User-Agent-String ist selbst gemeldet, leicht zu ändern und voller Kompatibilitäts-Tokens,
          daher liegt jeder Parser, der nur mit dem String arbeitet, in manchen Fällen falsch. Diese Fälle zu kennen
          hilft dir, die Ergebnisse dieses Parsers zu lesen:
        </P>
        <List>
          <Item>
            Safari auf iPadOS sendet standardmäßig einen Desktop-Mac-String, den kein Parser von einem
            Mac unterscheiden kann, daher erscheint er als macOS und Desktop. Nur Strings, die <C>iPad</C> enthalten, werden
            als iPad gemeldet.
          </Item>
          <Item>
            Android-Tablets werden am fehlenden <C>Mobile</C>-Token erkannt, daher wird eine Android-App
            oder ein Browser, der das Token auf einem Smartphone weglässt, als Tablet gemeldet.
          </Item>
          <Item>
            Andere Chromium-Browser als Edge und Opera werden als Chrome gemeldet: Samsung Internet
            erscheint als Chrome mit der Chromium-Version, und Brave und Vivaldi senden absichtlich einen reinen
            Chrome-String.
          </Item>
          <Item>
            Bots und Kommandozeilen-Clients wie <C>curl/8.4.0</C> oder Googlebot werden nicht
            erkannt: Jedes Feld ist Unbekannt, und der Gerätetyp fällt auf Desktop zurück.
          </Item>
        </List>
        <P>
          Chromium-Browser{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">kürzen den String</Ext> außerdem: Die
          Nebenversion ist immer <C>0.0.0</C>, macOS ist auf <C>10_15_7</C> eingefroren, Windows auf{" "}
          <C>NT 10.0</C> und Android auf Version 10 mit dem Modell <C>K</C>. Ein gekürzter Android-String
          wie <C>Linux; Android 10; K</C> wird daher als Android 10 ohne Hersteller
          oder Modell geparst, egal welches Smartphone es ist. Für genaue Plattform- und Modelldaten bietet Chromium{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>{" "}
          (<C>Sec-CH-UA-*</C>-Header und <C>navigator.userAgentData</C>); Firefox und Safari
          unterstützen sie nicht.
        </P>
        <P>
          Für die Unterstützung von Features teste das Feature selbst statt des Browsernamens, wie{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            MDN empfiehlt
          </Ext>
          . Heb dir das Parsen von User-Agents für Analytics, Logs und Debugging auf.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Um den Statuscode nachzuschlagen, den ein Server mit einer Antwort zurückgeschickt hat, nutze die{" "}
          <ToolLink id="http-status" locale="de">HTTP-Statuscode-Referenz</ToolLink>. Um
          prozentkodierte Strings aus Access-Logs zu dekodieren, nutze den{" "}
          <ToolLink id="url-encoder" locale="de">URL-Encoder und -Decoder</ToolLink>, und um einen regulären
          Ausdruck an einer Liste von User-Agent-Strings auszuprobieren, den{" "}
          <ToolLink id="regex-tester" locale="de">Regex-Tester</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was ist ein User-Agent-String?",
      answer:
        "Er ist der Wert des HTTP-Headers User-Agent, den Browser und andere Clients mit jeder Anfrage senden, um die Software, ihre Version und die Plattform, auf der sie läuft, zu identifizieren. Server nutzen ihn für Analytics, Logging und manchmal, um unterschiedliche Inhalte auszuliefern.",
    },
    {
      question: "Wie finde ich den User-Agent meines Browsers?",
      answer:
        "Öffne den Parser: Der String deines Browsers wird oben im Tool angezeigt, und Meinen User-Agent parsen zerlegt ihn in Browser, Betriebssystem, Gerät und Engine. Im Code liefert navigator.userAgent denselben String.",
    },
    {
      question: "Warum zeigt mein Windows-11-PC Windows 10/11 an?",
      answer:
        "Browser unter Windows 11 senden im User-Agent-String weiterhin Windows NT 10.0, genau wie unter Windows 10, daher kann der String die beiden nicht unterscheiden. Chromium-Browser geben die echte Version über den Client Hint Sec-CH-UA-Platform-Version preis.",
    },
    {
      question: "Warum zeigt Chrome Blink an, wenn sein String AppleWebKit enthält?",
      answer:
        "Die Engine von Chrome ist Blink, ein Fork von WebKit, aber sein User-Agent-String enthält aus Kompatibilitätsgründen weiterhin AppleWebKit/537.36. Der Parser behandelt ein Chrome/-Token als Blink, daher zeigen Chrome, Edge und Opera Blink mit der Chromium-Version. Auf einem iPhone oder iPad muss jeder Browser, auch Chrome, WebKit verwenden, daher zeigen diese WebKit.",
    },
    {
      question: "Wird der User-Agent, den ich einfüge, an einen Server gesendet?",
      answer:
        "Nein. Der String wird in deinem Browser geparst und verlässt die Seite nie.",
    },
  ],
};
