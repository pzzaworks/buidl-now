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

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Ethereum-Transaktions-Decoder",
  features: [
    "Dekodiert signierte oder unsignierte serialisierte Ethereum-Transaktionen mit parseTransaction von viem",
    "Envelopes für Legacy (mit oder ohne EIP-155-Chain-ID), EIP-2930, EIP-1559, EIP-4844 und EIP-7702",
    "Stellt bei signierten Transaktionen den Absender (Von-Adresse) wieder her und berechnet den Transaktions-Hash",
    "Zeigt Typ, Chain ID, Empfänger mit EIP-55-Prüfsumme, Wert in Wei und ETH, Calldata, Nonce und Gas Limit",
    "Gas-Preis in Wei und Gwei für Legacy und EIP-2930, Max Fee und Priority Fee in Gwei für EIP-1559 und neuer, einschließlich Gebühren von null",
    "Zeigt die Parse-Fehlermeldung von viem, wenn die Eingabe keine gültige Transaktion ist",
  ],
  body: (
    <>
      <Section title="Eine rohe Transaktion dekodieren">
        <P>
          Füge eine serialisierte Transaktion (den <C>0x</C>-Hex-String, den du an{" "}
          <C>eth_sendRawTransaction</C> übergibst, oder die rohe Transaktion, die ein Block-Explorer oder eine Wallet
          exportiert) in <strong>Rohe Transaktion (Hex)</strong> ein und klicke auf{" "}
          <strong>Transaktion dekodieren</strong>. Unter <strong>Dekodierte Transaktionsfelder</strong>{" "}
          zeigt das Tool den Transaktions-Hash, den Typ, die Chain ID, den Absender, den Empfänger,
          den Wert in Wei und in ETH, die Calldata, die Nonce, das Gas Limit und die Gebührenfelder,
          die zum Transaktionstyp gehören.
        </P>
        <P>
          Nutze es, um zu prüfen, was eine Wallet oder ein Skript gleich broadcasten will, bevor du es sendest, oder
          um eine Transaktion zurückzulesen, die du nur als Hex hast. Das Dekodieren passiert in deinem Browser mit{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">parseTransaction von viem</Ext>
          ; das Tool stellt keine Netzwerkanfrage und kann dir daher nicht sagen, ob die Transaktion
          gemined wurde oder ob sie erfolgreich sein wird.
        </P>
        <P>
          Eine serialisierte Transaktion hat kein Absenderfeld. Bei einer signierten Transaktion stellt das Tool
          den Absender aus der Signatur wieder her und zeigt ihn als <strong>Von-Adresse</strong> an,
          und es zeigt den <strong>Transaktions-Hash</strong>, den Keccak-256-Hash der signierten
          Bytes (siehe unten). Eine unsignierte Transaktion hat beides nicht, daher meldet das Tool{" "}
          <C>Unsignierte Transaktion: Ohne Signatur gibt es keinen Absender, der sich wiederherstellen lässt, und keinen
          Transaktions-Hash.</C> Calldata wird als roher Hex-Wert angezeigt, nicht in einen Funktionsaufruf dekodiert.
        </P>
      </Section>

      <Section title="Durchgerechnetes Beispiel: die EIP-155-Testtransaktion">
        <P>
          Die <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155-Spezifikation</Ext>{" "}
          endet mit einem signierten Beispiel: Nonce 9, ein Gas-Preis von 20 Gwei, 21.000 Gas und 1 ETH an{" "}
          <C>0x3535...3535</C> auf Chain 1.
        </P>
        <Pre label="Eingabe">{eip155Tx}</Pre>
        <Pre label="Dekodiert">{`
Transaction Hash   0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
Type               legacy
Chain ID           1
From Address       0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
To Address         0x3535353535353535353535353535353535353535
Value (Wei)        1000000000000000000
Value (ETH)        1
Data               0x
Nonce              9
Gas Limit          21000
Gas Price (Wei)    20000000000
Gas Price (Gwei)   20
`}</Pre>
        <P>
          Ein EIP-1559-Transfer von 0,01 ETH, signiert mit dem Demo-Private-Key{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> (ein trivial
          erratbarer Demo-Key, der niemals Guthaben halten darf), wird mit dem Typ <C>eip1559</C>,
          dem Wert{" "}
          <C>10000000000000000</C> Wei, <strong>Max Fee Per Gas</strong> <C>30 gwei</C> und{" "}
          <strong>Max Priority Fee</strong> <C>1.5 gwei</C> dekodiert. Der Absender ist die Adresse
          des Demo-Keys, und der Empfänger wird mit seiner EIP-55-Prüfsumme angezeigt:
        </P>
        <Pre label="EIP-1559-Eingabe">{eip1559Tx}</Pre>
        <Pre label="Dekodiert (Auszug)">{`
Transaction Hash   0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
From Address       0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
To Address         0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="Transaktionstypen und ihre Kodierung">
        <P>
          Eine Legacy-Transaktion ist eine einfache Liste im{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>-Format,
          daher ist ihr erstes Byte <C>0xc0</C> oder höher (das Beispiel beginnt mit{" "}
          <C>0xf8</C>). Seit{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext> bestehen neuere Transaktionen
          aus einem Typ-Byte, gefolgt vom RLP-Payload dieses Typs. Das Tool meldet den Typ
          unter dem Namen, den viem verwendet:
        </P>
        <Table
          head={["Erstes Byte", "Angezeigter Typ", "Angezeigte Gebührenfelder", "Spezifikation"]}
          rows={[
            ["0xc0 bis 0xff", <C key="t">legacy</C>, "Gas-Preis (Wei), Gas-Preis (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Gas-Preis (Wei), Gas-Preis (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          Angezeigt werden nur die Felder, die allen Typen gemeinsam sind. Die Access List (EIP-2930 und
          neuer), Blob-Gebühr und Blob-Hashes (EIP-4844), die Authorization List (EIP-7702) und die
          Signaturwerte <C>v</C>, <C>r</C> und <C>s</C> werden geparst, aber nicht angezeigt; die
          Signatur dient dazu, den Absender wiederherzustellen.
        </P>
        <SubSection title="Chain ID und EIP-155">
          <P>
            Typisierte Transaktionen enthalten die Chain ID als Feld. Eine Legacy-Transaktion kodiert sie im
            Wert <C>v</C> der Signatur: <C>v = chainId * 2 + 35</C> oder <C>+ 36</C>. Das
            Beispiel hat <C>v = 0x25</C> (37), also Chain 1. Eine Legacy-Transaktion, die vor
            EIP-155 signiert wurde, mit einem <C>v</C> von 27 oder 28, hat keine Chain ID; sie ist auf jeder Chain gültig,
            die solche Transaktionen noch akzeptiert, und das Feld <strong>Chain ID</strong> bleibt leer.
          </P>
        </SubSection>
      </Section>

      <Section title="Grenzfälle und Fehler">
        <List>
          <Item>
            <strong>Gebühren von null werden angezeigt.</strong> viem lässt eine Gebühr von null in der geparsten
            Transaktion weg, das Tool zeigt aber trotzdem jedes Gebührenfeld des Typs: Eine Priority Fee von
            0 erscheint als <C>0 gwei</C> und ein Legacy-Gas-Preis von 0 als <C>0</C>.
          </Item>
          <Item>
            <strong>Contract-Erstellung.</strong> Eine Transaktion ohne Empfänger deployt einen
            Contract: <strong>An-Adresse</strong> ist leer, und <strong>Daten</strong> enthält den
            Init-Code.
          </Item>
          <Item>
            <strong>Empfänger mit Prüfsumme.</strong> Der Empfänger ist in Kleinbuchstaben kodiert, und
            das Tool zeigt ihn in seiner Form mit EIP-55-Prüfsumme, genau wie das{" "}
            <ToolLink id="address-checksum" locale="de">Adress-Prüfsummen-Tool</ToolLink>.
          </Item>
          <Item>
            <strong>Keine Transaktion.</strong> Eingaben, die sich nicht parsen lassen, zeigen die eigene
            Meldung von viem nach <C>Fehler:</C>. Für <C>0x1234</C> lautet sie{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>, weil <C>0x12</C>{" "}
            kein bekanntes Typ-Byte ist. Eine abgeschnittene Transaktion listet ihre fehlenden Attribute auf.
          </Item>
          <Item>
            <strong>Ein Transaktions-Hash ist keine Transaktion.</strong> Der 32-Byte-Hash, den
            Explorer anzeigen, lässt sich nicht dekodieren; du brauchst die vollständigen serialisierten Bytes.
          </Item>
          <Item>
            <strong>Blob-Transaktionen mit Sidecars.</strong> Eine EIP-4844-Transaktion in ihrer
            Netzwerkform trägt nach dem signierten Payload Blobs, Commitments und Proofs. Der Hash
            deckt nur die signierte Transaktion ab, daher hasht das Tool sie ohne die Sidecars.
          </Item>
          <Item>
            <strong>Ungültige Signatur.</strong> Lässt sich aus den Signaturwerten nichts wiederherstellen,
            etwa bei einem <C>r</C> außerhalb der Kurvenordnung, wird der Hash trotzdem angezeigt, und{" "}
            <strong>Von-Adresse</strong> bleibt leer, mit <C>Absender konnte nicht wiederhergestellt werden:</C>{" "}
            gefolgt vom Grund.
          </Item>
        </List>
      </Section>

      <Section title="Wie Absender und Hash ermittelt werden">
        <P>
          Der Transaktions-Hash ist keccak256 der serialisierten signierten Bytes. Das Tool{" "}
          <ToolLink id="keccak-hash" locale="de">Keccak-256-Hash</ToolLink> liefert im Hex-Modus denselben
          Wert für das EIP-155-Beispiel,{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>. Der Absender
          wird aus der Signatur über den unsignierten Payload wiederhergestellt, und genau das macht das Tool
          mit viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          In ethers v6 parst <C>Transaction.from(raw)</C> die Bytes und stellt bei signierten Transaktionen{" "}
          <C>from</C> und <C>hash</C> bereit.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          Schlage die Funktion hinter den ersten vier Bytes der Calldata mit dem{" "}
          <ToolLink id="method-id-finder" locale="de">Method-ID-Finder</ToolLink> nach und dekodiere die
          nachfolgenden Argumente mit dem <ToolLink id="abi-encoder" locale="de">ABI-Encoder und -Decoder</ToolLink>.
          Rechne Beträge in Wei und Gwei mit dem{" "}
          <ToolLink id="eth-unit-converter" locale="de">ETH-Einheiten-Konverter</ToolLink> um. Wenn eine Transaktion
          on-chain fehlgeschlagen ist, erklärt der <ToolLink id="revert-reason-decoder" locale="de">Revert-Reason-Decoder</ToolLink>{" "}
          den Grund. Weitere Tools findest du unter{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Entwicklertools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie dekodiere ich eine rohe Ethereum-Transaktion?",
      answer:
        "Füge den 0x-Hex-String in den Decoder ein und klicke auf Transaktion dekodieren. Er parst das RLP oder den typisierten Envelope mit parseTransaction von viem und zeigt Typ, Chain ID, Empfänger, Wert, Calldata, Nonce, Gas Limit und Gebührenfelder, bei einer signierten Transaktion außerdem den Absender und den Transaktions-Hash. Im Code erledigen parseTransaction von viem oder Transaction.from von ethers dasselbe.",
    },
    {
      question: "Woher kennt der Decoder die Von-Adresse?",
      answer:
        "Eine serialisierte Transaktion hat kein from-Feld: Der Absender wird mit recoverTransactionAddress von viem aus der Signatur wiederhergestellt, genau wie mit Transaction.from(raw).from in ethers. Eine unsignierte Transaktion hat keine Signatur, daher zeigt der Decoder für sie weder Absender noch Hash.",
    },
    {
      question: "Wie erkenne ich, welchen Typ eine rohe Transaktion hat?",
      answer:
        "Sieh dir das erste Byte an. 0x01 ist EIP-2930, 0x02 EIP-1559, 0x03 EIP-4844 und 0x04 EIP-7702. Ein erstes Byte von 0xc0 oder höher bedeutet eine Legacy-RLP-Liste. Der Decoder zeigt den Typ als legacy, eip2930, eip1559, eip4844 oder eip7702.",
    },
    {
      question: "Wie bekomme ich den Transaktions-Hash aus dem Hex einer rohen Transaktion?",
      answer:
        "Der Hash ist keccak256 der vollständigen serialisierten signierten Transaktion. Der Decoder zeigt ihn bei jeder signierten Transaktion als Transaktions-Hash an; im Code rufst du in viem keccak256(raw) auf.",
    },
    {
      question: "Sendet der Transaktions-Decoder meine Transaktion irgendwohin?",
      answer:
        "Nein. Das Parsen läuft in deinem Browser, und das Tool stellt keine Netzwerkanfrage. Es kann die Transaktion auch nicht broadcasten oder prüfen, ob sie gemined wurde.",
    },
  ],
};
