import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "Un ether"],
  ["0.01", "10000000", "10000000000000000", "Un piccolo trasferimento"],
  ["0.00000002", "20", "20000000000", "Un prezzo del gas di 20 gwei"],
  ["0.000021", "21000", "21000000000000", "21,000 gas a 1 gwei, la commissione di un trasferimento semplice"],
  ["0.000000000000000001", "0.000000001", "1", "L'importo più piccolo che esista"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "Convertitore di unità ETH: wei, gwei ed ether",
  features: [
    "Converti tra wei, gwei ed ETH in entrambe le direzioni mentre scrivi",
    "Calcolo intero esatto su valori bigint, senza arrotondamenti in virgola mobile",
    "Input rigoroso: valori non validi e frazioni più piccole di un wei mostrano un errore",
    "Nessun limite superiore, fino al massimo di uint256 e oltre",
    "Pulsante di copia su ogni campo e un pulsante Reimposta",
  ],
  body: (
    <>
      <Section title="Converti wei, gwei ed ETH">
        <P>
          Il convertitore ha tre campi: <strong>Wei</strong>, <strong>Gwei (Shannon)</strong> e{" "}
          <strong>ETH (Ether)</strong>. Scrivi un importo in uno qualsiasi e gli altri due si
          aggiornano a ogni tasto premuto; non c&apos;è un pulsante di conversione. Ogni campo ha
          un pulsante di copia, e <strong>Reimposta</strong> riporta tutti e tre a <C>0</C>.
          Svuotare un campo fa la stessa cosa.
        </P>
        <P>
          I calcoli usano <C>parseUnits</C> di viem con 18 e 9 decimali (ciò che fanno{" "}
          <C>parseEther</C> e <C>parseGwei</C>) e <C>formatEther</C> e <C>formatGwei</C>, che
          lavorano su interi <C>bigint</C> di wei. L&apos;input viene controllato prima, quindi
          viem non deve mai arrotondare. I risultati sono esatti a qualsiasi grandezza e non
          raccolgono mai il rumore della virgola mobile. Tutto gira nel tuo browser senza richieste
          di rete.
        </P>
      </Section>

      <Section title="Le unità di Ethereum">
        <P>
          Il wei è l&apos;unità più piccola dell&apos;ether e l&apos;unica che il protocollo
          conosce: saldi, valori e commissioni sono memorizzati come numeri interi di wei. Gwei ed
          ether sono unità di visualizzazione, definite su{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          come potenze di dieci:
        </P>
        <Table
          head={["Unità", "In wei", "In ETH", "Uso tipico"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "Valori grezzi in transazioni, contratti e risposte RPC"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "Prezzi del gas e commissioni"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "Saldi e importi mostrati alle persone"],
          ]}
        />
        <P>
          Esistono anche nomi più vecchi come szabo (10^12 wei) e finney (10^15 wei), ma oggi si
          usano di rado e lo strumento offre solo le tre unità qui sopra.
        </P>
        <SubSection title="Conversioni comuni">
          <P>Scrivi un valore qualsiasi di una colonna e lo strumento compila le altre due:</P>
          <Table head={["ETH", "Gwei", "Wei", "Che cos'è"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="Che cosa accettano i campi">
        <List>
          <Item>
            <strong>Numeri decimali semplici e non negativi.</strong> I campi ETH e Gwei accettano
            cifre e al massimo un punto, compreso un input parziale come <C>1.</C> o <C>.5</C>{" "}
            mentre scrivi. Il campo Wei accetta solo cifre, perché non esiste nulla di più piccolo
            di un wei.
          </Item>
          <Item>
            <strong>Un input non valido mostra un errore.</strong> La notazione scientifica (
            <C>1e18</C>), i separatori delle migliaia o una virgola decimale (<C>1,5</C>), un segno
            meno (<C>-0.5</C>) o uno spazio iniziale lasciano il testo nel campo, lo segnano come
            non valido e mostrano sotto{" "}
            <C>Inserisci un numero decimale non negativo usando solo cifre e al massimo un punto.</C>{" "}
            Gli altri due campi vengono svuotati finché il valore non torna valido. Nel campo Wei,
            un punto, un segno o un hex <C>0x</C> mostra{" "}
            <C>Il wei deve essere un numero intero non negativo composto solo da cifre.</C> Per
            convertire un valore hex da una risposta RPC, trasformalo prima in decimale con il{" "}
            <ToolLink id="number-base" locale="it">convertitore di basi numeriche</ToolLink>.
          </Item>
          <Item>
            <strong>Troppi decimali sono un errore, non vengono arrotondati.</strong> ETH ha 18
            cifre decimali e gwei 9, e non esiste nulla di più piccolo di un wei. Scrivi{" "}
            <C>0.0000000000000000015</C> ETH (19 cifre) e lo strumento mostra{" "}
            <C>Troppe cifre decimali: ETH ne ammette al massimo 18. Importi più piccoli non si possono esprimere in wei.</C>{" "}
            invece di un risultato; <C>0.0000000005</C> gwei mostra lo stesso messaggio per Gwei
            con un massimo di 9. <C>parseEther</C> e <C>parseGwei</C> di viem li arrotonderebbero in
            silenzio a 2 wei e 1 wei. Gli zeri finali non contano: <C>1.0000000000</C> gwei sono{" "}
            <C>1000000000</C> wei.
          </Item>
          <Item>
            <strong>Nessun limite superiore.</strong> Il più grande <C>uint256</C>, 2^256 - 1 wei,
            si converte in{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH
            senza perdere una cifra.
          </Item>
        </List>
      </Section>

      <Section title="Perché i calcoli in wei richiedono interi e non float">
        <P>
          Un <C>number</C> JavaScript è un float a 64 bit. Rappresenta esattamente gli interi solo
          fino a 2^53 - 1 (<C>9007199254740991</C>), che in wei corrisponde a circa 0,009 ETH. Oltre
          quel valore si perdono cifre: <C>Number(&quot;1000000000000000001&quot;)</C> è{" "}
          <C>1000000000000000000</C>. Nemmeno le frazioni decimali sono esatte, quindi
          moltiplicare prima e convertire dopo dà importi in wei sbagliati:
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          Tieni gli importi come stringhe per l&apos;input e la visualizzazione, e come{" "}
          <C>bigint</C> (o <C>uint256</C> in Solidity) per tutto il resto. È l&apos;approccio
          adottato dal convertitore, quindi il suo output si può incollare in sicurezza in una
          transazione o in un test.
        </P>
      </Section>

      <Section title="Converti le unità nel codice">
        <P>
          Con <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext>, le stesse
          conversioni che fa lo strumento:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity ha i{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            suffissi delle unità di ether
          </Ext>{" "}
          per i letterali numerici: <C>1 ether == 1e18</C>, <C>1 gwei == 1e9</C> e{" "}
          <C>1 wei == 1</C>. I suffissi <C>finney</C> e <C>szabo</C> sono stati rimossi in
          Solidity 0.7.0. Con Foundry, <C>cast to-wei 0.01 ether</C> e{" "}
          <C>cast from-wei 21000000000000</C> fanno le stesse conversioni da riga di comando.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            I token ERC-20 hanno i propri decimali, spesso diversi da 18 (USDC ne usa 6). Per loro
            usa il{" "}
            <ToolLink id="token-decimals-converter" locale="it">convertitore di decimali dei token</ToolLink>.
          </Item>
          <Item>
            Per trasformare un prezzo del gas in gwei in una commissione in ETH e USD, usa lo{" "}
            <ToolLink id="gas-estimator" locale="it">stimatore del prezzo del gas</ToolLink>.
          </Item>
          <Item>
            Per leggere un <C>value</C> o un <C>gasPrice</C> in hex da una transazione grezza, usa
            il <ToolLink id="transaction-decoder" locale="it">decodificatore di transazioni</ToolLink>{" "}
            o il <ToolLink id="number-base" locale="it">convertitore di basi numeriche</ToolLink>.
          </Item>
        </List>
        <P>
          Per altro, guarda{" "}
          <PageLink href="/?category=web3" locale="it">tutti gli strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quanti wei ci sono in un ETH?",
      answer:
        "Un ETH equivale a 10^18 wei, cioè 1,000,000,000,000,000,000 wei. Il wei è l'unità più piccola dell'ether, e tutti gli importi on-chain sono memorizzati come numeri interi di wei.",
    },
    {
      question: "Quanti gwei ci sono in un ETH?",
      answer:
        "Un ETH equivale a 10^9 gwei, cioè 1,000,000,000 gwei, e un gwei equivale a 10^9 wei. Il gwei è l'unità in cui di solito si esprimono i prezzi del gas.",
    },
    {
      question: "Che cosa succede se inserisco più decimali di quelli consentiti dall'unità?",
      answer:
        "Il convertitore mostra un errore invece di arrotondare, perché non esiste nulla di più piccolo di un wei. ETH ammette al massimo 18 cifre decimali e gwei al massimo 9, quindi 0.0000000000000000015 ETH o 0.0000000005 gwei vengono rifiutati. parseEther e parseGwei di viem li arrotonderebbero a 2 wei e 1 wei.",
    },
    {
      question: "Posso usare questo convertitore per i token ERC-20?",
      answer:
        "Solo per i token con 18 decimali, come DAI o WETH. Token come USDC (6 decimali) o WBTC (8 decimali) richiedono un convertitore che ti permetta di impostare i decimali, come il convertitore di decimali dei token.",
    },
  ],
};
