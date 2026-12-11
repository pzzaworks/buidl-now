import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Solidity-Storage-Slot-Rechner",
  features: [
    "Storage-Slot eines Mapping-Werts: keccak256(h(k) . p)",
    "Mapping-Keys: address, uintN, intN, bytes1 bis bytes32, bool, string und bytes",
    "Verschachtelte Mappings mit beliebig vielen Keys, mit dem Slot nach jedem Key",
    "Elemente dynamischer Arrays, mit Packing für Elemente bis 32 Bytes",
    "Array-Elemente über mehrere Slots (64 oder 96 Bytes)",
    "Basis-Slot als Dezimalzahl oder als 0x-Ergebnis einer früheren Berechnung",
  ],
  body: (
    <>
      <Section title="Den Storage-Slot eines Mappings berechnen">
        <P>
          Im Modus <strong>Mapping</strong> gibst du die eigene Slot-Nummer des Mappings ein,
          wählst den Key-Typ, gibst den Key ein und klickst dann auf <strong>Berechnen</strong>.
          Das Ergebnis ist der 32-Byte-Slot, der den Wert enthält. Für verschachtelte Mappings
          klickst du pro zusätzlicher Ebene einmal auf{" "}
          <strong>Verschachtelten Key hinzufügen</strong>; das Tool zeigt den Slot nach jedem Key
          und zuletzt den finalen Slot. Im Modus <strong>Dynamisches Array</strong> gibst du den
          Slot des Arrays, den Element-Index und die Elementgröße in Bytes ein, um den Slot des
          Elements und seinen Byte-Offset innerhalb dieses Slots zu erhalten.
        </P>
        <P>
          Die Berechnung läuft in deinem Browser ohne Netzwerkaufruf, und das Tool sendet oder
          speichert deine Eingabe nicht. Es liest auch nicht von der Chain: Um den Wert im Slot
          zu sehen, nutze <C>eth_getStorageAt</C> wie unten gezeigt.
        </P>
      </Section>

      <Section title="Wie Solidity den Storage anordnet">
        <P>
          Der Contract-Storage ist eine Zuordnung von 32-Byte-Slot-Nummern zu 32-Byte-Wörtern.
          State-Variablen bekommen Slots in der Reihenfolge ihrer Deklaration, beginnend bei 0
          (geerbte Contracts zuerst). Die Regeln aus der{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            Solidity-Doku zum Storage-Layout
          </Ext>
          :
        </P>
        <List>
          <Item>Das erste Element in einem Slot wird niederwertig ausgerichtet gespeichert (am rechten Ende).</Item>
          <Item>Werttypen belegen nur so viele Bytes, wie sie brauchen.</Item>
          <Item>Passt ein Wert nicht in den Rest eines Slots, kommt er in den nächsten Slot.</Item>
          <Item>Structs und Array-Daten beginnen immer einen neuen Slot, ebenso das Element danach.</Item>
          <Item>
            Mappings und dynamische Arrays belegen an ihrer Position einen Slot, ihr Inhalt liegt
            aber in gehashten Slots, die daraus berechnet werden.
          </Item>
        </List>
        <SubSection title="Den Basis-Slot einer Variablen finden">
          <P>
            Zähl nicht von Hand, wenn du es vermeiden kannst. Mit Foundry gibt{" "}
            <C>forge inspect MyContract storageLayout</C> jede Variable mit Slot, Byte-Offset und
            Typ aus. Mit solc forderst du <C>storageLayout</C> in der <C>outputSelection</C> des
            Standard-JSON an. Beide lesen dieselbe Compiler-Ausgabe, die auch geerbte Variablen
            abdeckt.
          </P>
        </SubSection>
        <SubSection title="Packing kleiner Werte">
          <P>
            WETH9 deklariert <C>string name</C>, <C>string symbol</C>, <C>uint8 decimals</C>, dann{" "}
            <C>mapping balanceOf</C> und <C>mapping allowance</C>. Jeder String belegt einen
            ganzen Slot, daher steht <C>decimals</C> allein in Slot 2 (das Wort endet auf{" "}
            <C>0x12</C>, also 18), und <C>balanceOf</C> ist Slot 3. Zwei nebeneinander
            deklarierte <C>uint128</C>-Variablen würden sich einen Slot teilen, die erste in den
            niederwertigen 16 Bytes.
          </P>
        </SubSection>
      </Section>

      <Section title="Formel für Mapping-Slots">
        <P>
          Für ein Mapping in Slot <C>p</C> liegt laut Doku der Wert für den Key <C>k</C> bei:
        </P>
        <Pre label="Solidity-Doku">{`keccak256(h(k) . p)`}</Pre>
        <P>
          Dabei ist <C>.</C> die Verkettung, und <C>p</C> wird als 32 Bytes geschrieben. Für
          Werttypen füllt <C>h</C> den Key auf 32 Bytes auf, so wie er im Memory gespeichert wird:
          Adressen und vorzeichenlose Integer links mit Nullen aufgefüllt, negative Integer mit
          Vorzeichenerweiterung, <C>bytesN</C> rechts aufgefüllt, <C>bool</C> als 0 oder 1. In
          Solidity ist das <C>keccak256(abi.encode(key, slot))</C>. Nutze für Wert-Keys nicht{" "}
          <C>abi.encodePacked</C>: Es füllt nicht auf und hasht daher andere Bytes.
        </P>
        <SubSection title="Address- und uint-Keys">
          <P>
            Für <C>mapping(address =&gt; uint256) balances</C> in Slot 0 und den Key{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> ist der Slot{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>. Derselbe Key
            in WETH9s <C>balanceOf</C> (Slot 3) liegt bei{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>. Ein{" "}
            <C>uint</C>-Key kann dezimal oder hexadezimal eingegeben werden; <C>0x01</C> und{" "}
            <C>1</C> ergeben denselben Slot.
          </P>
        </SubSection>
        <SubSection title="string- und bytes-Keys (ohne Auffüllung)">
          <P>
            Bei <C>string</C>- und <C>bytes</C>-Keys ist <C>h(k)</C> die rohen Daten ohne
            Auffüllung und ohne Länge, die Hash-Eingabe sind also die Key-Bytes, gefolgt vom
            32-Byte-Slot. Für <C>mapping(string =&gt; uint256)</C> in Slot 1 liegt der Key{" "}
            <C>alice</C> bei{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>. Wähl den
            Key-Typ <C>string</C> und tippe den Text unverändert ein; wähl <C>bytes</C> für
            0x-Hex-Daten.
          </P>
        </SubSection>
      </Section>

      <Section title="Verschachtelte Mappings">
        <P>
          Ein verschachteltes Mapping wendet die Formel einmal pro Key an, von außen nach innen:
          Der für den ersten Key gefundene Slot wird zum <C>p</C> für den zweiten. Das Beispiel
          aus der Doku deklariert <C>uint x</C> in Slot 0 und{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C> in Slot 1, wobei{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>. Setz den Slot auf 1, den ersten
          Key auf <C>uint</C> 4, füge einen verschachtelten <C>uint</C>-Key 9 hinzu, und das Tool
          zeigt:
        </P>
        <Table
          head={["Schritt", "Slot"]}
          rows={[
            [<>Nach Key 1: <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>Nach Key 2: <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          Das Tool liefert den ersten Slot des Structs. Die Struct-Member folgen ab dort den
          Packing-Regeln: <C>a</C> und <C>b</C> teilen sich den ersten Slot, daher liegt{" "}
          <C>c</C> einen Slot später. Den Slot-Offset des Members addierst du selbst. Ein{" "}
          <C>mapping(address =&gt;
          mapping(address =&gt; uint256)) allowance</C> funktioniert genauso mit zwei
          Adress-Keys: zuerst Owner, dann Spender.
        </P>
      </Section>

      <Section title="Dynamische Arrays, bytes und strings">
        <P>
          Ein dynamisches Array in Slot <C>p</C> speichert seine Länge in <C>p</C>. Seine Daten
          beginnen bei <C>keccak256(p)</C> und sind wie ein statisches Array angeordnet: ein
          Element nach dem anderen, wobei sich Elemente mit 16 Bytes oder weniger Slots teilen.
          Für <C>uint256[]</C> in Slot 2 beginnen die Daten bei{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C>, und Element 5
          liegt bei <C>...5ad3</C> (Start + 5).
        </P>
        <Table
          head={["Elementgröße", "Pro Slot", "Beispiel: Index 40 in einem Array in Slot 2"]}
          rows={[
            ["32 Bytes (uint256, bytes32)", "1", "Start + 40, Offset 0"],
            ["20 Bytes (address)", "1", "Start + 40, Offset 0"],
            ["16 Bytes (uint128)", "2", "Start + 20, Offset 0"],
            ["1 Byte (uint8, bool)", "32", "Start + 1, Offset 8"],
            ["64 Bytes (Struct über 2 Slots)", "1 Element pro 2 Slots", "Start + 80, Offset 0"],
          ]}
        />
        <P>
          Der Offset wird in Bytes vom rechten (niederwertigen) Ende des Slots gezählt, ein{" "}
          <C>uint8</C> bei Offset 8 ist also das neunte Byte von rechts. Wähle die Elementgröße
          im Tool; für Structs nimm 64 oder 96 bei Structs, die zwei oder drei ganze Slots
          füllen.
        </P>
        <P>
          State-Variablen vom Typ <C>bytes</C> und <C>string</C> werden hier erklärt, aber vom
          Tool nicht berechnet. Bis 31 Bytes stehen die Daten linksbündig im eigenen Slot der
          Variablen, und das niedrigste Byte enthält <C>length * 2</C>. WETH9s Slot 0 enthält{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>: den Text{" "}
          <C>Wrapped Ether</C> und <C>0x1a</C> (13 * 2). Ab 32 Bytes enthält der Slot{" "}
          <C>length * 2 + 1</C>, und die Daten beginnen bei <C>keccak256(p)</C>, das niedrigste
          Bit unterscheidet also kurz und lang.
        </P>
      </Section>

      <Section title="Den Wert mit eth_getStorageAt lesen">
        <P>
          Sobald du den Slot hast, liefert jeder Node das rohe 32-Byte-Wort. Mit viem (das
          Snippet, das das Tool erzeugt):
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry bietet dieselben Schritte auf der Kommandozeile: <C>cast index</C> berechnet
          einen Mapping-Slot und <C>cast storage</C> liest ihn. In Tests schreibt{" "}
          <C>vm.store(target, slot, value)</C> direkt in einen Slot, etwa um einem Konto ein
          Token-Guthaben zu geben; du kannst{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="de">vm.store-Cheatcodes generieren</ToolLink>.
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          Um einen Hash-Schritt von Hand zu prüfen, nutze das Tool{" "}
          <ToolLink id="keccak-hash" locale="de">Keccak-256-Hash</ToolLink> mit den Key-Bytes,
          gefolgt vom 32-Byte-Slot.
        </P>
      </Section>

      <Section title="Upgradebare Contracts: feste und Namespace-Slots">
        <P>
          Ein Proxy und seine Implementierung teilen sich einen Storage-Bereich, daher legen
          Proxys ihre eigenen Daten in gehashten Slots weit weg von Slot 0 ab.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> legt die
          Implementierungsadresse bei{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C> ab, also{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>. Du kannst bei einem
          deployten Proxy{" "}
          <ToolLink id="proxy-implementation-checker" locale="de">die EIP-1967-Proxy-Slots auslesen</ToolLink>{" "}
          und vor einem Upgrade{" "}
          <ToolLink id="delegatecall-analyzer" locale="de">die Kompatibilität des Storage-Layouts prüfen</ToolLink>.
        </P>
        <P>
          Neuere Muster verschieben ganze Gruppen von Variablen weg von Slot 0: ERC-7201
          Namespaced Storage (<C>cast index-erc7201 &lt;id&gt;</C> berechnet dessen Basis-Slot)
          und Soliditys Spezifizierer <C>layout at</C>, etwa in{" "}
          <C>contract C is A, B layout at 42</C>, der die Slots der State-Variablen eines
          Contracts verschiebt. Dieses Tool berechnet keine ERC-7201-Slots; sobald du einen
          Basis-Slot hast, kannst du ihn hier hexadezimal eingeben und daraus Mapping- und
          Array-Slots berechnen. Weitere Tools findest du unter den{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Entwicklertools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie berechne ich in Solidity den Storage-Slot eines Mappings?",
      answer:
        "Nimm den eigenen Slot p des Mappings und den Key k, füll den Key auf 32 Bytes auf (außer bei string- oder bytes-Keys) und hashe: keccak256(abi.encode(k, p)). Für mapping(address => uint256) in Slot 0 und den Key 0xd8dA...6045 ist das 0xfca351f4...4a33. Der Rechner oben erledigt das für jeden Key-Typ.",
    },
    {
      question: "Wie werden verschachtelte Mappings gespeichert?",
      answer:
        "Jede Ebene wendet die Mapping-Formel auf den Slot der darüberliegenden Ebene an, äußerster Key zuerst: data[a][b] liegt bei keccak256(b . keccak256(a . p)). Füge im Tool pro Ebene einen verschachtelten Key hinzu, und es zeigt den Slot nach jedem Key.",
    },
    {
      question: "Wo werden die Elemente dynamischer Arrays gespeichert?",
      answer:
        "Der Slot p des Arrays enthält seine Länge, und die Elemente beginnen bei keccak256(p). Element i eines uint256[] liegt bei keccak256(p) + i; kleinere Elemente teilen sich Slots, sodass 32 uint8-Werte in einen Slot passen. Der Modus Dynamisches Array liefert den Slot und den Byte-Offset.",
    },
    {
      question: "Wie finde ich heraus, welchen Slot eine State-Variable nutzt?",
      answer:
        "Frag den Compiler: forge inspect MyContract storageLayout oder die storageLayout-Ausgabe des Standard-JSON von solc listet jede Variable mit Slot und Offset auf. Von Hand zählen funktioniert bei einfachen Contracts, geht aber bei Vererbung und Packing leicht schief.",
    },
    {
      question: "Wie lese ich einen Mapping-Wert mit eth_getStorageAt?",
      answer:
        "Berechne den Slot und ruf dann eth_getStorageAt mit der Contract-Adresse, dem Slot und einem Block-Tag auf oder nutze viems getStorageAt bzw. cast storage. Das Ergebnis ist das rohe 32-Byte-Wort, gepackte Werte musst du also anhand von Offset und Größe herausschneiden.",
    },
    {
      question: "Warum ist mein berechneter Storage-Slot falsch?",
      answer:
        "Die üblichen Ursachen sind ein falscher Basis-Slot (Vererbung oder Packing), abi.encodePacked statt abi.encode bei einem Wert-Key, der falsche Key-Typ oder das Lesen der Implementierung eines Proxys statt des Proxys selbst. Prüf außerdem, ob du den Offset des Struct-Members addiert hast, wenn der Wert in einem Struct liegt.",
    },
  ],
};
