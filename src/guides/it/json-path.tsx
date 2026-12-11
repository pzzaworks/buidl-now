import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "Ricerca di percorsi JSON: estrai valori con JSONPath",
  features: [
    "Notazione con punto e con parentesi quadre per le proprietà",
    "Indici degli array, compresi gli indici negativi a partire dalla fine",
    "Wildcard per ogni elemento o proprietà",
    "Discesa ricorsiva con ..",
    "Slice di array con [start:end:step] e unioni come [0,2]",
    "Espressioni di filtro e funzioni RFC 9535, come [?@.price < 10]",
    "Errori chiari per i percorsi non validi invece di un risultato vuoto",
    "Numero di corrispondenze e risultati come JSON formattato",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Estrai valori dal JSON">
        <P>
          Incolla un documento in <strong>Dati JSON</strong>, scrivi un&apos;espressione in{" "}
          <strong>Espressione di path</strong> e premi <strong>Estrai valori</strong>. Lo
          strumento indica quanti valori corrispondono, ad esempio{" "}
          <strong>Trovate 3 corrispondenze</strong>, e li mostra sotto{" "}
          <strong>Valori estratti</strong> con un pulsante di copia. Una sola corrispondenza viene
          stampata come il valore stesso; più corrispondenze vengono stampate come array JSON.{" "}
          <strong>Reimposta</strong> cancella tutto.
        </P>
        <P>Tutti gli esempi di questa pagina usano questo documento:</P>
        <Pre label="Dati JSON">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="Sintassi dei percorsi supportata">
        <P>
          JSONPath è nato come proposta informale di Stefan Goessner ed è stato standardizzato in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext>. Lo strumento valuta i
          percorsi con <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext>,
          un&apos;implementazione dello standard completo, comprese unioni, slice con passo,
          filtri e le funzioni di filtro standard:
        </P>
        <Table
          caption="Sintassi JSONPath, con i risultati per il documento di esempio"
          head={["Sintassi", "Significato", "Esempio", "Risultato"]}
          rows={[
            [<C key="s">$</C>, "La radice; facoltativa all'inizio", <C key="e">$</C>, "L'intero documento"],
            [<C key="s">.name</C>, "Una proprietà", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "Una proprietà in notazione con parentesi quadre", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "Un elemento di array, contato da 0", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "Un elemento contato dalla fine", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "Ogni elemento o valore di proprietà", <C key="e">$.store.books[*].title</C>, "3 corrispondenze"],
            [<C key="s">[start:end]</C>, "Uno slice; end è escluso", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "Uno slice fino alla fine", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "Uno slice che prende un elemento ogni step", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "Un passo negativo procede all'indietro", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "Un'unione di più selettori", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "Un'unione di proprietà", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "La proprietà a qualsiasi profondità", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "Gli elementi per cui il filtro è vero", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          Usa la notazione con parentesi quadre per le chiavi che contengono punti, spazi o altri
          caratteri che altrimenti terminerebbero il nome, come <C>$[&apos;content-type&apos;]</C>.
          La discesa ricorsiva elenca <C>$..price</C> come i tre prezzi dei libri seguiti da quello
          della bicicletta.
        </P>
      </Section>

      <Section title="Espressioni di filtro">
        <P>
          Un filtro mantiene gli elementi dell&apos;array, o i valori dei membri di un oggetto, per
          cui la sua condizione è vera. All&apos;interno del filtro, <C>@</C> è l&apos;elemento che
          si sta verificando. Le condizioni confrontano con <C>==</C>, <C>!=</C>, <C>&lt;</C>,{" "}
          <C>&lt;=</C>, <C>&gt;</C> e <C>&gt;=</C>, si combinano con <C>&amp;&amp;</C>, <C>||</C>{" "}
          e <C>!</C>, e possono essere racchiuse tra parentesi, quindi funziona anche la vecchia
          forma <C>[?(@.price &lt; 10)]</C>.
        </P>
        <Table
          caption="Esempi di filtri sul documento di esempio"
          head={["Percorso", "Risultato"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          Le funzioni standard sono <C>length()</C>, <C>count()</C>, <C>match()</C> (l&apos;intera
          stringa deve corrispondere all&apos;espressione regolare), <C>search()</C> (può
          corrispondere una parte qualsiasi) e <C>value()</C>. Le espressioni JavaScript non
          vengono valutate, quindi un percorso non può eseguire codice nella pagina.
        </P>
      </Section>

      <Section title="Errori e risultati vuoti">
        <P>
          Un percorso che non segue RFC 9535 viene rifiutato con{" "}
          <strong>Espressione di percorso non valida:</strong> e il motivo, invece di non
          restituire nulla in silenzio. La notazione con punto per gli indici degli array è un
          esempio; scrivi <C>$.store.books[0]</C> invece di <C>$.store.books.0</C>, che mostra:
        </P>
        <Pre label="Errore">{`Espressione di percorso non valida: expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          Le funzioni sconosciute come <C>first()</C> danno «unknown function &apos;first&apos;», e
          una funzione usata dove serve una risposta vera o falsa, come <C>[?count(@.price)]</C>,
          dà «result of count() must be compared».
        </P>
        <P>
          Il JSON viene analizzato con <C>JSON.parse</C> del browser, quindi un input non valido
          mostra il messaggio del parser stesso. Le virgolette singole, per esempio, danno questo
          nei browser basati su Chromium:
        </P>
        <Pre label="Errore">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          Se il JSON non viene analizzato, correggilo prima con il{" "}
          <ToolLink id="json-formatter" locale="it">
            formattatore JSON
          </ToolLink>
          . Un campo JSON vuoto mostra <strong>Inserisci i dati JSON</strong> e un percorso vuoto
          mostra <strong>Inserisci un&apos;espressione di path</strong>. Un percorso valido che non
          punta a nulla, come <C>$.missing</C>, non è un errore: mostra{" "}
          <strong>Trovate 0 corrispondenze</strong>. I nomi delle proprietà distinguono tra
          maiuscole e minuscole, quindi <C>$.Store</C> non trova nulla nell&apos;esempio.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          L&apos;analisi e la valutazione dei percorsi avvengono nel tuo browser. Lo strumento non
          effettua richieste di rete con il tuo JSON e non lo salva, quindi le risposte delle API
          con token, record di utenti o identificatori interni restano sul tuo dispositivo.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Per vedere un array di oggetti come righe e colonne, usa{" "}
          <ToolLink id="json-to-table" locale="it">
            Da JSON a tabella
          </ToolLink>
          . Converti i dati estratti con{" "}
          <ToolLink id="json-yaml" locale="it">
            Da JSON a YAML
          </ToolLink>{" "}
          o{" "}
          <ToolLink id="csv-json" locale="it">
            Da CSV a JSON
          </ToolLink>
          , oppure confronta due risposte con il{" "}
          <ToolLink id="text-comparer" locale="it">
            comparatore di testi
          </ToolLink>
          . Per i metadati dei contratti, il{" "}
          <ToolLink id="nft-metadata-validator" locale="it">
            validatore di metadati NFT
          </ToolLink>{" "}
          controlla i campi letti dai marketplace.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come uso JSONPath per ottenere un valore da un JSON?",
      answer:
        "Incolla il JSON, inserisci un percorso come $.store.books[0].title e premi Estrai valori. Lo strumento mostra il numero di corrispondenze e i valori trovati come JSON formattato.",
    },
    {
      question: "Cosa significa $.. in JSONPath?",
      answer:
        "Due punti indicano la discesa ricorsiva: $..price trova ogni proprietà price a qualsiasi profondità del documento. Sul documento di esempio elenca i tre prezzi dei libri, poi quello della bicicletta.",
    },
    {
      question: "Questo strumento supporta le espressioni di filtro JSONPath?",
      answer:
        "Sì. I filtri seguono RFC 9535: $.store.books[?@.price < 10].title restituisce Dune e Neuromancer, e funziona anche la vecchia forma [?(@.price < 10)] con le parentesi. Sono disponibili le funzioni standard length, count, match, search e value. I filtri non validi mostrano un errore invece di un risultato vuoto.",
    },
    {
      question: "Devo iniziare il percorso con $?",
      answer:
        "No. Il $ iniziale è facoltativo, quindi store.bicycle.color e $.store.bicycle.color danno lo stesso risultato.",
    },
    {
      question: "Il mio JSON viene inviato a un server?",
      answer: "No. Il JSON viene analizzato e interrogato nel tuo browser e non viene caricato né salvato.",
    },
  ],
};
