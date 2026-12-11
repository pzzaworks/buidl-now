import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Regex-Generator: gängige reguläre Ausdrücke mit Erklärungen",
  features: [
    "15 fertige Patterns, von E-Mail und URL bis zu IPv4, Datumsangaben und Hex-Farben",
    "Pattern-Suche anhand einer kurzen Beschreibung",
    "Eine Erklärung jedes Teils des Patterns von links nach rechts",
    "Mit ^ und $ verankerte Patterns zum Validieren ganzer Werte",
    "Eingebauter Tester, der einen Wert pro Zeile prüft",
    "Pattern mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine Regex für ein gängiges Pattern bekommen">
        <P>
          Es gibt zwei Wege zu einem Pattern. Klicke auf einen der Buttons unter{" "}
          <strong>Oder wähle ein gängiges Pattern</strong>, oder tippe eine kurze Beschreibung wie{" "}
          <C>email address</C> in <strong>Beschreibe, was du matchen möchtest</strong> und klicke
          auf <strong>Regex generieren</strong>. Das Pattern erscheint in{" "}
          <strong>Generiertes Regex-Pattern</strong> mit einem Kopier-Button, gefolgt von einer{" "}
          <strong>Pattern-Erklärung</strong> und einem Tester.
        </P>
        <P>
          Jedes Pattern prüft einen ganzen Wert, etwa ein Formularfeld. Zum Testen tippst du
          Beispielwerte in <strong>Test-String</strong>, einen pro Zeile, und klickst auf{" "}
          <strong>Pattern testen</strong>. Das Tool führt das Pattern mit den Flags global und
          multiline aus, sodass jede Zeile einzeln geprüft wird, und listet jede passende Zeile
          nummeriert unter <strong>Treffer</strong> auf. Das E-Mail-Pattern auf diesen vier Zeilen:
        </P>
        <Pre label="Test-String">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>ergibt:</P>
        <Pre label="Treffer (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C> hat keinen Punkt in der Domain, und in der letzten Zeile steht Text
          um die Adresse herum, also ist keine der beiden für sich eine gültige E-Mail. Das
          generierte Feld ist schreibgeschützt. Um ein Pattern zu ändern oder andere Flags
          auszuprobieren, kopiere es in den{" "}
          <ToolLink id="regex-tester" locale="de">Regex-Tester</ToolLink>.
        </P>
      </Section>

      <Section title="Wie Beschreibungen zugeordnet werden">
        <P>
          Die Beschreibung wird nicht von einem Sprachmodell interpretiert. Das Tool wandelt sie in
          Kleinbuchstaben um, teilt sie in Wörter und sucht in fester Reihenfolge nach
          Schlüsselwörtern; der erste Treffer gewinnt. Ein Schlüsselwort zählt nur als
          ganzes Wort, mit optionaler Pluralendung, daher funktionieren <C>emails</C> und{" "}
          <C>phone numbers</C>, <C>zip code</C> ergibt das PLZ-Pattern und <C>ip address</C>{" "}
          ergibt IPv4. Eine Beschreibung ohne bekanntes Schlüsselwort, etwa <C>birthday</C> oder{" "}
          <C>tooltip text</C>, zeigt{" "}
          <strong>
            Aus der Beschreibung konnte kein Pattern generiert werden. Versuche, unten ein gängiges
            Pattern auszuwählen.
          </strong>
        </P>
        <Table
          caption="Schlüsselwörter der Beschreibung, in dieser Reihenfolge geprüft"
          head={["Schlüsselwörter", "Pattern"]}
          rows={[
            ["email, e-mail", "E-Mail"],
            ["phone, telephone", "Telefon (US)"],
            ["url, link, website", "URL"],
            ["ipv6, oder ip zusammen mit v6", "IPv6-Adresse"],
            ["ipv4, ip", "IPv4-Adresse"],
            ["date zusammen mit iso oder yyyy", "Datum (YYYY-MM-DD)"],
            ["date", "Datum (MM/DD/YYYY)"],
            ["time", "Uhrzeit (24h)"],
            ["hex, color", "Hex-Farbe"],
            ["credit, card", "Kreditkarte"],
            ["zip, zipcode, postal", "PLZ (US)"],
            ["username, user name", "Benutzername"],
            ["password", "Passwort (Stark)"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html, tag", "HTML-Tag"],
          ]}
        />
      </Section>

      <Section title="Was die Patterns matchen">
        <P>
          Die Patterns verwenden die Syntax regulärer Ausdrücke in JavaScript, definiert in der{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            ECMAScript-Spezifikation
          </Ext>{" "}
          und erklärt im{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            MDN-Leitfaden
          </Ext>
          . Sie prüfen die Form eines Werts, nicht ob er existiert. Diese Ergebnisse stammen aus dem
          Tester, mit einem Wert pro Zeile:
        </P>
        <Table
          caption="Gängige Patterns, Beispielzeilen und die passenden Zeilen"
          head={["Pattern", "Testzeilen", "Treffer", "Hinweis"]}
          rows={[
            ["Telefon (US)", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "Leerzeichen oder Bindestriche zwischen den Gruppen; Punkte und eine führende 1 werden nicht akzeptiert"],
            ["IPv4-Adresse", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "Jedes Oktett ist auf 0-255 begrenzt"],
            ["IPv6-Adresse", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "Nur die erste", "Nur die volle Form mit 8 Gruppen; die Kurzschreibweise :: wird nicht erkannt"],
            ["Datum (YYYY-MM-DD)", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "Prüft Monats- und Tagesbereiche, nicht den Kalender"],
            ["Hex-Farbe", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 oder 6 Stellen; keine Alpha-Formen mit 4 oder 8 Stellen"],
            ["Benutzername", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "3 bis 16 Zeichen, beginnend mit einem Buchstaben"],
            ["Passwort (Stark)", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "Braucht einen Klein- und einen Großbuchstaben, eine Ziffer und eines der Zeichen @$!%*?&"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "Braucht einen Punkt im Host; Port, Pfad, Query und Fragment sind erlaubt"],
            ["PLZ (US)", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "5 Ziffern mit optionalem Suffix -1234"],
          ]}
        />
        <P>
          In der Tabelle trennt <C>/</C> die Zeilen des Testtexts. Das Kreditkarte-Pattern
          akzeptiert beliebige 16 Ziffern in Vierergruppen, mit Leerzeichen oder Bindestrichen, und
          führt keine Luhn-Prüfsumme aus. Uhrzeit (24h) nimmt <C>HH:MM</C> mit optionalen
          Sekunden, und Slug nimmt Kleinbuchstaben und Ziffern, verbunden durch einzelne
          Bindestriche.
        </P>
      </Section>

      <Section title="Verankert für die Validierung">
        <P>
          Jedes Pattern beginnt mit <C>^</C> und endet mit <C>$</C>, akzeptiert einen Wert also
          nur, wenn der ganze Wert passt. Genau das braucht die Formularvalidierung: Das
          IPv4-Pattern akzeptiert <C>10.0.0.1</C>, aber nicht <C>host 10.0.0.1 is up</C>, was{" "}
          <strong>Keine Treffer gefunden</strong> ergibt. Die Anker sorgen auch dafür, dass die
          Lookaheads in Passwort (Stark) nur den einen getesteten Wert prüfen, daher wird{" "}
          <C>password</C> auch dann abgelehnt, wenn in der nächsten Zeile ein stärkeres Passwort
          folgt.
        </P>
        <P>
          Um Werte in längerem Text zu suchen, etwa in einer Logdatei, entferne das führende{" "}
          <C>^</C> und das abschließende <C>$</C> und führe das Ergebnis im{" "}
          <ToolLink id="regex-tester" locale="de">Regex-Tester</ToolLink> mit dem Flag global aus.
        </P>
      </Section>

      <Section title="Die Erklärung lesen">
        <P>
          Die Erklärung geht das Pattern von links nach rechts durch und gibt eine Zeile pro
          Konstrukt aus. Literale Zeichen, auch escapte wie <C>\.</C>, werden mit dem Text
          angezeigt, den sie matchen, und die Zeilen innerhalb einer Gruppe stehen eingerückt
          darunter. Für das E-Mail-Pattern zeigt sie:
        </P>
        <Pre label="Pattern-Erklärung">{`
^ - Anfang der Zeichenkette/Zeile
[...] - Zeichenklasse: passt auf eines von a-zA-Z0-9._%+-
+ - Ein oder mehr des vorangehenden Elements
@ - Entspricht wörtlich "@"
[...] - Zeichenklasse: passt auf eines von a-zA-Z0-9.-
+ - Ein oder mehr des vorangehenden Elements
\\. - Entspricht wörtlich "."
[...] - Zeichenklasse: passt auf eines von a-zA-Z
{n,} - 2 oder mehr Vorkommen
$ - Ende der Zeichenkette/Zeile
`}</Pre>
        <P>
          Ein Quantifizierer wie <C>+</C> oder <C>{"{n}"}</C> bezieht sich auf die Zeile direkt
          darüber. Eine nicht erfassende Gruppe <C>(?:...)</C> wird als solche benannt, wie im
          PLZ-Pattern, wo <C>(?:-\d{"{4}"})?</C> als nicht erfassende Gruppe aufgeführt wird, die
          einen literalen Bindestrich und genau 4 Ziffern enthält, gefolgt von „? - Null oder eins
          des vorangehenden Elements (optional)“.
        </P>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Pattern-Suche und Tests laufen in deinem Browser mit der eingebauten <C>RegExp</C>-Engine.
          Test-Strings werden nirgendwohin gesendet und nicht gespeichert, du kannst also auf
          deinem eigenen Gerät mit echten Logzeilen oder Adressen testen.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Teste jedes Pattern mit Flags und Capture-Gruppen im{" "}
          <ToolLink id="regex-tester" locale="de">Regex-Tester</ToolLink>. Erstelle URL-Slugs mit
          dem <ToolLink id="slug-generator" locale="de">Slug-Generator</ToolLink>, erzeuge starke
          Passwörter mit dem{" "}
          <ToolLink id="password-generator" locale="de">Passwort-Generator</ToolLink> und arbeite
          mit den Adressen, die das IPv4-Pattern findet, im{" "}
          <ToolLink id="ip-calculator" locale="de">IP-Rechner</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie generiere ich eine Regex für eine E-Mail-Adresse?",
      answer:
        "Klicke auf den Button E-Mail oder tippe email address ein und klicke auf Regex generieren. Das Tool zeigt das Pattern, eine Erklärung und einen Tester, in dem du es vor dem Kopieren mit deinem eigenen Text prüfen kannst.",
    },
    {
      question: "Warum findet der Tester in einem Satz nichts?",
      answer:
        "Die Patterns sind mit ^ und $ verankert, daher muss jede Zeile des Testtexts genau ein Wert sein, etwa ein Formularfeld. Um Werte in längerem Text zu finden, entferne ^ und $ und nutze den Regex-Tester mit dem Flag global.",
    },
    {
      question: "Kann ich jedes beliebige Pattern auf Englisch beschreiben?",
      answer:
        "Nein. Die Beschreibung wird mit einer festen Liste von Schlüsselwörtern wie email, phone, url, date, time, hex, zip und slug abgeglichen. Jedes Schlüsselwort muss als ganzes Wort vorkommen, daher findet zip code das PLZ-Pattern statt IPv4. Beschreibungen ohne bekanntes Schlüsselwort zeigen einen Fehler, und du kannst stattdessen ein gängiges Pattern auswählen.",
    },
    {
      question: "Sind die generierten Patterns vollständige Validatoren?",
      answer:
        "Nein. Sie prüfen die Form eines Werts. Das Datums-Pattern akzeptiert 2024-02-31, das Kreditkarten-Pattern führt keine Luhn-Prüfung aus, und das IPv6-Pattern matcht nur die volle Form mit 8 Gruppen.",
    },
    {
      question: "Wird mein Testtext an einen Server gesendet?",
      answer: "Nein. Das Matching läuft in deinem Browser, und der Text wird weder hochgeladen noch gespeichert.",
    },
  ],
};
