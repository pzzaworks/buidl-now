import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Meaning of each panic code as the tool shows it in German
// (toolUI.revert-reason-decoder.panicDescriptions in the de catalog).
const panicMeanings: Record<number, string> = {
  0x00: "Generischer, vom Compiler eingefügter Panic",
  0x01: "assert mit einer falschen Bedingung aufgerufen",
  0x11: "Arithmetischer Überlauf oder Unterlauf außerhalb eines unchecked-Blocks",
  0x12: "Division oder Modulo durch null",
  0x21: "Konvertierung eines zu großen oder negativen Werts in einen Enum-Typ",
  0x22: "Zugriff auf ein falsch kodiertes Storage-Byte-Array",
  0x31: ".pop() auf einem leeren Array",
  0x32: "Index für Array, bytesN oder Array-Slice außerhalb des gültigen Bereichs oder negativ",
  0x41: "Zu viel Speicher allokiert oder zu großes Array",
  0x51: "Aufruf einer mit null initialisierten Variablen vom Typ interne Funktion",
};

// Usual cause and fix for each panic code. The codes come from the tool's own
// list (panicCodes, copied from the Solidity docs), so the table and the decoder
// cannot drift apart; src/lib/__tests__/revert-reason-guide.test.ts checks that
// list against the docs.
const panicFixes: Record<number, string> = {
  0x00: "Selten. Der Compiler hat eine Prüfung eingefügt, für die es keinen spezifischeren Code gibt; prüfe die Compiler-Version und ihre Liste bekannter Bugs.",
  0x01: "Eine Invariante, die du per assert zugesichert hast, ist verletzt. Finde das assert und den Zustand oder die Eingabe, die es verletzt; validiere Nutzereingaben stattdessen mit require oder einem Custom Error.",
  0x11: "Eine Subtraktion ist unter null gefallen oder eine Summe hat das Maximum des Typs überschritten, etwa ein Guthaben minus einen größeren Betrag oder ein uint8-Zähler über 255. Prüfe die Beträge und revertiere vor der Rechnung mit einem klaren Fehler.",
  0x12: "Ein Divisor wie ein Total Supply, ein Preis oder eine Anzahl von Anteilen ist null. Sichere den Nenner vor dem Teilen ab.",
  0x21: "Eine Ganzzahl außerhalb des Wertebereichs des Enums wurde in das Enum umgewandelt. Validiere den Wert vor der Umwandlung.",
  0x22: "Storage wurde außerhalb von normalem Solidity-Code beschrieben, zum Beispiel durch Inline-Assembly oder eine Kollision im Storage-Layout.",
  0x31: "pop() wurde auf einem leeren Array aufgerufen. Prüfe zuerst die Länge.",
  0x32: "Ein Index liegt hinter dem Ende eines Arrays, oft eine um eins verschobene Schleifengrenze oder ein Index aus der Eingabe. Prüfe i < array.length.",
  0x41: "Ein Array wurde anhand einer Eingabe dimensioniert, etwa new uint256[](n) mit einem riesigen n. Begrenze die Größe.",
  0x51: "Ein interner Funktionszeiger wurde aufgerufen, bevor er zugewiesen wurde. Weise ihn vor dem Aufruf zu.",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code] ?? description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Revert-Reason-Decoder",
  features: [
    "Revert-Meldungen von Error(string) dekodieren, auch mit Nicht-ASCII-Text",
    "Solidity-Panic(uint256)-Codes wie 0x11 (Überlauf) benennen",
    "Custom Errors und ihre Argumente anhand eingefügter Signaturen oder einer JSON-ABI dekodieren",
    "Leere Revert-Daten melden",
    "Einen fehlgeschlagenen Transaktions-Hash per eth_call über deine eigene RPC URL erneut ausführen",
    "Selector und rohe Revert-Daten anzeigen",
  ],
  body: (
    <>
      <Section title="Revert-Daten oder eine fehlgeschlagene Transaktion dekodieren">
        <P>Der Decoder hat zwei Modi:</P>
        <List ordered>
          <Item>
            <strong>Revert-Daten (Hex)</strong>: Füge den Hex-Wert ein, den du von einem
            fehlgeschlagenen <C>eth_call</C>, einem Wallet-Fehler oder einem Testlauf bekommen hast,
            und klicke auf <strong>Revert-Daten dekodieren</strong>. Leerzeichen und Zeilenumbrüche
            werden ignoriert. Das Dekodieren passiert in deinem Browser ohne Netzwerkanfrage.
          </Item>
          <Item>
            <strong>Transaktions-Hash</strong>: Füge den Hash einer fehlgeschlagenen Transaktion und
            eine RPC URL für ihre Chain ein und klicke dann auf{" "}
            <strong>Abrufen &amp; Dekodieren</strong>. Dein Browser ruft{" "}
            <C>eth_getTransactionReceipt</C> und danach <C>eth_getTransactionByHash</C> auf und führt
            die Transaktion mit <C>eth_call</C> erneut aus, um ihre Revert-Daten zu bekommen. Diese
            Anfragen gehen direkt von deinem Browser an die RPC URL, die du eingegeben hast, dieser
            Anbieter sieht also den Hash.
          </Item>
        </List>
        <P>
          Das Ergebnis nennt den Fehler und seinen Selector: die Nachricht eines{" "}
          <C>Error(string)</C>, Code und Bedeutung eines <C>Panic(uint256)</C> oder einen Custom
          Error. Das optionale Feld <strong>Error-Signaturen oder ABI</strong> nimmt
          Custom-Error-Signaturen entgegen, eine pro Zeile (
          <C>error InsufficientBalance(uint256 available, uint256 required)</C>), oder eine
          JSON-ABI bzw. ein Build-Artefakt von Foundry/Hardhat, und dekodiert Custom Errors mit
          ihren Argumenten. Leere Revert-Daten werden als Revert ohne Grund gemeldet. Weitere
          Contract-Tools findest du in der Kategorie{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Tools</PageLink>.
        </P>
      </Section>

      <Section title="Wie Revert-Daten aufgebaut sind">
        <P>
          Revert-Daten haben dasselbe Layout wie Calldata: Die ersten 4 Byte sind ein Selector, die
          ersten 4 Byte des keccak256-Hashs der Fehlersignatur, und der Rest sind die
          ABI-kodierten Argumente. Das hier ist{" "}
          <C>revert(&quot;Not enough Ether provided.&quot;)</C>, das Beispiel aus der{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            Solidity-Dokumentation
          </Ext>
          , zerlegt in seine Teile:
        </P>
        <Pre label="Revert-Daten von Error(string)">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          Füge es in das Tool ein, und die Nachricht kommt als{" "}
          <C>Not enough Ether provided.</C> zurück. Der Decoder liest das Längenfeld, daher kommen
          auch Nicht-ASCII-Nachrichten unversehrt an.
        </P>
        <SubSection title={'0x08c379a0: Error(string) aus require und revert("...")'}>
          <P>
            <C>0x08c379a0</C> ist <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>. Solidity
            gibt ihn bei <C>require(condition, &quot;message&quot;)</C> und{" "}
            <C>revert(&quot;message&quot;)</C> zurück. Siehst du diesen Selector, ist der Grund ein
            einfacher String, den der Autor des Contracts geschrieben hat.
          </P>
        </SubSection>
        <SubSection title="0x4e487b71: Panic(uint256) aus assert und geprüfter Arithmetik">
          <P>
            <C>0x4e487b71</C> ist <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>. Der
            Compiler fügt ihn bei fehlgeschlagenen <C>assert</C>-Aufrufen und Laufzeitprüfungen wie
            Überlauf, Division durch null und Indizes außerhalb des Bereichs ein. Das einzige
            Argument ist ein Code. Ein Überlauf sieht so aus und wird zu Code <C>0x11</C>{" "}
            dekodiert:
          </P>
          <Pre label="Revert-Daten von Panic(uint256)">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="Jeder andere Selector: ein Custom Error">
          <P>
            Seit Solidity 0.8.4 können Contracts Fehler wie{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> deklarieren und{" "}
            <C>revert InsufficientBalance(100, 250)</C> ausführen. Die Daten beginnen mit dem
            eigenen Selector dieses Fehlers. Leere Daten (<C>0x</C>) bedeuten ein nacktes{" "}
            <C>revert()</C>, ein <C>require(condition)</C> ohne Nachricht oder einen Fehlschlag, der
            überhaupt keine Daten zurückgibt.
          </P>
        </SubSection>
      </Section>

      <Section title="Solidity-Panic-Codes">
        <P>
          Die vollständige Liste aus der Solidity-Dokumentation, dieselbe Liste, die der Decoder
          verwendet, mit der üblichen Ursache und Lösung:
        </P>
        <Table
          caption="Solidity-Codes für Panic(uint256)"
          head={["Code", "Bedeutung", "Übliche Ursache und Lösung"]}
          rows={panicRows}
        />
        <P>
          Seit Solidity 0.8.0 wird Arithmetik standardmäßig geprüft, daher ist <C>0x11</C> der
          Panic, dem du am häufigsten begegnest. Vor 0.8.0 nutzte ein fehlgeschlagenes{" "}
          <C>assert</C> stattdessen den Invalid-Opcode, der das gesamte restliche Gas verbrennt und
          keine Daten zurückgibt.
        </P>
      </Section>

      <Section title="Custom Errors dekodieren">
        <P>
          Der Selector eines Custom Errors sind die ersten 4 Byte des keccak256-Hashs seiner
          kanonischen Signatur: Name und Parametertypen, ohne Namen oder Leerzeichen. Für{" "}
          <C>InsufficientBalance(uint256,uint256)</C> ist das <C>0xcf479181</C>, und der Revert
          für <C>InsufficientBalance(100, 250)</C> lautet:
        </P>
        <Pre label="Revert-Daten eines Custom Errors">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          Ohne Signatur kann das Tool nur „Custom Error“ und den Selector <C>0xcf479181</C>{" "}
          melden; es fragt keine Signaturdatenbank ab. Füge{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C> oder die ABI des
          Contracts in das optionale Feld ein, und dieselben Daten werden zu{" "}
          <C>InsufficientBalance</C> mit <C>available: 100</C> und <C>required: 250</C> dekodiert.
        </P>
        <P>Wenn du die ABI nicht hast:</P>
        <List>
          <Item>
            Sieh dir den verifizierten Quellcode des Contracts in einem Block-Explorer an und
            kopiere die Fehlerdeklarationen.
          </Item>
          <Item>
            Rate eine Signatur und{" "}
            <ToolLink id="function-selector" locale="de">berechne den Selector des Custom Errors</ToolLink>
            , um zu bestätigen, dass er passt. Die Formel für den Selector ist dieselbe wie bei
            Funktionen.
          </Item>
          <Item>
            <ToolLink id="method-id-finder" locale="de">Suche einen 4-Byte-Selector</ToolLink> in
            einer öffentlichen Signaturdatenbank. Ein Treffer ist nicht garantiert, und 4 Byte
            können kollidieren, also bestätige das Ergebnis.
          </Item>
          <Item>
            Sobald du die Parametertypen kennst, kannst du auch{" "}
            <ToolLink id="abi-encoder" locale="de">die Fehlerargumente ABI-dekodieren</ToolLink>:
            Lass die ersten 4 Byte weg und dekodiere den Rest.
          </Item>
        </List>
      </Section>

      <Section title="Den Revert-Grund aus einem Transaktions-Hash holen">
        <P>
          Eine geminte Transaktion behält ihre Revert-Daten nicht: Der Receipt hält nur{" "}
          <C>status: 0x0</C> fest. Um den Grund zurückzugewinnen, führt das Tool die Transaktion mit{" "}
          <C>eth_call</C> erneut aus, mit ihren Werten für <C>from</C>, <C>to</C>, Input, Value
          und Gas, auf dem Zustand des Blocks vor dem, in dem sie gemint wurde, und dekodiert den
          Fehler, den der Node zurückgibt. Das Ergebnis zeigt, welcher Block-Zustand verwendet
          wurde. Eine Transaktion, die erfolgreich war, wird auch so gemeldet.
        </P>
        <P>Eine Wiederholung ist eine Simulation und kann daher vom tatsächlichen Ablauf abweichen:</P>
        <List>
          <Item>
            Sie läuft vor jeder Transaktion desselben Blocks. Hat eine frühere Transaktion in
            diesem Block den Fehlschlag verursacht (ein Preis hat sich bewegt, eine Nonce wurde
            verbraucht, ein Guthaben wurde ausgegeben), kann die Wiederholung erfolgreich sein. Das
            Tool meldet dann, dass die Wiederholung nicht revertiert hat.
          </Item>
          <Item>
            Manche Anbieter geben bei <C>eth_call</C> keine Fehlerdaten zurück, nur „execution
            reverted“. Das Tool zeigt die Meldung des Anbieters.
          </Item>
          <Item>
            Alte Blöcke brauchen einen Archive-Node. Viele RPC-Endpunkte halten nur den aktuellen
            Zustand vor und lehnen Aufrufe auf älteren Blocknummern ab.
          </Item>
          <Item>
            Eine Transaktion, der das Gas ausgegangen ist, schlägt ohne Revert-Daten fehl, es gibt
            also nichts zu dekodieren.
          </Item>
        </List>
        <P>
          Wenn die Wiederholung den Fehlschlag nicht reproduziert, ist ein Trace der echten
          Ausführung zuverlässiger:{" "}
          <ToolLink id="trace-visualizer" locale="de">Trace die fehlgeschlagene Transaktion</ToolLink>{" "}
          mit <C>debug_traceTransaction</C>, um zu sehen, welcher interne Aufruf revertiert hat.
          Wenn du die rohe signierte Transaktion hast, kannst du auch{" "}
          <ToolLink id="transaction-decoder" locale="de">die rohe Transaktion dekodieren</ToolLink>
          , um ihre Felder zu prüfen.
        </P>
      </Section>

      <Section title="Revert-Daten im Code holen">
        <P>
          In <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext> simulierst du den
          Aufruf und gehst die Fehlerkette bis zum <C>ContractFunctionRevertedError</C> durch. Leg
          deine Custom Errors in die ABI, und viem dekodiert sie; <C>Error(string)</C> und{" "}
          <C>Panic(uint256)</C> werden verstanden, ohne dass sie aufgeführt sein müssen.
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          In <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext> wirft ein
          fehlgeschlagener Aufruf einen <C>CallExceptionError</C>: Prüfe ihn mit{" "}
          <C>isCallException(err)</C> und lies dann <C>err.data</C> (die rohen Revert-Daten),{" "}
          <C>err.reason</C> und <C>err.revert</C> (Name, Signatur und Argumente, wenn ethers ihn
          dekodieren konnte). Für deine eigenen Fehler gibt{" "}
          <C>contract.interface.parseError(err.data)</C> eine <C>ErrorDescription</C> zurück oder{" "}
          <C>null</C>, wenn kein Fehler in der ABI passt.
        </P>
        <P>
          Mit <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> dekodiert{" "}
          <C>cast decode-error</C> Fehlerdaten; übergib die Signatur mit <C>--sig</C>, sonst
          versucht es einen lokalen Cache und eine öffentliche Signaturdatenbank.{" "}
          <C>cast run</C> führt eine geminte Transaktion lokal erneut aus und gibt ihren Trace aus:
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie dekodiere ich einen Revert-Grund aus Fehlerdaten?",
      answer:
        "Sieh dir die ersten 4 Byte an. 0x08c379a0 ist Error(string), und der Rest ist eine ABI-kodierte Nachricht; 0x4e487b71 ist Panic(uint256) mit einem Code; alles andere ist ein Custom Error, der seine Signatur oder ABI braucht. Füge den Hex-Wert in den Decoder oben ein, um die Nachricht, die Bedeutung des Panics oder den dekodierten Custom Error zu bekommen.",
    },
    {
      question: "Was bedeutet 0x08c379a0?",
      answer:
        "Es ist der Selector von Error(string), die ersten 4 Byte von keccak256(\"Error(string)\"). Solidity gibt ihn bei require(condition, \"message\") und revert(\"message\") zurück, gefolgt von der ABI-kodierten Nachricht: einem Offset, einer Länge und den UTF-8-Bytes.",
    },
    {
      question: "Was ist der Panic-Code 0x11 in Solidity?",
      answer:
        "Panic(0x11) bedeutet, dass eine arithmetische Operation außerhalb eines unchecked-Blocks über- oder untergelaufen ist, zum Beispiel beim Abziehen eines größeren Betrags von einem Guthaben. Seit Solidity 0.8.0 wird Arithmetik standardmäßig geprüft, daher revertiert die Transaktion, statt überzulaufen. Prüfe die beteiligten Werte und revertiere vor der Rechnung mit einem klaren Fehler.",
    },
    {
      question: "Wie bekomme ich den Revert-Grund einer fehlgeschlagenen Transaktion?",
      answer:
        "Receipts speichern keine Revert-Daten, daher muss die Transaktion erneut ausgeführt werden. Füge den Hash und eine RPC URL in den Transaktionsmodus des Decoders ein: Er führt den Aufruf mit eth_call auf dem Zustand des vorherigen Blocks erneut aus und dekodiert das Ergebnis. Hing der Fehlschlag von früheren Transaktionen im selben Block ab, nutze stattdessen einen Trace (debug_traceTransaction oder cast run).",
    },
    {
      question: "Wie dekodiere ich einen Custom Error in Solidity?",
      answer:
        "Du brauchst die Signatur des Fehlers. Füge sie, zum Beispiel error InsufficientBalance(uint256 available, uint256 required), oder die ABI des Contracts in das optionale Feld ein, und der Decoder zeigt den Namen des Fehlers und seine Argumente. Ohne sie bekommst du nur den 4-Byte-Selector, den du in einer Signaturdatenbank nachschlagen oder mit dem verifizierten Quellcode abgleichen kannst.",
    },
    {
      question: "Warum zeigt „execution reverted“ keinen Grund?",
      answer:
        "Der Contract hat möglicherweise ohne Daten revertiert: revert(), require(condition) ohne Nachricht, ein Out-of-Gas-Fehlschlag oder ein Invalid-Opcode bei alten Compilern. Manche RPC-Anbieter verwerfen auch die Fehlerdaten in eth_call-Antworten. Probiere einen anderen Anbieter oder trace die Transaktion, um zu sehen, welcher Aufruf fehlgeschlagen ist.",
    },
  ],
};
