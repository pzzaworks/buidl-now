import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Escape e unescape di stringhe per JSON e JavaScript",
  features: [
    "Modalità stringa JSON: output accettato da JSON.parse, apici singoli lasciati invariati",
    "Modalità stringa JavaScript: output che funziona dentro letterali '...' o \"...\"",
    "Unescape è l'esatto inverso di Escape, quindi ogni stringa torna identica",
    "Unescape di \\uXXXX in entrambe le modalità, più \\xHH, \\u{...} e \\0 in modalità JavaScript",
    "Errore chiaro con la posizione di una sequenza di escape non valida",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Escape o unescape di una stringa">
        <P>
          Scegli <strong>Stringa JSON</strong> o <strong>Stringa JavaScript</strong> in alto,
          incolla il testo in <strong>Testo di input</strong>, poi premi <strong>Escape</strong>{" "}
          per trasformare i caratteri speciali in sequenze con barra rovesciata, oppure{" "}
          <strong>Unescape</strong> per riportare quelle sequenze ai caratteri reali. Il risultato
          compare in <strong>Output</strong> con un pulsante di copia. Cambiare modalità cancella
          il risultato; <strong>Reimposta</strong> svuota entrambi i campi.
        </P>
        <P>
          L&apos;escape è ciò che ti serve prima di inserire un testo dentro una stringa tra
          virgolette: una riga di log in una fixture JSON, un messaggio su più righe in una
          costante JavaScript o un percorso Windows in un valore di configurazione.
          L&apos;unescape è l&apos;operazione inversa, per quando copi una stringa da un file
          JSON, dal codice sorgente o da un log e vuoi leggerla con i suoi veri a capo.
        </P>
        <Pre label="Testo di input">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="Output (Stringa JSON, Escape)">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="Output (Stringa JavaScript, Escape)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          L&apos;a capo è diventato <C>\n</C>, la tabulazione è diventata <C>\t</C>, le virgolette
          doppie hanno ricevuto una barra rovesciata e la singola barra rovesciata del percorso è
          stata raddoppiata. Solo la modalità JavaScript applica l&apos;escape all&apos;apice
          singolo: JSON non ha l&apos;escape <C>\&apos;</C>, e un parser JSON lo rifiuta.
        </P>
      </Section>

      <Section title="Le due modalità">
        <Table
          caption="A cosa applica l'escape ciascuna modalità"
          head={["Carattere", "Stringa JSON", "Stringa JavaScript"]}
          rows={[
            ["Barra rovesciata", <C key="j">\\</C>, <C key="s">\\</C>],
            ["Virgoletta doppia", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["Apice singolo", "invariato", <C key="s">\&apos;</C>],
            ["Line feed, ritorno a capo, tabulazione", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["Backspace, form feed", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["Tabulazione verticale", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["Altri caratteri di controllo, come U+0001", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["Separatori di riga e di paragrafo (U+2028, U+2029)", "invariati", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          La modalità JSON segue{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext> e dà lo
          stesso risultato di <C>JSON.stringify</C> senza le virgolette esterne. La modalità
          JavaScript segue le regole dei letterali stringa di{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>, e il
          suo output funziona sia tra apici singoli sia tra virgolette doppie. In entrambe le
          modalità tutti gli altri caratteri passano senza modifiche: <C>café 🚀 `tick`</C>{" "}
          produce esattamente lo stesso testo. Per i template literal, i backtick e <C>{"${"}</C>{" "}
          non ricevono l&apos;escape.
        </P>
      </Section>

      <Section title="Unescape">
        <P>
          Unescape legge il testo una sola volta da sinistra a destra, quindi una barra rovesciata
          con escape è sempre un&apos;unica unità. Questo lo rende l&apos;esatto inverso di
          Escape: <C>C:\new</C> diventa <C>C:\\new</C>, e l&apos;unescape di <C>C:\\new</C>{" "}
          restituisce <C>C:\new</C>, non un a capo. Gli a capo reali e gli altri caratteri senza
          escape presenti nell&apos;input vengono mantenuti.
        </P>
        <Pre label="Testo di input (Unescape)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="Output">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          Entrambe le modalità decodificano <C>\uXXXX</C>, quindi <C>caf\u00e9</C> diventa{" "}
          <C>café</C> e la coppia surrogata <C>\ud83d\ude80</C> diventa <C>🚀</C>. La modalità
          JavaScript accetta anche <C>\xHH</C>, <C>{"\\u{...}"}</C>, <C>\v</C>, <C>\0</C> e{" "}
          <C>\&apos;</C>: <C>{"\\x41 \\u00e9 \\u{1F680}"}</C> diventa <C>A é 🚀</C>.
        </P>
        <P>
          Una sequenza che la sintassi selezionata non definisce viene segnalata con la sua
          posizione invece di essere interpretata a caso. In modalità JSON, <C>\x41</C> mostra{" "}
          <C>Sequenza di escape non valida \x alla posizione 1.</C> e <C>{"it\\'s"}</C> mostra{" "}
          <C>Sequenza di escape non valida \&apos; alla posizione 3.</C> Lo stesso accade per un{" "}
          <C>\u00e</C> incompleto, una barra rovesciata isolata alla fine e gli escape ottali
          legacy come <C>\1</C> in modalità JavaScript.
        </P>
      </Section>

      <Section title="Limiti">
        <List>
          <Item>
            <strong>Il testo non ASCII non riceve l&apos;escape.</strong> Entrambe le modalità
            mantengono lettere accentate ed emoji così come sono, il che è valido in JSON e
            JavaScript UTF-8. Usa il{" "}
            <ToolLink id="unicode-escape" locale="it">codificatore di escape Unicode</ToolLink> per
            trasformarli in sequenze <C>\uXXXX</C>.
          </Item>
          <Item>
            <strong>Non per HTML o URL.</strong> Gli escape con barra rovesciata non significano
            nulla per un browser. Per il markup usa il{" "}
            <ToolLink id="html-encoder" locale="it">codificatore HTML</ToolLink>, e per le query
            string il <ToolLink id="url-encoder" locale="it">codificatore URL</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Per verificare che un documento JSON con stringhe con escape sia valido, incollalo nel{" "}
          <ToolLink id="json-formatter" locale="it">formattatore JSON</ToolLink>. Per guardare i
          byte grezzi di una stringa, compresi i caratteri invisibili, convertila con{" "}
          <ToolLink id="hex-text" locale="it">da hex a testo</ToolLink>, e per codificare
          un&apos;intera stringa per il trasporto usa{" "}
          <ToolLink id="base64-text" locale="it">testo Base64</ToolLink>.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Escape e unescape avvengono nel tuo browser. Lo strumento non invia né salva il tuo
          testo, quindi le righe di log e i valori di configurazione con dettagli interni restano
          sul tuo dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come applico l'escape a una stringa per JSON?",
      answer:
        "Scegli Stringa JSON, incolla il testo in Testo di input e premi Escape. Le barre rovesciate vengono raddoppiate, le virgolette doppie ricevono una barra rovesciata e i caratteri di controllo come gli a capo diventano \\n o \\uXXXX. Gli apici singoli restano come sono, quindi il risultato è valido dentro una stringa JSON.",
    },
    {
      question: "Come applico l'escape a una stringa per JavaScript?",
      answer:
        "Scegli Stringa JavaScript e premi Escape. Barre rovesciate, entrambi i tipi di virgolette e caratteri di controllo ricevono l'escape, quindi il risultato funziona dentro un letterale stringa tra apici singoli o virgolette doppie.",
    },
    {
      question: "Come trasformo \\n in veri a capo?",
      answer:
        "Incolla il testo con escape e premi Unescape. Ogni sequenza di escape viene sostituita con il carattere che rappresenta, e una barra rovesciata con escape seguita da n resta una barra rovesciata e la lettera n.",
    },
    {
      question: "Perché Unescape segnala una sequenza di escape non valida?",
      answer:
        "Il testo contiene una sequenza con barra rovesciata che la modalità selezionata non definisce, come \\x41 o \\' in modalità JSON. Passa a Stringa JavaScript se il testo proviene da codice JavaScript, oppure correggi la sequenza alla posizione indicata.",
    },
  ],
};
