import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Da JSON a CSV: trasforma un array JSON in una tabella",
  features: [
    "Converte un array JSON di oggetti in CSV separato da virgole",
    "Riga di intestazione costruita da ogni chiave trovata in qualsiasi oggetto",
    "Chiavi mancanti e valori null scritti come celle vuote",
    "I valori che contengono virgole, virgolette doppie o a capo vengono racchiusi tra virgolette e sottoposti a escape",
    "Array e oggetti annidati scritti come testo JSON, valori semplici in una colonna value",
    "Mostra il messaggio di errore del parser JSON per l'input non valido",
    "Copia il CSV con un clic",
  ],
  body: (
    <>
      <Section title="Converti un array JSON in CSV">
        <P>
          Incolla un array JSON di oggetti in <strong>Array JSON</strong> e premi{" "}
          <strong>Converti in CSV</strong>. Ogni oggetto diventa una riga e ogni chiave diventa
          una colonna. Il risultato compare in <strong>Output CSV</strong> con un pulsante di
          copia, pronto da incollare in un foglio di calcolo, in un&apos;importazione di database o
          in un ticket. <strong>Reimposta</strong> svuota entrambi i campi.
        </P>
        <P>
          La riga di intestazione è l&apos;unione delle chiavi di tutti gli oggetti, nell&apos;ordine
          in cui compaiono per la prima volta. Un oggetto a cui manca una chiave riceve una cella
          vuota in quella colonna, così i record con forme diverse restano comunque allineati:
        </P>
        <Pre label="Array JSON">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="Output CSV">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada non ha <C>field</C> e Alan non ha <C>languages</C>, quindi entrambe le righe finiscono
          con una cella vuota. Il valore <C>English, French</C> contiene una virgola, quindi viene
          racchiuso tra virgolette doppie per restare in una sola colonna.
        </P>
      </Section>

      <Section title="Come vengono scritti i valori">
        <P>
          L&apos;output segue le convenzioni CSV comuni descritte in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: i campi sono separati
          da virgole, un campo che contiene una virgola, una virgoletta doppia, un a capo o spazi
          a una delle estremità viene racchiuso tra virgolette doppie, e una virgoletta doppia
          all&apos;interno di un campo del genere viene raddoppiata. I nomi delle intestazioni
          seguono la stessa regola. Le righe sono separate da un singolo line feed.
        </P>
        <Table
          caption="Come appaiono i valori JSON nell'output CSV"
          head={["Valore JSON", "Cella CSV"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "Cella vuota"],
            ["Chiave assente nell'oggetto", "Cella vuota"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">Tra virgolette, con l&apos;a capo mantenuto all&apos;interno delle virgolette</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          Numeri e booleani vengono scritti come testo, quindi è il foglio di calcolo a decidere
          come leggerli quando importi il file. Le stringhe vengono scritte senza virgolette
          attorno, a meno che non ne abbiano bisogno.
        </P>
      </Section>

      <Section title="Errori e casi limite">
        <List>
          <Item>
            <strong>Non è un array.</strong> Un singolo oggetto come <C>{`{"name":"Ada"}`}</C>{" "}
            mostra <C>L&apos;input deve essere un array JSON</C>. Racchiudilo tra parentesi quadre
            per ottenere una tabella di una riga.
          </Item>
          <Item>
            <strong>Array vuoto.</strong> <C>[]</C> mostra <C>L&apos;array è vuoto</C>, perché non
            c&apos;è alcuna riga da cui costruire un&apos;intestazione.
          </Item>
          <Item>
            <strong>JSON non valido.</strong> Lo strumento mostra il messaggio del parser del
            browser. Per <C>{`[{"name": "Ada",}]`}</C> i browser basati su Chromium segnalano{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>.
            Se la causa non è evidente, passalo prima nel{" "}
            <ToolLink id="json-formatter" locale="it">
              formattatore JSON
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Oggetti e array annidati.</strong> Lo strumento non divide i dati annidati in
            colonne aggiuntive. Ogni valore annidato viene scritto nella sua cella come testo JSON
            compatto, quindi non si perde nulla e un programma può analizzarlo di nuovo. Per avere
            un campo annidato in una colonna a sé, estrailo prima con{" "}
            <ToolLink id="json-path" locale="it">
              la ricerca di percorsi JSON
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>A capo all&apos;interno dei valori.</strong> Una stringa con un a capo viene
            racchiusa tra virgolette, così l&apos;a capo resta all&apos;interno di una sola cella
            quando un foglio di calcolo o un parser CSV legge il file.
          </Item>
          <Item>
            <strong>Virgole nelle chiavi.</strong> I nomi delle intestazioni vengono racchiusi tra
            virgolette come i valori, quindi <C>{`[{"city, country":"London, UK"}]`}</C> dà
            l&apos;intestazione <C>&quot;city, country&quot;</C> e la riga{" "}
            <C>&quot;London, UK&quot;</C>.
          </Item>
          <Item>
            <strong>Array di valori semplici.</strong> Un array come <C>[1,2,3]</C> dà
            un&apos;unica colonna <C>value</C> con una riga per elemento. In un array misto come{" "}
            <C>{`[{"name":"Ada"},"Alan"]`}</C>, gli oggetti riempiono le proprie colonne e i valori
            semplici finiscono nella colonna <C>value</C>: <C>name,value</C>, poi <C>Ada,</C> e{" "}
            <C>,Alan</C>.
          </Item>
        </List>
        <Pre label="Valori annidati, virgolette e un a capo">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="Array di valori semplici">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="Aprire il CSV in un foglio di calcolo">
        <P>
          L&apos;output è sempre separato da virgole. Excel, nelle impostazioni locali che usano la
          virgola come separatore decimale, come gran parte dell&apos;Europa, si aspetta il punto e
          virgola quando apri direttamente un file <C>.csv</C>. In questo caso usa la finestra di
          importazione (Dati, Da testo/CSV) e scegli la virgola come delimitatore, oppure converti
          con{" "}
          <ToolLink id="csv-json" locale="it">
            Da CSV a JSON
          </ToolLink>
          , che può scrivere un output separato da punto e virgola o da tabulazione a partire
          dallo stesso JSON.
        </P>
        <P>
          Google Sheets e LibreOffice rilevano automaticamente la virgola quando incolli o importi
          il testo.
        </P>
      </Section>

      <Section title="Funziona nel tuo browser">
        <P>
          L&apos;analisi e la conversione avvengono nel tuo browser con <C>JSON.parse</C>{" "}
          integrato. Lo strumento non effettua richieste di rete con i tuoi dati e non li salva,
          quindi va bene per esportazioni che contengono record di clienti o campi interni, su un
          dispositivo di cui ti fidi.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="it">
              Da CSV a JSON
            </ToolLink>{" "}
            converte in entrambe le direzioni e ti permette di scegliere virgola, punto e virgola o
            tabulazione.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="it">
              Formattatore JSON
            </ToolLink>{" "}
            valida e formatta l&apos;input prima che tu lo converta.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="it">
              Da JSON a YAML
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="json-toon" locale="it">
              Da JSON a TOON
            </ToolLink>{" "}
            convertono gli stessi dati in altri formati di testo.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto un JSON in CSV?",
      answer:
        "Incolla un array JSON di oggetti nel campo Array JSON e premi Converti in CSV. Ogni oggetto diventa una riga e ogni chiave trovata in qualsiasi oggetto diventa una colonna. Copia il risultato da Output CSV.",
    },
    {
      question: "Perché lo strumento dice L'input deve essere un array JSON?",
      answer:
        "L'input è stato analizzato come JSON ma non è un array: di solito si tratta di un singolo oggetto. Racchiudilo tra parentesi quadre, ad esempio [{\"name\":\"Ada\"}], oppure estrai prima l'array da una risposta più ampia.",
    },
    {
      question: "Cosa succede agli oggetti e agli array annidati?",
      answer:
        "Vengono scritti come testo JSON compatto in una sola cella, ad esempio {\"x\":1}, tra virgolette e con le virgolette interne raddoppiate. Non si perde nulla, ma non vengono divisi in colonne separate; se ti servono campi annidati in colonne proprie, estraili prima.",
    },
    {
      question: "E se i miei oggetti hanno chiavi diverse?",
      answer:
        "L'intestazione contiene ogni chiave che compare in qualsiasi oggetto, nell'ordine della prima apparizione. Le righe a cui manca una chiave ricevono una cella vuota in quella colonna, e anche i valori null vengono scritti come celle vuote.",
    },
  ],
};
