import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "Decodificatore e codificatore ROT13",
  features: [
    "Decodifica testo ROT13",
    "Codifica testo con ROT13",
    "Mantiene maiuscole e minuscole",
    "Lascia invariati cifre, punteggiatura, spazi e a capo",
    "Copia il risultato con un clic",
  ],
  body: (
    <>
      <Section title="Decodifica o codifica ROT13">
        <P>
          Incolla il tuo testo e premi <strong>Converti (ROT13)</strong>. Lo stesso pulsante
          decodifica e codifica, perché applicare ROT13 due volte restituisce il testo originale:{" "}
          <C>Uryyb</C> diventa <C>Hello</C>, e <C>Hello</C> diventa <C>Uryyb</C>.
        </P>
        <P>
          Si spostano solo le 26 lettere latine A-Z e a-z. Ognuna avanza di 13 posizioni e
          mantiene maiuscola o minuscola. Cifre, punteggiatura, spazi e a capo restano esattamente
          dove sono, e lo stesso vale per le lettere accentate e gli altri sistemi di scrittura:{" "}
          <C>café</C> diventa <C>pnsé</C>. La conversione avviene nel tuo browser; lo strumento non
          invia né salva il tuo testo.
        </P>
      </Section>

      <Section title="Come funziona ROT13">
        <P>
          ROT13 significa «ruota di 13 posizioni». Scrivi l&apos;alfabeto in cerchio e sostituisci
          ogni lettera con quella che si trova 13 passi più avanti. Poiché l&apos;alfabeto ha 26
          lettere, 13 è esattamente metà del cerchio, quindi A e N si scambiano, B e O si
          scambiano, e così via:
        </P>
        <Table
          caption="Tabella di sostituzione ROT13"
          head={["Lettera", "Diventa", "Lettera", "Diventa"]}
          rows={alphabetRows}
        />
        <P>
          Le lettere minuscole seguono la stessa tabella. Un esempio svolto:{" "}
          <C>Hello, World!</C> diventa <C>Uryyb, Jbeyq!</C>. La H passa a U, la e a r, entrambe le
          l a y, la o a b, e la virgola, lo spazio e il punto esclamativo vengono copiati senza
          modifiche.
        </P>
      </Section>

      <Section title="Come riconoscere un testo ROT13">
        <P>ROT13 mantiene la lunghezza delle parole, la spaziatura e la punteggiatura, quindi un testo inglese sembra ancora fatto di frasi, solo con una grafia strana. Cerca questi indizi:</P>
        <List>
          <Item>
            Parole brevi che ricorrono: <C>gur</C> (the), <C>naq</C> (and), <C>vf</C> (is),{" "}
            <C>bs</C> (of), <C>gb</C> (to). Una riga come <C>Gur dhvpx oebja sbk</C> si decodifica
            in <C>The quick brown fox</C>.
          </Item>
          <Item>Il nome stesso codificato: <C>EBG13</C> è ROT13.</Item>
          <Item>
            Numeri e simboli che hanno senso mentre le lettere no, come una data, un prezzo o la
            struttura di un URL attorno a parole illeggibili.
          </Item>
          <Item>
            Lettere doppie in posizioni strane: l&apos;inglese «ll» diventa <C>yy</C> ed «ee»
            diventa <C>rr</C>.
          </Item>
        </List>
        <P>
          Se hai dubbi, convertilo una volta. Un vero testo ROT13 diventa subito leggibile;
          qualsiasi altra cosa resta incomprensibile.
        </P>
      </Section>

      <Section title="ROT13, cifrario di Cesare e ROT47 a confronto">
        <P>
          ROT13 è un cifrario di Cesare con uno spostamento fisso di 13. Un{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">cifrario di Cesare</Ext>{" "}
          generico può usare qualsiasi spostamento da 1 a 25, e in quel caso per decodificare
          serve lo spostamento opposto. Solo 13 è l&apos;inverso di se stesso, ed è per questo che
          qui basta un solo pulsante.
        </P>
        <P>
          ROT47 ruota di 47 posizioni i 94 caratteri ASCII stampabili da <C>!</C> (33) a{" "}
          <C>~</C> (126), quindi cambiano anche cifre e punteggiatura. ROT5 ruota solo le cifre
          0-9 di 5, e ROT18 combina ROT13 per le lettere con ROT5 per le cifre. Questo strumento fa
          solo ROT13: lascia cifre e simboli così come sono.
        </P>
      </Section>

      <Section title="ROT13 è cifratura?">
        <P>
          No. Non c&apos;è alcuna chiave e chiunque può invertirlo in un solo passaggio, quindi
          ROT13 non offre alcuna segretezza. Nasconde il testo a un&apos;occhiata distratta, ed è
          a questo che serve: spoiler e battute finali su Usenet, indizi di enigmi e geocache, e
          sfide di riscaldamento nelle competizioni CTF.
        </P>
        <P>
          Per proteggere i dati, usa una vera cifratura di una libreria affidabile. Per ricavare
          l&apos;impronta di dati o confrontarli senza salvarli, usa un hash, ad esempio con il{" "}
          <ToolLink id="hash-generator" locale="it">generatore di hash</ToolLink>. Per altre
          codifiche giocose, prova il{" "}
          <ToolLink id="morse-code" locale="it">traduttore di codice Morse</ToolLink> o il{" "}
          <ToolLink id="binary-text" locale="it">decodificatore binario</ToolLink>.
        </P>
      </Section>

      <Section title="Esempi">
        <Table
          caption="Esempi di ROT13"
          head={["Caso", "Input", "Output"]}
          rows={[
            ["Testo semplice", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["Con numeri e simboli", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["La doppia conversione restituisce l'originale", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come decodifico ROT13?",
      answer:
        "Incolla il testo ROT13 e premi Converti (ROT13). Decodifica e codifica sono la stessa operazione, quindi l'output è il testo originale: ad esempio Uryyb, Jbeyq! diventa Hello, World!.",
    },
    {
      question: "Perché due cifrature ROT13 si annullano a vicenda?",
      answer:
        "L'alfabeto ha 26 lettere e ROT13 sposta di 13, quindi due spostamenti sommati fanno 26, un giro completo che riporta alla lettera di partenza. Per questo ROT13 è l'inverso di se stesso.",
    },
    {
      question: "Qual è la differenza tra ROT13 e il cifrario di Cesare?",
      answer:
        "ROT13 è un cifrario di Cesare con lo spostamento fissato a 13. Un cifrario di Cesare può usare qualsiasi spostamento, e solo uno spostamento di 13 decodifica con lo stesso passo usato per codificare.",
    },
    {
      question: "Come riconosco un testo ROT13?",
      answer:
        "Cerca lunghezze delle parole e punteggiatura normali con una grafia strana, e parole comuni come gur (the), naq (and) e vf (is). Convertirlo una volta toglie ogni dubbio: un vero testo ROT13 diventa leggibile.",
    },
    {
      question: "ROT13 è sicuro?",
      answer:
        "No. Non ha una chiave e chiunque può invertirlo all'istante. Usalo per nascondere spoiler o soluzioni di enigmi, mai per proteggere password o dati privati.",
    },
    {
      question: "Che cos'è ROT47?",
      answer:
        "ROT47 ruota di 47 posizioni tutti i 94 caratteri ASCII stampabili da ! a ~, quindi cambiano anche cifre e simboli oltre alle lettere. Questo strumento applica solo ROT13 e lascia invariati cifre e simboli.",
    },
  ],
};
