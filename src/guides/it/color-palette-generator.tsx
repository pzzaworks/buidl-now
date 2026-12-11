import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every color value below is asserted in
// src/tools/__tests__/color-palette-generator-guide.test.tsx, with Math.random
// fixed so the base color is #3B82F6.

export const guide: ToolGuide = {
  heading: "Generatore di palette di colori: casuali, complementari, analoghe e monocromatiche",
  features: [
    "Palette casuali da 2 a 10 colori",
    "Palette complementari, analoghe e monocromatiche a partire da un colore base casuale",
    "Ogni colore mostrato in HEX, RGB e HSL",
    "Copia un codice HEX o tutti, uno per riga",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Generare una palette di colori">
        <P>
          Scegli un <strong>Tipo di palette</strong>, poi premi <strong>Genera palette</strong>.
          Ogni colore compare come campione con il suo codice HEX (in maiuscolo), un valore{" "}
          <C>rgb()</C> e un valore <C>hsl()</C>. Il pulsante rotondo accanto a un codice HEX copia
          quel singolo colore, e <strong>Copia tutti i codici hex</strong> copia ogni codice HEX
          della palette, uno per riga, pronto per un file di design token o per un elenco di
          custom property CSS. Entrambi confermano la copia: il pulsante rotondo mostra un segno di
          spunta e Copia tutti i codici hex diventa <strong>Copiato!</strong> per due secondi.
        </P>
        <P>
          Ogni pressione parte da un nuovo colore casuale, quindi non puoi bloccare un colore che
          ti piace e rigenerare il resto. Copia i codici che vuoi tenere prima di generare di
          nuovo.
        </P>
        <Table
          caption="Tipi di palette e quanti colori produce ciascuno"
          head={["Tipo di palette", "Colori", "Come vengono costruiti"]}
          rows={[
            ["Casuale", "Da 2 a 10", "Ogni colore è un valore RGB casuale indipendente"],
            ["Complementare", "2", "Un colore base casuale e la tonalità opposta (a 180 gradi)"],
            ["Analoga", "3", "Un colore base casuale e le tonalità a 30 gradi da entrambi i lati"],
            ["Monocromatica", "5", "Il colore base e altri quattro livelli di luminosità della sua tonalità"],
          ]}
        />
        <P>
          <strong>Numero di colori (2-10)</strong> compare solo per Casuale e accetta un numero
          intero da 2 a 10. Qualsiasi altro valore, come 0, 1, 25, 2.5 o un campo vuoto, mostra{" "}
          <strong>Inserisci un numero intero da 2 a 10.</strong> sotto il campo e disattiva Genera
          palette finché non viene corretto, così non ottieni mai un numero di colori diverso da
          quello richiesto.
        </P>
      </Section>

      <Section title="Come funziona ogni tipo di palette">
        <P>
          Gli schemi sono rotazioni sulla ruota dei colori HSL, dove la tonalità è un angolo da 0
          a 360 gradi e saturazione e luminosità sono percentuali. HSL è definito nel{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext>
          . Con lo stesso colore base, <C>#3B82F6</C> (<C>hsl(217, 91%, 60%)</C>), lo strumento
          produce:
        </P>
        <Pre label="Complementare">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="Analoga">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="Monocromatica">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          Complementare mantiene saturazione e luminosità e ruota la tonalità di 180 gradi, da 217
          a 37, quindi a un blu chiaro corrisponde un arancione altrettanto chiaro. Analoga
          mantiene saturazione e luminosità e sposta la tonalità di +30 e -30 gradi.
        </P>
        <P>
          Monocromatica mantiene tonalità e saturazione e parte da livelli fissi di luminosità del
          20, 35, 50, 65 e 80 per cento. Il colore base prende sempre il posto del livello più
          vicino alla propria luminosità, così compare nella sua stessa palette e le sfumature
          restano ordinate dalla più scura alla più chiara. Qui la base al 60% sostituisce il
          livello del 65%.
        </P>
        <P>
          I colori generati partono dai valori HSL della base arrotondati a numeri interi. La
          riconversione in RGB può quindi cadere a un passo da una rotazione matematicamente
          esatta, il che non conta a livello visivo ma spiega piccole differenze rispetto ad altri
          strumenti. Per controllare un codice HEX in un altro formato, usa il{" "}
          <ToolLink id="color-converter" locale="it">convertitore di colori</ToolLink>.
        </P>
      </Section>

      <Section title="Insidie comuni">
        <List>
          <Item>
            <strong>Casuale significa casuale.</strong> La modalità Casuale estrae ogni canale da{" "}
            <C>Math.random()</C> senza alcuna regola di armonia, quindi è una fonte rapida di
            idee, non uno schema finito. Usa una delle altre modalità quando i colori devono essere
            in relazione tra loro.
          </Item>
          <Item>
            <strong>Il contrasto non viene verificato.</strong> I colori vicini in una palette
            analoga possono essere troppo simili per un testo su uno sfondo. Verifica le coppie di
            testo e sfondo rispetto al{" "}
            <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">contrasto minimo WCAG</Ext>{" "}
            (4,5:1 per il testo normale) prima di usarle.
          </Item>
          <Item>
            <strong>Basi molto scure o grigie.</strong> Quando la base ha una saturazione bassa,
            anche ogni colore analogo e monocromatico è vicino al grigio, perché la saturazione
            viene copiata invariata.
          </Item>
          <Item>
            <strong>Il numero vale solo per Casuale.</strong> Le altre modalità restituiscono
            sempre 2, 3 o 5 colori, qualunque cosa indicasse il campo prima del cambio.
          </Item>
        </List>
      </Section>

      <Section title="Usare i colori">
        <P>
          Copia tutti i codici hex fornisce semplici righe come <C>#3B82F6</C>, che si inseriscono
          direttamente in un elenco di custom property CSS o in un file di tema. Da lì, crea uno
          sfondo con il{" "}
          <ToolLink id="gradient-generator" locale="it">generatore di gradienti CSS</ToolLink>, un
          anello di focus colorato con il{" "}
          <ToolLink id="box-shadow-generator" locale="it">generatore di box-shadow</ToolLink>,
          oppure un&apos;icona del sito con i colori della palette con il{" "}
          <ToolLink id="favicon-generator" locale="it">generatore di favicon</ToolLink>. Per
          partire da colori che hai già in uno screenshot o in un logo, prelevali con il{" "}
          <ToolLink id="image-color-picker" locale="it">selettore di colori da immagine</ToolLink>.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Le palette vengono generate da JavaScript nel tuo browser. Lo strumento non fa richieste
          di rete, non salva nulla e non ha link di condivisione, quindi nulla dei colori che
          generi lascia il tuo dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come genero una palette di colori?",
      answer:
        "Scegli Casuale, Complementare, Analoga o Monocromatica in Tipo di palette e premi Genera palette. Ogni colore viene mostrato in HEX, RGB e HSL, e Copia tutti i codici hex copia l'intera palette con un codice per riga.",
    },
    {
      question: "Quanti colori può avere una palette?",
      answer:
        "Le palette casuali hanno da 2 a 10 colori, impostati in Numero di colori. Complementare dà sempre 2 colori, Analoga 3 e Monocromatica 5.",
    },
    {
      question: "Qual è la differenza tra colori analoghi e monocromatici?",
      answer:
        "I colori analoghi hanno tonalità vicine, qui a 30 gradi da entrambi i lati della base, con la stessa saturazione e luminosità. I colori monocromatici condividono una tonalità e una saturazione e differiscono solo per la luminosità: il colore base più quattro dei livelli 20, 35, 50, 65 e 80 per cento, con la base che sostituisce il livello più vicino alla propria luminosità.",
    },
    {
      question: "Come viene calcolato il colore complementare?",
      answer:
        "La tonalità viene ruotata di 180 gradi sulla ruota dei colori HSL mentre saturazione e luminosità restano invariate, quindi #3B82F6, hsl(217, 91%, 60%), dà #F6AF3C, hsl(37, 91%, 60%). Ogni campione mostra i propri valori HEX, RGB e HSL.",
    },
    {
      question: "Il generatore di palette verifica il contrasto dei colori?",
      answer:
        "No. Non misura il contrasto tra i colori, quindi verifica le coppie di testo e sfondo rispetto al minimo WCAG di 4,5:1 per il testo normale prima di usarle.",
    },
  ],
};
