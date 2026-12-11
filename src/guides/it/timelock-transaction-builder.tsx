import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Costruttore di transazioni timelock",
  features: [
    "Compound Timelock (queueTransaction) e OpenZeppelin TimelockController (schedule)",
    "Codifica in ABI la chiamata al contratto di destinazione a partire da una signature di funzione e da parametri separati da virgola",
    "Calldata di accodamento/schedule ed esecuzione pronte da inviare al contratto timelock",
    "ETA con un margine di sicurezza configurabile, come timestamp Unix e in ora locale",
    "Valore in ETH convertito in wei; ogni input viene validato con un messaggio di errore chiaro",
  ],
  body: (
    <>
      <Section title="Genera la calldata di accodamento ed esecuzione del timelock">
        <P>
          Scegli il <strong>Tipo di timelock</strong>, poi compila{" "}
          <strong>Indirizzo del contratto di destinazione</strong> (il contratto che il timelock
          chiamerà), <strong>Firma della funzione</strong> (per esempio{" "}
          <C>transfer(address,uint256)</C>), <strong>Parametri (separati da virgola)</strong>,{" "}
          <strong>Valore (ETH)</strong> e il ritardo in <strong>Ritardo (giorni)</strong> e{" "}
          <strong>Ritardo (ore)</strong>, e premi <strong>Genera dati Timelock</strong>. Lo
          strumento mostra:
        </P>
        <List>
          <Item>
            <strong>Calldata della funzione</strong>: il selettore più i parametri codificati in
            ABI, cioè la chiamata che il timelock farà al contratto di destinazione.
          </Item>
          <Item>
            Gli argomenti delle funzioni di accodamento (o schedule) ed esecuzione in formato JSON,
            e le stesse chiamate codificate in ABI come <strong>Calldata di queueTransaction</strong>{" "}
            e <strong>Calldata di executeTransaction</strong> (oppure{" "}
            <strong>Calldata di schedule</strong> e <strong>Calldata di execute</strong>). Inviale
            all&apos;indirizzo del timelock, per esempio da una Safe o da una proposta di governance.
          </Item>
          <Item>
            Il primo momento utile di esecuzione come timestamp Unix e nella lingua e nel fuso
            orario del tuo browser.
          </Item>
        </List>
        <P>
          Tutto viene calcolato nel tuo browser con viem e lo strumento non fa nessuna richiesta di
          rete. Non collega un wallet e non invia nulla on-chain. Un input non valido mostra un
          messaggio sopra i risultati al posto dell&apos;output.
        </P>
      </Section>

      <Section title="Sintassi dei parametri">
        <P>
          La signature può includere i nomi dei parametri e una parola chiave <C>function</C>{" "}
          iniziale; <C>function transfer(address to, uint256 amount)</C> viene normalizzata in{" "}
          <C>transfer(address,uint256)</C> prima del calcolo del selettore. I parametri sono
          separati da virgole, nell&apos;ordine della signature:
        </P>
        <Table
          head={["Tipo", "Come scriverlo", "Esempio"]}
          rows={[
            [<C key="t">address</C>, "0x più 40 caratteri hex; se usa maiuscole e minuscole deve essere un checksum valido", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "Decimale o hex 0x, senza esponente né separatori; mantenuto esatto come bigint", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> o <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "Hex 0x, di lunghezza pari; bytesN deve essere esattamente di N byte", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "Testo semplice, oppure tra virgolette doppie quando contiene una virgola", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "Parentesi quadre", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "Parentesi tonde", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>Valore (ETH)</strong> è un semplice numero decimale come <C>0.5</C>, convertito
          in wei (<C>500000000000000000</C>); <C>1,5</C>, <C>1e3</C>, i numeri negativi e più di 18
          decimali vengono rifiutati. I campi del ritardo accettano giorni e ore interi.
        </P>
      </Section>

      <Section title="Come funziona un Timelock in stile Compound">
        <P>
          Il <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>{" "}
          (usato anche da molti fork di Governor Alpha e Governor Bravo) consente solo al suo{" "}
          <C>admin</C>, di solito un contratto governor, di mettere in coda una chiamata ed
          eseguirla più tardi:
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["Regola", "Valore nel Timelock di Compound"]}
          rows={[
            ["Accodamento: eta deve essere almeno", <C key="v">block.timestamp + delay</C>],
            ["Esecuzione: non prima di", <C key="v">eta</C>],
            ["Esecuzione: non dopo", <><C>eta + GRACE_PERIOD</C> (14 giorni), altrimenti la chiamata è scaduta</>],
            ["Ritardo consentito", "Da MINIMUM_DELAY 2 giorni a MAXIMUM_DELAY 30 giorni"],
          ]}
        />
        <P>
          L&apos;esecuzione deve usare esattamente i cinque argomenti messi in coda, perché il
          timelock li cerca tramite <C>txHash</C>. Ecco perché il JSON di accodamento e quello di
          esecuzione sono identici. La chiamata di esecuzione deve anche portare con sé{" "}
          <C>value</C> wei, dato che il timelock li inoltra.
        </P>
        <SubSection title="Signature e data">
          <P>
            Con una signature non vuota, il timelock costruisce la chiamata come{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C>. Quindi{" "}
            <C>data</C> deve contenere solo gli argomenti codificati in ABI; un selettore in{" "}
            <C>data</C> comparirebbe due volte. Lo strumento riempie <C>data</C> con l&apos;
            <strong>Argomento data (parametri codificati)</strong> e <C>signature</C> con la
            signature canonica.
          </P>
        </SubSection>
        <SubSection title="Il margine di sicurezza dell'ETA">
          <P>
            L&apos;ETA è l&apos;ora attuale più il ritardo più il{" "}
            <strong>Margine di sicurezza dell&apos;ETA (minuti)</strong>, 10 minuti per
            impostazione predefinita. Senza margine, la transazione di accodamento viene minata
            qualche secondo dopo il calcolo dell&apos;ETA e fa revert con{" "}
            <C>Estimated execution block must satisfy delay.</C> Aumenta il margine quando la
            transazione di accodamento richiede prima le firme di una multisig o un voto di
            governance; impostalo a <C>0</C> per ottenere esattamente ora più il ritardo.
          </P>
        </SubSection>
      </Section>

      <Section title="Esempio svolto: mettere in coda un trasferimento di token">
        <P>
          Tipo di timelock <strong>Compound Timelock</strong>, destinazione USDC su mainnet (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), signature{" "}
          <C>transfer(address,uint256)</C>, parametri{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C> (1 USDC verso un indirizzo di
          test pubblico), valore <C>0</C>, un ritardo di 2 giorni e il margine predefinito di 10
          minuti. Generata al tempo Unix <C>1767225600</C>, l&apos;ETA è <C>1767399000</C> (172,800
          secondi più 600) e lo strumento restituisce:
        </P>
        <Pre label="Calldata della funzione">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="Dati della transazione in coda">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          Il campo <C>data</C> è la calldata della funzione senza il suo selettore{" "}
          <C>0xa9059cbb</C>. Lo strumento codifica anche la chiamata al timelock, che inizia con il
          selettore di <C>queueTransaction</C> <C>0x3a66f901</C>:
        </P>
        <Pre label="Calldata di queueTransaction">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          Il{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">TimelockController di OpenZeppelin</Ext>{" "}
          funziona in modo diverso: <C>schedule(target, value, data, predecessor, salt, delay)</C>{" "}
          riceve la calldata completa (selettore incluso) e un <C>delay</C> relativo in secondi, e
          il contratto calcola il momento in cui l&apos;operazione è pronta a partire dal blocco
          della transazione di schedule, quindi non serve alcun margine di sicurezza.{" "}
          <C>execute(target, value, payload, predecessor, salt)</C> ripete gli stessi valori.{" "}
          <strong>Predecessor (bytes32)</strong> e <strong>Salt (bytes32)</strong> valgono zero
          per impostazione predefinita. Non c&apos;è periodo di grazia: un&apos;operazione pronta
          resta eseguibile finché non viene eseguita o annullata.
        </P>
        <P>
          Lo stesso trasferimento con il tipo <strong>OpenZeppelin TimelockController</strong> dà
          un <strong>Timestamp di disponibilità (Unix)</strong> di <C>1767398400</C> e:
        </P>
        <Pre label="Dati della transazione schedule">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          La <strong>Calldata di schedule</strong> inizia con <C>0x01d5062a</C> e la{" "}
          <strong>Calldata di execute</strong> con <C>0x134008d3</C>.
        </P>
      </Section>

      <Section title="Messaggi di validazione">
        <Table
          head={["Messaggio", "Causa"]}
          rows={[
            ["Indirizzo di destinazione non valido", "La destinazione non è un indirizzo valido (o ha un checksum errato)."],
            [<C key="m">La firma richiede 2 parametri, ma ne è stato fornito 1</C>, "Il numero di parametri non corrisponde alla signature."],
            [<C key="m">Il parametro 2 (uint256) non è valido: 1e6</C>, "Un valore non è compatibile con il suo tipo; scrivi gli interi per esteso."],
            [<C key="m">Valore (ETH) deve essere un numero decimale non negativo con al massimo 18 decimali, ad es. 0.5</C>, <>Per esempio <C>1,5</C> o <C>1e3</C>.</>],
            ["Giorni e ore del ritardo devono essere numeri interi non negativi", <>Per esempio <C>1.5</C> giorni; inserisci le 12 ore in più nel campo delle ore.</>],
            ["Il ritardo deve essere maggiore di 0", "Entrambi i campi del ritardo sono vuoti o a zero."],
          ]}
        />
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>Il tipo di timelock sbagliato.</strong> Il campo <C>data</C> di Compound non ha
            selettore e il suo <C>eta</C> è assoluto; il <C>data</C> di TimelockController è la
            calldata completa e il suo <C>delay</C> è relativo. Confonderli fa fallire la chiamata
            o le fa fare qualcos&apos;altro.
          </Item>
          <Item>
            <strong>Un ritardo inferiore al minimo del contratto.</strong> Leggi prima{" "}
            <C>delay()</C> (Compound) o <C>getMinDelay()</C> (TimelockController); un ritardo più
            breve fa revert.
          </Item>
          <Item>
            <strong>Un margine troppo piccolo.</strong> Se la transazione di accodamento aspetta per
            un&apos;ora le firme della multisig, un margine di 10 minuti non basta. L&apos;ETA viene
            fissata nel momento in cui premi <strong>Genera dati Timelock</strong>.
          </Item>
          <Item>
            <strong>Leggere l&apos;ora locale come UTC.</strong> L&apos;orario leggibile usa il fuso
            orario del tuo browser; il timestamp Unix è il valore che va on-chain. Il{" "}
            <ToolLink id="epoch-converter" locale="it">convertitore di timestamp Epoch</ToolLink>{" "}
            lo mostra in UTC.
          </Item>
          <Item>
            <strong>Eseguire troppo tardi (Compound).</strong> Dopo <C>eta</C> più il periodo di
            grazia di 14 giorni la chiamata non può più essere eseguita e va rimessa in coda.
          </Item>
        </List>
        <P>
          Per controllare la calldata, decodificala con il{" "}
          <ToolLink id="abi-encoder" locale="it">codificatore ABI</ToolLink> o cerca un selettore
          con il{" "}
          <ToolLink id="function-selector" locale="it">calcolatore di selettori di funzione</ToolLink>
          . Se una multisig Safe è l&apos;admin o il proposer del timelock, il{" "}
          <ToolLink id="safe-batch-builder" locale="it">costruttore di batch Safe</ToolLink>{" "}
          trasforma la calldata di accodamento in un file per Transaction Builder. Trovi altri
          strumenti negli{" "}
          <PageLink href="/?category=web3" locale="it">strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come si calcola l'ETA di un timelock?",
      answer:
        "Per un Timelock in stile Compound l'ETA è un timestamp Unix: l'ora attuale più il ritardo del timelock più un margine di sicurezza (10 minuti per impostazione predefinita in questo strumento). Il contratto rifiuta una chiamata di accodamento il cui eta è precedente a block.timestamp più il ritardo, e la chiamata può essere eseguita da eta fino a eta più il periodo di grazia di 14 giorni. Il TimelockController di OpenZeppelin riceve invece un ritardo relativo, quindi non ha un argomento ETA.",
    },
    {
      question: "Cosa va nel campo data di queueTransaction?",
      answer:
        "Con una signature impostata, solo gli argomenti codificati in ABI: il Timelock antepone da solo bytes4(keccak256(signature)), quindi un selettore in data comparirebbe due volte. Lo strumento lo mostra come Argomento data (parametri codificati) e lo usa nella calldata di accodamento e di esecuzione.",
    },
    {
      question: "Perché queueTransaction fa revert con 'Estimated execution block must satisfy delay'?",
      answer:
        "L'eta è inferiore al timestamp del blocco corrente più il ritardo del timelock, di solito perché la transazione di accodamento è stata minata più tardi del previsto. Genera di nuovo con un Margine di sicurezza dell'ETA più ampio.",
    },
    {
      question: "Questo strumento funziona con OpenZeppelin TimelockController?",
      answer:
        "Sì. Scegli OpenZeppelin TimelockController: data diventa la calldata completa, il ritardo viene passato in secondi, predecessor e salt valgono zero per impostazione predefinita, e lo strumento codifica le chiamate schedule ed execute.",
    },
  ],
};
