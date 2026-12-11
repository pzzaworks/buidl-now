import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formattatore e minificatore JavaScript",
  features: [
    "Formatta JavaScript, TypeScript e JSX con lo stile predefinito di Prettier",
    "Minifica JavaScript con Terser: commenti e spazi bianchi rimossi, nomi locali accorciati",
    "Stringhe, template literal, commenti e codice senza punto e virgola gestiti correttamente",
    "Errori di sintassi segnalati con riga e colonna",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Formatta o minifica JavaScript">
        <P>
          Scegli <strong>Formatta</strong> o <strong>Minifica</strong>, incolla il codice in{" "}
          <strong>Input JavaScript / TypeScript</strong> e premi{" "}
          <strong>Formatta codice</strong> o <strong>Minifica codice</strong>. Il risultato
          compare in <strong>Codice formattato</strong> o <strong>Codice minificato</strong> con un
          pulsante di copia. Cambiare modalità cancella il risultato, e{" "}
          <strong>Reimposta</strong> svuota entrambi i riquadri.
        </P>
        <Pre label="Input">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="Codice formattato">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="Codice minificato">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="Come funziona Formatta">
        <P>
          Formatta analizza il codice con <Ext href="https://prettier.io/">Prettier</Ext> e lo
          stampa di nuovo nello stile predefinito di Prettier: indentazione di 2 spazi, virgolette
          doppie, punto e virgola alla fine delle istruzioni, virgole finali dove sono consentite
          e righe che vanno a capo a 80 caratteri. Il codice che sta su una riga resta su una
          riga, e le catene più lunghe vengono spezzate:
        </P>
        <Pre label="Codice formattato">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="Codice formattato">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          Poiché il codice viene analizzato, il testo all&apos;interno di stringhe, template
          literal ed espressioni regolari non viene mai modificato, a parte lo stile delle
          virgolette, e i commenti restano dove li hai scritti. Il codice che omette i punti e
          virgola viene letto come lo legge un motore JavaScript, quindi la versione formattata li
          aggiunge nei punti giusti:
        </P>
        <Pre label="Input">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="Codice formattato">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          Vengono formattati anche TypeScript e JSX. Il parser TypeScript legge anche il
          JavaScript semplice, e Babel subentra per la sintassi che solo lui conosce, come i tipi
          Flow o proposte come il pipeline operator.
        </P>
        <Pre label="Codice formattato">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="Come funziona Minifica">
        <P>
          Minifica esegue <Ext href="https://terser.org/">Terser</Ext> con le sue impostazioni
          predefinite. Rimuove commenti e spazi bianchi, rinomina variabili locali e parametri con
          nomi brevi, e riscrive il codice semplice in un equivalente più corto, ad esempio unendo
          le dichiarazioni o mettendo inline una costante usata una sola volta. I nomi dichiarati
          al livello principale vengono mantenuti, così altri script possono ancora richiamarli. I
          commenti a blocco che iniziano con <C>{"/*!"}</C> o contengono <C>@license</C>,{" "}
          <C>@preserve</C> o <C>@copyright</C> vengono mantenuti.
        </P>
        <Pre label="Codice minificato">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          Le stringhe e le regole sui punti e virgola vengono rispettate, quindi l&apos;esempio
          precedente con l&apos;URL e i punti e virgola mancanti diventa, minificato, codice
          funzionante:
        </P>
        <Pre label="Codice minificato">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          Minifica accetta solo JavaScript. Lì i tipi TypeScript sono un errore di sintassi,
          quindi formatta il TypeScript, oppure compilalo prima in JavaScript, e poi minifica il
          risultato.
        </P>
      </Section>

      <Section title="Errori di sintassi">
        <P>
          Quando il codice non può essere analizzato, non viene mostrato alcun risultato. Al suo
          posto, un errore indica il problema con la riga e la colonna, ad esempio{" "}
          <C>Expression expected. (1:11)</C> da Formatta o{" "}
          <C>Unexpected token: punc (;) (1:11)</C> da Minifica per <C>const x = ;</C>.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Prettier e Terser vengono eseguiti nel tuo browser. Il codice non viene inviato a un
          server, non viene eseguito e non viene salvato.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="it">
              Formattatore JSON
            </ToolLink>{" "}
            per il JSON, che analizza e valida.
          </Item>
          <Item>
            <ToolLink id="css-formatter" locale="it">
              Formattatore CSS
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="html-formatter" locale="it">
              formattatore HTML
            </ToolLink>{" "}
            per il resto di una pagina.
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="it">
              Visualizzatore di diff
            </ToolLink>{" "}
            per confrontare l&apos;output con il tuo codice originale.
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="it">
              Tester di espressioni regolari
            </ToolLink>{" "}
            per le espressioni regolari nel tuo codice.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come formatto del JavaScript minificato?",
      answer:
        "Scegli Formatta, incolla il codice e premi Formatta codice. Prettier analizza il codice e lo stampa con un'indentazione di 2 spazi, virgolette doppie e punti e virgola, mandando a capo le righe a 80 caratteri. Gli errori di sintassi vengono segnalati con la riga e la colonna.",
    },
    {
      question: "Come minifico il JavaScript?",
      answer:
        "Scegli Minifica, incolla il codice e premi Minifica codice. Terser rimuove commenti e spazi bianchi, accorcia i nomi locali e comprime le espressioni semplici. Le stringhe e il codice senza punti e virgola vengono gestiti correttamente.",
    },
    {
      question: "Il formattatore supporta TypeScript?",
      answer:
        "Formatta sì: usa il parser TypeScript di Prettier, che legge anche JavaScript e JSX. Minifica accetta solo JavaScript, quindi compila il TypeScript in JavaScript prima di minificarlo.",
    },
    {
      question: "La minificazione rinomina le variabili?",
      answer:
        "Sì, le variabili locali e i parametri ricevono nomi brevi. I nomi al livello principale vengono mantenuti, quindi le funzioni e le variabili usate da altri script continuano a funzionare.",
    },
  ],
};
