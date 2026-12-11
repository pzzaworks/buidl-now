import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "Convertitore di decimali dei token: da importi leggibili a unità grezze",
  features: [
    "Converte importi di token leggibili in unità intere grezze",
    "Converte le unità grezze di nuovo in un importo leggibile",
    "Qualsiasi valore di decimali da 0 a 77",
    "Conversione esatta su bigint con parseUnits e formatUnits di viem, senza virgola mobile",
    "Errori chiari per input non validi e per un numero di cifre decimali superiore a quello del token",
    "Pulsanti di copia su entrambi i risultati",
  ],
  body: (
    <>
      <Section title="Converti importi di token in unità grezze e viceversa">
        <P>
          Imposta <strong>Decimali</strong> sul valore di <C>decimals()</C> del token (18 per
          impostazione predefinita), poi usa una delle due direzioni:
        </P>
        <List ordered>
          <Item>
            <strong>Leggibile → Grezzo</strong>: scrivi l&apos;importo in{" "}
            <strong>Importo (leggibile)</strong> e premi <strong>Converti in grezzo</strong>. Il
            risultato compare in <strong>Importo grezzo (tipo Wei)</strong>.
          </Item>
          <Item>
            <strong>Grezzo → Leggibile</strong>: premi <strong>Converti in leggibile</strong>.
            Legge il campo <strong>Importo grezzo (tipo Wei)</strong>, che puoi anche modificare o
            in cui puoi incollare direttamente, per esempio il risultato di un <C>balanceOf</C>, e
            scrive il risultato in <strong>Importo leggibile</strong>.
          </Item>
        </List>
        <P>
          I risultati non si aggiornano da soli quando cambi i decimali; premi di nuovo il
          pulsante. <strong>Reimposta</strong> svuota gli importi e riporta i decimali a 18. La
          conversione usa <C>parseUnits</C> e <C>formatUnits</C> di viem su valori{" "}
          <C>bigint</C>, quindi è esatta per numeri di qualsiasi lunghezza. Un input non valido
          mostra un messaggio di errore sotto il pulsante al posto del risultato. Funziona nel tuo
          browser senza alcuna richiesta di rete.
        </P>
      </Section>

      <Section title="Cosa sono i decimali di un token">
        <P>
          I contratti ERC-20 memorizzano ogni saldo e ogni importo di trasferimento come intero
          senza segno. La funzione facoltativa <C>decimals()</C> di{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> dice a wallet e app dove
          mettere la virgola decimale quando mostrano quell&apos;intero. Lo standard la indica come
          facoltativa e pensata per l&apos;usabilità; <C>balanceOf</C>, <C>transfer</C> e{" "}
          <C>approve</C> ricevono e restituiscono sempre l&apos;intero grezzo.
        </P>
        <Pre label="Formula">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="Decimali dei token più comuni">
          <P>
            Questi sono i decimali dei principali contratti su Ethereum mainnet, con una
            conversione fornita dallo strumento per ciascuno:
          </P>
          <Table head={["Token", "Decimali", "Importo leggibile", "Importo grezzo"]} rows={tokenRows} />
          <P>
            Nell&apos;altro senso, il valore grezzo <C>1234567</C> con 6 decimali è{" "}
            <C>1.234567</C>, e il valore grezzo <C>1</C> con 18 decimali è{" "}
            <C>0.000000000000000001</C>. Le versioni bridged o ridistribuite di un token su altre
            chain possono usare decimali diversi dall&apos;originale, quindi leggi{" "}
            <C>decimals()</C> dal contratto esatto con cui stai lavorando.
          </P>
        </SubSection>
      </Section>

      <Section title="Come il convertitore gestisce i casi limite">
        <List>
          <Item>
            <strong>Solo numeri decimali semplici e non negativi.</strong> Usa cifre e al massimo
            un punto; forme parziali come <C>1.</C> e <C>.5</C> vanno bene. Qualsiasi altra cosa,
            come <C>1,5</C>, <C>1e3</C>, <C>1.2.3</C> o <C>-0.5</C>, mostra l&apos;errore{" "}
            <C>Inserisci un numero decimale non negativo usando solo cifre e al massimo un punto, per esempio 1.5.</C>{" "}
            e lascia vuoto il risultato. Il campo grezzo accetta solo cifre, quindi lì <C>1.5</C>,{" "}
            <C>-1</C> o <C>0x10</C> mostrano{" "}
            <C>Inserisci l&apos;importo raw come numero intero non negativo usando solo cifre.</C>
          </Item>
          <Item>
            <strong>Le cifre decimali in eccesso sono un errore, mai tagliate in silenzio.</strong>{" "}
            <C>1.2345678</C> con 6 decimali mostra{" "}
            <C>Troppe cifre decimali: questo token ha 6 decimali. Rimuovi le cifre in eccesso; il convertitore non arrotonda.</C>{" "}
            al posto di un risultato, e lo stesso vale per <C>1.9</C> con 0 decimali.{" "}
            <C>parseUnits</C> di viem arrotonderebbe lo stesso input a <C>1234568</C>; il
            convertitore ti fa scegliere le cifre da solo. Gli zeri finali non contano:{" "}
            <C>1.50000000</C> con 6 decimali è <C>1500000</C>.
          </Item>
          <Item>
            <strong>Gli zeri vengono eliminati.</strong> La conversione in forma leggibile elimina
            gli zeri finali della parte frazionaria e gli zeri iniziali del valore grezzo: il valore
            grezzo <C>1000000</C> con 6 decimali è <C>1</C>, e il valore grezzo <C>000123</C> con 2
            decimali è <C>1.23</C>.
          </Item>
          <Item>
            <strong>I decimali sono numeri interi da 0 a 77.</strong> Qualsiasi altra cosa, inclusa
            una frazione come <C>6.5</C>, mostra <C>Decimali non validi (0-77)</C>. Il limite di 77
            deriva da <C>uint256</C>: il suo massimo, 2^256 - 1, ha 78 cifre (circa 1,16 × 10^77),
            quindi con 77 decimali un token potrebbe contenere al massimo circa 1,16 token interi.
          </Item>
        </List>
      </Section>

      <Section title="Errori comuni con i decimali">
        <List>
          <Item>
            <strong>Dare per scontato 18.</strong> Passare <C>parseEther(&quot;100&quot;)</C> a un
            trasferimento di USDC richiede 100 × 10^12 USDC. Usa sempre i decimali del token
            specifico.
          </Item>
          <Item>
            <strong>Confrontare importi grezzi di token diversi.</strong> Il valore grezzo{" "}
            <C>1000000</C> è 1 USDC ma solo 0.000000000001 WETH. Porta entrambi in unità leggibili,
            o scalali agli stessi decimali, prima di confrontarli o dividerli.
          </Item>
          <Item>
            <strong>Virgola mobile.</strong> <C>amount * 10 ** decimals</C> su un <C>number</C>{" "}
            JavaScript perde precisione per i token a 18 decimali. Mantieni gli importi come
            stringhe e <C>bigint</C>, come fanno questo strumento e viem.
          </Item>
          <Item>
            <strong>Dividere troppo presto in Solidity.</strong> La divisione intera tronca, quindi
            moltiplica prima di dividere quando scali un importo tra decimali diversi.
          </Item>
        </List>
      </Section>

      <Section title="Convertire nel codice">
        <P>
          Con <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext>, leggi i decimali
          dal contratto e passali a <C>parseUnits</C> e <C>formatUnits</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>In Solidity, scala con i decimali del token, moltiplicando prima:</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Per l&apos;ETH stesso, con wei e gwei affiancati, usa il{" "}
            <ToolLink id="eth-unit-converter" locale="it">convertitore di unità ETH</ToolLink>.
          </Item>
          <Item>
            Per inserire un importo grezzo nella calldata, per esempio per{" "}
            <C>transfer(address,uint256)</C>, usa il{" "}
            <ToolLink id="abi-encoder" locale="it">codificatore ABI</ToolLink>; per rileggerlo da
            una transazione, usa il{" "}
            <ToolLink id="transaction-decoder" locale="it">decodificatore di transazioni</ToolLink>.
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
      question: "Cosa sono i decimali dei token ERC-20?",
      answer:
        "I decimali dicono ai wallet dove mettere la virgola decimale. Un token memorizza gli importi come interi e, con 6 decimali, il valore grezzo 1000000 viene mostrato come 1 token. La funzione decimals() influisce solo sulla visualizzazione; i calcoli del contratto usano sempre l'intero grezzo.",
    },
    {
      question: "Quanti decimali hanno USDC, WBTC e DAI?",
      answer:
        "Su Ethereum mainnet, USDC e USDT hanno 6 decimali, WBTC ne ha 8, e DAI e WETH ne hanno 18. Le versioni su altre chain possono essere diverse, quindi leggi decimals() dal contratto che usi.",
    },
    {
      question: "Come converto un importo di token nel suo valore grezzo?",
      answer:
        "Moltiplica l'importo per 10 elevato al numero di decimali del token. 100 USDC con 6 decimali sono 100000000, e 1.5 DAI con 18 decimali sono 1500000000000000000. Il convertitore qui sopra lo fa in modo esatto, senza errori di virgola mobile.",
    },
    {
      question: "Cosa succede se inserisco più cifre decimali di quante ne abbia il token?",
      answer:
        "Questo convertitore mostra un errore invece di un risultato, quindi 1.2345678 con 6 decimali viene rifiutato anziché essere tagliato a 1234567 o arrotondato. parseUnits di viem arrotonda in silenzio lo stesso input a 1234568, quindi controlla le cifre prima di convertire.",
    },
  ],
};
