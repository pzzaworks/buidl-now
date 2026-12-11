import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Keccak-256-Hash-Rechner",
  features: [
    "Keccak-256-Hash, wie ihn Ethereum und keccak256 in Solidity verwenden",
    "Der Textmodus hasht die UTF-8-Bytes der Eingabe, auch wenn sie wie Hex aussieht",
    "Der Hex-Modus hasht rohe Bytes, mit oder ohne 0x-Präfix, und lehnt ungültiges Hex ab",
    "Der Hash aktualisiert sich beim Tippen; ein Moduswechsel hasht dieselbe Eingabe neu",
    "Den 32-Byte-Hash mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="Text oder Hex mit Keccak-256 hashen">
        <P>
          Wähle oben <strong>Text</strong> oder <strong>Hex</strong> und tippe oder füge dann in
          das Feld <strong>Eingabe</strong> ein. Der 32-Byte-Hash erscheint schon beim Tippen im
          Feld <strong>Keccak-256 Hash</strong>, als Hex-String mit <C>0x</C>-Präfix und
          Kopier-Button. <strong>Hashen</strong> berechnet neu, <strong>Zurücksetzen</strong>{" "}
          leert Ein- und Ausgabe, und ein Wechsel zwischen Text und Hex hasht den vorhandenen
          Inhalt im neuen Modus erneut.
        </P>
        <P>
          Der Hash wird in deinem Browser mit{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256 von viem</Ext> berechnet,
          derselben Funktion, die Ethereum-Bibliotheken verwenden. Nichts wird über das Netzwerk
          gesendet, du kannst also auch Daten hashen, die du nicht in eine Website mit Backend
          einfügen würdest.
        </P>
      </Section>

      <Section title="Textmodus und Hex-Modus">
        <P>
          Ein Hash wird über Bytes berechnet, daher entscheidet der Modus, für welche Bytes deine
          Eingabe steht. Der Textmodus verwendet die UTF-8-Kodierung der Zeichen; der Hex-Modus
          liest die Eingabe als Hex-Ziffern, zwei pro Byte. Dieselben acht Zeichen ergeben zwei
          verschiedene Hashes:
        </P>
        <Table
          caption="Beispieleingaben und ihr Keccak-256-Hash"
          head={["Modus", "Eingabe", "Keccak-256"]}
          rows={[
            ["Text", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["Text", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["Text", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          Aus der zweiten Zeile stammen Funktionsselektoren: Die ersten 4 Bytes,{" "}
          <C>0xa9059cbb</C>, sind der Selektor von <C>transfer(address,uint256)</C>.
        </P>
        <SubSection title="Details des Hex-Parsers">
          <List>
            <Item>
              Das Präfix <C>0x</C> ist optional: <C>deadbeef</C> und <C>0xdeadbeef</C> ergeben
              denselben Hash, und Hex-Ziffern in Großbuchstaben werden akzeptiert.
            </Item>
            <Item>
              Leerzeichen und Zeilenumbrüche vor und nach dem Hex werden ignoriert, innerhalb
              aber nicht.
            </Item>
            <Item>
              Ungültiges Hex wird mit einer Fehlermeldung und ohne Hash abgelehnt. Etwas wie{" "}
              <C>zz</C> oder <C>0xde ad</C> (mit Leerzeichen) zeigt{" "}
              <em>
                Ungültiges Hex. Verwende nur die Ziffern 0-9 und a-f, optional mit 0x-Präfix und
                ohne Leerzeichen. Um die Eingabe als String zu hashen, wechsle zu Text.
              </em>
            </Item>
            <Item>
              Auch eine ungerade Anzahl Ziffern wird abgelehnt, weil sie keine ganze Zahl von
              Bytes ergibt: <C>0xabc</C> zeigt{" "}
              <em>
                Ungültiges Hex: Die Eingabe hat eine ungerade Anzahl Ziffern und ergibt daher
                keine ganzen Bytes. Ergänze eine führende 0, falls du das gemeint hast.
              </em>{" "}
              Gib <C>0x0abc</C> ein, um die Bytes <C>0a bc</C> zu hashen.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Text, der wie Hex aussieht">
          <P>
            Der Textmodus hasht immer die Zeichen, die du getippt hast. Der Text <C>0xdeadbeef</C>{" "}
            besteht aus 10 Zeichen und ergibt daher{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>, nicht den
            Hash der 4 Bytes <C>0xd4fd4e18...</C>, den der Hex-Modus liefert. Achte im Code
            darauf: <C>toBytes</C> von viem liest einen String, der mit <C>0x</C> beginnt, als
            Hex, verwende für Text also <C>stringToBytes</C>.
          </P>
        </SubSection>
        <SubSection title="Leere Eingabe hashen">
          <P>
            Ein leeres Feld zeigt keinen Hash. Um den Hash von null Bytes zu erhalten, gib{" "}
            <C>0x</C> ein; das wird als leere Daten geparst:
          </P>
          <Pre label="keccak256 einer leeren Eingabe">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            Diesem Wert begegnest du on-chain: Es ist der Code-Hash eines Accounts, der existiert,
            aber keinen Code hat, wie ihn <C>EXTCODEHASH</C> zurückgibt.
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 ist nicht SHA3-256">
        <P>
          Ethereum hat Keccak übernommen, bevor das NIST den SHA-3-Standard fertiggestellt hatte.{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>, das endgültige
          SHA-3, hat die{" "}
          <Ext href="https://keccak.team/keccak.html">Keccak-Permutation</Ext> beibehalten, aber
          das Padding geändert, daher liefern SHA3-256 und Keccak-256 für dieselbe Eingabe
          unterschiedliche Hashes. Beide sind 256 Bit lang, deshalb bleibt die Verwechslung leicht
          unbemerkt:
        </P>
        <Table
          caption="Keccak-256 und SHA3-256 im Vergleich"
          head={["Eingabe", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["leer", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          in Solidity und der EVM-Opcode <C>KECCAK256</C> (früher <C>SHA3</C> genannt) sind
          Keccak-256. Eine Bibliotheksfunktion namens <C>sha3_256</C> oder{" "}
          <C>crypto.createHash(&quot;sha3-256&quot;)</C> in Node ist die FIPS-Version und passt
          nicht zu Ethereum.
        </P>
      </Section>

      <Section title="Wo Ethereum Keccak-256 verwendet">
        <List>
          <Item>
            <strong>Funktions- und Fehlerselektoren</strong>: die ersten 4 Bytes des Hashes der
            Signatur. Der{" "}
            <ToolLink id="function-selector" locale="de">
              Funktionsselektor-Rechner
            </ToolLink>{" "}
            schneidet sie für dich ab.
          </Item>
          <Item>
            <strong>Event-Topics</strong>: topic0 eines Logs ist der vollständige Hash der
            Event-Signatur; siehe den{" "}
            <ToolLink id="event-topic" locale="de">
              Event-Topic-Rechner
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Adressen</strong>: Eine Account-Adresse sind die letzten 20 Bytes des Hashes
            ihres öffentlichen Schlüssels (
            <ToolLink id="private-key-to-address" locale="de">
              Private Key zu Adresse
            </ToolLink>
            ), und die EIP-55-Prüfsumme schreibt Buchstaben anhand des Hashes der kleingeschriebenen
            Adresse groß (
            <ToolLink id="address-checksum" locale="de">
              Adress-Prüfsumme
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Storage-Slots</strong>: Ein Mapping-Wert liegt am Hash aus dem Schlüssel und
            dem Slot des Mappings (
            <ToolLink id="contract-storage-slot" locale="de">
              Storage-Slot-Rechner
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Signaturen und Deployments</strong>: EIP-712-Typed-Data (
            <ToolLink id="eip712-hasher" locale="de">
              EIP-712-Hasher
            </ToolLink>
            ) und CREATE2-Adressen (
            <ToolLink id="create2-address-predictor" locale="de">
              CREATE2-Vorhersage
            </ToolLink>
            ) werden aus verschachtelten Keccak-256-Hashes gebildet.
          </Item>
        </List>
      </Section>

      <Section title="keccak256(abi.encode(...)) nachbilden">
        <P>
          Solidity hasht Bytes, um also <C>keccak256(abi.encode(a, b))</C> zu treffen, musst du
          dieselben Bytes hashen wie der Contract. Kodiere zuerst die Werte und hashe dann das
          Ergebnis im Hex-Modus. Zum Beispiel der Storage-Slot von{" "}
          <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C> für ein{" "}
          <C>mapping(address =&gt; uint256)</C> an Slot 0:
        </P>
        <List ordered>
          <Item>
            Kodiere im{" "}
            <ToolLink id="abi-encoder" locale="de">
              ABI-Encoder
            </ToolLink>{" "}
            die Typen <C>address,uint256</C> mit den Werten{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C>.
          </Item>
          <Item>Füge die kodierten Daten hier im Hex-Modus ein.</Item>
        </List>
        <Pre label="Kodierter Schlüssel und Slot, dann der Hash">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> hängt Werte ohne Padding aneinander, daher unterscheiden sich
          seine Bytes und sein Hash von <C>abi.encode</C>. Baue gepackte Bytes von Hand (für einen{" "}
          <C>string</C> liefert der Textmodus dieselben Bytes) und achte auf Kollisionen:{" "}
          <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> und{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> sind dieselben Bytes mit
          demselben Hash.
        </P>
      </Section>

      <Section title="Häufige Fehler">
        <List>
          <Item>
            <strong>Hex als Text hashen.</strong> <C>deadbeef</C> und <C>0xdeadbeef</C> sind im
            Textmodus 8 und 10 Zeichen, nicht 4 Bytes. Verwende den Hex-Modus für Daten, die
            bereits Bytes sind.
          </Item>
          <Item>
            <strong>Unsichtbare Zeichen.</strong> Groß- und Kleinschreibung, Leerzeichen und ein
            Zeilenumbruch am Ende verändern den Hash: <C>hello</C> ergibt <C>0x1c8aff95...</C>,{" "}
            <C>Hello</C> ergibt <C>0x06b3dfae...</C>.
          </Item>
        </List>
      </Section>

      <Section title="Im Code berechnen">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          In ethers v6 ist <C>id(text)</C> gleich <C>keccak256(toUtf8Bytes(text))</C>, und{" "}
          <C>keccak256(bytesLike)</C> hasht Bytes. In Solidity:
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          Für MD5-, SHA-1- und SHA-256-Prüfsummen nutze den{" "}
          <ToolLink id="hash-generator" locale="de">
            Hash-Generator
          </ToolLink>
          . Weitere Tools für die Arbeit mit Contracts findest du unter den{" "}
          <PageLink href="/?category=web3" locale="de">
            Web3-Entwicklertools
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ist Keccak-256 dasselbe wie SHA-3?",
      answer:
        "Nein. Ethereum verwendet das ursprüngliche Keccak-256, während SHA3-256 aus FIPS 202 ein anderes Padding nutzt, daher liefern beide für dieselbe Eingabe unterschiedliche Hashes. Zum Beispiel ist der Hash einer leeren Eingabe mit Keccak-256 0xc5d24601...5d85a470 und mit SHA3-256 a7ffc6f8...80f8434a.",
    },
    {
      question: "Soll ich meine Eingabe als Text oder als Hex hashen?",
      answer:
        "Verwende Text für Strings wie Funktionssignaturen oder Nachrichten, die als UTF-8 gehasht werden. Verwende Hex für Daten, die bereits Bytes sind, etwa ABI-kodierte Werte oder eine Adresse, weil die Hex-Ziffern dann für Bytes stehen und nicht für Zeichen.",
    },
    {
      question: "Was ist der Keccak-256-Hash eines leeren Strings?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470. In diesem Tool zeigt ein leeres Feld nichts an, gib also 0x ein, um null Bytes zu hashen. Derselbe Wert ist der Code-Hash eines existierenden Accounts ohne Code.",
    },
    {
      question: "Wie treffe ich hier keccak256(abi.encode(...)) aus Solidity?",
      answer:
        "Kodiere die Werte mit dem ABI-Encoder und denselben Typen, die der Contract verwendet, und füge das kodierte Hex dann im Hex-Modus in dieses Tool ein. Für abi.encodePacked baust du stattdessen die Bytes ohne Padding, weil gepackte und Standard-Kodierung unterschiedliche Hashes ergeben.",
    },
  ],
};
