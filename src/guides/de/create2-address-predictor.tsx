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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "CREATE2-Adressrechner",
  features: [
    "CREATE2-Contract-Adresse aus Deployer, Salt und Init-Code (EIP-1014)",
    "Init-Code oder ein vorab berechneter Init-Code-Hash",
    "Salt als 32-Byte-Hex oder als Dezimalzahl, auf 32 Bytes aufgefüllt",
    "Nummerierte Rechenschritte: Init-Code-Hash, 85 Byte gepackte Eingabe, keccak256 und die letzten 20 Bytes",
    "Ergebnis mit EIP-55-Prüfsumme",
    "Vanity-Präfixsuche über die Salts 0 bis 99.999",
  ],
  body: (
    <>
      <Section title="Eine CREATE2-Adresse berechnen">
        <P>
          Gib drei Werte ein und klicke auf <strong>Adresse berechnen</strong>. Der{" "}
          <strong>Deployer</strong> ist der Contract, der <C>CREATE2</C> ausführt, meist eine
          Factory, nicht die Wallet, die die Transaktion sendet. Der <strong>Salt</strong> ist
          32 Bytes Hex (<C>0x</C> plus 64 Ziffern) oder eine Dezimalzahl, die das Tool links auf
          32 Bytes auffüllt, genau wie <C>bytes32(uint256(n))</C>. Die dritte Eingabe ist der{" "}
          <strong>Init-Code</strong> (Creation-Bytecode) oder, wenn du{" "}
          <strong>Ich habe den Init-Code-Hash</strong> anhakst, dessen keccak256-Hash.
        </P>
        <P>
          Das Ergebnis ist die vorhergesagte Adresse im Format mit{" "}
          <ToolLink id="address-checksum" locale="de">EIP-55-Adressprüfsumme</ToolLink>, gefolgt
          von einer nummerierten Liste aller Zwischenwerte: dem Init-Code-Hash, dem Deployer,
          dem aufgefüllten Salt, der gepackten 85-Byte-Eingabe, ihrem keccak256-Hash und den
          letzten 20 Bytes. Jeden Schritt kannst du von Hand mit einem{" "}
          <ToolLink id="keccak-hash" locale="de">Keccak-256-Hash-Rechner</ToolLink> prüfen. Die
          Berechnung läuft in deinem Browser ohne Netzwerkaufruf; das Tool sendet oder speichert
          deine Eingaben nicht.
        </P>
      </Section>

      <Section title="Wie die CREATE2-Adresse berechnet wird">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> definiert die
          Adresse als:
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="Die Formel, Byte für Byte">
          <Table
            head={["Teil", "Bytes", "Was es ist"]}
            rows={[
              [<C key="c">0xff</C>, "1", "Ein konstantes Präfix"],
              ["address", "20", "Der Deployer (der Contract, der CREATE2 ausführt)"],
              ["salt", "32", "Ein beliebiger 32-Byte-Wert, den der Deployer wählt"],
              [<C key="c">keccak256(init_code)</C>, "32", "Hash des Creation-Bytecodes"],
              ["Insgesamt gehasht", "85", "keccak256 liefert 32 Bytes; die Adresse sind die letzten 20"],
            ]}
          />
          <P>
            Beispiel 4 des EIP mit dem Deployer{" "}
            <C>0x00000000000000000000000000000000deadbeef</C>, dem Salt <C>3405691582</C> (dezimal
            eingegeben wird daraus <C>0x...cafebabe</C>) und dem Init-Code <C>0xdeadbeef</C> zeigt
            jeden Schritt, den das Tool ausgibt:
          </P>
          <Pre label="Berechnungsschritte">{`
Init code hash  0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt            0x00000000000000000000000000000000000000000000000000000000cafebabe
Packed (85 B)   0xff 00000000000000000000000000000000deadbeef
                   00000000000000000000000000000000000000000000000000000000cafebabe
                   d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256       0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
Last 20 bytes   0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init-Code oder Init-Code-Hash">
          <P>
            Der Init-Code ist der Creation-Bytecode: die Konstruktorlogik plus der Runtime-Code,
            den sie zurückgibt, mit den ABI-kodierten Konstruktorargumenten am Ende angehängt. Er
            ist nicht der Runtime-Bytecode, den du nach dem Deployment in einem Block-Explorer
            siehst. Liefert dir ein Skript oder eine Library bereits{" "}
            <C>keccak256(initCode)</C>, füge stattdessen diesen Hash ein; das Ergebnis ist
            identisch, und du musst keinen langen Bytecode-String einfügen.
          </P>
        </SubSection>
        <SubSection title="Warum 0xff">
          <P>
            CREATE hasht die RLP-Kodierung von <C>[sender, nonce]</C>. EIP-1014 erklärt, dass{" "}
            <C>0xff</C> nur eine RLP-Kodierung von Daten einleiten kann, die viele Petabyte lang
            sind, sodass eine CREATE2-Eingabe nie mit einer CREATE-Eingabe kollidieren kann und
            die beiden Verfahren nicht dieselbe Adresse erzeugen können.
          </P>
        </SubSection>
      </Section>

      <Section title="Durchgerechnetes Beispiel: die EIP-1014-Testvektoren prüfen">
        <P>
          Füge eine beliebige Zeile in das Tool ein und vergleiche. Das sind die Beispiele 0, 1
          und 2 aus dem EIP, und das Tool liefert genau diese Adressen:
        </P>
        <Table head={["#", "Deployer", "Salt", "Init-Code", "Adresse"]} rows={vectorRows} />
        <P>
          Jede Eingabe verändert das Ergebnis für sich. Die Zeilen 0 und 1 unterscheiden sich nur
          im Deployer, die Zeilen 1 und 2 nur im Salt. Beispiel 3 des EIP behält Deployer und
          Salt von Zeile 0, nutzt aber den Init-Code <C>0xdeadbeef</C>, und die Adresse wird zu{" "}
          <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>.
        </P>
      </Section>

      <Section title="CREATE und CREATE2 im Vergleich">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "Adresse aus",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>, letzte 20 Bytes
              </>,
              <>
                <C>0xff</C>, Deployer, Salt und <C>keccak256(init_code)</C>
              </>,
            ],
            ["Abhängig von der Deployment-Reihenfolge", "Ja, über die Nonce", "Nein"],
            ["Vor dem Deployment bekannt", "Nur wenn du die künftige Nonce kennst", "Ja, allein aus den Eingaben"],
            ["Gleiche Eingaben, gleiche Adresse", "Nein, die Nonce steigt nur", "Ja; das Deployment schlägt fehl, solange dort bereits Code existiert"],
          ]}
        />
        <P>Diese Seite berechnet nur CREATE2-Adressen; nonce-basierte CREATE-Adressen berechnet sie nicht.</P>
      </Section>

      <Section title="Häufige Fehler, die zur falschen Adresse führen">
        <List>
          <Item>
            <strong>Deine Wallet als Deployer.</strong> Wenn eine Factory deployt, geht die
            Adresse der Factory in den Hash ein, nicht die Adresse, die die Transaktion
            signiert hat.
          </Item>
          <Item>
            <strong>Runtime-Bytecode statt Creation-Code.</strong> Nutze die Compiler-Ausgabe{" "}
            <C>bytecode</C>, nicht <C>deployedBytecode</C> oder von der Chain gelesenen Code.
          </Item>
          <Item>
            <strong>Fehlende Konstruktorargumente.</strong> Sie sind Teil des Init-Codes, also{" "}
            <ToolLink id="abi-encoder" locale="de">kodiere die Konstruktorargumente per ABI</ToolLink>{" "}
            und hänge sie an den Bytecode an. Andere Argumente ergeben eine andere Adresse.
          </Item>
          <Item>
            <strong>Ein Salt, der nicht 32 Bytes lang ist.</strong> <C>0x1234</C> wird abgelehnt;
            tippe die Zahl entweder dezimal ein oder füll sie selbst auf 64 Hex-Ziffern auf.
            Beachte, dass <C>0x00...01</C> (links aufgefüllt) und <C>0x01...00</C> verschiedene
            Salts sind.
          </Item>
          <Item>
            <strong>Annehmen, die Adresse sei auf jeder Chain gleich.</strong> Sie ist nur dort
            gleich, wo dieselbe Factory unter derselben Adresse existiert und der Init-Code
            Byte für Byte identisch ist (gleiche Compiler-Einstellungen, gleiche
            Konstruktorargumente).
          </Item>
          <Item>
            <strong>Chains mit eigener VM.</strong> Auf ZKsync Era bekommen für EraVM kompilierte
            Contracts ihre Adressen über eine andere Formel (sie hasht zusätzlich ein Präfix{" "}
            <C>zksyncCreate2</C> und die Konstruktor-Eingabe), laut der{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              ZKsync-Doku
            </Ext>
            . Dieses Tool implementiert nur die Ethereum-Formel.
          </Item>
        </List>
        <P>
          Ein sehr großer Init-Code kann sich außerdem gar nicht erst deployen lassen; du kannst{" "}
          <ToolLink id="contract-size-calculator" locale="de">die Contract-Größe gegen das 24-KB-Limit prüfen</ToolLink>.
        </P>
      </Section>

      <Section title="Factories für deterministisches Deployment">
        <P>
          Weil der Deployer Teil des Hashes ist, braucht dieselbe Adresse auf vielen Chains
          dieselbe Factory unter derselben Adresse auf jeder davon. Zwei Factories sind
          verbreitet:
        </P>
        <List>
          <Item>
            Der{" "}
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              Deterministic Deployment Proxy
            </Ext>{" "}
            unter <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C>. Seine Calldata ist der
            32-Byte-Salt, gefolgt vom Init-Code. Er ist Foundrys Standard-
            <C>create2_deployer</C>: Ein broadcastendes <C>forge script</C> leitet{" "}
            <C>new Contract{"{salt: ...}"}()</C> über ihn, und <C>cast create2</C> nutzt ihn,
            wenn du kein <C>--deployer</C> angibst.
          </Item>
          <Item>
            Die Singleton-Factory nach{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext> unter{" "}
            <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C>, mit{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>. Der Status des EIP ist Stagnant.
          </Item>
        </List>
        <P>
          Bevor du dich auf eine davon verlässt, prüf, ob an dieser Adresse auf deiner Ziel-Chain
          Code liegt. Dieses Tool prüft die Chain nicht und deployt nichts.
        </P>
      </Section>

      <Section title="Eine Vanity-Adresse per Salt-Suche finden">
        <P>
          Wechsle in den <strong>Vanity-Modus</strong>, gib den Deployer, den Init-Code (oder
          dessen Hash) und ein Hex-Präfix ein und klicke auf <strong>Vanity-Salt finden</strong>.
          Das Tool probiert in deinem Browser die Salts 0, 1, 2 und so weiter bis 99.999 durch
          und stoppt bei der ersten Adresse, die mit dem Präfix beginnt (Groß- und
          Kleinschreibung wird ignoriert). Der passende Salt wird angezeigt und in das Salt-Feld
          übernommen, sodass du zurückwechseln und die vollständige Berechnung sehen kannst. Mit
          dem Deterministic Deployment Proxy als Deployer, dem Init-Code <C>0x00</C> und dem
          Präfix <C>cafe</C> findet es den Salt 22486 (<C>0x...57d6</C>) und{" "}
          <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>.
        </P>
        <P>
          Jedes zusätzliche Hex-Zeichen macht einen Treffer 16-mal seltener: Ein Präfix mit 4
          Zeichen braucht im Schnitt 65.536 Versuche, eines mit 5 Zeichen 1.048.576. Über 100.000
          Salts ist ein Präfix mit 3 Zeichen praktisch sicher, eines mit 4 Zeichen taucht in etwa
          78 % der Fälle auf und eines mit 5 Zeichen in etwa 9 %. Es werden nur Präfixe
          abgeglichen. Für längere Muster oder Suffixe nutze einen spezialisierten Salt-Miner mit
          mehreren Threads oder GPU, etwa <C>cast create2</C> weiter unten.
        </P>
      </Section>

      <Section title="Im Code berechnen">
        <P>In Solidity kann eine Factory ihre eigenen Deployments vorhersagen (derselbe Code, den das Tool zeigt):</P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          Mit <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext> übergibst
          du entweder <C>bytecode</C> oder <C>bytecodeHash</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          Mit Foundry nimmt <C>cast compute-address</C> den Parameter <C>--salt</C> plus{" "}
          <C>--init-code</C> oder <C>--init-code-hash</C>, und <C>cast create2</C> sucht passende
          Salts mit <C>--starts-with</C>, <C>--ends-with</C> oder <C>--matching</C>:
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          Weitere Rechner wie diesen findest du unter{" "}
          <PageLink href="/?category=web3" locale="de">allen Web3-Entwicklertools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie berechne ich eine CREATE2-Contract-Adresse?",
      answer:
        "Hashe 0xff, die 20-Byte-Deployer-Adresse, den 32-Byte-Salt und keccak256 des Init-Codes zusammen (85 Bytes) mit keccak256 und behalte die letzten 20 Bytes. Der Rechner oben erledigt das aus Deployer, Salt und Init-Code (oder dessen Hash) und listet jeden Zwischenwert auf.",
    },
    {
      question: "Was ist der Unterschied zwischen CREATE und CREATE2?",
      answer:
        "CREATE leitet die Adresse vom Absender und seiner Nonce ab, sie hängt also davon ab, wie viele Contracts vorher deployt wurden. CREATE2 nutzt den Deployer, einen Salt und den Init-Code-Hash, daher ist die Adresse vor dem Deployment bekannt und bei gleichen Eingaben jedes Mal dieselbe.",
    },
    {
      question: "Ändern Konstruktorargumente die CREATE2-Adresse?",
      answer:
        "Ja. Die ABI-kodierten Konstruktorargumente werden an den Creation-Bytecode angehängt, und dieser gesamte Init-Code wird gehasht. Änderst du ein Argument, ändert sich der Init-Code-Hash und damit die Adresse.",
    },
    {
      question: "Ist eine CREATE2-Adresse auf jeder Chain gleich?",
      answer:
        "Nur wenn dieselbe Factory auf jeder Chain unter derselben Adresse deployt ist und der Init-Code Byte für Byte identisch ist. Chains mit eigener VM, etwa ZKsync Era für EraVM-Contracts, nutzen eine andere Herleitung, dort unterscheidet sich die Adresse also.",
    },
    {
      question: "Was ist der Salt bei CREATE2 und wie lang muss er sein?",
      answer:
        "Der Salt ist ein vom Deployer gewählter 32-Byte-Wert, mit dem eine Factory denselben Code an vielen verschiedenen Adressen ablegen kann. Er muss genau 32 Bytes lang sein; dieses Tool akzeptiert auch eine Dezimalzahl und füllt sie links auf, sodass 1 zu 0x00...01 wird.",
    },
    {
      question: "Kann ich mit CREATE2 eine Vanity-Contract-Adresse bekommen?",
      answer:
        "Ja, indem du Salts durchprobierst, bis die Adresse das gewünschte Muster hat. Der Vanity-Modus des Tools probiert für ein Hex-Präfix die Salts 0 bis 99.999 durch, was für 3 Zeichen reicht und oft auch für 4. Jedes zusätzliche Zeichen braucht 16-mal mehr Versuche, längere Präfixe brauchen also einen spezialisierten Salt-Miner.",
    },
  ],
};
