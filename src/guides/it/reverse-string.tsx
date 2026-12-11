import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Inverti stringa: scrivi un testo al contrario online",
  features: [
    "Inverte il testo carattere per carattere mentre scrivi",
    "Emoji, bandiere e lettere accentate restano intatte",
    "Funziona con testo su più righe",
    "Riporta il testo invertito nell'input",
    "Conteggio di caratteri e parole dell'input",
    "Copia il testo invertito con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Inverti qualsiasi testo">
        <P>
          Scrivi o incolla in <strong>Testo di input</strong> e la versione invertita compare in{" "}
          <strong>Testo invertito</strong> mentre scrivi, con un pulsante di copia. Non c&apos;è
          nessun pulsante da premere. Sotto i due campi, <strong>Caratteri</strong> e{" "}
          <strong>Parole</strong> mostrano i conteggi dell&apos;input.
        </P>
        <Pre label="Testo di input → Testo invertito">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          Qui <strong>Caratteri</strong> mostra 13 e <strong>Parole</strong> mostra 2. Le parole
          vengono contate come sequenze di testo separate da spazi, tabulazioni o a capo, quindi
          la punteggiatura resta parte della parola a cui è attaccata.
        </P>
        <List>
          <Item>
            <strong>Inverti input/output</strong> copia il testo invertito nell&apos;input, che
            quindi viene invertito di nuovo. Scambiando <C>stressed</C> ottieni <C>desserts</C>{" "}
            nell&apos;input e di nuovo <C>stressed</C> nell&apos;output. Il pulsante è disattivato
            quando non c&apos;è nulla da scambiare.
          </Item>
          <Item>
            <strong>Reimposta</strong> svuota l&apos;input e, con esso, l&apos;output e i
            conteggi.
          </Item>
        </List>
      </Section>

      <Section title="Che cosa viene invertito">
        <P>
          L&apos;intero input viene invertito come un&apos;unica stringa, spazi, punteggiatura e a
          capo compresi. Questo significa che si inverte l&apos;ordine delle righe oltre alle
          lettere al loro interno, e si inverte anche l&apos;ordine delle parole. Lo strumento non
          inverte l&apos;ordine delle parole lasciando leggibile ciascuna parola.
        </P>
        <Table
          caption="Esempi di testo invertito"
          head={["Testo di input", "Testo invertito", "Nota"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "Anche punteggiatura e spazi si spostano"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "Un palindromo: stesse lettere, ma gli spazi finiscono altrove"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "Un bifronte: un'altra parola letta al contrario"],
            [<C key="i">first / second (due righe)</C>, <C key="o">dnoces / tsrif</C>, "La seconda riga viene per prima"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "Invertito per carattere, non per byte"],
          ]}
        />
        <P>
          L&apos;ultima riga è importante per i dati hex. Invertire <C>0x1234</C> carattere per
          carattere dà <C>4321x0</C>, che non è uno scambio di byte: i byte <C>12 34</C> in ordine
          inverso sono <C>34 12</C>. Se stai convertendo tra big-endian e little-endian, inverti
          invece i byte a coppie di cifre hex.
        </P>
      </Section>

      <Section title="Emoji e lettere accentate">
        <P>
          Lo strumento inverte i grapheme cluster, le unità che chi legge percepisce come un solo
          carattere, come definito dalle regole di{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">segmentazione del testo Unicode</Ext>.
          Molti caratteri sono memorizzati come più di una code unit, e invertire le code unit
          grezze li spezzerebbe. Mantenere interi i cluster significa che:
        </P>
        <List>
          <Item>
            <strong>Le emoji restano intatte.</strong> <C>a😀b</C> diventa <C>b😀a</C>. Le
            bandiere, le emoji di famiglia costruite con i joiner e le emoji con il tono della
            pelle sono ciascuna un unico cluster, quindi <C>🇹🇷 👨‍👩‍👧 👍🏽</C> diventa{" "}
            <C>👍🏽 👨‍👩‍👧 🇹🇷</C>.
          </Item>
          <Item>
            <strong>Gli accenti restano sulla loro lettera.</strong> Se <C>café</C> è scritto come{" "}
            <C>e</C> più l&apos;accento combinante U+0301, l&apos;accento si sposta insieme alla{" "}
            <C>e</C> e il risultato è <C>éfac</C>, lo stesso che con la <C>é</C> precomposta
            (U+00E9).
          </Item>
          <Item>
            <strong>Caratteri conta ciò che vedi.</strong> Un&apos;emoji conta come 1, quindi{" "}
            <C>a😀b</C> mostra 3 e <C>🇹🇷 👨‍👩‍👧 👍🏽</C> mostra 5, spazi compresi.
          </Item>
        </List>
        <P>
          Per fare lo stesso nel tuo codice, dividi il testo con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          invece che con <C>split(&quot;&quot;)</C>:
        </P>
        <Pre label="JavaScript: inversione per grapheme cluster">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="Quando è utile il testo invertito">
        <List>
          <Item>Verificare se una parola o una frase è un palindromo.</Item>
          <Item>Produrre stringhe di test per parser, indici di ricerca e routine di ordinamento.</Item>
          <Item>Enigmi, giochi di parole e semplici effetti di testo speculare.</Item>
        </List>
        <P>
          Invertire non è cifratura né offuscamento: chiunque può annullarlo con lo stesso
          strumento.
        </P>
      </Section>

      <Section title="Strumenti di testo correlati">
        <P>
          Per un&apos;altra semplice trasformazione delle lettere, prova il{" "}
          <ToolLink id="rot13" locale="it">cifrario ROT13</ToolLink>. Per vedere le code unit e
          gli escape dietro un&apos;emoji o un accento, usa il{" "}
          <ToolLink id="unicode-escape" locale="it">codificatore di escape Unicode</ToolLink> o il{" "}
          <ToolLink id="hex-text" locale="it">codificatore hex</ToolLink>. Per cambiare maiuscole e
          minuscole, usa il{" "}
          <ToolLink id="case-converter" locale="it">convertitore di maiuscole/minuscole</ToolLink>,
          e per le statistiche su parole, frasi e tempo di lettura, l&apos;
          <ToolLink id="text-analyzer" locale="it">analizzatore di testo</ToolLink>.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Il testo viene invertito nel tuo browser mentre scrivi. Lo strumento non usa il tuo
          input in alcuna richiesta di rete e non lo salva.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come inverto una stringa online?",
      answer:
        "Scrivi o incolla il tuo testo in Testo di input. La versione invertita compare subito in Testo invertito, con un pulsante di copia. Inverti input/output riporta il risultato nell'input.",
    },
    {
      question: "Inverte le parole o le lettere?",
      answer:
        "Le lettere. L'intero testo viene invertito carattere per carattere, spazi e a capo compresi, quindi vengono capovolte sia le lettere all'interno di ogni parola sia l'ordine delle parole.",
    },
    {
      question: "Funziona con emoji e lettere accentate?",
      answer:
        "Sì. Lo strumento inverte i grapheme cluster invece delle code unit UTF-16, quindi emoji, bandiere, toni della pelle e lettere con accenti combinanti restano intatti. a😀b diventa b😀a, e l'emoji conta come un solo carattere.",
    },
    {
      question: "Come verifico se una parola è un palindromo?",
      answer:
        "Incollala e confronta l'input con il testo invertito: racecar invertito dà racecar. Per le frasi, prima rimuovi spazi e punteggiatura e porta tutto in minuscolo o in maiuscolo, perché il testo viene invertito esattamente come è scritto, quindi never odd or even torna come neve ro ddo reven.",
    },
  ],
};
