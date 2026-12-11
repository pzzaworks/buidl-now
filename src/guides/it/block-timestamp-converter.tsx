import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "Convertitore da numero di blocco a timestamp",
  features: [
    "Stima il timestamp di un numero di blocco",
    "Stima il numero di blocco a un timestamp Unix o a una data",
    "Tempi di blocco di Ethereum, Polygon, BSC, Arbitrum e Optimism",
    "Blocco di riferimento recente integrato per ogni chain, oppure un tuo punto di riferimento",
    "Accetta numeri con separatori delle migliaia",
    "Blocchi al giorno per la chain selezionata",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Stimare l'ora di un blocco o il blocco di un'ora">
        <P>
          Scegli una chain in <strong>Seleziona la chain</strong>, poi una modalità:{" "}
          <strong>Blocco → Timestamp</strong> o <strong>Timestamp → Blocco</strong>. Inserisci il{" "}
          <strong>Numero di blocco</strong> (oppure un <strong>Timestamp target (Unix)</strong> o
          una <strong>Data target</strong>) e premi <strong>Converti</strong>. Il risultato mostra
          il blocco o il timestamp Unix stimato, la data nel fuso orario del tuo browser con sotto
          la forma ISO 8601 in UTC, i blocchi al giorno e il tempo di blocco usato.
        </P>
        <P>
          Lo strumento non interroga la chain. Moltiplica un tempo di blocco fisso per chain per la
          distanza da un punto di riferimento, cioè un blocco di cui si conosce il timestamp:
        </P>
        <Pre label="Formule">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          Se lasci vuoti <strong>Blocco di riferimento</strong> e{" "}
          <strong>Timestamp di riferimento</strong>, lo strumento usa un blocco recente della
          chain selezionata il cui timestamp di header è integrato, e una nota sotto il risultato
          lo indica. Compila entrambi i campi per usare invece un tuo riferimento; compilarne solo
          uno è un errore.
        </P>
        <Table
          caption="Tempi di blocco e riferimenti integrati"
          head={["Chain", "Tempo di blocco usato", "Blocchi al giorno", "Riferimento integrato"]}
          rows={[
            ["Ethereum", "12 s", "7,200", "blocco 26,600,000 a 1796908139"],
            ["Polygon", "1.5 s", "57,600", "blocco 98,800,000 a 1796905507"],
            ["BSC", "0.45 s", "192,000", "blocco 138,000,000 a 1796666834"],
            ["Arbitrum", "0.25 s", "345,600", "blocco 530,000,000 a 1796360537"],
            ["Optimism", "2 s", "43,200", "blocco 160,000,000 a 1795598777"],
          ]}
        />
        <P>
          I campi numerici accettano separatori delle migliaia, quindi <C>20,000,000</C>,{" "}
          <C>20_000_000</C> e <C>20 000 000</C> indicano tutti il blocco 20,000,000. Qualsiasi
          altra cosa che non sia un numero intero, come <C>20abc</C> o <C>1,0000</C>, viene
          rifiutata con un errore. Cambiare chain o modalità cancella il risultato ma mantiene ciò
          che hai scritto, compreso il punto di riferimento. Tutto viene calcolato nel tuo
          browser, e nulla di ciò che inserisci viene inviato da qualche parte.
        </P>
      </Section>

      <Section title="Un esempio svolto e quanto si discosta">
        <P>
          Il blocco Ethereum 20,000,000 ha il timestamp di header <C>1717281407</C>. Usandolo come
          riferimento, il blocco 21,000,000 risulta:
        </P>
        <Pre label="Blocco → Timestamp, Ethereum">{`
Blocco di riferimento      20000000
Timestamp di riferimento   1717281407
Numero di blocco           21000000

Timestamp Unix             1729281407
ISO:                       2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          Il timestamp reale del blocco 21,000,000 è <C>1729345547</C>, 64,140 secondi (quasi 18
          ore) dopo. Ethereum ha uno slot ogni 12 secondi, ma alcuni slot restano senza blocco,
          quindi un milione di blocchi richiede più di 12 milioni di secondi. Nella direzione
          opposta, il timestamp reale <C>1729345547</C> si converte nel blocco{" "}
          <C>21,005,345</C> invece che in 21,000,000.
        </P>
        <P>
          L&apos;errore cresce con la distanza dal riferimento. Con i campi di riferimento vuoti,
          lo stesso timestamp viene contato a ritroso dal blocco integrato 26,600,000 e cade sul
          blocco <C>20,969,784</C>, e il blocco 18,000,000 risulta <C>1693708139</C>{" "}
          (2023-09-03T02:28:59Z), 641,244 secondi (circa 7,4 giorni) dopo il suo timestamp reale{" "}
          <C>1693066895</C>. Per i blocchi vecchi, inserisci un riferimento vicino al tuo
          obiettivo. Le chain si discostano anche per ragioni proprie:
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong> produce blocchi man mano che arrivano le transazioni, non
            secondo un orologio fisso, quindi 0,25 secondi è solo una media approssimativa. La sua{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              documentazione su numeri di blocco e tempo
            </Ext>{" "}
            spiega anche perché lì <C>block.number</C> all&apos;interno di un contratto restituisce
            un numero di blocco di Ethereum.
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong> e <strong>Polygon</strong> hanno accorciato i loro
            intervalli di blocco in hard fork passati (BSC è partita da 3 secondi, Polygon da circa
            2), quindi il tempo di blocco attuale non vale per i blocchi più vecchi. Usa un punto di
            riferimento vicino al tuo obiettivo.
          </Item>
          <Item>
            <strong>Ethereum</strong> prima di The Merge (blocco 15,537,394) aveva blocchi
            proof-of-work a circa 13 secondi in media. Tieni il riferimento dalla stessa parte di
            quel blocco rispetto al tuo obiettivo.
          </Item>
        </List>
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>Premere Usa adesso senza il blocco corrispondente.</strong>{" "}
            <strong>Usa adesso</strong> compila solo il timestamp di riferimento con l&apos;ora
            attuale. Il blocco di riferimento deve essere il numero dell&apos;ultimo blocco della
            chain in quel momento, preso da un explorer o da un nodo; con solo uno dei due campi
            compilato, lo strumento chiede l&apos;altro.
          </Item>
          <Item>
            <strong>Millisecondi invece di secondi.</strong> I timestamp dei blocchi sono secondi
            Unix, 10 cifre per le date attuali. Un valore di 13 cifre da <C>Date.now()</C> di
            JavaScript è in millisecondi.
          </Item>
          <Item>
            <strong>Un riferimento di un&apos;altra chain.</strong> Il punto di riferimento deve
            provenire dalla chain selezionata in <strong>Seleziona la chain</strong>; un numero di
            blocco di una chain non significa nulla su un&apos;altra.
          </Item>
        </List>
        <P>
          Una <strong>Data target</strong> viene letta come mezzanotte UTC: <C>2024-10-19</C>{" "}
          diventa <C>1729296000</C>, che si converte nel blocco <C>21,001,216</C> con il
          riferimento del blocco 20,000,000 visto sopra. Le stime dei blocchi sono arrotondate per
          difetto, e un momento precedente al primo blocco della chain viene rifiutato.
        </P>
      </Section>

      <Section title="Ottenere il valore esatto">
        <P>
          Ogni header di blocco memorizza il proprio timestamp, quindi quando ti serve il valore
          reale e non una stima, chiedilo a un nodo. Il metodo JSON-RPC{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          lo restituisce in esadecimale, e{" "}
          <Ext href="https://getfoundry.sh/cast/overview">cast di Foundry</Ext> ha comandi per
          entrambe le direzioni:
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          La stima resta utile per pianificare: quanti blocchi copre un timelock di 2 giorni, o
          più o meno quando si chiuderà un voto di governance che termina a un dato blocco. Per
          trasformare il risultato Unix in altri formati, usa il{" "}
          <ToolLink id="epoch-converter" locale="it">convertitore di timestamp Unix</ToolLink>. Per
          ritardi misurati in secondi, il{" "}
          <ToolLink id="timelock-transaction-builder" locale="it">costruttore di transazioni
          timelock</ToolLink> ti aiuta a preparare la chiamata programmata.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto un numero di blocco Ethereum in una data?",
      answer:
        "Per una risposta esatta, leggi l'header del blocco: eth_getBlockByNumber restituisce il suo timestamp in secondi Unix. Per una stima, inserisci il blocco in questo convertitore; aggiunge 12 secondi per blocco su Ethereum, contando da un blocco recente integrato o da un blocco e un timestamp di riferimento che inserisci tu.",
    },
    {
      question: "Quanti blocchi vengono prodotti al giorno?",
      answer:
        "Con i tempi di blocco usati da questo strumento: 7,200 su Ethereum (12 s), 57,600 su Polygon (1,5 s), 192,000 su BSC (0,45 s), 345,600 su Arbitrum (0,25 s) e 43,200 su Optimism (2 s). I conteggi reali sono diversi, perché Ethereum salta alcuni slot e Arbitrum crea blocchi su richiesta.",
    },
    {
      question: "Perché la stima è diversa da quella del block explorer?",
      answer:
        "Lo strumento presume che ogni blocco richieda esattamente il tempo di blocco della chain. Le chain reali saltano slot, producono blocchi in modo irregolare o hanno cambiato il tempo di blocco in un hard fork, quindi l'errore cresce con la distanza dal blocco di riferimento. Dal blocco 20,000,000 al 21,000,000 su Ethereum la stima è in anticipo di circa 18 ore.",
    },
    {
      question: "Mi serve un blocco di riferimento?",
      answer:
        "No. Senza, lo strumento conta da un blocco recente della chain selezionata con un timestamp di header noto. Per blocchi o date lontani da quel blocco, inserisci un blocco di riferimento e il suo timestamp vicini al tuo obiettivo per una stima migliore.",
    },
    {
      question: "Il convertitore chiama un nodo RPC?",
      answer:
        "No. Fa i calcoli nel tuo browser a partire da tempi di blocco fissi e dal punto di riferimento integrato o inserito, e non invia nulla in rete.",
    },
  ],
};
