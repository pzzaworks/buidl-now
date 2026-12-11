import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "Generatore di testo in ASCII art",
  features: [
    "Trasforma il testo in banner ASCII art mentre scrivi",
    "10 font FIGlet: Standard, Banner, Doom, Big, Slant, Small, Script, Mini, Block e Lean",
    "Output in testo semplice da copiare in codice, README e terminali",
    "Pannello di anteprima scuro",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Creare ASCII art da un testo">
        <P>
          Scrivi una parola o una riga breve in <strong>Testo di input</strong> e scegli un font
          in <strong>Stile del font</strong>. L&apos;arte compare mentre scrivi in{" "}
          <strong>Output ASCII art</strong>, che ha un pulsante per copiare, e di nuovo in un
          pannello <strong>Anteprima</strong> con testo chiaro su sfondo scuro, più o meno come
          appare in un terminale. <strong>Reimposta</strong> cancella il testo e torna al font
          Standard.
        </P>
        <P>
          L&apos;output è testo semplice composto da normali caratteri della tastiera come{" "}
          <C>_</C>, <C>|</C>, <C>/</C> e <C>#</C>, quindi si può incollare ovunque venga usato un
          font a spaziatura fissa. Ecco <C>Hi</C> nel font Standard, incollato in un commento
          JavaScript:
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>La stessa parola in Small e Mini, come commenti di shell:</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="I font">
        <P>
          L&apos;arte viene disegnata da{" "}
          <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext>, un port JavaScript di{" "}
          <Ext href="http://www.figlet.org/">FIGlet</Ext>, il programma che crea banner di testo
          dal 1991. Ogni font è un file di font FIGlet che definisce ogni carattere come un
          piccolo blocco di righe, più le regole su come le lettere vicine possono sovrapporsi.
          Lo strumento usa la spaziatura predefinita di ciascun font.
        </P>
        <Table
          caption="I dieci font e l'altezza del loro output"
          head={["Font", "Aspetto", "Righe per Hi"]}
          rows={[
            ["Standard", "Il classico aspetto FIGlet, disegnato con | e _", "6"],
            ["Small", "Una versione compatta di Standard", "5"],
            ["Mini", "Due righe di tratti, il font più piccolo tra questi", "4"],
            ["Big", "Una versione più alta di Standard", "8"],
            ["Doom", "Lettere alte come Big, con angoli smussati", "8"],
            ["Slant", "Lettere in corsivo inclinate verso destra, disegnate con / e _", "6"],
            ["Banner", "Lettere disegnate con caratteri #", "8"],
            ["Block", "Lettere disegnate con tratti _|", "8"],
            ["Lean", "Lettere inclinate disegnate con tratti _/", "8"],
            ["Script", "Lettere sottili, in stile scrittura a mano", "7"],
          ]}
        />
        <P>
          Il numero di righe include le righe vuote di riempimento che alcuni font aggiungono
          sopra o sotto le lettere. Ogni font è più largo del testo semplice, quindi controlla la
          larghezza di un testo lungo prima di incollarlo in un terminale che va a capo a 80
          colonne.
        </P>
      </Section>

      <Section title="Caratteri che non vengono disegnati">
        <P>
          I font FIGlet coprono i caratteri ASCII stampabili, e alcuni aggiungono qualche lettera
          accentata. I caratteri che un font non definisce vengono saltati senza errori:
        </P>
        <List>
          <Item>
            Le emoji spariscono: in <C>Hello 😀 World</C> vengono disegnate solo le due parole e
            gli spazi attorno all&apos;emoji.
          </Item>
          <Item>
            I simboli fuori dall&apos;ASCII, come <C>€</C> nel font Standard, non producono alcun
            output quando sono l&apos;unico input.
          </Item>
          <Item>Le scritture non latine come il cirillico, il greco o il cinese non vengono disegnate.</Item>
        </List>
        <P>
          Ogni riga dell&apos;arte ha anche bisogno di un font a spaziatura fissa per restare
          allineata. Nei font proporzionali, come quelli della maggior parte delle app di chat e
          dei programmi di videoscrittura, le lettere si scompongono. Racchiudi l&apos;arte in un
          blocco di codice (tre backtick in Markdown) quando la incolli in un README, in una
          issue o in una chat.
        </P>
      </Section>

      <Section title="Dove si usano i banner ASCII">
        <List>
          <Item>
            <strong>Strumenti CLI e server</strong> ne stampano uno all&apos;avvio con nome e
            versione.
          </Item>
          <Item>
            <strong>File sorgente</strong>: li usano come intestazioni di sezione in file di
            configurazione lunghi o come firma in cima a un contratto o a uno script.
          </Item>
          <Item>
            <strong>README</strong>: li usano come logo testuale che funziona senza immagini.
          </Item>
          <Item>
            <strong>Log</strong>: li usano per segnare l&apos;inizio di un deploy o di
            un&apos;esecuzione dei test, così è facile trovarlo scorrendo.
          </Item>
        </List>
        <P>
          Il rendering avviene nel tuo browser con font inclusi nella pagina; il testo non viene
          inviato da nessuna parte.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="ascii-table" locale="it">Tabella ASCII</ToolLink> per consultare i
            codici dei caratteri.
          </Item>
          <Item>
            <ToolLink id="readme-generator" locale="it">Generatore di README</ToolLink> per
            costruire il resto del README attorno al tuo banner.
          </Item>
          <Item>
            <ToolLink id="morse-code" locale="it">Traduttore di codice Morse</ToolLink> e{" "}
            <ToolLink id="binary-text" locale="it">convertitore di testo in binario</ToolLink> per
            altri modi di scrivere il testo.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come creo ASCII art da un testo?",
      answer:
        "Scrivi il testo, scegli uno dei 10 font e copia il risultato da Output ASCII art. L'arte si aggiorna mentre scrivi.",
    },
    {
      question: "Che cos'è FIGlet?",
      answer:
        "FIGlet è un programma del 1991 che disegna lettere grandi con caratteri normali usando file di font. Questo strumento usa figlet.js, un port JavaScript, con 10 font FIGlet inclusi.",
    },
    {
      question: "Perché alcuni caratteri non compaiono?",
      answer:
        "I font FIGlet definiscono solo l'ASCII stampabile e qualche lettera in più. Emoji, la maggior parte dei simboli fuori dall'ASCII e le scritture non latine vengono saltati senza errori.",
    },
    {
      question: "Perché la mia ASCII art sembra rotta dopo averla incollata?",
      answer:
        "L'ASCII art ha bisogno di un font a spaziatura fissa. Incollala in un blocco di codice o in un terminale; nei font proporzionali le colonne non sono più allineate.",
    },
  ],
};
