import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "EVM-Bytecode-Diff: zwei Contracts vergleichen",
  features: [
    "Zwei eingefügte Bytecodes Byte für Byte vergleichen",
    "Den deployten Code zweier Adressen per eth_getCode über einen beliebigen EVM-RPC abrufen",
    "Ähnlichkeitswert und ein Diff nebeneinander mit übereinstimmenden und abweichenden Abschnitten",
    "Zeigt die Solidity-Metadaten jedes Bytecodes getrennt vom Code an",
  ],
  body: (
    <>
      <Section title="Zwei Bytecodes vergleichen">
        <P>
          Im Modus <strong>Direkter Bytecode</strong> fügst du einen Bytecode in{" "}
          <strong>Bytecode 1 (hex)</strong> und den anderen in <strong>Bytecode 2 (hex)</strong>{" "}
          ein und klickst dann auf <strong>Bytecode vergleichen</strong>. Im Modus{" "}
          <strong>Von RPC abrufen</strong> gibst du stattdessen eine <strong>RPC-URL</strong> und
          zwei Contract-Adressen ein; das Tool liest beide mit <C>eth_getCode</C> am neuesten
          Block, füllt die beiden Bytecode-Felder mit dem Ergebnis und vergleicht sie.
        </P>
        <P>Das Ergebnis besteht aus drei Teilen:</P>
        <List>
          <Item>
            dem <strong>Ähnlichkeitswert</strong>, mit <strong>Bytecodes sind identisch</strong>{" "}
            bei 100 % oder andernfalls der Anzahl abweichender Abschnitte;
          </Item>
          <Item>
            dem <strong>Metadaten-Hash</strong> jeder Seite, wenn das Tool am Ende
            Solidity-Metadaten findet;
          </Item>
          <Item>
            der <strong>Diff-Ansicht</strong>, die den Code als abwechselnde Abschnitte aus
            übereinstimmenden Bytes (grün) und abweichenden Bytes (rot) auflistet, gefolgt von
            den beiden Metadatenblöcken (gelb).
          </Item>
        </List>
        <P>
          Der direkte Modus läuft komplett in deinem Browser und sendet nichts. Der Abrufmodus
          sendet zwei <C>eth_getCode</C>-Anfragen von deinem Browser an die eingegebene RPC-URL,
          dieser Anbieter sieht also beide Adressen. Das Feld hat keinen Standardwert; füge die
          RPC-URL der Chain ein, auf der die Contracts liegen.
        </P>
      </Section>

      <Section title="Wie der Wert berechnet wird">
        <P>
          Beide Eingaben werden kleingeschrieben und verlieren ihr <C>0x</C>. Endet eine Eingabe
          mit einem Solidity-Metadaten-Trailer, schneidet das Tool ihn ab (mehr dazu unten) und
          vergleicht nur den Code davor. Dann geht es beide Codes Byte für Byte nach Position
          durch: Ein Byte zählt nur als Übereinstimmung, wenn der andere Bytecode am selben
          Offset dasselbe Byte hat. Der Wert ist die Zahl der übereinstimmenden Bytes geteilt
          durch die Länge des längeren Codes.
        </P>
        <Table
          caption="Werte für kleine Beispiel-Bytecodes"
          head={["Änderung zwischen den beiden Eingaben", "Ergebnis"]}
          rows={[
            ["Gleicher Code, anderer Metadaten-Hash", "100%, Bytecodes sind identisch"],
            ["Ein Byte in 21 Bytes Code geändert", "95.24%, 1 Unterschied erkannt"],
            ["Ein Byte nahe dem Ende desselben Codes eingefügt", "72.73%, 1 Unterschied erkannt"],
            [<><C>0x</C> auf beiden Seiten (kein Code)</>, "0%, 0 Unterschiede erkannt"],
          ]}
        />
        <P>
          Der Vergleich erfolgt nach Position, nicht per Alignment. Ein eingefügtes oder
          entferntes Byte verschiebt alles danach, und der Rest des Codes erscheint als
          abweichend, auch wenn er gleich ist. Ein niedriger Wert heißt daher „nicht identisch“,
          nicht „größtenteils neu geschrieben“. Die Zahl der Unterschiede ist die Anzahl der
          roten Abschnitte, nicht die Anzahl der Bytes.
        </P>
      </Section>

      <Section title="Solidity-Metadaten und warum identischer Quellcode abweichen kann">
        <P>
          Der Solidity-Compiler hängt an den Runtime-Code eine CBOR-kodierte Map an, gefolgt von
          ihrer Länge in zwei Bytes. Mit Standardeinstellungen enthält sie einen IPFS-Hash der
          Metadatendatei des Contracts und die Compilerversion, und die Länge ist{" "}
          <C>0x0033</C> (51 Bytes). Die{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            Solidity-Doku zu Metadaten
          </Ext>{" "}
          beschreibt den Aufbau, und <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext>{" "}
          definiert CBOR:
        </P>
        <Pre label="Standard-Metadaten-Trailer von Solidity">{metadataExample}</Pre>
        <P>
          Die Metadatendatei enthält Quellcode-Hashes und Einstellungen, daher ändert ein
          geänderter Kommentar, Dateipfad oder eine Compiler-Einstellung den Hash, während der
          ausführbare Code gleich bleibt. Deshalb meldet das Tool zwei Builds, die sich nur dort
          unterscheiden, als identisch und zeigt die beiden Hashes getrennt an. Sourcify nennt
          das einen{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">Partial Match</Ext>.
        </P>
        <P>Weitere Gründe, warum zwei Deployments desselben Quellcodes unterschiedlichen Code haben:</P>
        <List>
          <Item>
            <strong>Immutables.</strong> Werte, die im Konstruktor <C>immutable</C>-Variablen
            zugewiesen werden, werden in den Runtime-Code geschrieben, daher unterscheiden sich
            zwei Deployments mit unterschiedlichen Konstruktorargumenten an diesen Offsets.
          </Item>
          <Item>
            <strong>Compilerversion und Einstellungen.</strong> Eine andere solc-Version,
            Optimizer-Einstellung oder <C>viaIR</C> erzeugt anderen Code.
          </Item>
          <Item>
            <strong>Gelinkte Bibliotheken.</strong> Bibliotheksadressen sind Teil des Codes.
          </Item>
        </List>
        <P>
          Konstruktorargumente gehören nicht zum Runtime-Code, den <C>eth_getCode</C>{" "}
          zurückgibt. Sie werden in der Deployment-Transaktion an den Creation-Code angehängt.
        </P>
      </Section>

      <Section title="Wie die Metadaten gefunden werden">
        <P>
          Das Tool liest die letzten zwei Bytes jeder Eingabe als Länge des CBOR-Blobs davor und
          schneidet so viele Bytes plus die zwei Längenbytes ab. Das tut es nur, wenn der Blob in
          die Eingabe passt und wie Soliditys Metadaten beginnt: ein CBOR-Map-Header von{" "}
          <C>a1</C> bis <C>a5</C>, gefolgt von einem Text-Key wie <C>ipfs</C>, <C>bzzr0</C> oder{" "}
          <C>solc</C>. Weil sich die Schnittposition aus der Länge ergibt, bleibt ein{" "}
          <C>a264</C>, das zufällig mitten im Code vorkommt, Code, und eine Änderung danach wird
          bewertet: In diesem Fall meldet das Tool für den 24-Byte-Beispielcode{" "}
          <strong>95.83%</strong> und <strong>1 Unterschied erkannt</strong>.
        </P>
        <List>
          <Item>
            Ein Standard-Trailer von Solidity erscheint als 102 Hex-Zeichen, die mit{" "}
            <C>a2646970667358</C> beginnen.
          </Item>
          <Item>
            Mit <C>bytecodeHash: &quot;none&quot;</C> enthält der Trailer nur die Compilerversion
            und endet auf <C>000a</C>; auch er wird erkannt und erscheint als{" "}
            <C>a164736f6c6343</C> plus die 3-Byte-Version.
          </Item>
          <Item>
            Zeigen die letzten zwei Bytes nicht auf eine solche Map, wird nichts abgeschnitten,
            und die gesamte Eingabe wird als Code verglichen. Das betrifft Vyper, ohne Metadaten
            kompilierte Contracts und Creation-Code mit angehängten Konstruktorargumenten.
          </Item>
          <Item>
            Die Eingabe wird nicht als Hex validiert. Leerzeichen oder Zeilenumbrüche darin
            werden verglichen, als wären es Bytes.
          </Item>
        </List>
        <P>
          Für eine strikte Antwort vergleichst du die vollständigen Hex-Strings oder ihre Hashes.
          Mit Foundry gibt <C>cast code $ADDRESS --rpc-url $RPC_URL</C> den deployten Code einer
          Adresse aus, und das <ToolLink id="keccak-hash" locale="de">Keccak-256-Tool</ToolLink>{" "}
          im Hex-Modus macht aus jedem einen 32-Byte-Hash, den du mit bloßem Auge vergleichen
          kannst.
        </P>
      </Section>

      <Section title="Typische Anwendungsfälle">
        <List>
          <Item>
            Vor und nach einem Proxy-Upgrade findest du beide Implementierungen mit dem{" "}
            <ToolLink id="proxy-implementation-checker" locale="de">Proxy-Implementation-Checker</ToolLink>{" "}
            und rufst sie dann hier ab und vergleichst sie.
          </Item>
          <Item>
            Prüfen, ob derselbe Contract auf zwei Chains deployt wurde (ruf jede Adresse mit dem
            RPC ihrer eigenen Chain ab und füge die Ergebnisse im direkten Modus ein).
          </Item>
          <Item>
            Einen lokalen Build mit dem deployten Code vergleichen, mit{" "}
            <C>deployedBytecode</C> aus dem Artefakt statt dem Creation-Code.
          </Item>
        </List>
        <P>
          Wie nah ein Build am Deployment-Limit von 24 KB liegt, siehst du mit dem{" "}
          <ToolLink id="contract-size-calculator" locale="de">Contract-Größen-Rechner</ToolLink>. Ein
          abweichender 4-Byte-Wert im Dispatcher ist oft ein Funktionsselektor; schlag ihn mit
          dem <ToolLink id="function-selector" locale="de">Funktionsselektor-Tool</ToolLink> nach.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Warum erzeugt derselbe Solidity-Quellcode unterschiedlichen Bytecode?",
      answer:
        "Der Compiler hängt einen Metadaten-Hash an, der sich mit Kommentaren, Dateipfaden und Einstellungen ändert. Auch im Konstruktor gesetzte Immutable-Werte, Adressen gelinkter Bibliotheken, die Compilerversion und Optimizer-Einstellungen verändern den deployten Code.",
    },
    {
      question: "Ignoriert der Bytecode-Differ Metadaten?",
      answer:
        "Ja, wenn er sie findet. Das Tool liest die CBOR-Länge aus den letzten 2 Bytes, prüft, ob die Bytes davor mit einer Solidity-Metadaten-Map beginnen, und zeigt diesen Trailer dann als Metadaten an und lässt ihn beim Ähnlichkeitswert außen vor. Ohne erkennbaren Trailer wird die gesamte Eingabe als Code verglichen.",
    },
    {
      question: "Warum ist der Ähnlichkeitswert bei einer kleinen Änderung so niedrig?",
      answer:
        "Bytes werden nach Position verglichen. Ein einzelnes eingefügtes oder entferntes Byte verschiebt alles danach, sodass der Rest des Codes nicht mehr übereinander liegt, selbst wenn er unverändert ist.",
    },
    {
      question: "Sendet dieses Tool meinen Bytecode irgendwohin?",
      answer:
        "Der Modus Direkter Bytecode läuft komplett in deinem Browser. Der Modus Von RPC abrufen sendet eth_getCode-Anfragen für die beiden Adressen von deinem Browser an die eingegebene RPC-URL.",
    },
  ],
};
