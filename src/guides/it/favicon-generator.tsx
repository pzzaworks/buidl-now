import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di favicon: favicon PNG da testo ed emoji",
  features: [
    "Favicon da una o due lettere o da un'emoji",
    "Preset di lettere, emoji e colori",
    "Colori di sfondo e del testo, famiglia di font, dimensione del font e raggio degli angoli personalizzabili",
    "Anteprima a 64, 32 e 16 pixel e in una scheda del browser",
    "Download PNG a 16, 32, 48, 64, 128, 180, 192 e 512 pixel",
    "Data URL Base64 dell'icona a 128px e un tag link pronto da incollare",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Crea una favicon da testo o da un'emoji">
        <P>
          Scrivi uno o due caratteri in <strong>Testo o emoji</strong>, oppure scegli uno dei{" "}
          <strong>Preset di lettere</strong> (B, A, X, N, S, D) o dei{" "}
          <strong>Preset di emoji</strong>. Un campione in <strong>Preset di colori</strong>{" "}
          imposta insieme i colori di sfondo e del testo; <strong>Colore di sfondo</strong> e{" "}
          <strong>Colore del testo</strong> li impostano uno alla volta con un selettore o un
          codice HEX. Poi scegli una <strong>Famiglia di font</strong>, una{" "}
          <strong>Dimensione del font</strong> e un <strong>Raggio del bordo</strong> per gli
          angoli.
        </P>
        <P>
          L&apos;<strong>Anteprima</strong> mostra l&apos;icona a 64, 32 e 16 pixel accanto a una
          finta scheda del browser, ed è lì che scopri se due lettere sono ancora leggibili a
          16px. In <strong>Scarica</strong>, ogni pulsante di dimensione salva un PNG che prende il
          nome dalla sua dimensione, come <C>favicon-32x32.png</C>.
        </P>
      </Section>

      <Section title="Come viene disegnata l'icona">
        <P>
          Lo strumento disegna l&apos;icona con l&apos;API{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext> del browser:
          un quadrato arrotondato nel colore di sfondo, poi il testo centrato sopra.
          L&apos;anteprima e il <strong>Data URL Base64</strong> provengono da un canvas di 128 x
          128 pixel. Ogni pulsante di download ridisegna l&apos;icona alla propria dimensione
          invece di ridimensionare l&apos;anteprima, così un&apos;icona da 512px resta nitida.
        </P>
        <Table
          caption="Impostazioni della favicon e come si scalano"
          head={["Impostazione", "Intervallo", "Effetto"]}
          rows={[
            [
              "Dimensione del font",
              "da 24 a 96px",
              "Misurata sul canvas da 128px e scalata con l'icona: 64px diventano 16px nel download 32x32",
            ],
            [
              "Raggio del bordo",
              "da 0 a 100%",
              "Una frazione di metà della larghezza dell'icona: 20% dà angoli di 12,8px a 128px e di 3,2px a 32px",
            ],
          ]}
        />
        <P>
          Al 100% gli angoli si incontrano a metà di ogni lato e l&apos;icona è vicina a un
          cerchio, ma non esattamente un cerchio, perché gli angoli sono disegnati come curve e
          non come archi di circonferenza. Gli angoli arrotondati sono trasparenti nel PNG.
        </P>
      </Section>

      <Section title="Quali dimensioni scaricare">
        <Table
          caption="Dimensioni comuni delle favicon e loro uso"
          head={["Dimensione", "Uso tipico"]}
          rows={[
            ["16x16, 32x32, 48x48", "Schede del browser, segnalibri e barra degli indirizzi, a densità di pixel normale e alta"],
            ["180x180", "Apple touch icon per le schermate home di iOS"],
            ["192x192, 512x512", "Icone elencate in un web app manifest, per Android e per le web app installate"],
            ["64x64, 128x128", "Uso più grande all'interno della pagina, o come sorgente per altri strumenti"],
          ]}
        />
        <P>
          I browser scelgono un&apos;icona dagli elementi <C>link</C> nell&apos;head della tua
          pagina. Il{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            rel=&quot;icon&quot; dello standard HTML
          </Ext>{" "}
          ti permette di elencare più dimensioni, e il{" "}
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">web app manifest</Ext> ha
          un proprio elenco di icone. Con i file scaricati nella root del tuo sito, un head tipico
          ha questo aspetto:
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS arrotonda da solo le icone della schermata home, quindi imposta Raggio del bordo a 0
          prima di scaricare il file 180x180. Lo strumento produce solo PNG; non crea un file{" "}
          <C>.ico</C>, un&apos;icona SVG o un file manifest.
        </P>
      </Section>

      <Section title="I campi del tag link e del data URL">
        <P>
          Il campo <strong>Tag link HTML</strong> contiene un tag completo con l&apos;intero data
          URL, nella forma{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>. Copialo
          nell&apos;head della tua pagina e l&apos;icona funziona senza alcun file. Il campo{" "}
          <strong>Data URL Base64</strong> contiene lo stesso data URL da solo.
        </P>
        <P>
          Un data URL incorpora il PNG da 128px nel tuo HTML, quindi l&apos;icona non richiede
          richieste aggiuntive. Il prezzo è un file HTML più lungo che i browser non possono
          mettere in cache separatamente, il che va bene per prototipi e strumenti interni ma di
          solito è peggio di un file per un sito pubblico. Per trasformare un&apos;immagine
          esistente in un data URL, usa il{" "}
          <ToolLink id="image-base64" locale="it">convertitore da immagine a Base64</ToolLink>.
        </P>
      </Section>

      <Section title="Insidie comuni">
        <List>
          <Item>
            <strong>Le emoji appaiono diverse su altri sistemi.</strong> L&apos;emoji viene
            disegnata con il font emoji del tuo sistema operativo, quindi il PNG scaricato mostra
            il design Apple, Windows o Google dell&apos;emoji che vedi tu. Chiunque visiti il tuo
            sito vedrà poi quella stessa immagine.
          </Item>
          <Item>
            <strong>I font devono essere installati.</strong> Il canvas può usare solo i font
            presenti sul tuo dispositivo. Se uno dei font elencati manca, il browser ripiega su un
            altro font senza avvisare, quindi controlla l&apos;anteprima prima di scaricare.
          </Item>
          <Item>
            <strong>Al massimo due caratteri.</strong> Il campo mantiene due caratteri così come li
            vedi. Un&apos;emoji composta da più code point, come una bandiera, una variante di
            tonalità della pelle o un&apos;emoji di famiglia, conta come uno, quindi puoi combinarne
            due oppure una lettera e un&apos;emoji. Se ne scrivi o incolli di più, vengono
            mantenuti solo i primi due.
          </Item>
          <Item>
            <strong>Contrasto basso a 16px.</strong> Font sottili e colori simili si confondono in
            una scheda. Lettere in grassetto e colori molto contrastanti reggono meglio alle
            dimensioni piccole.
          </Item>
        </List>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Scegli i colori del brand con il{" "}
          <ToolLink id="color-palette-generator" locale="it">generatore di palette di colori</ToolLink>{" "}
          o converti un codice colore con il{" "}
          <ToolLink id="color-converter" locale="it">convertitore di colori</ToolLink>. Se il tuo
          logo è un SVG, esaminalo prima con il{" "}
          <ToolLink id="svg-viewer" locale="it">visualizzatore SVG</ToolLink>.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          L&apos;icona viene disegnata su un canvas nel tuo browser e i download vengono creati in
          locale da quel canvas. Lo strumento non fa richieste di rete e non carica nulla.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come creo una favicon da una lettera o da un'emoji?",
      answer:
        "Scrivi fino a due caratteri in Testo o emoji, oppure scegli un preset di lettere o di emoji, poi scegli colori, font, dimensione del font e raggio del bordo. Bandiere, varianti di tonalità della pelle e altre emoji composte contano come un solo carattere. Scarica le dimensioni che ti servono come file PNG.",
    },
    {
      question: "Di quali dimensioni di favicon ho bisogno?",
      answer:
        "Di solito 16x16 e 32x32 per le schede del browser, 180x180 per l'Apple touch icon, e 192x192 e 512x512 per un web app manifest. Lo strumento le scarica tutte come file PNG.",
    },
    {
      question: "Posso copiare direttamente il tag link HTML?",
      answer:
        "Sì. Il campo Tag link HTML contiene il data URL completo dell'icona a 128px, quindi puoi incollare il tag così com'è nell'head della tua pagina. Per un sito pubblico di solito è meglio collegare i file PNG scaricati, perché i browser possono metterli in cache.",
    },
    {
      question: "Il generatore di favicon crea un file .ico?",
      answer:
        "No. Crea solo file PNG. Tutti i browser attuali accettano le favicon PNG tramite un tag link rel=\"icon\".",
    },
    {
      question: "La mia favicon viene caricata da qualche parte?",
      answer:
        "No. L'icona viene disegnata su un canvas nel tuo browser e i file PNG vengono creati sul tuo dispositivo.",
    },
  ],
};
