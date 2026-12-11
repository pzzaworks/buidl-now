import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Calcolatore del prezzo di swap e dell'impatto sul prezzo per Uniswap V2",
  features: [
    "Output dello swap dalle riserve della pool con la formula del prodotto costante di Uniswap V2 (x * y = k)",
    "Prezzo spot (medio) di token1 in token0",
    "Commissione e impatto sul prezzo mostrati come valori separati",
    "Impermanent loss per la variazione di prezzo causata dallo scambio",
    "Livelli di commissione dello 0.01%, 0.05%, 0.3% e 1%, tutti applicati alla formula V2",
  ],
  body: (
    <>
      <Section title="Calcola uno swap dalle riserve della pool">
        <P>
          Inserisci <strong>Riserva Token0</strong> e <strong>Riserva Token1</strong> della pool,
          l&apos;<strong>Importo in ingresso (Token0)</strong> che vuoi vendere, scegli una{" "}
          <strong>Commissione della pool</strong> (0.01%, 0.05%, 0.3% o 1.0%, con 0.3% selezionato
          all&apos;inizio) e premi <strong>Calcola prezzo e output</strong>. Lo strumento mostra:
        </P>
        <List>
          <Item>
            <strong>Prezzo (Token1 per Token0)</strong>: il prezzo medio (spot) prima dello
            scambio, reserve1 ÷ reserve0.
          </Item>
          <Item>
            <strong>Importo in uscita (Token1)</strong>: ciò che lo swap restituisce dopo la
            commissione.
          </Item>
          <Item>
            <strong>Commissione (Token0)</strong>: la parte dell&apos;input che la pool trattiene
            per i fornitori di liquidità, amountIn × fee.
          </Item>
          <Item>
            <strong>Impatto sul prezzo (%)</strong>: quanto il prezzo di esecuzione è sotto il
            prezzo medio, esclusa la commissione.
          </Item>
          <Item>
            <strong>Impermanent Loss (%)</strong>: la perdita che vedrebbe un fornitore di
            liquidità se il prezzo restasse dove lo lascia questo scambio.
          </Item>
        </List>
        <P>
          Lo swap va sempre da token0 a token1; per modellare la direzione opposta, scambia le due
          riserve. Riserve e importi sono semplici numeri nelle unità che scegli, di solito token
          interi, e non viene letto nulla da una chain. I risultati non si aggiornano quando
          modifichi gli input, quindi premi di nuovo il pulsante. Se una riserva o l&apos;importo
          è vuoto, zero o negativo, i risultati scompaiono senza alcun messaggio.{" "}
          <strong>Reimposta calcolatrice</strong> cancella tutto. I calcoli avvengono nel tuo
          browser senza alcuna richiesta di rete.
        </P>
      </Section>

      <Section title="La formula del prodotto costante">
        <P>
          Una pool <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> mantiene
          costante il prodotto delle sue due riserve, <C>x * y = k</C>, durante uno swap, dopo aver
          prelevato la commissione dall&apos;input. Lo strumento applica la stessa regola, e solo
          questa:
        </P>
        <Pre label="Formule">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          I contratti V2 calcolano l&apos;output con interi, con la commissione dello 0.3% scritta
          come 997/1000:{" "}
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>. Per la pool
          qui sotto, entrambi danno 197,4316 token in uscita.
        </P>
        <SubSection title="Esempio svolto">
          <P>
            Con riserve di 10,000 token0 e 20,000 token1, uno swap di 100 token0 allo 0.3% dà un
            prezzo di <C>2.000000</C>, un output di <C>197.431607</C> token1, una commissione di{" "}
            <C>0.300000</C> token0, un impatto sul prezzo di <C>0.9872</C>% e un&apos;impermanent
            loss di <C>0.0049</C>%. Senza commissione né slippage, 100 token0 comprerebbero 200
            token1. Dei 2,57 mancanti, 0,60 sono la commissione (0,3 token0 al prezzo medio di 2) e
            1,97 sono lo spostamento lungo la curva, che è ciò che misura l&apos;impatto sul
            prezzo: i 99,7 token0 che arrivano alla pool comprano a 1,980257 invece che a 2.
          </P>
          <P>
            Il livello di commissione conta soprattutto nelle pool profonde, dove l&apos;impatto
            sul prezzo è minimo. Scambiando 1,000 in una pool da 1,000,000 e 1,000,000:
          </P>
          <Table
            head={["Commissione della pool", "Importo in uscita", "Commissione (Token0)", "Impatto sul prezzo (%)"]}
            rows={feeRows}
          />
        </SubSection>
      </Section>

      <Section title="Come leggere i risultati">
        <SubSection title="Commissione e impatto sul prezzo sono separati">
          <P>
            La commissione viene applicata all&apos;input e mostrata in{" "}
            <strong>Commissione (Token0)</strong>. L&apos;impatto sul prezzo la esclude: confronta
            il prezzo di esecuzione dell&apos;input arrivato alla pool, amountOut ÷
            amountInAfterFee, con il prezzo medio. Nella pool profonda qui sopra, l&apos;impatto
            sul prezzo resta vicino allo 0,1% per ogni livello mentre la commissione cresce da 0,1
            a 10 token0, quindi l&apos;output più basso ai livelli più alti dipende dalla
            commissione, non da uno spostamento di prezzo maggiore. Per vedere il costo totale
            rispetto al prezzo medio, somma la percentuale della commissione all&apos;impatto sul
            prezzo; ai livelli più alti arriva alla pool un importo leggermente minore, quindi
            l&apos;impatto stesso cala un po&apos;.
          </P>
        </SubSection>
        <SubSection title="Impermanent loss della variazione di prezzo dello scambio">
          <P>
            Dopo lo swap la pool contiene reserve0 + amountIn (la commissione resta nella pool) e
            reserve1 - amountOut. Lo strumento prende il rapporto r tra questo nuovo prezzo e
            quello vecchio e applica la formula standard <C>2 × √r / (1 + r) - 1</C>, mostrata come
            percentuale positiva. È la perdita rispetto al semplice possesso di entrambi i token,
            prima di eventuali commissioni guadagnate, se il prezzo restasse lì. Uno scambio
            piccolo la sposta appena (<C>0.0000</C>% nella pool profonda qui sopra), mentre
            scambiare 1,000 in una pool da 1,000 e 1,000 restituisce <C>499.248873</C> dopo una
            commissione di <C>3.000000</C>, ha un impatto sul prezzo di <C>49.9249</C>% e sposta il
            prezzo abbastanza da causare un&apos;impermanent loss di <C>19.9640</C>%.
          </P>
        </SubSection>
      </Section>

      <Section title="Solo calcoli V2, con i livelli di commissione V3">
        <P>
          Il calcolatore implementa la matematica a prodotto costante di Uniswap V2 e nient&apos;altro.
          Una pool V2 applica sempre lo 0.3%; 0.01%, 0.05% e 1% sono livelli di commissione di{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext>, offerti per
          confrontare le commissioni, ma vengono applicati alla stessa formula V2. Le pool V3 e V4
          concentrano la liquidità in intervalli di prezzo, e le pool V4 possono eseguire hook che
          modificano lo swap. Finché uno swap V3 resta all&apos;interno dell&apos;intervallo
          corrente, la pool si comporta come una pool V2 con riserve «virtuali» più grandi, ma lo
          strumento non può vedere dove si trova quella liquidità, quindi per una pool V3 o V4
          considera il risultato una stima approssimativa. Per una quotazione esatta, chiama il
          contratto Quoter della pool o simula lo swap.
        </P>
      </Section>

      <Section title="Leggere un prezzo V3 da sqrtPriceX96 e dai tick">
        <P>
          Il calcolatore non legge lo stato delle pool V3, ma spesso devi convertirlo in un prezzo
          prima di poterlo usare. Una pool V3 memorizza <C>sqrtPriceX96</C>, la radice quadrata
          del prezzo come numero in virgola fissa Q64.96, e il <C>tick</C> corrente. Entrambi
          descrivono token1 per token0 in unità grezze, quindi bisogna ancora applicare i decimali
          dei token:
        </P>
        <Pre label="Formule">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          Esempio: in una pool USDC/WETH, token0 è USDC (6 decimali) perché il suo indirizzo viene
          prima nell&apos;ordinamento, e token1 è WETH (18 decimali). A un prezzo di esempio di
          2,000 USDC per WETH:
        </P>
        <Pre label="USDC/WETH a un prezzo di esempio">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          Ogni tick è un passo di prezzo dello 0,01%, e poiché USDC è token0 un tick più alto
          significa un prezzo in dollari di WETH più basso. Per usare il calcolatore con una pool
          di questo tipo, converti prima gli importi in token interi, per esempio con il{" "}
          <ToolLink id="token-decimals-converter" locale="it">convertitore di decimali dei token</ToolLink>.
        </P>
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>Ordine dei token.</strong> On-chain, token0 è il token con l&apos;indirizzo più
            basso, non quello elencato per primo in un&apos;interfaccia. Metti ogni riserva nel
            campo giusto, altrimenti il prezzo risulta invertito.
          </Item>
          <Item>
            <strong>Unità miste.</strong> <C>getReserves()</C> restituisce interi grezzi. Puoi
            inserire valori grezzi, ma allora anche l&apos;importo in ingresso deve essere in unità
            grezze di token0, e Prezzo e Importo in uscita sono in unità grezze. Impatto sul prezzo
            e impermanent loss sono rapporti e risultano uguali in entrambi i casi.
          </Item>
          <Item>
            <strong>Usare il risultato come output minimo.</strong> Lo strumento usa numeri in
            virgola mobile di JavaScript. Va bene per una stima, ma per uno swap reale calcola{" "}
            <C>amountOutMin</C> con interi a partire da uno stato on-chain aggiornato, con un
            margine di slippage.
          </Item>
        </List>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Pianifica prezzo iniziale, market cap e FDV di una pool con il{" "}
            <ToolLink id="token-launch-calculator" locale="it">calcolatore di lancio token</ToolLink>.
          </Item>
          <Item>
            Stima quanto costa la transazione di swap stessa con lo{" "}
            <ToolLink id="gas-estimator" locale="it">stimatore del prezzo del gas</ToolLink>.
          </Item>
        </List>
        <P>
          Per saperne di più, consulta{" "}
          <PageLink href="/?category=web3" locale="it">tutti gli strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come si calcola l'output di uno swap su Uniswap V2?",
      answer:
        "Togli la commissione dall'input, poi amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee). Con riserve di 10,000 e 20,000, uno swap di 100 token allo 0.3% restituisce circa 197,43 token.",
    },
    {
      question: "L'impatto sul prezzo include la commissione della pool?",
      answer:
        "No. La commissione è mostrata su una riga a parte come quantità di token0, e l'impatto sul prezzo confronta il prezzo di esecuzione dell'input dopo la commissione, amountOut diviso amountInAfterFee, con il prezzo medio. Con riserve di 10,000 e 20,000, uno swap di 100 token allo 0.3% ha una commissione di 0,3 token0 e un impatto sul prezzo dello 0.9872%.",
    },
    {
      question: "Il calcolatore supporta le pool Uniswap V3?",
      answer:
        "No. Offre i livelli di commissione V3 dello 0.01%, 0.05% e 1% accanto alla commissione V2 dello 0.3%, ma usa sempre la formula del prodotto costante V2 sulle riserve che inserisci. Non modella la liquidità concentrata, i tick, sqrtPriceX96 né gli hook V4, quindi i risultati per le pool V3 e V4 sono stime approssimative.",
    },
    {
      question: "Come converto sqrtPriceX96 in un prezzo?",
      answer:
        "Dividi sqrtPriceX96 per 2^96 ed elevalo al quadrato per ottenere token1 per token0 in unità grezze, poi moltiplica per 10^(decimals0 - decimals1). Per una pool USDC/WETH, un prezzo grezzo di 500000000 diventa 0.0005 WETH per USDC, cioè 2,000 USDC per WETH.",
    },
  ],
};
