import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["ETH-Transfer (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["ERC20-Transfer (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["DEX-Swap (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["Contract-Interaktion (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Ethereum-Gas-Gebühren-Rechner",
  features: [
    "Transaktionsgebühr in Gwei, ETH und USD aus Gas-Limit, Gas-Preis und ETH-Preis",
    "Vorgegebene Gas-Limits für ETH-Transfers, ERC-20-Transfers, DEX-Swaps, NFT-Transfers und Contract-Aufrufe",
    "Gas-Preis-Vorgaben von 10, 20, 50 und 100 Gwei",
    "Optionales benutzerdefiniertes Gas-Limit",
    "Exakte bigint-Arithmetik, sodass winzige L2-Gebühren nie als null erscheinen",
    "Ergebnisse aktualisieren sich während der Eingabe",
  ],
  body: (
    <>
      <Section title="Transaktionsgebühr schätzen">
        <P>Wähle einen Transaktionstyp, gib einen Gas-Preis und einen ETH-Preis ein und lies das Ergebnis ab:</P>
        <List ordered>
          <Item>
            <strong>Transaktionstyp</strong> legt ein typisches Gas-Limit fest: <strong>ETH-Transfer</strong>{" "}
            21.000, <strong>ERC20-Transfer</strong> 65.000, <strong>NFT-Transfer</strong> 100.000,{" "}
            <strong>DEX-Swap</strong> 150.000 und <strong>Contract-Interaktion</strong> 200.000.
          </Item>
          <Item>
            <strong>Gas-Preis (Gwei)</strong> ist der Preis pro Gas-Einheit. Die Buttons darunter
            setzen <strong>Niedrig</strong> (10), <strong>Mittel</strong> (20), <strong>Hoch</strong> (50)
            oder <strong>Sehr hoch</strong> (100) ein.
          </Item>
          <Item>
            <strong>ETH-Preis (USD)</strong> rechnet die Gebühr in Dollar um.
          </Item>
          <Item>
            <strong>Benutzerdefiniertes Gas-Limit (optional)</strong> ersetzt das vorgegebene Limit,
            wenn du den echten Wert kennst, etwa aus <C>eth_estimateGas</C> oder einer früheren
            Transaktion. Der Platzhalter zeigt die Vorgabe, die ersetzt wird, zum Beispiel{" "}
            <C>Standard: 21,000</C>.
          </Item>
        </List>
        <P>
          <strong>Gas-Limit</strong>, <strong>Gwei gesamt</strong>, <strong>ETH gesamt</strong> und{" "}
          <strong>USD gesamt</strong> aktualisieren sich während der Eingabe. <strong>Zurücksetzen</strong>{" "}
          kehrt zu einem ETH-Transfer bei 20 Gwei und $2.500 ohne benutzerdefiniertes Limit zurück.
        </P>
        <P>
          Das Tool ruft nichts ab. Gas-Preis und ETH-Preis sind Zahlen, die du selbst eingibst, und
          die Startwerte von 20 Gwei und $2.500 sind nur Voreinstellungen, keine aktuellen Netzwerk-
          oder Marktdaten. Die Berechnung läuft in deinem Browser ohne Netzwerkanfrage.
        </P>
      </Section>

      <Section title="So wird die Gebühr berechnet">
        <Pre label="Formel">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="Rechenbeispiele">
          <P>Mit diesen Beispieleingaben zeigt das Tool:</P>
          <Table
            head={["Transaktionstyp", "Gwei", "ETH-Preis", "Gwei gesamt", "ETH gesamt", "USD gesamt"]}
            rows={exampleRows}
          />
          <P>
            Ein einfacher ETH-Transfer bei 20 Gwei kostet 420.000 Gwei bzw. 0,00042 ETH, egal was
            ETH gerade wert ist. Nur die Dollar-Spalte hängt vom eingegebenen ETH-Preis ab.
          </P>
        </SubSection>
      </Section>

      <Section title="Gas-Preis unter EIP-1559">
        <P>
          Seit <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext> legt eine
          Transaktion keinen einzelnen Gas-Preis mehr fest. Sie setzt <C>maxFeePerGas</C> und{" "}
          <C>maxPriorityFeePerGas</C>, und der tatsächlich gezahlte Preis pro Gas ist die Base Fee
          des Blocks plus die Priority Fee (das Trinkgeld), aber nie mehr als <C>maxFeePerGas</C>.
          Die Base Fee wird verbrannt, das Trinkgeld geht an den Block-Proposer.
        </P>
        <P>
          Dieses Tool hat ein einziges Feld <strong>Gas-Preis (Gwei)</strong>. Um abzuschätzen, was
          eine Transaktion kosten wird, gib die Base Fee plus das geplante Trinkgeld ein. Um die
          maximal möglichen Kosten zu sehen, gib dein <C>maxFeePerGas</C> ein. Die{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">Gas-Seite von ethereum.org</Ext>{" "}
          erklärt den Gebührenmarkt ausführlicher.
        </P>
        <SubSection title="Gas-Limit vs. verbrauchtes Gas">
          <P>
            Du zahlst für das Gas, das eine Transaktion tatsächlich verbraucht, nicht für ihr Limit;
            der ungenutzte Teil wird nicht berechnet. Das Limit begrenzt nur, was ausgegeben werden
            kann, und eine Transaktion, der das Gas ausgeht, wird rückgängig gemacht (Revert) und
            zahlt trotzdem für das verbrauchte Gas. Das Tool multipliziert mit dem Limit, daher zeigt
            es bei einem großzügigen benutzerdefinierten Limit eine Obergrenze statt der
            wahrscheinlichen Gebühr.
          </P>
          <P>
            Fest sind nur die 21.000 Gas eines einfachen ETH-Transfers an eine Adresse ohne Code. Die
            anderen Vorgaben sind grobe typische Werte: Ein echter ERC-20-Transfer, Swap oder
            NFT-Transfer verbraucht je nach Contract, Route und Storage-Zustand mehr oder weniger.
            Einen Storage-Slot zu beschreiben, der null war, etwa beim ersten Transfer an einen neuen
            Halter, kostet mehr, als einen zu aktualisieren, der bereits einen Wert enthält.
          </P>
        </SubSection>
      </Section>

      <Section title="Genauigkeit und Grenzen">
        <List>
          <Item>
            <strong>Jede Summe stammt aus der exakten Gebühr in Wei.</strong> Das Tool multipliziert
            Gas-Limit und Gas-Preis als <C>bigint</C>-Wei, wie <C>parseGwei</C> von viem, und rundet
            erst, wenn es eine Zahl für die Anzeige formatiert. ETH- und USD-Summe beschreiben daher
            immer denselben Betrag: Bei 0,5 Gwei zeigt ein Transfer <C>0.0000105</C> ETH, und bei
            $2.500 sind das $0,02625, angezeigt als <C>$0.03</C>.
          </Item>
          <Item>
            <strong>ETH gesamt ist exakt.</strong> Der Wert zeigt jede Stelle bis hinunter zum Wei,
            sodass sehr niedrige Gas-Preise, wie sie auf L2s üblich sind, nie weggerundet werden: Ein
            Transfer bei 0,1 Gwei ergibt 2.100 Gwei und zeigt <C>0.0000021</C> ETH, bei 0,001 Gwei
            zeigt er <C>0.000000021</C> ETH.
          </Item>
          <Item>
            <strong>USD gesamt wird auf den Cent gerundet, unter einem Cent auf 3 signifikante
            Stellen.</strong> Der 0,1-Gwei-Transfer bei $2.000 zeigt <C>$0.0042</C> statt $0.00,
            und der 0,001-Gwei-Transfer bei $2.500 zeigt <C>$0.0000525</C>. Beträge ab einem Cent
            werden kaufmännisch (half up) auf zwei Nachkommastellen gerundet.
          </Item>
          <Item>
            <strong>Gwei gesamt behält jede Nachkommastelle</strong>, mit Tausendertrennzeichen im
            Zahlenformat deines Browsers: 0,123456 Gwei × 21.000 zeigt <C>2,592.576</C> auf Englisch.
            Gas-Preise mit mehr als 9 Nachkommastellen werden auf das nächste Wei gerundet, wie es{" "}
            <C>parseGwei</C> tut.
          </Item>
          <Item>
            <strong>Benutzerdefinierte Gas-Limits sind ganze Zahlen.</strong> Nachkommastellen werden
            abgeschnitten (<C>21000.9</C> wird als 21.000 verwendet), und ein leerer, null oder
            negativer Wert fällt auf die Vorgabe zurück.
          </Item>
          <Item>
            <strong>Leere Preise zählen als null.</strong> Wenn du den Gas-Preis oder den ETH-Preis
            löschst, ergibt sich eine Summe von 0 statt eines Fehlers. Negative oder fehlerhafte
            Preise zählen ebenfalls als null.
          </Item>
          <Item>
            <strong>L1-Datengebühren sind nicht enthalten.</strong> Rollups wie Optimism, Arbitrum
            oder Base berechnen zusätzlich zum L2-Ausführungs-Gas auch das Veröffentlichen der
            Transaktionsdaten auf Ethereum. Das Tool rechnet nur Gas mal Gas-Preis.
          </Item>
        </List>
      </Section>

      <Section title="Echte Werte im Code abfragen">
        <P>
          Für eine exakte Schätzung fragst du einen Node nach dem Gas, das ein Aufruf braucht, und
          nach den aktuellen Gebührenvorschlägen. Mit{" "}
          <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          Mit Foundry lesen <C>cast gas-price</C> und <C>cast base-fee</C> die aktuellen Preise, und{" "}
          <C>cast estimate</C> liefert das Gas, das ein Aufruf verbrauchen würde. Füge diese Zahlen
          ins Tool ein, um sie in ETH und USD umzurechnen.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <List>
          <Item>
            Rechne einen Gas-Preis oder eine Gebühr mit dem{" "}
            <ToolLink id="eth-unit-converter" locale="de">
              ETH-Einheiten-Konverter
            </ToolLink>{" "}
            zwischen Wei, Gwei und ETH um.
          </Item>
          <Item>
            Lies Gas-Limit und Gebührenfelder einer signierten Transaktion mit dem{" "}
            <ToolLink id="transaction-decoder" locale="de">
              Transaktions-Decoder
            </ToolLink>{" "}
            aus.
          </Item>
        </List>
        <P>
          Mehr findest du unter{" "}
          <PageLink href="/?category=web3" locale="de">
            allen Web3-Entwickler-Tools
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie wird eine Ethereum-Transaktionsgebühr berechnet?",
      answer:
        "Multipliziere das Gas, das die Transaktion verbraucht, mit dem Preis pro Gas. Bei 20 Gwei kostet ein einfacher ETH-Transfer mit 21.000 Gas 420.000 Gwei, also 0,00042 ETH. Unter EIP-1559 ist der Preis pro Gas die Base Fee plus die Priority Fee.",
    },
    {
      question: "Wie viel Gas verbraucht ein ETH-Transfer?",
      answer:
        "Ein einfacher ETH-Transfer an eine Adresse ohne Code verbraucht genau 21.000 Gas. Transfers an Contracts, ERC-20-Transfers und Swaps verbrauchen mehr, und die Menge hängt vom Contract ab.",
    },
    {
      question: "Nutzt dieser Gas-Schätzer live Gas-Preise oder ETH-Preise?",
      answer:
        "Nein. Gas-Preis und ETH-Preis gibst du selbst ein; die Voreinstellungen von 20 Gwei und 2.500 USD sind nur Startwerte. Das Tool stellt keine Netzwerkanfrage.",
    },
    {
      question: "Zahle ich für das gesamte Gas-Limit?",
      answer:
        "Nein. Du zahlst für das tatsächlich verbrauchte Gas, der Rest des Limits wird nicht berechnet. Geht einer Transaktion das Gas aus, wird sie rückgängig gemacht und zahlt trotzdem für das verbrauchte Gas.",
    },
  ],
};
