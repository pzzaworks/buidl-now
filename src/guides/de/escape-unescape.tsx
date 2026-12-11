import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Strings für JSON und JavaScript escapen und unescapen",
  features: [
    "Modus JSON-String: Ausgabe, die JSON.parse akzeptiert, einfache Anführungszeichen bleiben unverändert",
    "Modus JavaScript-String: Ausgabe, die in '...'- oder \"...\"-Literalen funktioniert",
    "Unescapen ist die exakte Umkehrung von Escapen, jeder String übersteht also den Hin- und Rückweg",
    "Unescapet \\uXXXX in beiden Modi, dazu \\xHH, \\u{...} und \\0 im JavaScript-Modus",
    "Klare Fehlermeldung mit der Position einer ungültigen Escape-Sequenz",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Einen String escapen oder unescapen">
        <P>
          Wähle oben <strong>JSON-String</strong> oder <strong>JavaScript-String</strong>, füge
          Text in <strong>Eingabetext</strong> ein und klick dann auf <strong>Escapen</strong>, um
          Sonderzeichen in Backslash-Sequenzen umzuwandeln, oder auf <strong>Unescapen</strong>,
          um diese Sequenzen wieder in echte Zeichen zu verwandeln. Das Ergebnis erscheint in{" "}
          <strong>Ausgabe</strong> mit einem Kopier-Button. Ein Wechsel des Modus leert das
          Ergebnis; <strong>Zurücksetzen</strong> leert beide Felder.
        </P>
        <P>
          Escapen brauchst du, bevor du Text in einen String in Anführungszeichen setzt: eine
          Log-Zeile in einer JSON-Fixture, eine mehrzeilige Nachricht in einer JavaScript-Konstante
          oder einen Windows-Pfad in einem Konfigurationswert. Unescapen ist der umgekehrte Weg,
          wenn du einen String aus einer JSON-Datei, aus Quellcode oder einem Log kopierst und ihn
          mit seinen echten Zeilenumbrüchen lesen willst.
        </P>
        <Pre label="Eingabetext">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="Ausgabe (JSON-String, Escapen)">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="Ausgabe (JavaScript-String, Escapen)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          Der Zeilenumbruch wurde zu <C>\n</C>, der Tab zu <C>\t</C>, die doppelten
          Anführungszeichen bekamen einen Backslash, und der einzelne Backslash im Pfad wurde
          verdoppelt. Nur der JavaScript-Modus escapet das einfache Anführungszeichen: JSON kennt
          kein <C>\&apos;</C>, und ein JSON-Parser lehnt es ab.
        </P>
      </Section>

      <Section title="Die zwei Modi">
        <Table
          caption="Was jeder Modus escapet"
          head={["Zeichen", "JSON-String", "JavaScript-String"]}
          rows={[
            ["Backslash", <C key="j">\\</C>, <C key="s">\\</C>],
            ["Doppeltes Anführungszeichen", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["Einfaches Anführungszeichen", "unverändert", <C key="s">\&apos;</C>],
            ["Zeilenvorschub, Wagenrücklauf, Tab", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["Rückschritt, Seitenvorschub", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["Vertikaler Tab", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["Andere Steuerzeichen, etwa U+0001", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["Zeilen- und Absatztrenner (U+2028, U+2029)", "unverändert", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          Der JSON-Modus folgt{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext> und liefert
          dasselbe Ergebnis wie <C>JSON.stringify</C> ohne die umschließenden Anführungszeichen.
          Der JavaScript-Modus folgt den Regeln für String-Literale in{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>, und
          seine Ausgabe funktioniert in einfachen wie doppelten Anführungszeichen. In beiden Modi
          bleibt jedes andere Zeichen unverändert: <C>café 🚀 `tick`</C> wird exakt zum selben
          Text escapet. Für Template-Literale werden Backticks und <C>{"${"}</C> nicht escapet.
        </P>
      </Section>

      <Section title="Unescapen">
        <P>
          Unescapen liest den Text einmal von links nach rechts, ein escapeter Backslash ist also
          immer eine Einheit. Dadurch ist es die exakte Umkehrung von Escapen: <C>C:\new</C> wird zu{" "}
          <C>C:\\new</C> escapet, und Unescapen von <C>C:\\new</C> ergibt wieder <C>C:\new</C>,
          keinen Zeilenumbruch. Echte Zeilenumbrüche und andere nicht escapete Zeichen in der
          Eingabe bleiben erhalten.
        </P>
        <Pre label="Eingabetext (Unescapen)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="Ausgabe">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          Beide Modi dekodieren <C>\uXXXX</C>, aus <C>caf\u00e9</C> wird also <C>café</C> und aus
          dem Surrogatpaar <C>\ud83d\ude80</C> wird <C>🚀</C>. Der JavaScript-Modus akzeptiert
          außerdem <C>\xHH</C>, <C>{"\\u{...}"}</C>, <C>\v</C>, <C>\0</C> und <C>\&apos;</C>:{" "}
          <C>{"\\x41 \\u00e9 \\u{1F680}"}</C> wird zu <C>A é 🚀</C>.
        </P>
        <P>
          Eine Sequenz, die die gewählte Syntax nicht definiert, wird mit ihrer Position gemeldet,
          statt geraten zu werden. Im JSON-Modus zeigt <C>\x41</C>{" "}
          <C>Ungültige Escape-Sequenz \x an Position 1.</C> und <C>{"it\\'s"}</C> zeigt{" "}
          <C>Ungültige Escape-Sequenz \&apos; an Position 3.</C> Dasselbe passiert bei einem
          unvollständigen <C>\u00e</C>, einem einzelnen Backslash am Ende und alten
          Oktal-Escapes wie <C>\1</C> im JavaScript-Modus.
        </P>
      </Section>

      <Section title="Grenzen">
        <List>
          <Item>
            <strong>Nicht-ASCII-Text wird nicht escapet.</strong> Beide Modi lassen Buchstaben mit
            Akzent und Emojis, wie sie sind, was in UTF-8-JSON und JavaScript gültig ist. Nutze den{" "}
            <ToolLink id="unicode-escape" locale="de">Unicode-Escape-Encoder</ToolLink>, um sie in{" "}
            <C>\uXXXX</C>-Sequenzen umzuwandeln.
          </Item>
          <Item>
            <strong>Nicht für HTML oder URLs.</strong> Backslash-Escapes bedeuten einem Browser
            nichts. Für Markup nutze den{" "}
            <ToolLink id="html-encoder" locale="de">HTML-Encoder</ToolLink> und für Query-Strings
            den <ToolLink id="url-encoder" locale="de">URL-Encoder</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Um zu prüfen, ob ein JSON-Dokument mit escapeten Strings gültig ist, füge es in den{" "}
          <ToolLink id="json-formatter" locale="de">JSON-Formatter</ToolLink> ein. Um die rohen
          Bytes eines Strings samt unsichtbarer Zeichen anzusehen, wandle ihn mit{" "}
          <ToolLink id="hex-text" locale="de">Hex zu Text</ToolLink> um, und um einen ganzen String
          für den Transport zu kodieren, nutze{" "}
          <ToolLink id="base64-text" locale="de">Base64-Text</ToolLink>.
        </P>
      </Section>

      <Section title="Datenschutz">
        <P>
          Escapen und Unescapen laufen in deinem Browser. Das Tool sendet und speichert deinen
          Text nicht, Log-Zeilen und Konfigurationswerte mit internen Details bleiben also auf
          deinem Gerät.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie escape ich einen String für JSON?",
      answer:
        "Wähle „JSON-String“, füge den Text in „Eingabetext“ ein und klick auf „Escapen“. Backslashes werden verdoppelt, doppelte Anführungszeichen bekommen einen Backslash, und Steuerzeichen wie Zeilenumbrüche werden zu \\n oder \\uXXXX. Einfache Anführungszeichen bleiben, wie sie sind, das Ergebnis ist also innerhalb eines JSON-Strings gültig.",
    },
    {
      question: "Wie escape ich einen String für JavaScript?",
      answer:
        "Wähle „JavaScript-String“ und klick auf „Escapen“. Backslashes, beide Arten von Anführungszeichen und Steuerzeichen werden escapet, das Ergebnis funktioniert also in einem String-Literal mit einfachen oder doppelten Anführungszeichen.",
    },
    {
      question: "Wie mache ich aus \\n echte Zeilenumbrüche?",
      answer:
        "Füge den escapeten Text ein und klick auf „Unescapen“. Jede Escape-Sequenz wird durch das Zeichen ersetzt, für das sie steht, und ein escapeter Backslash gefolgt von n bleibt ein Backslash und der Buchstabe n.",
    },
    {
      question: "Warum meldet Unescapen eine ungültige Escape-Sequenz?",
      answer:
        "Der Text enthält eine Backslash-Sequenz, die der gewählte Modus nicht definiert, etwa \\x41 oder \\' im JSON-Modus. Wechsle zu „JavaScript-String“, wenn der Text aus JavaScript-Quellcode stammt, oder korrigiere die Sequenz an der gemeldeten Position.",
    },
  ],
};
