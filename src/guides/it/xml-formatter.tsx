import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "Formattatore XML: formatta e controlla l'XML online",
  features: [
    "Indenta l'XML con 2 spazi per livello",
    "Controllo della buona formazione con il parser XML del browser",
    "Messaggio di errore del parser al posto dell'output per l'XML malformato",
    "Testo, sezioni CDATA, commenti e contenuto misto mantenuti esattamente come sono scritti",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Formatta XML online">
        <P>
          Incolla l&apos;XML in <strong>Input XML</strong> e premi <strong>Formatta XML</strong>.
          Se il documento è ben formato, il riquadro <strong>XML formattato</strong> lo mostra
          indentato con 2 spazi per livello, pronto da copiare. Se non lo è, al posto
          dell&apos;output ottieni il messaggio di errore del parser XML del tuo browser, così un
          documento rotto non viene mai «corretto» di nascosto.
        </P>
        <P>
          Il formattatore modifica solo gli spazi bianchi tra i tag. Ogni elemento che contiene
          solo elementi figli viene spezzato su righe indentate. Un elemento che contiene testo,
          una sezione CDATA o nulla viene copiato esattamente come è scritto, su una sola riga, il
          che mantiene intatto anche il contenuto misto come{" "}
          <C>{"<p>Hello <b>world</b>, again.</p>"}</C>. Commenti, istruzioni di elaborazione, la
          dichiarazione XML e il DOCTYPE vengono copiati alla lettera, gli attributi mantengono
          ordine e virgolette, e le entità come <C>&amp;amp;</C> non vengono decodificate.
        </P>
      </Section>

      <Section title="Come formattare l'XML">
        <List ordered>
          <Item>Incolla il tuo XML, minificato o indentato male, in Input XML.</Item>
          <Item>Premi <strong>Formatta XML</strong>.</Item>
          <Item>
            Copia il risultato da XML formattato, oppure leggi l&apos;errore e correggi il punto che
            indica. <strong>Reimposta</strong> svuota entrambi i riquadri.
          </Item>
        </List>
        <P>Una richiesta SOAP su una sola riga, prima e dopo:</P>
        <Pre label="Input">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="XML formattato">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="XML ben formato e XML valido">
        <P>
          Questi due termini hanno significati diversi nella{" "}
          <Ext href="https://www.w3.org/TR/xml/">specifica XML</Ext>, e questo strumento controlla
          solo il primo.
        </P>
        <SubSection title="Cosa significa «ben formato»">
          <P>
            Un documento ben formato segue le regole di sintassi XML: esattamente un elemento
            radice, ogni tag di apertura chiuso da un tag di chiusura corrispondente nell&apos;ordine
            giusto (oppure scritto come tag vuoto come <C>{"<item/>"}</C>), valori degli attributi
            tra virgolette, nessun attributo ripetuto sullo stesso tag, e <C>&amp;</C> e{" "}
            <C>&lt;</C> con escape nel testo. Lo strumento lo verifica con il <C>DOMParser</C>{" "}
            integrato nel browser prima di formattare.
          </P>
        </SubSection>
        <SubSection title="Cosa aggiunge la validazione con schema (XSD/DTD)">
          <P>
            Un documento valido è ben formato e corrisponde anche a uno schema, un XSD o un DTD,
            che definisce quali elementi e attributi possono comparire, in quale ordine e con quali
            tipi di dato. Questo strumento non valida rispetto a un XSD o a un DTD: un{" "}
            <C>{"<price>cheap</price>"}</C> ben formato passa anche se il tuo schema richiede un
            decimale. Per questo passaggio usa un validatore che supporti gli schemi, come{" "}
            <C>xmllint --schema</C> o il tuo IDE.
          </P>
        </SubSection>
      </Section>

      <Section title="Errori XML comuni e come correggerli">
        <P>
          Il testo dell&apos;errore proviene dal parser XML del tuo browser, quindi la formulazione
          cambia da un browser all&apos;altro. Un tag non corrispondente, per esempio, viene
          segnalato come «mismatched tag» in alcuni browser e come «opening and ending tag
          mismatch» in altri, mentre «not well-formed» è un messaggio generico per un carattere
          che il parser non può accettare in quel punto, spesso un <C>&amp;</C> o un <C>&lt;</C>{" "}
          senza escape. La maggior parte dei messaggi include una riga e una colonna; guarda lì e
          appena prima.
        </P>
        <Table
          caption="Errori XML comuni, la loro causa e la correzione"
          head={["Errore", "Esempio", "Correzione"]}
          rows={[
            [
              "Tag non corrispondente o non chiuso",
              <C key="e">{"<a><b></a>"}</C>,
              "Chiudi gli elementi interni prima di quelli esterni, nell'ordine inverso di apertura",
            ],
            [
              "E commerciale senza escape",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                Scrivi <C>&amp;amp;</C>
              </>,
            ],
            [
              "Segno di minore senza escape",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                Scrivi <C>&amp;lt;</C> o racchiudi il testo in una sezione CDATA
              </>,
            ],
            [
              "Entità HTML",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML predefinisce solo 5 entità; usa un riferimento numerico come{" "}
                <C>&amp;#160;</C>
              </>,
            ],
            [
              "Manca un'unica radice",
              <C key="e">{"<a/><b/>"}</C>,
              "Racchiudi tutto in un unico elemento radice",
            ],
            [
              "Attributo senza virgolette",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                Metti ogni valore tra virgolette: <C>{'x="1"'}</C>
              </>,
            ],
            [
              "Attributo duplicato",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "Tienine solo uno",
            ],
            [
              "Testo prima della dichiarazione XML",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "La dichiarazione deve essere in assoluto la prima cosa; elimina qualsiasi spazio o riga che la precede",
            ],
          ]}
        />
      </Section>

      <Section title="Esempi">
        <P>
          Ogni input qui sotto è su una sola riga; l&apos;output è esattamente ciò che restituisce
          Formatta XML.
        </P>
        <Pre label="Documento XML semplice">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="XML con attributi">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="Struttura annidata">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>Un item RSS. L&apos;HTML all&apos;interno della sezione CDATA resta intatto:</P>
        <Pre label="Item RSS">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>Un file di build in stile Maven. Il commento ottiene una propria riga indentata:</P>
        <Pre label="pom.xml di Maven">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="Convertire XML in JSON o YAML">
        <P>
          Una volta che l&apos;XML è ben formato, puoi{" "}
          <ToolLink id="xml-json" locale="it">convertire l&apos;XML in JSON</ToolLink>, poi
          trasformare quel JSON in YAML con{" "}
          <ToolLink id="json-yaml" locale="it">Da JSON a YAML</ToolLink>. Se lavori direttamente
          con JSON, il <ToolLink id="json-formatter" locale="it">formattatore JSON</ToolLink> lo
          formatta e lo valida allo stesso modo. Per vedere cosa è cambiato tra due versioni di un
          file, formattale entrambe e{" "}
          <ToolLink id="diff-viewer" locale="it">confronta due file XML riga per riga</ToolLink>:
          con la stessa indentazione da entrambi i lati, compaiono solo le modifiche reali.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Parsing e formattazione avvengono nel tuo browser con il <C>DOMParser</C> integrato e
          semplice JavaScript. Lo strumento non fa nessuna richiesta di rete con il tuo XML e non
          lo memorizza, quindi va bene per configurazioni, payload SOAP o file di build che
          contengono hostname interni, purché ti fidi del dispositivo che stai usando.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come formatto l'XML online?",
      answer:
        "Incolla il tuo XML in Input XML e premi Formatta XML. Se è ben formato, il riquadro XML formattato lo mostra con un'indentazione di 2 spazi e un pulsante di copia; se non lo è, vedi il messaggio di errore del parser.",
    },
    {
      question: "Questo formattatore XML valida rispetto a un XSD?",
      answer:
        "No. Controlla che l'XML sia ben formato usando il parser XML del browser, ma non lo valida rispetto a uno schema XSD o DTD. Per questo usa un validatore che supporti gli schemi, come xmllint o il tuo IDE.",
    },
    {
      question: "Qual è la differenza tra XML ben formato e XML valido?",
      answer:
        "L'XML ben formato segue le regole di sintassi: una sola radice, tag corrispondenti e correttamente annidati, attributi tra virgolette e caratteri speciali con escape. L'XML valido è ben formato e corrisponde anche a uno schema (XSD o DTD) che definisce gli elementi, gli attributi e i tipi consentiti.",
    },
    {
      question: "Perché ottengo errori 'mismatched tag' o 'not well-formed'?",
      answer:
        "Un mismatched tag significa che un tag di chiusura non corrisponde all'ultimo elemento aperto, di solito perché i tag sono chiusi nell'ordine sbagliato o ne manca uno. Not well-formed indica di solito un carattere che il parser non può accettare in quel punto, il più delle volte un & o un < senza escape nel testo; scrivi invece &amp; e &lt;.",
    },
    {
      question: "Il mio XML viene caricato da qualche parte?",
      answer:
        "No. L'XML viene analizzato e formattato dal tuo browser. Lo strumento non lo invia a un server e non lo memorizza.",
    },
    {
      question: "Come converto XML in JSON?",
      answer:
        "Prima formatta e controlla l'XML qui, poi incollalo nel convertitore Da XML a JSON. Dal JSON puoi proseguire verso YAML con lo strumento Da JSON a YAML.",
    },
  ],
};
