import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "Ein Ether"],
  ["0.01", "10000000", "10000000000000000", "Eine kleine Überweisung"],
  ["0.00000002", "20", "20000000000", "Ein Gaspreis von 20 Gwei"],
  ["0.000021", "21000", "21000000000000", "21.000 Gas zu 1 Gwei, die Gebühr einer einfachen Überweisung"],
  ["0.000000000000000001", "0.000000001", "1", "Der kleinste Betrag, den es gibt"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "ETH-Einheiten-Konverter: Wei, Gwei und Ether",
  features: [
    "Beim Tippen in beide Richtungen zwischen Wei, Gwei und ETH umrechnen",
    "Exakte Ganzzahl-Arithmetik mit bigint-Werten, ohne Gleitkomma-Rundung",
    "Strenge Eingabe: ungültige Werte und Bruchteile unter einem Wei zeigen einen Fehler",
    "Keine Obergrenze, bis zum uint256-Maximum und darüber hinaus",
    "Kopier-Button an jedem Feld und ein Zurücksetzen-Button",
  ],
  body: (
    <>
      <Section title="Wei, Gwei und ETH umrechnen">
        <P>
          Der Konverter hat drei Felder: <strong>Wei</strong>, <strong>Gwei (Shannon)</strong> und{" "}
          <strong>ETH (Ether)</strong>. Tippe einen Betrag in eines davon, und die anderen beiden
          aktualisieren sich bei jedem Tastendruck; einen Umrechnen-Button gibt es nicht. Jedes
          Feld hat einen Kopier-Button, und <strong>Zurücksetzen</strong> setzt alle drei auf{" "}
          <C>0</C> zurück. Ein Feld zu leeren, bewirkt dasselbe.
        </P>
        <P>
          Die Berechnung nutzt <C>parseUnits</C> von viem mit 18 und 9 Dezimalstellen (was{" "}
          <C>parseEther</C> und <C>parseGwei</C> tun) sowie <C>formatEther</C> und{" "}
          <C>formatGwei</C>, die mit <C>bigint</C>-Ganzzahlen in Wei arbeiten. Die Eingabe wird
          vorher geprüft, viem muss also nie runden. Die Ergebnisse sind bei jeder Größe exakt und
          bekommen nie Gleitkomma-Rauschen ab. Alles läuft in deinem Browser ohne Netzwerkanfrage.
        </P>
      </Section>

      <Section title="Ethereum-Einheiten">
        <P>
          Wei ist die kleinste Einheit von Ether und die einzige, die das Protokoll kennt:
          Guthaben, Werte und Gebühren werden als ganze Zahlen in Wei gespeichert. Gwei und Ether
          sind Anzeigeeinheiten, auf{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          als Zehnerpotenzen definiert:
        </P>
        <Table
          head={["Einheit", "In Wei", "In ETH", "Typische Verwendung"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "Rohwerte in Transaktionen, Contracts und RPC-Antworten"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "Gaspreise und Gebühren"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "Guthaben und Beträge, die Menschen angezeigt werden"],
          ]}
        />
        <P>
          Es gibt auch ältere Namen wie Szabo (10^12 Wei) und Finney (10^15 Wei), aber sie werden
          heute kaum noch verwendet, und das Tool bietet nur die drei Einheiten oben an.
        </P>
        <SubSection title="Gängige Umrechnungen">
          <P>Tippe einen beliebigen Wert aus einer Spalte ein, und das Tool füllt die anderen beiden aus:</P>
          <Table head={["ETH", "Gwei", "Wei", "Was es ist"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="Was die Felder akzeptieren">
        <List>
          <Item>
            <strong>Einfache, nicht negative Dezimalzahlen.</strong> Die Felder ETH und Gwei
            nehmen Ziffern und höchstens einen Punkt an, auch unvollständige Eingaben wie{" "}
            <C>1.</C> oder <C>.5</C> während des Tippens. Das Feld Wei nimmt nur Ziffern an, weil
            es nichts Kleineres als ein Wei gibt.
          </Item>
          <Item>
            <strong>Ungültige Eingaben zeigen einen Fehler.</strong> Wissenschaftliche Notation (
            <C>1e18</C>), Tausendertrennzeichen oder ein Dezimalkomma (<C>1,5</C>), ein Minuszeichen
            (<C>-0.5</C>) oder ein führendes Leerzeichen lassen deinen Text im Feld stehen,
            markieren ihn als ungültig und zeigen darunter{" "}
            <C>Gib eine nicht negative Dezimalzahl nur mit Ziffern und höchstens einem Punkt ein.</C>{" "}
            Die anderen beiden Felder werden geleert, bis der Wert wieder gültig ist. Im Feld Wei
            zeigen ein Punkt, ein Vorzeichen oder <C>0x</C>-Hex{" "}
            <C>Wei muss eine nicht negative ganze Zahl nur aus Ziffern sein.</C> Um einen Hex-Wert
            aus einer RPC-Antwort umzurechnen, wandle ihn vorher mit dem{" "}
            <ToolLink id="number-base" locale="de">Zahlenbasis-Konverter</ToolLink> in eine
            Dezimalzahl um.
          </Item>
          <Item>
            <strong>Zu viele Nachkommastellen sind ein Fehler und werden nicht gerundet.</strong>{" "}
            ETH hat 18 Nachkommastellen und Gwei 9, und nichts Kleineres als ein Wei existiert.
            Tippst du <C>0.0000000000000000015</C> ETH (19 Stellen), zeigt das Tool statt eines
            Ergebnisses{" "}
            <C>Zu viele Nachkommastellen: ETH hat höchstens 18. Kleinere Beträge lassen sich nicht in Wei ausdrücken.</C>
            ; <C>0.0000000005</C> Gwei zeigt dieselbe Meldung für Gwei mit einem Maximum von 9.{" "}
            <C>parseEther</C> und <C>parseGwei</C> von viem würden diese stillschweigend auf 2 Wei
            und 1 Wei runden. Nullen am Ende zählen nicht: <C>1.0000000000</C> Gwei sind{" "}
            <C>1000000000</C> Wei.
          </Item>
          <Item>
            <strong>Keine Obergrenze.</strong> Der größte <C>uint256</C>, 2^256 - 1 Wei, wird zu{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH
            umgerechnet, ohne eine Ziffer zu verlieren.
          </Item>
        </List>
      </Section>

      <Section title="Warum Wei-Berechnungen Ganzzahlen brauchen, keine Floats">
        <P>
          Eine JavaScript-<C>number</C> ist ein 64-Bit-Float. Sie stellt Ganzzahlen nur bis 2^53 -
          1 (<C>9007199254740991</C>) exakt dar, das sind in Wei etwa 0,009 ETH. Darüber gehen
          Ziffern verloren: <C>Number(&quot;1000000000000000001&quot;)</C> ist{" "}
          <C>1000000000000000000</C>. Auch Dezimalbrüche sind nicht exakt, erst zu multiplizieren
          und danach umzuwandeln ergibt also falsche Wei-Beträge:
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          Halte Beträge für Eingabe und Anzeige als Strings und für alles andere als{" "}
          <C>bigint</C> (oder <C>uint256</C> in Solidity). Genau so arbeitet der Konverter, seine
          Ausgabe kannst du also bedenkenlos in eine Transaktion oder einen Test einfügen.
        </P>
      </Section>

      <Section title="Einheiten im Code umrechnen">
        <P>
          Mit <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext>, dieselben
          Umrechnungen, die das Tool macht:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity hat{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            Ether-Einheiten-Suffixe
          </Ext>{" "}
          für Zahlenliterale: <C>1 ether == 1e18</C>, <C>1 gwei == 1e9</C> und <C>1 wei == 1</C>.
          Die Suffixe <C>finney</C> und <C>szabo</C> wurden in Solidity 0.7.0 entfernt. Mit Foundry
          erledigen <C>cast to-wei 0.01 ether</C> und <C>cast from-wei 21000000000000</C> dieselben
          Umrechnungen auf der Kommandozeile.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            ERC-20-Tokens haben eigene Dezimalstellen, oft nicht 18 (USDC verwendet 6). Nutze für
            sie den{" "}
            <ToolLink id="token-decimals-converter" locale="de">
              Token-Dezimalstellen-Konverter
            </ToolLink>
            .
          </Item>
          <Item>
            Um einen Gaspreis in Gwei in eine Gebühr in ETH und USD umzurechnen, nutze den{" "}
            <ToolLink id="gas-estimator" locale="de">Gas-Preis-Schätzer</ToolLink>.
          </Item>
          <Item>
            Um ein Hex-<C>value</C> oder einen <C>gasPrice</C> aus einer Raw-Transaktion zu lesen,
            nutze den <ToolLink id="transaction-decoder" locale="de">Transaktions-Decoder</ToolLink>{" "}
            oder den <ToolLink id="number-base" locale="de">Zahlenbasis-Konverter</ToolLink>.
          </Item>
        </List>
        <P>
          Mehr findest du unter{" "}
          <PageLink href="/?category=web3" locale="de">allen Web3-Entwickler-Tools</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie viele Wei sind ein ETH?",
      answer:
        "Ein ETH sind 10^18 Wei, also 1.000.000.000.000.000.000 Wei. Wei ist die kleinste Einheit von Ether, und alle Beträge on-chain werden als ganze Zahlen in Wei gespeichert.",
    },
    {
      question: "Wie viele Gwei sind ein ETH?",
      answer:
        "Ein ETH sind 10^9 Gwei, also 1.000.000.000 Gwei, und ein Gwei sind 10^9 Wei. Gwei ist die Einheit, in der Gaspreise üblicherweise angegeben werden.",
    },
    {
      question: "Was passiert, wenn ich mehr Nachkommastellen eingebe, als die Einheit erlaubt?",
      answer:
        "Der Konverter zeigt einen Fehler, statt zu runden, denn nichts Kleineres als ein Wei existiert. ETH erlaubt höchstens 18 Nachkommastellen und Gwei höchstens 9, deshalb werden 0.0000000000000000015 ETH oder 0.0000000005 Gwei abgelehnt. parseEther und parseGwei von viem würden sie auf 2 Wei und 1 Wei runden.",
    },
    {
      question: "Kann ich diesen Konverter für ERC-20-Tokens verwenden?",
      answer:
        "Nur für Tokens mit 18 Dezimalstellen, etwa DAI oder WETH. Tokens wie USDC (6 Dezimalstellen) oder WBTC (8 Dezimalstellen) brauchen einen Konverter, bei dem du die Dezimalstellen einstellen kannst, etwa den Token-Dezimalstellen-Konverter.",
    },
  ],
};
