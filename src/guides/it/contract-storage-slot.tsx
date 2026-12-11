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

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Calcolatore di storage slot Solidity",
  features: [
    "Storage slot del valore di un mapping: keccak256(h(k) . p)",
    "Chiavi di mapping: address, uintN, intN, da bytes1 a bytes32, bool, string e bytes",
    "Mapping annidati con un numero qualsiasi di chiavi, con lo slot dopo ogni chiave",
    "Elementi di array dinamici, con packing per elementi di 32 byte o meno",
    "Elementi di array su più slot (64 o 96 byte)",
    "Slot base come numero decimale o come risultato 0x precedente",
  ],
  body: (
    <>
      <Section title="Calcolare lo storage slot di un mapping">
        <P>
          In modalità <strong>Mapping</strong>, inserisci il numero di slot del mapping stesso,
          scegli il tipo di chiave e inserisci la chiave, poi premi <strong>Calcola</strong>. Il
          risultato è lo slot da 32 byte che contiene il valore. Per i mapping annidati, premi{" "}
          <strong>Aggiungi chiave annidata</strong> una volta per ogni livello in più; lo
          strumento mostra lo slot dopo ogni chiave e per ultimo lo slot finale. In modalità{" "}
          <strong>Array dinamico</strong>, inserisci lo slot dell&apos;array, l&apos;indice
          dell&apos;elemento e la dimensione dell&apos;elemento in byte per ottenere lo slot
          dell&apos;elemento e il suo offset in byte all&apos;interno di quello slot.
        </P>
        <P>
          Il calcolo avviene nel tuo browser senza chiamate di rete, e lo strumento non invia né
          salva il tuo input. Non legge nemmeno la chain: per vedere il valore nello slot, usa{" "}
          <C>eth_getStorageAt</C> come mostrato più avanti.
        </P>
      </Section>

      <Section title="Come Solidity organizza lo storage">
        <P>
          Lo storage di un contratto è una mappa da numeri di slot da 32 byte a parole da 32 byte.
          Le variabili di stato ricevono gli slot in ordine di dichiarazione, a partire da 0
          (prima i contratti ereditati). Le regole dalla{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            documentazione di Solidity sul layout dello storage
          </Ext>
          :
        </P>
        <List>
          <Item>Il primo elemento in uno slot viene memorizzato allineato ai byte di ordine inferiore (all&apos;estremità destra).</Item>
          <Item>I tipi valore usano solo i byte di cui hanno bisogno.</Item>
          <Item>Se un valore non entra nello spazio rimasto in uno slot, passa allo slot successivo.</Item>
          <Item>Gli struct e i dati degli array iniziano sempre un nuovo slot, e lo stesso vale per l&apos;elemento che li segue.</Item>
          <Item>
            Mapping e array dinamici occupano uno slot nella loro posizione, ma il loro contenuto
            si trova in slot calcolati tramite hash a partire da esso.
          </Item>
        </List>
        <SubSection title="Trovare lo slot base di una variabile">
          <P>
            Se puoi evitarlo, non contare a mano. Con Foundry,{" "}
            <C>forge inspect MyContract storageLayout</C> stampa ogni variabile con il suo slot,
            l&apos;offset in byte e il tipo. Con solc, richiedi <C>storageLayout</C> in{" "}
            <C>outputSelection</C> del JSON standard. Entrambi leggono lo stesso output del
            compilatore, che copre anche le variabili ereditate.
          </P>
        </SubSection>
        <SubSection title="Packing dei valori piccoli">
          <P>
            WETH9 dichiara <C>string name</C>, <C>string symbol</C>, <C>uint8 decimals</C>, poi{" "}
            <C>mapping balanceOf</C> e <C>mapping allowance</C>. Ogni stringa occupa uno slot
            intero, quindi <C>decimals</C> è da solo nello slot 2 (la parola termina con{" "}
            <C>0x12</C>, cioè 18), e <C>balanceOf</C> è lo slot 3. Due variabili <C>uint128</C>{" "}
            dichiarate una accanto all&apos;altra condividerebbero uno slot, la prima nei 16 byte
            bassi.
          </P>
        </SubSection>
      </Section>

      <Section title="Formula dello slot di un mapping">
        <P>
          Per un mapping allo slot <C>p</C>, la documentazione colloca il valore della chiave{" "}
          <C>k</C> a:
        </P>
        <Pre label="Documentazione di Solidity">{`keccak256(h(k) . p)`}</Pre>
        <P>
          Qui <C>.</C> è la concatenazione e <C>p</C> è scritto su 32 byte. Per i tipi valore,{" "}
          <C>h</C> porta la chiave a 32 byte nel modo in cui è memorizzata in memoria: indirizzi e
          interi senza segno riempiti di zeri a sinistra, interi negativi con estensione del
          segno, <C>bytesN</C> riempiti a destra, <C>bool</C> come 0 o 1. In Solidity questo
          equivale a <C>keccak256(abi.encode(key, slot))</C>. Non usare <C>abi.encodePacked</C>{" "}
          per le chiavi di tipo valore: non applica il riempimento, quindi calcola l&apos;hash di
          byte diversi.
        </P>
        <SubSection title="Chiavi address e uint">
          <P>
            Per <C>mapping(address =&gt; uint256) balances</C> allo slot 0 e la chiave{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, lo slot è{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>. La stessa
            chiave in <C>balanceOf</C> di WETH9 (slot 3) si trova a{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>. Una chiave{" "}
            <C>uint</C> si può scrivere in decimale o in esadecimale; <C>0x01</C> e <C>1</C> danno
            lo stesso slot.
          </P>
        </SubSection>
        <SubSection title="Chiavi string e bytes (senza riempimento)">
          <P>
            Per le chiavi <C>string</C> e <C>bytes</C>, <C>h(k)</C> sono i dati grezzi senza
            riempimento e senza lunghezza, quindi l&apos;input dell&apos;hash sono i byte della
            chiave seguiti dallo slot da 32 byte. Per <C>mapping(string =&gt; uint256)</C> allo
            slot 1, la chiave <C>alice</C> si trova a{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>. Scegli il
            tipo di chiave <C>string</C> e scrivi il testo così com&apos;è; scegli <C>bytes</C> per
            dati esadecimali 0x.
          </P>
        </SubSection>
      </Section>

      <Section title="Mapping annidati">
        <P>
          Un mapping annidato applica la formula una volta per chiave, partendo dalla più esterna:
          lo slot trovato per la prima chiave diventa <C>p</C> per la seconda. L&apos;esempio della
          documentazione dichiara <C>uint x</C> allo slot 0 e{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C> allo slot 1, dove{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>. Imposta lo slot a 1, la prima
          chiave a <C>uint</C> 4, aggiungi una chiave annidata <C>uint</C> 9, e lo strumento
          mostra:
        </P>
        <Table
          head={["Passo", "Slot"]}
          rows={[
            [<>Dopo la chiave 1: <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>Dopo la chiave 2: <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          Lo strumento restituisce il primo slot dello struct. Da lì i membri dello struct seguono
          le regole di packing: <C>a</C> e <C>b</C> condividono il primo slot, quindi <C>c</C> si
          trova uno slot dopo. Aggiungi tu l&apos;offset di slot del membro. Un{" "}
          <C>mapping(address =&gt;
          mapping(address =&gt; uint256)) allowance</C> funziona allo stesso modo con due chiavi
          address: prima l&apos;owner, poi lo spender.
        </P>
      </Section>

      <Section title="Array dinamici, bytes e string">
        <P>
          Un array dinamico allo slot <C>p</C> memorizza la propria lunghezza in <C>p</C>. I suoi
          dati iniziano a <C>keccak256(p)</C> e sono disposti come in un array statico: un
          elemento dopo l&apos;altro, condividendo gli slot quando gli elementi sono di 16 byte o
          meno. Per <C>uint256[]</C> allo slot 2, i dati iniziano a{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C> e
          l&apos;elemento 5 si trova a <C>...5ad3</C> (inizio + 5).
        </P>
        <Table
          head={["Dimensione dell'elemento", "Per slot", "Esempio: indice 40 in un array allo slot 2"]}
          rows={[
            ["32 byte (uint256, bytes32)", "1", "inizio + 40, offset 0"],
            ["20 byte (address)", "1", "inizio + 40, offset 0"],
            ["16 byte (uint128)", "2", "inizio + 20, offset 0"],
            ["1 byte (uint8, bool)", "32", "inizio + 1, offset 8"],
            ["64 byte (struct da 2 slot)", "1 elemento ogni 2 slot", "inizio + 80, offset 0"],
          ]}
        />
        <P>
          L&apos;offset è contato in byte a partire dall&apos;estremità destra (di ordine
          inferiore) dello slot, quindi un <C>uint8</C> all&apos;offset 8 è il nono byte da
          destra. Scegli la dimensione dell&apos;elemento nello strumento; per gli struct, usa 64
          o 96 per struct che riempiono due o tre slot interi.
        </P>
        <P>
          Le variabili di stato <C>bytes</C> e <C>string</C> sono spiegate qui ma non vengono
          calcolate dallo strumento. Fino a 31 byte, i dati stanno allineati a sinistra nello slot
          della variabile stessa e il byte più basso contiene <C>length * 2</C>. Lo slot 0 di
          WETH9 contiene{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>: il testo{" "}
          <C>Wrapped Ether</C> e <C>0x1a</C> (13 * 2). Da 32 byte in su, lo slot contiene{" "}
          <C>length * 2 + 1</C> e i dati iniziano a <C>keccak256(p)</C>, quindi il bit più basso
          distingue i valori corti da quelli lunghi.
        </P>
      </Section>

      <Section title="Leggere il valore con eth_getStorageAt">
        <P>
          Una volta ottenuto lo slot, qualsiasi nodo restituisce la parola grezza da 32 byte. Con
          viem (lo snippet generato dallo strumento):
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry offre gli stessi passaggi da riga di comando: <C>cast index</C> calcola lo slot
          di un mapping e <C>cast storage</C> lo legge. Nei test,{" "}
          <C>vm.store(target, slot, value)</C> scrive direttamente uno slot, per esempio per dare
          a un account un saldo di token; puoi{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="it">generare i cheatcode vm.store</ToolLink>.
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          Per verificare a mano un passaggio di hash, usa lo strumento{" "}
          <ToolLink id="keccak-hash" locale="it">Hash keccak256</ToolLink> sui byte della chiave
          seguiti dallo slot da 32 byte.
        </P>
      </Section>

      <Section title="Contratti aggiornabili: slot fissi e namespaced">
        <P>
          Un proxy e la sua implementazione condividono un unico spazio di storage, quindi i proxy
          tengono i propri dati in slot calcolati tramite hash, lontani dallo slot 0.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> mette
          l&apos;indirizzo dell&apos;implementazione a{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>, cioè{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>. Puoi{" "}
          <ToolLink id="proxy-implementation-checker" locale="it">leggere gli slot proxy EIP-1967</ToolLink>{" "}
          di un proxy deployato e{" "}
          <ToolLink id="delegatecall-analyzer" locale="it">verificare la compatibilità del layout dello storage</ToolLink>{" "}
          prima di un upgrade.
        </P>
        <P>
          I pattern più recenti spostano interi gruppi di variabili lontano dallo slot 0: lo
          storage namespaced ERC-7201 (<C>cast index-erc7201 &lt;id&gt;</C> ne calcola lo slot
          base) e lo specificatore <C>layout at</C> di Solidity, come in{" "}
          <C>contract C is A, B layout at 42</C>, che sposta gli slot delle variabili di stato di
          un contratto. Questo strumento non calcola gli slot ERC-7201; una volta che hai uno slot
          base, puoi inserirlo qui in esadecimale e calcolare a partire da esso gli slot di
          mapping e array. Per altri strumenti, consulta gli{" "}
          <PageLink href="/?category=web3" locale="it">strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come calcolo lo storage slot di un mapping in Solidity?",
      answer:
        "Prendi lo slot p del mapping stesso e la chiave k, porta la chiave a 32 byte (a meno che non sia una chiave string o bytes) e calcola l'hash: keccak256(abi.encode(k, p)). Per mapping(address => uint256) allo slot 0 e la chiave 0xd8dA...6045, il risultato è 0xfca351f4...4a33. Il calcolatore qui sopra lo fa per ogni tipo di chiave.",
    },
    {
      question: "Come vengono memorizzati i mapping annidati?",
      answer:
        "Ogni livello applica la formula del mapping allo slot del livello superiore, partendo dalla chiave più esterna: data[a][b] si trova a keccak256(b . keccak256(a . p)). Nello strumento aggiungi una chiave annidata per livello e vedrai lo slot dopo ogni chiave.",
    },
    {
      question: "Dove vengono memorizzati gli elementi di un array dinamico?",
      answer:
        "Lo slot p dell'array contiene la sua lunghezza, e gli elementi iniziano a keccak256(p). L'elemento i di un uint256[] si trova a keccak256(p) + i; gli elementi più piccoli condividono gli slot, quindi 32 valori uint8 stanno in un solo slot. La modalità Array dinamico restituisce lo slot e l'offset in byte.",
    },
    {
      question: "Come trovo lo slot usato da una variabile di stato?",
      answer:
        "Chiedilo al compilatore: forge inspect MyContract storageLayout, oppure l'output storageLayout del JSON standard di solc, elenca ogni variabile con il suo slot e offset. Contare a mano funziona per i contratti semplici, ma con ereditarietà e packing è facile sbagliare.",
    },
    {
      question: "Come leggo il valore di un mapping con eth_getStorageAt?",
      answer:
        "Calcola lo slot, poi chiama eth_getStorageAt con l'indirizzo del contratto, lo slot e un block tag, oppure usa getStorageAt di viem o cast storage. Il risultato è la parola grezza da 32 byte, quindi i valori impacchettati vanno estratti in base a offset e dimensione.",
    },
    {
      question: "Perché lo storage slot che ho calcolato è sbagliato?",
      answer:
        "Le cause tipiche sono uno slot base errato (ereditarietà o packing), abi.encodePacked al posto di abi.encode per una chiave di tipo valore, il tipo di chiave sbagliato, oppure la lettura dell'implementazione di un proxy invece del proxy stesso. Verifica anche di aver aggiunto l'offset del membro dello struct se il valore si trova dentro uno struct.",
    },
  ],
};
