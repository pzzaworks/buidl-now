import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00 (bytes32-Null)" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "Visualisierer für die Zugriffskontrolle von Smart Contracts",
  features: [
    "Eine ABI anhand ihrer Funktionsnamen als AccessControl, Ownable oder rollenbasiert einordnen",
    "Privilegierte Funktionen unter OWNER, DEFAULT_ADMIN_ROLE und üblichen Rollen gruppieren",
    "Warnungen bei einstufiger Eigentumsübertragung, renounceOwnership und ungeschützten Funktionen",
    "Einen deployten Contract ohne ABI oder API-Schlüssel analysieren, Proxys werden bis zur Implementierung verfolgt",
    "Owner, ausstehenden Owner, Default-Admin, Pause-Zustand, Rollen-Admins und Rollenmitglieder on-chain auslesen",
  ],
  body: (
    <>
      <Section title="Analysiere, wer einen Contract kontrolliert">
        <P>
          Das Tool hat zwei Eingabemodi. Im Modus <strong>Direkte ABI</strong> fügst du die ABI
          des Contracts in <strong>Contract-ABI (JSON)</strong> ein. Im Modus{" "}
          <strong>Contract-Adresse</strong> gibst du die Adresse ein und behältst oder ersetzt
          die <strong>RPC-URL</strong>. Dann klickst du auf{" "}
          <strong>Zugriffskontrolle analysieren</strong>.
        </P>
        <P>Das Ergebnis zeigt:</P>
        <List>
          <Item>
            den <strong>Typ der Zugriffskontrolle</strong>: <C>AccessControl</C>, wenn die
            Funktionen <C>hasRole</C> und <C>getRoleAdmin</C> enthalten, <C>Ownable</C> bei{" "}
            <C>owner</C> und <C>transferOwnership</C>, <C>Roles</C> bei nur <C>hasRole</C>,
            sonst <C>Unknown</C>;
          </Item>
          <Item><strong>Sicherheitswarnungen</strong>, sofern welche zutreffen;</Item>
          <Item>
            die <strong>Rollenhierarchie</strong>, in der jede Rolle unter ihrer Admin-Rolle
            eingerückt ist;
          </Item>
          <Item>
            <strong>Rollen und Funktionen</strong>, die Funktionen gruppiert nach Rolle;
          </Item>
          <Item>
            <strong>Zustandsändernde Funktionen</strong>, deren Namen <C>set</C>,{" "}
            <C>change</C>, <C>update</C>, <C>withdraw</C>, <C>transfer</C>, <C>grant</C> oder{" "}
            <C>revoke</C> enthalten, als Checkliste zur Prüfung von Hand.
          </Item>
        </List>
        <P>
          Der ABI-Modus läuft komplett in deinem Browser. Der Adressmodus sendet reine
          JSON-RPC-Leseanfragen von deinem Browser an die RPC-URL im Feld, die anfangs ein
          öffentlicher Ethereum-Mainnet-Endpunkt ist (<C>https://ethereum-rpc.publicnode.com</C>),
          dieser Anbieter sieht also die Adresse. Für eine andere EVM-Chain fügst du die RPC-URL
          dieser Chain ein.
        </P>
      </Section>

      <Section title="Eine ABI lesen: ein Ownable-Beispiel">
        <P>
          Die ABI-Analyse arbeitet mit Funktionsnamen und Mutability, nicht mit dem Code. Eine
          ABI mit <C>owner</C>, <C>transferOwnership</C>, <C>renounceOwnership</C>, <C>mint</C>,{" "}
          <C>setFee</C> und <C>withdraw</C> ergibt:
        </P>
        <Pre label="Ergebnis">{`
Access Control Type   Ownable
Security Warnings     Single-step ownership transfer detected - consider using two-step transfer
                      renounceOwnership() present - ensure it's intentional to allow abandoning the contract
Roles and Functions   OWNER: transferOwnership(), renounceOwnership()
                      MINTER_ROLE: mint()
State-Changing        transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          <C>MINTER_ROLE</C> ist hier ein Label, keine On-Chain-Rolle: Funktionen, deren Namen{" "}
          <C>mint</C>, <C>pause</C>, <C>burn</C> oder <C>upgrade</C> enthalten, werden unter dem
          passenden üblichen Rollennamen gruppiert. Nur in einem <C>AccessControl</C>-Contract
          bekommen diese Rollen <C>DEFAULT_ADMIN_ROLE</C> als angenommenen Admin, was sie in der
          Hierarchie eine Ebene darunter einordnet. Funktionen mit einem Argument, dessen Name{" "}
          <C>role</C> enthält, werden zusätzlich in einer Gruppe <C>ROLE_BASED_ACCESS</C>{" "}
          gesammelt.
        </P>
        <P>
          Weil er auf Namen basiert, kann der ABI-Modus nicht erkennen, ob <C>setFee</C>{" "}
          wirklich durch <C>onlyOwner</C> geschützt ist, und gewöhnliche Funktionen wie ein
          ERC-20-<C>transfer</C> tauchen in der Liste der zustandsändernden Funktionen auf. Lies
          den Quellcode, um jede einzelne zu bestätigen. Die ABI muss ein JSON-Array sein; ein
          komplettes Build-Artefakt wie <C>{`{"abi": [...]}`}</C> wird abgelehnt, füge also nur
          dessen <C>abi</C>-Wert ein.
        </P>
      </Section>

      <Section title="Einen deployten Contract per Adresse analysieren">
        <P>
          Der Adressmodus braucht weder ABI noch Explorer-API-Schlüssel. Zuerst ermittelt er, ob
          die Adresse ein Proxy ist (ERC-1167-Klon, EIP-1967-Implementierungs- oder Beacon-Slot,
          EIP-1822-Slot, eine Funktion <C>implementation()</C> oder der ältere
          OpenZeppelin-Slot <C>org.zeppelinos.proxy.implementation</C>), und liest dann den Code
          der Implementierung. Der Funktions-Dispatcher von Solidity vergleicht den
          4-Byte-Selektor des Aufrufs mit Konstanten, die auf den Stack gelegt werden, daher
          durchsucht das Tool den Bytecode nach den Selektoren einer festen Liste bekannter
          Funktionen: die Funktionen von Ownable und Ownable2Step, die AccessControl-Funktionen
          samt der Enumerable-Getter, <C>defaultAdmin</C>, die Getter für{" "}
          <C>DEFAULT_ADMIN_ROLE</C>, <C>MINTER_ROLE</C>, <C>PAUSER_ROLE</C>,{" "}
          <C>BURNER_ROLE</C> und <C>UPGRADER_ROLE</C>, <C>paused</C>, <C>pause</C>,{" "}
          <C>unpause</C>, <C>mint</C>, <C>burn</C>, <C>burnFrom</C>, <C>upgradeTo</C> und{" "}
          <C>upgradeToAndCall</C>.
        </P>
        <P>
          Danach ruft es die gefundenen Lesefunktionen über den Proxy auf und zeigt sie unter{" "}
          <strong>On-Chain-Zustand</strong>: Proxy-Typ und Implementierung, den Proxy-Admin,
          die Adressen aus <C>owner()</C>, <C>pendingOwner()</C> und <C>defaultAdmin()</C>, den
          Wert von <C>paused()</C> und für jede bekannte Rolle ihren Admin aus{" "}
          <C>getRoleAdmin</C> sowie, bei AccessControlEnumerable-Contracts, die Anzahl ihrer
          Mitglieder mit bis zu 10 Mitgliedern. Der von der Chain gelesene Admin ersetzt in der
          Hierarchie den angenommenen.
        </P>
        <P>
          Funktionen mit anderen Namen oder anderen Parametertypen stehen nicht in der Liste und
          werden nicht gemeldet, und eigene Rollen mit anderen Namen werden nicht ausgelesen.
          Für ein vollständiges Bild füge zusätzlich die verifizierte ABI im Modus Direkte ABI
          ein.
        </P>
      </Section>

      <Section title="Rollen-IDs">
        <P>
          In{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>{" "}
          ist eine Rolle ein <C>bytes32</C>, meist der keccak256-Hash ihres Namens. Jede Rolle
          hat eine Admin-Rolle, deren Inhaber sie vergeben und entziehen können, und{" "}
          <C>DEFAULT_ADMIN_ROLE</C> ist der Standard-Admin jeder Rolle, auch ihrer selbst. Diese
          IDs verwendet das Tool:
        </P>
        <Table caption="Vom Visualisierer verwendete Rollen-IDs" head={["Rolle", "Herleitung", "ID"]} rows={roleRows} />
        <P>
          Um die ID eines beliebigen anderen Rollennamens zu berechnen, hashe ihn mit dem{" "}
          <ToolLink id="keccak-hash" locale="de">Keccak-256-Tool</ToolLink>.
        </P>
      </Section>

      <Section title="Was die Warnungen bedeuten">
        <List>
          <Item>
            <strong>Einstufige Eigentumsübertragung</strong>: Der Contract hat{" "}
            <C>transferOwnership</C>, aber kein <C>acceptOwnership</C>. Ein Tippfehler in der
            Adresse des neuen Owners übergibt den Contract an eine Adresse, die niemand
            kontrolliert. Bei OpenZeppelins Ownable2Step muss der neue Owner erst annehmen.
          </Item>
          <Item>
            <strong>renounceOwnership() vorhanden</strong>: Der Owner kann das Eigentum endgültig
            aufgeben, wodurch auch jede <C>onlyOwner</C>-Funktion deaktiviert wird.
          </Item>
          <Item>
            <strong>Privilegierte Funktionen erkannt, aber keine Zugriffskontrolle gefunden</strong>:
            Es gibt eine Funktion mit <C>mint</C>, <C>burn</C>, <C>pause</C>, <C>upgrade</C> oder{" "}
            <C>withdraw</C> im Namen, aber nichts schützt sie: kein <C>owner</C>,{" "}
            <C>hasRole</C>, <C>getRoleAdmin</C> oder <C>defaultAdmin</C>, keine Funktion, die ein
            Rollen-Argument nimmt, kein <C>onlyX</C>-Helper und keine Rollenfunktion aus
            OpenZeppelin 2.x wie <C>isMinter</C>. Die üblichen Rollengruppen (MINTER_ROLE für{" "}
            <C>mint</C> usw.) sind reine Namensgruppierungen und zählen nicht als
            Zugriffskontrolle, daher bekommt eine ABI mit einem einzelnen <C>mint</C> die
            Warnung. Das Standard-<C>burn(uint256)</C> und <C>burnFrom(address,uint256)</C> von
            ERC20Burnable zählen nicht als privilegiert, da sie nur eigene oder freigegebene
            Tokens des Aufrufers verbrennen.
          </Item>
          <Item>
            <strong>Zustandsändernde Funktionen</strong>: mehr als fünf Funktionen mit{" "}
            <C>set</C>, <C>change</C> oder <C>update</C> im Namen.
          </Item>
        </List>
        <P>
          Sobald du den Owner oder Admin kennst, prüf, was dahintersteckt. Ein einfaches Konto
          heißt, dass ein einziger Schlüssel den Contract kontrolliert; ein Multisig oder ein
          Timelock fügt Unterzeichner oder eine Verzögerung hinzu. Für Proxys zeigt der{" "}
          <ToolLink id="proxy-implementation-checker" locale="de">Proxy-Implementation-Checker</ToolLink>{" "}
          die Implementierungs- und Admin-Slots, und der{" "}
          <ToolLink id="timelock-transaction-builder" locale="de">Timelock-Transaction-Builder</ToolLink>{" "}
          hilft dir, Admin-Aufrufe vorzubereiten, die über einen Timelock laufen.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie finde ich heraus, wem ein Smart Contract gehört?",
      answer:
        "Ruf seine Funktion owner() auf oder nutze den Modus Contract-Adresse dieses Tools: Er erkennt owner(), pendingOwner() und defaultAdmin() im Bytecode, ruft sie über die angegebene RPC-URL auf und zeigt die Adressen an, wobei er einen Proxy vorher bis zu seiner Implementierung verfolgt.",
    },
    {
      question: "Was ist DEFAULT_ADMIN_ROLE?",
      answer:
        "In OpenZeppelin AccessControl ist es die Rolle mit der ID 0x00. Sie ist der Standard-Admin jeder Rolle, auch ihrer selbst, ihre Inhaber können also alle Rollen vergeben und entziehen, für die kein anderer Admin gesetzt ist.",
    },
    {
      question: "Brauche ich die ABI, um einen deployten Contract zu analysieren?",
      answer:
        "Nein. Der Adressmodus sucht im deployten Bytecode nach den Selektoren bekannter Zugriffskontroll-Funktionen und liest den On-Chain-Zustand. Funktionen mit anderen Namen werden nicht gefunden, daher liefert das Einfügen der verifizierten ABI im Modus Direkte ABI eine vollständigere Liste.",
    },
    {
      question: "Warum zeigt das Tool Rollen an, die der Contract gar nicht hat?",
      answer:
        "Im ABI-Modus werden Rollen aus Funktionsnamen abgeleitet: Eine Funktion, die mint enthält, landet unter MINTER_ROLE, selbst in einem Ownable-Contract ohne Rollen. Betrachte die Rollennamen als Gruppen privilegierter Funktionen und bestätige die echten Prüfungen im Quellcode.",
    },
    {
      question: "Sendet der Visualisierer meine Daten irgendwohin?",
      answer:
        "Der Modus Direkte ABI läuft nur in deinem Browser. Der Modus Contract-Adresse sendet reine JSON-RPC-Leseanfragen von deinem Browser an die RPC-URL im Formular, standardmäßig ein öffentlicher Ethereum-Mainnet-Endpunkt.",
    },
  ],
};
