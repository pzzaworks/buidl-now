import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Validatore YAML: controlla lo YAML e visualizzalo come JSON",
  features: [
    "Controlla YAML 1.2 e mostra il risultato analizzato come JSON",
    "Mapping, liste, liste di mapping e flow collection",
    "Stringhe a blocco letterali e ripiegate (| e >)",
    "Anchor, alias e chiavi di merge <<",
    "Più documenti separati da --- mostrati come array JSON",
    "Chiavi duplicate ed errori di sintassi segnalati con riga e colonna",
    "Copia il JSON con un clic",
  ],
  body: (
    <>
      <Section title="Valida YAML">
        <P>
          Incolla lo YAML in <strong>Input YAML</strong> e premi <strong>Valida YAML</strong>. Un
          banner verde <strong>YAML valido</strong> significa che il testo è stato analizzato, e il
          risultato compare sotto come <strong>Analizzato come JSON</strong>, indentato con 2 spazi
          e pronto da copiare. Un banner rosso <strong>YAML non valido</strong> è accompagnato da un
          messaggio che indica riga e colonna, e dalle righe attorno al problema.{" "}
          <strong>Reimposta</strong> cancella tutto.
        </P>
        <Pre label="Input YAML">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="Analizzato come JSON">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          Vedere il JSON è il modo più rapido per confermare che lo YAML significhi ciò che pensi:
          qui <C>8080</C> è diventato un numero, <C>true</C> un booleano e <C>~</C> un null, e
          l&apos;indentazione ha reso <C>host</C>, <C>port</C> e <C>debug</C> figli di{" "}
          <C>server</C>.
        </P>
      </Section>

      <Section title="Cosa capisce il validatore">
        <P>
          Lo strumento analizza con js-yaml, un&apos;implementazione completa della{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">specifica YAML 1.2</Ext>, usando lo schema core
          più le chiavi di merge <C>&lt;&lt;</C>. Questo copre ciò che usano i manifest di
          Kubernetes, i workflow di GitHub Actions e i file di Docker Compose:
        </P>
        <List>
          <Item>
            <strong>Liste</strong>: <C>hobbies:</C> seguito da <C>{"  - reading"}</C> e{" "}
            <C>{"  - coding"}</C> dà <C>{`"hobbies": ["reading", "coding"]`}</C>. Funzionano anche
            le liste di mapping, le liste di primo livello e le liste scritte alla stessa
            indentazione della loro chiave.
          </Item>
          <Item>
            <strong>Flow collection</strong>: <C>tags: [a, b]</C> dà un array e{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> un oggetto.
          </Item>
          <Item>
            <strong>Commenti</strong>: tutto ciò che va da un <C>#</C> preceduto da uno spazio
            fino alla fine della riga viene ignorato, quindi <C>port: 8080 # comment</C> dà il
            numero <C>8080</C>.
          </Item>
          <Item>
            <strong>Stringhe a blocco</strong>: <C>|</C> mantiene gli a capo e <C>&gt;</C> unisce
            le righe in una sola, quindi <C>&gt;</C> sulle righe <C>line one</C> e{" "}
            <C>line two</C> dà <C>&quot;line one line two\n&quot;</C>.
          </Item>
          <Item>
            <strong>Anchor e chiavi di merge</strong>: <C>&lt;&lt;: *base</C> copia le chiavi del
            mapping con l&apos;anchor <C>&amp;base</C>, e le chiavi scritte accanto hanno la
            precedenza.
          </Item>
          <Item>
            <strong>Più documenti</strong>: una riga <C>---</C> inizia un nuovo documento. Un solo
            documento viene mostrato come il suo valore JSON; <C>a: 1</C>, <C>---</C>,{" "}
            <C>b: 2</C> viene mostrato come <C>{`[{"a": 1}, {"b": 2}]`}</C> con la nota{" "}
            <C>2 documenti, mostrati come array JSON</C>.
          </Item>
        </List>
        <P>
          Qualsiasi valore YAML è un documento valido, quindi una semplice frase come{" "}
          <C>just text</C> è valida e viene analizzata come la stringa{" "}
          <C>&quot;just text&quot;</C>.
        </P>
      </Section>

      <Section title="Messaggi di errore">
        <P>
          Gli errori provengono dal parser e vengono mostrati con riga e colonna numerate a
          partire da 1, seguite dalle righe attorno al problema con un accento circonflesso sotto
          il punto esatto. Per <C>a: 1</C> seguito da <C>a: 2</C>:
        </P>
        <Pre label="YAML non valido">{`Riga 2, colonna 1: duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="Messaggi di errore comuni e la loro causa"
          head={["Input", "Messaggio"]}
          rows={[
            [
              <>
                <C>a: 1</C>, poi <C>a: 2</C>
              </>,
              <C key="m">Riga 2, colonna 1: duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">Riga 1, colonna 5: bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>, <C>{"  b: 1"}</C>, poi <C>{" c: 2"}</C>
              </>,
              <C key="m">Riga 3, colonna 2: bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">Riga 2, colonna 1: unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                Riga 2, colonna 1: unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">Riga 1, colonna 12: unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          Le chiavi duplicate vengono rifiutate perché la specifica YAML le vieta; molti parser
          invece mantengono in silenzio l&apos;ultimo valore, il che nasconde errori nei file di
          configurazione lunghi. Un messaggio che punta oltre la fine dell&apos;input, come la riga
          2 di un file di una sola riga, significa che il parser ha raggiunto la fine mentre
          qualcosa era ancora aperto, di solito una parentesi o una virgoletta.
        </P>
      </Section>

      <Section title="Sorprese sui tipi a cui fare attenzione">
        <P>
          YAML deduce i tipi dall&apos;aspetto di un valore, e l&apos;output JSON rende visibili
          queste deduzioni. I valori senza virgolette che sembrano numeri diventano numeri, il che
          coglie di sorpresa chi usa valori che in realtà sono testo:
        </P>
        <Table
          caption="Valori che cambiano tipo"
          head={["YAML", "Analizzato come", "Correzione"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          Parole come <C>yes</C>, <C>no</C>, <C>on</C> e <C>off</C> qui restano stringhe, come in
          YAML 1.2, e anche date come <C>2024-01-01</C> restano stringhe. I parser YAML 1.1 più
          vecchi, ancora diffusi in alcuni strumenti, le leggono come booleani e date, quindi
          mettile tra virgolette se un file è condiviso tra strumenti diversi. Le virgolette
          vengono rimosse solo attorno a un valore intero:{" "}
          <C>title: &quot;It&apos;s fine&quot;</C> dà <C>&quot;It&apos;s fine&quot;</C>.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          L&apos;analisi avviene nel tuo browser. Lo YAML non viene caricato né memorizzato,
          quindi le configurazioni con hostname, porte o credenziali restano sulla tua macchina.
          Anche così, rimuovi i segreti reali prima di incollare una configurazione da qualsiasi
          parte.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="json-yaml" locale="it">Convertitore da JSON a YAML</ToolLink> per
            convertire in entrambe le direzioni mentre scrivi.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="it">Formattatore JSON</ToolLink> per validare e
            formattare l&apos;output JSON.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="it">Convertitore da TOML a JSON</ToolLink> per i file
            di configurazione TOML.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="it">Formattatore XML</ToolLink> per le
            configurazioni XML.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="it">Comparatore di testi</ToolLink> per
            confrontare due versioni di una configurazione.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come valido YAML online?",
      answer:
        "Incolla lo YAML e premi Valida YAML. Se viene analizzato, lo strumento mostra YAML valido e il risultato come JSON; altrimenti mostra YAML non valido con la riga e la colonna del problema e le righe attorno.",
    },
    {
      question: "Il validatore supporta le liste YAML?",
      answer:
        "Sì. Le liste a blocco con i trattini, le liste di mapping, le liste di primo livello e le flow list come [a, b] vengono tutte analizzate e mostrate come array JSON.",
    },
    {
      question: "Rileva le chiavi duplicate?",
      answer:
        "Sì. Una chiave ripetuta nello stesso mapping viene segnalata come duplicated mapping key con la sua riga e colonna, perché la specifica YAML non lo consente.",
    },
    {
      question: "Perché il mio numero di versione è cambiato da 1.10 a 1.1?",
      answer:
        "Un 1.10 senza virgolette sembra un numero, quindi viene analizzato come il numero 1.1. Metti tra virgolette i valori che in realtà sono testo, come versioni, codici postali e stringhe hex.",
    },
    {
      question: "Posso validare un file con più documenti YAML?",
      answer:
        "Sì. I documenti separati da --- vengono analizzati tutti, e il risultato viene mostrato come array JSON con una voce per documento.",
    },
  ],
};
