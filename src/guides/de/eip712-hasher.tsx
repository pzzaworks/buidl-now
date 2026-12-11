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

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "EIP-712-Hash-Rechner für typisierte Daten",
  features: [
    "EIP-712-Domain-Separator, Struct-Hash und finaler 0x1901-Digest",
    "Zeigt den Domain-Typ-String, den Typ-String des primären Typs und dessen Typ-Hash",
    "Leitet EIP712Domain aus den Domain-Feldern ab, wenn es in den Typen fehlt",
    "Verschachtelte Structs, Arrays, string, bytes, bytesN, Integer, address und bool",
    "Fehlermeldungen, die das fehlende oder falsch typisierte Feld benennen",
    "EIP-712-Mail-Beispiel aus der Spezifikation per Klick",
  ],
  body: (
    <>
      <Section title="EIP-712-typisierte Daten hashen">
        <P>
          Füge die vier Teile eines <C>signTypedData</C>-Payloads ein: das{" "}
          <strong>Domain</strong>-JSON, das <strong>Typen</strong>-JSON, das{" "}
          <strong>Message</strong>-JSON und den <strong>primären Typ</strong> (das Struct, das
          signiert wird, etwa <C>Permit</C> oder <C>Mail</C>). Klick auf{" "}
          <strong>Hash berechnen</strong>, um den Domain-Separator (Schritt 1), den Struct-Hash der
          Message (Schritt 2) und den finalen Digest, den eine Wallet signiert (Schritt 3), zu
          erhalten, dazu den Domain-Typ-String, den Typ-String des primären Typs und dessen
          Typ-Hash. Vergleich jeden Wert mit dem, was dein Contract berechnet, um herauszufinden,
          wo eine Signatur schiefgeht.
        </P>
        <P>
          Du kannst <C>EIP712Domain</C> in den Typen weglassen; das Tool baut es dann aus den
          Domain-Feldern, die du ausgefüllt hast. Integer können JSON-Zahlen, Dezimal-Strings oder
          0x-Hex-Strings sein (nimm Strings oberhalb von 2^53). Das Hashen passiert in deinem
          Browser mit <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>, ohne
          Netzwerkaufruf; das Tool sendet und speichert deine Daten nicht. Es hasht nur: Es
          signiert nicht und stellt keinen Signer wieder her.
        </P>
      </Section>

      <Section title="Wie der EIP-712-Digest aufgebaut ist">
        <P>
          Die <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712-Spezifikation</Ext>{" "}
          definiert drei verschachtelte Schritte:
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="Schritt 1: der Domain-Separator">
          <P>
            Die Domain ist selbst ein Struct, <C>EIP712Domain</C>, gehasht mit <C>hashStruct</C>.
            Sie bindet eine Signatur an eine App, eine Version, eine Chain und einen Contract,
            sodass eine Signatur für ein Testnet oder einen anderen Contract nicht wiederverwendet
            werden kann.
          </P>
        </SubSection>
        <SubSection title="Schritt 2: typeHash und encodeData">
          <P>
            Der Typ-Hash ist keccak256 des Typ-Strings, zum Beispiel{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>.
            encodeData schreibt dann jedes Feld als ein 32-Byte-Wort in der Reihenfolge, in der der
            Typ sie aufführt, und keccak256 aus Typ-Hash plus Wörtern ist der Struct-Hash.
          </P>
        </SubSection>
        <SubSection title="Schritt 3: das Präfix 0x1901 und der finale Digest">
          <P>
            EIP-712 ist eine Version des Standards für signierte Daten{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext>: <C>0x19</C> markiert
            signierte Daten, die keine gültige RLP-Transaktion sein können, und das Versionsbyte{" "}
            <C>0x01</C> sagt, dass die nächsten 32 Bytes ein Domain-Separator sind. Der Digest ist
            keccak256 dieser 66 Bytes plus des 32-Byte-Struct-Hashs.
          </P>
        </SubSection>
      </Section>

      <Section title="Die EIP712Domain-Felder (und welche du weglassen kannst)">
        <Table
          head={["Feld", "Typ", "Bedeutung"]}
          rows={[
            [<C key="c">name</C>, "string", "Name der App oder des Protokolls"],
            [<C key="c">version</C>, "string", "Aktuelle Hauptversion der Signatur-Domain"],
            [<C key="c">chainId</C>, "uint256", "Chain ID nach EIP-155"],
            [<C key="c">verifyingContract</C>, "address", "Der Contract, der die Signatur prüft"],
            [<C key="c">salt</C>, "bytes32", "Ein Salt zur Unterscheidung, als letztes Mittel"],
          ]}
        />
        <P>
          Alle fünf sind optional: Laut Spezifikation müssen Protokolldesigner nur die Felder
          aufnehmen, die für ihre Domain sinnvoll sind. Der Domain-Typ muss genau die Felder
          auflisten, die der Contract hasht, denn{" "}
          <C>EIP712Domain(string name,string version,uint256 chainId)</C> und die Version mit vier
          Feldern ergeben für dieselben Werte unterschiedliche Separatoren. Wenn das Tool den
          Domain-Typ ableitet, verwendet es die Felder aus deinem Domain-JSON in der obigen
          Reihenfolge; nutzt dein Contract eine andere Reihenfolge, gib ein explizites{" "}
          <C>EIP712Domain</C> im Typen-JSON an. Das Tool zeigt den verwendeten Domain-Typ, damit du
          vergleichen kannst.
        </P>
        <P>
          Um zu sehen, was der Contract verwendet, ruf seine View-Funktion{" "}
          <C>DOMAIN_SEPARATOR()</C> auf und vergleich sie mit Schritt 1, oder lies, falls er{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext> implementiert, die
          Felder aus <C>eip712Domain()</C>. Nicht jeder Contract hat das: USDC auf Mainnet
          revertiert bei <C>eip712Domain()</C>, stellt aber <C>DOMAIN_SEPARATOR()</C> bereit.
        </P>
      </Section>

      <Section title="Kodierungsregeln, die Signaturen kaputt machen">
        <SubSection title="Verschachtelte Structs und der Typ-String">
          <P>
            Ein Struct, das andere Structs referenziert, hängt deren Definitionen an seinen
            Typ-String an, sortiert nach Namen. Klick auf <strong>EIP-712-Beispiel laden</strong>,
            um das Mail-Beispiel aus der Spezifikation zu laden, in dem <C>Mail</C> zwei{" "}
            <C>Person</C>-Felder hat. Das Tool zeigt:
          </P>
          <Pre label="Mail-Beispiel (EIP-712)">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            Diese Werte stimmen mit der Referenzimplementierung überein, die mit dem EIP
            ausgeliefert wird. Ein verschachtelter Struct-Wert wird als sein eigenes{" "}
            <C>hashStruct</C> kodiert, ein einziges falsches Feld tief im Inneren ändert also jeden
            Hash darüber.
          </P>
        </SubSection>
        <SubSection title="string, bytes und Arrays">
          <P>
            <C>string</C>- und <C>bytes</C>-Werte werden als keccak256 ihres Inhalts kodiert, nicht
            als ABI-kodierte Daten. Ein Array wird als keccak256 der aneinandergehängten
            encodeData seiner Elemente kodiert, was bei einem Array von Structs deren Struct-Hashes
            bedeutet. Arrays fester Größe wie <C>uint256[3]</C> müssen genau so viele Elemente
            haben.
          </P>
        </SubSection>
        <SubSection title="Integer, Adressen und Booleans">
          <P>
            Integer werden per Vorzeichenerweiterung auf 256 Bit gebracht, Adressen als{" "}
            <C>uint160</C> kodiert und Booleans als 0 oder 1, jeweils in einem 32-Byte-Wort. Ein
            Feld, dessen Typ im JSON <C>uint256</C> ist, während das Solidity-Struct{" "}
            <C>uint64</C> sagt, ändert den Typ-String und damit den Typ-Hash, selbst wenn der Wert
            derselbe ist.
          </P>
        </SubSection>
      </Section>

      <Section title="Durchgerechnetes Beispiel: ERC-2612-Permit">
        <P>
          Die Domain unten ist USDC auf Mainnet (<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>),
          wie sie aus dem Contract gelesen wird: <C>name()</C> liefert <C>USD Coin</C> und{" "}
          <C>version()</C> liefert <C>2</C>. Owner, Spender, Value, Nonce und Deadline sind
          Beispielwerte: 1 USDC (6 Dezimalstellen), Nonce 0 und eine Deadline am 2027-01-01 00:00
          UTC.
        </P>
        <Pre label="Eingaben">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="Ausgabe">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          Der Domain-Separator entspricht dem, was der Contract aus <C>DOMAIN_SEPARATOR()</C>{" "}
          liefert, und der Typ-Hash entspricht seinem <C>PERMIT_TYPEHASH()</C>, die Domain stimmt
          also. Mit <C>version</C> auf <C>1</C> oder <C>chainId</C> auf einem Testnet bleibt der
          Struct-Hash gleich, aber Domain-Separator und Digest ändern sich, und der Token lehnt
          die Signatur ab. Für ein echtes Permit liest du die aktuelle Nonce des Owners aus{" "}
          <C>nonces(owner)</C>. Um die Permit-Felder aufzusetzen, nutze den{" "}
          <ToolLink id="erc20-permit-generator" locale="de">
            ERC-20-Permit-Generator (EIP-2612)
          </ToolLink>
          , und füge dann Domain und Message hier ein, um die Hashes zu prüfen.
        </P>
      </Section>

      <Section title="Eine Signatur debuggen, die sich nicht verifizieren lässt">
        <P>
          Geh die Hashes von außen nach innen durch: Weicht der Domain-Separator ab, liegt das
          Problem in der Domain; weicht nur der Struct-Hash ab, liegt es in den Typen oder der
          Message.
        </P>
        <List>
          <Item>
            <strong>Falsche chainId.</strong> Eine auf einem Testnet erstellte Signatur lässt sich
            auf Mainnet nicht verifizieren, und eine mit dem falschen Netzwerk verbundene Wallet
            signiert die falsche Domain.
          </Item>
          <Item>
            <strong>Falscher verifyingContract.</strong> Hinter einem Proxy nimmst du die
            Proxy-Adresse (die, die Nutzer aufrufen), nicht die Implementierung.
          </Item>
          <Item>
            <strong>Version oder Name passen nicht.</strong> Nimm genau die Strings, die der
            Contract hasht; USDC auf Mainnet ist <C>USD Coin</C> und <C>2</C>, nicht <C>USDC</C>{" "}
            und <C>1</C>.
          </Item>
          <Item>
            <strong>Fehlende oder zusätzliche Domain-Felder.</strong> Eine Domain mit <C>salt</C>{" "}
            oder ohne <C>verifyingContract</C> hat einen anderen Domain-Typ-String.
          </Item>
          <Item>
            <strong>Reihenfolge oder Typen der Felder weichen vom Solidity-Struct ab.</strong> Der
            Typ-String muss Zeichen für Zeichen zum Typ-Hash des Contracts passen.
          </Item>
          <Item>
            <strong>Nonce schon verbraucht oder Deadline abgelaufen.</strong> Die Hashes können
            stimmen, und der Aufruf revertiert trotzdem.
          </Item>
        </List>
        <P>
          Sobald der Digest passt, liegt ein Signaturproblem in der Signatur selbst. Du kannst{" "}
          <ToolLink id="ecdsa-signature" locale="de">eine Signatur in r, s, v aufteilen</ToolLink>,
          um ihre Teile zu prüfen, oder einen Typ-Hash einzeln mit dem Tool{" "}
          <ToolLink id="keccak-hash" locale="de">Keccak-256-Hash</ToolLink> berechnen.
        </P>
      </Section>

      <Section title="Im Code berechnen">
        <P>viem nimmt dieselben vier Teile wie das Tool:</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          In ethers v6 liefert <C>TypedDataEncoder.hash(domain, types, value)</C> den Digest.
          Übergib die Typen ohne <C>EIP712Domain</C>: ethers baut den Domain-Typ aus dem
          Domain-Objekt und ermittelt den primären Typ selbst.
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          On-Chain baut der <C>EIP712</C>-Contract von OpenZeppelin die Domain aus <C>name</C>,{" "}
          <C>version</C>, der aktuellen Chain ID und <C>address(this)</C>, und{" "}
          <C>_hashTypedDataV4(structHash)</C> liefert den Digest:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          Weitere Tools rund ums Signieren und um Contracts findest du bei den{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Entwickler-Tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie berechne ich einen EIP-712-Digest für signTypedData?",
      answer:
        "Füge Domain, Typen, Message und primären Typ des signTypedData-Payloads oben in den Rechner ein und klick auf „Hash berechnen“. Der Digest ist keccak256 aus 0x1901, dem Domain-Separator und dem Struct-Hash der Message; im Code liefern hashTypedData von viem oder TypedDataEncoder.hash von ethers denselben Wert.",
    },
    {
      question: "Was ist der EIP-712-Domain-Separator?",
      answer:
        "Er ist das hashStruct des EIP712Domain-Structs: App-Name, Version, Chain ID, verifizierender Contract und optionaler Salt. Er bindet eine Signatur an einen Contract auf einer Chain, sodass sie anderswo nicht wiederverwendet werden kann. Contracts stellen ihn meist als DOMAIN_SEPARATOR() bereit.",
    },
    {
      question: "Warum lässt sich meine EIP-712-Signatur on-chain nicht verifizieren?",
      answer:
        "Meist weicht die Domain von der des Contracts ab: eine falsche chainId, die Implementierungsadresse statt des Proxys, ein anderer Name- oder Versions-String oder ein zusätzliches oder fehlendes Domain-Feld. Stimmt der Domain-Separator, vergleich Typ-String und Struct-Hash und prüf dann Nonce und Deadline.",
    },
    {
      question: "Was bedeutet das Präfix 0x1901?",
      answer:
        "0x19 ist das ERC-191-Präfix, das verhindert, dass signierte Daten eine gültige Ethereum-Transaktion sind, und 0x01 ist das Versionsbyte für strukturierte Daten, das bedeutet, dass die nächsten 32 Bytes der Domain-Separator sind. Danach folgt der Struct-Hash der Message.",
    },
    {
      question: "Welche EIP712Domain-Felder sind Pflicht?",
      answer:
        "Einzeln keines: Die Spezifikation erlaubt jedem Protokoll, nur die Felder aufzunehmen, die für es sinnvoll sind, aus name, version, chainId, verifyingContract und salt. Entscheidend ist, dass Signierender und Contract genau dieselbe Menge in derselben Reihenfolge verwenden.",
    },
    {
      question: "Wie werden verschachtelte Structs und Arrays in EIP-712 gehasht?",
      answer:
        "Ein verschachteltes Struct-Feld wird als hashStruct dieses Structs kodiert, und seine Definition wird an den Typ-String des Eltern-Structs angehängt, sortiert nach Namen. Ein Array wird als keccak256 der aneinandergehängten Kodierungen seiner Elemente kodiert, string- und bytes-Werte als keccak256 ihres Inhalts.",
    },
  ],
};
