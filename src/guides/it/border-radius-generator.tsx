import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di border-radius CSS per angoli arrotondati",
  features: [
    "Uno slider per ogni angolo, oppure tutti e quattro collegati",
    "Unità px, % e rem, convertite quando cambi unità",
    "12 preset, dagli angoli squadrati alle forme a blob e a foglia",
    "Shorthand border-radius più breve possibile, da uno a quattro valori",
    "Proprietà dei singoli angoli e una classe Tailwind",
    "Anteprima dal vivo con colore e dimensione regolabili",
  ],
  body: (
    <>
      <Section title="Arrotondare gli angoli di un elemento">
        <P>
          Scegli un&apos;<strong>Unità</strong> (px, % o rem) e trascina gli slider{" "}
          <strong>In alto a sinistra</strong>, <strong>In alto a destra</strong>,{" "}
          <strong>In basso a sinistra</strong> e <strong>In basso a destra</strong>. Finché{" "}
          <strong>Collega tutti gli angoli</strong> è spuntato, muovere uno slider qualsiasi
          imposta tutti e quattro gli angoli a quel valore; togli la spunta per modellare ogni
          angolo singolarmente. Gli slider arrivano fino a 100 per px e %, con numeri interi, e
          fino a 10 per rem a passi di 0.125rem, quindi valori come <C>0.375rem</C> e{" "}
          <C>0.5rem</C> sono raggiungibili con lo slider.
        </P>
        <P>
          L&apos;<strong>Anteprima</strong> mostra un quadrato nel{" "}
          <strong>Colore dell&apos;anteprima</strong>, largo da 50 a 250px a seconda della{" "}
          <strong>Dimensione dell&apos;anteprima</strong>. Il risultato viene fornito in tre
          forme. Con il valore iniziale di 12px su ogni angolo:
        </P>
        <Pre label="Codice CSS / Proprietà dei singoli angoli / Classe Tailwind">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="Come viene scritto lo shorthand">
        <P>
          <C>border-radius</C> accetta da uno a quattro valori, definiti nel{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . I valori mancanti vengono copiati dall&apos;angolo opposto, e lo strumento scrive
          sempre la forma più breve che produce la stessa forma:
        </P>
        <Table
          caption="Forme dello shorthand border-radius"
          head={["Valori", "Angoli", "Esempio dallo strumento"]}
          rows={[
            ["1", "Tutti e quattro", <C key="e">12px</C>],
            ["2", "In alto a sinistra e in basso a destra, poi in alto a destra e in basso a sinistra", <C key="e">30px 70px</C>],
            ["3", "In alto a sinistra, poi in alto a destra e in basso a sinistra, poi in basso a destra", <C key="e">20px 12px 4px</C>],
            ["4", "In alto a sinistra, in alto a destra, in basso a destra, in basso a sinistra (in senso orario)", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          Fai attenzione all&apos;ordine. La forma a quattro valori procede in senso orario
          partendo dall&apos;angolo in alto a sinistra, ma gli slider sullo schermo sono disposti
          a griglia, con In basso a sinistra prima di In basso a destra. Quando li confronti con
          il CSS, leggi i nomi degli angoli, non la posizione degli slider.
        </P>
        <P>
          Quando gli angoli sono diversi, il campo Tailwind elenca una classe per angolo, per
          esempio <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>.
        </P>
      </Section>

      <Section title="Preset">
        <Table
          caption="I preset e il CSS che producono"
          head={["Preset", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          Ogni preset imposta la propria unità oltre ai propri valori, qualunque unità fosse
          selezionata prima, quindi ticket dà sempre <C>8px 8px 0px 0px</C>. Le forme blob e leaf
          usano % per mantenere le proporzioni a qualsiasi dimensione dell&apos;elemento; le altre
          usano px. Full e pill producono lo stesso CSS: full riprende il nome di{" "}
          <C>rounded-full</C> di Tailwind, pill dà il nome alla forma che crea su un elemento
          largo.
        </P>
        <P>
          I preset con quattro angoli uguali lasciano <strong>Collega tutti gli angoli</strong>{" "}
          come l&apos;hai impostato. Blob-1, blob-2, ticket e leaf hanno angoli diversi, quindi
          tolgono la spunta: il movimento successivo di uno slider cambia solo quell&apos;angolo
          invece di appiattire la forma su un unico valore. Dopo ticket, portare In alto a
          sinistra a 16 dà <C>16px 8px 0px 0px</C>.
        </P>
      </Section>

      <Section title="Pillola, cerchio e percentuali">
        <P>
          Un raggio in percentuale si misura rispetto alla dimensione dell&apos;elemento stesso:
          in orizzontale rispetto alla sua larghezza e in verticale rispetto alla sua altezza.
          Sull&apos;anteprima quadrata, <C>50%</C> crea un cerchio, ma su un pulsante largo crea
          un&apos;ellisse, non una pillola. Per una vera forma a pillola con lati dritti ed
          estremità arrotondate, il preset pill usa una lunghezza molto grande, <C>9999px</C>.
          Quando le curve di angoli adiacenti si sovrapporrebbero, i browser riducono tutti i
          raggi finché non ci stanno, come descritto nelle regole di{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">sovrapposizione degli angoli</Ext>{" "}
          della specifica, quindi ogni estremità diventa un semicerchio.
        </P>
      </Section>

      <Section title="Cambiare unità">
        <P>
          Cambiare l&apos;unità converte il raggio in modo che l&apos;angolo mantenga la sua
          dimensione. px e rem si convertono con la dimensione predefinita del font radice di
          16px: i <C>12px</C> iniziali diventano <C>0.75rem</C> e viceversa. Una percentuale
          dipende dalla dimensione dell&apos;elemento, che lo strumento non può conoscere, quindi
          % viene convertito rispetto al quadrato di anteprima: <C>12px</C> è l&apos;<C>8%</C>{" "}
          dell&apos;anteprima predefinita da 150px, e il <C>6%</C> quando la{" "}
          <strong>Dimensione dell&apos;anteprima</strong> è 200px. Se vuoi una corrispondenza
          esatta, imposta la Dimensione dell&apos;anteprima sulla dimensione del tuo elemento
          prima di passare a % o da %.
        </P>
        <P>
          Le percentuali sono limitate al massimo dello slider, 100%, quindi i <C>9999px</C> del
          preset pill diventano <C>100%</C>, che disegna un cerchio o un&apos;ellisse invece di una
          pillola. Tieni le pillole in px o rem.
        </P>
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>rem e una dimensione radice personalizzata.</strong> La conversione tra px e
            rem presume una dimensione del font radice di 16px. Se il tuo sito imposta un{" "}
            <C>font-size</C> diverso su <C>html</C>, un raggio in rem sarà più grande o più piccolo
            del valore in px da cui deriva.
          </Item>
          <Item>
            <strong>Angoli ellittici.</strong> La sintassi con la barra, come <C>50% / 30%</C>,
            imposta raggi orizzontali e verticali diversi. È CSS valido, ma questo strumento non la
            genera.
          </Item>
          <Item>
            <strong>Contenuto che sporge.</strong> Gli angoli arrotondati non ritagliano gli
            elementi figli come le immagini. Aggiungi <C>overflow: hidden</C> all&apos;elemento
            arrotondato, oppure arrotonda anche il figlio.
          </Item>
        </List>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Un <C>box-shadow</C> segue gli angoli arrotondati, quindi come passo successivo aggiungi
          profondità con il{" "}
          <ToolLink id="box-shadow-generator" locale="it">generatore di box-shadow</ToolLink>.
          Riempi la forma con il{" "}
          <ToolLink id="gradient-generator" locale="it">generatore di gradienti</ToolLink>, oppure
          crea un&apos;icona del sito arrotondata con il{" "}
          <ToolLink id="favicon-generator" locale="it">generatore di favicon</ToolLink>, che ha un
          proprio slider per il raggio degli angoli.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Il CSS viene costruito e mostrato in anteprima nel tuo browser. Lo strumento non fa
          richieste di rete e non salva nulla; ricaricare la pagina lo riporta a 12px.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come arrotondo solo alcuni angoli?",
      answer:
        "Togli la spunta da Collega tutti gli angoli e muovi lo slider di ogni angolo che vuoi arrotondare. Il campo Codice CSS mostra allora lo shorthand border-radius più breve, per esempio 8px 8px 0px 0px per arrotondare solo gli angoli superiori.",
    },
    {
      question: "In che ordine vanno i quattro valori di border-radius?",
      answer:
        "In senso orario partendo dall'alto a sinistra: in alto a sinistra, in alto a destra, in basso a destra, in basso a sinistra. Con due valori, il primo vale per in alto a sinistra e in basso a destra e il secondo per in alto a destra e in basso a sinistra.",
    },
    {
      question: "Come creo un pulsante a forma di pillola con border-radius?",
      answer:
        "Usa una lunghezza molto grande come 9999px, che è ciò che dà il preset pill. I browser riducono i raggi che si sovrapporrebbero, quindi le estremità diventano semicerchi. 50% dà un'ellisse su un elemento largo, non una pillola.",
    },
    {
      question: "Posso copiare il border-radius come classe Tailwind?",
      answer:
        "Sì. Il campo Classe Tailwind mostra una classe con valore arbitrario come rounded-[12px] quando tutti gli angoli coincidono, oppure una classe rounded-tl, rounded-tr, rounded-br e rounded-bl per angolo quando sono diversi.",
    },
  ],
};
