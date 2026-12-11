import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formattatore HTML: formatta o minifica HTML online",
  features: [
    "Formatta l'HTML con Prettier, 2 spazi per livello di annidamento",
    "Elementi inline, blocchi pre e script e stili inline gestiti correttamente",
    "Minifica l'HTML rimuovendo commenti e spazi bianchi che il browser non visualizza",
    "Markup malformato segnalato con riga e colonna durante la formattazione",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Formatta o minifica HTML">
        <P>
          Scegli una modalità in alto, <strong>Formatta</strong> o <strong>Minifica</strong>,
          incolla il tuo markup in <strong>Input HTML</strong> e premi{" "}
          <strong>Formatta HTML</strong> o <strong>Minifica HTML</strong>. Il risultato compare
          qui sotto come <strong>HTML formattato</strong> o <strong>HTML minificato</strong> con
          un pulsante di copia. Cambiare modalità cancella il risultato precedente, e{" "}
          <strong>Reimposta</strong> svuota entrambi i campi.
        </P>
        <P>
          Formatta analizza il markup con <Ext href="https://prettier.io/">Prettier</Ext> e
          indenta i figli di due spazi. Gli elementi brevi, come un titolo o una voce di elenco,
          restano su una riga. Gli elementi void, quelli che lo{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            standard HTML
          </Ext>{" "}
          definisce senza tag di chiusura (<C>meta</C>, <C>img</C>, <C>br</C>, <C>input</C>,{" "}
          <C>link</C> e gli altri), ricevono una chiusura <C>{" />"}</C>, e i commenti vengono
          mantenuti:
        </P>
        <Pre label="Input">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="Formatta HTML">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          Minifica, sullo stesso input, rimuove il commento e gli spazi bianchi tra i tag, e
          mantiene tutto il resto:
        </P>
        <Pre label="Minifica HTML">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="Come Formatta legge il tuo markup">
        <P>
          Poiché il markup viene analizzato, il formattatore sa quali elementi sono inline. Il
          testo con link ed enfasi resta unito in un paragrafo e va a capo a 80 caratteri, senza
          cambiare i punti in cui il browser mostra gli spazi:
        </P>
        <Pre label="Formatta HTML">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          Quando due elementi inline si toccano senza spazio tra loro, aggiungere un a capo
          aggiungerebbe uno spazio visibile. Prettier spezza invece all&apos;interno del tag, quindi
          il <C>{">"}</C> passa alla riga successiva. Sembra strano, ma la pagina viene
          visualizzata esattamente come prima:
        </P>
        <Pre label="Formatta HTML">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          Il contenuto di <C>{"<script>"}</C> e <C>{"<style>"}</C> viene formattato come JavaScript
          e CSS, quindi un <C>{"<"}</C> in uno script è un confronto, non un tag. Il contenuto di{" "}
          <C>{"<pre>"}</C> mantiene esattamente i suoi spazi bianchi; il formattatore aggiunge solo
          un a capo subito dopo <C>{"<pre>"}</C>, che i browser ignorano:
        </P>
        <Pre label="Formatta HTML">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="Formatta HTML">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          Il markup che il parser non riesce a leggere viene segnalato invece che formattato. Per{" "}
          <C>{"<div><span>x</div>"}</C>, l&apos;errore inizia con{" "}
          <C>{'Unexpected closing tag "div".'}</C> e termina con la posizione <C>(1:13)</C>. Il
          formattatore però non è un validatore: per un controllo completo usa il{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext>.
        </P>
      </Section>

      <Section title="Cosa rimuove Minifica">
        <P>
          Minifica legge il markup come tag, testo e testo grezzo. Rimuove i commenti, riduce ogni
          sequenza di spazi bianchi nel testo a un solo spazio, ed elimina gli spazi bianchi
          adiacenti a un tag di blocco come <C>p</C>, <C>div</C>, <C>li</C> o <C>body</C>, o che si
          trovano tra gli elementi di <C>head</C>, perché lì i browser non li visualizzano. Tra
          elementi inline il singolo spazio resta, così le parole non si attaccano:
        </P>
        <Pre label="Input">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="Minifica HTML">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          All&apos;interno dei tag, gli spazi bianchi tra gli attributi diventano un solo spazio,
          mentre i valori degli attributi vengono mantenuti come scritti. Il contenuto di{" "}
          <C>pre</C>, <C>textarea</C>, <C>script</C>, <C>style</C> e <C>title</C> viene copiato
          invariato, quindi un blocco <C>pre</C> che contiene <C>a</C>, un a capo e una <C>b</C>{" "}
          indentata resta esattamente com&apos;era. Gli script e gli stili inline non vengono
          minificati; se ti serve, passali prima nel minificatore{" "}
          <ToolLink id="js-formatter" locale="it">
            JavaScript
          </ToolLink>{" "}
          o{" "}
          <ToolLink id="css-formatter" locale="it">
            CSS
          </ToolLink>
          .
        </P>
        <P>
          Minifica non controlla il markup, e decide cosa è inline in base al nome del tag. Se il
          tuo CSS trasforma un elemento inline in un blocco o viceversa, oppure imposta{" "}
          <C>white-space: pre</C> su un elemento diverso da <C>pre</C>, controlla quella parte
          dell&apos;output.
        </P>
      </Section>

      <Section title="Quando formattare e quando minificare">
        <P>
          Formatta per leggere markup che non hai scritto tu: il sorgente di una pagina, un
          template renderizzato da un framework, un template email o HTML copiato dagli strumenti
          per sviluppatori del browser. È anche un modo rapido per vedere dove si chiude ogni
          elemento prima di modificarlo a mano.
        </P>
        <P>
          Minifica quando le dimensioni contano più della leggibilità, ad esempio per uno snippet
          HTML salvato in una stringa JSON o in una variabile d&apos;ambiente. Per le pagine in
          produzione, la compressione gzip o Brotli del server di solito fa risparmiare più della
          rimozione degli spazi bianchi, e gli strumenti di build possono minificare allo stesso
          tempo script e stili inline.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Formattazione e minificazione avvengono nel tuo browser. Lo strumento non invia il tuo
          markup da nessuna parte, non lo salva e non ha link di condivisione, quindi incollare un
          template che contiene URL interni o dati dei clienti non lo rende pubblico.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Per mostrare l&apos;HTML come testo in una pagina, eseguine l&apos;escape con il{" "}
          <ToolLink id="html-encoder" locale="it">
            codificatore HTML
          </ToolLink>
          . Per trasformare Markdown in HTML, usa{" "}
          <ToolLink id="markdown-html" locale="it">
            Da Markdown a HTML
          </ToolLink>{" "}
          oppure guardalo renderizzato in tempo reale nell&apos;
          <ToolLink id="markdown-preview" locale="it">
            anteprima Markdown
          </ToolLink>
          . Per documenti e feed XML, il{" "}
          <ToolLink id="xml-formatter" locale="it">
            formattatore XML
          </ToolLink>{" "}
          verifica anche che l&apos;input sia ben formato.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come formatto l'HTML online?",
      answer:
        "Scegli Formatta, incolla l'HTML nell'input e premi Formatta HTML. Prettier lo indenta di due spazi per livello di annidamento, mantiene gli elementi inline con il loro testo e formatta script e stili inline, e puoi copiare il risultato.",
    },
    {
      question: "Il formattatore HTML valida il mio HTML?",
      answer:
        "Formatta segnala il markup che non riesce ad analizzare, come un tag di chiusura che non corrisponde, con la riga e la colonna. Non è un validatore completo; per quello usa il W3C Nu HTML Checker. Minifica non controlla il markup.",
    },
    {
      question: "Cosa rimuove la minificazione HTML?",
      answer:
        "I commenti, gli spazi bianchi accanto ai tag di blocco e tra gli elementi di head, gli spazi in più all'interno dei tag e gli spazi bianchi ripetuti nel testo, che diventano un solo spazio. I valori degli attributi e il contenuto di pre, textarea, script e style vengono mantenuti.",
    },
    {
      question: "Minificare l'HTML può rompere la mia pagina?",
      answer:
        "Mantiene gli spazi bianchi che i browser visualizzano per impostazione predefinita: uno spazio tra gli elementi inline e tutto ciò che si trova in pre e textarea. Solo un CSS che cambia il display o il white-space di un elemento può rendere rilevante uno spazio rimosso.",
    },
    {
      question: "Il mio HTML viene inviato a un server?",
      answer:
        "No. Formattazione e minificazione avvengono nel tuo browser, e lo strumento non carica né salva il markup.",
    },
  ],
};
