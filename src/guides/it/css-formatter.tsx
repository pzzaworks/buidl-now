import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formattatore e minificatore CSS",
  features: [
    "Formatta il CSS con Prettier: una dichiarazione per riga, blocchi annidati indentati",
    "Minifica il CSS rimuovendo i commenti e gli spazi che il CSS ignora",
    "Stringhe, valori url() e spazi significativi nei selettori restano intatti",
    "Errori di sintassi segnalati con riga e colonna durante la formattazione",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Formatta o minifica il CSS">
        <P>
          Scegli <strong>Formatta</strong> o <strong>Minifica</strong> in alto, incolla il tuo
          foglio di stile in <strong>Input CSS</strong> e premi il pulsante sottostante, che ha lo
          stesso nome della modalità. Il risultato compare in <strong>CSS formattato</strong> o{" "}
          <strong>CSS minificato</strong> con un pulsante di copia. Cambiare modalità cancella il
          risultato, e <strong>Reimposta</strong> svuota entrambi i riquadri.
        </P>
        <Pre label="Input CSS">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="CSS formattato">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="Come funziona Formatta">
        <P>
          Formatta analizza il foglio di stile con <Ext href="https://prettier.io/">Prettier</Ext> e
          lo ristampa: ogni selettore di un elenco sulla propria riga, ogni dichiarazione sulla
          propria riga con uno spazio dopo i due punti e un punto e virgola finale, e ogni livello
          di annidamento indentato di altri due spazi. Questo vale anche per le regole dentro{" "}
          <C>@media</C> e <C>@supports</C> e per il nesting CSS nativo:
        </P>
        <Pre label="CSS formattato">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="CSS formattato">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          I commenti vengono mantenuti. Le stringhe e i valori <C>url()</C> restano come li hai
          scritti, quindi un punto e virgola dentro <C>{`content: "a;b"`}</C> o in un data URL
          rimane dov&apos;è:
        </P>
        <Pre label="CSS formattato">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          Poiché il foglio di stile viene analizzato, il CSS non valido viene segnalato invece di
          essere formattato: <C>{".a { color: red"}</C> mostra{" "}
          <C>CssSyntaxError: Unclosed block (1:1)</C>.
        </P>
      </Section>

      <Section title="Che cosa rimuove Minifica">
        <P>
          Minifica legge il foglio di stile token per token. Elimina i commenti, compresi i
          commenti di licenza marcati con <C>{"/*!"}</C>, gli a capo e l&apos;indentazione, e
          rimuove gli spazi attorno a <C>{"{"}</C>, <C>{"}"}</C>, <C>;</C>, <C>,</C>, <C>{">"}</C>{" "}
          e <C>~</C>, dopo <C>:</C> e <C>(</C>, e prima di <C>)</C> e <C>!</C>. Le altre sequenze
          di spazi diventano un singolo spazio, quindi valori come <C>4px 8px</C> e gli spazi di
          cui <C>calc()</C> ha bisogno attorno a <C>+</C> e <C>-</C> mantengono il loro separatore.
        </P>
        <Pre label="Input CSS">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="CSS minificato">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          Stringhe, valori <C>url()</C> e caratteri con escape vengono copiati senza modifiche. Uno
          spazio prima dei due punti viene mantenuto, perché in un selettore è il combinatore
          discendente: <C>.list :first-child</C> (qualsiasi primo figlio dentro <C>.list</C>) non è
          la stessa cosa di <C>.list:first-child</C>.
        </P>
        <Pre label="CSS minificato">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          Minifica non controlla la sintassi e non riscrive i valori: colori, unità, zeri e
          l&apos;ultimo punto e virgola di una regola restano come scritti, e le regole duplicate
          non vengono unite. Strumenti di build come{" "}
          <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> o{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> vanno oltre e di solito fanno
          risparmiare di più. Inoltre i server comprimono il CSS con gzip o Brotli, che riduce bene
          gli spazi ripetuti, quindi la minificazione conta soprattutto per gli stili inline e per
          gli ambienti con limiti di dimensione.
        </P>
      </Section>

      <Section title="Come funzionano gli spazi nel CSS">
        <P>
          Fuori dalle stringhe, il CSS tratta qualsiasi sequenza di spazi, tabulazioni e a capo
          come un singolo spazio, e attorno a parentesi graffe, punti e virgola e virgole gli spazi
          sono facoltativi. Per questo entrambe le modalità possono cambiare liberamente la
          disposizione senza cambiare il significato. Le eccezioni sono il combinatore discendente,
          dove uno spazio in un selettore è esso stesso un operatore, e gli operatori <C>+</C> e{" "}
          <C>-</C> in <C>calc()</C>, che richiedono spazi attorno. Le regole si trovano in{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          La formattazione e la minificazione avvengono nel tuo browser. Lo strumento non invia
          nulla in rete e non salva nulla.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="html-formatter" locale="it">Formattatore HTML</ToolLink> e{" "}
            <ToolLink id="js-formatter" locale="it">formattatore JavaScript</ToolLink> per il resto
            della pagina.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="it">Convertitore di colori</ToolLink> per valori
            HEX, RGB e HSL.
          </Item>
          <Item>
            <ToolLink id="box-shadow-generator" locale="it">Generatore di box-shadow</ToolLink>,{" "}
            <ToolLink id="gradient-generator" locale="it">generatore di gradienti</ToolLink> e{" "}
            <ToolLink id="border-radius-generator" locale="it">generatore di border-radius</ToolLink>{" "}
            per scrivere le dichiarazioni in modo visuale.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come si formatta il CSS online?",
      answer:
        "Scegli Formatta, incolla il CSS e premi Formatta. Prettier mette ogni dichiarazione sulla propria riga, indenta i blocchi annidati di 2 spazi e mantiene commenti, stringhe e valori url() come li hai scritti.",
    },
    {
      question: "Come si minifica il CSS?",
      answer:
        "Scegli Minifica, incolla il CSS e premi Minifica. Commenti, a capo e gli spazi che il CSS ignora vengono rimossi, mentre stringhe, valori url() e lo spazio di un selettore discendente vengono mantenuti.",
    },
    {
      question: "Il formattatore convalida il mio CSS?",
      answer:
        "Formatta sì: analizza il foglio di stile e mostra un errore di sintassi, come un blocco non chiuso, con la sua riga e colonna. Minifica non controlla la sintassi.",
    },
    {
      question: "La minificazione può rompere il mio CSS?",
      answer:
        "È progettata per non farlo. Rimuove solo i commenti e gli spazi che il CSS ignora, e mantiene stringhe, valori url(), il combinatore discendente prima di una pseudo-classe e gli spazi di cui calc() ha bisogno.",
    },
  ],
};
