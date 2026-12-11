import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Calcolatore delle dimensioni di uno smart contract (limite EIP-170 di 24 KB)",
  features: [
    "Dimensione in byte del bytecode esadecimale, con o senza il prefisso 0x",
    "Percentuale del limite EIP-170 di 24,576 byte e byte rimanenti",
    "Tre livelli di stato con suggerimenti di ottimizzazione vicino al limite",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Misurare la dimensione del bytecode di un contratto">
        <P>
          Incolla l&apos;esadecimale in <strong>Bytecode del contratto (Hex)</strong> e premi{" "}
          <strong>Calcola dimensione</strong>. Lo strumento rimuove uno <C>0x</C> iniziale,
          verifica che il resto sia esadecimale con un numero pari di cifre e conta due cifre
          esadecimali come un byte. Ottieni la dimensione in byte e in KB, una barra di
          avanzamento rispetto al limite di 24,576 byte, la <strong>Dimensione attuale</strong> e
          i byte in <strong>Rimanente</strong>.
        </P>
        <P>
          Come esempio piccolo e verificabile, il codice di runtime di un minimal proxy ERC-1167 è
          di 45 byte:
        </P>
        <Pre label="Input e risultato">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

La dimensione del contratto rientra nei limiti di sicurezza
45 byte (0.04 KB)   Avanzamento verso il limite di dimensione 0.2%   Rimanente 24531 byte
`}</Pre>
        <P>
          Tutto viene calcolato nel tuo browser. Il tuo bytecode non viene inviato da nessuna
          parte e nulla viene salvato. Lo strumento misura solo bytecode compilato; non stima una
          dimensione a partire dal sorgente Solidity, perché la dimensione reale dipende dalla
          versione del compilatore, dall&apos;ottimizzatore e da ogni contratto e libreria
          ereditati.
        </P>
      </Section>

      <Section title="Il limite EIP-170 e cosa conta">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext>, attivo su Ethereum dal
          fork Spurious Dragon, fa fallire la creazione di un contratto quando il codice che
          restituisce è più lungo di <C>0x6000</C> byte, cioè 24,576. Quel codice restituito è il
          codice di runtime, i byte che finiscono all&apos;indirizzo del contratto. Un contratto
          di esattamente 24,576 byte viene ancora deployato; uno con un byte in più no.
        </P>
        <P>
          Il codice di creazione (initcode) che esegue il costruttore ha un proprio limite, più
          ampio, da Shanghai: <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext>{" "}
          lo fissa al doppio del limite del codice, 49,152 byte. Questo strumento confronta solo
          con 24,576, quindi incolla il codice di runtime per ottenere una risposta significativa:
        </P>
        <Table
          caption="Dove trovare il bytecode di runtime"
          head={["Origine", "Campo o comando"]}
          rows={[
            ["Artefatto Hardhat", <C key="h">deployedBytecode</C>],
            ["Artefatto Foundry (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["Un contratto deployato", <><C>eth_getCode</C>, oppure <C>cast code</C> con Foundry</>],
          ]}
        />
        <P>
          Il campo <C>bytecode</C> di un artefatto è il codice di creazione. È più lungo del codice
          di runtime, perché contiene anche il costruttore e una copia del codice di runtime,
          quindi misurarlo sovrastima la dimensione che EIP-170 controlla. I metadati Solidity
          aggiunti in coda al codice di runtime, descritti nella{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">documentazione di Solidity</Ext>,
          fanno parte del codice deployato e contano ai fini del limite.
        </P>
      </Section>

      <Section title="Come vengono stabiliti i livelli di stato">
        <Table
          caption="Soglie di stato usate dal calcolatore"
          head={["Dimensione in byte", "Stato mostrato"]}
          rows={[
            ["Sotto 20,480", "La dimensione del contratto rientra nei limiti di sicurezza"],
            ["Da 20,480 a 24,576", "Il contratto si avvicina al limite di dimensione - valuta un'ottimizzazione"],
            ["24,577 e oltre", "Il contratto supera il limite di 24 KB e il deploy fallirà!"],
          ]}
        />
        <P>
          Il limite è inclusivo, quindi lo stato rosso significa che il contratto non può essere
          deployato: 24,576 byte mostrano lo stato giallo con 100.0% e 0 byte rimanenti, e 24,577
          byte è la prima dimensione mostrata in rosso. Fuori dall&apos;intervallo sicuro lo
          strumento elenca anche suggerimenti di ottimizzazione e brevi esempi di codice, tra cui
          uno snippet Hardhat che legge <C>deployedBytecode</C> dall&apos;artefatto e rimuove lo{" "}
          <C>0x</C> prima di dimezzare la lunghezza.
        </P>
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>Spazi o a capo all&apos;interno dell&apos;esadecimale.</strong> Vengono
            eliminati solo gli spazi iniziali e finali; qualsiasi altro restituisce{" "}
            <C>Il bytecode deve essere esadecimale valido</C>.
          </Item>
          <Item>
            <strong>Librerie non collegate.</strong> Un bytecode che contiene ancora un segnaposto
            di collegamento <C>__$...$__</C> non è esadecimale e riceve lo stesso errore. Collega
            prima la libreria o sostituisci il segnaposto con un indirizzo da 20 byte della stessa
            lunghezza.
          </Item>
          <Item>
            <strong>Copie troncate.</strong> Un numero dispari di cifre esadecimali, come{" "}
            <C>0x123</C>, viene rifiutato con{" "}
            <C>Il bytecode ha un numero dispari di cifre esadecimali</C>, perché probabilmente
            manca una parte del bytecode.
          </Item>
          <Item>
            <strong>Fidarsi di un test locale.</strong> Le reti di sviluppo possono rimuovere il
            limite, per esempio con l&apos;opzione <C>allowUnlimitedContractSize</C> di Hardhat o
            con <C>--disable-code-size-limit</C> di Anvil. Un contratto che lì viene deployato può
            comunque fallire su una chain pubblica.
          </Item>
        </List>
      </Section>

      <Section title="Rientrare nel limite">
        <P>
          Abilitare l&apos;ottimizzatore con un valore di <C>runs</C> basso privilegia un codice
          più piccolo rispetto a chiamate più economiche. I custom error al posto delle stringhe
          di <C>require</C> eliminano le stringhe dal bytecode. Spostare codice in funzioni di
          librerie esterne o in contratti separati (per esempio dietro un proxy o come facet)
          suddivide la dimensione su più deploy. Misura di nuovo dopo ogni modifica; con Foundry,{" "}
          <C>forge build --sizes</C> stampa la dimensione del runtime e dell&apos;initcode di ogni
          contratto di un progetto.
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          Per vedere quali byte sono cambiati tra due build, puoi{" "}
          <ToolLink id="bytecode-differ" locale="it">confrontare i due bytecode</ToolLink>. Se
          suddividi un contratto dietro un proxy,{" "}
          <ToolLink id="delegatecall-analyzer" locale="it">verifica il layout dello storage</ToolLink>{" "}
          di proxy e implementazione, e{" "}
          <ToolLink id="proxy-implementation-checker" locale="it">trova l&apos;implementazione di
          un proxy deployato</ToolLink> per misurare il codice che viene davvero eseguito.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual è la dimensione massima di uno smart contract su Ethereum?",
      answer:
        "24,576 byte (0x6000) di codice di runtime, fissati da EIP-170. Un contratto di esattamente 24,576 byte viene deployato; qualsiasi cosa più lunga fa fallire la creazione. Da Shanghai, EIP-3860 limita anche il codice di creazione (initcode) a 49,152 byte.",
    },
    {
      question: "Devo incollare bytecode o deployedBytecode?",
      answer:
        "Incolla il codice di runtime: deployedBytecode negli artefatti Hardhat, deployedBytecode.object negli artefatti Foundry, oppure il risultato di eth_getCode per un contratto deployato. Il campo bytecode è il codice di creazione, che contiene anche il costruttore, quindi sovrastima la dimensione che EIP-170 controlla.",
    },
    {
      question: "Come conta i byte il calcolatore?",
      answer:
        "Rimuove uno 0x iniziale, verifica che il resto sia esadecimale con un numero pari di cifre e divide per due il numero di cifre esadecimali. Il risultato viene confrontato con 24,576 byte per ottenere la percentuale e i byte rimanenti.",
    },
    {
      question: "Può stimare la dimensione dal sorgente Solidity?",
      answer:
        "No. La dimensione del codice compilato dipende dalla versione del compilatore, dalle impostazioni dell'ottimizzatore, dagli import e dall'ereditarietà, quindi qualsiasi stima basata sulle righe del sorgente sarebbe fuorviante. Compila il contratto e incolla il suo bytecode di runtime, oppure esegui forge build --sizes con Foundry.",
    },
    {
      question: "Come riduco la dimensione del mio contratto?",
      answer:
        "Abilita l'ottimizzatore con un valore di runs basso, sostituisci le stringhe di revert con custom error, rimuovi il codice inutilizzato e sposta la logica in librerie esterne o in contratti separati dietro un proxy. Misura di nuovo dopo ogni modifica.",
    },
  ],
};
