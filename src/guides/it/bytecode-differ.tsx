import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "Diff di bytecode EVM: confrontare due contratti",
  features: [
    "Confronta byte per byte due bytecode incollati",
    "Recupera il codice deployato di due indirizzi con eth_getCode tramite qualsiasi RPC EVM",
    "Punteggio di similarità e diff affiancato dei tratti uguali e diversi",
    "Mostra i metadati Solidity di ogni bytecode separatamente dal codice",
  ],
  body: (
    <>
      <Section title="Confrontare due bytecode">
        <P>
          In modalità <strong>Bytecode diretto</strong>, incolla un bytecode in{" "}
          <strong>Bytecode 1 (hex)</strong> e l&apos;altro in <strong>Bytecode 2 (hex)</strong>,
          poi premi <strong>Confronta bytecode</strong>. In modalità{" "}
          <strong>Recupera da RPC</strong>, inserisci invece un <strong>URL RPC</strong> e due
          indirizzi di contratto; lo strumento li legge entrambi con <C>eth_getCode</C>{" "}
          all&apos;ultimo blocco, riempie i due campi di bytecode con il risultato e li confronta.
        </P>
        <P>Il risultato ha tre parti:</P>
        <List>
          <Item>
            il <strong>Punteggio di similarità</strong>, con{" "}
            <strong>I bytecode sono identici</strong> al 100% oppure, altrimenti, il numero di
            tratti diversi;
          </Item>
          <Item>
            l&apos;<strong>Hash dei metadati</strong> di ciascun lato, quando lo strumento trova
            metadati Solidity alla fine;
          </Item>
          <Item>
            la <strong>Vista differenze</strong>, che elenca il codice come un&apos;alternanza di
            tratti di byte uguali (verde) e di byte diversi (rosso), seguiti dai due blocchi di
            metadati (giallo).
          </Item>
        </List>
        <P>
          La modalità diretta funziona interamente nel tuo browser e non invia nulla. La modalità
          di recupero invia due richieste <C>eth_getCode</C> dal tuo browser all&apos;URL RPC che
          inserisci, quindi quel provider vede entrambi gli indirizzi. Il campo non ha un valore
          predefinito; incolla l&apos;URL RPC della chain su cui si trovano i contratti.
        </P>
      </Section>

      <Section title="Come viene calcolato il punteggio">
        <P>
          Entrambi gli input vengono convertiti in minuscolo e privati dello <C>0x</C>. Se un input
          termina con un trailer di metadati Solidity, lo strumento lo taglia (ne parliamo più
          avanti) e confronta solo il codice che lo precede. Poi scorre entrambi i codici un byte
          alla volta per posizione: un byte conta come corrispondenza solo quando l&apos;altro
          bytecode ha lo stesso byte allo stesso offset. Il punteggio è il numero di byte
          corrispondenti diviso per la lunghezza del codice più lungo.
        </P>
        <Table
          caption="Punteggi per piccoli bytecode di esempio"
          head={["Differenza tra i due input", "Risultato"]}
          rows={[
            ["Stesso codice, hash dei metadati diverso", "100%, I bytecode sono identici"],
            ["Un byte modificato su 21 byte di codice", "95.24%, 1 differenza rilevata"],
            ["Un byte inserito verso la fine dello stesso codice", "72.73%, 1 differenza rilevata"],
            [<><C>0x</C> su entrambi i lati (nessun codice)</>, "0%, 0 differenze rilevate"],
          ]}
        />
        <P>
          Il confronto è posizionale, non un allineamento. Un solo byte inserito o rimosso sposta
          tutto ciò che viene dopo, e il resto del codice risulta diverso anche quando è uguale.
          Un punteggio basso significa quindi «non identico», non «riscritto in gran parte». Il
          numero di differenze è il numero di tratti rossi, non il numero di byte.
        </P>
      </Section>

      <Section title="Metadati Solidity e perché un sorgente identico può dare codice diverso">
        <P>
          Il compilatore Solidity aggiunge in coda al codice di runtime una mappa codificata in
          CBOR, seguita dalla sua lunghezza su due byte. Con le impostazioni predefinite contiene
          un hash IPFS del file di metadati del contratto e la versione del compilatore, e la
          lunghezza è <C>0x0033</C> (51 byte). La{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            documentazione sui metadati di Solidity
          </Ext>{" "}
          descrive la struttura, e la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext> definisce CBOR:
        </P>
        <Pre label="Trailer di metadati Solidity predefinito">{metadataExample}</Pre>
        <P>
          Il file di metadati include gli hash dei sorgenti e le impostazioni, quindi un commento,
          un percorso di file o un&apos;impostazione del compilatore modificati cambiano
          l&apos;hash mentre il codice eseguibile resta lo stesso. Ecco perché lo strumento
          considera identiche due build che differiscono solo lì e mostra i due hash
          separatamente. Sourcify lo chiama{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">partial match</Ext>.
        </P>
        <P>Altri motivi per cui due deploy dello stesso sorgente hanno codice diverso:</P>
        <List>
          <Item>
            <strong>Immutable.</strong> I valori assegnati alle variabili <C>immutable</C> nel
            costruttore vengono scritti nel codice di runtime, quindi due deploy con argomenti del
            costruttore diversi differiscono in quegli offset.
          </Item>
          <Item>
            <strong>Versione e impostazioni del compilatore.</strong> Una versione di solc,
            un&apos;impostazione dell&apos;ottimizzatore o un <C>viaIR</C> diversi producono codice
            diverso.
          </Item>
          <Item>
            <strong>Librerie collegate.</strong> Gli indirizzi delle librerie fanno parte del
            codice.
          </Item>
        </List>
        <P>
          Gli argomenti del costruttore non fanno parte del codice di runtime restituito da{" "}
          <C>eth_getCode</C>. Vengono aggiunti in coda al codice di creazione nella transazione di
          deploy.
        </P>
      </Section>

      <Section title="Come vengono trovati i metadati">
        <P>
          Lo strumento legge gli ultimi due byte di ogni input come lunghezza del blob CBOR che li
          precede, e taglia quel numero di byte più i due byte di lunghezza. Lo fa solo quando il
          blob sta all&apos;interno dell&apos;input e inizia come i metadati di Solidity: un header
          di mappa CBOR da <C>a1</C> ad <C>a5</C> seguito da una chiave di testo come{" "}
          <C>ipfs</C>, <C>bzzr0</C> o <C>solc</C>. Poiché la posizione del taglio deriva dalla
          lunghezza, un <C>a264</C> che compare per caso all&apos;interno del codice resta codice,
          e una modifica dopo di esso viene conteggiata: in quel caso lo strumento riporta{" "}
          <strong>95.83%</strong> e <strong>1 differenza rilevata</strong> per il codice di
          esempio da 24 byte.
        </P>
        <List>
          <Item>
            Un trailer Solidity predefinito appare come 102 caratteri esadecimali che iniziano con{" "}
            <C>a2646970667358</C>.
          </Item>
          <Item>
            Con <C>bytecodeHash: &quot;none&quot;</C> il trailer contiene solo la versione del
            compilatore e termina con <C>000a</C>; anche questo viene riconosciuto e appare come{" "}
            <C>a164736f6c6343</C> più la versione da 3 byte.
          </Item>
          <Item>
            Quando gli ultimi due byte non puntano a una mappa del genere, non viene tagliato nulla
            e l&apos;intero input viene confrontato come codice. Questo copre Vyper, i contratti
            compilati senza metadati e il codice di creazione con gli argomenti del costruttore in
            coda.
          </Item>
          <Item>
            L&apos;input non viene validato come esadecimale. Spazi o a capo al suo interno vengono
            confrontati come se fossero byte.
          </Item>
        </List>
        <P>
          Per una risposta rigorosa, confronta le stringhe esadecimali complete o i loro hash. Con
          Foundry, <C>cast code $ADDRESS --rpc-url $RPC_URL</C> stampa il codice deployato di un
          indirizzo, e lo{" "}
          <ToolLink id="keccak-hash" locale="it">strumento Keccak-256</ToolLink> in modalità hex
          trasforma ciascuno in un hash da 32 byte che puoi confrontare a occhio.
        </P>
      </Section>

      <Section title="Usi tipici">
        <List>
          <Item>
            Prima e dopo l&apos;upgrade di un proxy, trova entrambe le implementazioni con il{" "}
            <ToolLink id="proxy-implementation-checker" locale="it">verificatore di implementazione proxy</ToolLink>
            , poi recuperale e confrontale qui.
          </Item>
          <Item>
            Verifica che lo stesso contratto sia stato deployato su due chain (recupera ogni
            indirizzo con l&apos;RPC della sua chain e incolla i risultati in modalità diretta).
          </Item>
          <Item>
            Confronta una build locale con il codice deployato, usando <C>deployedBytecode</C>{" "}
            dell&apos;artefatto e non il codice di creazione.
          </Item>
        </List>
        <P>
          Per vedere quanto una build è vicina al limite di deploy di 24 KB, usa il{" "}
          <ToolLink id="contract-size-calculator" locale="it">calcolatore delle dimensioni del contratto</ToolLink>.
          Un valore da 4 byte che differisce all&apos;interno del dispatcher è spesso un selettore
          di funzione; cercalo con lo{" "}
          <ToolLink id="function-selector" locale="it">strumento per i selettori di funzione</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Perché lo stesso sorgente Solidity produce bytecode diversi?",
      answer:
        "Il compilatore aggiunge in coda un hash dei metadati che cambia con i commenti, i percorsi dei file e le impostazioni. Anche i valori immutable impostati nel costruttore, gli indirizzi delle librerie collegate, la versione del compilatore e le impostazioni dell'ottimizzatore cambiano il codice deployato.",
    },
    {
      question: "Il comparatore di bytecode ignora i metadati?",
      answer:
        "Sì, quando li trova. Lo strumento legge la lunghezza CBOR dagli ultimi 2 byte, verifica che i byte che la precedono inizino con una mappa di metadati Solidity, e poi mostra quel trailer come metadati escludendolo dal punteggio di similarità. Senza un trailer riconoscibile l'intero input viene confrontato come codice.",
    },
    {
      question: "Perché il punteggio di similarità è così basso per una piccola modifica?",
      answer:
        "I byte vengono confrontati per posizione. Un solo byte inserito o rimosso sposta tutto ciò che viene dopo, quindi il resto del codice non è più allineato anche se è invariato.",
    },
    {
      question: "Questo strumento invia il mio bytecode da qualche parte?",
      answer:
        "La modalità Bytecode diretto funziona interamente nel tuo browser. La modalità Recupera da RPC invia richieste eth_getCode per i due indirizzi dal tuo browser all'URL RPC che inserisci.",
    },
  ],
};
