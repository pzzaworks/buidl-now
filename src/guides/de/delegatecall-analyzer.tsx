import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Delegatecall-Analyzer für Storage-Kollisionen",
  features: [
    "Slots und Offsets für State-Variablen nach Solidity-Packing-Regeln zuweisen",
    "Größen für Mappings, Arrays, Structs, Enums, Strings und Contract-Typen bestimmen",
    "constant-, immutable- und transient-Variablen überspringen, die keinen Slot belegen",
    "Unterschiedliche Variablen von Proxy und Implementierung markieren, die sich Storage teilen",
    "Typ-Konflikte zwischen Variablen an derselben Position markieren",
    "__gap-Array erkennen und melden, wie viele Slots es reserviert",
    "Urteil Sicher, Warnung oder Gefährlich mit Empfehlungen",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Proxy und Implementierung auf Slot-Kollisionen prüfen">
        <P>
          Füge die State-Variablen des Proxys in <strong>Proxy-Contract-Quellcode (oder ABI)</strong>{" "}
          ein und die der Implementierung in{" "}
          <strong>Implementierungs-Contract-Quellcode (oder ABI)</strong>, und klick dann auf{" "}
          <strong>Storage-Layout analysieren</strong>. Das Ergebnis zeigt einen{" "}
          <strong>Sicherheitswert</strong>, die gefundenen Konflikte, einen{" "}
          <strong>Storage-Layout-Vergleich</strong> mit Slot, Offset und Größe jeder erkannten
          Variable sowie eine Liste mit Empfehlungen.
        </P>
        <P>
          Die Analyse ist ein Text-Parser, der in deinem Browser läuft. Der Quellcode wird nicht
          kompiliert, nirgendwohin gesendet und nicht gespeichert.
        </P>
      </Section>

      <Section title="Warum sich delegatecall den Storage teilt">
        <P>
          <C>delegatecall</C> führt den Code eines anderen Contracts auf dem Storage des
          Aufrufers aus, mit dessen <C>msg.sender</C> und <C>msg.value</C>. Ein Proxy nutzt das, um
          den Code der Implementierung auf seinem eigenen State auszuführen. Storage wird über die
          Slot-Nummer adressiert, nicht über den Variablennamen: Die erste Variable der
          Implementierung liegt in Slot 0 des Proxys, egal was der Proxy selbst dort ablegt. Die{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Regeln für das Storage-Layout in Solidity
          </Ext>{" "}
          legen fest, welchen Slot jede Variable bekommt.
        </P>
        <P>
          Frühe Proxies deklarierten die Implementierungsadresse als gewöhnliche Variable, sie lag
          also in Slot 0, und die Implementierung überschrieb sie. Genau diesen Fall prüft das Tool:
        </P>
        <Pre label="Eingabe">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="Ergebnis">{`
Safety Score: Dangerous
Storage Conflicts (3)
Slot 0  high    Storage collision at slot 0: _implementation (proxy) conflicts with _value (implementation)
Slot 1  high    Storage collision at slot 1: _owner (proxy) conflicts with _admin (implementation)
Slot 0  medium  Type mismatch at slot 0: _implementation (address) vs _value (uint256)
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> hat das gelöst, indem
          die eigenen Daten des Proxys in pseudozufällige Slots weit weg von 0 verschoben wurden.
          Ein Standard-EIP-1967-Proxy deklariert keine gewöhnlichen State-Variablen, das
          Proxy-Feld kann also ein leeres <C>contract Proxy {"{}"}</C> sein. Eine Implementierung
          mit <C>uint256 public total;</C> und einem <C>uint256[50] private __gap;</C> bekommt dann{" "}
          <strong>Sicher</strong> und „Storage-Gap erkannt: 50 Slots für zukünftige Variablen
          reserviert“.
        </P>
      </Section>

      <Section title="Wie das Urteil zustande kommt">
        <Table
          caption="Bedingungen hinter jedem Sicherheitswert"
          head={["Sicherheitswert", "Wann"]}
          rows={[
            ["Gefährlich", "Eine Proxy-Variable und eine andere Variable der Implementierung teilen sich Storage-Bytes (hoch)"],
            ["Warnung", "Nur Typ-Konflikte zwischen Variablen an derselben Position (mittel)"],
            ["Sicher", "Keine Konflikte"],
          ]}
        />
        <P>
          Dieselbe Variable, auf beiden Seiten mit gleichem Namen und Typ an gleichem Slot und
          Offset deklariert, ist geteilter Storage und kein Konflikt, zwei identische Layouts sind
          also <strong>Sicher</strong>. Ein fehlendes <C>__gap</C> ändert das Urteil nicht; es
          ergänzt nur die Empfehlung, eins hinzuzufügen.
        </P>
      </Section>

      <Section title="Wie Slots zugewiesen werden">
        <P>
          Das Tool liest die State-Variablen der eingefügten Contracts der Reihe nach und folgt den{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Regeln für das Storage-Layout in Solidity
          </Ext>
          . Deklarationen mit oder ohne Sichtbarkeits-Schlüsselwort zählen; lokale Variablen in
          Funktionen, Kommentare und String-Inhalte nicht.
        </P>
        <List>
          <Item>
            Werttypen werden in Deklarationsreihenfolge gepackt: <C>bool</C> und Enums belegen 1
            Byte, <C>address</C> sowie Contract- und Interface-Typen 20, <C>uintN</C> N/8,{" "}
            <C>bytesN</C> N, und benutzerdefinierte Werttypen die Größe ihres zugrunde liegenden
            Typs. Eine Variable, die nicht mehr in den Rest des aktuellen Slots passt, beginnt den
            nächsten, deshalb teilen sich <C>uint128 a; uint128 b;</C> Slot 0 an den Offsets 0 und
            16.
          </Item>
          <Item>
            Mappings, dynamische Arrays, <C>string</C> und <C>bytes</C> belegen einen ganzen Slot.
          </Item>
          <Item>
            Structs und Arrays fester Größe beginnen einen neuen Slot und belegen ganze Slots, und
            die Variable danach beginnt ebenfalls einen neuen Slot. Ein{" "}
            <C>uint256[49] private __gap</C> nach <C>bool public paused;</C> in Slot 2 beginnt daher
            bei Slot 3 und meldet „Storage-Gap erkannt: 49 Slots für zukünftige Variablen
            reserviert“.
          </Item>
          <Item>
            <C>constant</C>-, <C>immutable</C>- und <C>transient</C>-Variablen belegen keinen
            Storage-Slot und tauchen in der Liste nicht auf.
          </Item>
        </List>
        <P>
          Für die erkannten Deklarationen stimmen die Slots mit dem Layout überein, das solc
          ausgibt. Füge Struct-, Enum- und <C>type ... is ...</C>-Definitionen zusammen mit den
          Variablen ein, damit ihre Größen bekannt sind; ein Typname, der im eingefügten Text nicht
          definiert ist, wird als Contract- oder Interface-Typ (20 Byte) behandelt. Füge
          Basis-Contracts zuerst ein, in Vererbungsreihenfolge, denn Imports werden nicht verfolgt.
        </P>
        <P>
          Eine Deklaration, deren Größe sich nicht bestimmen lässt, etwa ein Struct aus einer
          Bibliothek wie <C>Checkpoints.Trace224 private _history;</C>, eine Variable vom
          Funktionstyp oder ein Array, dessen Länge keine Zahl und keine Konstante aus dem
          eingefügten Text ist, erscheint unter dem Layout als „Nicht zugeordnet: _history. Ihre
          Größe ist hier unbekannt, daher können die Slots danach falsch sein.“ Eine ABI enthält
          keine Storage-Informationen, deshalb ergibt eine eingefügte ABI auf dieser Seite „Keine
          Storage-Variablen“.
        </P>
        <P>
          Für ein verbindliches Layout frag den Compiler:{" "}
          <C>forge inspect MyContract storageLayout</C> mit Foundry oder die Output-Auswahl{" "}
          <C>storageLayout</C> von solc listet jede Variable mit Slot, Offset und Typ.
        </P>
      </Section>

      <Section title="Upgrades zwischen Implementierungsversionen">
        <P>
          Du kannst auch eine Implementierungsversion in das Proxy-Feld einfügen und die nächste
          in das Implementierungsfeld. Variablen, die an ihrem Platz bleiben, gelten als geteilt,
          identische Layouts sind also <strong>Sicher</strong>. Eine Variable, die vor bestehenden
          eingefügt wird, verschiebt diese: Mit <C>uint256 public fee;</C> über{" "}
          <C>address public owner;</C> und <C>uint256 public total;</C> meldet das Tool{" "}
          <strong>Gefährlich</strong> mit „Storage-Kollision an Slot 0: owner (Proxy) kollidiert mit
          fee (Implementierung)“. Auch eine umbenannte Variable an derselben Stelle wird als
          Kollision gemeldet, prüf solche Fälle also von Hand.
        </P>
        <P>Für ein Upgrade gelten diese Regeln:</P>
        <List>
          <Item>jede bestehende Variable in derselben Reihenfolge und mit demselben Typ behalten;</Item>
          <Item>neue Variablen nur nach den bestehenden hinzufügen oder sie aus der Gap nehmen;</Item>
          <Item>
            wenn du eine Variable hinzufügst, <C>__gap</C> um die belegten Slots verkleinern, damit
            spätere Variablen ihre Slots behalten.
          </Item>
        </List>
        <P>
          Der{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            Leitfaden von OpenZeppelin zum Schreiben upgradebarer Contracts
          </Ext>{" "}
          erklärt diese Regeln, und die Upgrades-Plugins von OpenZeppelin vergleichen kompilierte
          Layouts zwischen Versionen. Neuere Contracts vermeiden geordnete Layouts oft ganz mit
          Namespaced Storage nach{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext>. Um zu berechnen, wo
          eine bestimmte Variable oder ein Mapping-Eintrag liegt, nutze den{" "}
          <ToolLink id="contract-storage-slot" locale="de">Storage-Slot-Rechner</ToolLink>. Um zu
          sehen, auf welche Implementierung ein deployter Proxy zeigt, nutze den{" "}
          <ToolLink id="proxy-implementation-checker" locale="de">
            Proxy-Implementierungs-Prüfer
          </ToolLink>
          , und{" "}
          <ToolLink id="bytecode-differ" locale="de">vergleich den Bytecode</ToolLink> der alten
          und der neuen Implementierung nach einem Upgrade.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was ist eine Storage-Kollision in einem Proxy-Contract?",
      answer:
        "Ein Proxy führt den Code seiner Implementierung mit delegatecall aus, beide nutzen also den Storage des Proxys. Legt der Proxy eine eigene Variable in einem Slot ab, den auch die Implementierung nutzt, überschreiben Schreibvorgänge der einen Seite die der anderen. EIP-1967 vermeidet das, indem Proxy-Daten in pseudozufälligen Slots liegen.",
    },
    {
      question: "Was prüft der Delegatecall-Analyzer?",
      answer:
        "Er liest die State-Variablen beider eingefügter Quelltexte, weist Slots und Offsets nach den Layout-Regeln von Solidity zu und meldet unterschiedliche Variablen, die sich Storage teilen, Typ-Konflikte an derselben Position und ob die Implementierung ein __gap-Array hat.",
    },
    {
      question: "Kann ich damit zwei Versionen einer Implementierung vergleichen?",
      answer:
        "Ja, für einen ersten Check. Füge die alte Version in das Proxy-Feld und die neue in das Implementierungsfeld ein: Variablen, die Namen, Typ und Position behalten, gelten als geteilt und werden nicht markiert, während eingefügte oder umsortierte Variablen als Kollisionen auftauchen. Umbenannte Variablen werden ebenfalls markiert, und geerbte Contracts müssen mit eingefügt werden, also bestätige das Ergebnis mit forge inspect oder den Upgrades-Plugins von OpenZeppelin.",
    },
    {
      question: "Warum fehlen einige meiner Variablen im Ergebnis?",
      answer:
        "constant-, immutable- und transient-Variablen belegen keinen Storage-Slot und werden deshalb absichtlich weggelassen. Deklarationen mit unbekannter Größe, etwa ein Struct aus einer Bibliothek, werden als nicht zugeordnet aufgeführt. Geerbte Contracts werden nicht verfolgt, füge Basis-Contracts also zuerst ein.",
    },
    {
      question: "Was ist eine Storage-Gap?",
      answer:
        "Ein Array fester Größe wie uint256[50] private __gap am Ende eines Basis-Contracts. Es reserviert Slots, damit eine spätere Version Variablen hinzufügen kann, ohne den Storage erbender Contracts zu verschieben; du verkleinerst die Gap um die Anzahl der Slots, die du hinzufügst.",
    },
  ],
};
