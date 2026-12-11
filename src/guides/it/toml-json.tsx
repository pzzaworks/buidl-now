import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertitore da TOML a JSON, e da JSON di nuovo a TOML",
  features: [
    "Da TOML a JSON mentre scrivi, con indentazione di 2 spazi",
    "Da JSON a TOML mentre scrivi, con tabelle e array di tabelle",
    "Parsing TOML 1.0, inclusi array di tipi misti, orari locali e interi a 64 bit",
    "Errori del parser che citano la riga problematica con un accento circonflesso sotto il problema",
    "Pulsante Inverti per scambiare il contenuto dei due campi",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Converti TOML e JSON in entrambe le direzioni">
        <P>
          Incolla il TOML nel campo <strong>TOML</strong> e il campo <strong>JSON</strong> qui
          sotto si riempie mentre scrivi, con un&apos;indentazione di 2 spazi. Funziona anche al
          contrario: modifica il JSON e il TOML viene riscritto. Il pulsante rotondo{" "}
          <strong>Inverti</strong> scambia i due testi senza convertirli. Quando il testo che stai
          scrivendo non è analizzabile, l&apos;errore compare tra i due campi e l&apos;altro lato
          mantiene il suo ultimo risultato valido.
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          Ogni intestazione <C>[table]</C> diventa un oggetto JSON annidato e anche le tabelle
          inline come <C>{"{ version = \"1.0\" }"}</C> diventano oggetti. Un array di tabelle,
          scritto come intestazioni <C>[[servers]]</C> ripetute, diventa un array JSON di oggetti.
        </P>
      </Section>

      <Section title="Da JSON a TOML">
        <P>
          Prima vengono i valori semplici, poi una <C>[section]</C> per ogni oggetto annidato, e
          gli array di oggetti diventano blocchi <C>[[array]]</C>:
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          I numeri vengono scritti come semplici cifre, quindi <C>8080</C> resta <C>8080</C>. TOML
          non ha null, quindi un <C>null</C> in qualsiasi punto del JSON interrompe la conversione
          con un messaggio che lo indica, per esempio{" "}
          <C>TOML non ha un valore null. Rimuovi servers[0].ip o assegnagli un valore.</C>{" "}
          Rimuovi la chiave o assegnale un valore, come una stringa vuota.
        </P>
      </Section>

      <Section title="Come i tipi TOML corrispondono a JSON">
        <P>
          TOML ha più tipi di JSON, quindi alcuni valori cambiano forma durante la conversione. Il
          parser è <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>, che
          implementa <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>, compresi gli array che
          mescolano tipi diversi come <C>{`a = [1, "x"]`}</C>.
        </P>
        <Table
          caption="Valori TOML e il JSON prodotto da questo strumento"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          Date e orari diventano stringhe che mantengono la loro forma originale: una data-ora con
          offset mantiene il suo offset, e data-ora locali, date e orari restano locali, con
          l&apos;aggiunta dei millisecondi. <C>inf</C> e <C>nan</C> non hanno una forma JSON e
          diventano <C>null</C>.
        </P>
        <P>
          Gli interi TOML sono a 64 bit, quindi valori come <C>-9223372036854775808</C> vengono
          scritti nel JSON con tutte le cifre. Molti lettori JSON, incluso <C>JSON.parse</C> di
          JavaScript, arrotondano gli interi superiori a 2^53, quindi leggi questi valori con un
          parser che conserva i grandi interi oppure trattali come testo.
        </P>
      </Section>

      <Section title="Errori e casi limite">
        <P>
          Gli errori TOML indicano prima il problema, poi citano le righe circostanti con i loro
          numeri di riga e un accento circonflesso sotto la colonna:
        </P>
        <Pre label="Errore TOML">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          Definire due volte la stessa chiave, come in <C>a = 1</C> seguito da <C>a = 2</C>, dà{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>.
        </P>
        <List>
          <Item>
            <strong>Livello superiore.</strong> Un documento TOML è sempre una tabella, quindi il
            JSON deve essere un oggetto. <C>[1,2]</C> dà{" "}
            <C>Un documento TOML è una tabella, quindi il JSON deve essere un oggetto.</C>
          </Item>
          <Item>
            <strong>Float che sembrano interi.</strong> <C>{`{"n":1.0}`}</C> diventa <C>n = 1</C>,
            un intero, perché JSON non conserva la differenza tra 1.0 e 1.
          </Item>
          <Item>
            <strong>Chiavi puntate.</strong> <C>a.b.c = 1</C> si espande in oggetti annidati:{" "}
            <C>{`{"a": {"b": {"c": 1}}}`}</C>.
          </Item>
        </List>
        <P>
          Un JSON non valido mostra il messaggio del parser del browser, per esempio{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>. Il{" "}
          <ToolLink id="json-formatter" locale="it">formattatore JSON</ToolLink> aiuta a trovare
          il punto esatto.
        </P>
      </Section>

      <Section title="Dove si trova TOML">
        <P>
          <C>Cargo.toml</C> di Rust, <C>pyproject.toml</C> di Python, <C>foundry.toml</C> di
          Foundry e le configurazioni di Hugo e Netlify sono tutti in TOML. Convertirne uno in JSON
          è un modo rapido per vederne la struttura reale, verificare in cosa si espande una chiave
          puntata come <C>a.b.c = 1</C> o passare i valori a uno script che legge solo JSON. Per le
          configurazioni YAML, usa <ToolLink id="json-yaml" locale="it">Da JSON a YAML</ToolLink>{" "}
          o controlla la sintassi con il{" "}
          <ToolLink id="yaml-validator" locale="it">validatore YAML</ToolLink>.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Parsing e conversione avvengono nel tuo browser. Lo strumento non invia nulla in rete e
          non conserva nulla, quindi i file di configurazione con hostname o chiavi restano sul tuo
          dispositivo. Rimuovi i segreti reali da una configurazione prima di incollarla in un
          posto che non controlli.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto TOML in JSON?",
      answer:
        "Incolla il TOML nel campo TOML. Il JSON compare qui sotto mentre scrivi, con le tabelle come oggetti annidati e gli array di tabelle come array di oggetti.",
    },
    {
      question: "Quale versione di TOML supporta il convertitore?",
      answer:
        "TOML 1.0. Vengono letti gli array che mescolano tipi diversi come [1, \"x\"], gli orari locali come 07:32:00 e gli interi a 64 bit, e gli interi superiori a 2^53 mantengono tutte le cifre nel JSON.",
    },
    {
      question: "Cosa succede ai valori null quando converto JSON in TOML?",
      answer:
        "TOML non ha null, quindi la conversione si interrompe con un messaggio che indica il primo null, come servers[0].ip. Rimuovi quella chiave o assegnale un valore, e il TOML compare.",
    },
    {
      question: "Come vengono convertite in JSON le date TOML?",
      answer:
        "Diventano stringhe che mantengono la loro forma originale. Una data-ora con offset come 1979-05-27T00:32:00-07:00 dà 1979-05-27T00:32:00.000-07:00, e una data semplice resta 1979-05-27.",
    },
    {
      question: "Il mio file di configurazione viene inviato a un server?",
      answer: "No. La conversione avviene nel tuo browser, e lo strumento non carica né memorizza il tuo input.",
    },
  ],
};
