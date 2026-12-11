import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Escape e unescape Unicode: \\u, \\U, CSS e HTML",
  features: [
    "Escape del testo come sequenze JavaScript \\uXXXX, Python \\u / \\U, CSS \\XXXX o HTML &#x...;",
    "Decodifica degli stessi quattro formati di nuovo in testo",
    "Gestione di emoji e altri caratteri oltre U+FFFF, come coppie surrogate in JavaScript",
    "Opzione per applicare l'escape a ogni carattere, ASCII compreso",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Applica o rimuovi l'escape Unicode da un testo">
        <P>
          Scegli <strong>Codifica</strong> o <strong>Decodifica</strong>, seleziona un{" "}
          <strong>Formato di escape</strong> (<strong>JavaScript</strong>,{" "}
          <strong>Python</strong>, <strong>CSS</strong> o <strong>HTML</strong>), incolla il testo
          e premi il pulsante <strong>Codifica</strong> o <strong>Decodifica</strong> sotto
          l&apos;input. La riga sotto i pulsanti dei formati mostra la sintassi del formato
          selezionato. Il risultato compare in <strong>Output con escape</strong> o in{" "}
          <strong>Testo decodificato</strong> con un pulsante di copia.
        </P>
        <P>
          In codifica, i caratteri ASCII stampabili (dallo spazio a <C>~</C>, da U+0020 a U+007E)
          restano come sono e tutto il resto riceve l&apos;escape, compresi a capo e
          tabulazioni. Spunta <strong>Codifica tutti i caratteri (incluso ASCII)</strong> per
          applicare l&apos;escape a ogni carattere.
        </P>
        <Table
          caption="Il testo café 😀 seguito da un a capo, con l'escape in ciascun formato"
          head={["Formato", "Output con escape"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          Con Codifica tutti i caratteri spuntato, <C>Hi!</C> diventa{" "}
          <C>{"\\u0048\\u0069\\u0021"}</C> in JavaScript, <C>{"\\48 \\69 \\21 "}</C> in CSS e{" "}
          <C>{"&#x48;&#x69;&#x21;"}</C> in HTML.
        </P>
      </Section>

      <Section title="I quattro formati">
        <List>
          <Item>
            <strong>JavaScript</strong>: <C>{"\\u"}</C> ed esattamente quattro cifre hex, la
            sintassi dei{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              letterali stringa ECMAScript
            </Ext>{" "}
            e delle stringhe JSON (
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>). Un
            carattere oltre U+FFFF non sta in quattro cifre, quindi viene scritto come la sua
            coppia surrogata UTF-16: 😀 (U+1F600) diventa <C>{"\\ud83d\\ude00"}</C>.
          </Item>
          <Item>
            <strong>Python</strong>: <C>{"\\u"}</C> con quattro cifre per il Basic Multilingual
            Plane e <C>{"\\U"}</C> con otto cifre oltre, come descritto nelle{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              sequenze di escape di Python
            </Ext>
            . 😀 diventa <C>{"\\U0001f600"}</C>.
          </Item>
          <Item>
            <strong>CSS</strong>: una barra rovesciata e da una a sei cifre hex, seguite da uno
            spazio che chiude l&apos;escape, secondo{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>.
            Quello spazio fa parte dell&apos;escape e non viene visualizzato. In <C>café 😀</C>,
            l&apos;escape <C>{"\\e9"}</C> è quindi seguito da due spazi nell&apos;output dello
            strumento: uno chiude l&apos;escape e l&apos;altro è lo spazio del testo.
          </Item>
          <Item>
            <strong>HTML</strong>: un riferimento numerico di carattere esadecimale,{" "}
            <C>{"&#x"}</C>, il code point e <C>;</C>, come definito nello{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              standard HTML
            </Ext>
            .
          </Item>
        </List>
        <P>
          Tutti e quattro i formati scrivono le cifre hex in minuscolo in codifica e accettano sia
          maiuscole sia minuscole in decodifica.
        </P>
      </Section>

      <Section title="Cosa accetta la decodifica">
        <Table
          caption="Esempi di decodifica"
          head={["Formato", "Input con escape", "Testo decodificato"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          Le coppie surrogate nell&apos;input JavaScript vengono riunite in un solo carattere. La
          modalità HTML legge sia i riferimenti esadecimali (<C>{"&#x48;"}</C>) sia quelli
          decimali (<C>{"&#105;"}</C>). Tutto ciò che il formato selezionato non riconosce resta
          invariato:
        </P>
        <List>
          <Item>
            Le forme JavaScript <C>{"\\u{1F600}"}</C> e <C>{"\\x41"}</C>, e gli escape come{" "}
            <C>{"\\n"}</C>.
          </Item>
          <Item>
            Gli escape con nome di Python come <C>{"\\N{BULLET}"}</C>.
          </Item>
          <Item>
            Le entità HTML con nome come <C>{"&amp;"}</C> o <C>{"&eacute;"}</C>; per quelle più
            comuni usa il{" "}
            <ToolLink id="html-encoder" locale="it">decodificatore di entità HTML</ToolLink>.
          </Item>
        </List>
        <P>
          Una sequenza che indica un code point oltre U+10FFFF, come l&apos;escape CSS{" "}
          <C>{"\\110000"}</C>, non può essere decodificata e l&apos;output mostra{" "}
          <C>Errore: input non valido</C>.
        </P>
      </Section>

      <Section title="Usi tipici">
        <List>
          <Item>
            <strong>Trovare caratteri invisibili.</strong> Codifica una stringa che si rifiuta di
            corrispondere e uno spazio a larghezza zero compare come <C>{"\\u200b"}</C>, uno
            spazio unificatore come <C>{"\\u00a0"}</C>.
          </Item>
          <Item>
            <strong>File sorgente solo ASCII.</strong> Alcuni strumenti di build, i file
            properties di Java e i sistemi più vecchi richiedono che il testo non ASCII sia
            scritto come escape <C>{"\\uXXXX"}</C>.
          </Item>
          <Item>
            <strong>Icone e contenuti CSS.</strong> I font di icone e la proprietà{" "}
            <C>content</C> fanno spesso riferimento ai caratteri tramite code point, come{" "}
            <C>{'content: "\\2192"'}</C> per →.
          </Item>
          <Item>
            <strong>Leggere log e JSON.</strong> I serializzatori applicano spesso l&apos;escape al
            testo non ASCII; decodificalo per leggere l&apos;originale.
          </Item>
        </List>
        <P>
          La codifica applica l&apos;escape solo ai caratteri fuori dall&apos;ASCII stampabile. Non
          applica l&apos;escape a virgolette o barre rovesciate, quindi l&apos;output da solo non è
          un letterale stringa completo; per questo, usa anche lo strumento di{" "}
          <ToolLink id="escape-unescape" locale="it">escape e unescape</ToolLink>.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Escape e unescape avvengono nel tuo browser. Lo strumento non invia nulla in rete e non
          memorizza nulla.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="it">Codificatore URL</ToolLink> per i byte UTF-8
            con percent-encoding.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="it">Convertitore Punycode</ToolLink> per i nomi di
            dominio internazionalizzati.
          </Item>
          <Item>
            <ToolLink id="hex-text" locale="it">Da testo a hex</ToolLink> e{" "}
            <ToolLink id="binary-text" locale="it">da testo a binario</ToolLink> per una vista a
            livello di byte.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto un testo in sequenze di escape \\u?",
      answer:
        "Scegli Codifica e il formato JavaScript, incolla il testo e premi Codifica. I caratteri fuori dall'ASCII stampabile diventano \\uXXXX, per esempio é diventa \\u00e9.",
    },
    {
      question: "Come si applica l'escape alle emoji in JavaScript?",
      answer:
        "Come coppia surrogata UTF-16 di due escape \\u, perché \\u accetta esattamente quattro cifre hex. 😀 (U+1F600) diventa \\ud83d\\ude00. In Python è \\U0001f600.",
    },
    {
      question: "Come decodifico \\u0048\\u0069?",
      answer:
        "Scegli Decodifica e il formato JavaScript o Python, incolla il testo con escape e premi Decodifica. \\u0048\\u0069 viene decodificato in Hi.",
    },
    {
      question: "Perché l'output CSS ha uno spazio dopo ogni escape?",
      answer:
        "In CSS un escape esadecimale può essere lungo fino a sei cifre, e un singolo spazio dopo di esso chiude l'escape. Lo spazio fa parte dell'escape e non viene mostrato nella pagina.",
    },
  ],
};
