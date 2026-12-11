import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "ABI-Encoder und -Decoder",
  features: [
    "Werte zu ABI-Hex kodieren, dieselben Bytes wie Soliditys abi.encode",
    "ABI-Hex zurück in Werte dekodieren, als JSON angezeigt",
    "Statische und dynamische Typen: address, bool, intN, uintN, bytesN, bytes, string",
    "Arrays, Arrays fester Länge und Tupel, beliebig verschachtelt",
    "Werte als ein JSON-Array, Integer jeder Größe werden exakt gelesen",
    "Optionale Parameternamen in der Typliste",
    "Dekodier-Eingabe wird getrimmt und ein fehlendes 0x-Präfix ergänzt",
    "Fehlermeldungen für ungültige Adressen, Zahlen außerhalb des Bereichs und falsche Längen",
  ],
  body: (
    <>
      <Section title="ABI-Parameter kodieren und dekodieren">
        <P>Die Seite hat zwei unabhängige Bereiche:</P>
        <List>
          <Item>
            <strong>ABI-Parameter kodieren</strong>: Gib die Solidity-Typen in{" "}
            <strong>Typen (durch Komma getrennt)</strong> und die Werte in{" "}
            <strong>Werte (JSON-Array-Format)</strong> ein und klicke dann auf{" "}
            <strong>Kodieren</strong>. Das Ergebnis erscheint unter{" "}
            <strong>Kodierte Daten</strong> mit einem Kopier-Button.
          </Item>
          <Item>
            <strong>ABI-Parameter dekodieren</strong>: Gib die Typen ein, füge den Hex-Wert in{" "}
            <strong>Kodierte Daten (hex)</strong> ein und klicke auf <strong>Dekodieren</strong>.
            Die Werte erscheinen unter <strong>Dekodierte Werte</strong> als JSON.
          </Item>
        </List>
        <P>
          Jeder Bereich hat sein eigenes <strong>Zurücksetzen</strong>. Kodieren und Dekodieren
          laufen in deinem Browser mit viems{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> und{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext>; es
          wird keine Netzwerkanfrage gestellt. Die Ausgabe ist die Standardkodierung nur der
          Parameter, also das, was Soliditys <C>abi.encode</C> zurückgibt. Davor steht kein
          Funktionsselektor, und es ist nicht die gepackte Kodierung von{" "}
          <C>abi.encodePacked</C>.
        </P>
      </Section>

      <Section title="Typen und Werte schreiben">
        <P>
          Typen werden wie in Solidity geschrieben und durch Kommas getrennt. Leerzeichen und
          Parameternamen sind erlaubt (<C>address to, uint256 amount</C> kodiert dasselbe wie{" "}
          <C>address,uint256</C>). Tupel stehen in runden Klammern, etwa <C>(address,uint256)</C>,
          und Arrays nutzen eckige Klammern: <C>uint256[]</C>, <C>bytes32[3]</C>,{" "}
          <C>(address,uint256)[]</C>.
        </P>
        <P>
          Die Werte sind ein JSON-Array mit einem Eintrag pro Typ, in derselben Reihenfolge wie
          die Typen:{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>{" "}
          für <C>address,uint256</C>. Ohne die äußeren Klammern zeigt das Tool{" "}
          <C>Die Werte müssen ein JSON-Array mit einem Eintrag pro Typ sein, zum Beispiel [&quot;0x...&quot;, 1].</C>{" "}
          Strings brauchen doppelte Anführungszeichen; einfache Anführungszeichen sind kein
          gültiges JSON. Ein Array- oder Tupelwert ist selbst ein JSON-Array innerhalb des
          äußeren, ein einzelnes <C>uint256[]</C> schreibst du also als <C>[[1, 2, 3]]</C>.
        </P>
        <Table
          caption="So schreibst du jeden Wert"
          head={["Typ", "Wert", "Hinweise"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "Mit Prüfsumme oder komplett kleingeschrieben. Eine Adresse in gemischter Schreibweise mit falscher Prüfsumme wird abgelehnt."],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "Eine JSON-Zahl, exakt in jeder Größe, oder ein dezimaler oder 0x-Hex-String. Brüche wie 1.5 werden abgelehnt."],
            [<C key="t">bool</C>, <C key="v">true</C>, "true oder false, ohne Anführungszeichen"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "Als UTF-8 kodiert"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "Hex-String beliebiger Länge"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "Hex-String mit genau N Bytes"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "Ein JSON-Array; Arrays fester Länge brauchen genau k Einträge"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "Ein JSON-Array der Komponenten, in Reihenfolge"],
          ]}
        />
        <SubSection title="Große Integer werden exakt gelesen">
          <P>
            Ein einfaches <C>JSON.parse</C> macht aus jeder Zahl ein JavaScript-Double, das nur
            bis 2^53 exakt ist, sodass <C>123456789012345678901</C> stillschweigend zu{" "}
            <C>123456789012345683968</C> würde. Das Tool liest Zahlenliterale selbst und behält
            jede Ziffer: <C>[123456789012345678901]</C> für einen <C>uint256</C> kodiert genau
            diesen Wert, genauso wie das in Anführungszeichen gesetzte{" "}
            <C>[&quot;123456789012345678901&quot;]</C>. Ganze Zahlen in Exponentenschreibweise
            funktionieren ebenfalls (<C>1e18</C> ist 10^18). Eine Zahl mit Nachkommaanteil wird
            abgelehnt statt gerundet: <C>[1.5]</C> zeigt{" "}
            <C>1.5 ist keine ganze Zahl, die in einen ABI-Integer-Typ passt.</C> Für Wei- und
            Token-Beträge liefert dir der{" "}
            <ToolLink id="eth-unit-converter" locale="de">ETH-Einheitenumrechner</ToolLink> den
            Integer zum Einfügen.
          </P>
        </SubSection>
      </Section>

      <Section title="Wie die Kodierung aufgebaut ist">
        <P>
          Die{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            Solidity-ABI-Spezifikation
          </Ext>{" "}
          kodiert jeden Wert in 32-Byte-Wörtern. Statische Typen (<C>address</C>, <C>uintN</C>,{" "}
          <C>bool</C>, <C>bytesN</C> sowie Tupel oder feste Arrays daraus) stehen direkt an
          ihrer Stelle: Zahlen und Adressen links aufgefüllt, <C>bytesN</C> rechts. Typen{" "}
          <C>address,uint256</C> mit den Werten{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>:
        </P>
        <Pre label="Kodierte Daten, in Wörter aufgeteilt">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          Dynamische Typen (<C>string</C>, <C>bytes</C>, <C>T[]</C>) legen im Kopf einen Offset
          ab, der auf den Tail zeigt, wo Länge und Inhalt gespeichert sind. Typen{" "}
          <C>string,uint256</C> mit den Werten <C>[&quot;Hello&quot;, 42]</C>:
        </P>
        <Pre label="Kodierte Daten, in Wörter aufgeteilt">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          Vorzeichenbehaftete Integer nutzen das Zweierkomplement, <C>int256</C> <C>-1</C> sind
          also 32 Bytes <C>ff</C>. Ein negativer Wert für einen <C>uint</C>-Typ ist ein Fehler.
        </P>
      </Section>

      <Section title="Calldata für einen Funktionsaufruf bauen">
        <P>
          Calldata ist der 4-Byte-Funktionsselektor, gefolgt von den kodierten Argumenten, also
          das, was <C>abi.encodeWithSelector</C> und <C>abi.encodeWithSignature</C> zurückgeben.
          Hol dir den Selektor aus dem{" "}
          <ToolLink id="function-selector" locale="de">Funktionsselektor-Rechner</ToolLink>{" "}
          (<C>0xa9059cbb</C> für <C>transfer(address,uint256)</C>) und hänge die kodierten Daten
          aus dem Beispiel oben ohne ihr <C>0x</C> an:
        </P>
        <Pre label="transfer-Calldata">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="Dekodieren: was du einfügst">
        <P>
          Uint- und Int-Werte kommen als Dezimal-Strings zurück, Adressen mit ihrer
          EIP-55-Prüfsumme und Tupel sowie Arrays als verschachtelte JSON-Arrays. Das erste
          Beispiel dekodiert ergibt{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>.
        </P>
        <List>
          <Item>
            <strong>Entferne den Selektor.</strong> Fügst du Calldata samt ihren ersten 4 Bytes
            ein, wird jedes Wort um 4 Bytes verschoben dekodiert, ohne Fehlermeldung: Die Adresse
            oben kommt dann als <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> zurück. Streich
            vorher die 8 Hex-Ziffern nach <C>0x</C>. Dasselbe gilt für Revert-Daten: Nach dem
            Entfernen von <C>0x08c379a0</C> dekodiert die <C>Error(string)</C>-Payload mit dem Typ{" "}
            <C>string</C> zur Meldung.
          </Item>
          <Item>
            <strong>Füg den Hex-Wert so ein, wie du ihn hast.</strong> Leerzeichen und
            Zeilenumbrüche drumherum werden entfernt und ein fehlendes <C>0x</C> wird ergänzt,
            sodass <C>000000...0000</C> genauso dekodiert wie <C>0x000000...0000</C>.
          </Item>
          <Item>
            <strong>Gib genug Daten an.</strong> Zu wenige Bytes für die Typen schlagen fehl, bei{" "}
            <C>uint256</C> und <C>0x1234</C> etwa mit{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C>
          </Item>
          <Item>
            <strong>Dekodieren beweist die Typen nicht.</strong> Beliebige 64 Bytes lassen sich
            als <C>address,uint256</C> dekodieren. Prüf, ob die Werte Sinn ergeben, oder bestätige
            die Signatur mit dem <ToolLink id="method-id-finder" locale="de">Method-ID-Finder</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Kodierfehler">
        <Table
          caption="Häufige Kodierfehler und ihre Ursachen"
          head={["Typen", "Werte", "Meldung (erste Zeile)"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          Die erste Zeile ist eine Anzahl von Werten, die von der Anzahl der Typen abweicht,
          meist ein fehlender Wert. Ungültiges JSON, etwa einfache Anführungszeichen oder ein{" "}
          <C>0x10</C> ohne Anführungszeichen, nennt das Zeichen, an dem das Parsen abgebrochen
          ist: <C>[0x10]</C> ergibt{" "}
          <C>Die Werte sind kein gültiges JSON (Problem bei Zeichen 3). Strings und Adressen
          brauchen doppelte Anführungszeichen.</C> Ein Prüfsummenfehler bei einer Adresse, der
          du vertraust, bedeutet meist, dass sie abgetippt wurde; das{" "}
          <ToolLink id="address-checksum" locale="de">Adress-Prüfsummen-Tool</ToolLink> liefert
          die korrekte Form.
        </P>
      </Section>

      <Section title="Dasselbe im Code">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          In ethers v6 erledigen <C>AbiCoder.defaultAbiCoder().encode(types, values)</C> und{" "}
          <C>.decode(types, data)</C> dasselbe mit einem Array aus Typ-Strings. In Solidity sind
          es <C>abi.encode(to, amount)</C> und <C>abi.decode(data, (address, uint256))</C>. Um
          die kodierten Bytes zu hashen, wie bei <C>keccak256(abi.encode(...))</C>, füg sie im
          Hex-Modus in das <ToolLink id="keccak-hash" locale="de">Keccak-256-Tool</ToolLink> ein.
          Weitere Tools findest du unter den{" "}
          <PageLink href="/?category=web3" locale="de">Web3-Entwicklertools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie gebe ich Werte in den ABI-Encoder ein?",
      answer:
        "Tippe ein JSON-Array mit einem Wert pro Typ, in der Reihenfolge der Typen: Für address,uint256 gibst du [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000] ein. Strings und Adressen brauchen doppelte Anführungszeichen, und Array- und Tupelwerte sind verschachtelte JSON-Arrays. Integer dürfen in jeder Größe ohne Anführungszeichen stehen.",
    },
    {
      question: "Ist das abi.encode oder abi.encodePacked?",
      answer:
        "abi.encode. Jeder Wert belegt mindestens ein 32-Byte-Wort, und dynamische Typen tragen Offsets und Längen. abi.encodePacked hängt Werte ohne Auffüllung aneinander und wird von diesem Tool nicht unterstützt.",
    },
    {
      question: "Warum liefert das Dekodieren von Calldata seltsame Werte?",
      answer:
        "Die Calldata beginnt noch mit dem 4-Byte-Funktionsselektor. Der Decoder liest dann jedes Wort um 4 Bytes verschoben, was Werte wie eine Adresse mit führenden Null-Bytes ergibt, ohne einen Fehler zu melden. Entferne die ersten 8 Hex-Ziffern nach 0x und dekodiere erneut.",
    },
    {
      question: "Werden große Integer exakt kodiert?",
      answer:
        "Ja. Das Tool liest Zahlenliterale selbst, statt JSON.parse zu verwenden, sodass ein 123456789012345678901 ohne Anführungszeichen exakt bleibt, statt zum Double 123456789012345683968 zu werden. Dezimal- oder 0x-Hex-Strings in Anführungszeichen funktionieren ebenfalls. Zahlen mit Nachkommaanteil werden abgelehnt statt gerundet.",
    },
    {
      question: "Wie baue ich Calldata für einen Contract-Aufruf?",
      answer:
        "Kodiere die Argumente hier und setz dann den 4-Byte-Selektor der Funktion vor den kodierten Hex-Wert. Für transfer(address,uint256) lautet der Selektor 0xa9059cbb, den du mit dem Funktionsselektor-Rechner berechnen kannst.",
    },
  ],
};
