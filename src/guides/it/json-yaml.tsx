import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Convertitore da JSON a YAML e da YAML a JSON",
  features: [
    "Converte JSON in YAML a blocchi mentre scrivi",
    "Riconverte YAML in JSON con indentazione di 2 spazi",
    "Modifica bidirezionale: puoi scrivere in entrambi i campi",
    "Mette tra virgolette le stringhe che altrimenti verrebbero lette come numeri, booleani, null o date",
    "Lettura completa di YAML 1.2: liste di mapping, stile flow, commenti, stringhe a blocchi, anchor e merge key",
    "Messaggi di errore con riga e colonna",
    "Pulsante per invertire la direzione e convertire",
  ],
  body: (
    <>
      <Section title="Converti tra JSON e YAML">
        <P>
          La pagina ha due campi, <strong>JSON</strong> in alto e <strong>YAML</strong> sotto.
          Scrivi o incolla in uno dei due e l&apos;altro si aggiorna mentre scrivi. Il JSON diventa
          YAML con 2 spazi di indentazione per livello; lo YAML diventa JSON formattato con 2
          spazi.
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          Gli oggetti diventano blocchi <C>key: value</C> indentati e gli array diventano liste
          con elementi <C>- </C>. Un oggetto dentro un array inizia sulla riga del trattino:
        </P>
        <Pre label="Array di oggetti">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          Il pulsante rotondo tra i due campi, <strong>Inverti</strong>, cambia la direzione: il
          campo YAML si sposta in alto e il JSON sotto viene riconvertito a partire da quello
          YAML. Premilo di nuovo per riportare il JSON in alto. In entrambi i casi i due campi
          restano modificabili.
        </P>
      </Section>

      <Section title="JSON e YAML in breve">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext> usa parentesi graffe,
          parentesi quadre e stringhe tra virgolette.{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext> descrive gli stessi dati con
          l&apos;indentazione ed è stato progettato come superset di JSON, per cui la maggior
          parte dei parser YAML legge anche il JSON. Lo YAML a blocchi è quello che di solito si
          scrive a mano nei file di configurazione. La tabella mostra come si corrispondono gli
          elementi principali:
        </P>
        <Table
          caption="JSON e lo YAML scritto da questo strumento"
          head={["JSON", "YAML scritto dallo strumento"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="Le stringhe mantengono il loro tipo">
        <P>
          Le stringhe semplici vengono scritte senza virgolette. Una stringa che un parser YAML
          leggerebbe come qualcos&apos;altro, o che contiene sintassi YAML, viene scritta tra
          virgolette singole, così resta una stringa quando lo YAML viene riletto:
        </P>
        <Pre label="Stringhe che richiedono virgolette">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            <C>&apos;1.0&apos;</C> altrimenti sarebbe il numero 1, mentre <C>&apos;yes&apos;</C>{" "}
            e <C>&apos;2024-01-01&apos;</C> sono tra virgolette perché i parser YAML 1.1, ancora
            usati da molti strumenti, li leggono come un booleano e una data.
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> è tra virgolette perché i due punti seguiti da uno spazio
            aprirebbero un nuovo mapping.
          </Item>
          <Item>
            Stringhe, array e oggetti vuoti vengono scritti come <C>&apos;&apos;</C>, <C>[]</C> e{" "}
            <C>{`{}`}</C>, così non diventano <C>null</C>.
          </Item>
        </List>
        <P>Una stringa con interruzioni di riga diventa un blocco letterale:</P>
        <Pre label="Stringa su più righe">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          Un JSON non valido mostra il messaggio del parser del browser, per esempio{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>{" "}
          per <C>{`{"name": "Ada",}`}</C> nei browser basati su Chromium.
        </P>
      </Section>

      <Section title="Lettura dello YAML">
        <P>
          La direzione da YAML a JSON usa un parser YAML 1.2 completo (js-yaml con lo schema
          core). Liste di mapping, collezioni flow e commenti dopo un valore funzionano tutti:
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="Stringhe a blocchi, anchor e merge key">
          <P>
            <C>|</C> mantiene le interruzioni di riga e <C>&gt;</C> unisce le righe in una sola,
            quindi <C>folded: &gt;</C> sulle righe <C>one</C> e <C>two</C> dà{" "}
            <C>&quot;one two\n&quot;</C>, mentre <C>literal: |</C> dà{" "}
            <C>&quot;one\ntwo\n&quot;</C>. Anchor, alias e merge key <C>&lt;&lt;</C>, comuni nei
            file di Docker Compose e di CI, vengono risolti:
          </P>
          <Pre label="Merge key">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="Come vengono tipizzati i valori">
          <List>
            <Item>
              Le virgolette vengono rimosse solo attorno a un valore intero, quindi{" "}
              <C>title: &quot;It&apos;s fine&quot;</C> dà <C>&quot;It&apos;s fine&quot;</C>.
            </Item>
            <Item>
              I numeri senza virgolette sono numeri: <C>version: 1.10</C> dà <C>1.1</C>. Mettilo
              tra virgolette, <C>&quot;1.10&quot;</C>, per mantenere il testo.
            </Item>
            <Item>
              Viene usato lo schema core di YAML 1.2, quindi <C>yes</C>, <C>no</C>, <C>on</C> e{" "}
              <C>off</C> restano stringhe, e le date come <C>2024-01-01</C> restano stringhe invece
              di essere convertite in timestamp.
            </Item>
            <Item>
              <C>.inf</C> e <C>.nan</C> non hanno un equivalente in JSON e diventano <C>null</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Errori">
          <P>
            Gli errori di sintassi indicano la riga e la colonna, con le righe incriminate
            stampate sotto. Una chiave ripetuta nello stesso mapping è un errore, come richiede la
            specifica YAML: <C>a: 1</C> seguito da <C>a: 2</C> dà{" "}
            <C>Riga 2, colonna 1: duplicated mapping key</C>. Il campo JSON contiene un solo
            valore, quindi un file con più documenti separati da <C>---</C> dà{" "}
            <C>expected a single document in the stream, but found more</C>; il{" "}
            <ToolLink id="yaml-validator" locale="it">
              validatore YAML
            </ToolLink>{" "}
            legge questi file come un array.
          </P>
        </SubSection>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Entrambe le direzioni vengono eseguite nel tuo browser. Lo strumento non fa nessuna
          richiesta di rete con il tuo input e non lo salva, quindi i file di configurazione con
          hostname o impostazioni interne restano sul tuo dispositivo. In ogni caso, rimuovi i
          segreti come le API key da un file prima di incollarlo da qualsiasi parte su un computer
          condiviso.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Il{" "}
            <ToolLink id="json-formatter" locale="it">
              formattatore JSON
            </ToolLink>{" "}
            valida e formatta il lato JSON.
          </Item>
          <Item>
            Il{" "}
            <ToolLink id="yaml-validator" locale="it">
              validatore YAML
            </ToolLink>{" "}
            controlla un file YAML, compresi i file con più documenti.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="it">
              Da TOML a JSON
            </ToolLink>{" "}
            copre l&apos;altro formato di configurazione diffuso.
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="it">
              Da XML a JSON
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="csv-json" locale="it">
              da CSV a JSON
            </ToolLink>{" "}
            convertono dati da altri formati.
          </Item>
          <Item>
            Il{" "}
            <ToolLink id="text-comparer" locale="it">
              comparatore di testi
            </ToolLink>{" "}
            mostra cosa è cambiato tra due versioni di una configurazione.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto JSON in YAML?",
      answer:
        "Incolla il JSON nel campo JSON. Il campo YAML si riempie mentre scrivi, con indentazione di 2 spazi, gli oggetti come blocchi key: value e gli array come liste con trattino. Le stringhe che cambierebbero tipo, come \"1.0\" o \"yes\", vengono messe tra virgolette.",
    },
    {
      question: "Posso convertire YAML in JSON con questo strumento?",
      answer:
        "Sì. Scrivi o incolla lo YAML nel campo YAML, oppure premi Inverti per portarlo in alto. Lo strumento usa un parser YAML 1.2 completo, quindi liste di mapping, stile flow come [a, b], commenti, stringhe a blocchi | e >, anchor e merge key funzionano tutti. Chiavi duplicate ed errori di sintassi vengono segnalati con riga e colonna.",
    },
    {
      question: "Perché la mia stringa è tra virgolette nello YAML?",
      answer:
        "Senza virgolette un parser YAML la leggerebbe come un altro tipo o come sintassi YAML: \"1.0\" come numero, \"yes\" come booleano in YAML 1.1, \"2024-01-01\" come data, \"a: b\" come mapping annidato. Le virgolette la mantengono una stringa quando lo YAML viene riletto.",
    },
    {
      question: "YAML è un superset di JSON?",
      answer:
        "YAML 1.2 è stato progettato in modo che un JSON valido sia anche YAML valido, quindi la maggior parte dei parser YAML può leggere il JSON direttamente. Convertire in YAML a blocchi serve soprattutto alla leggibilità.",
    },
  ],
};
