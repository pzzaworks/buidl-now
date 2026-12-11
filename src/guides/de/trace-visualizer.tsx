import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "Visualisierer für Transaktions-Traces",
  features: [
    "callTracer-JSON einfügen oder einen Trace über den Transaktions-Hash abrufen",
    "Einklappbarer Call-Baum mit CALL-, DELEGATECALL-, STATICCALL-, CREATE- und CREATE2-Frames",
    "Funktionsselektor, verbrauchtes Gas und Gas-Limit, Wert und Fehler für jeden Frame",
    "Fehlgeschlagene Frames mit FEHLGESCHLAGEN markiert",
    "Wert in ETH, Gesamtzahl der Calls, maximale Call-Tiefe und das Ausführungs-Gas der Transaktion",
    "Adressen, Input- und Output-Daten kopieren",
  ],
  body: (
    <>
      <Section title="Einen Call-Trace visualisieren">
        <P>
          Wähle unter <strong>Eingabemethode</strong> die Option <strong>Trace-JSON</strong>, um einen Trace einzufügen, den du
          schon hast, oder <strong>Transaktions-Hash</strong>, um einen abzurufen. Im JSON-Modus fügst du das Ergebnis
          eines <C>callTracer</C>-Traces ein und klickst auf <strong>Parsen &amp; Visualisieren</strong>. Im Hash-Modus
          gibst du den Hash und eine RPC URL ein, deren Node <C>debug_traceTransaction</C> beantwortet, und klickst dann auf{" "}
          <strong>Abrufen &amp; Visualisieren</strong>. Das Tool sendet diese Anfrage:
        </P>
        <Pre label="JSON-RPC-Anfrage">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          Das Ergebnis ist ein Baum mit einer Box pro Call-Frame, anfangs alle ausgeklappt. Klicke auf einen Frame mit
          Kindern, um ihn ein- oder auszuklappen; <strong>Aktualisieren</strong> über dem Baum klappt wieder jeden Frame aus,
          in beiden Eingabemodi. Jede Box zeigt den Call-Typ, die ersten vier Bytes des
          Inputs als Funktionsselektor, gekürzte Adressen bei <strong>Von:</strong> und <strong>An:</strong>{" "}
          mit Kopier-Buttons, <strong>Gas:</strong> als verbrauchtes Gas / Gas-Limit in Dezimal, den Wert
          in ETH, wenn er nicht null ist (fahre mit der Maus darüber, um den rohen Hex-Wert in Wei zu sehen), sowie die Input- und Output-Daten. Ein Frame mit einem <C>error</C>-Feld wird
          rot, erhält ein Badge <strong>FEHLGESCHLAGEN</strong> und zeigt den Fehlertext.
        </P>
      </Section>

      <Section title="Das callTracer-Format">
        <P>
          Der eingebaute{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          von Geth liefert ein Objekt pro Call-Frame, mit verschachtelten Frames in <C>calls</C>. Zahlen sind Hex-Strings.
          Andere Clients und Anbieter, die <C>callTracer</C> implementieren, liefern dieselbe Struktur. Ein gekürztes Beispiel mit drei verschachtelten Frames:
        </P>
        <Pre label="callTracer-Ausgabe (gekürzt)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="Call-Typen im Baum"
          head={["Typ", "Bedeutung"]}
          rows={[
            [<C key="t">CALL</C>, "Ein normaler Call; führt den Code des Ziels im Storage des Ziels aus und kann ETH senden"],
            [<C key="t">STATICCALL</C>, "Ein reiner Lese-Call; jede Zustandsänderung darin wird rückgängig gemacht"],
            [<C key="t">DELEGATECALL</C>, "Führt den Code des Ziels im Storage des Aufrufers aus, mit msg.sender und msg.value des Aufrufers"],
            [<C key="t">CREATE / CREATE2</C>, "Contract-Deployment; die to-Adresse ist der neue Contract"],
          ]}
        />
        <P>
          Für dieses Beispiel zeigt die Wurzel-Box <C>0xa9059cbb</C>, <C>Gas: 50000 / 200000</C> und{" "}
          <C>Wert: 1 ETH</C>. Der Hex-Betrag in Wei <C>0xde0b6b3a7640000</C> wird exakt umgerechnet, ohne
          Rundung, sodass selbst sehr große oder sehr kleine Beträge jede Ziffer behalten; für andere Einheiten nutze den{" "}
          <ToolLink id="eth-unit-converter" locale="de">ETH-Einheiten-Konverter</ToolLink>. Um einen
          Selektor zu benennen, schlage ihn im <ToolLink id="method-id-finder" locale="de">Method-ID-Finder</ToolLink> nach; um
          die Argumente zu lesen, dekodiere den Input nach den ersten vier Bytes mit dem{" "}
          <ToolLink id="abi-encoder" locale="de">ABI-Decoder</ToolLink>.
        </P>
      </Section>

      <Section title="Die Statistiken richtig lesen">
        <P>
          Über dem Baum stehen drei Zahlen. Für den Beispiel-Trace lauten sie:
        </P>
        <Table
          caption="Statistiken für den Beispiel-Trace"
          head={["Statistik", "Wert", "So wird sie berechnet"]}
          rows={[
            ["Calls gesamt", "4", "Jeder Frame, die Wurzel eingeschlossen"],
            ["Maximale Tiefe", "2", "Verschachtelungsebene des tiefsten Frames; die Wurzel hat Tiefe 0"],
            ["Gas gesamt", "50,000", "Das gasUsed des Wurzel-Frames"],
          ]}
        />
        <P>
          Gas gesamt ist das <C>gasUsed</C> des Wurzel-Frames, also das Gas, das die gesamte Transaktion verbraucht hat. Das{" "}
          <C>gasUsed</C> eines Frames enthält bereits das Gas der Calls, die er ausgeführt hat, daher addiert das Tool
          die verschachtelten Frames nicht noch einmal: Sie hier zu summieren ergäbe 50000 + 2600 + 10000 + 5000 und würde
          verschachteltes Gas doppelt zählen. Auf Geth ist der Wurzelwert das <C>gasUsed</C> des Receipts. Um zu sehen, was ein
          einzelner verschachtelter Call gekostet hat, lies die Zeile <strong>Gas:</strong> in seiner Box.
        </P>
      </Section>

      <Section title="Häufige Probleme">
        <List>
          <Item>
            <strong>Die Methode existiert nicht.</strong> Viele öffentliche RPC-Endpunkte deaktivieren den{" "}
            <C>debug</C>-Namespace. Die Meldung des Nodes erscheint nach <C>RPC-Fehler:</C>. Nutze einen Anbieter,
            der Tracing anbietet, oder einen lokalen Node oder einen Anvil-Fork. Das Tracen alter Transaktionen braucht einen Archive-Node
            oder einen Node, der sie erneut ausführen kann.
          </Item>
          <Item>
            <strong>Der Abruf scheitert mit einem Netzwerkfehler.</strong> Die Anfrage geht von deinem Browser aus, daher muss der
            RPC Cross-Origin-Anfragen erlauben. Bei lokalen Nodes muss CORS oft erst aktiviert werden.
          </Item>
          <Item>
            <strong>Falscher Tracer.</strong> Füge nur Ausgaben von <C>callTracer</C> ein. Der standardmäßige Struct-Logger
            (Opcode für Opcode) und <C>prestateTracer</C> haben andere Strukturen und ergeben einen leeren oder kaputten Baum.
          </Item>
          <Item>
            <strong>Ungültiges JSON.</strong> Die Parsermeldung des Browsers wird nach{" "}
            <C>Fehler:</C> angezeigt. Füge das <C>result</C>-Objekt ein, nicht die gesamte JSON-RPC-Antwort.
          </Item>
          <Item>
            <strong>Kein dekodierter Revert-Grund.</strong> Ein fehlgeschlagener Frame zeigt den{" "}
            <C>error</C>-Text des Tracers, etwa <C>execution reverted</C>. Kopiere seine <strong>Ausgabe:</strong> in
            den <ToolLink id="revert-reason-decoder" locale="de">Revert-Reason-Decoder</ToolLink>, um die Meldung
            oder den Custom Error zu lesen.
          </Item>
        </List>
      </Section>

      <Section title="Datenschutz">
        <P>
          Im Modus Trace-JSON läuft alles in deinem Browser, und nichts wird gesendet. Im Modus Transaktions-Hash
          sendet dein Browser <C>debug_traceTransaction</C> mit dem Hash direkt an die RPC URL, die du
          eingibst, sodass dieser Anbieter sieht, welche Transaktion du getraced hast. Kein Server von Buidl Now! ist beteiligt.
          Für einen <C>DELEGATECALL</C>, den du in einem Trace findest, hilft der{" "}
          <ToolLink id="delegatecall-analyzer" locale="de">Delegatecall-Analyzer</ToolLink>, die Storage-Layouts
          zu prüfen.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie bekomme ich einen Transaktions-Trace?",
      answer:
        "Rufe debug_traceTransaction mit dem Transaktions-Hash und {\"tracer\":\"callTracer\"} auf einem Node auf, der den debug-Namespace bereitstellt, zum Beispiel mit cast rpc oder curl. Füge das result-Objekt in das Tool ein, oder lass das Tool die Anfrage im Modus Transaktions-Hash stellen.",
    },
    {
      question: "Warum sagt mein RPC, dass debug_traceTransaction nicht verfügbar ist?",
      answer:
        "Tracing ist aufwendig, daher schalten viele öffentliche Endpunkte den debug-Namespace ab. Nutze einen Anbietertarif mit Tracing, betreibe einen eigenen Node mit aktiviertem debug oder trace auf einem lokalen Fork. Alte Transaktionen brauchen außerdem einen Archive-Node oder einen Node, der historische Blöcke erneut ausführen kann.",
    },
    {
      question: "Ist Gas gesamt das Gas, das meine Transaktion verbraucht hat?",
      answer:
        "Ja. Gas gesamt ist das gasUsed des Wurzel-Frames, das bereits das Gas jedes verschachtelten Calls enthält, sodass verschachteltes Gas nicht doppelt gezählt wird. Auf Geth entspricht es dem gasUsed des Receipts. Die Gas-Zeile jeder Box zeigt, was dieser Call und seine Kinder verbraucht haben.",
    },
    {
      question: "Was bedeutet ein roter Frame mit FEHLGESCHLAGEN?",
      answer:
        "Der callTracer hat diesen Frame mit einem Fehler markiert, etwa execution reverted oder out of gas. Ein fehlgeschlagener innerer Call lässt nicht immer die ganze Transaktion scheitern: Der Aufrufer kann ihn abfangen und weitermachen. Prüfe, ob auch der Wurzel-Frame mit FEHLGESCHLAGEN markiert ist.",
    },
  ],
};
