import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "Standard; erste Adresse (Hardhat-Account #0)"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "Zweite Adresse (Account #1)"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "Dritte Adresse (Account #2)"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "Zweiter Account, erste Adresse"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "Älteres Layout mit vier Ebenen"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "Multi-Chain-Ableiter für EVM-Adressen",
  features: [
    "Leitet eine EVM-Adresse aus einer Mnemonic mit 12, 15, 18, 21 oder 24 Wörtern oder aus einem Private Key ab",
    "Prüft die Phrase vor dem Ableiten gegen die englische BIP-39-Wortliste und die Prüfsumme",
    "Ignoriert Groß-/Kleinschreibung sowie zusätzliche Leerzeichen oder Zeilenumbrüche in der Phrase",
    "Eigener BIP-32-Ableitungspfad, Standard m/44'/60'/0'/0/0",
    "Gängige Ethereum-Pfade mit einem Klick",
    "Zeigt die Adresse für Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche und Base mit Explorer-Links",
    "Maskiertes Feld für den Private Key",
    "Läuft im Browser ohne Netzwerkanfrage",
  ],
  body: (
    <>
      <Section title="Eine EVM-Adresse aus einer Seed-Phrase oder einem Schlüssel ableiten">
        <P>
          Wähle den <strong>Eingabetyp</strong>: <strong>Mnemonic-Phrase</strong> (Standard) oder{" "}
          <strong>Private Key</strong>. Bei einer Phrase tippst du die Wörter ein und änderst bei
          Bedarf den <strong>Ableitungspfad</strong>; bei einem Schlüssel fügst du 64
          Hex-Zeichen mit oder ohne <C>0x</C> in das maskierte Feld ein. Drücke{" "}
          <strong>Adressen ableiten</strong>.
        </P>
        <P>
          Unter <strong>Adressen über verschiedene Chains</strong> listet das Tool Ethereum
          (Chain-ID 1), BSC (56), Polygon (137), Arbitrum (42161), Optimism (10), Avalanche C-Chain
          (43114) und Base (8453) auf. Jede Karte hat einen Kopier-Button und einen Link{" "}
          <strong>Im Explorer ansehen</strong>. Darunter bietet{" "}
          <strong>Gängige Ableitungspfade</strong> vier Pfade mit einem Button{" "}
          <strong>Verwenden</strong> an; er füllt nur das Pfadfeld aus, drücke also erneut{" "}
          <strong>Adressen ableiten</strong>, um die neue Adresse zu sehen.{" "}
          <strong>Zurücksetzen &amp; Daten löschen</strong> leert Eingaben und Ergebnisse.
        </P>
        <P>
          Alle sieben Karten zeigen immer dieselbe Adresse. Das Tool leitet eine Adresse im
          Ethereum-Stil ab und listet die Chains auf, die sie verwenden; es erzeugt keine
          Adressen für Bitcoin, Solana, Cosmos oder andere Nicht-EVM-Chains. Der Account ist auf
          jeder Chain derselbe, aber Guthaben, Nonces und Contract-Zustand sind getrennt.
        </P>
      </Section>

      <Section title="Beispiel mit der öffentlichen Testphrase">
        <P>
          Die folgende Phrase ist der Standard von Hardhat und Anvil. Sie ist überall
          veröffentlicht, und alles, was in einem öffentlichen Netzwerk an ihre Adressen gesendet
          wird, ist innerhalb von Sekunden weg, nutze sie also nur zum Lernen und Testen.
        </P>
        <Pre label="Öffentliche Test-Mnemonic">{testPhrase}</Pre>
        <Table head={["Pfad", "Adresse", "Hinweis"]} rows={pathRows} />
        <P>
          Die Phrase besteht die Prüfungen von Wortliste und Prüfsumme. Wechselst du zu{" "}
          <strong>Private Key</strong> und fügst den Private Key von Account #0 ein, also den
          ersten Schlüssel, den Hardhat und Anvil beim Start ausgeben, erhältst du dieselbe
          Adresse <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C> wie beim Standardpfad, weil
          der Schlüssel genau über diesen Pfad aus der Phrase abgeleitet wurde.
        </P>
      </Section>

      <Section title="Wie aus einer Phrase eine Adresse wird">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            streckt die Phrase mit PBKDF2-HMAC-SHA512 zu einem 64-Byte-Seed, mit 2048 Runden und
            dem Salt <C>mnemonic</C> plus einer optionalen Passphrase.
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            macht aus dem Seed einen Master-Key und geht den Pfad Ebene für Ebene ab. Ein
            Apostroph kennzeichnet eine gehärtete Ebene.
          </Item>
          <Item>
            Der Schlüssel am Ende des Pfads ergibt die Adresse: öffentlicher secp256k1-Schlüssel,
            Keccak-256, die letzten 20 Bytes.
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          legt die Bedeutung jeder Ebene fest:{" "}
          <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>.
          Purpose ist 44, und Coin-Type 60 ist Ether in der{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>
          -Registry. EVM-Netzwerke wie BSC und Polygon verwenden ebenfalls Coin-Type 60, deshalb
          ergibt eine Phrase auf allen dieselbe Adresse.
        </P>
        <SubSection title="Welchen Pfad verwendet meine Wallet?">
          <P>
            Die meisten Wallets, darunter MetaMask und die Test-Accounts von Hardhat und Anvil,
            zählen Adressen in der letzten Ebene hoch: <C>m/44&apos;/60&apos;/0&apos;/0/i</C>.
            Ledger Live zählt stattdessen Accounts in der dritten Ebene:{" "}
            <C>m/44&apos;/60&apos;/i&apos;/0/0</C>. Ältere Setups von Ledger und MyEtherWallet
            verwendeten vier Ebenen, <C>m/44&apos;/60&apos;/0&apos;/i</C>. Wenn eine
            wiederhergestellte Wallet einen leeren Account zeigt, probiere diese Layouts aus,
            bevor du annimmst, dass die Phrase falsch ist.
          </P>
          <P>
            Das Feld akzeptiert jeden BIP-32-Pfad, auch mit anderen Coin-Types. Mit{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C> (dem Coin-Type von Bitcoin) gibt das Tool
            trotzdem eine Ethereum-Adresse aus, für die Testphrase{" "}
            <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C>, keine Bitcoin-Adresse.
          </P>
        </SubSection>
      </Section>

      <Section title="Eingaberegeln und Fehlermeldungen">
        <List>
          <Item>
            <strong>12, 15, 18, 21 oder 24 Wörter.</strong> Jede andere Anzahl ergibt zum Beispiel{" "}
            <C>Die Mnemonic muss 12, 15, 18, 21 oder 24 Wörter haben (erhalten: 3)</C>.
          </Item>
          <Item>
            <strong>Groß-/Kleinschreibung und Abstände spielen keine Rolle.</strong> Die Phrase
            wird per Unicode NFKD normalisiert und in Kleinbuchstaben umgewandelt, und jede Folge
            von Leerzeichen, Tabs oder Zeilenumbrüchen zählt als ein Trennzeichen.{" "}
            <C>Test test test ... junk</C> mit großem T, die Phrase in Großbuchstaben, ein Wort pro
            Zeile oder ein Leerzeichen am Ende leiten alle Account #0 ab,{" "}
            <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>. Handytastaturen, die das erste Wort
            großschreiben, richten also keinen Schaden an.
          </Item>
          <Item>
            <strong>Jedes Wort muss in der englischen BIP-39-Wortliste stehen.</strong> Unbekannte
            Wörter werden in der Fehlermeldung aufgeführt, daher ergibt <C>junky</C> statt{" "}
            <C>junk</C> die Meldung <C>Nicht in der englischen BIP-39-Wortliste: junky</C>.
          </Item>
          <Item>
            <strong>Die Prüfsumme muss stimmen.</strong> Das letzte Wort trägt einige Bits einer
            SHA-256-Prüfsumme über die anderen, die die meisten vertauschten oder falschen Wörter
            erkennt. Zwölfmal <C>test</C> verwendet nur gültige Wörter, besteht sie aber nicht:{" "}
            <C>Ungültige BIP-39-Prüfsumme: Alle Wörter stehen in der Wortliste, aber die Phrase stimmt nicht. Suche nach einem vertippten, vertauschten oder fehlenden Wort.</C>{" "}
            Ein Tippfehler, der die Prüfsumme trotzdem besteht (bei 12 Wörtern etwa 1 von 16),
            leitet eine andere Wallet ab, vergleiche das Ergebnis also mit der Adresse, die du
            erwartest.
          </Item>
          <Item>
            <strong>Keine Passphrase.</strong> Eine mit einer BIP-39-Passphrase geschützte Wallet
            (das „25. Wort“) leitet andere Adressen ab, die dieses Tool nicht nachbilden kann.
          </Item>
          <Item>
            <strong>Pfadfehler.</strong> Ein Pfad, der nicht mit <C>m</C> beginnt, ergibt{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>. Im Private-Key-Modus wird
            der Pfad ignoriert.
          </Item>
          <Item>
            <strong>Fehler beim Private Key.</strong> Ein leeres Feld ergibt{" "}
            <C>Private Key ist erforderlich</C>, die falsche Länge ergibt{" "}
            <C>Ungültige Private-Key-Länge (sollte 64 Hex-Zeichen sein)</C>, und Nicht-Hex-Zeichen
            ergeben die Meldung der Bibliothek{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>.
          </Item>
        </List>
      </Section>

      <Section title="Sicherheit und Datenschutz">
        <P>
          Das Tool leitet alles in deinem Browser mit <C>mnemonicToAccount</C> und{" "}
          <C>privateKeyToAccount</C> von viem ab. Es stellt keine Netzwerkanfrage und speichert
          nichts. Ein Link <strong>Im Explorer ansehen</strong> öffnet den Explorer nur dann in
          einem neuen Tab, wenn du ihn anklickst, und übermittelt ihm die Adresse, niemals die
          Phrase oder den Schlüssel.
        </P>
        <P>
          Eine Seed-Phrase kontrolliert jede Adresse auf jedem Pfad und jeder Chain. Tippe niemals
          eine Phrase mit echtem Guthaben in eine Website ein, die du nicht geprüft hast, auch
          nicht in diese: Erweiterungen und Malware können die Seite mitlesen. Verwende hier
          Testphrasen und leite echte Adressen auf einer Hardware-Wallet oder offline mit einer
          Bibliothek ab. Eine Phrase, die in eine Webseite eingefügt wurde, gilt als offengelegt.
        </P>
        <P>
          Verwandte Tools:{" "}
          <ToolLink id="private-key-to-address" locale="de">
            Private Key zu Adresse
          </ToolLink>{" "}
          für einen einzelnen Schlüssel und der Konverter{" "}
          <ToolLink id="address-checksum" locale="de">
            Adress-Prüfsumme
          </ToolLink>
          , um eine kopierte Adresse zu prüfen.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ist meine Adresse auf jeder EVM-Chain dieselbe?",
      answer:
        "Ja. Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche C-Chain und Base leiten die Adresse auf dieselbe Weise aus demselben Schlüssel ab, daher ergibt ein Schlüssel oder eine Phrase auf allen dieselbe Adresse. Guthaben, Nonces und Contract-Zustand sind trotzdem pro Chain getrennt.",
    },
    {
      question: "Welchen Ableitungspfad verwendet MetaMask?",
      answer:
        "MetaMask verwendet m/44'/60'/0'/0/i, wobei i für die erste Adresse 0 ist, für die zweite 1 und so weiter. Das ist auch der Standardpfad des Tools. Ledger Live verwendet stattdessen m/44'/60'/i'/0/0.",
    },
    {
      question: "Warum ergibt meine Seed-Phrase eine andere Adresse als meine Wallet?",
      answer:
        "Meist verwendet die Wallet einen anderen Ableitungspfad oder hat eine BIP-39-Passphrase. Das Tool lehnt unbekannte Wörter und Phrasen ab, die die BIP-39-Prüfsumme nicht bestehen, aber ein Tippfehler, der zufällig die Prüfsumme besteht, leitet trotzdem eine andere, gültig aussehende Wallet ab. Groß-/Kleinschreibung und Abstände machen keinen Unterschied.",
    },
    {
      question: "Kann dieses Tool Bitcoin- oder Solana-Adressen ableiten?",
      answer:
        "Nein. Es leitet eine EVM-Adresse ab und listet sie für sieben EVM-Chains auf. Wenn du den Coin-Type im Pfad änderst, entsteht trotzdem eine Adresse im Ethereum-Stil.",
    },
    {
      question: "Ist es sicher, meine Mnemonic hier einzugeben?",
      answer:
        "Das Tool läuft in deinem Browser und stellt keine Netzwerkanfrage, aber eine Phrase mit echtem Guthaben sollte niemals in eine Website getippt werden. Verwende hier Testphrasen und leite echte Adressen auf einer Hardware-Wallet oder offline ab.",
    },
  ],
};
