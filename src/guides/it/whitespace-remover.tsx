import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "Rimozione degli spazi bianchi: rifila, comprimi o elimina gli spazi",
  features: [
    "Rifila gli spazi bianchi iniziali e finali di ogni riga",
    "Rimuove tutti gli spazi bianchi, comprese tabulazioni e a capo",
    "Normalizza: comprime le sequenze di spazi bianchi ed elimina le righe vuote",
    "Gestisce tabulazioni e spazi unificatori",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Tre modi per ripulire gli spazi bianchi">
        <P>
          Incolla il testo in <strong>Testo di input</strong> e premi uno dei tre pulsanti. Ognuno
          parte dal tuo input originale, quindi puoi provarli uno dopo l&apos;altro e
          confrontarli. Il risultato compare in <strong>Output</strong> con un pulsante di copia;{" "}
          <strong>Reimposta</strong> cancella tutto.
        </P>
        <Table
          caption="Cosa fa ciascun pulsante"
          head={["Pulsante", "Cosa cambia", "Cosa mantiene"]}
          rows={[
            [
              <strong key="b">Rifila righe</strong>,
              "Rimuove spazi e tabulazioni all'inizio e alla fine di ogni riga",
              "Gli a capo, le righe vuote e la spaziatura all'interno di una riga",
            ],
            [
              <strong key="b">Rimuovi tutto</strong>,
              "Elimina ogni carattere di spazio bianco: spazi, tabulazioni e a capo",
              "Solo i caratteri visibili, attaccati tra loro",
            ],
            [
              <strong key="b">Normalizza</strong>,
              "Rifila ogni riga, trasforma qualsiasi sequenza di spazi bianchi in un solo spazio e rimuove le righe vuote",
              "Una riga per ogni riga di input non vuota, con spaziatura singola",
            ],
          ]}
        />
      </Section>

      <Section title="Un esempio per ogni modalità">
        <P>
          L&apos;input qui sotto ha una sequenza di quattro spazi tra le parole, spazi finali, una
          riga vuota e una tabulazione all&apos;inizio e a metà della terza riga. Per rendere
          visibili i caratteri invisibili, <C>·</C> indica uno spazio e <C>→</C> una tabulazione:
        </P>
        <Pre label="Input">{visible(whitespaceExample.input)}</Pre>
        <Pre label="Rifila righe">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="Rimuovi tutto">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="Normalizza">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          Rifila righe ha lasciato intatti i quattro spazi e la tabulazione interna e ha mantenuto
          la riga vuota. Normalizza li ha sostituiti entrambi con un solo spazio e ha eliminato la
          riga vuota. Rimuovi tutto ha unito ogni cosa in un&apos;unica parola.
        </P>
      </Section>

      <Section title="Quali caratteri contano come spazi bianchi">
        <P>
          Lo strumento usa la definizione propria di JavaScript: <C>trim()</C> per le estremità
          delle righe e la classe di espressioni regolari <C>\s</C> per tutto il resto. Entrambe
          comprendono lo spazio, la tabulazione, il line feed, il carriage return, il form feed,
          la tabulazione verticale, lo spazio unificatore (U+00A0) e gli altri separatori di
          spazio Unicode. L&apos;elenco completo si trova nella{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">tabella degli spazi bianchi di ECMAScript</Ext>{" "}
          e nella{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            pagina di MDN sulle classi di caratteri
          </Ext>
          .
        </P>
        <P>
          Gli spazi unificatori sono un motivo frequente per cui un testo copiato da una pagina web
          o da un programma di videoscrittura non corrisponde: sembrano spazi normali ma sono un
          carattere diverso. Tutte e tre le modalità li trattano come spazi bianchi, quindi
          Normalizza trasforma due di essi consecutivi in un unico spazio normale.
        </P>
        <P>
          Lo spazio a larghezza zero (U+200B) <strong>non</strong> è uno spazio bianco in
          JavaScript e viene lasciato al suo posto da ogni modalità. Se un valore continua a non
          corrispondere dopo la pulizia, un carattere invisibile come questo è una causa probabile;
          lo strumento di{" "}
          <ToolLink id="unicode-escape" locale="it">escape Unicode</ToolLink> lo rende visibile come{" "}
          <C>​</C>.
        </P>
      </Section>

      <Section title="Quando usare ciascuna">
        <List>
          <Item>
            <strong>Rifila righe</strong> per elenchi e valori di configurazione copiati con
            indentazione o spazi finali indesiderati, quando la struttura delle righe deve restare
            esattamente com&apos;è.
          </Item>
          <Item>
            <strong>Normalizza</strong> per la prosa e i paragrafi copiati: spazi doppi,
            tabulazioni e righe vuote spariscono, ma le parole restano separate.
          </Item>
          <Item>
            <strong>Rimuovi tutto</strong> per valori che non dovrebbero mai contenere spazi
            bianchi, come una stringa hex, un blob Base64 o un indirizzo di wallet diviso su più
            righe. Non usarla sulle frasi, perché le parole si attaccano tra loro.
          </Item>
        </List>
        <P>
          Nessuna delle modalità gestisce in modo intelligente l&apos;indentazione del codice:
          Normalizza e Rifila righe rimuovono l&apos;indentazione iniziale, il che rompe Python o
          YAML. Per il codice usa invece un formattatore.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Tutte e tre le operazioni avvengono nel tuo browser. Lo strumento non fa nessuna
          richiesta di rete con il tuo testo e non lo memorizza.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="remove-duplicates" locale="it">Rimuovi le righe duplicate</ToolLink>{" "}
            dopo la rifilatura, così le righe che differivano solo per uno spazio finale si
            riducono a una.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="it">Conta caratteri e parole</ToolLink> prima e
            dopo la pulizia.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="it">Trasforma un titolo in uno slug URL</ToolLink>
            , operazione che sostituisce anche gli spazi.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="it">Cambia maiuscole/minuscole</ToolLink> del
            testo ripulito.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come rimuovo gli spazi in più tra le parole?",
      answer:
        "Incolla il testo e premi Normalizza. Ogni sequenza di spazi o tabulazioni diventa un solo spazio, ogni riga viene rifilata e le righe vuote vengono rimosse.",
    },
    {
      question: "Come rimuovo tutti gli spazi bianchi, compresi gli a capo?",
      answer:
        "Premi Rimuovi tutto. Elimina ogni carattere di spazio bianco, compresi spazi, tabulazioni, a capo e spazi unificatori, e unisce il resto in un'unica riga.",
    },
    {
      question: "Rifila righe rimuove le righe vuote?",
      answer:
        "No. Rifila righe rimuove solo gli spazi bianchi all'inizio e alla fine di ogni riga e mantiene le righe vuote. Le righe vuote le rimuove Normalizza.",
    },
    {
      question: "Perché il mio testo contiene ancora un carattere invisibile dopo la pulizia?",
      answer:
        "Probabilmente è uno spazio a larghezza zero (U+200B) o un carattere di formato simile. JavaScript non li considera spazi bianchi, quindi nessuna delle modalità li rimuove.",
    },
  ],
};
