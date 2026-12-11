import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertitore da JSON a TOON per i prompt degli LLM",
  features: [
    "Converte JSON in TOON mentre scrivi, seguendo la specifica TOON",
    "Array di oggetti con le stesse chiavi scritti come un'unica intestazione più righe di dati",
    "Riconverte qualsiasi documento TOON in JSON, con controlli su lunghezze e righe",
    "Mantiene l'ordine delle chiavi e conserva come stringhe i valori tra virgolette come \"007\"",
    "Pulsante Inverti per trasformare l'output in input e convertire nell'altra direzione",
  ],
  body: (
    <>
      <Section title="Converti JSON in TOON">
        <P>
          Incolla il JSON nel campo <strong>JSON</strong> e il campo <strong>TOON</strong> qui
          sotto si riempie mentre scrivi. Funziona anche al contrario: scrivi TOON nel campo
          inferiore e il JSON viene ricostruito, formattato con 2 spazi. Il pulsante rotondo{" "}
          <strong>Inverti</strong> cambia la direzione: il TOON passa in alto come input, e il
          JSON sotto di esso viene convertito di nuovo da quel TOON. Sotto i campi,{" "}
          <strong>Informazioni sul formato TOON</strong> riassume l&apos;idea alla base del formato.
        </P>
        <P>
          Il risparmio maggiore viene dagli array di oggetti che condividono tutti le stesse
          chiavi. Invece di ripetere ogni chiave in ogni oggetto, le chiavi vengono dichiarate una
          volta, seguite da una riga di valori per ogni oggetto:
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> è il numero di righe e <C>{`{id,name,role}`}</C> elenca i campi. Il JSON qui
          sopra occupa 84 caratteri anche minificato; la versione TOON ne occupa 50. I token non
          sono caratteri, ma per un modello linguistico le chiavi, le virgolette e le parentesi
          graffe ripetute del JSON costano token a ogni riga, ed è proprio ciò che TOON elimina.
        </P>
      </Section>

      <Section title="Che cos'è TOON">
        <P>
          TOON, Token-Oriented Object Notation, è una codifica testuale del modello dati JSON
          pensata per passare dati strutturati ai large language model. Combina
          un&apos;indentazione in stile YAML per gli oggetti con righe in stile CSV per gli array
          uniformi. Il formato è descritto nella{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">specifica TOON</Ext>, e
          questo strumento converte con la sua implementazione di riferimento,{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>, che segue la
          versione 4.4 della specifica.
        </P>
        <P>
          Il risparmio dipende dalla forma dei dati. I lunghi array di record piatti con le stesse
          chiavi si riducono di più. Gli oggetti profondamente annidati o gli array in cui ogni
          elemento ha chiavi diverse guadagnano poco, e per questi un semplice JSON minificato può
          essere altrettanto compatto.
        </P>
      </Section>

      <Section title="Come il JSON diventa TOON">
        <P>
          La forma di ogni valore deriva dalla sua struttura, come richiede la specifica. Le chiavi
          mantengono l&apos;ordine che hanno nel JSON, e le colonne della tabella seguono
          l&apos;ordine delle chiavi del primo oggetto:
        </P>
        <Pre label="Array di primo livello">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="Strutture JSON e il TOON scritto da questo strumento"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: poi - a: 1 e - b: 2`}</C>],
          ]}
        />
        <P>
          Gli oggetti annidati sono indentati di 2 spazi, come in YAML. Un array i cui oggetti
          hanno chiavi diverse diventa una lista con un elemento <C>- </C> per ogni elemento, con il
          primo campo sulla riga del trattino:
        </P>
        <Pre label="Oggetti con chiavi diverse">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          Altre due forme di tabella fanno risparmiare spazio sui record strutturati. Quando una
          colonna contiene oggetti che hanno tutti le stesse chiavi, quelle chiavi vanno
          nell&apos;intestazione e la riga resta piatta. Un oggetto i cui valori sono oggetti
          uniformi diventa una tabella con chiave, segnalata dai due punti in <C>[2:]</C>, con la
          chiave della voce all&apos;inizio di ogni riga:
        </P>
        <Pre label="Campi annidati e righe con chiave">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            Le stringhe vengono messe tra virgolette solo quando altrimenti verrebbero lette come
            qualcos&apos;altro: stringhe vuote, stringhe che sembrano un numero, <C>true</C>,{" "}
            <C>false</C> o <C>null</C>, stringhe con una virgola, due punti, virgolette, parentesi
            quadre o graffe, e stringhe che iniziano con <C>-</C> o <C>#</C>. Così{" "}
            <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C> dà le righe{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> e <C>&quot;008&quot;,&quot;&quot;</C>, e{" "}
            <C>{`{"flag":"true"}`}</C> dà <C>flag: &quot;true&quot;</C>.
          </Item>
          <Item>
            Un oggetto JSON vuoto dà un documento TOON vuoto, come richiede la specifica.
          </Item>
        </List>
      </Section>

      <Section title="Riconvertire il TOON in JSON">
        <P>
          Il campo TOON legge qualsiasi documento TOON: righe chiave-valore come{" "}
          <C>name: Ada</C>, oggetti annidati, array inline, liste ed entrambe le forme di tabella.
          I numeri senza virgolette, <C>true</C>, <C>false</C> e <C>null</C> diventano i
          rispettivi tipi JSON; tutto il resto resta una stringa.
        </P>
        <Pre label="Da TOON a JSON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            I valori tra virgolette restano stringhe, e così anche i numeri con uno zero iniziale:
            le righe <C>&quot;007&quot;,&quot;a, b&quot;</C> e <C>008,</C> danno{" "}
            <C>{`{"id": "007", "note": "a, b"}`}</C> e <C>{`{"id": "008", "note": ""}`}</C>.
          </Item>
          <Item>
            Il lettore è rigoroso, come la specifica richiede per impostazione predefinita. Le righe
            si basano su un&apos;indentazione di 2 spazi, e le lunghezze dichiarate e la larghezza
            delle righe vengono verificate.
          </Item>
        </List>
        <Table
          caption="Input TOON che non va a buon fine e il messaggio che produce"
          head={["Input", "Messaggio"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: con 2 righe</C>,
              <C key="m">Analisi del TOON non riuscita: Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">1,Ada,x sotto users[2]{"{id,name}"}:</C>,
              <C key="m">Analisi del TOON non riuscita: Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada poi name: Bob</C>,
              <C key="m">Analisi del TOON non riuscita: Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          La conversione avviene nel tuo browser e non effettua richieste di rete, quindi i dati
          che stai preparando per un prompt non vengono inviati da nessuna parte finché non li
          incolli tu stesso in un modello.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="it">
              Formattatore JSON
            </ToolLink>{" "}
            valida e minifica il JSON, il riferimento con cui confrontare TOON.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="it">
              Da CSV a JSON
            </ToolLink>{" "}
            trasforma le esportazioni dei fogli di calcolo negli array di oggetti che TOON comprime
            meglio.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="it">
              Da JSON a YAML
            </ToolLink>{" "}
            è l&apos;alternativa basata sull&apos;indentazione per i dati annidati.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="it">
              Analizzatore di testo
            </ToolLink>{" "}
            conta caratteri e parole nel risultato.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Che cos'è TOON?",
      answer:
        "TOON, Token-Oriented Object Notation, è una codifica testuale compatta dei dati JSON per i prompt dei modelli linguistici. Scrive gli array di oggetti con le stesse chiavi come un'unica intestazione che elenca i campi, ad esempio users[2]{id,name,role}:, seguita da una riga separata da virgole per ogni oggetto.",
    },
    {
      question: "Quanto è più piccolo TOON rispetto a JSON?",
      answer:
        "Dipende dai dati. I grandi array di oggetti piatti con chiavi identiche si riducono di più, perché le chiavi vengono scritte una sola volta. Nell'esempio di questa pagina, 84 caratteri di JSON minificato diventano 50 caratteri di TOON. I dati annidati o irregolari fanno risparmiare molto meno.",
    },
    {
      question: "Posso riconvertire il TOON in JSON?",
      answer:
        "Sì. Scrivi o incolla il TOON nel campo TOON e il JSON compare sopra di esso. Il lettore segue la specifica TOON in modalità rigorosa, quindi un numero di righe sbagliato, una riga con troppe celle o una chiave ripetuta mostrano un errore con il numero di riga.",
    },
    {
      question: "L'output è compatibile con altri parser TOON?",
      answer:
        "Sì. Lo strumento usa l'implementazione di riferimento della specifica TOON, versione 4.4, quindi l'output usa la forma standard dell'intestazione, mantiene l'ordine delle chiavi e scrive inline gli array di valori semplici, ad esempio tags[2]: math,poetry.",
    },
  ],
};
