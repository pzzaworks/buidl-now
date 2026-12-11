import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertitore da Markdown a HTML e da HTML a Markdown",
  features: [
    "Da Markdown a HTML mentre scrivi, con tabelle e barrato di GitHub Flavored Markdown",
    "Da HTML a Markdown mentre scrivi, con titoli ATX e blocchi di codice delimitati",
    "L'HTML generato dal Markdown viene sanificato: script, gestori di eventi e link javascript: vengono rimossi",
    "Pulsante per scambiare il contenuto dei due campi",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Converti Markdown e HTML in entrambe le direzioni">
        <P>
          La pagina ha due campi, <strong>Markdown</strong> in alto e <strong>HTML</strong> sotto.
          Scrivi o incolla in uno dei due e l&apos;altro viene riscritto a ogni tasto premuto,
          quindi non c&apos;è un pulsante di conversione. Il pulsante rotondo{" "}
          <strong>Inverti</strong> tra i due campi scambia i due testi così come sono, senza
          convertirli di nuovo; è comodo quando vuoi spostare un risultato nell&apos;altro campo
          e continuare a modificarlo da lì.
        </P>
        <P>
          Svuotare un campo svuota anche l&apos;altro, così non mostra mai un risultato che non
          corrisponde più. Se il parser genera un errore, l&apos;altro campo viene svuotato e il
          messaggio compare in un riquadro rosso tra i due campi.
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="Quale variante di Markdown legge">
        <P>
          La conversione da Markdown a HTML usa il parser{" "}
          <Ext href="https://marked.js.org/">marked</Ext> con le impostazioni predefinite, che
          seguono <Ext href="https://spec.commonmark.org/">CommonMark</Ext> più le estensioni{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. In pratica
          questo significa:
        </P>
        <List>
          <Item>
            Le tabelle con le barre verticali diventano <C>{"<table>"}</C> con{" "}
            <C>{"<thead>"}</C> e <C>{"<tbody>"}</C>.
          </Item>
          <Item>
            <C>~~old~~ new</C> diventa <C>{"<p><del>old</del> new</p>"}</C>.
          </Item>
          <Item>
            Un blocco delimitato con un linguaggio, come <C>```js</C>, aggiunge{" "}
            <C>class=&quot;language-js&quot;</C> all&apos;elemento <C>{"<code>"}</C>, pronto per
            un evidenziatore di sintassi.
          </Item>
          <Item>
            Un singolo a capo all&apos;interno di un paragrafo viene mantenuto come newline
            nell&apos;HTML, non trasformato in <C>{"<br>"}</C>: <C>line one</C> e{" "}
            <C>line two</C> su due righe restano in un unico <C>{"<p>"}</C>. Termina la riga con
            due spazi o una barra rovesciata, oppure lascia una riga vuota, per andare a capo.
          </Item>
        </List>
      </Section>

      <Section title="Da HTML a Markdown">
        <P>
          La direzione inversa usa{" "}
          <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>, configurato per
          scrivere titoli in stile <C>#</C>, blocchi di codice delimitati e <C>*</C> per
          l&apos;enfasi. Gli elenchi usano <C>*</C> seguito da tre spazi, che ogni renderer
          Markdown accetta.
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          I caratteri che avrebbero un significato in Markdown vengono escapati quando compaiono
          nel testo semplice: <C>{"<p>Use * and _ literally</p>"}</C> diventa{" "}
          <C>Use \* and \_ literally</C>.
        </P>
      </Section>

      <Section title="Cosa non sopravvive all'andata e ritorno">
        <P>
          Markdown ha meno funzionalità dell&apos;HTML, quindi convertire HTML in Markdown fa
          perdere tutto ciò che non ha un equivalente in Markdown. Questi casi vengono
          direttamente dal convertitore:
        </P>
        <Table
          caption="HTML che cambia quando viene convertito in Markdown"
          head={["Input HTML", "Output Markdown", "Perché"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "Ogni cella in un paragrafo a sé",
              "Le tabelle non fanno parte delle regole da HTML a Markdown usate qui",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "Grassetto e corsivo vengono mantenuti, il barrato viene scartato",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "I tag senza una forma Markdown mantengono solo il loro testo",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "I blocchi script e style sono codice, quindi vengono esclusi del tutto",
            ],
          ]}
        />
      </Section>

      <Section title="L'HTML grezzo nel Markdown viene sanificato">
        <P>
          Markdown ammette l&apos;HTML grezzo, e il parser lo lascia passare come richiede
          CommonMark. Poiché il campo HTML è pensato per essere incollato in una pagina,
          l&apos;HTML generato passa poi attraverso{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext> prima di essere
          mostrato, come indica una nota sotto il campo. Script, elementi <C>iframe</C>, attributi
          dei gestori di eventi come <C>onerror</C> e destinazioni di link <C>javascript:</C>{" "}
          vengono rimossi; i tag innocui come <C>{"<kbd>"}</C>, <C>{"<details>"}</C> e{" "}
          <C>{"<img>"}</C> restano.
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          Un campo Markdown che contiene solo <C>{"<script>alert(1)</script>"}</C> dà un campo
          HTML vuoto. La sanificazione normalizza anche il markup: i valori degli attributi sono
          sempre tra virgolette, e i caratteri come <C>&quot;</C> che il parser aveva escapato
          vengono scritti come caratteri semplici dove l&apos;HTML lo consente. Ciò che scrivi o
          incolli tu stesso nel campo HTML non viene sanificato, perché quel testo viene solo
          convertito in Markdown.
        </P>
      </Section>

      <Section title="Usi comuni">
        <List>
          <Item>
            Trasformare un README o una voce di changelog in HTML per un sito web, una newsletter
            o un campo di un CMS.
          </Item>
          <Item>
            Spostare una pagina da un CMS o da un editor di testo formattato in Markdown per un
            repository di documentazione.
          </Item>
          <Item>
            Controllare come verrà interpretato un pezzo di Markdown, per esempio se un elenco o
            un blocco di codice delimitato viene riconosciuto.
          </Item>
        </List>
        <P>
          Per vedere il risultato renderizzato invece del sorgente HTML, usa l&apos;
          <ToolLink id="markdown-preview" locale="it">
            anteprima Markdown
          </ToolLink>
          . Per indentare l&apos;HTML generato, incollalo nel{" "}
          <ToolLink id="html-formatter" locale="it">
            formattatore HTML
          </ToolLink>
          , e per mostrare HTML come testo letterale in una pagina, fanne l&apos;escape con il{" "}
          <ToolLink id="html-encoder" locale="it">
            codificatore HTML
          </ToolLink>
          . Devi scrivere un README da zero? Il{" "}
          <ToolLink id="readme-generator" locale="it">
            generatore di README
          </ToolLink>{" "}
          crea il Markdown per te.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Entrambi i convertitori sono librerie JavaScript che girano nel tuo browser. Lo
          strumento non fa nessuna richiesta di rete con il tuo testo e non lo salva, quindi
          bozze, documentazione interna e post non pubblicati restano sul tuo dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto Markdown in HTML?",
      answer:
        "Incolla il Markdown nel campo Markdown. L'HTML compare nel campo HTML mentre scrivi, secondo le regole CommonMark più le tabelle e il barrato di GitHub Flavored Markdown.",
    },
    {
      question: "Posso riconvertire HTML in Markdown?",
      answer:
        "Sì. Incolla l'HTML nel campo HTML e il campo Markdown viene riscritto mentre scrivi, con titoli #, blocchi di codice delimitati e * per l'enfasi e per le voci degli elenchi.",
    },
    {
      question: "Perché la mia tabella HTML è sparita nella conversione in Markdown?",
      answer:
        "Le regole da HTML a Markdown usate qui non supportano le tabelle, quindi il testo di ogni cella esce come paragrafo a sé. Anche il barrato e i tag di stile come span vengono scartati, mantenendo solo il loro testo.",
    },
    {
      question: "Il convertitore rimuove i tag script dal Markdown?",
      answer:
        "Sì. L'HTML generato dal Markdown viene sanificato con DOMPurify, quindi tag script, iframe, attributi dei gestori di eventi come onerror e link javascript: vengono rimossi. L'HTML innocuo come kbd, details e img viene mantenuto.",
    },
    {
      question: "Il mio testo viene caricato da qualche parte?",
      answer:
        "No. Entrambe le conversioni avvengono nel tuo browser e lo strumento non invia né salva il tuo input.",
    },
  ],
};
