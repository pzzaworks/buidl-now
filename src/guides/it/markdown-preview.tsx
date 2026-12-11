import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Anteprima Markdown: vedi il Markdown renderizzato mentre scrivi",
  features: [
    "Anteprima live che si aggiorna a ogni tasto premuto",
    "Sintassi CommonMark più tabelle, barrato e liste di attività",
    "URL semplici trasformati in link",
    "I singoli a capo restano a capo",
    "HTML grezzo consentito e sanificato prima del rendering",
    "Output HTML generato con un pulsante per copiarlo",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Anteprima live del Markdown">
        <P>
          Scrivi o incolla Markdown in <strong>Input Markdown</strong>. Il pannello{" "}
          <strong>Anteprima live</strong> lo renderizza mentre scrivi, senza pulsanti da premere,
          e il campo <strong>HTML generato</strong> qui sotto mostra l&apos;HTML dietro
          l&apos;anteprima, pronto da copiare in una pagina, in un CMS o in un template di email.
          Con un input vuoto l&apos;anteprima mostra invece un breve messaggio segnaposto.
        </P>
        <Pre label="Input Markdown">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="HTML generato">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          Oltre alla sintassi di base sono successe tre cose: il singolo a capo è diventato un{" "}
          <C>{"<br>"}</C>, l&apos;URL semplice è diventato un link e <C>~~one~~</C> è diventato
          testo barrato.
        </P>
      </Section>

      <Section title="Quale Markdown è supportato">
        <P>
          Lo strumento renderizza con{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>, che segue la{" "}
          <Ext href="https://spec.commonmark.org/">specifica CommonMark</Ext> e aggiunge tabelle e
          barrato di <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. Lo
          strumento aggiunge in più le liste di attività GFM. Sono attive quattro opzioni di
          markdown-it:
        </P>
        <Table
          caption="Opzioni di rendering e loro effetto"
          head={["Opzione", "Effetto", "Esempio"]}
          rows={[
            ["Interruzioni di riga", "Un singolo a capo dentro un paragrafo diventa <br>", "Due righe restano due righe"],
            ["Linkify", "Gli URL semplici diventano link", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "Le virgolette dritte diventano curve, (c) diventa ©, ... diventa …",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            ["HTML", "I tag HTML grezzi nell'input vengono renderizzati, dopo la sanificazione", <C key="e">{"<kbd>Ctrl</kbd>"}</C>],
          ]}
        />
        <P>
          Titoli, enfasi, link, immagini, citazioni, elenchi ordinati e non ordinati, codice
          inline, blocchi di codice delimitati, linee orizzontali e tabelle con barre verticali
          vengono tutti renderizzati. Un blocco delimitato con un linguaggio, come <C>```js</C>,
          riceve <C>class=&quot;language-js&quot;</C> sul suo elemento <C>code</C>, così un
          evidenziatore sul tuo sito può riconoscerlo; l&apos;anteprima stessa non colora il
          codice.
        </P>
      </Section>

      <Section title="Liste di attività">
        <P>
          Una voce di elenco che inizia con <C>[ ]</C> o <C>[x]</C> (oppure <C>[X]</C>) seguito da
          uno spazio diventa una casella di controllo, come su GitHub. Le caselle sono
          disattivate, quindi mostrano lo stato scritto nel Markdown e non si possono spuntare
          nell&apos;anteprima. Le voci senza marcatore nello stesso elenco mantengono il loro
          punto elenco.
        </P>
        <Pre label="Input Markdown">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="HTML generato">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          I nomi delle classi sono quelli che usa GitHub, quindi i fogli di stile scritti per le
          liste di attività in stile GitHub funzionano sull&apos;HTML copiato. Il marcatore deve
          venire per primo nella voce ed essere seguito da uno spazio: <C>- [ ]x</C> resta una
          normale voce di elenco con il testo <C>[ ]x</C>. Le liste di attività funzionano anche
          negli elenchi ordinati, annidati e spaziati.
        </P>
      </Section>

      <Section title="Differenze rispetto a GitHub">
        <P>
          L&apos;anteprima è vicina a GitHub ma non identica, e questo conta quando controlli un
          README prima di fare il push:
        </P>
        <Table
          caption="Dove l'anteprima differisce da GitHub"
          head={["Input", "Questa anteprima", "README su GitHub"]}
          rows={[
            [<C key="i">Text[^1]</C>, "Nessuna nota a piè di pagina; [^1] con una definizione viene renderizzato come link", "Una nota a piè di pagina numerata"],
            ["Un singolo a capo", "Un'interruzione di riga <br>", "Uno spazio; le righe si uniscono"],
            [<C key="i">{'"quotes"'}</C>, "Virgolette curve", "Virgolette dritte"],
          ]}
        />
        <P>
          GitHub trasforma i singoli a capo in <C>{"<br>"}</C> nelle issue e nei commenti delle
          pull request, quindi in quei casi l&apos;anteprima corrisponde. Per i file README,
          termina una riga con due spazi o una barra rovesciata se ti serve un a capo forzato che
          anche GitHub mostri.
        </P>
      </Section>

      <Section title="HTML grezzo e sicurezza">
        <P>
          Markdown ammette l&apos;HTML grezzo, quindi un README incollato può contenere dei tag.
          Prima che venga mostrato qualsiasi cosa, l&apos;HTML renderizzato passa attraverso{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>, che rimuove script e
          attributi dei gestori di eventi. Inoltre markdown-it si rifiuta di creare link verso URL{" "}
          <C>javascript:</C> e li lascia come testo semplice:
        </P>
        <Pre label="Input Markdown">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="HTML generato">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          L&apos;HTML generato è questa versione sanificata. Se lo incolli in un altro sito, quel
          sito dovrebbe comunque sanificare i contenuti che non ha scritto lui stesso.
        </P>
      </Section>

      <Section title="Privacy">
        <P>
          Il rendering avviene nel tuo browser; il Markdown non viene caricato né salvato.
          C&apos;è un&apos;eccezione che dipende dal contenuto stesso: un&apos;immagine come{" "}
          <C>![logo](https://example.com/logo.png)</C> viene caricata dal tuo browser da quell&apos;
          indirizzo per mostrarla nell&apos;anteprima, come qualsiasi immagine in una pagina web.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Per convertire Markdown in HTML senza l&apos;anteprima live, usa{" "}
          <ToolLink id="markdown-html" locale="it">
            Da Markdown a HTML
          </ToolLink>
          . Inizia il README di un progetto con il{" "}
          <ToolLink id="readme-generator" locale="it">
            generatore di README
          </ToolLink>{" "}
          e visualizzalo in anteprima qui. Riordina il markup generato con il{" "}
          <ToolLink id="html-formatter" locale="it">
            formattatore HTML
          </ToolLink>
          , oppure crea una tabella Markdown a partire dai dati con il{" "}
          <ToolLink id="ascii-table" locale="it">
            generatore di tabelle ASCII
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come visualizzo un'anteprima di Markdown online?",
      answer:
        "Scrivi o incolla Markdown nell'input. L'Anteprima live si aggiorna mentre scrivi, e il campo HTML generato qui sotto mostra l'HTML, che puoi copiare.",
    },
    {
      question: "L'anteprima supporta GitHub Flavored Markdown?",
      answer:
        "Per lo più sì. Tabelle, barrato, caselle delle liste di attività e link automatici vengono renderizzati. Le note a piè di pagina no, e i singoli a capo diventano interruzioni di riga, cosa che GitHub fa nei commenti ma non nei file README.",
    },
    {
      question: "Posso usare HTML dentro il Markdown?",
      answer:
        "Sì. I tag HTML grezzi vengono renderizzati, ma prima l'output viene sanificato, quindi script, attributi dei gestori di eventi e link javascript: vengono rimossi o lasciati come testo.",
    },
    {
      question: "Perché le mie virgolette appaiono diverse nell'HTML?",
      answer:
        "L'opzione typographer è attiva, quindi le virgolette dritte diventano curve e sequenze come (c) e ... diventano © e …. GitHub non lo fa.",
    },
    {
      question: "Il mio Markdown viene inviato a un server?",
      answer:
        "No. Viene renderizzato nel tuo browser e non viene salvato. Le immagini citate nel Markdown vengono caricate dai loro URL perché l'anteprima possa mostrarle.",
    },
  ],
};
