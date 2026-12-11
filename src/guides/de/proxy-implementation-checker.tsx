import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["Implementierung", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["Admin", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["Beacon", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["EIP-1822-Logik (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "Proxy-Implementierungsadresse prüfen",
  features: [
    "Liest die EIP-1967-Slots für Implementierung, Admin und Beacon über jeden EVM-RPC",
    "Folgt einem Beacon-Proxy bis zu seiner Implementierung",
    "Erkennt ERC-1167-Minimal-Proxys an ihrem Bytecode",
    "Greift auf den alten EIP-1822-PROXIABLE-Slot und eine implementation()-Funktion zurück",
    "Zeigt jeden gelesenen Storage-Slot mit seinem Rohwert",
    "Explorer-Links für Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon und BNB Smart Chain",
  ],
  body: (
    <>
      <Section title="Die Implementierung eines Proxys prüfen">
        <P>
          Füge die Proxy-Adresse ein, behalte die RPC URL oder ersetze sie und klicke auf{" "}
          <strong>Proxy prüfen</strong>. Das RPC-Feld ist mit <C>https://eth.llamarpc.com</C>{" "}
          vorbelegt, einem öffentlichen Ethereum-Mainnet-Endpunkt, der keinen Key braucht. Für jede
          andere EVM-Chain fügst du die RPC URL dieser Chain ein. Die Abfragen gehen direkt von
          deinem Browser an diese URL, der RPC-Anbieter sieht also die Adresse, die du prüfst.
        </P>
        <P>Das Ergebnis zeigt:</P>
        <List>
          <Item>den Proxy-Typ, den das Tool erkannt hat, und die Chain-ID, die der RPC gemeldet hat;</Item>
          <Item>die Implementierungsadresse, dazu Admin und Beacon, wenn diese Slots gesetzt sind;</Item>
          <Item>jeden gelesenen Storage-Slot mit dem rohen 32-Byte-Wert;</Item>
          <Item>
            Explorer-Links für Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon und BNB
            Smart Chain, ausgewählt anhand der Chain-ID (andere Chains bekommen keine Links);
          </Item>
          <Item>ein viem-Snippet, das den Implementierungs-Slot dieses Proxys liest.</Item>
        </List>
        <P>
          Weitere Contract-Tools wie den{" "}
          <ToolLink id="contract-storage-slot" locale="de">Storage-Slot-Rechner</ToolLink> findest du
          in der Kategorie{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Tools</PageLink>.
        </P>
      </Section>

      <Section title="Die EIP-1967-Storage-Slots">
        <P>
          Ein Proxy hält seinen State und leitet jeden Aufruf per <C>delegatecall</C> an einen
          Implementierungs-Contract weiter. Die Implementierungsadresse muss im eigenen Storage des
          Proxys liegen, in einem Slot, den die Variablen der Implementierung nie belegen.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> legt diese Slots fest,
          sodass jedes Tool sie findet:
        </P>
        <Table
          caption="Proxy-Storage-Slots nach EIP-1967 und EIP-1822"
          head={["Slot", "Herleitung", "Wert"]}
          rows={slotRows}
        />
        <P>
          Das <C>- 1</C> sorgt dafür, dass der Hash kein bekanntes Urbild hat: Bei einem einfachen{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C>, das auf <C>...bbd</C>{" "}
          statt auf <C>...bbc</C> endet, könnte ein präparierter Mapping-Key theoretisch auf dem Slot
          landen. Jeder Slot enthält eine links auf 32 Byte aufgefüllte Adresse, die Adresse sind
          also die letzten 20 Byte. Der Beacon-Slot ist nur für den Fall gedacht, dass der
          Implementierungs-Slot leer ist.
        </P>
        <P>
          EIP-1967 definiert außerdem die Events, die Änderungen festhalten: <C>Upgraded(address indexed
          implementation)</C>, <C>BeaconUpgraded(address indexed beacon)</C> und{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>. Der Prüfer liest nur den
          aktuellen Zustand; für die Upgrade-Historie fragst du die <C>Upgraded</C>-Logs des Proxys
          (Topic{" "}
          <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>) mit{" "}
          <C>eth_getLogs</C> oder in einem Block-Explorer ab.
        </P>
      </Section>

      <Section title="Proxy-Muster und wie jedes erkannt wird">
        <P>Der Prüfer führt diese Schritte der Reihe nach aus und hört beim ersten Treffer auf:</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>: Kein Code bedeutet, dass die Adresse auf dieser Chain kein Contract
            ist. Ist der Code genau der ERC-1167-Minimal-Proxy, kommt die Implementierung aus dem
            Bytecode.
          </Item>
          <Item>Die EIP-1967-Slots für Implementierung und Admin.</Item>
          <Item>
            Der EIP-1967-Beacon-Slot, danach ein Aufruf von <C>implementation()</C> auf dem Beacon.
          </Item>
          <Item>Der EIP-1822-<C>PROXIABLE</C>-Slot.</Item>
          <Item>
            Ein Aufruf von <C>implementation()</C> auf dem Contract selbst, für eigene Proxys, die
            diese Funktion anbieten.
          </Item>
        </List>
        <P>Findet keiner dieser Schritte eine Adresse, meldet das Tool, dass der Contract nicht nach einem Proxy aussieht.</P>
        <SubSection title="Transparent Proxy">
          <P>
            OpenZeppelins <C>TransparentUpgradeableProxy</C> speichert die Implementierung im
            EIP-1967-Slot und einen Admin im Admin-Slot. Nur der Admin kann upgraden, und Aufrufe vom
            Admin werden nicht an die Implementierung weitergeleitet. In OpenZeppelin Contracts 5.x
            deployt der Proxy seinen eigenen <C>ProxyAdmin</C>-Contract, der Admin-Slot enthält also
            diesen Contract, und dessen <C>owner()</C> ist derjenige, der upgraden kann.
          </P>
        </SubSection>
        <SubSection title="UUPS (ERC-1967-Slot, alter ERC-1822-Slot)">
          <P>
            Bei UUPS-Proxys liegt die Upgrade-Funktion in der Implementierung, nicht im Proxy.
            OpenZeppelins <C>UUPSUpgradeable</C> speichert die Adresse im
            EIP-1967-Implementierungs-Slot und nutzt <C>proxiableUUID()</C> aus ERC-1822 nur als
            Kompatibilitätsprüfung bei Upgrades, deshalb findet das Tool sie in Schritt 2. Ältere
            Proxys, die auf dem ursprünglichen{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext>-Entwurf (Status:
            Stagnant) aufbauen, legen die Adresse unter <C>keccak256(&quot;PROXIABLE&quot;)</C> ab,
            was Schritt 4 liest.
          </P>
          <P>
            Bei EIP-1967-Proxys gibt das Tool einen Hinweis aus dem Admin-Slot: gesetzt bedeutet
            meist einen Transparent Proxy, leer ist typisch für UUPS. Das ist eine Heuristik, kein
            Beweis; lies den Code der Implementierung, um zu bestätigen, wie Upgrades autorisiert
            werden.
          </P>
        </SubSection>
        <SubSection title="Beacon-Proxy">
          <P>
            Ein <C>BeaconProxy</C> speichert die Adresse eines Beacon-Contracts und fragt ihn bei
            jedem Aufruf nach der Implementierung. Ein einziges Upgrade des Beacons stellt alle
            Proxys um, die auf ihn zeigen. Das Tool zeigt die Beacon-Adresse und die Implementierung,
            die seine <C>implementation()</C>-Funktion zurückgibt.
          </P>
        </SubSection>
        <SubSection title="Minimal-Proxys (ERC-1167-Klone): nicht upgradebar, die Implementierung steht im Bytecode">
          <P>
            Ein <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext>-Klon besteht aus
            45 Byte Code, in die die Implementierungsadresse eingeschrieben ist:
          </P>
          <Pre label="ERC-1167-Runtime-Code">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            Die 20 Byte in der Mitte (<C>bebebebe...</C> im Standard) sind die Implementierung.
            Nichts kann sie ändern, ein Klon ist also nicht upgradebar, und das Tool liest für ihn
            keinen Storage. Erkannt wird nur genau diese 45-Byte-Form; die kürzere
            Vanity-Address-Variante, die ERC-1167 beschreibt, fällt zu den übrigen Prüfungen durch.
          </P>
        </SubSection>
        <SubSection title="Was der Prüfer nicht erkennt">
          <List>
            <Item>Diamonds (EIP-2535), die jede Funktion an eine andere Facet weiterleiten.</Item>
            <Item>
              Safe-Proxys, die ihre Singleton-Adresse in Storage-Slot 0 halten. Lies ihn selbst mit{" "}
              <C>cast storage $PROXY 0</C>.
            </Item>
            <Item>Ältere OpenZeppelin-Proxys, die älter als EIP-1967 sind und eigene Slots verwenden.</Item>
            <Item>Upgrade-Historie und Source-Verifizierung der Implementierung.</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Den Slot selbst lesen">
        <P>
          Jeder Node beantwortet <C>eth_getStorageAt</C> mit Proxy-Adresse, Slot und Block-Tag. Setze
          vorher <C>PROXY</C> auf die Proxy-Adresse:
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          Die Antwort ist ein 32-Byte-Wort. Ein Ergebnis von{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> bedeutet, dass die
          Implementierung <C>0x1234567890AbcdEF1234567890aBcdef12345678</C> ist: Entferne die 12
          Null-Bytes und bilde die Prüfsumme des Rests. Ein Wort aus lauter Nullen heißt, dass der
          Slot leer ist. In viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> hat Abkürzungen dafür:{" "}
          <C>cast implementation</C> liest den EIP-1967-Implementierungs-Slot (<C>--beacon</C> liest
          stattdessen den Beacon-Slot), <C>cast admin</C> liest den Admin-Slot, und{" "}
          <C>cast storage</C> liest einen beliebigen Slot:
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          In einem Hardhat-Projekt mit dem{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            OpenZeppelin Upgrades Plugin
          </Ext>{" "}
          erledigen <C>upgrades.erc1967.getImplementationAddress(proxy)</C>,{" "}
          <C>getAdminAddress</C> und <C>getBeaconAddress</C> dasselbe, und{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> folgt einem Beacon.
        </P>
      </Section>

      <Section title="Warum das wichtig ist: das Upgrade-Risiko">
        <P>
          Wer das Upgrade kontrolliert, kann den Code hinter der Adresse austauschen, einschließlich
          der Logik, die deine Tokens bewegt. Bevor du einen Proxy integrierst oder ihm ein Approval
          gibst, finde heraus, wer das ist:
        </P>
        <List>
          <Item>
            <strong>Transparent</strong>: der Admin-Slot. Ist er ein <C>ProxyAdmin</C>-Contract,
            folge dessen <C>owner()</C>.
          </Item>
          <Item>
            <strong>UUPS</strong>: die Prüfung in der Upgrade-Funktion der Implementierung, oft{" "}
            <C>owner()</C> oder eine Rolle. Anhand der Rollen- und Owner-Funktionen kannst du{" "}
            <ToolLink id="access-control-visualizer" locale="de">sehen, wer upgraden kann</ToolLink>.
          </Item>
          <Item>
            <strong>Beacon</strong>: wer den Beacon ändern kann, meist dessen <C>owner()</C>.
          </Item>
        </List>
        <P>
          Sieh dir dann an, was diese Adresse ist. Ein Externally Owned Account (ohne Code) bedeutet,
          dass ein einzelner Key jederzeit upgraden kann. Ein Multisig braucht mehrere Unterzeichner,
          und ein Timelock fügt eine Verzögerung ein, damit Nutzer reagieren können, bevor die
          Änderung wirksam wird. Wenn du selbst upgradest, kannst du{" "}
          <ToolLink id="timelock-transaction-builder" locale="de">ein Upgrade mit Timelock bauen</ToolLink>{" "}
          oder den Aufruf für einen Multisig mit dem{" "}
          <ToolLink id="safe-batch-builder" locale="de">Safe Batch Builder</ToolLink> bündeln.
        </P>
        <P>
          Bevor du einen Proxy auf neuen Code zeigen lässt,{" "}
          <ToolLink id="delegatecall-analyzer" locale="de">prüfe das Storage-Layout vor dem Upgrade</ToolLink>:
          Die neue Implementierung muss die bestehenden Variablen in ihren Slots belassen. Lies nach
          einem Upgrade die Implementierung mit diesem Prüfer erneut und{" "}
          <ToolLink id="bytecode-differ" locale="de">vergleiche den Implementierungs-Bytecode</ToolLink>{" "}
          zwischen alter und neuer Adresse.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie finde ich die Implementierungsadresse eines Proxy-Contracts?",
      answer:
        "Lies den EIP-1967-Implementierungs-Slot 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc mit eth_getStorageAt und nimm die letzten 20 Byte. Der Prüfer oben macht genau das und kommt außerdem mit Beacon-Proxys, ERC-1167-Klonen, dem alten EIP-1822-Slot und Contracts mit einer implementation()-Funktion zurecht.",
    },
    {
      question: "Was ist der EIP-1967-Implementierungs-Slot?",
      answer:
        "Es ist der Storage-Slot bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1), also 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc. Standard-Proxys speichern dort die Adresse ihres Logik-Contracts, links auf 32 Byte aufgefüllt.",
    },
    {
      question: "Was ist der Unterschied zwischen Transparent-, UUPS- und Beacon-Proxys?",
      answer:
        "Bei einem Transparent Proxy liegt die Upgrade-Funktion im Proxy selbst und ist nur für einen Admin aufrufbar. Ein UUPS-Proxy legt die Upgrade-Funktion in die Implementierung. Ein Beacon-Proxy fragt einen separaten Beacon-Contract nach der Implementierung, sodass ein einziges Beacon-Upgrade viele Proxys auf einmal umstellt.",
    },
    {
      question: "Wie finde ich heraus, wer einen Proxy upgraden kann?",
      answer:
        "Bei einem Transparent Proxy liest du den Admin-Slot; enthält er einen ProxyAdmin-Contract, prüfst du dessen owner(). Bei UUPS prüfst du die Zugriffskontrolle der Upgrade-Funktion in der Implementierung, oft owner() oder eine Rolle. Bei einem Beacon-Proxy prüfst du, wem der Beacon gehört. Finde dann heraus, ob diese Adresse ein einzelner Key, ein Multisig oder ein Timelock ist.",
    },
    {
      question: "Warum sagt der Prüfer, dass mein Contract kein Proxy ist?",
      answer:
        "Keine seiner Prüfungen hat eine Adresse gefunden: Die EIP-1967-Slots für Implementierung und Beacon sowie der EIP-1822-Slot sind leer, der Code ist kein ERC-1167-Klon, und der Contract hat keine implementation()-Funktion. Es kann ein normaler Contract sein oder ein Muster, das das Tool nicht liest, etwa ein Diamond, ein Safe-Proxy oder ein älterer eigener Proxy. Prüfe außerdem, ob die RPC URL zu der Chain gehört, auf der der Contract liegt.",
    },
    {
      question: "Funktioniert das auch auf anderen Chains als Ethereum?",
      answer:
        "Ja, auf jeder EVM-Chain: Ersetze die voreingestellte Ethereum-Mainnet-RPC-URL durch eine RPC URL dieser Chain. Die Slots sind überall gleich. Explorer-Links erscheinen für Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon und BNB Smart Chain; auf anderen Chains bekommst du die Adressen ohne Links.",
    },
  ],
};
