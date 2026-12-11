import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["Pranking", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "msg.sender (und tx.origin) für den nächsten Call oder bis stopPrank setzen"],
  ["Balance", "vm.deal, hoax", "Ein ETH-Guthaben setzen; hoax prankt zusätzlich"],
  ["Zeit", "vm.warp, skip, rewind", "block.timestamp setzen oder verschieben"],
  ["Block", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "block.number, block.basefee, block.chainid, block.coinbase setzen"],
  ["Mock", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "Rückgabedaten für einen Call vortäuschen oder prüfen, dass ein Call stattfindet"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Foundry-Cheatcode-Generator",
  features: [
    "17 Foundry-Cheatcodes und forge-std-Helfer in fünf Kategorien durchsuchen",
    "Suche nach Name oder Beschreibung",
    "Syntax, Parametertypen und ein Beispiel-Snippet für jeden Eintrag",
    "Einzeiligen Aufruf aus eigenen Argumenten generieren, mit Pflichtfeldern und Literal-Prüfung",
    "Generierte Zeile oder Beispiel mit einem Klick kopieren",
  ],
  body: (
    <>
      <Section title="Einen Cheatcode-Aufruf generieren">
        <P>
          Wähle eine Kategorie (<strong>Alle</strong>, <strong>Pranking</strong>,{" "}
          <strong>Balance</strong>, <strong>Zeit</strong>, <strong>Block</strong> oder{" "}
          <strong>Mock</strong>) oder tippe in <strong>Cheatcodes suchen...</strong>, das sowohl
          den Namen als auch die Beschreibung durchsucht; eine Suche nach <C>timestamp</C> findet
          also <C>vm.warp</C>, <C>skip</C> und <C>rewind</C>. Klick auf einen Eintrag, um seine{" "}
          <strong>Syntax</strong>, ein Eingabefeld pro Parameter und einen Block{" "}
          <strong>Anwendungsbeispiel</strong> zu sehen. Füll die Parameter aus und klick auf{" "}
          <strong>Code generieren</strong>.
        </P>
        <P>
          Der Generator schreibt die aufzurufende Funktion, deine Werte der Reihe nach und ein
          abschließendes <C>);</C>. Werte werden so eingefügt, wie du sie tippst, deshalb
          funktionieren Solidity-Variablen, Einheiten-Literale und <C>abi.encode</C>-Aufrufe. Jedes
          Feld ist Pflicht; ein leeres wird gemeldet statt ausgefüllt:
        </P>
        <Pre label="Generierter Code">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(both fields empty)                      ->  Fill in every parameter: account, newBalance
(no parameters)                          ->  vm.stopPrank();
`}</Pre>
        <P>Zwei Arten von Literalen werden umgeschrieben, damit die Zeile kompiliert:</P>
        <List>
          <Item>
            Eine Hex-Adresse in einem <C>address</C>-Feld bekommt ihre EIP-55-Checksumme, weil
            Solidity Adress-Literale ohne sie ablehnt: 40 Hex-Ziffern aus <C>ab</C> werden zu{" "}
            <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>. Eine Adresse in gemischter
            Schreibweise mit nicht passender Checksumme wird als wahrscheinlicher Tippfehler
            abgelehnt, und ein <C>0x</C>-Wert, der nicht aus 40 Hex-Ziffern besteht, ebenfalls.
          </Item>
          <Item>
            <C>0x</C>-Hex in einem <C>bytes</C>-Feld wird zu einem Hex-String-Literal, da ein
            bloßes <C>0x70a08231</C> in Solidity eine Zahl ist: <C>0x70A08231</C> wird als{" "}
            <C>hex&quot;70a08231&quot;</C> geschrieben. Eine ungerade Anzahl von Hex-Ziffern ist ein
            Fehler.
          </Item>
        </List>
        <P>
          Alles andere wird nicht geprüft, eine falsch geschriebene Variable fällt also erst auf,
          wenn du <C>forge build</C> ausführst. Behalte den Block Anwendungsbeispiel zur
          Orientierung im Blick.
        </P>
      </Section>

      <Section title="Was die 17 Einträge abdecken">
        <P>
          Cheatcodes sind Funktionen auf der <C>vm</C>-Instanz, die der forge-std-Contract{" "}
          <C>Test</C> bereitstellt. Foundry fängt Aufrufe an die Cheatcode-Adresse ab und ändert
          die Test-EVM, statt Code auszuführen. Die vollständige Liste steht in der{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">
            Cheatcode-Referenz von Foundry
          </Ext>{" "}
          und in{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>{" "}
          von forge-std.
        </P>
        <Table caption="Cheatcode-Kategorien im Generator" head={["Kategorie", "Einträge", "Was sie tun"]} rows={entryRows} />
        <P>
          <C>vm.prank</C> gilt für genau einen externen Call; <C>vm.startPrank</C> gilt bis{" "}
          <C>vm.stopPrank</C>. <C>vm.expectCall</C> muss vor dem Code stehen, der den Call macht,
          und <C>vm.mockCall</C> bleibt bis <C>vm.clearMockedCalls</C> oder zum Ende des Tests
          aktiv.
        </P>
      </Section>

      <Section title="Cheatcodes, Overloads und forge-std-Helfer">
        <P>
          Zwei Einträge sind Overloads des Cheatcodes darüber und erzeugen einen Aufruf davon:{" "}
          <strong>vm.prank with origin</strong> schreibt <C>vm.prank(alice, bob);</C> mit{" "}
          <C>prank(address msgSender, address txOrigin)</C>, und{" "}
          <strong>vm.mockCall with value</strong> schreibt{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>{" "}
          mit <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C>.
        </P>
        <P>
          <C>skip</C>, <C>rewind</C> und <C>hoax</C> sind keine Cheatcodes, sondern Helfer aus{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>{" "}
          von forge-std, die <C>Test</C> erbt, deshalb ruft der Generator sie ohne das Präfix{" "}
          <C>vm.</C> auf: <C>skip(1 days);</C>, <C>rewind(3600);</C> und{" "}
          <C>hoax(alice, 10 ether);</C>. Füg <C>vm.</C> nicht von Hand hinzu: <C>vm.hoax</C> gibt
          es nicht, und <C>vm.skip</C> ist ein anderer Cheatcode, <C>vm.skip(bool)</C>, der den
          aktuellen Test als übersprungen markiert.
        </P>
      </Section>

      <Section title="Häufige Fehler in Tests">
        <List>
          <Item>
            <strong>Prank zu früh verbraucht.</strong> <C>vm.prank</C> gilt für den nächsten
            externen Call, auch für einen Getter, den du aufrufst, um ein Argument zu bauen.
            Berechne Argumente vorher oder nutze <C>vm.startPrank</C>.
          </Item>
          <Item>
            <strong>Falsche Einheiten.</strong> <C>vm.deal</C> und <C>vm.fee</C> erwarten Wei.{" "}
            <C>100 ether</C> oder <C>20 gwei</C> ins Feld zu tippen, ist klarer, als Nullen zu
            zählen.
          </Item>
          <Item>
            <strong>warp statt skip.</strong> <C>vm.warp(86400)</C> setzt den Timestamp auf 86400,
            also nahe 1970. Um von jetzt an vorzuspulen, nutze <C>skip(1 days)</C> oder{" "}
            <C>vm.warp(block.timestamp + 1 days)</C>. Um einen echten Timestamp zu finden, nutze
            den{" "}
            <ToolLink id="block-timestamp-converter" locale="de">
              Block-Timestamp-Konverter
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Mock-Daten, die nicht passen.</strong> <C>vm.mockCall</C> vergleicht die
            Calldata, bau sie also mit <C>abi.encodeWithSelector</C> oder prüf den Selector mit dem{" "}
            <ToolLink id="function-selector" locale="de">Function-Selector-Rechner</ToolLink>. Rohe
            Argumente kannst du mit dem{" "}
            <ToolLink id="abi-encoder" locale="de">ABI-Encoder</ToolLink> erzeugen.
          </Item>
          <Item>
            <strong>deal auf einen Token.</strong> <C>vm.deal(address, uint256)</C> setzt nur ETH.
            Für ERC-20-Guthaben hat forge-std einen eigenen Helfer{" "}
            <C>deal(token, to, amount)</C>.
          </Item>
        </List>
      </Section>

      <Section title="Datenschutz">
        <P>
          Der Generator besteht aus einer statischen Liste und einem String-Builder, die in deinem
          Browser laufen. Deine Eingaben werden nirgendwohin gesendet, und nichts ruft einen Node
          oder eine Foundry-Instanz auf.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Was ist der Unterschied zwischen vm.prank und vm.startPrank?",
      answer:
        "vm.prank setzt msg.sender nur für den nächsten externen Call. vm.startPrank setzt ihn für jeden Call bis vm.stopPrank. Beide haben einen Overload mit einer zweiten Adresse, der auch tx.origin setzt.",
    },
    {
      question: "Warum kompiliert vm.skip in meinem Test nicht?",
      answer:
        "skip(uint256) ist ein forge-std-Helfer, der von Test geerbt und ohne das Präfix vm. aufgerufen wird. vm.skip ist ein anderer Cheatcode, der ein bool annimmt und den Test als übersprungen markiert. Dasselbe gilt für rewind und hoax, die keine vm.-Versionen haben. Der Generator schreibt alle drei ohne vm.",
    },
    {
      question: "Wie setze ich in Foundry sowohl msg.sender als auch tx.origin?",
      answer:
        "Ruf vm.prank(sender, origin) für einen Call oder vm.startPrank(sender, origin) für mehrere auf. Der Eintrag „vm.prank with origin“ im Generator erzeugt die Version für einen Call.",
    },
    {
      question: "Wie mocke ich einen Call, der ETH sendet?",
      answer:
        "Nutze den Overload mit vier Argumenten vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData). Er passt nur auf Calls mit genau diesem Wert. Der Eintrag „vm.mockCall with value“ im Generator erzeugt ihn.",
    },
    {
      question: "Prüft der Generator meine Argumente?",
      answer:
        "Teilweise. Jedes Feld ist Pflicht, Hex-Adressen bekommen eine Checksumme (und eine falsche Checksumme in gemischter Schreibweise wird abgelehnt), und 0x-Hex für einen bytes-Parameter wird zu einem hex\"...\"-Literal. Andere Werte werden so eingefügt, wie du sie tippst, Variablennamen und Ausdrücke prüft also erst der Compiler.",
    },
  ],
};
