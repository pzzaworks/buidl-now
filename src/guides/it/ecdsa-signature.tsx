import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0 (pari) / 1 (dispari)", "personal_sign, EIP-712 e ciò che si aspetta ecrecover di Solidity"],
  ["00 / 01", "0 / 1", "0 (pari) / 1 (dispari)", "La parità Y grezza, come nelle transazioni tipizzate (EIP-2930, EIP-1559)"],
  ["25 / 26", "37 / 38", "0 (Chain ID: 1) / 1 (Chain ID: 1)", "Transazione legacy EIP-155 sulla chain 1"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "Parser di firme ECDSA: separa r, s e v",
  features: [
    "Separa una firma Ethereum di 65 byte in r, s e v",
    "Mostra la parità Y per v pari a 27/28 e 0/1, e il chain id per i valori v EIP-155 da 35 in su",
    "Segnala come non valido qualsiasi altro valore di v invece di indovinare un chain id",
    "Decodifica le firme compatte EIP-2098 di 64 byte in r, s, v e parità Y",
    "Avvisa delle firme con s alto (EIP-2) e mostra la firma equivalente con s basso",
    "Prefisso 0x facoltativo, spazi attorno ignorati",
    "Analizza mentre scrivi, senza richieste di rete",
  ],
  body: (
    <>
      <Section title="Separa una firma in r, s e v">
        <P>
          Incolla una firma in <strong>Firma (stringa hex)</strong>. Lo strumento la analizza
          mentre scrivi (il pulsante <strong>Analizza</strong> ripete lo stesso passaggio) e
          mostra quattro campi: <strong>Componente: r</strong>, <strong>Componente: s</strong> e{" "}
          <strong>Componente: v</strong>, ciascuno in hex, e <strong>Parità Y</strong>.{" "}
          <strong>Reimposta</strong> cancella tutto.
        </P>
        <P>
          Ecco <C>Hello World!</C> firmato con <C>personal_sign</C> dalla chiave privata demo{" "}
          <C>{demoKey}</C> (indirizzo <C>{demoAddress}</C>). Chiavi come questa sono chiavi demo
          banalmente indovinabili: chiunque può firmare con esse, quindi non inviare mai fondi ai
          loro indirizzi.
        </P>
        <Pre label="Input">{signature}</Pre>
        <Pre label="Output">{`
Componente: r  ${r}
Componente: s  ${s}
Componente: v  0x1c (28)
Parità Y       1 (dispari)
`}</Pre>
        <P>
          Il prefisso <C>0x</C> è facoltativo e gli spazi e gli a capo attorno vengono ignorati.
          Una <C>0X</C> maiuscola o qualsiasi carattere non hex dà{" "}
          <C>Stringa hex non valida</C>; qualsiasi lunghezza diversa da 128 o 130 caratteri hex dà{" "}
          <C>La firma deve essere di 64 o 65 byte (128 o 130 caratteri hex)</C>. Lo strumento
          verifica che r e s siano compresi tra 1 e n - 1 e segnala una s alta, ma non verifica che
          la firma appartenga a un qualche messaggio.
        </P>
      </Section>

      <Section title="Che cosa sono r, s e v">
        <P>
          Ethereum firma con ECDSA sulla curva{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext>. Chi firma sceglie un numero
          monouso k, calcola il punto k·G e prende la sua coordinata x (mod n) come{" "}
          <strong>r</strong>. <strong>s</strong> lega r all&apos;hash del messaggio e alla chiave
          privata. Ciascuno è di 32 byte. Dati solo r e s, la firma potrebbe essere stata prodotta da
          due chiavi pubbliche; <strong>v</strong> dice quale, registrando se la coordinata y di
          k·G è pari o dispari (la parità Y). È questo che permette a <C>ecrecover</C> di
          restituire un indirizzo a partire da un hash e una firma.
        </P>
        <P>
          La forma a 65 byte è r, poi s, poi un byte v. Il byte v si presenta in tre stili:
        </P>
        <Table head={["Byte v", "Decimale", "Parità Y mostrata", "Dove lo trovi"]} rows={vRows} />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> imposta{" "}
          <C>v = chainId × 2 + 35 + yParity</C> per le transazioni legacy, quindi solo un v da 35
          in su contiene un chain id: <C>chainId = (v - 35) &gt;&gt; 1</C> e la parità Y è il bit
          più basso di <C>v - 35</C>. Un singolo byte può contenere chain id solo fino a 110 (v =
          255), quindi i valori EIP-155 della maggior parte delle reti non compaiono mai in una
          firma di 65 byte. Qualsiasi altro v (da 2 a 26 e da 29 a 34) non è un valore di recupero
          valido. Lo strumento mostra la Parità Y come <C>Sconosciuta (v non valido)</C> e avvisa,
          per v = 29:{" "}
          <C>
            v = 29 non è un valore di recupero valido. Valori attesi: 27 o 28, 0 o 1, oppure un
            valore EIP-155 da 35 in su (chainId × 2 + 35 + parità Y).
          </C>{" "}
          Un v del genere nella firma di un messaggio di solito indica una firma corrotta o
          assemblata male.
        </P>
      </Section>

      <Section title="Firme compatte di 64 byte (EIP-2098)">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> elimina il byte v
          memorizzando la parità Y nel bit più alto di s, che in una firma canonica (con s basso)
          è sempre 0. I secondi 32 byte si chiamano allora <C>yParityAndS</C>. Non confonderla con
          un v pari a 0 o 1: quella è una firma di 65 byte che contiene la parità Y grezza, non una
          firma compatta. La forma compatta della firma di esempio è r seguito da:
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          Lo strumento decodifica un input di 64 byte come EIP-2098. Il bit più alto della seconda
          parola è la parità Y, e azzerandolo si ottiene s: qui la prima cifra hex <C>d</C>{" "}
          diventa <C>5</C>, quindi <strong>Componente: s</strong> mostra <C>{s}</C>,{" "}
          <strong>Componente: v</strong> mostra <C>0x1c (28)</C> (27 + parità Y, poiché una firma
          compatta non memorizza v) e <strong>Parità Y</strong> mostra <C>1 (dispari)</C>: gli
          stessi valori della firma di 65 byte. Una nota sopra i campi riporta la parola{" "}
          <C>yParityAndS</C> grezza.
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="s basso e malleabilità">
        <P>
          Per ogni firma valida (r, s) ne esiste una seconda, (r, n − s) con la parità opposta, che
          recupera lo stesso indirizzo. Da <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext>{" "}
          in poi, le transazioni devono usare il valore basso, s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>, e librerie come{" "}
          <C>ECDSA</C> di OpenZeppelin rifiutano una s alta. Il semplice <C>ecrecover</C> no.
        </P>
        <P>
          Lo strumento segnala una s alta. La gemella invertita della firma di esempio,{" "}
          <C>{highS}</C>, mostra s come{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v come{" "}
          <C>0x1b (27)</C> e la Parità Y come <C>0 (pari)</C>, con l&apos;avviso{" "}
          <C>
            s alto: s è maggiore di n/2. EIP-2 rifiuta questa forma nelle transazioni, e anche
            librerie come ECDSA di OpenZeppelin la rifiutano. La gemella con s basso (n - s con la
            parità Y opposta) recupera lo stesso firmatario.
          </C>{" "}
          Sotto i campi, <strong>Firma normalizzata con s basso</strong> mostra la gemella nello
          stesso formato dell&apos;input, che qui è di nuovo la firma originale. Il byte v si
          inverte all&apos;interno del suo stile: 27 e 28 si scambiano, 0 e 1 si scambiano e un v
          EIP-155 si sposta di uno. Con un v non valido la parità è sconosciuta, quindi compare
          solo l&apos;avviso.
        </P>
      </Section>

      <Section title="Errori comuni e strumenti correlati">
        <List>
          <Item>
            <strong>Passare 0/1 a ecrecover.</strong> <C>ecrecover</C> di Solidity si aspetta 27 o
            28; prima aggiungi 27 a una parità Y grezza.
          </Item>
          <Item>
            <strong>Ordine dei byte sbagliato.</strong> Il layout Ethereum a 65 byte è r, s, v.
            Alcune API restituiscono i tre valori come campi separati, e le firme dei messaggi in
            stile Bitcoin mettono per primo il byte di recupero; ricostruisci i byte nell&apos;ordine
            r, s, v prima di incollarli.
          </Item>
          <Item>
            <strong>Separare nel punto sbagliato.</strong> r sono i caratteri hex da 1 a 64 dopo{" "}
            <C>0x</C>, s quelli da 65 a 128 e v quelli da 129 a 130. Un byte in più in qualsiasi
            punto sposta tutti i campi, ed è per questo che lo strumento rifiuta le altre lunghezze.
          </Item>
          <Item>
            <strong>Aspettarsi che il parser verifichi.</strong> L&apos;analisi si limita a
            separare i byte. Per controllare chi ha firmato un messaggio, usa il{" "}
            <ToolLink id="signature-verifier" locale="it">verificatore di firme</ToolLink>; per
            calcolare un digest EIP-712, usa il{" "}
            <ToolLink id="eip712-hasher" locale="it">calcolatore di hash EIP-712</ToolLink>.
          </Item>
        </List>
        <P>
          Lo strumento funziona nel tuo browser e non fa richieste di rete. Una firma è un dato
          pubblico che non rivela la chiave privata, quindi analizzarne una qui è sicuro.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come separo una firma Ethereum in r, s e v?",
      answer:
        "Prendi la firma hex di 65 byte: r sono i primi 32 byte, s i 32 byte successivi e v l'ultimo byte. Incollala nello strumento e vedrai le tre parti e la parità Y. In viem, parseSignature fa la stessa cosa.",
    },
    {
      question: "Qual è la differenza tra v = 27/28 e v = 0/1?",
      answer:
        "Entrambi codificano lo stesso bit di parità Y. 27 e 28 sono la convenzione per personal_sign, EIP-712 ed ecrecover di Solidity; 0 e 1 sono la parità grezza usata nelle transazioni tipizzate. Per convertire, aggiungi o sottrai 27.",
    },
    {
      question: "Che cos'è una firma compatta EIP-2098?",
      answer:
        "Una firma di 64 byte che memorizza la parità Y nel bit più alto di s invece che in un byte v separato. Lo strumento la decodifica: il bit più alto dà la parità Y, azzerandolo si ottiene s, e v viene mostrato come 27 più la parità. Un v pari a 0 o 1 in una firma di 65 byte è la parità Y grezza, non EIP-2098.",
    },
    {
      question: "Questo strumento controlla le firme con s alto o non valide?",
      answer:
        "In parte. Avvisa quando s è sopra n/2 (vietato da EIP-2) e mostra la firma equivalente con s basso, segnala r o s fuori dall'intervallo da 1 a n - 1 e segnala un v che non sia 0, 1, 27, 28 o da 35 in su. Non verifica che la firma corrisponda a un qualche messaggio; per quello usa il verificatore di firme.",
    },
  ],
};
