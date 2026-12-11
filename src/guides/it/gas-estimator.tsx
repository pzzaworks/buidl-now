import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["Trasferimento ETH (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["Trasferimento ERC20 (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["DEX Swap (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["Interazione con contratto (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Calcolatore delle commissioni gas di Ethereum",
  features: [
    "Commissione della transazione in gwei, ETH e USD a partire da gas limit, prezzo del gas e prezzo di ETH",
    "Gas limit preimpostati per trasferimenti ETH, trasferimenti ERC-20, swap su DEX, trasferimenti NFT e chiamate a contratti",
    "Prezzi del gas preimpostati da 10, 20, 50 e 100 gwei",
    "Gas limit personalizzato opzionale",
    "Calcolo esatto con bigint, così le commissioni minime delle L2 non appaiono mai come zero",
    "I risultati si aggiornano mentre scrivi",
  ],
  body: (
    <>
      <Section title="Stima la commissione di una transazione">
        <P>
          Scegli un tipo di transazione, inserisci un prezzo del gas e un prezzo di ETH, e leggi il
          risultato:
        </P>
        <List ordered>
          <Item>
            <strong>Tipo di transazione</strong> imposta un gas limit tipico:{" "}
            <strong>Trasferimento ETH</strong> 21,000, <strong>Trasferimento ERC20</strong> 65,000,{" "}
            <strong>Trasferimento NFT</strong> 100,000, <strong>DEX Swap</strong> 150,000 e{" "}
            <strong>Interazione con contratto</strong> 200,000.
          </Item>
          <Item>
            <strong>Prezzo del gas (Gwei)</strong> è il prezzo per unità di gas. I pulsanti sotto
            il campo inseriscono <strong>Basso</strong> (10), <strong>Medio</strong> (20),{" "}
            <strong>Alto</strong> (50) o <strong>Molto alto</strong> (100).
          </Item>
          <Item>
            <strong>Prezzo ETH (USD)</strong> converte la commissione in dollari.
          </Item>
          <Item>
            <strong>Gas limit personalizzato (opzionale)</strong> sostituisce il limite
            preimpostato quando conosci il valore reale, ad esempio da <C>eth_estimateGas</C> o da
            una transazione passata. Il suo placeholder mostra il valore preimpostato che sostituisce,
            ad esempio <C>Predefinito: 21,000</C>.
          </Item>
        </List>
        <P>
          <strong>Gas limit</strong>, <strong>Gwei totali</strong>, <strong>ETH totali</strong> e{" "}
          <strong>USD totali</strong> si aggiornano mentre scrivi. <strong>Reimposta</strong> torna
          a un trasferimento ETH a 20 gwei e $2,500 senza limite personalizzato.
        </P>
        <P>
          Lo strumento non recupera alcun dato. Il prezzo del gas e il prezzo di ETH sono numeri
          che scrivi tu, e i valori iniziali di 20 gwei e $2,500 sono solo predefiniti, non dati
          attuali della rete o del mercato. Il calcolo avviene nel tuo browser senza alcuna
          richiesta di rete.
        </P>
      </Section>

      <Section title="Come si calcola la commissione">
        <Pre label="Formula">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="Esempi svolti">
          <P>Con questi input di esempio, lo strumento mostra:</P>
          <Table
            head={["Tipo di transazione", "Gwei", "Prezzo ETH", "Gwei totali", "ETH totali", "USD totali"]}
            rows={exampleRows}
          />
          <P>
            Un semplice trasferimento ETH a 20 gwei costa 420,000 gwei, ovvero 0,00042 ETH,
            qualunque sia il valore di ETH. Solo la colonna in dollari dipende dal prezzo di ETH che
            inserisci.
          </P>
        </SubSection>
      </Section>

      <Section title="Il prezzo del gas con EIP-1559">
        <P>
          Da <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext> in poi, una
          transazione non imposta un unico prezzo del gas. Imposta un <C>maxFeePerGas</C> e un{" "}
          <C>maxPriorityFeePerGas</C>, e il prezzo per unità di gas che paga davvero è la base fee
          del blocco più la priority fee (la mancia), mai oltre <C>maxFeePerGas</C>. La base fee
          viene bruciata e la mancia va al proposer del blocco.
        </P>
        <P>
          Questo strumento ha un solo campo <strong>Prezzo del gas (Gwei)</strong>. Per stimare
          quanto costerà una transazione, inserisci la base fee più la mancia che intendi pagare.
          Per vedere il costo massimo possibile, inserisci il tuo <C>maxFeePerGas</C>. La{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">pagina sul gas di ethereum.org</Ext>{" "}
          spiega il mercato delle commissioni più nel dettaglio.
        </P>
        <SubSection title="Gas limit e gas usato">
          <P>
            Paghi il gas che una transazione usa davvero, non il suo limite; la parte non usata non
            viene addebitata. Il limite fissa solo un tetto alla spesa, e una transazione che esaurisce
            il gas va in revert e paga comunque il gas che ha usato. Lo strumento moltiplica per il
            limite, quindi con un limite personalizzato generoso mostra un limite superiore anziché
            la commissione probabile.
          </P>
          <P>
            Solo i 21,000 gas di un semplice trasferimento ETH verso un indirizzo senza codice sono
            fissi. Gli altri valori preimpostati sono valori tipici approssimativi: un vero
            trasferimento ERC-20, uno swap o un trasferimento NFT usa più o meno gas a seconda del
            contratto, del percorso e dello stato dello storage. Scrivere uno slot di storage che
            era zero, come nel primo trasferimento a un nuovo detentore, costa più che aggiornarne
            uno che contiene già un valore.
          </P>
        </SubSection>
      </Section>

      <Section title="Precisione e limiti">
        <List>
          <Item>
            <strong>Ogni totale deriva dalla commissione esatta in wei.</strong> Lo strumento
            moltiplica il gas limit per il prezzo del gas come wei <C>bigint</C>, come fa{" "}
            <C>parseGwei</C> di viem, e arrotonda solo quando formatta un numero per la
            visualizzazione. I totali in ETH e in USD descrivono quindi sempre lo stesso importo: a
            0,5 gwei un trasferimento mostra <C>0.0000105</C> ETH, e a $2,500 questo corrisponde a
            $0,02625, mostrato come <C>$0.03</C>.
          </Item>
          <Item>
            <strong>ETH totali è esatto.</strong> Mostra ogni cifra fino al wei, così i prezzi del
            gas molto bassi, comuni sulle L2, non vengono mai arrotondati a zero: un trasferimento a
            0,1 gwei vale 2,100 gwei e mostra <C>0.0000021</C> ETH, e a 0,001 gwei mostra{" "}
            <C>0.000000021</C> ETH.
          </Item>
          <Item>
            <strong>
              USD totali è arrotondato al centesimo, o a 3 cifre significative sotto il centesimo.
            </strong>{" "}
            Il trasferimento a 0,1 gwei con ETH a $2,000 mostra <C>$0.0042</C> invece di $0,00, e il
            trasferimento a 0,001 gwei con ETH a $2,500 mostra <C>$0.0000525</C>. Gli importi da un
            centesimo in su vengono arrotondati per eccesso dalla metà a due decimali.
          </Item>
          <Item>
            <strong>Gwei totali mantiene tutti i decimali</strong>, con i separatori delle migliaia
            nel formato numerico del tuo browser: 0,123456 gwei × 21,000 mostra{" "}
            <C>2,592.576</C> in inglese. I prezzi del gas con più di 9 decimali vengono arrotondati
            al wei più vicino, come fa <C>parseGwei</C>.
          </Item>
          <Item>
            <strong>I gas limit personalizzati sono numeri interi.</strong> I decimali vengono
            troncati (<C>21000.9</C> viene usato come 21,000), e un valore vuoto, zero o negativo
            torna al valore preimpostato.
          </Item>
          <Item>
            <strong>I prezzi vuoti valgono zero.</strong> Cancellare il prezzo del gas o il prezzo di
            ETH dà un totale di 0 invece di un errore. Anche i prezzi negativi o malformati valgono
            zero.
          </Item>
          <Item>
            <strong>Le commissioni per i dati su L1 non sono incluse.</strong> I rollup come
            Optimism, Arbitrum o Base addebitano anche la pubblicazione dei dati della transazione
            su Ethereum, oltre al gas di esecuzione su L2. Lo strumento calcola solo il gas per il
            prezzo del gas.
          </Item>
        </List>
      </Section>

      <Section title="Ottieni i valori reali nel codice">
        <P>
          Per una stima esatta, chiedi a un nodo il gas di cui ha bisogno una chiamata e i
          suggerimenti attuali sulle commissioni. Con{" "}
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
          Con Foundry, <C>cast gas-price</C> e <C>cast base-fee</C> leggono i prezzi attuali, e{" "}
          <C>cast estimate</C> restituisce il gas che userebbe una chiamata. Incolla questi numeri
          nello strumento per convertirli in ETH e USD.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Converti un prezzo del gas o una commissione tra wei, gwei ed ETH con il{" "}
            <ToolLink id="eth-unit-converter" locale="it">
              convertitore di unità ETH
            </ToolLink>
            .
          </Item>
          <Item>
            Leggi i campi del gas limit e delle commissioni di una transazione firmata con il{" "}
            <ToolLink id="transaction-decoder" locale="it">
              decodificatore di transazioni
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Per altro, guarda{" "}
          <PageLink href="/?category=web3" locale="it">
            tutti gli strumenti per sviluppatori Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come si calcola la commissione di una transazione Ethereum?",
      answer:
        "Moltiplica il gas usato dalla transazione per il prezzo per unità di gas. A 20 gwei, un semplice trasferimento ETH da 21,000 gas costa 420,000 gwei, cioè 0,00042 ETH. Con EIP-1559 il prezzo per unità di gas è la base fee più la priority fee.",
    },
    {
      question: "Quanto gas usa un trasferimento ETH?",
      answer:
        "Un semplice trasferimento ETH verso un indirizzo senza codice usa esattamente 21,000 gas. I trasferimenti verso contratti, i trasferimenti ERC-20 e gli swap ne usano di più, e la quantità dipende dal contratto.",
    },
    {
      question: "Questo stimatore del gas usa prezzi del gas o prezzi di ETH in tempo reale?",
      answer:
        "No. Il prezzo del gas e il prezzo di ETH li scrivi tu; i valori predefiniti di 20 gwei e 2,500 USD sono solo valori iniziali. Lo strumento non effettua alcuna richiesta di rete.",
    },
    {
      question: "Pago l'intero gas limit?",
      answer:
        "No. Paghi il gas effettivamente usato, e il resto del limite non viene addebitato. Se una transazione esaurisce il gas, va in revert e paga comunque il gas che ha consumato.",
    },
  ],
};
