import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/morse-code-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Traduttore di codice Morse con audio",
  features: [
    "Traduci il testo in codice Morse",
    "Decodifica il codice Morse in testo",
    "Lettere, cifre e 18 segni di punteggiatura",
    "Riproduci il codice Morse come tono a 600 Hz",
    "Tabella di riferimento integrata per A-Z e 0-9",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Traduci il testo in codice Morse e viceversa">
        <P>
          Scegli <strong>Da testo a Morse</strong> o <strong>Da Morse a testo</strong>, scrivi o
          incolla il tuo input e premi <strong>Converti in Morse</strong> o{" "}
          <strong>Converti in testo</strong>. Il risultato compare sotto con un pulsante per
          copiarlo. <strong>Reimposta</strong> svuota l&apos;input e il risultato e ferma
          un&apos;eventuale riproduzione. Sotto lo strumento, il{" "}
          <strong>Riferimento codice Morse</strong> elenca i codici dalla A alla Z e da 0 a 9.
        </P>
        <Pre label="Da testo a Morse">{`
Hello, World!

.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--
`}</Pre>
        <P>
          L&apos;output usa <C>.</C> per il punto e <C>-</C> per la linea, uno spazio tra le
          lettere e <C>/</C> tra le parole. Maiuscole e minuscole danno lo stesso codice, perché
          il Morse non distingue tra maiuscole e minuscole.
        </P>
        <P>
          Gli a capo vengono mantenuti. Ogni riga viene tradotta separatamente, quindi un testo
          su più righe dà Morse sullo stesso numero di righe, e decodificare quel Morse
          ripristina gli a capo:
        </P>
        <Pre label="Due righe">{`
Hello
World

.... . .-.. .-.. ---
.-- --- .-. .-.. -..
`}</Pre>
      </Section>

      <Section title="Decodificare il codice Morse">
        <P>
          Scrivi il codice nello stesso modo: punti e linee, un solo spazio tra le lettere e{" "}
          <C>/</C> tra le parole. Anche due spazi di fila contano come separazione tra parole, e
          ogni riga di Morse si decodifica in una riga di testo. Il testo decodificato esce in
          maiuscolo.
        </P>
        <Table
          caption="Esempi di decodifica"
          head={["Input codice Morse", "Output testo"]}
          rows={[
            [<C key="i">... --- ...</C>, <C key="o">SOS</C>],
            [<C key="i">.... . .-.. .-.. --- / .-- --- .-. .-.. -..</C>, <C key="o">HELLO WORLD</C>],
            [<C key="i">{".-  -..."}</C>, <C key="o">A B</C>],
            [<C key="i">........ .-</C>, <C key="o">?A</C>],
          ]}
        />
        <P>
          Un codice che non corrisponde a nessun carattere viene mostrato come <C>?</C>, il che
          rende facile trovare gli errori di battitura. Solo il punto e il trattino ASCII vengono
          letti come punto e linea. I codici copiati da una pagina che usa il pallino <C>•</C> o
          il segno meno <C>−</C>, o che separa le lettere con <C>|</C>, si decodificano come{" "}
          <C>?</C>; sostituisci prima quei caratteri.
        </P>
      </Section>

      <Section title="Caratteri supportati">
        <P>
          Il traduttore conosce le 26 lettere, le 10 cifre e 18 segni di punteggiatura:{" "}
          <C>{`. , ? ' ! / ( ) & : ; = + - _ " $ @`}</C>. Le lettere, le cifre e la maggior parte
          della punteggiatura seguono lo standard internazionale,{" "}
          <Ext href="https://www.itu.int/rec/R-REC-M.1677-1-200910-I/">ITU-R M.1677-1</Ext>.
          Alcuni simboli, come <C>!</C>, <C>$</C>, <C>_</C> e <C>;</C>, non sono in quella
          raccomandazione ma sono molto usati dai radioamatori.
        </P>
        <Table
          caption="Codici di punteggiatura selezionati"
          head={["Carattere", "Codice", "Carattere", "Codice"]}
          rows={[
            [<C key="a">.</C>, <C key="b">.-.-.-</C>, <C key="c">?</C>, <C key="d">..--..</C>],
            [<C key="a">,</C>, <C key="b">--..--</C>, <C key="c">@</C>, <C key="d">.--.-.</C>],
            [<C key="a">/</C>, <C key="b">-..-.</C>, <C key="c">=</C>, <C key="d">-...-</C>],
          ]}
        />
        <P>Durante la codifica, i caratteri fuori da questo insieme vengono omessi senza avviso:</P>
        <List>
          <Item>
            Lettere accentate, altri sistemi di scrittura e simboli come <C>#</C> vengono
            scartati, ma gli spazi attorno producono comunque separazioni tra parole:{" "}
            <C># ok</C> diventa <C>/ --- -.-</C>.
          </Item>
          <Item>
            I prosign non sono supportati. <C>SOS</C> viene codificato come tre lettere con
            pause, <C>... --- ...</C>, mentre gli operatori radio lo trasmettono come un unico
            segnale senza interruzioni.
          </Item>
        </List>
      </Section>

      <Section title="Ascoltare il codice">
        <P>
          Dopo aver convertito il testo in Morse, premi <strong>Riproduci audio</strong> per
          ascoltarlo; durante la riproduzione il pulsante diventa <strong>Ferma audio</strong>. Il
          suono viene generato nel browser con la Web Audio API come tono sinusoidale a 600 Hz:
        </P>
        <List>
          <Item>un punto dura 80 ms e una linea 240 ms, tre volte tanto;</Item>
          <Item>la pausa tra i punti e le linee di una stessa lettera è di 80 ms (1 unità);</Item>
          <Item>
            la pausa tra le lettere è di 240 ms (3 unità) e tra le parole di 560 ms (7 unità). Un
            a capo viene riprodotto come pausa tra parole.
          </Item>
        </List>
        <P>
          Questi sono i tempi standard, e un punto da 80 ms corrisponde a una velocità di 15
          parole al minuto secondo il consueto standard PARIS, quindi la riproduzione serve anche
          per esercitarsi con i tempi.
        </P>
      </Section>

      <Section title="Com'è strutturato il codice Morse">
        <P>
          Il codice Morse assegna codici brevi alle lettere frequenti: <C>E</C> è un solo punto e{" "}
          <C>T</C> una sola linea, mentre lettere più rare come <C>Q</C> (<C>--.-</C>) richiedono
          quattro elementi. Il resto del significato è affidato ai tempi: una linea dura quanto
          tre punti, la pausa all&apos;interno di una lettera dura un punto, quella tra le
          lettere tre punti e quella tra le parole sette punti. Il Morse scritto sostituisce
          queste pause con spazi e barre.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Traduzione e audio vengono eseguiti entrambi nel tuo browser. Lo strumento non invia
          nulla in rete e non salva nulla.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="it">
              Convertitore da binario a testo
            </ToolLink>{" "}
            per un altro codice fatto di due simboli.
          </Item>
          <Item>
            <ToolLink id="rot13" locale="it">
              Codificatore ROT13
            </ToolLink>{" "}
            per una semplice sostituzione di lettere.
          </Item>
          <Item>
            <ToolLink id="ascii-art" locale="it">
              Generatore di ASCII art
            </ToolLink>{" "}
            per grandi banner di testo.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come traduco un testo in codice Morse?",
      answer:
        "Scegli Da testo a Morse, scrivi il testo e premi Converti in Morse. Le lettere sono separate da spazi e le parole da una barra, per esempio SOS diventa ... --- ...",
    },
    {
      question: "Come decodifico il codice Morse?",
      answer:
        "Scegli Da Morse a testo, inserisci punti e linee con uno spazio tra le lettere e una barra tra le parole, e premi Converti in testo. I codici sconosciuti vengono mostrati come punto interrogativo.",
    },
    {
      question: "Il traduttore mantiene gli a capo?",
      answer:
        "Sì. Ogni riga viene tradotta separatamente, quindi Hello e World su due righe diventano .... . .-.. .-.. --- e .-- --- .-. .-.. -.. su due righe, e la decodifica restituisce di nuovo HELLO e WORLD su due righe.",
    },
    {
      question: "Posso ascoltare il codice Morse?",
      answer:
        "Sì. Dopo aver convertito il testo in Morse, premi Riproduci audio. Il codice viene riprodotto come tono a 600 Hz con punti da 80 ms, circa 15 parole al minuto, con le pause standard di 1, 3 e 7 durate di punto. Ferma audio lo interrompe.",
    },
    {
      question: "Quali caratteri sono supportati?",
      answer:
        "Le lettere dalla A alla Z, le cifre da 0 a 9 e 18 segni di punteggiatura: . , ? ' ! / ( ) & : ; = + - _ \" $ @. Gli altri caratteri, come le lettere accentate, vengono saltati durante la codifica, mentre gli a capo vengono mantenuti.",
    },
  ],
};
