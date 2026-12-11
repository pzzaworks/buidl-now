import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertitore da XML a JSON, e da JSON di nuovo a XML",
  features: [
    "Converte XML in JSON mentre scrivi, usando il parser XML del browser",
    "Attributi mappati su un oggetto @attributes, testo accanto ad attributi o elementi figli su #text",
    "Elementi figli ripetuti raggruppati in array",
    "Converte il JSON di nuovo in XML indentato e con escape",
    "Mostra il report del parser per l'XML malformato",
    "Pulsante Inverti per invertire la direzione",
  ],
  body: (
    <>
      <Section title="Converti XML in JSON">
        <P>
          Incolla l&apos;XML nel campo <strong>XML</strong> e il campo <strong>JSON</strong> qui
          sotto si riempie mentre scrivi, formattato con 2 spazi. Funziona anche al contrario:
          modifica il JSON e l&apos;XML viene ricostruito. Il pulsante rotondo{" "}
          <strong>Inverti</strong> tra i due campi inverte la direzione: il campo che era sotto
          passa sopra come sorgente e viene convertito di nuovo, quindi il campo inferiore
          corrisponde sempre a quello superiore.
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="Come l'XML viene mappato su JSON">
        <P>
          XML e JSON non hanno lo stesso modello di dati: XML ha attributi, testo misto ed
          elementi ordinati con nomi ripetuti, mentre JSON ha oggetti, array e valori tipizzati.
          Non esiste un&apos;unica mappatura standard tra i due. Questo strumento usa le regole
          seguenti:
        </P>
        <Table
          caption="Regole di mappatura da XML a JSON"
          head={["XML", "JSON"]}
          rows={[
            ["Elemento radice", "Un oggetto con una sola chiave, il nome della radice"],
            ["Elemento con solo testo", <span key="t">Una stringa: <C>{`"title": "Dune"`}</C></span>],
            ["Elemento vuoto", <span key="e">Una stringa vuota: <C>{`<b/>`}</C> dà <C>{`"b": ""`}</C></span>],
            ["Attributi", <span key="a">Un oggetto <C>@attributes</C> di stringhe</span>],
            ["Testo in un elemento che ha attributi o elementi figli", <span key="x">Una chiave <C>#text</C></span>],
            ["Elemento figlio che compare una volta", "Una chiave che contiene il suo valore"],
            ["Elemento figlio che si ripete", "Una chiave che contiene un array di valori"],
          ]}
        />
        <Pre label="Testo accanto agli attributi">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          Ogni valore è una stringa, compresi i numeri come <C>&quot;9.99&quot;</C> e{" "}
          <C>&quot;42&quot;</C>, perché XML non ha un tipo numerico. Convertili nel tuo codice se
          ti servono numeri.
        </P>
      </Section>

      <Section title="Casi limite a cui fare attenzione">
        <List>
          <Item>
            <strong>Uno o più elementi.</strong> Un figlio che compare una volta è un valore, lo
            stesso figlio che compare due volte è un array. Il codice che legge il JSON dovrebbe
            accettare entrambi i casi, altrimenti un feed con un solo <C>&lt;tag&gt;</C> lo farà
            fallire.
          </Item>
          <Item>
            <strong>Contenuto misto.</strong> Il testo tra gli elementi figli finisce sotto{" "}
            <C>#text</C>, con ogni pezzo rifilato e unito con uno spazio:{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C> diventa{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>. La posizione del testo rispetto
            agli elementi figli non viene mantenuta, quindi questa mappatura è più adatta
            all&apos;XML di dati che a documenti come XHTML.
          </Item>
          <Item>
            <strong>Commenti e CDATA.</strong> I commenti vengono ignorati. Il contenuto CDATA
            viene mantenuto come testo semplice: <C>{`<a><![CDATA[x < y]]></a>`}</C> dà{" "}
            <C>{`"a": "x < y"`}</C>.
          </Item>
          <Item>
            <strong>Spazi bianchi.</strong> Il testo viene rifilato a entrambe le estremità.
          </Item>
          <Item>
            <strong>Namespace.</strong> I nomi con prefisso come <C>soap:Body</C> vengono
            mantenuti come sono scritti, e le dichiarazioni <C>xmlns</C> compaiono come attributi
            normali.
          </Item>
          <Item>
            <strong>XML malformato.</strong> Il messaggio inizia con <C>XML non valido:</C> seguito
            dal report del browser, che indica il problema, come un tag non chiuso. La formulazione
            cambia tra Chrome, Firefox e Safari.
          </Item>
        </List>
        <P>
          Il parser è il{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>{" "}
          del browser in modalità XML, che impone la buona formazione come definita in{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>. Per trovare la riga esatta di un
          errore di sintassi, passa il documento nel{" "}
          <ToolLink id="xml-formatter" locale="it">formattatore XML</ToolLink>.
        </P>
      </Section>

      <Section title="Converti JSON in XML">
        <P>
          Scrivere nel campo JSON ricostruisce l&apos;XML con un&apos;indentazione di 2 spazi,
          usando le stesse regole al contrario: <C>@attributes</C> diventa attributi,{" "}
          <C>#text</C> diventa il testo, un array diventa elementi ripetuti e <C>null</C> diventa
          un tag autochiudente. Nel testo, <C>&amp;</C>, <C>&lt;</C> e <C>&gt;</C> vengono scritti
          come <C>&amp;amp;</C>, <C>&amp;lt;</C> e <C>&amp;gt;</C>, e nei valori degli attributi
          anche <C>&quot;</C> viene reso come <C>&amp;quot;</C>, quindi il risultato è sempre ben
          formato.
        </P>
        <Pre label="Da JSON a XML">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="Testo e attributi con escape">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML ha un solo elemento radice. Un oggetto JSON con una sola chiave di primo livello
            usa quella chiave come radice. Con più chiavi di primo livello, o con una chiave che
            contiene un array, gli elementi vengono racchiusi in <C>&lt;root&gt;</C>:{" "}
            <C>{`{"a":1,"b":2}`}</C> dà <C>{`<root>`}</C> che contiene <C>{`<a>1</a>`}</C> e{" "}
            <C>{`<b>2</b>`}</C>. Un array di primo livello viene racchiuso allo stesso modo, con un{" "}
            <C>&lt;item&gt;</C> per ogni voce.
          </Item>
          <Item>
            <C>#text</C> accanto a elementi figli viene scritto su una riga propria prima di essi:{" "}
            <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C> dà <C>{`<p>`}</C> con la riga{" "}
            <C>Hello !</C> seguita da <C>{`<b>world</b>`}</C>.
          </Item>
          <Item>
            Le chiavi devono essere nomi XML validi; una chiave con uno spazio produce un tag non
            valido.
          </Item>
        </List>
      </Section>

      <Section title="Funziona nel tuo browser">
        <P>
          Entrambe le direzioni funzionano nel tuo browser; l&apos;XML viene analizzato dal parser
          integrato del browser e nulla viene inviato a un server o memorizzato.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Il <ToolLink id="xml-formatter" locale="it">formattatore XML</ToolLink> indenta
            l&apos;XML e controlla che sia ben formato.
          </Item>
          <Item>
            Il <ToolLink id="json-formatter" locale="it">formattatore JSON</ToolLink> valida il lato
            JSON, e la{" "}
            <ToolLink id="json-path" locale="it">ricerca di percorsi JSON</ToolLink> estrae singoli
            valori dal risultato.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="it">Da JSON a YAML</ToolLink> e{" "}
            <ToolLink id="csv-json" locale="it">Da CSV a JSON</ToolLink> coprono altri formati di
            dati.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto XML in JSON?",
      answer:
        "Incolla l'XML nel campo XML e il JSON compare qui sotto mentre scrivi. Gli attributi finiscono in un oggetto @attributes, gli elementi ripetuti diventano array e gli elementi con solo testo diventano stringhe.",
    },
    {
      question: "Come vengono rappresentati in JSON gli attributi XML?",
      answer:
        "Sotto una chiave @attributes nell'oggetto dell'elemento, come stringhe. Se l'elemento ha anche del testo, il testo va sotto una chiave #text accanto ad essa.",
    },
    {
      question: "Perché i numeri sono stringhe nell'output JSON?",
      answer:
        "XML non ha tipi di dato per il contenuto degli elementi o per gli attributi, quindi ogni valore è testo. Il convertitore li mantiene come stringhe invece di indovinare quali siano numeri.",
    },
    {
      question: "Perché un campo a volte è un array e a volte no?",
      answer:
        "Un elemento figlio che compare una volta diventa un singolo valore, e uno che compare più di una volta diventa un array. Il codice che legge il JSON dovrebbe gestire entrambe le forme.",
    },
    {
      question: "Posso convertire il JSON di nuovo in XML?",
      answer:
        "Sì. Scrivi o incolla il JSON nel campo JSON, oppure premi Inverti per mettere il JSON in alto. Una sola chiave di primo livello diventa l'elemento radice, più chiavi vengono racchiuse in un elemento <root>, e &, < e > nei valori ricevono l'escape così l'XML è ben formato.",
    },
  ],
};
