import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di README per file README.md",
  features: [
    "Tre stili di template: Minimale, Standard e Dettagliato",
    "Campi per nome del progetto, autore, descrizione ed elenco delle funzionalità",
    "Comandi di installazione e di utilizzo personalizzati",
    "Scelta della licenza: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, ISC o Unlicense",
    "Indice e badge della licenza nello stile Dettagliato",
    "Copia il Markdown con un clic",
  ],
  body: (
    <>
      <Section title="Genera un README.md">
        <P>
          Scegli uno <strong>Stile del template</strong>, compila i campi e premi{" "}
          <strong>Genera README</strong>. Il Markdown compare in{" "}
          <strong>README.md generato</strong> con un pulsante di copia; salvalo come{" "}
          <C>README.md</C> nella root del tuo repository. <strong>Nome del progetto</strong> è
          l&apos;unico campo obbligatorio. Se è vuoto, premere Genera README cancella
          l&apos;output invece di produrre un file.
        </P>
        <P>
          <strong>Comando di installazione</strong> e <strong>Comando di utilizzo</strong>{" "}
          partono con <C>npm install</C> e <C>npm start</C>, e <strong>Licenza</strong> parte da
          MIT. Inserisci una funzionalità per riga in <strong>Funzionalità</strong>: ogni riga
          diventa un elenco puntato Markdown, gli spazi iniziali e finali vengono rimossi e le
          righe vuote vengono ignorate. Ecco lo stile Minimale per un piccolo indexer:
        </P>
        <Pre label="Minimale">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          L&apos;output è un&apos;istantanea. Cambiare stile o modificare un campo non lo
          aggiorna finché non premi di nuovo Genera README. <strong>Reimposta</strong> riporta i
          campi ai valori predefiniti e cancella l&apos;output, ma mantiene lo stile selezionato.
        </P>
      </Section>

      <Section title="Minimale, Standard o Dettagliato">
        <Table
          caption="Sezioni in ciascuno stile di template"
          head={["Stile", "Sezioni dopo il titolo e la descrizione", "Usa autore e funzionalità"]}
          rows={[
            ["Minimale", "Installation, Usage, License", "No"],
            ["Standard", "Features, Installation, Usage, Contributing, License, Author", "Sì"],
            [
              "Dettagliato",
              "Badge della licenza, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "Sì",
            ],
          ]}
        />
        <P>
          Minimale è adatto a script e piccoli pacchetti. Standard è una scelta predefinita
          ragionevole per la maggior parte dei progetti open source. Dettagliato è uno scheletro
          completo: aggiunge i passaggi di clone e <C>cd</C> costruiti dal nome del progetto (in
          minuscolo, con gli spazi trasformati in trattini, quindi «Transfer Indexer» diventa{" "}
          <C>transfer-indexer</C>), una Table of Contents che rimanda a ogni intestazione e un
          flusso di contribuzione numerato.
        </P>
      </Section>

      <Section title="Segnaposto da sostituire">
        <P>
          Gli stili Standard e Dettagliato riempiono i vuoti con testo di esempio, così la
          struttura è completa. Cercali nell&apos;output prima di pubblicare:
        </P>
        <List>
          <Item>
            <C>- Feature 1</C>, <C>- Feature 2</C>, <C>- Feature 3</C> quando il campo
            Funzionalità è vuoto, e <C>Your Name</C> quando Autore è vuoto.
          </Item>
          <Item>
            In Dettagliato: <C>github.com/username/...</C> nell&apos;URL di clone, gli handle
            GitHub e Twitter <C>@username</C>, i prerequisiti <C>Node.js &gt;= 18.0.0</C> e{" "}
            <C>npm &gt;= 9.0.0</C>, le variabili <C>.env</C> di esempio e l&apos;endpoint di
            esempio <C>GET /api/example</C>. Elimina le sezioni che non ti servono; una libreria
            senza API HTTP non ha bisogno di una API Reference.
          </Item>
          <Item>
            La sezione Testing indica sempre <C>npm test</C>, qualunque siano i tuoi comandi di
            installazione e di utilizzo.
          </Item>
        </List>
        <P>
          I valori dei campi vengono inseriti così come li scrivi, senza escape, quindi il
          Markdown nella descrizione (link, <C>**bold**</C>, codice inline) viene renderizzato
          quando si visualizza il README. È utile, ma un <C>#</C> o un <C>*</C> isolato
          all&apos;inizio di una riga diventa un&apos;intestazione o un elenco puntato.
        </P>
      </Section>

      <Section title="Il badge della licenza nello stile Dettagliato">
        <P>
          Dettagliato inizia con un{" "}
          <Ext href="https://shields.io/badges/static-badge">badge statico di Shields.io</Ext>{" "}
          costruito dal nome della licenza:
        </P>
        <Pre label="Apache 2.0 selezionata">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields legge il percorso come <C>label-message-color</C> separati da trattini singoli,
          quindi un trattino nel nome della licenza va scritto come <C>--</C> (e un underscore
          come <C>__</C>). Il generatore lo fa per te: <C>Apache-2.0</C> diventa{" "}
          <C>Apache--2.0</C> e <C>BSD-3-Clause</C> diventa <C>BSD--3--Clause</C>, e il badge
          continua a mostrare «license: Apache-2.0». MIT, ISC e Unlicense non hanno trattini e
          vengono usati così come sono.
        </P>
      </Section>

      <Section title="Cosa rende utile un README">
        <P>
          GitHub mostra il README nella pagina del repository e{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            descrive che cosa dovrebbe contenere un README
          </Ext>
          : cosa fa il progetto, perché è utile, come iniziare, dove trovare aiuto e chi lo
          mantiene. Le sezioni generate corrispondono a questo elenco. Alcune cose che i template
          non possono sapere e che dovresti aggiungere: un esempio di una riga di output reale, le
          versioni o le chain supportate e lo stato del progetto.
        </P>
        <P>
          Il file è in{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>, che aggiunge
          tabelle e blocchi di codice delimitati a{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext>. Per vedere come viene
          renderizzato prima di fare push, incollalo nell&apos;
          <ToolLink id="markdown-preview" locale="it">anteprima Markdown</ToolLink>, oppure
          trasformalo in HTML con{" "}
          <ToolLink id="markdown-html" locale="it">Da Markdown a HTML</ToolLink>.
        </P>
      </Section>

      <Section title="Abbinalo a un LICENSE e a un .gitignore">
        <P>
          Il README nomina soltanto la licenza. Il testo legale va in un file <C>LICENSE</C>{" "}
          separato, a cui lo stile Dettagliato rimanda già: crealo con il{" "}
          <ToolLink id="license-generator" locale="it">generatore di licenze</ToolLink>. Per un
          repository nuovo, il{" "}
          <ToolLink id="gitignore-generator" locale="it">generatore di .gitignore</ToolLink> copre
          il terzo file con cui parte la maggior parte dei progetti.
        </P>
        <P>
          Tutto viene generato da JavaScript nel tuo browser. I dettagli del progetto che scrivi
          non vengono inviati a un server né salvati, e chiudere la scheda li elimina.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come creo un file README.md?",
      answer:
        "Scegli uno stile di template, inserisci almeno il nome del progetto, aggiungi una descrizione, le funzionalità e i comandi, e premi Genera README. Copia il Markdown e salvalo come README.md nella root del tuo repository.",
    },
    {
      question: "Quale stile di README dovrei scegliere?",
      answer:
        "Minimale include solo installazione, utilizzo e licenza. Standard aggiunge le sezioni su funzionalità, contributi e autore. Dettagliato aggiunge un badge, un indice, prerequisiti, configurazione, riferimento API e test, con testo segnaposto da sostituire.",
    },
    {
      question: "Perché l'URL del badge contiene Apache--2.0?",
      answer:
        "Shields.io separa etichetta, messaggio e colore del badge con trattini singoli, quindi un trattino nel nome della licenza va raddoppiato. Il generatore scrive Apache-2.0 come Apache--2.0, GPL-3.0 come GPL--3.0 e BSD-3-Clause come BSD--3--Clause, e il badge mostra il nome con trattini singoli.",
    },
    {
      question: "Il generatore di README crea anche il file LICENSE?",
      answer:
        "No. Menziona la licenza solo nel README. Usa il generatore di licenze per creare il file LICENSE vero e proprio.",
    },
  ],
};
