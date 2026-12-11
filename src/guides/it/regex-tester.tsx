import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Tester di regex: prova online le espressioni regolari JavaScript",
  features: [
    "Testa un pattern su un testo con il motore regex JavaScript del browser",
    "Flag g, i, m, s, u e gli altri supportati da JavaScript",
    "Ogni corrispondenza con la sua posizione e i gruppi di cattura",
    "Messaggio di errore del motore per pattern o flag non validi",
    "Copia tutte le corrispondenze come testo",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Testa un'espressione regolare">
        <P>
          Scrivi un pattern in <strong>Pattern dell&apos;espressione regolare</strong> senza le
          barre che lo racchiudono, imposta i <strong>Flag</strong> (il campo parte con{" "}
          <C>g</C>) e incolla il tuo testo in <strong>Stringa di test</strong>. I risultati si
          aggiornano non appena cambia uno dei tre campi, che tu scriva, incolli o cancelli.
        </P>
        <P>
          Sotto <strong>Corrispondenze</strong> trovi il conteggio e una voce per ogni
          corrispondenza: il testo trovato, la sua <strong>Posizione</strong> (un indice di
          carattere a partire da zero nella stringa di test) e, quando il pattern ha gruppi di
          cattura, i <strong>Gruppi</strong> come <C>$1</C>, <C>$2</C> e così via. Quando non
          c&apos;è nessuna corrispondenza vedi <strong>Nessuna corrispondenza trovata</strong>.
        </P>
        <Pre label="Pattern, flag e stringa di test">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="Corrispondenze (2)">{`
Corrispondenza 1: "alice@example.com"
Posizione: 0
Gruppi: $1="alice", $2="example"
Corrispondenza 2: "bob@test.com"
Posizione: 19
Gruppi: $1="bob", $2="test"
`}</Pre>
        <P>
          Il pulsante di copia accanto al conteggio copia l&apos;intero elenco negli appunti, una
          corrispondenza per riga:
        </P>
        <Pre label="Testo copiato">{`
Corrispondenza 1: "alice@example.com" (Posizione: 0) [Gruppi: $1="alice", $2="example"]
Corrispondenza 2: "bob@test.com" (Posizione: 19) [Gruppi: $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="Flag">
        <P>
          Il pattern viene compilato con il <C>RegExp</C> di JavaScript, quindi la sintassi e i
          flag sono quelli delle{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            espressioni regolari JavaScript
          </Ext>
          , definite nella{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            specifica ECMAScript
          </Ext>
          . Un pattern che funziona qui funziona allo stesso modo in Node.js e nel codice del
          browser.
        </P>
        <Table
          caption="Flag regex e il loro effetto, con i risultati di questo strumento"
          head={["Flag", "Effetto", "Esempio"]}
          rows={[
            [
              <C key="f">g</C>,
              "Trova tutte le corrispondenze. Senza, viene elencata solo la prima.",
              "Il pattern email qui sopra dà 2 corrispondenze con g e 1 senza.",
            ],
            [
              <C key="f">i</C>,
              "Ignora maiuscole e minuscole.",
              <span key="e">
                <C>error</C> con <C>gi</C> trova Error, error ed ERROR.
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> e <C>$</C> corrispondono a ogni a capo, non solo all&apos;inizio e alla fine.
              </span>,
              <span key="e">
                <C>^\w+</C> su due righe: 1 corrispondenza con <C>g</C>, 2 con <C>gm</C>.
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> corrisponde anche agli a capo.
              </span>,
              <span key="e">
                <C>a.c</C> trova <C>a</C>, a capo, <C>c</C> solo con <C>s</C>.
              </span>,
            ],
            [<C key="f">u</C>, "Modalità Unicode: code point, escape \\u{...} ed escape di proprietà come \\p{L}.", "-"],
          ]}
        />
        <P>
          Il motore accetta anche <C>y</C> (sticky), <C>d</C> (indici delle corrispondenze) e{" "}
          <C>v</C> (la più recente modalità Unicode sets) nei browser che li supportano. Le
          lettere che non conosce producono un errore.
        </P>
      </Section>

      <Section title="Errori e sorprese">
        <Table
          caption="Pattern e flag non validi e il messaggio mostrato"
          head={["Input", "Messaggio (Chromium, Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          Il messaggio proviene dal browser, quindi Firefox e Safari lo formulano in modo
          diverso. Alcune altre cose utili da sapere:
        </P>
        <List>
          <Item>
            <strong>I gruppi con nome sono numerati.</strong>{" "}
            <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C> su <C>v2024-05 and 2025-11</C> elenca{" "}
            <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C>; i nomi non vengono mostrati.
          </Item>
          <Item>
            <strong>I gruppi che non hanno partecipato</strong> sono marcati{" "}
            <C>(nessuna corrispondenza)</C>: <C>(a)(b)?</C> su <C>a ab</C> dà{" "}
            <C>$1=&quot;a&quot;, $2 (nessuna corrispondenza)</C> per la prima corrispondenza e{" "}
            <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C> per la seconda. Un gruppo che ha trovato una
            stringa vuota compare come <C>&quot;&quot;</C>, così i due casi restano distinti.
          </Item>
          <Item>
            <strong>Un solo livello di escape.</strong> Scrivi il pattern come lo scriveresti tra
            le barre: <C>\d+</C>, non il doppio <C>\\d+</C> che serve dentro una stringa nel codice
            sorgente.
          </Item>
          <Item>
            <strong>Le corrispondenze vuote vengono elencate.</strong> I pattern che possono non
            trovare nulla, come <C>a*</C> o <C>^</C>, trovano anche la stringa vuota tra i
            caratteri. Dopo ogni corrispondenza vuota lo strumento avanza di un carattere, come fa{" "}
            <C>String.prototype.matchAll</C>, quindi <C>a*</C> su <C>baac</C> dà 4 corrispondenze:{" "}
            <C>&quot;&quot;</C> a 0, <C>&quot;aa&quot;</C> a 1, <C>&quot;&quot;</C> a 3 e{" "}
            <C>&quot;&quot;</C> a 4. Con <C>u</C> o <C>v</C> avanza di un intero code point, quindi
            un&apos;emoji non viene mai spezzata.
          </Item>
          <Item>
            <strong>I risultati lunghi hanno un limite.</strong> Il conteggio include tutte le
            corrispondenze, ma solo le prime 1,000 vengono elencate e copiate, con una nota che lo
            segnala.
          </Item>
        </List>
      </Section>

      <Section title="Pattern per dati Web3">
        <P>
          Un modo rapido per estrarre valori hex da log, trace o pagine di un explorer è una
          classe di caratteri a lunghezza fissa. <C>0x[0-9a-fA-F]{"{40}"}</C> trova gli indirizzi
          EVM:
        </P>
        <Pre label="Stringa di test">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="Corrispondenze (1)">{`
Corrispondenza 1: "0x52908400098527886E0F7030069857D2E4169EE7"
Posizione: 3
`}</Pre>
        <P>
          Usa <C>{"0x[0-9a-fA-F]{64}"}</C> per gli hash delle transazioni e gli storage slot, e{" "}
          <C>{"0x[0-9a-fA-F]{8}"}</C> per i selettori di funzione. Una regex controlla solo la
          forma: per verificare il checksum di un indirizzo, usa lo strumento{" "}
          <ToolLink id="address-checksum" locale="it">checksum degli indirizzi</ToolLink>.
        </P>
      </Section>

      <Section title="Strumenti correlati e privacy">
        <P>
          Ti serve un pattern di partenza per email, URL o date? Il{" "}
          <ToolLink id="regex-generator" locale="it">generatore di regex</ToolLink> crea quelli
          comuni con una spiegazione. Per ripulire le righe trovate, ordinale e rimuovi i
          duplicati con l&apos;
          <ToolLink id="line-sorter" locale="it">ordinatore di righe</ToolLink>.
        </P>
        <P>
          Pattern e stringhe di test vengono valutati dal motore JavaScript del tuo browser. Lo
          strumento non li usa in alcuna richiesta di rete e non salva nulla, quindi puoi provare
          righe di log reali.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quale variante di regex usa questo tester?",
      answer:
        "JavaScript. Il pattern viene compilato con il RegExp del browser, quindi sintassi, flag e messaggi di errore sono gli stessi di JavaScript nel browser e di Node.js. Lookbehind, gruppi con nome ed escape di proprietà Unicode funzionano nei browser attuali.",
    },
    {
      question: "Perché la mia regex trova solo la prima corrispondenza?",
      answer:
        "Manca il flag g. Senza g viene elencata solo la prima corrispondenza. Il campo Flag parte con g, quindi controlla che non sia stato rimosso.",
    },
    {
      question: "Come trovo corrispondenze su più righe?",
      answer:
        "Aggiungi m perché ^ e $ corrispondano all'inizio e alla fine di ogni riga, e aggiungi s perché il punto corrisponda anche agli a capo.",
    },
    {
      question: "Che cosa significa Posizione nei risultati?",
      answer:
        "È l'indice, a partire da zero, del primo carattere della corrispondenza nella stringa di test. La posizione 0 è il primissimo carattere.",
    },
    {
      question: "Le mie stringhe di test vengono inviate a un server?",
      answer:
        "No. Il confronto avviene nel tuo browser con il suo motore regex, e lo strumento non invia né salva ciò che scrivi.",
    },
  ],
};
