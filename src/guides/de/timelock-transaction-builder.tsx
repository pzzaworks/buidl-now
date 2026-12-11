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

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Timelock-Transaktions-Builder",
  features: [
    "Compound Timelock (queueTransaction) und OpenZeppelin TimelockController (schedule)",
    "ABI-kodiert den Zielaufruf aus einer Funktionssignatur und durch Kommas getrennten Parametern",
    "Sendefertige Queue-/Schedule- und Execute-Calldata für den Timelock-Contract",
    "ETA mit einstellbarem Sicherheitspuffer, als Unix-Timestamp und in lokaler Zeit",
    "Wert in ETH wird in Wei umgerechnet; jede Eingabe wird mit einer klaren Fehlermeldung geprüft",
  ],
  body: (
    <>
      <Section title="Queue- und Execute-Calldata für einen Timelock erstellen">
        <P>
          Wähle den <strong>Timelock-Typ</strong> und fülle dann <strong>Ziel-Contract-Adresse</strong>{" "}
          (der Contract, den der Timelock aufruft), <strong>Funktionssignatur</strong> (zum Beispiel{" "}
          <C>transfer(address,uint256)</C>), <strong>Parameter (durch Kommas getrennt)</strong>,{" "}
          <strong>Wert (ETH)</strong> sowie die Verzögerung in <strong>Verzögerung (Tage)</strong> und{" "}
          <strong>Verzögerung (Stunden)</strong> aus und klicke auf <strong>Timelock-Daten generieren</strong>. Das
          Tool zeigt:
        </P>
        <List>
          <Item>
            <strong>Funktions-Calldata</strong>: den Selektor plus die ABI-kodierten Parameter, also den
            Aufruf, den der Timelock an das Ziel richtet.
          </Item>
          <Item>
            Die Argumente der Queue- (bzw. Schedule-) und Execute-Funktion als JSON sowie dieselben
            Aufrufe ABI-kodiert als <strong>queueTransaction-Calldata</strong> und{" "}
            <strong>executeTransaction-Calldata</strong> (bzw. <strong>schedule-Calldata</strong>{" "}
            und <strong>execute-Calldata</strong>). Diese sendest du an die Timelock-Adresse, zum
            Beispiel aus einem Safe oder über ein Governor-Proposal.
          </Item>
          <Item>
            Den frühesten Ausführungszeitpunkt als Unix-Timestamp sowie im Gebietsschema und in der
            Zeitzone deines Browsers.
          </Item>
        </List>
        <P>
          Alles wird mit viem in deinem Browser berechnet, und das Tool stellt keine Netzwerkanfrage.
          Es verbindet keine Wallet und sendet nichts an die Chain. Bei ungültiger Eingabe erscheint
          statt einer Ausgabe eine Meldung über den Ergebnissen.
        </P>
      </Section>

      <Section title="Parametersyntax">
        <P>
          Die Signatur darf Parameternamen und ein vorangestelltes Schlüsselwort <C>function</C> enthalten;{" "}
          <C>function transfer(address to, uint256 amount)</C> wird vor der Berechnung des Selektors zu{" "}
          <C>transfer(address,uint256)</C> normalisiert. Die Parameter werden durch Kommas
          getrennt, in der Reihenfolge der Signatur:
        </P>
        <Table
          head={["Typ", "So schreibst du ihn", "Beispiel"]}
          rows={[
            [<C key="t">address</C>, "0x plus 40 Hex-Zeichen; gemischte Groß-/Kleinschreibung muss eine gültige Prüfsumme sein", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "Dezimal oder 0x-Hex, ohne Exponent oder Trennzeichen; wird exakt als bigint übernommen", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> oder <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "0x-Hex mit gerader Länge; bytesN muss genau N Byte lang sein", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "Klartext, oder in doppelten Anführungszeichen, wenn er ein Komma enthält", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "Eckige Klammern", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "Runde Klammern", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>Wert (ETH)</strong> ist eine einfache Dezimalzahl wie <C>0.5</C> und wird in
          Wei umgerechnet (<C>500000000000000000</C>); <C>1,5</C>, <C>1e3</C>, negative Zahlen und mehr als
          18 Nachkommastellen werden abgelehnt. Die Verzögerungsfelder nehmen ganze Tage und Stunden an.
        </P>
      </Section>

      <Section title="So funktioniert ein Timelock im Stil von Compound">
        <P>
          Der <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>{" "}
          (den auch viele Forks von Governor Alpha und Governor Bravo nutzen) erlaubt nur seinem{" "}
          <C>admin</C>, meist einem Governor-Contract, einen Aufruf einzureihen und später auszuführen:
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["Regel", "Wert im Timelock von Compound"]}
          rows={[
            ["Queue: eta muss mindestens sein", <C key="v">block.timestamp + delay</C>],
            ["Execute: nicht vor", <C key="v">eta</C>],
            ["Execute: nicht nach", <><C>eta + GRACE_PERIOD</C> (14 Tage), sonst ist der Aufruf verfallen</>],
            ["Erlaubte Verzögerung", "MINIMUM_DELAY 2 Tage bis MAXIMUM_DELAY 30 Tage"],
          ]}
        />
        <P>
          Die Ausführung muss genau die fünf Argumente verwenden, die eingereiht wurden, denn der Timelock
          sucht sie über <C>txHash</C>. Deshalb sind das Queue- und das Execute-JSON identisch.
          Der Execute-Aufruf muss außerdem <C>value</C> Wei mitsenden, da der Timelock ihn weiterleitet.
        </P>
        <SubSection title="Signatur und Daten">
          <P>
            Bei einer nicht leeren Signatur baut der Timelock den Aufruf als{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C>. Daher darf{" "}
            <C>data</C> nur die ABI-kodierten Argumente enthalten; ein Selektor in <C>data</C> würde
            doppelt auftauchen. Das Tool füllt <C>data</C> mit dem <strong>data-Argument (kodierte
            Parameter)</strong> und <C>signature</C> mit der kanonischen Signatur.
          </P>
        </SubSection>
        <SubSection title="Der Sicherheitspuffer für die ETA">
          <P>
            Die ETA ist die aktuelle Zeit plus die Verzögerung plus{" "}
            <strong>Sicherheitspuffer für die ETA (Minuten)</strong>, standardmäßig 10 Minuten. Ohne Puffer
            wird die Queue-Transaktion einige Sekunden nach der Berechnung der ETA gemined und schlägt
            mit <C>Estimated execution block must satisfy delay.</C> fehl. Erhöhe den Puffer, wenn die
            Queue-Transaktion zuerst Multisig-Signaturen oder eine Governance-Abstimmung braucht; setze ihn auf{" "}
            <C>0</C>, um genau jetzt plus die Verzögerung zu erhalten.
          </P>
        </SubSection>
      </Section>

      <Section title="Durchgerechnetes Beispiel: einen Token-Transfer einreihen">
        <P>
          Timelock-Typ <strong>Compound Timelock</strong>, Ziel USDC im Mainnet (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), Signatur{" "}
          <C>transfer(address,uint256)</C>, Parameter{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C> (1 USDC an eine öffentliche
          Testadresse), Wert <C>0</C>, eine Verzögerung von 2 Tagen und der Standardpuffer von 10 Minuten. Generiert
          zur Unix-Zeit <C>1767225600</C> ist die ETA <C>1767399000</C> (172.800 Sekunden plus 600),
          und das Tool liefert:
        </P>
        <Pre label="Funktions-Calldata">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="Queue-Transaktionsdaten">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          Das <C>data</C> ist die Funktions-Calldata ohne ihren Selektor <C>0xa9059cbb</C>. Das
          Tool kodiert außerdem den Aufruf an den Timelock, der mit dem Selektor von{" "}
          <C>queueTransaction</C>, <C>0x3a66f901</C>, beginnt:
        </P>
        <Pre label="queueTransaction-Calldata">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">Der TimelockController von OpenZeppelin</Ext>{" "}
          funktioniert anders: <C>schedule(target, value, data, predecessor, salt, delay)</C> nimmt
          die vollständige Calldata (inklusive Selektor) und eine relative <C>delay</C> in Sekunden, und der
          Contract berechnet den Bereitschaftszeitpunkt ab dem Block der Schedule-Transaktion, daher ist kein
          Sicherheitspuffer nötig. <C>execute(target, value, payload, predecessor, salt)</C>{" "}
          wiederholt dieselben Werte. <strong>Predecessor (bytes32)</strong> und{" "}
          <strong>Salt (bytes32)</strong> sind standardmäßig null. Es gibt keine Kulanzfrist: Eine bereite
          Operation bleibt ausführbar, bis sie ausgeführt oder abgebrochen wird.
        </P>
        <P>
          Derselbe Transfer mit dem Typ <strong>OpenZeppelin TimelockController</strong> ergibt einen{" "}
          <strong>Bereit-Timestamp (Unix)</strong> von <C>1767398400</C> und:
        </P>
        <Pre label="Schedule-Transaktionsdaten">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          Die <strong>schedule-Calldata</strong> beginnt mit <C>0x01d5062a</C> und die{" "}
          <strong>execute-Calldata</strong> mit <C>0x134008d3</C>.
        </P>
      </Section>

      <Section title="Validierungsmeldungen">
        <Table
          head={["Meldung", "Ursache"]}
          rows={[
            ["Ungültige Zieladresse", "Das Ziel ist keine gültige Adresse (oder hat eine falsche Prüfsumme)."],
            [<C key="m">Die Signatur erwartet 2 Parameter, angegeben wurde 1</C>, "Die Anzahl der Parameter passt nicht zur Signatur."],
            [<C key="m">Parameter 2 (uint256) ist ungültig: 1e6</C>, "Ein Wert passt nicht zu seinem Typ; schreibe Ganzzahlen vollständig aus."],
            [<C key="m">Wert (ETH) muss eine nicht negative Dezimalzahl mit höchstens 18 Nachkommastellen sein, z. B. 0.5</C>, <>Zum Beispiel <C>1,5</C> oder <C>1e3</C>.</>],
            ["Tage und Stunden der Verzögerung müssen ganze, nicht negative Zahlen sein", <>Zum Beispiel <C>1.5</C> Tage; trage die zusätzlichen 12 ins Stundenfeld ein.</>],
            ["Verzögerung muss größer als 0 sein", "Beide Verzögerungsfelder sind leer oder null."],
          ]}
        />
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Der falsche Timelock-Typ.</strong> Bei Compound hat <C>data</C> keinen Selektor
            und <C>eta</C> ist absolut; beim TimelockController ist <C>data</C> die vollständige
            Calldata und <C>delay</C> relativ. Wer sie verwechselt, bringt den Aufruf zum Scheitern oder
            lässt ihn etwas anderes tun.
          </Item>
          <Item>
            <strong>Eine Verzögerung unter dem Minimum des Contracts.</strong> Lies zuerst <C>delay()</C>{" "}
            (Compound) oder <C>getMinDelay()</C> (TimelockController) aus; eine kürzere Verzögerung
            schlägt fehl.
          </Item>
          <Item>
            <strong>Ein zu kleiner Puffer.</strong> Wenn die Queue-Transaktion eine Stunde auf Multisig-Signaturen
            wartet, reicht ein Puffer von 10 Minuten nicht aus. Die ETA wird festgelegt, wenn du
            auf <strong>Timelock-Daten generieren</strong> klickst.
          </Item>
          <Item>
            <strong>Die lokale Zeit als UTC lesen.</strong> Die lesbare Zeit verwendet die Zeitzone
            deines Browsers; der Unix-Timestamp ist der Wert, der on-chain landet. Der{" "}
            <ToolLink id="epoch-converter" locale="de">Epoch-Konverter</ToolLink> zeigt ihn in UTC.
          </Item>
          <Item>
            <strong>Zu spät ausführen (Compound).</strong> Nach <C>eta</C> plus der Kulanzfrist von
            14 Tagen lässt sich der Aufruf nicht mehr ausführen und muss neu eingereiht werden.
          </Item>
        </List>
        <P>
          Um Calldata zu prüfen, dekodiere sie mit dem{" "}
          <ToolLink id="abi-encoder" locale="de">ABI-Encoder</ToolLink> oder schlage einen Selektor mit dem{" "}
          <ToolLink id="function-selector" locale="de">Funktionsselektor-Rechner</ToolLink> nach. Wenn ein Safe-Multisig
          Admin oder Proposer des Timelocks ist, macht der{" "}
          <ToolLink id="safe-batch-builder" locale="de">Safe-Batch-Builder</ToolLink> aus der Queue-Calldata
          eine Transaction-Builder-Datei. Weitere Tools findest du unter{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Entwicklertools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wird die ETA eines Timelocks berechnet?",
      answer:
        "Bei einem Timelock im Stil von Compound ist die ETA ein Unix-Timestamp: die aktuelle Zeit plus die Verzögerung des Timelocks plus ein Sicherheitspuffer (in diesem Tool standardmäßig 10 Minuten). Der Contract lehnt einen Queue-Aufruf ab, dessen eta früher als block.timestamp plus delay liegt, und der Aufruf ist von eta bis eta plus der Kulanzfrist von 14 Tagen ausführbar. Der TimelockController von OpenZeppelin nimmt stattdessen eine relative Verzögerung und hat daher kein ETA-Argument.",
    },
    {
      question: "Was gehört in das data-Feld von queueTransaction?",
      answer:
        "Wenn eine Signatur gesetzt ist, nur die ABI-kodierten Argumente: Der Timelock stellt bytes4(keccak256(signature)) selbst voran, ein Selektor in data würde also doppelt auftauchen. Das Tool zeigt das als data-Argument (kodierte Parameter) an und verwendet es in der Queue- und Execute-Calldata.",
    },
    {
      question: "Warum schlägt queueTransaction mit „Estimated execution block must satisfy delay“ fehl?",
      answer:
        "Die eta ist kleiner als der aktuelle Block-Timestamp plus die Verzögerung des Timelocks, meist weil die Queue-Transaktion später als geplant gemined wurde. Generiere die Daten erneut mit einem größeren Sicherheitspuffer für die ETA.",
    },
    {
      question: "Funktioniert dieses Tool mit dem OpenZeppelin TimelockController?",
      answer:
        "Ja. Wähle OpenZeppelin TimelockController: data wird dann zur vollständigen Calldata, die Verzögerung wird in Sekunden übergeben, predecessor und salt sind standardmäßig null, und das Tool kodiert die Aufrufe von schedule und execute.",
    },
  ],
};
