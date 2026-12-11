import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Usual cause and fix for each panic code. The codes come from the tool's own list
// (panicCodes, copied from the Solidity docs), so the table and the decoder cannot
// drift apart; src/lib/__tests__/revert-reason-guide.test.ts checks that list against
// the docs. The meanings below are the strings the tool shows in this locale
// (toolUI.revert-reason-decoder.panicDescriptions in it.json).
const panicMeanings: Record<number, string> = {
  0x00: "Panic generico inserito dal compilatore",
  0x01: "assert chiamato con una condizione falsa",
  0x11: "Overflow o underflow aritmetico al di fuori di un blocco unchecked",
  0x12: "Divisione o modulo per zero",
  0x21: "Conversione di un valore troppo grande o negativo in un tipo enum",
  0x22: "Accesso a un array di byte in storage codificato in modo errato",
  0x31: ".pop() su un array vuoto",
  0x32: "Indice di array, bytesN o slice di array fuori dai limiti o negativo",
  0x41: "Troppa memoria allocata o array troppo grande",
  0x51: "Chiamata a una variabile di tipo funzione interna inizializzata a zero",
};

const panicFixes: Record<number, string> = {
  0x00: "Raro. Il compilatore ha inserito un controllo che non ha un codice più specifico; controlla la versione del compilatore e il suo elenco di bug noti.",
  0x01: "Un invariante che hai asserito è violato. Trova l'assert e lo stato o l'input che lo viola; valida l'input dell'utente con require o con un errore personalizzato.",
  0x11: "Una sottrazione è scesa sotto zero o una somma ha superato il massimo del tipo, come un saldo meno un importo più grande o un contatore uint8 oltre 255. Controlla gli importi e fai revert con un errore chiaro prima del calcolo.",
  0x12: "Un divisore come una total supply, un prezzo o un numero di quote è zero. Proteggi il denominatore prima di dividere.",
  0x21: "Un intero fuori dall'intervallo dell'enum è stato convertito nell'enum. Valida il valore prima della conversione.",
  0x22: "Lo storage è stato scritto al di fuori del normale codice Solidity, ad esempio da inline assembly o da un conflitto di layout dello storage.",
  0x31: "pop() è stato chiamato su un array vuoto. Controlla prima la lunghezza.",
  0x32: "Un indice va oltre la fine di un array, spesso per un limite di ciclo sbagliato di uno o un indice preso dall'input. Controlla i < array.length.",
  0x41: "Un array è stato dimensionato in base all'input, come new uint256[](n) con un n enorme. Limita la dimensione.",
  0x51: "Un puntatore a funzione interna è stato chiamato prima di essere assegnato. Assegnalo prima di chiamarlo.",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code] ?? description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Decodificatore di motivi di revert",
  features: [
    "Decodifica i messaggi di revert Error(string), anche con testo non ASCII",
    "Dà un nome ai codici Panic(uint256) di Solidity, come l'overflow 0x11",
    "Decodifica gli errori personalizzati e i loro argomenti da firme incollate o da un ABI JSON",
    "Segnala i dati di revert vuoti",
    "Ripete una transazione fallita dal suo hash con eth_call tramite il tuo URL RPC",
    "Mostra il selector e i dati di revert grezzi",
  ],
  body: (
    <>
      <Section title="Decodifica dati di revert o una transazione fallita">
        <P>Il decodificatore ha due modalità:</P>
        <List ordered>
          <Item>
            <strong>Dati di revert (Hex)</strong>: incolla l&apos;hex ottenuto da un{" "}
            <C>eth_call</C> fallito, da un errore del wallet o da un test e premi{" "}
            <strong>Decodifica dati di revert</strong>. Spazi e a capo vengono ignorati. La
            decodifica avviene nel tuo browser senza alcuna richiesta di rete.
          </Item>
          <Item>
            <strong>Hash della transazione</strong>: incolla l&apos;hash di una transazione
            fallita e un URL RPC della sua chain, poi premi <strong>Recupera e decodifica</strong>.
            Il tuo browser chiama <C>eth_getTransactionReceipt</C>, poi{" "}
            <C>eth_getTransactionByHash</C>, e ripete la transazione con <C>eth_call</C> per
            ottenerne i dati di revert. Queste richieste vanno dal tuo browser direttamente
            all&apos;URL RPC che hai inserito, quindi quel provider vede l&apos;hash.
          </Item>
        </List>
        <P>
          Il risultato indica l&apos;errore e il suo selector: il messaggio di un{" "}
          <C>Error(string)</C>, il codice e il significato di un <C>Panic(uint256)</C>, oppure un
          errore personalizzato. Il campo facoltativo{" "}
          <strong>Firme degli errori o ABI</strong> accetta firme di errori
          personalizzati, una per riga (
          <C>error InsufficientBalance(uint256 available, uint256 required)</C>), oppure un ABI
          JSON o un artifact di build Foundry/Hardhat, e decodifica gli errori personalizzati con i
          loro argomenti. I dati di revert vuoti vengono segnalati come revert senza motivo. Altri
          strumenti per i contratti si trovano nella categoria{" "}
          <PageLink href="/?category=web3" locale="it">strumenti Web3</PageLink>.
        </P>
      </Section>

      <Section title="Come sono strutturati i dati di revert">
        <P>
          I dati di revert hanno la stessa struttura dei calldata: i primi 4 byte sono un
          selector, cioè i primi 4 byte dell&apos;hash keccak256 della firma dell&apos;errore, e
          il resto sono i suoi argomenti, codificati in ABI. Questo è{" "}
          <C>revert(&quot;Not enough Ether provided.&quot;)</C>, l&apos;esempio della{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            documentazione di Solidity
          </Ext>
          , diviso nelle sue parti:
        </P>
        <Pre label="Dati di revert Error(string)">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          Incollalo nello strumento e il messaggio torna come{" "}
          <C>Not enough Ether provided.</C>. Il decodificatore legge il campo della lunghezza,
          quindi i messaggi non ASCII arrivano intatti.
        </P>
        <SubSection title={'0x08c379a0: Error(string) da require e revert("...")'}>
          <P>
            <C>0x08c379a0</C> è <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>. Solidity lo
            restituisce per <C>require(condition, &quot;message&quot;)</C> e{" "}
            <C>revert(&quot;message&quot;)</C>. Se vedi questo selector, il motivo è una semplice
            stringa scritta dall&apos;autore del contratto.
          </P>
        </SubSection>
        <SubSection title="0x4e487b71: Panic(uint256) da assert e aritmetica controllata">
          <P>
            <C>0x4e487b71</C> è <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>. Il
            compilatore lo inserisce per le chiamate <C>assert</C> fallite e per i controlli a
            runtime come overflow, divisione per zero e indici fuori dai limiti. L&apos;unico
            argomento è un codice. Un overflow ha questo aspetto e si decodifica nel codice{" "}
            <C>0x11</C>:
          </P>
          <Pre label="Dati di revert Panic(uint256)">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="Qualsiasi altro selector: un errore personalizzato">
          <P>
            Da Solidity 0.8.4 i contratti possono dichiarare errori come{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> e{" "}
            <C>revert InsufficientBalance(100, 250)</C>. I dati iniziano con il selector proprio di
            quell&apos;errore. Dati vuoti (<C>0x</C>) indicano un semplice <C>revert()</C>, un{" "}
            <C>require(condition)</C> senza messaggio, o un fallimento che non restituisce alcun
            dato.
          </P>
        </SubSection>
      </Section>

      <Section title="Codici panic di Solidity">
        <P>
          L&apos;elenco completo della documentazione di Solidity, lo stesso usato dal
          decodificatore, con la causa tipica e la soluzione:
        </P>
        <Table
          caption="Codici Panic(uint256) di Solidity"
          head={["Codice", "Significato", "Causa tipica e soluzione"]}
          rows={panicRows}
        />
        <P>
          Da Solidity 0.8.0 l&apos;aritmetica è controllata per impostazione predefinita, quindi{" "}
          <C>0x11</C> è il panic che incontrerai più spesso. Prima della 0.8.0, un{" "}
          <C>assert</C> fallito usava invece l&apos;opcode invalid, che consuma tutto il gas
          rimanente e non restituisce dati.
        </P>
      </Section>

      <Section title="Decodificare gli errori personalizzati">
        <P>
          Il selector di un errore personalizzato è formato dai primi 4 byte dell&apos;hash
          keccak256 della sua firma canonica: il nome e i tipi dei parametri, senza nomi né
          spazi. Per <C>InsufficientBalance(uint256,uint256)</C> è <C>0xcf479181</C>, e il revert
          per <C>InsufficientBalance(100, 250)</C> è:
        </P>
        <Pre label="Dati di revert di un errore personalizzato">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          Senza una firma lo strumento può solo segnalare «Errore personalizzato» e il selector{" "}
          <C>0xcf479181</C>; non interroga un database di firme. Incolla{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C> nel campo
          facoltativo, oppure l&apos;ABI del contratto, e gli stessi dati si decodificano in{" "}
          <C>InsufficientBalance</C> con <C>available: 100</C> e <C>required: 250</C>.
        </P>
        <P>Se non hai l&apos;ABI:</P>
        <List>
          <Item>
            Controlla il sorgente verificato del contratto su un block explorer e copia le
            dichiarazioni degli errori.
          </Item>
          <Item>
            Ipotizza una firma e{" "}
            <ToolLink id="function-selector" locale="it">
              calcola il selector di un errore personalizzato
            </ToolLink>{" "}
            per verificare che corrisponda. La formula del selector è la stessa delle funzioni.
          </Item>
          <Item>
            <ToolLink id="method-id-finder" locale="it">Cerca un selector da 4 byte</ToolLink> in
            un database pubblico di firme. Una corrispondenza non è garantita, e 4 byte possono
            entrare in collisione, quindi verifica il risultato.
          </Item>
          <Item>
            Una volta noti i tipi dei parametri, puoi anche{" "}
            <ToolLink id="abi-encoder" locale="it">decodificare in ABI gli argomenti dell&apos;errore</ToolLink>:
            togli i primi 4 byte e decodifica il resto.
          </Item>
        </List>
      </Section>

      <Section title="Ottenere il motivo del revert dall'hash di una transazione">
        <P>
          Una transazione minata non conserva i propri dati di revert: la ricevuta registra solo{" "}
          <C>status: 0x0</C>. Per recuperare il motivo, lo strumento riesegue la transazione con{" "}
          <C>eth_call</C>, usando i suoi <C>from</C>, <C>to</C>, input, value e gas, sullo stato
          del blocco precedente a quello in cui è stata minata, e decodifica l&apos;errore
          restituito dal nodo. Il risultato mostra lo stato di quale blocco è stato usato. Una
          transazione riuscita viene segnalata come tale.
        </P>
        <P>Una ripetizione è una simulazione, quindi può differire da ciò che è accaduto:</P>
        <List>
          <Item>
            Viene eseguita prima di tutte le transazioni dello stesso blocco. Se una transazione
            precedente in quel blocco ha causato il fallimento (un prezzo si è mosso, un nonce è
            stato usato, un saldo è stato speso), la ripetizione può riuscire. In quel caso lo
            strumento indica che la ripetizione non è andata in revert.
          </Item>
          <Item>
            Alcuni provider non restituiscono dati di errore da <C>eth_call</C>, ma solo
            «execution reverted». Lo strumento mostra il messaggio del provider.
          </Item>
          <Item>
            I blocchi vecchi richiedono un archive node. Molti endpoint RPC conservano solo lo
            stato recente e rifiutano le chiamate su numeri di blocco più vecchi.
          </Item>
          <Item>
            Una transazione che ha esaurito il gas fallisce senza dati di revert, quindi non
            c&apos;è nulla da decodificare.
          </Item>
        </List>
        <P>
          Quando la ripetizione non riproduce il fallimento, una trace dell&apos;esecuzione reale
          è più affidabile:{" "}
          <ToolLink id="trace-visualizer" locale="it">traccia la transazione fallita</ToolLink> con{" "}
          <C>debug_traceTransaction</C> per vedere quale chiamata interna è andata in revert. Se
          hai la transazione firmata grezza, puoi anche{" "}
          <ToolLink id="transaction-decoder" locale="it">decodificare la transazione grezza</ToolLink>{" "}
          per controllarne i campi.
        </P>
      </Section>

      <Section title="Ottenere i dati di revert nel codice">
        <P>
          In <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext>, simula la
          chiamata e percorri la catena di errori fino al <C>ContractFunctionRevertedError</C>.
          Metti i tuoi errori personalizzati nell&apos;ABI e viem li decodifica;{" "}
          <C>Error(string)</C> e <C>Panic(uint256)</C> vengono riconosciuti senza bisogno di
          elencarli.
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          In <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext>, una
          chiamata fallita lancia un <C>CallExceptionError</C>: verificalo con{" "}
          <C>isCallException(err)</C>, poi leggi <C>err.data</C> (i dati di revert grezzi),{" "}
          <C>err.reason</C> e <C>err.revert</C> (nome, firma e argomenti quando ethers è riuscito
          a decodificarlo). Per i tuoi errori, <C>contract.interface.parseError(err.data)</C>{" "}
          restituisce un <C>ErrorDescription</C>, oppure <C>null</C> quando nessun errore
          dell&apos;ABI corrisponde.
        </P>
        <P>
          Con <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext>,{" "}
          <C>cast decode-error</C> decodifica i dati di errore; passa la firma con <C>--sig</C>,
          altrimenti prova una cache locale e un database pubblico di firme. <C>cast run</C>{" "}
          ripete localmente una transazione minata e ne stampa la trace:
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come decodifico il motivo di un revert dai dati di errore?",
      answer:
        "Guarda i primi 4 byte. 0x08c379a0 è Error(string) e il resto è un messaggio codificato in ABI; 0x4e487b71 è Panic(uint256) con un codice; qualsiasi altro valore è un errore personalizzato che richiede la sua firma o l'ABI. Incolla l'hex nel decodificatore qui sopra per ottenere il messaggio, il significato del panic o l'errore personalizzato decodificato.",
    },
    {
      question: "Che cosa significa 0x08c379a0?",
      answer:
        "È il selector di Error(string), i primi 4 byte di keccak256(\"Error(string)\"). Solidity lo restituisce per require(condition, \"message\") e revert(\"message\"), seguito dal messaggio codificato in ABI: un offset, una lunghezza e i byte UTF-8.",
    },
    {
      question: "Che cos'è il codice panic 0x11 in Solidity?",
      answer:
        "Panic(0x11) significa che un'operazione aritmetica è andata in overflow o underflow al di fuori di un blocco unchecked, ad esempio sottraendo da un saldo un importo più grande. Da Solidity 0.8.0 l'aritmetica è controllata per impostazione predefinita, quindi la transazione va in revert invece di ricominciare da capo. Controlla i valori coinvolti e fai revert con un errore chiaro prima del calcolo.",
    },
    {
      question: "Come ottengo il motivo del revert di una transazione fallita?",
      answer:
        "Le ricevute non memorizzano i dati di revert, quindi la transazione va ripetuta. Incolla l'hash e un URL RPC nella modalità transazione del decodificatore: ripete la chiamata con eth_call sullo stato del blocco precedente e decodifica il risultato. Se il fallimento dipendeva da transazioni precedenti nello stesso blocco, usa invece una trace (debug_traceTransaction o cast run).",
    },
    {
      question: "Come decodifico un errore personalizzato di Solidity?",
      answer:
        "Ti serve la firma dell'errore. Incollala, ad esempio error InsufficientBalance(uint256 available, uint256 required), oppure l'ABI del contratto nel campo facoltativo, e il decodificatore mostra il nome dell'errore e i suoi argomenti. Senza di essa ottieni solo il selector da 4 byte, che puoi cercare in un database di firme o confrontare con il sorgente verificato.",
    },
    {
      question: "Perché 'execution reverted' non mostra alcun motivo?",
      answer:
        "Il contratto potrebbe essere andato in revert senza dati: revert(), require(condition) senza messaggio, un fallimento per esaurimento del gas, o un opcode invalid con i vecchi compilatori. Alcuni provider RPC eliminano anche i dati di errore dalle risposte di eth_call. Prova un altro provider, oppure traccia la transazione per vedere quale chiamata è fallita.",
    },
  ],
};
