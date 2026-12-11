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

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Safe-Batch-Transaktions-Builder",
  features: [
    "Beliebig viele Transaktionen, jede mit Zieladresse, einem Wert in Wei und Hex-Calldata",
    "Netzwerkauswahl für die chainId oder eine beliebige eigene Chain-ID",
    "Batch-Datei im Format des Safe Transaction Builder, mit derselben meta.checksum, die die App schreibt",
    "Download als .json-Datei zum Ablegen im Transaction Builder oder JSON kopieren",
    "Prüft vor dem Generieren jede Adresse, jeden Wert und jede Calldata",
  ],
  body: (
    <>
      <Section title="Einen Safe-Transaktions-Batch bauen">
        <P>
          Wähle das <strong>Netzwerk</strong> deines Safes (oder{" "}
          <strong>Andere (Chain-ID eingeben)</strong>, um eine <strong>Chain-ID</strong>{" "}
          einzutippen). Jede Karte ist eine Transaktion: Fülle <strong>An Adresse</strong>,{" "}
          <strong>Wert (in Wei)</strong> und <strong>Daten (Hex)</strong> aus und klicke für die
          nächste auf <strong>+ Transaktion hinzufügen</strong> (<strong>Entfernen</strong> löscht
          eine Karte, sobald es mehr als eine gibt). Klicke auf <strong>Batch generieren</strong>,
          um die <strong>Batch-JSON-Ausgabe</strong> zu bekommen.
        </P>
        <P>
          Die Ausgabe ist eine Batch-Datei für die Safe-App{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>
          . Der Transaction Builder importiert Dateien, keinen eingefügten Text: Klicke auf{" "}
          <strong>JSON-Datei herunterladen</strong>, um sie als <C>safe-batch-1.json</C> zu
          speichern (die Zahl ist die Chain-ID), öffne den Transaction Builder in deinem Safe und
          zieh die Datei per Drag-and-drop darauf, oder klicke auf seinen Ablagebereich, um die
          Datei auszuwählen. Der Safe schlägt dann alle Transaktionen als eine einzige
          Multisig-Transaktion vor, die die Owner einmal signieren. Revertiert ein Aufruf im Batch,
          revertiert der ganze Batch.
        </P>
        <P>
          Das Tool läuft in deinem Browser und macht keine Netzwerkanfrage. Es verbindet sich
          weder mit deinem Safe noch mit einer Wallet und prüft nicht, ob die Calldata das tut, was
          du beabsichtigst.
        </P>
      </Section>

      <Section title="Durchgerechnetes Beispiel: ETH und USDC in einem Batch senden">
        <P>
          Netzwerk Ethereum (Chain-ID 1). Transaktion 1 sendet 0,01 ETH (
          <C>10000000000000000</C> Wei) mit leeren Daten. Transaktion 2 ruft USDC im Mainnet mit
          dem Wert <C>0</C> und der Calldata von{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C> auf, was 1 USDC
          entspricht, weil USDC 6 Dezimalstellen hat. Beide Empfänger sind öffentliche
          Testkonten von Hardhat/Anvil.
        </P>
        <Pre label="Batch-JSON-Ausgabe">{exampleJson}</Pre>
        <P>
          Die Calldata besteht aus dem Selector <C>0xa9059cbb</C>, gefolgt von Empfänger und
          Betrag, jeweils auf 32 Byte aufgefüllt. <C>createdAt</C> ist der Moment, in dem du auf{" "}
          <strong>Batch generieren</strong> geklickt hast, in Millisekunden, daher ändert sich die
          Checksumme bei jeder Generierung.
        </P>
      </Section>

      <Section title="Das Format der Batch-Datei">
        <Table
          head={["Feld", "Was das Tool schreibt", "Hinweise"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "Version des Batch-Dateiformats"],
            [<C key="f">chainId</C>, "Das gewählte Netzwerk, als String", "Dezimale Chain-ID"],
            [<C key="f">createdAt</C>, "Aktuelle Zeit in ms", "Nur zur Information"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "Die Version des Transaction Builder, deren Format hier verwendet wird"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "Das Tool kennt weder deinen Safe noch den Owner"],
            [<C key="f">meta.checksum</C>, "keccak256 des Batches", "Siehe unten"],
            [<C key="f">transactions[].to</C>, "Deine Adresse, wie eingegeben", "Mit Prüfsumme oder komplett kleingeschrieben"],
            [<C key="f">transactions[].value</C>, "Dein Wert, als String", "Wei, als ganze Zahl"],
            [<C key="f">transactions[].data</C>, "Deine Calldata", <><C>0x</C> für eine einfache Überweisung</>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "Das Tool nimmt keine ABI entgegen"],
          ]}
        />
        <P>
          Es gibt kein Feld <C>operation</C>: Das Format hat keines, und der Transaction Builder
          schlägt jeden Eintrag als normalen Call vor.
        </P>
        <SubSection title="Die Checksumme">
          <P>
            Beim Import berechnet der Transaction Builder <C>meta.checksum</C> neu und warnt, wenn
            sie fehlt oder nicht passt, dass der Batch geänderte Eigenschaften enthält. Das Tool
            berechnet sie genau wie die <C>checksum.ts</C> der App: Der Batch ohne{" "}
            <C>meta.checksum</C> und mit <C>meta.name</C> auf <C>null</C> gesetzt wird mit
            sortierten Keys serialisiert, und die Checksumme ist der keccak256-Hash dieses Strings.
            Die Testsuite prüft die Implementierung gegen das Checksummen-Fixture aus den eigenen
            Tests der App. Weil <C>meta.name</C> ausgenommen ist, kannst du den Batch in der Datei
            ohne Warnung umbenennen; jede Änderung an einem anderen Wert löst sie aus.
          </P>
        </SubSection>
        <SubSection title="Das richtige Netzwerk wählen">
          <P>
            Der Transaction Builder vergleicht <C>chainId</C> mit dem Netzwerk des geöffneten Safes
            und warnt, dass der Batch von einer anderen Chain stammt, wenn sie sich unterscheiden.
            Die Liste umfasst Netzwerke wie <C>10</C> (OP Mainnet), <C>137</C> (Polygon),{" "}
            <C>8453</C> (Base), <C>42161</C> (Arbitrum One) und <C>11155111</C> (Sepolia); jede
            andere Chain-ID kannst du als positive ganze Zahl eintippen.
          </P>
        </SubSection>
      </Section>

      <Section title="Validierung und häufige Fehler">
        <Table
          head={["Meldung", "Ursache"]}
          rows={[
            ["Alle Transaktionen müssen eine 'to'-Adresse haben", "Bei einer Karte ist An Adresse leer."],
            [<C key="m">Ungültige Adresse: 0x1234</C>, "Nicht 0x plus 40 Hex-Zeichen, oder eine Adresse in gemischter Schreibweise mit falscher Prüfsumme."],
            [<C key="m">Ungültiger Wert: 0.5</C>, "Der Wert ist keine ganze Zahl in Wei (ebenso 1e18, -1 oder 1,000)."],
            [<C key="m">Daten müssen 0x gefolgt von einer geraden Anzahl Hex-Ziffern sein: 0xzz</C>, "Die Calldata ist kein Hex, ihr fehlt 0x, oder sie hat eine ungerade Länge."],
            [<C key="m">Ungültige Chain-ID: 0. Gib eine positive ganze Zahl ein, z. B. 11155111</C>, "Die eigene Chain-ID ist leer, null oder keine ganze Zahl."],
          ]}
        />
        <List>
          <Item>
            <strong>Wert in ETH statt in Wei.</strong> Der Wert wird in Wei angegeben. Der{" "}
            <ToolLink id="eth-unit-converter" locale="de">ETH-Einheitenrechner</ToolLink> macht aus
            0,01 ETH <C>10000000000000000</C>.
          </Item>
          <Item>
            <strong>Token-Beträge ohne Dezimalstellen.</strong> Token-Beträge gehören in die
            Calldata, in der kleinsten Einheit des Tokens: 1 USDC ist <C>1000000</C>, 1 DAI ist{" "}
            <C>1000000000000000000</C>. Der{" "}
            <ToolLink id="token-decimals-converter" locale="de">Token-Dezimalstellen-Rechner</ToolLink>{" "}
            übernimmt die Umrechnung.
          </Item>
          <Item>
            <strong>Calldata, die gültiges Hex, aber falsch ist.</strong> Das Tool prüft die Form,
            nicht die Bedeutung. Baue die Calldata aus dem{" "}
            <ToolLink id="function-selector" locale="de">Funktionsselektor</ToolLink> plus den{" "}
            <ToolLink id="abi-encoder" locale="de">ABI-kodierten</ToolLink> Argumenten und prüfe sie
            mit dem <ToolLink id="method-id-finder" locale="de">Method-ID-Finder</ToolLink>.
          </Item>
          <Item>
            <strong>ETH an einen Token-Contract senden.</strong> Ein Token-Transfer hat den Wert{" "}
            <C>0</C>; der ETH-Wert gehört nur zu Transaktionen, die ETH empfangen sollen.
          </Item>
        </List>
      </Section>

      <Section title="Denselben Batch im Code bauen">
        <P>viem erzeugt die Calldata, die das Tool im Feld für die Daten erwartet:</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          Innerhalb einer Safe App schlägt <C>sdk.txs.send({"{ txs }"})</C> aus dem Safe Apps SDK
          ein solches Array als einen Batch vor; genau das ruft der Transaction Builder nach dem
          Import auf. Für Governance-Abläufe mit Verzögerung sieh dir den{" "}
          <ToolLink id="timelock-transaction-builder" locale="de">Timelock-Transaktions-Builder</ToolLink>{" "}
          an. Weitere Tools findest du unter den{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Entwickler-Tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie importiere ich einen Batch in den Safe Transaction Builder?",
      answer:
        "Wähle das Netzwerk deines Safes, generiere den Batch und klicke auf JSON-Datei herunterladen. Öffne die App Transaction Builder in deinem Safe und zieh die Datei per Drag-and-drop darauf, oder klicke auf den Ablagebereich, um die Datei auszuwählen. Prüfe die aufgelisteten Transaktionen, erstelle dann den Batch und lass ihn von den Ownern signieren.",
    },
    {
      question: "Warum warnt der Transaction Builder vor geänderten Eigenschaften oder einer anderen Chain?",
      answer:
        "Die Warnung zu geänderten Eigenschaften bedeutet, dass meta.checksum nicht zur Datei passt. Das passiert, wenn die Datei nach dem Generieren bearbeitet wurde (das Umbenennen von meta.name ist die Ausnahme). Die Chain-Warnung erscheint, wenn chainId vom Netzwerk des Safes abweicht; generiere den Batch erneut mit dem richtigen Netzwerk.",
    },
    {
      question: "Ist der Wert in ETH oder in Wei?",
      answer:
        "In Wei, als ganze Zahl in Form eines dezimalen Strings. 0,01 ETH sind 10000000000000000. Token-Beträge werden hier nicht festgelegt: Sie sind Teil der Calldata, in der kleinsten Einheit des Tokens.",
    },
    {
      question: "Kann ich mit dem Transaction Builder einen DelegateCall machen?",
      answer:
        "Nein. Sein Batch-Dateiformat hat kein Feld operation, und jeder Eintrag wird als normaler Call vorgeschlagen, daher hat dieses Tool keine DelegateCall-Option. Delegatecalls führen Code mit dem eigenen Storage des Safes aus und können seine Owner ändern; nutze sie nur mit auditierten Contracts und einem dafür gebauten Ablauf.",
    },
    {
      question: "Was passiert, wenn eine Transaktion in einem Safe-Batch fehlschlägt?",
      answer:
        "Der Batch wird über MultiSend von Safe ausgeführt, das alle Transaktionen revertiert, wenn eine davon fehlschlägt. Nichts im Batch wird wirksam, der Ausführende zahlt aber trotzdem Gas.",
    },
  ],
};
