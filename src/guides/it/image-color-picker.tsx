import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "Selettore di colori da immagine: ottieni HEX e RGB da un'immagine",
  features: [
    "Clicca su qualsiasi punto di un'immagine per leggerne il colore",
    "Colore selezionato in HEX, RGB e HSL",
    "Estrai fino a 5 colori dominanti, con le tonalità simili raggruppate e la trasparenza ignorata",
    "Copia ogni valore con un clic",
    "Immagini fino a 5MB, lette nel tuo browser e mai caricate",
  ],
  body: (
    <>
      <Section title="Seleziona un colore da un'immagine">
        <List ordered>
          <Item>
            Sotto <strong>Seleziona immagine</strong>, scegli uno screenshot, un logo, una foto o un
            mockup dal tuo dispositivo. Funziona qualsiasi tipo di immagine che il tuo browser può
            visualizzare, fino a 5MB.
          </Item>
          <Item>
            L&apos;immagine compare sotto{" "}
            <strong>Clicca sull&apos;immagine per selezionare un colore</strong>, con un cursore a
            mirino. Clicca sul punto che ti interessa.
          </Item>
          <Item>
            <strong>Colore selezionato</strong> mostra un campione e il colore in{" "}
            <strong>HEX</strong>, <strong>RGB</strong> e <strong>HSL</strong>, ognuno con un
            pulsante di copia. Clicca di nuovo in un punto qualsiasi per sostituirlo.
          </Item>
        </List>
        <P>Un pixel con rosso 98, verde 126 e blu 234 si legge come:</P>
        <Pre label="Colore selezionato">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          Un file che non è un&apos;immagine mostra{" "}
          <strong>Seleziona un file immagine valido</strong>, e uno oltre il limite mostra{" "}
          <strong>La dimensione dell&apos;immagine deve essere inferiore a 5MB</strong>.{" "}
          <strong>Reimposta</strong> rimuove l&apos;immagine e tutti i risultati.
        </P>
      </Section>

      <Section title="Come il selettore legge un pixel">
        <P>
          L&apos;immagine viene disegnata a piena risoluzione su un canvas nascosto, e lo strumento
          legge un pixel con l&apos;API{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          del canvas. La posizione del clic viene scalata dalla dimensione visualizzata a quella
          reale dell&apos;immagine, quindi anche un&apos;immagine grande mostrata più piccola sullo
          schermo restituisce il pixel sotto il cursore.
        </P>
        <P>
          Legge esattamente un pixel, senza fare medie. È preciso per i colori piatti di loghi,
          screenshot di interfacce e icone, ma nelle foto e nei file JPEG i pixel vicini spesso
          differiscono di qualche gradino a causa del rumore e della compressione. Clicca su
          qualche punto dell&apos;area e confronta, oppure usa i colori dominanti qui sotto per una
          visione più ampia.
        </P>
      </Section>

      <Section title="Estrai i colori dominanti">
        <P>
          Premi <strong>Estrai i colori dominanti</strong> per elencare sotto{" "}
          <strong>Colori dominanti</strong> fino a cinque dei colori più frequenti dell&apos;intera
          immagine, dal più frequente. Ogni voce mostra un campione, i suoi valori HEX e RGB e un
          pulsante di copia che copia il codice HEX.
        </P>
        <P>Sapere come viene costruito l&apos;elenco aiuta a leggerlo:</P>
        <Table
          caption="Come vengono calcolati i colori dominanti"
          head={["Passaggio", "Cosa significa per il risultato"]}
          rows={[
            [
              "Ogni pixel viene letto nelle immagini fino a 250,000 pixel",
              "Le immagini più grandi vengono lette su una griglia regolare, ad esempio un pixel ogni 2 in entrambe le direzioni a 1000×1000, così il risultato resta veloce",
            ],
            [
              "I pixel quasi del tutto trasparenti vengono ignorati",
              <span key="t">
                I pixel con un alfa inferiore a 128 (su 255) non vengono contati, quindi lo sfondo
                trasparente di un logo non compare come nero. Un&apos;immagine senza pixel visibili
                mostra{" "}
                <strong>
                  L’immagine non ha pixel visibili: è del tutto o quasi del tutto trasparente.
                </strong>
              </span>,
            ],
            [
              "Le tonalità simili vengono raggruppate",
              <span key="e">
                I colori entro una distanza di 24 in RGB vengono contati come un unico colore,
                mostrato come loro media. Rumore, anti-aliasing e artefatti JPEG quindi non dividono
                un colore in quasi-duplicati
              </span>,
            ],
          ]}
        />
        <P>
          Per esempio, un logo 10×10 con 50 pixel trasparenti, 30 di <C>#627EEA</C>, 10 della
          tonalità di anti-aliasing <C>#637EEA</C>, 6 di <C>#FF5733</C> e 4 bianchi elenca{" "}
          <C>#627EEA</C>, <C>#FF5733</C> e <C>#FFFFFF</C>, in quest&apos;ordine. I due blu si
          fondono in un&apos;unica voce, e l&apos;area trasparente viene esclusa.
        </P>
        <P>
          Poiché i colori raggruppati sono medie, una voce può differire di un gradino o due da
          qualsiasi singolo pixel. Per i colori esatti di un brand, usa l&apos;elenco dei dominanti
          per trovare i candidati principali, poi clicca sull&apos;area per leggere il valore
          esatto. Se il browser non riesce a leggere i pixel dell&apos;immagine, lo strumento
          mostra{" "}
          <strong>
            Il browser non è riuscito a leggere i pixel dell’immagine. Riprova o usa un altro
            browser.
          </strong>
        </P>
      </Section>

      <Section title="HEX, RGB e HSL">
        <P>
          I tre output descrivono lo stesso colore sRGB. HEX scrive rosso, verde e blu con due
          cifre esadecimali ciascuno, RGB li scrive da 0 a 255, e HSL indica l&apos;angolo di
          tonalità, la saturazione e la luminosità, arrotondati a numeri interi. Tutti e tre si
          possono usare direttamente nel CSS; sono definiti in{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>.
          L&apos;alfa di un pixel selezionato non viene riportato.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          L&apos;immagine viene caricata con il FileReader del browser e analizzata su un canvas
          nella pagina. Nulla viene caricato e nulla viene salvato, quindi i design non ancora
          pubblicati e gli screenshot con dati privati restano sul tuo dispositivo.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Trasforma l&apos;HEX selezionato in HSV, o controlla un altro formato, con il{" "}
            <ToolLink id="color-converter" locale="it">
              convertitore di colori
            </ToolLink>
            .
          </Item>
          <Item>
            Crea una palette completa a partire da un colore base selezionato con il{" "}
            <ToolLink id="color-palette-generator" locale="it">
              generatore di palette di colori
            </ToolLink>
            , oppure uno sfondo CSS con il{" "}
            <ToolLink id="gradient-generator" locale="it">
              generatore di gradienti
            </ToolLink>
            .
          </Item>
          <Item>
            Incorpora l&apos;immagine stessa in HTML o CSS con{" "}
            <ToolLink id="image-base64" locale="it">
              Da immagine a Base64
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come ottengo il codice HEX di un colore in un'immagine?",
      answer:
        "Scegli l'immagine sotto Seleziona immagine e clicca sul punto che ti interessa. Il pannello Colore selezionato mostra i suoi valori HEX, RGB e HSL, ognuno con un pulsante di copia.",
    },
    {
      question: "La mia immagine viene caricata?",
      answer:
        "No. L'immagine viene letta con il FileReader del browser e analizzata su un canvas nella pagina. Lo strumento non effettua richieste di rete e non salva nulla.",
    },
    {
      question: "Perché ottengo colori leggermente diversi cliccando su punti vicini?",
      answer:
        "Il selettore legge esattamente un pixel senza fare medie. Le foto e i file JPEG hanno rumore e artefatti di compressione, quindi i pixel vicini possono differire di qualche gradino. La grafica piatta come loghi e screenshot di interfacce dà valori coerenti.",
    },
    {
      question: "Uno sfondo trasparente conta come colore dominante?",
      answer:
        "No. I pixel con un alfa inferiore a 128 su 255 vengono ignorati, quindi l'area trasparente attorno a un logo non viene elencata come nero o bianco. Vengono contati solo i colori visibili.",
    },
  ],
};
