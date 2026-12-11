import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertitore da CSV a JSON, e da JSON di nuovo a CSV",
  features: [
    "Converti il CSV in un array JSON di oggetti mentre scrivi",
    "Converti un array JSON di oggetti di nuovo in CSV",
    "Delimitatore virgola, punto e virgola o tabulazione",
    "Prima riga come intestazioni, oppure nomi generati column1, column2",
    "Campi tra virgolette con delimitatori, virgolette raddoppiate e a capo",
    "Pulsante per invertire la direzione",
  ],
  body: (
    <>
      <Section title="Converti CSV in JSON">
        <P>
          Incolla il CSV nel campo <strong>CSV</strong> e nel campo <strong>JSON</strong> compare
          un array JSON mentre scrivi, un oggetto per riga, formattato con 2 spazi. Se modifichi il
          campo JSON, la conversione va nell&apos;altro senso. Sopra i campi ci sono due gruppi di
          opzioni:
        </P>
        <List>
          <Item>
            <strong>Delimitatore</strong>: <strong>Virgola (,)</strong>,{" "}
            <strong>Punto e virgola (;)</strong> o <strong>Tab</strong>. Vale per entrambe le
            direzioni.
          </Item>
          <Item>
            <strong>Prima riga</strong>: <strong>Contiene intestazioni</strong> usa la prima riga
            come nomi delle proprietà; <strong>Nessuna intestazione</strong> la tratta come dati e
            chiama le colonne <C>column1</C>, <C>column2</C> e così via.
          </Item>
        </List>
        <P>
          Cambiare un&apos;opzione rifà la conversione a partire dal campo che hai modificato per
          ultimo. Il pulsante rotondo <strong>Inverti</strong> scambia la direzione: il campo che
          stava sotto passa sopra come sorgente e viene convertito di nuovo, quindi il campo sotto
          corrisponde sempre a quello sopra. Invertendo <C>{`name,note`}</C> e{" "}
          <C>{`Ada," hi, there "`}</C> l&apos;array JSON va in alto e sotto vengono riscritte le
          stesse due righe CSV.
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="Regole delle virgolette nel CSV">
        <P>
          Il CSV non ha uno standard rigido, ma la maggior parte degli strumenti segue{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: un campo che contiene
          il delimitatore o una virgoletta doppia viene racchiuso tra virgolette doppie, e una
          virgoletta al suo interno viene scritta due volte. Il convertitore legge e scrive i campi
          in questo modo, come mostra l&apos;esempio qui sopra: <C>&quot;Turing, Alan&quot;</C>{" "}
          resta un unico valore e <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> diventa{" "}
          <C>says &quot;hi&quot;</C>.
        </P>
        <P>
          L&apos;opzione punto e virgola serve per i file esportati dai fogli di calcolo nelle
          lingue che usano la virgola come separatore decimale. Con{" "}
          <strong>Punto e virgola (;)</strong> selezionato, le virgole decimali restano dentro i
          loro valori:
        </P>
        <Pre label="Punto e virgola (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="Casi limite">
        <Table
          caption="Come il convertitore gestisce i CSV insoliti"
          head={["Input", "Risultato"]}
          rows={[
            ["Ogni valore", <span key="s">Una stringa, numeri compresi: <C>&quot;1815&quot;</C></span>],
            ["Spazi attorno a un valore senza virgolette", "Rimossi"],
            ["Spazi dentro un valore tra virgolette", <span key="q">Mantenuti: <C>&quot; Ada &quot;</C> resta <C>&quot; Ada &quot;</C></span>],
            ["Riga con meno celle dell'intestazione", <span key="f">Le celle mancanti diventano <C>&quot;&quot;</C></span>],
            ["Riga con più celle dell'intestazione", <span key="m">Mantenute sotto <C>column3</C>, <C>column4</C> e così via, in base alla loro posizione</span>],
            ["A capo dentro un campo tra virgolette", "Mantenuto dentro il valore"],
            ["Righe vuote e fine riga Windows (CRLF)", "Le righe vuote vengono saltate, CRLF funziona come LF"],
            ["Una virgoletta che non viene mai chiusa", <C key="u">Virgolette non chiuse: il campo tra virgolette che inizia alla riga 2 non termina mai</C>],
            ["Input vuoto o di soli spazi", <C key="e">L&apos;input CSV è vuoto</C>],
          ]}
        />
        <P>
          Gli a capo contano nelle esportazioni con colonne di testo libero, come commenti o
          indirizzi. Un campo tra virgolette può estendersi su più righe e dare comunque un solo
          valore:
        </P>
        <Pre label="A capo tra virgolette">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          Le celle oltre l&apos;intestazione non vengono scartate. La riga <C>1,2,3</C> sotto
          l&apos;intestazione <C>a,b</C> dà <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>, così
          una riga con un delimitatore senza virgolette salta all&apos;occhio invece di perdere dati
          in silenzio. Se una virgoletta apre un campo e non si chiude mai, il convertitore si
          ferma indicando la riga in cui è iniziata la virgoletta, invece di leggere il resto del
          file come un unico valore.
        </P>
      </Section>

      <Section title="Converti JSON in CSV">
        <P>
          Incolla un array JSON di oggetti nel campo JSON. La riga di intestazione elenca ogni
          chiave trovata in qualsiasi oggetto, nell&apos;ordine in cui compare per la prima volta,
          e gli oggetti privi di una chiave ricevono una cella vuota. I valori che contengono il
          delimitatore, una virgoletta doppia, un a capo o spazi a una delle estremità vengono
          messi tra virgolette, così rileggendo il CSV si ottengono le stesse stringhe.
        </P>
        <Pre label="Da JSON a CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          Array e oggetti annidati vengono scritti come testo JSON compatto in una sola cella,
          quindi non si perde nessun dato; rileggendo quel CSV si ottiene il testo JSON come
          stringa. Gli elementi di un array che non sono oggetti, come{" "}
          <C>[1,&quot;two&quot;,null]</C>, finiscono in una colonna <C>value</C> con una riga
          ciascuno, e un valore vuoto in un file a colonna singola viene scritto come{" "}
          <C>&quot;&quot;</C> perché la riga non venga scambiata per una riga vuota. Con{" "}
          <strong>Tab</strong> selezionato, <C>{`[{"name":"Ada","born":1815}]`}</C> dà
          un&apos;intestazione separata da tabulazioni <C>name</C>, <C>born</C> e la riga{" "}
          <C>Ada</C>, <C>1815</C>, che si incolla direttamente nelle celle di un foglio di calcolo.
        </P>
        <P>
          Un valore JSON che non è un array mostra <C>Il JSON deve essere un array di oggetti</C>,
          un array vuoto mostra <C>L&apos;array JSON è vuoto</C>, e un JSON non valido mostra il
          messaggio del parser del browser.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          L&apos;analisi e la conversione avvengono nel tuo browser. Lo strumento non carica né
          salva i dati, quindi è adatto a esportazioni con dati dei clienti o cifre interne, su un
          dispositivo di cui ti fidi.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="it">Da JSON a CSV</ToolLink> è un convertitore a
            senso unico con un pulsante Converti e output separato da virgole.
          </Item>
          <Item>
            Il <ToolLink id="json-formatter" locale="it">formattatore JSON</ToolLink> convalida il
            JSON prima che tu lo converta, e{" "}
            <ToolLink id="json-path" locale="it">JSON path</ToolLink> estrae l&apos;array da una
            risposta più grande.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="it">Da JSON a YAML</ToolLink> e{" "}
            <ToolLink id="json-toon" locale="it">Da JSON a TOON</ToolLink> scrivono gli stessi
            record in altri formati.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="it">Rimuovi duplicati</ToolLink> e{" "}
            <ToolLink id="line-sorter" locale="it">ordinatore di righe</ToolLink> ripuliscono una
            colonna di valori.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come si converte un CSV in JSON?",
      answer:
        "Incolla il CSV nel campo CSV. Con Contiene intestazioni selezionato, la prima riga fornisce i nomi delle proprietà e ogni riga successiva diventa un oggetto in un array JSON. Scegli Punto e virgola (;) o Tab se il tuo file usa un altro delimitatore.",
    },
    {
      question: "Perché nell'output JSON i numeri sono stringhe?",
      answer:
        "Il CSV non ha tipi di dato, quindi il convertitore mantiene ogni valore come stringa, per esempio \"1815\". Converti in numeri i campi che ti servono nel tuo codice.",
    },
    {
      question: "E se il mio CSV non ha una riga di intestazione?",
      answer:
        "Seleziona Nessuna intestazione. La prima riga viene allora trattata come dati e le proprietà si chiamano column1, column2 e così via, fino alla riga più larga.",
    },
    {
      question: "Il convertitore gestisce virgole e virgolette dentro i valori?",
      answer:
        "Sì. Un valore racchiuso tra virgolette doppie può contenere il delimitatore, e due virgolette doppie al suo interno valgono una. Un valore tra virgolette può anche estendersi su più righe e restare comunque un unico valore.",
    },
    {
      question: "Posso convertire anche JSON in CSV qui?",
      answer:
        "Sì. Incolla un array JSON di oggetti nel campo JSON. L'intestazione elenca ogni chiave di qualsiasi oggetto, i valori mancanti restano vuoti, array e oggetti annidati vengono scritti come testo JSON, e viene usato il delimitatore selezionato. Inverti mette il campo JSON in alto.",
    },
  ],
};
