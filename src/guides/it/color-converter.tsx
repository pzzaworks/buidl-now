import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertitore di colori: HEX, RGB, HSL e HSV",
  features: [
    "Converte HEX, RGB, HSL o un nome di colore CSS in tutti e quattro i formati",
    "HEX a 3, 4, 6 e 8 cifre, rgba() e hsla() con trasparenza",
    "Sintassi CSS separata da virgole o da spazi, valori decimali",
    "Output HSV per gli strumenti di design",
    "Campione di anteprima del colore dal vivo",
    "Copia ogni formato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Convertire un colore tra formati">
        <P>
          Scrivi o incolla un colore in <strong>Colore di input</strong> e premi{" "}
          <strong>Converti</strong>. Lo strumento mostra un campione in{" "}
          <strong>Anteprima del colore</strong> e lo stesso colore come <strong>HEX</strong>,{" "}
          <strong>RGB</strong>, <strong>HSL</strong> e <strong>HSV</strong>, ciascuno con il proprio
          pulsante per copiare. <strong>Reimposta</strong> svuota il campo e i risultati.
        </P>
        <P>L&apos;input può essere una qualsiasi di queste forme di colore CSS:</P>
        <List>
          <Item>
            <strong>HEX</strong> con 3, 4, 6 o 8 cifre, con o senza il <C>#</C>, in maiuscolo o
            minuscolo. Le forme brevi ripetono ogni cifra, quindi <C>#F53</C> è <C>#FF5533</C>, e
            la quarta cifra o le ultime due sono il canale alfa.
          </Item>
          <Item>
            <strong>RGB</strong> come <C>rgb()</C> o <C>rgba()</C>, con canali da 0 a 255 o in
            percentuale. Funzionano sia la sintassi con virgole <C>rgb(255, 87, 51)</C> sia la
            moderna sintassi con spazi <C>rgb(255 87 51 / 50%)</C>, le maiuscole vengono ignorate e
            sono ammessi decimali come <C>rgb(127.5, 0, 0)</C>.
          </Item>
          <Item>
            <strong>HSL</strong> come <C>hsl()</C> o <C>hsla()</C>, con una tonalità in gradi (o
            con un&apos;unità <C>deg</C>, <C>rad</C>, <C>grad</C> o <C>turn</C>) e saturazione e
            luminosità da 0 a 100. I segni di percentuale sono facoltativi e i decimali sono
            ammessi.
          </Item>
          <Item>
            <strong>Nomi di colore</strong>: i 148 colori con nome del CSS, come <C>red</C>,{" "}
            <C>tomato</C> o <C>RebeccaPurple</C>, più <C>transparent</C>.
          </Item>
        </List>
        <Pre label="Input #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          Le funzioni <C>rgb()</C> e <C>hsl()</C> vengono trovate in qualsiasi punto del testo,
          quindi puoi incollare un&apos;intera dichiarazione CSS: <C>color: rgb(1, 2, 3);</C> si
          converte in <C>#010203</C>. L&apos;output HEX è sempre in maiuscolo con un <C>#</C>{" "}
          iniziale, e <C>red</C> dà <C>#FF0000</C>.
        </P>
      </Section>

      <Section title="HEX, RGB, HSL e HSV spiegati">
        <P>
          Tutti e quattro i formati descrivono gli stessi colori sRGB, lo spazio colore che il web
          usa per impostazione predefinita. Differiscono nel modo in cui scompongono un colore in
          numeri:
        </P>
        <Table
          caption="Formati di colore e significato dei loro numeri"
          head={["Formato", "Esempio", "Numeri", "Uso tipico"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "Rosso, verde, blu con due cifre esadecimali ciascuno (da 00 a FF)", "CSS, consegna dei design, linee guida del brand"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "Rosso, verde, blu da 0 a 255", "CSS, canvas, librerie di immagini"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "Angolo di tonalità, saturazione, luminosità", "Temi CSS, varianti più chiare o più scure"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "Angolo di tonalità, saturazione, valore (luminosità)", "Selettori di colore nelle app di design e di disegno"],
          ]}
        />
        <P>
          HEX e RGB sono gli stessi numeri in basi diverse: <C>62</C> in esadecimale è 98,{" "}
          <C>7E</C> è 126 ed <C>EA</C> è 234. HSL e HSV condividono la tonalità, un angolo sulla
          ruota dei colori in cui 0 è il rosso, 120 il verde e 240 il blu, ma misurano gli altri
          due assi in modo diverso. In HSL, una luminosità del 50% è il colore puro e il 100% è il
          bianco. In HSV, un valore del 100% è la versione più luminosa della tonalità, e il bianco
          richiede una saturazione dello 0%. Ecco perché <C>#627EEA</C> ha una saturazione del 76%
          in HSL ma del 58% in HSV.
        </P>
        <P>
          Il CSS supporta direttamente HEX, <C>rgb()</C> e <C>hsl()</C>; HSV non è una funzione
          CSS, quindi usalo solo negli strumenti che lo richiedono. I formati sono definiti nel{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>.
        </P>
      </Section>

      <Section title="Arrotondamenti e conversioni di andata e ritorno">
        <P>
          RGB, HSL e HSV vengono mostrati come numeri interi, che è il modo in cui si scrivono di
          solito nel CSS, quindi <C>rgb(127.5, 0, 0)</C> dà <C>rgb(128, 0, 0)</C> e{" "}
          <C>#800000</C>. L&apos;arrotondamento è piccolo ma non senza perdite. <C>#FF5733</C>{" "}
          diventa <C>hsl(11, 100%, 60%)</C>, e riconvertire <C>hsl(11, 100%, 60%)</C> dà{" "}
          <C>#FF5833</C>, un passo di differenza nel canale verde. Quando ti serve un colore del
          brand esatto, tieni il valore HEX o RGB come riferimento e considera l&apos;HSL un valore
          derivato.
        </P>
        <P>
          Quando inserisci un HSL, il campo HSL mantiene i tuoi numeri, decimali compresi, e HEX,
          RGB e HSV vengono calcolati a partire da essi: <C>hsl(9.5, 100%, 60%)</C> dà{" "}
          <C>#FF5333</C>. La tonalità è un angolo, quindi ricomincia dopo un giro completo della
          ruota dei colori: <C>hsl(360, 100%, 50%)</C> viene mostrato come{" "}
          <C>hsl(0, 100%, 50%)</C> e dà <C>#FF0000</C>, e <C>hsl(0.5turn 100% 50%)</C> è{" "}
          <C>hsl(180, 100%, 50%)</C>. I grigi non hanno tonalità, quindi <C>#808080</C> riporta
          tonalità 0 e saturazione 0%.
        </P>
      </Section>

      <Section title="Trasparenza">
        <P>
          Quando un colore ha un canale alfa inferiore a 1, ogni output CSS lo mantiene: l&apos;HEX
          riceve due cifre in più, RGB diventa <C>rgba()</C> e HSL diventa <C>hsla()</C>. HSV non
          ha alfa, quindi mostra il colore opaco. L&apos;anteprima viene disegnata con la
          trasparenza.
        </P>
        <Pre label="Input rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> e <C>rgba(255, 87, 51, 0.5)</C> danno lo stesso risultato. L&apos;alfa
          si scrive come numero da 0 a 1 o come percentuale, e <C>transparent</C> diventa{" "}
          <C>rgba(0, 0, 0, 0)</C>.
        </P>
      </Section>

      <Section title="Input che il convertitore rifiuta">
        <P>
          Un input che non riesce a leggere mostra{" "}
          <strong>
            Colore non valido. Usa HEX (#RGB, #RRGGBB, con alfa facoltativo), rgb(), rgba(),
            hsl(), hsla() o un nome di colore CSS.
          </strong>{" "}
          Un campo vuoto mostra <strong>Inserisci un valore di colore</strong>. I valori fuori
          intervallo vengono segnalati invece di essere limitati, così un errore di battitura non
          cambia il colore senza che tu te ne accorga:
        </P>
        <Table
          caption="Input di colore rifiutati"
          head={["Input", "Perché non funziona"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "Canale superiore a 255"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "Alfa superiore a 1"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "Saturazione superiore al 100%"],
            [<C key="i">#12345</C>, "Cinque cifre esadecimali"],
            [<C key="i">rgb(1, 2)</C>, "Canale mancante"],
          ]}
        />
        <P>
          L&apos;HSV si può leggere dai risultati ma non si può scrivere come input, perché non è
          una funzione di colore CSS.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          La conversione è semplice aritmetica in JavaScript nel tuo browser. Lo strumento non fa
          richieste di rete con il tuo input e non lo salva.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Preleva un colore direttamente da uno screenshot o da un logo con il{" "}
            <ToolLink id="image-color-picker" locale="it">selettore di colori da immagine</ToolLink>.
          </Item>
          <Item>
            Crea un insieme di colori abbinati con il{" "}
            <ToolLink id="color-palette-generator" locale="it">generatore di palette di colori</ToolLink>
            , oppure sfuma due colori nel{" "}
            <ToolLink id="gradient-generator" locale="it">generatore di gradienti CSS</ToolLink>.
          </Item>
          <Item>
            Converti un singolo canale come <C>EA</C> tra esadecimale e decimale con il{" "}
            <ToolLink id="number-base" locale="it">convertitore di base numerica</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto HEX in RGB?",
      answer:
        "Incolla il codice HEX, con o senza il #, e premi Converti. Ogni coppia di cifre esadecimali è un canale da 0 a 255, quindi #FF5733 diventa rgb(255, 87, 51). La forma breve #F53 viene letta come #FF5533.",
    },
    {
      question: "Qual è la differenza tra HSL e HSV?",
      answer:
        "Entrambi usano lo stesso angolo di tonalità. HSL misura la luminosità, dove il 50% è il colore puro e il 100% è il bianco. HSV misura il valore, dove il 100% è la forma più luminosa della tonalità. Lo stesso colore ha quindi valori di saturazione diversi: #627EEA è hsl(228, 76%, 65%) e hsv(228, 58%, 92%).",
    },
    {
      question: "Perché riconvertire HSL in HEX dà un colore leggermente diverso?",
      answer:
        "HSL viene arrotondato a numeri interi, quindi si perde un po' di precisione. #FF5733 si converte in hsl(11, 100%, 60%), e quel valore HSL si riconverte in #FF5833. Tieni HEX o RGB come valore esatto.",
    },
    {
      question: "Il convertitore di colori supporta l'alfa, l'HEX a 3 cifre e i nomi dei colori?",
      answer:
        "Sì. Legge HEX a 3, 4, 6 e 8 cifre, rgb(), rgba(), hsl() e hsla() con sintassi a virgole o a spazi e con decimali, e i 148 nomi di colore CSS. Un colore con alfa viene mostrato come HEX a 8 cifre, rgba() e hsla(), quindi #FF573380 diventa rgba(255, 87, 51, 0.5).",
    },
  ],
};
