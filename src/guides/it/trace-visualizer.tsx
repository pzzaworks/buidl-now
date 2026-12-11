import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "Visualizzatore di trace delle transazioni",
  features: [
    "Incolla il JSON di callTracer o recupera un trace tramite l'hash della transazione",
    "Albero delle chiamate comprimibile con frame CALL, DELEGATECALL, STATICCALL, CREATE e CREATE2",
    "Selettore di funzione, gas usato e gas limit, valore ed errore per ogni frame",
    "Frame falliti contrassegnati come FALLITA",
    "Valore in ETH, chiamate totali, profondità massima delle chiamate e gas di esecuzione della transazione",
    "Copia di indirizzi e dati di input e output",
  ],
  body: (
    <>
      <Section title="Visualizza un call trace">
        <P>
          In <strong>Metodo di input</strong> scegli <strong>JSON del trace</strong> per incollare
          un trace che hai già, oppure <strong>Hash della transazione</strong> per recuperarne uno.
          In modalità JSON, incolla il risultato di un trace <C>callTracer</C> e premi{" "}
          <strong>Analizza e visualizza</strong>. In modalità hash, inserisci l&apos;hash e un URL
          RPC il cui nodo risponda a <C>debug_traceTransaction</C>, poi premi{" "}
          <strong>Recupera e visualizza</strong>. Lo strumento invia questa richiesta:
        </P>
        <Pre label="Richiesta JSON-RPC">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          Il risultato è un albero con un riquadro per ogni frame di chiamata, tutti espansi
          all&apos;inizio. Clicca su un frame che ha figli per comprimerlo o espanderlo;{" "}
          <strong>Aggiorna</strong> sopra l&apos;albero espande di nuovo ogni frame, in entrambe le
          modalità di input. Ogni riquadro mostra il tipo di chiamata, i primi quattro byte
          dell&apos;input come selettore di funzione, gli indirizzi <strong>Da:</strong> e{" "}
          <strong>A:</strong> abbreviati con i pulsanti di copia, <strong>Gas:</strong> come gas
          usato / gas limit in decimale, il valore in ETH quando non è zero (passaci sopra con il
          mouse per vedere i wei grezzi in hex), e i dati di input e output. Un frame con un campo{" "}
          <C>error</C> diventa rosso, riceve un badge <strong>FALLITA</strong> e mostra il testo
          dell&apos;errore.
        </P>
      </Section>

      <Section title="Il formato callTracer">
        <P>
          Il{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          integrato di Geth restituisce un oggetto per ogni frame di chiamata, con i frame annidati
          in <C>calls</C>. I numeri sono stringhe hex. Altri client e provider che implementano{" "}
          <C>callTracer</C> restituiscono la stessa struttura. Un esempio abbreviato con tre frame
          annidati:
        </P>
        <Pre label="Output di callTracer (abbreviato)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="Tipi di chiamata nell'albero"
          head={["Tipo", "Significato"]}
          rows={[
            [<C key="t">CALL</C>, "Una chiamata normale; esegue il codice del destinatario nello storage del destinatario e può inviare ETH"],
            [<C key="t">STATICCALL</C>, "Una chiamata in sola lettura; qualsiasi modifica dello stato al suo interno fa revert"],
            [<C key="t">DELEGATECALL</C>, "Esegue il codice del destinatario nello storage del chiamante, con msg.sender e msg.value del chiamante"],
            [<C key="t">CREATE / CREATE2</C>, "Deployment di un contratto; l'indirizzo to è il nuovo contratto"],
          ]}
        />
        <P>
          Per questo esempio il riquadro radice riporta <C>0xa9059cbb</C>,{" "}
          <C>Gas: 50000 / 200000</C> e <C>Valore: 1 ETH</C>. L&apos;importo in wei hex{" "}
          <C>0xde0b6b3a7640000</C> viene convertito in modo esatto, senza arrotondamenti, quindi
          anche importi molto grandi o molto piccoli conservano tutte le cifre; per altre unità usa
          il <ToolLink id="eth-unit-converter" locale="it">convertitore di unità ETH</ToolLink>.
          Per dare un nome a un selettore, cercalo nella{" "}
          <ToolLink id="method-id-finder" locale="it">ricerca di Method ID</ToolLink>; per leggere
          gli argomenti, decodifica l&apos;input dopo i primi quattro byte con il{" "}
          <ToolLink id="abi-encoder" locale="it">decodificatore ABI</ToolLink>.
        </P>
      </Section>

      <Section title="Leggere correttamente le statistiche">
        <P>Sopra l&apos;albero ci sono tre numeri. Per il trace di esempio sono:</P>
        <Table
          caption="Statistiche del trace di esempio"
          head={["Statistica", "Valore", "Come viene calcolata"]}
          rows={[
            ["Chiamate totali", "4", "Ogni frame, radice inclusa"],
            ["Profondità massima", "2", "Livello di annidamento del frame più profondo; la radice ha profondità 0"],
            ["Gas totale", "50,000", "Il gasUsed del frame radice"],
          ]}
        />
        <P>
          Gas totale è il <C>gasUsed</C> del frame radice, il gas usato dall&apos;intera
          transazione. Il <C>gasUsed</C> di un frame include già il gas delle chiamate che ha
          effettuato, quindi lo strumento non somma di nuovo i frame annidati: sommarli qui
          darebbe 50000 + 2600 + 10000 + 5000 e conterebbe due volte il gas annidato. Su Geth il
          valore radice è il <C>gasUsed</C> della ricevuta. Per vedere quanto è costata una
          singola chiamata annidata, leggi la riga <strong>Gas:</strong> del suo riquadro.
        </P>
      </Section>

      <Section title="Problemi comuni">
        <List>
          <Item>
            <strong>Il metodo non esiste.</strong> Molti endpoint RPC pubblici disattivano il
            namespace <C>debug</C>. Il messaggio del nodo compare dopo <C>Errore RPC:</C>. Usa un
            provider che offra il tracing, oppure un nodo locale o un fork Anvil. Il tracing di
            transazioni vecchie richiede un archive node, o un nodo in grado di rieseguirle.
          </Item>
          <Item>
            <strong>Il recupero fallisce con un errore di rete.</strong> La richiesta parte dal tuo
            browser, quindi l&apos;RPC deve consentire le richieste cross-origin. Spesso sui nodi
            locali va abilitato CORS.
          </Item>
          <Item>
            <strong>Tracer sbagliato.</strong> Incolla solo output di <C>callTracer</C>. Lo struct
            logger predefinito (opcode per opcode) e <C>prestateTracer</C> hanno altre strutture e
            producono un albero vuoto o rotto.
          </Item>
          <Item>
            <strong>JSON non valido.</strong> Il messaggio del parser del browser viene mostrato
            dopo <C>Errore:</C>. Incolla l&apos;oggetto <C>result</C>, non l&apos;intera risposta
            JSON-RPC.
          </Item>
          <Item>
            <strong>Nessun motivo di revert decodificato.</strong> Un frame fallito mostra il testo{" "}
            <C>error</C> del tracer, come <C>execution reverted</C>. Copia il suo{" "}
            <strong>Output:</strong> nel{" "}
            <ToolLink id="revert-reason-decoder" locale="it">decodificatore di motivi di revert</ToolLink>{" "}
            per leggere il messaggio o il custom error.
          </Item>
        </List>
      </Section>

      <Section title="Privacy">
        <P>
          In modalità JSON del trace tutto avviene nel tuo browser e non viene inviato nulla. In
          modalità Hash della transazione il tuo browser invia <C>debug_traceTransaction</C> con
          l&apos;hash direttamente all&apos;URL RPC che inserisci, quindi quel provider vede quale
          transazione hai tracciato. Nessun server di Buidl Now! è coinvolto. Per una{" "}
          <C>DELEGATECALL</C> trovata in un trace,{" "}
          l&apos;<ToolLink id="delegatecall-analyzer" locale="it">analizzatore di storage delegatecall</ToolLink>{" "}
          aiuta a controllare i layout dello storage.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come ottengo il trace di una transazione?",
      answer:
        "Chiama debug_traceTransaction con l'hash della transazione e {\"tracer\":\"callTracer\"} su un nodo che espone il namespace debug, per esempio con cast rpc o curl. Incolla l'oggetto result nello strumento, oppure lascia che sia lo strumento a fare la richiesta in modalità Hash della transazione.",
    },
    {
      question: "Perché il mio RPC dice che debug_traceTransaction non è disponibile?",
      answer:
        "Il tracing è costoso, quindi molti endpoint pubblici disattivano il namespace debug. Usa un piano di un provider che includa il tracing, esegui un tuo nodo con debug abilitato oppure esegui il trace su un fork locale. Le transazioni vecchie richiedono anche un archive node o un nodo in grado di rieseguire i blocchi storici.",
    },
    {
      question: "Gas totale è il gas usato dalla mia transazione?",
      answer:
        "Sì. Gas totale è il gasUsed del frame radice, che include già il gas di ogni chiamata annidata, quindi il gas annidato non viene contato due volte. Su Geth è uguale al gasUsed della ricevuta. La riga Gas di ogni riquadro mostra quanto hanno usato quella chiamata e i suoi figli.",
    },
    {
      question: "Cosa significa un frame rosso FALLITA?",
      answer:
        "Il callTracer ha contrassegnato quel frame con un errore, come execution reverted o out of gas. Una chiamata interna fallita non fa sempre fallire la transazione: il chiamante può intercettarla e proseguire. Controlla se anche il frame radice è contrassegnato come FALLITA.",
    },
  ],
};
