import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di Nano ID: ID univoci brevi e adatti agli URL",
  features: [
    "Nano ID dall'alfabeto URL-safe di 64 caratteri",
    "Lunghezza da 1 a 128 caratteri, 21 per impostazione predefinita",
    "Generazione in blocco, da 1 a 100 ID alla volta",
    "Stima delle collisioni in tempo reale per la lunghezza scelta",
    "Casualità crittograficamente sicura tramite crypto.getRandomValues",
    "Un ID per riga, copiali tutti con un clic",
  ],
  body: (
    <>
      <Section title="Genera Nano ID">
        <P>
          Imposta <strong>Lunghezza (1-128)</strong>, imposta{" "}
          <strong>Numero di ID (1-100)</strong> e premi <strong>Genera Nanoid</strong> (il
          pulsante si chiama <strong>Genera Nanoid</strong> anche quando ne chiedi più di uno).
          Un singolo ID compare in un campo; più ID compaiono uno per riga, e il pulsante di copia
          copia l&apos;intero elenco.
        </P>
        <P>
          Entrambi i campi accettano solo numeri interi. Una lunghezza di 0, un campo vuoto, un
          decimale o un valore superiore a 128 mostra{" "}
          <strong>La lunghezza deve essere un numero intero da 1 a 128.</strong> sotto il campo,
          e il numero di ID mostra allo stesso modo{" "}
          <strong>Il numero di ID deve essere un numero intero da 1 a 100.</strong> Finché un
          campo non è valido, premere il pulsante non genera nulla e cancella l&apos;output
          precedente.
        </P>
      </Section>

      <Section title="L'alfabeto e la casualità">
        <P>
          Ogni carattere proviene dallo stesso alfabeto di 64 simboli che la libreria{" "}
          <Ext href="https://github.com/ai/nanoid">nanoid</Ext> usa per impostazione predefinita:{" "}
          <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>_</C> e <C>-</C>. È l&apos;insieme base64url
          della <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext>, ed è
          tutto compreso nell&apos;insieme dei caratteri non riservati della{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, quindi
          un ID può finire nel percorso o nella query string di un URL senza percent-encoding.
        </P>
        <P>
          Lo strumento ha una propria piccola implementazione invece di caricare il pacchetto.
          Riempie un array di byte con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          e tiene i 6 bit meno significativi di ogni byte. Poiché 256 è un multiplo esatto di 64,
          ogni carattere ha la stessa probabilità e non c&apos;è bias da modulo. Ogni carattere
          porta esattamente 6 bit, quindi un ID da 21 caratteri ha 126 bit casuali.
        </P>
      </Section>

      <Section title="Quanto deve essere lungo un ID?">
        <P>
          La domanda è quanti ID creerai prima che due di essi coincidano. Sotto il campo{" "}
          <strong>Lunghezza</strong> lo strumento mostra la risposta per la lunghezza inserita,
          calcolata a partire dalla dimensione dell&apos;alfabeto e dalla lunghezza. Per i 21
          caratteri predefiniti riporta:
        </P>
        <Pre label="Stima delle collisioni con lunghezza 21">{`
Con circa 1,3 × 10¹⁸ ID la probabilità di una collisione è dell’1%. A 1 milione di ID al secondo servono 41,4 mila anni.
`}</Pre>
        <P>
          Usa la stessa formula del limite del compleanno del{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">Nano ID collision calculator</Ext>: il
          numero di ID per una probabilità dell&apos;1% di almeno una collisione è la radice
          quadrata di 2 × 2<sup>bit</sup> × ln(1 / 0,99). La stima si aggiorna quando cambi la
          lunghezza:
        </P>
        <Table
          caption="Lunghezza del Nano ID, bit casuali e stima delle collisioni dello strumento"
          head={["Lunghezza", "Bit casuali", "ID per l'1% di probabilità di una collisione", "Tempo a 1 milione di ID al secondo"]}
          rows={[
            ["8", "48", "2,38 milioni", "2 secondi"],
            ["10", "60", "152 milioni", "3 minuti"],
            ["12", "72", "9,74 miliardi", "3 ore"],
            ["16", "96", "39,9 mila miliardi", "1,26 anni"],
            ["21 (predefinita)", "126", "1,3 × 10¹⁸", "41,4 mila anni"],
            ["32", "192", "1,1 × 10²⁸", "356 mila miliardi anni"],
          ]}
        />
        <P>
          Gli ID brevi collidono presto: 8 caratteri sembrano casuali, ma raggiungono
          l&apos;1% di probabilità di collisione dopo pochi milioni di ID, quindi un ID breve
          usato come chiave di database richiede un vincolo di unicità e un nuovo tentativo in
          caso di conflitto. Il calcolatore linkato sopra accetta anche altri alfabeti e altre
          velocità di generazione.
        </P>
      </Section>

      <Section title="A cosa fare attenzione">
        <List>
          <Item>
            <strong>
              Gli ID possono iniziare con <C>-</C> o <C>_</C>.
            </strong>{" "}
            Un ID come <C>-abc…</C> passato a uno strumento da riga di comando può essere letto
            come un&apos;opzione, quindi mettilo tra virgolette o dopo <C>--</C>.
          </Item>
          <Item>
            <strong>Maiuscole e minuscole contano.</strong> <C>aBc</C> e <C>abc</C> sono ID
            diversi. Una collation di colonna o un file system che non distingue maiuscole e
            minuscole li unifica e riduce senza avvisi il numero di valori possibili.
          </Item>
          <Item>
            <strong>Selezione delle parole.</strong> Molti editor e terminali interrompono la
            selezione con doppio clic su <C>-</C>, quindi potresti copiare solo metà di un ID. Usa
            il pulsante di copia.
          </Item>
          <Item>
            <strong>Non ordinabili.</strong> I Nano ID sono casuali, quindi non dicono nulla
            sull&apos;ordine di creazione e distribuiscono gli inserimenti su tutto un indice
            B-tree, come gli UUID v4.
          </Item>
        </List>
      </Section>

      <Section title="Nano ID e UUID a confronto">
        <P>
          Un UUID v4 è lungo 36 caratteri con i trattini e porta 122 bit casuali. Un Nano ID
          predefinito è lungo 21 caratteri e ne porta 126, perché ogni carattere contiene 6 bit
          invece dei 4 di una cifra hex. Scegli un UUID quando una colonna di database, un&apos;API
          o una libreria si aspetta quel formato, e un Nano ID quando il valore compare negli URL,
          nei nomi di file o in qualsiasi cosa legga una persona. Il{" "}
          <ToolLink id="uuid-generator" locale="it">
            generatore UUID
          </ToolLink>{" "}
          crea UUID v4, e il{" "}
          <ToolLink id="random-string-generator" locale="it">
            generatore di stringhe casuali
          </ToolLink>{" "}
          copre altri alfabeti, come solo hex o solo cifre.
        </P>
        <Pre label="JavaScript (pacchetto nanoid)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Gli ID vengono generati nel tuo browser. Lo strumento non li invia da nessuna parte e
          non li salva, e spariscono quando ricarichi la pagina, quindi prima copia ciò che ti
          serve.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Cos'è un Nano ID?",
      answer:
        "Un ID casuale breve composto da caratteri adatti agli URL: A-Z, a-z, 0-9, underscore e trattino. La lunghezza predefinita è di 21 caratteri, che contengono 126 bit casuali.",
    },
    {
      question: "Un Nano ID è più corto di un UUID?",
      answer:
        "Sì. Un Nano ID predefinito è lungo 21 caratteri contro i 36 di un UUID con i trattini, e ha un po' più di casualità: 126 bit contro i 122 di un UUID v4.",
    },
    {
      question: "Quanto è probabile una collisione tra Nano ID?",
      answer:
        "Con i 21 caratteri predefiniti servono circa 1,3 × 10¹⁸ ID per l'1% di probabilità di una singola collisione, il che richiede 41,4 mila anni a 1 milione di ID al secondo. Gli ID più corti collidono molto prima: con 8 caratteri la stessa probabilità dell'1% arriva dopo circa 2,38 milioni di ID. Lo strumento mostra questa stima sotto il campo Lunghezza per qualsiasi lunghezza inserisci.",
    },
    {
      question: "Posso usare un Nano ID in un URL?",
      answer:
        "Sì. Ogni carattere fa parte dell'insieme dei caratteri non riservati della RFC 3986, quindi l'ID non richiede percent-encoding in un percorso o in una query string.",
    },
    {
      question: "Posso generare molti Nano ID in una volta?",
      answer:
        "Sì. Imposta Numero di ID su un valore qualsiasi da 1 a 100 e premi Genera Nanoid. Gli ID compaiono uno per riga e un solo pulsante di copia li copia tutti.",
    },
  ],
};
