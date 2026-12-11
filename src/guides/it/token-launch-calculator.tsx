import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/token-launch-calculator-guide.test.tsx
// against the rendered tool. All supplies, ETH amounts and prices are example inputs.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Calcolatore di lancio token: prezzo iniziale, market cap e FDV",
  features: [
    "Token per la liquidity pool a partire dalla supply totale e dall'allocazione",
    "Prezzo iniziale per token a partire dagli ETH e dai token nella pool",
    "Market cap iniziale e valore completamente diluito in ETH",
    "Valore totale della posizione di liquidità iniziale",
    "Barra di distribuzione dei token per l'allocazione alla pool, con un avviso fuori dall'intervallo 0-100%",
    "Prezzo obiettivo facoltativo, con gli ETH necessari per far partire la pool a quel prezzo",
  ],
  body: (
    <>
      <Section title="Pianifica i numeri di un lancio di token">
        <P>Compila i campi e premi <strong>Calcola metriche di lancio</strong>:</P>
        <List>
          <Item>
            <strong>Supply totale dei token</strong>: tutti i token che esisteranno in assoluto.
          </Item>
          <Item>
            <strong>Allocazione pool di liquidità (%)</strong>: la quota della supply che va nella
            pool. Appena la inserisci, una barra <strong>Distribuzione dei token</strong> mostra la
            suddivisione, per esempio <C>Pool di liquidità: 30%</C> e <C>Rimanente: 70.0%</C>.
          </Item>
          <Item>
            <strong>Quantità di ETH per la liquidità</strong>: gli ETH che abbini a quei token.
          </Item>
          <Item>
            <strong>Prezzo iniziale desiderato (ETH per token)</strong>: facoltativo, vedi la nota
            qui sotto.
          </Item>
        </List>
        <P>
          I risultati sono <strong>Token per la pool di liquidità</strong>,{" "}
          <strong>Prezzo effettivo per token (ETH)</strong>,{" "}
          <strong>Market cap iniziale (ETH)</strong>,{" "}
          <strong>Valore completamente diluito (ETH)</strong> e{" "}
          <strong>Valore del token LP (ETH)</strong>, seguiti dalle formule usate e da una breve
          checklist di lancio. I risultati non si aggiornano quando modifichi un campo; premi di
          nuovo il pulsante. <strong>Reimposta calcolatrice</strong> cancella tutto. Tutti i
          valori sono in ETH: lo strumento non recupera il prezzo dell&apos;ETH e funziona nel tuo
          browser senza alcuna richiesta di rete.
        </P>
        <SubSection title="Il prezzo desiderato è facoltativo">
          <P>
            Puoi lasciare vuoto <strong>Prezzo iniziale desiderato</strong>; i risultati non
            dipendono da esso. Il prezzo che ottieni è sempre la quantità di ETH divisa per i
            token della pool. Quando inserisci un prezzo obiettivo, i risultati mostrano anche{" "}
            <strong>ETH necessario per il prezzo desiderato</strong>, calcolato a ritroso come{" "}
            <C>ETH = target price × tokens for pool</C>. Per esempio, 300,000,000 token nella pool
            a 0.00000005 ETH richiedono <C>15.0000</C> ETH, e inserendo 15 ETH si ottiene un prezzo
            di <C>0.0000000500</C>. Un obiettivo pari a zero o negativo mostra{" "}
            <C>Il prezzo iniziale desiderato deve essere un numero positivo. Gli altri risultati non dipendono da esso.</C>{" "}
            e gli altri risultati restano.
          </P>
        </SubSection>
      </Section>

      <Section title="Come viene calcolato ogni numero">
        <Pre label="Formule">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="Esempi svolti">
          <Table
            head={["Supply", "% pool", "ETH", "Token nella pool", "Prezzo (ETH)", "Market cap", "FDV", "Valore LP"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="Cosa presuppongono i risultati">
        <List>
          <Item>
            <strong>Circolano solo i token della pool.</strong> La market cap conta solo i token
            nella pool, quindi è sempre uguale agli ETH che aggiungi. Se al lancio vengono
            sbloccati token del team, della vendita o di un airdrop, la supply circolante reale e
            la market cap sono più alte.
          </Item>
          <Item>
            <strong>L&apos;FDV cresce in proporzione all&apos;allocazione.</strong> L&apos;FDV è la
            quantità di ETH moltiplicata per 100 e divisa per la percentuale della pool: con il 30%
            nella pool è 3,33 volte gli ETH, con il 100% è uguale alla market cap. Una piccola
            quota nella pool dà un FDV alto con poca liquidità.
          </Item>
          <Item>
            <strong>Il valore LP è il doppio degli ETH.</strong> Al prezzo iniziale, il lato token
            della pool vale quanto il lato ETH. Una volta iniziati gli scambi, il valore della
            posizione si muove con il prezzo, e una pool con pochi ETH si muove molto a ogni
            scambio. Il{" "}
            <ToolLink id="uniswap-price-calculator" locale="it">calcolatore di prezzi Uniswap</ToolLink>{" "}
            mostra l&apos;impatto sul prezzo di un dato scambio su queste riserve.
          </Item>
          <Item>
            <strong>Una pool full-range a prodotto costante.</strong> Il prezzo come ETH ÷ token
            vale per una pool in stile Uniswap V2. In una pool V3 o V4 chi la crea imposta
            direttamente il prezzo iniziale, e una posizione concentrata non richiede che i due
            lati siano in questo rapporto.
          </Item>
        </List>
        <P>
          Lo strumento fa solo aritmetica. Non dice se una supply, un&apos;allocazione o un prezzo
          siano sensati per un progetto.
        </P>
      </Section>

      <Section title="Precisione e limiti dell'input">
        <List>
          <Item>
            <strong>Il prezzo ha 10 cifre decimali.</strong> I token molto economici vengono
            arrotondati a zero: con una supply di 1,000,000,000,000, il 50% nella pool e 1 ETH, il
            prezzo mostra <C>0.0000000000</C>, mentre market cap (<C>1.00</C>) e FDV (<C>2.00</C>)
            restano corretti. Dividi tu gli ETH per i token della pool per avere più cifre.
          </Item>
          <Item>
            <strong>I token della pool usano il formato numerico del tuo browser</strong> con al
            massimo 3 decimali: il 33.3333% di 1,000 mostra <C>333.333</C>.
          </Item>
          <Item>
            <strong>L&apos;allocazione deve essere maggiore di 0 e al massimo 100.</strong>{" "}
            Altrimenti non compare alcun risultato e la barra di distribuzione mostra{" "}
            <C>L&apos;allocazione alla pool di liquidità deve essere maggiore di 0% e al massimo 100%. La barra è limitata a 0-100%.</C>{" "}
            La barra stessa è limitata a quell&apos;intervallo, quindi 101% viene disegnato come{" "}
            <C>Pool di liquidità: 100%</C> e <C>Rimanente: 0.0%</C>, mai come un resto negativo.
            Supply ed ETH devono essere positivi; altrimenti non compare alcun risultato.
          </Item>
        </List>
      </Section>

      <Section title="Dal piano alla pool">
        <P>
          Su un exchange in stile{" "}
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>
          , chi aggiunge per primo liquidità a una nuova coppia ne fissa il prezzo, come rapporto
          tra i due importi depositati. Se la coppia esiste già con delle riserve, il router
          aggiunge invece liquidità al rapporto esistente. Il primo deposito conia{" "}
          <C>sqrt(amount0 × amount1) - 1000</C> token LP; le 1,000 unità di{" "}
          <C>MINIMUM_LIQUIDITY</C> restano bloccate per sempre.
        </P>
        <P>
          I contratti ricevono gli importi dei token come interi grezzi, quindi 300,000,000 token
          con 18 decimali sono <C>300000000</C> seguito da 18 zeri. Il{" "}
          <ToolLink id="token-decimals-converter" locale="it">convertitore di decimali dei token</ToolLink>{" "}
          esegue questa conversione, e lo{" "}
          <ToolLink id="gas-estimator" locale="it">stimatore del prezzo del gas</ToolLink> aiuta a
          mettere a budget gli ETH per il deployment e le transazioni di liquidità.
        </P>
        <P>
          Per saperne di più, consulta{" "}
          <PageLink href="/?category=web3" locale="it">tutti gli strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come viene fissato il prezzo iniziale di un token in una liquidity pool?",
      answer:
        "In una pool a prodotto costante come Uniswap V2, lo fissa la prima liquidità: il prezzo è la quantità di ETH depositata divisa per i token depositati. 10 ETH con 300,000,000 token danno circa 0.0000000333 ETH per token.",
    },
    {
      question: "Perché la market cap iniziale è sempre uguale alla quantità di ETH?",
      answer:
        "La calcolatrice presuppone che al lancio circolino solo i token nella pool. La market cap è quei token moltiplicati per il prezzo, e il prezzo è la quantità di ETH divisa per gli stessi token, quindi il risultato è la quantità di ETH. Se al lancio vengono sbloccati altri token, la market cap reale è più alta.",
    },
    {
      question: "Qual è la differenza tra market cap e FDV qui?",
      answer:
        "La market cap conta solo i token della pool; il valore completamente diluito conta l'intera supply allo stesso prezzo. Con il 30% della supply nella pool, l'FDV è 100 / 30, cioè circa 3,33 volte la market cap.",
    },
    {
      question: "Il prezzo iniziale desiderato cambia i risultati?",
      answer:
        "No. È facoltativo, e il prezzo mostrato è sempre la quantità di ETH divisa per i token della pool. Se ne inserisci uno, la calcolatrice mostra anche gli ETH necessari per partire da quel prezzo, cioè il prezzo obiettivo moltiplicato per i token della pool: 300,000,000 token nella pool a 0.00000005 ETH richiedono 15 ETH.",
    },
  ],
};
