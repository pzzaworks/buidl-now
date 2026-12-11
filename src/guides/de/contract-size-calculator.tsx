import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Größenrechner für Smart Contracts (24-KB-Limit nach EIP-170)",
  features: [
    "Bytegröße von Hex-Bytecode, mit oder ohne 0x-Präfix",
    "Anteil am EIP-170-Limit von 24.576 Bytes und die verbleibenden Bytes",
    "Drei Statusstufen mit Optimierungstipps nahe am Limit",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Die Bytecode-Größe eines Contracts messen">
        <P>
          Füge Hex in <strong>Contract-Bytecode (Hex)</strong> ein und klicke auf{" "}
          <strong>Größe berechnen</strong>. Das Tool entfernt ein führendes <C>0x</C>, prüft, ob
          der Rest hexadezimal mit einer geraden Anzahl von Ziffern ist, und zählt zwei
          Hex-Ziffern als ein Byte. Du bekommst die Größe in Bytes und KB, einen
          Fortschrittsbalken bis zum Limit von 24.576 Bytes, die <strong>Aktuelle Größe</strong>{" "}
          und die <strong>Verbleibend</strong>-Bytes.
        </P>
        <P>
          Als kleines, nachprüfbares Beispiel: Der Runtime-Code eines ERC-1167-Minimal-Proxys ist
          45 Bytes groß:
        </P>
        <Pre label="Eingabe und Ergebnis">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

Contract size is within safe limits
45 bytes (0.04 KB)   Size Limit Progress 0.2%   Remaining 24531 bytes
`}</Pre>
        <P>
          Alles wird in deinem Browser berechnet. Dein Bytecode wird nirgendwohin gesendet, und
          nichts wird gespeichert. Das Tool misst nur kompilierten Bytecode; es schätzt keine
          Größe aus Solidity-Quellcode, weil die tatsächliche Größe von der Compilerversion, dem
          Optimizer und jedem geerbten Contract und jeder Library abhängt.
        </P>
      </Section>

      <Section title="Das EIP-170-Limit und was zählt">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext>, auf Ethereum seit dem
          Spurious-Dragon-Fork aktiv, lässt die Contract-Erstellung fehlschlagen, wenn der
          zurückgegebene Code länger als <C>0x6000</C> Bytes ist, also 24.576. Dieser
          zurückgegebene Code ist der Runtime-Code, die Bytes, die an der Contract-Adresse
          landen. Ein Contract mit genau 24.576 Bytes lässt sich noch deployen; ein Byte mehr
          nicht.
        </P>
        <P>
          Der Creation-Code (Initcode), der den Konstruktor ausführt, hat seit Shanghai sein
          eigenes, höheres Limit:{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext> begrenzt ihn auf das
          Doppelte des Code-Limits, 49.152 Bytes. Dieses Tool vergleicht nur mit 24.576, füge
          also den Runtime-Code ein, um eine aussagekräftige Antwort zu bekommen:
        </P>
        <Table
          caption="Wo du den Runtime-Bytecode findest"
          head={["Quelle", "Feld oder Befehl"]}
          rows={[
            ["Hardhat-Artefakt", <C key="h">deployedBytecode</C>],
            ["Foundry-Artefakt (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["Ein deployter Contract", <><C>eth_getCode</C> oder <C>cast code</C> mit Foundry</>],
          ]}
        />
        <P>
          Das Feld <C>bytecode</C> eines Artefakts ist der Creation-Code. Er ist länger als der
          Runtime-Code, weil er zusätzlich den Konstruktor und eine Kopie des Runtime-Codes
          enthält, seine Messung überschätzt also die Größe, die EIP-170 prüft. Die
          Solidity-Metadaten am Ende des Runtime-Codes, beschrieben in der{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">Solidity-Doku</Ext>,
          sind Teil des deployten Codes und zählen zum Limit.
        </P>
      </Section>

      <Section title="Wie die Statusstufen festgelegt sind">
        <Table
          caption="Vom Rechner verwendete Status-Schwellen"
          head={["Größe in Bytes", "Angezeigter Status"]}
          rows={[
            ["Unter 20.480", "Contract-Größe liegt innerhalb sicherer Grenzen"],
            ["20.480 bis 24.576", "Contract nähert sich dem Größenlimit - erwäge eine Optimierung"],
            ["24.577 und mehr", "Der Contract überschreitet das 24-KB-Limit und lässt sich nicht deployen!"],
          ]}
        />
        <P>
          Das Limit ist inklusiv, der rote Status bedeutet also, dass der Contract nicht
          deployt werden kann: 24.576 Bytes zeigen den gelben Status mit 100.0% und 0 Bytes
          verbleibend, und 24.577 Bytes sind die erste Größe, die rot angezeigt wird. Außerhalb
          des sicheren Bereichs listet das Tool außerdem Optimierungstipps und kurze
          Codebeispiele auf, darunter ein Hardhat-Snippet, das <C>deployedBytecode</C> aus dem
          Artefakt liest und das <C>0x</C> entfernt, bevor es die Länge halbiert.
        </P>
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Leerzeichen oder Zeilenumbrüche im Hex.</strong> Nur führender und
            abschließender Leerraum wird entfernt; alles andere liefert{" "}
            <C>Bytecode muss gültiges Hexadezimal sein</C>.
          </Item>
          <Item>
            <strong>Nicht gelinkte Libraries.</strong> Bytecode, der noch einen
            Link-Platzhalter <C>__$...$__</C> enthält, ist kein Hex und bekommt denselben Fehler.
            Linke die Library oder ersetze den Platzhalter vorher durch eine 20-Byte-Adresse
            gleicher Länge.
          </Item>
          <Item>
            <strong>Abgeschnittene Kopien.</strong> Eine ungerade Anzahl von Hex-Ziffern, etwa{" "}
            <C>0x123</C>, wird mit{" "}
            <C>Der Bytecode hat eine ungerade Anzahl von Hex-Ziffern</C> abgelehnt, weil
            vermutlich ein Teil des Bytecodes fehlt.
          </Item>
          <Item>
            <strong>Einem lokalen Testlauf vertrauen.</strong> Entwicklungsnetzwerke können das
            Limit aufheben, etwa mit Hardhats Option <C>allowUnlimitedContractSize</C> oder
            Anvils <C>--disable-code-size-limit</C>. Ein Contract, der sich dort deployen lässt,
            kann auf einer öffentlichen Chain trotzdem scheitern.
          </Item>
        </List>
      </Section>

      <Section title="Unter das Limit kommen">
        <P>
          Den Optimizer mit einem niedrigen <C>runs</C>-Wert zu aktivieren, bevorzugt kleineren
          Code gegenüber günstigeren Aufrufen. Custom Errors statt <C>require</C>-Strings
          entfernen die Strings aus dem Bytecode. Code in externe Library-Funktionen oder in
          separate Contracts zu verlagern (etwa hinter einem Proxy oder als Facets), verteilt die
          Größe auf mehrere Deployments. Miss nach jeder Änderung erneut; mit Foundry gibt{" "}
          <C>forge build --sizes</C> die Runtime- und Initcode-Größe jedes Contracts in einem
          Projekt aus.
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          Um zu sehen, welche Bytes sich zwischen zwei Builds geändert haben, kannst du{" "}
          <ToolLink id="bytecode-differ" locale="de">die beiden Bytecodes vergleichen</ToolLink>.
          Wenn du einen Contract hinter einem Proxy aufteilst,{" "}
          <ToolLink id="delegatecall-analyzer" locale="de">prüf das Storage-Layout</ToolLink> von
          Proxy und Implementierung und{" "}
          <ToolLink id="proxy-implementation-checker" locale="de">finde die Implementierung eines deployten Proxys</ToolLink>
          , um den Code zu messen, der wirklich ausgeführt wird.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie groß darf ein Smart Contract auf Ethereum maximal sein?",
      answer:
        "24.576 Bytes (0x6000) Runtime-Code, festgelegt durch EIP-170. Ein Contract mit genau 24.576 Bytes lässt sich deployen; alles darüber lässt die Erstellung fehlschlagen. Seit Shanghai begrenzt EIP-3860 außerdem den Creation-Code (Initcode) auf 49.152 Bytes.",
    },
    {
      question: "Soll ich bytecode oder deployedBytecode einfügen?",
      answer:
        "Füge den Runtime-Code ein: deployedBytecode in Hardhat-Artefakten, deployedBytecode.object in Foundry-Artefakten oder das Ergebnis von eth_getCode bei einem deployten Contract. Das Feld bytecode ist der Creation-Code, der auch den Konstruktor enthält, und überschätzt daher die Größe, die EIP-170 prüft.",
    },
    {
      question: "Wie zählt der Rechner die Bytes?",
      answer:
        "Er entfernt ein führendes 0x, prüft, ob der Rest hexadezimal mit einer geraden Anzahl von Ziffern ist, und teilt die Anzahl der Hex-Ziffern durch zwei. Das Ergebnis wird mit 24.576 Bytes verglichen, um den Prozentsatz und die verbleibenden Bytes zu ermitteln.",
    },
    {
      question: "Kann er die Größe aus Solidity-Quellcode schätzen?",
      answer:
        "Nein. Die Größe des kompilierten Codes hängt von Compilerversion, Optimizer-Einstellungen, Imports und Vererbung ab, daher wäre jede Schätzung aus Quellcodezeilen irreführend. Kompiliere den Contract und füge seinen Runtime-Bytecode ein oder führe mit Foundry forge build --sizes aus.",
    },
    {
      question: "Wie verkleinere ich meinen Contract?",
      answer:
        "Aktiviere den Optimizer mit einem niedrigen runs-Wert, ersetze Revert-Strings durch Custom Errors, entferne ungenutzten Code und verlagere Logik in externe Libraries oder separate Contracts hinter einem Proxy. Miss nach jeder Änderung erneut.",
    },
  ],
};
