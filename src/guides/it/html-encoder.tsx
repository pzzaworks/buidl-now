import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codificatore e decodificatore di entità HTML",
  features: [
    "Esegue l'escape di & < > \" ' e / come entità HTML",
    "Decodifica le stesse entità riportandole a caratteri, più &apos;, un livello alla volta",
    "Due riquadri modificabili, codifica e decodifica in entrambe le direzioni",
    "Il testo non ASCII resta invariato",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Codifica o decodifica entità HTML">
        <P>
          Lo strumento ha due riquadri. Scrivi o incolla in <strong>Testo semplice</strong> e premi{" "}
          <strong>Codifica</strong> per riempire <strong>Testo codificato HTML</strong> con la
          versione con escape. Incolla un testo con escape nel riquadro inferiore e premi{" "}
          <strong>Decodifica</strong> per riavere i caratteri in quello superiore. Entrambi i
          riquadri restano modificabili, quindi puoi andare avanti e indietro;{" "}
          <strong>Reimposta</strong> li svuota entrambi.
        </P>
        <Pre label="Testo semplice">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="Testo codificato HTML">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          Incollata in una pagina, la versione codificata mostra il markup come testo invece di
          creare un link. È così che la documentazione mostra il sorgente HTML, ed è così che i
          template impediscono all&apos;input degli utenti di trasformarsi in tag.
        </P>
      </Section>

      <Section title="Quali caratteri vengono codificati">
        <Table
          caption="Caratteri sostituiti dal codificatore"
          head={["Carattere", "Entità", "Perché è importante"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "Apre ogni entità, quindi un & letterale va sottoposto a escape per primo"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "Apre un tag"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "Chiude un tag"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "Chiude il valore di un attributo tra virgolette doppie"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "Chiude il valore di un attributo tra virgolette singole"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "Non richiesto da HTML; sottoposto a escape per maggiore prudenza, innocuo"],
          ]}
        />
        <P>
          Tutto il resto passa invariato, comprese lettere accentate, simboli ed emoji:{" "}
          <C>café © 2024 →</C> resta esattamente com&apos;è. È il comportamento corretto per le
          pagine servite in UTF-8, cioè quasi tutte le pagine oggi. Lo strumento non trasforma i
          caratteri in entità con nome come <C>{"&copy;"}</C> o <C>{"&eacute;"}</C>.
        </P>
        <P>
          Le regole per le entità, chiamate anche riferimenti a caratteri, si trovano
          nell&apos;
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          .
        </P>
      </Section>

      <Section title="Cosa capisce Decodifica">
        <P>
          Decodifica inverte esattamente le entità del codificatore, più <C>{"&apos;"}</C>:{" "}
          <C>{"&amp;"}</C>, <C>{"&lt;"}</C>, <C>{"&gt;"}</C>, <C>{"&quot;"}</C>, <C>{"&#39;"}</C>,{" "}
          <C>{"&#x2F;"}</C> e <C>{"&apos;"}</C>. Così{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> diventa{" "}
          <C>{"<p>Fish & Chips</p>"}</C>.
        </P>
        <P>Non è un decodificatore completo di entità HTML. Questi restano come sono:</P>
        <List>
          <Item>
            Altre entità con nome, come <C>{"&copy;"}</C>, <C>{"&nbsp;"}</C> o{" "}
            <C>{"&eacute;"}</C>.
          </Item>
          <Item>
            Riferimenti numerici scritti in altre forme, come <C>{"&#60;"}</C>, <C>{"&#x27;"}</C> o
            il minuscolo <C>{"&#x2f;"}</C>.
          </Item>
          <Item>
            Entità con maiuscole e minuscole diverse, come <C>{"&QUOT;"}</C>.
          </Item>
        </List>
        <P>
          Decodifica rimuove esattamente un livello di escape, quindi è l&apos;inverso di
          Codifica. Un testo sottoposto a escape due volte, <C>{"&amp;lt;b&amp;gt;"}</C>, diventa{" "}
          <C>{"&lt;b&gt;"}</C>; decodificando di nuovo quel risultato si ottiene <C>{"<b>"}</C>.
          Così è facile vedere quante volte un valore è stato sottoposto a escape. Per i
          riferimenti numerici di qualsiasi carattere, lo{" "}
          <ToolLink id="unicode-escape" locale="it">
            strumento di escape Unicode
          </ToolLink>{" "}
          decodifica le forme <C>{"&#x...;"}</C> e <C>{"&#...;"}</C> nella sua modalità HTML.
        </P>
      </Section>

      <Section title="Escape e XSS">
        <P>
          Il cross-site scripting (XSS) si verifica quando l&apos;input degli utenti arriva in una
          pagina come markup. Codificare l&apos;input trasforma{" "}
          <C>{"<script>alert(1)</script>"}</C> in{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>, che il browser mostra come testo
          e non esegue mai.
        </P>
        <P>
          Questo tipo di escape protegge due punti: il testo tra i tag e i valori degli attributi
          tra virgolette. Non rende sicuro l&apos;input all&apos;interno di un blocco{" "}
          <C>{"<script>"}</C>, di un gestore di eventi come <C>onclick</C>, di un URL (un link{" "}
          <C>javascript:</C> non ha bisogno di alcun carattere speciale), del CSS o di un
          attributo senza virgolette. L&apos;
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>{" "}
          descrive la regola per ciascun contesto.
        </P>
        <P>
          Nel codice applicativo, preferisci l&apos;escape che il tuo framework fa per te: React,
          Vue, Angular, Svelte e la maggior parte dei template engine lato server eseguono
          l&apos;escape dei valori interpolati per impostazione predefinita. Usa questo strumento
          per i lavori occasionali, come scrivere esempi HTML nella documentazione, preparare uno
          snippet per un campo di un CMS o controllare come appare un valore dopo l&apos;escape.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Codifica e decodifica sono semplici sostituzioni di testo nel tuo browser. Lo strumento
          non invia nulla in rete e non salva nulla.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="it">
              Codificatore URL
            </ToolLink>{" "}
            per i valori inseriti in un URL o in una query string.
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="it">
              Escape e unescape di stringhe
            </ToolLink>{" "}
            con sequenze di backslash come <C>{"\\n"}</C> e <C>{'\\"'}</C>, come nei letterali
            stringa.
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="it">
              Formattatore HTML
            </ToolLink>{" "}
            per indentare il markup prima di eseguirne l&apos;escape.
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="it">
              Da Markdown a HTML
            </ToolLink>{" "}
            per produrre il markup in primo luogo.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come eseguo l'escape dei caratteri speciali HTML?",
      answer:
        "Incolla il testo in Testo semplice e premi Codifica. I caratteri & < > \" ' e / vengono sostituiti con &amp; &lt; &gt; &quot; &#39; e &#x2F;, e tutto il resto resta invariato.",
    },
    {
      question: "Come decodifico le entità HTML?",
      answer:
        "Incolla il testo codificato in Testo codificato HTML e premi Decodifica. Decodifica &amp; &lt; &gt; &quot; &#39; &#x2F; e &apos;. Le altre entità con nome e numeriche, come &copy; o &#60;, restano come sono.",
    },
    {
      question: "La codifica HTML previene gli XSS?",
      answer:
        "Previene gli XSS nel testo tra i tag e nei valori degli attributi tra virgolette. Non basta all'interno di blocchi script, attributi dei gestori di eventi, URL, CSS o attributi senza virgolette, che richiedono ciascuno la propria codifica o validazione.",
    },
    {
      question: "Perché le lettere accentate e le emoji non vengono codificate?",
      answer:
        "Non hanno un significato speciale in HTML. In una pagina servita in UTF-8 possono comparire così come sono, quindi lo strumento esegue l'escape solo dei caratteri che possono modificare il markup.",
    },
  ],
};
