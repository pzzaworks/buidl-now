import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di Lorem Ipsum: testo segnaposto in paragrafi, frasi o parole",
  features: [
    "Genera testo segnaposto in paragrafi, frasi o parole",
    "Scegli quanti elementi generare, da 1 a 100",
    "Apertura classica facoltativa: Lorem ipsum dolor sit amet",
    "Copia il testo generato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Genera testo segnaposto">
        <P>
          Imposta una <strong>Quantità</strong>, scegli un <strong>Tipo</strong> (
          <strong>Paragrafi</strong>, <strong>Frasi</strong> o <strong>Parole</strong>) e premi{" "}
          <strong>Genera Lorem Ipsum</strong>. Il risultato compare in{" "}
          <strong>Testo generato</strong> con un pulsante per copiarlo. La pagina si apre con 3
          paragrafi selezionati e l&apos;opzione{" "}
          <strong>Inizia con &quot;Lorem ipsum dolor sit amet&quot;</strong> spuntata, quindi con
          un solo clic ottieni tre paragrafi che iniziano nel modo che tutti conoscono.
        </P>
        <P>
          Ogni pressione genera un testo nuovo. Le parole vengono scelte a caso dal vocabolario
          del passo classico (62 parole latine come <C>dolor</C>, <C>tempor</C> ed{" "}
          <C>exercitation</C>), quindi l&apos;output sembra Lorem Ipsum ma non ripete il passo
          originale parola per parola.
        </P>
      </Section>

      <Section title="Paragrafi, frasi e parole">
        <Table
          caption="Cosa produce ogni tipo"
          head={["Tipo", "Significato della quantità", "Forma dell'output"]}
          rows={[
            [
              "Paragrafi",
              "Numero di paragrafi",
              "Da 3 a 6 frasi ciascuno, paragrafi separati da una riga vuota",
            ],
            [
              "Frasi",
              "Numero di frasi",
              "Da 5 a 14 parole ciascuna, prima parola maiuscola, punto finale, unite da uno spazio",
            ],
            [
              "Parole",
              "Numero di parole",
              "Parole separate da spazi, la prima con l'iniziale maiuscola e un punto alla fine",
            ],
          ]}
        />
        <P>
          Le frasi casuali non contengono virgole, e la stessa parola può comparire due volte di
          seguito. Per controllare un layout va benissimo, ma significa che da vicino il testo
          non sembrerà prosa vera.
        </P>
      </Section>

      <Section title="L'apertura classica">
        <P>
          Con <strong>Inizia con &quot;Lorem ipsum dolor sit amet&quot;</strong> spuntato,
          l&apos;output inizia con la famosa prima frase. Quanto ne ottieni dipende dal tipo:
        </P>
        <List>
          <Item>
            <strong>Frasi</strong>: la prima frase è sempre{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C> e le altre sono
            casuali. Con una quantità di 1 ottieni esattamente quella frase.
          </Item>
          <Item>
            <strong>Paragrafi</strong>: il primo paragrafo inizia con la stessa frase, seguita da
            tre frasi casuali. I paragrafi successivi sono del tutto casuali.
          </Item>
          <Item>
            <strong>Parole</strong>: le prime cinque parole vengono dall&apos;apertura e sono
            tagliate in base alla quantità, quindi 3 parole danno <C>Lorem ipsum dolor.</C> e 5
            parole danno <C>Lorem ipsum dolor sit amet.</C> Da 6 parole in su, dopo la virgola
            della frase originale seguono parole casuali:
          </Item>
        </List>
        <Pre label="Parole, quantità 7 (le ultime due parole sono casuali)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          Togli la spunta all&apos;opzione per ottenere un testo casuale fin dalla prima parola,
          utile quando più segnaposto sulla stessa pagina non devono iniziare tutti allo stesso
          modo.
        </P>
      </Section>

      <Section title="Limiti della quantità">
        <P>
          La quantità deve essere un numero intero da 1 a 100. Un campo vuoto, <C>0</C>, un
          numero negativo, un decimale come <C>2.5</C> o un numero superiore a 100 digitato a mano
          mostra <strong>Inserisci un numero intero da 1 a 100.</strong> sotto il campo, e non
          viene generato alcun testo. Per più di 100 paragrafi, genera due volte e unisci i
          risultati.
        </P>
      </Section>

      <Section title="Da dove viene il Lorem Ipsum">
        <P>
          Il Lorem Ipsum è latino rimescolato tratto dal <em>De finibus bonorum et malorum</em> di
          Cicerone (45 a.C.). Si è diffuso come testo di riempimento attraverso i fogli a
          trasferimento Letraset negli anni &apos;60 e poi con i software di desktop publishing,
          ed è ancora il segnaposto predefinito in molti strumenti di design. Poiché non è
          leggibile, le persone giudicano la tipografia e il layout invece del contenuto. Vedi{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Lorem ipsum su Wikipedia</Ext> per
          la storia e il passo originale.
        </P>
        <P>
          Il testo segnaposto ha dei limiti. Il testo reale di solito è più lungo o più corto, in
          alcune lingue usa parole più lunghe e contiene titoli, elenchi e link. Prima del lancio,
          sostituisci ogni segnaposto: il Lorem Ipsum dimenticato su una pagina pubblicata è un
          errore comune, e gli screen reader lo leggono ad alta voce come una sequenza senza
          senso.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Controlla la lunghezza, il numero di parole e il tempo di lettura del tuo testo
            segnaposto o reale con l&apos;
            <ToolLink id="text-analyzer" locale="it">
              analizzatore di testo
            </ToolLink>
            .
          </Item>
          <Item>
            Taglia il testo a un numero fisso di caratteri con il{" "}
            <ToolLink id="string-truncator" locale="it">
              troncatore di stringhe
            </ToolLink>
            .
          </Item>
          <Item>
            Per identificatori casuali o stringhe di test al posto della prosa, usa il{" "}
            <ToolLink id="random-string-generator" locale="it">
              generatore di stringhe casuali
            </ToolLink>
            .
          </Item>
          <Item>
            Inserisci il testo in una bozza Markdown e controlla il risultato con{" "}
            <ToolLink id="markdown-preview" locale="it">
              Anteprima Markdown
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Il testo viene generato nel tuo browser con <C>Math.random()</C> di JavaScript. Non
          viene inviato nulla a un server né salvato. <C>Math.random()</C> va bene per il testo di
          riempimento, ma non per nulla di segreto, come password o chiavi.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come genero testo Lorem Ipsum?",
      answer:
        "Inserisci una quantità, scegli Paragrafi, Frasi o Parole e premi Genera Lorem Ipsum. Il testo compare in Testo generato con un pulsante per copiarlo. Premi di nuovo il pulsante per una nuova versione casuale.",
    },
    {
      question: "Quanto è lungo un paragrafo generato?",
      answer:
        "Ogni paragrafo casuale ha da 3 a 6 frasi, e ogni frase ha da 5 a 14 parole. Il primo paragrafo con l'apertura classica ha 4 frasi: Lorem ipsum dolor sit amet, consectetur adipiscing elit. seguita da tre frasi casuali.",
    },
    {
      question: "Posso ottenere un testo che non inizia con Lorem ipsum?",
      answer:
        "Sì. Togli la spunta a Inizia con \"Lorem ipsum dolor sit amet\" prima di generare, e l'output sarà casuale fin dalla prima parola.",
    },
    {
      question: "Cosa significa Lorem Ipsum?",
      answer:
        "È latino rimescolato tratto dal De finibus bonorum et malorum di Cicerone, scritto nel 45 a.C. La maggior parte delle parole è latina, alcune sono troncate, e il testo generato non ha alcun significato, ed è proprio questo il punto: chi legge si concentra sul layout invece che sul contenuto.",
    },
  ],
};
