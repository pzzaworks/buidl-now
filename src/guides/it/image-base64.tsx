import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Da immagine a Base64: converti un'immagine in data URL",
  features: [
    "Converte file PNG, JPG, GIF, SVG, WebP e altri formati immagine in un data URL Base64",
    "Anteprima dell'immagine",
    "Dimensione originale e codificata affiancate",
    "Copia il data URL con un clic",
    "File fino a 5MB",
    "Il file viene letto nel tuo browser, mai caricato",
  ],
  body: (
    <>
      <Section title="Converti un'immagine in Base64">
        <P>
          Sotto <strong>Seleziona immagine</strong>, scegli un file dal tuo dispositivo. Lo
          strumento lo legge subito e mostra un&apos;<strong>Anteprima dell&apos;immagine</strong>,
          la <strong>Dimensione originale</strong> del file, la{" "}
          <strong>Dimensione codificata</strong> del risultato e il{" "}
          <strong>Data URL Base64</strong> completo con un pulsante di copia.{" "}
          <strong>Reimposta</strong> cancella tutto così puoi scegliere un altro file.
        </P>
        <P>
          Il selettore di file accetta qualsiasi tipo di immagine riconosciuto dal tuo browser,
          inclusi PNG, JPEG, GIF, SVG e WebP, fino a 5MB. Un file che non è un&apos;immagine mostra{" "}
          <strong>Seleziona un file immagine valido</strong>, e uno più grande mostra{" "}
          <strong>La dimensione dell&apos;immagine deve essere inferiore a 5MB</strong>.
        </P>
        <P>Un PNG da 70 byte e 1×1 pixel dà questo data URL, lungo 118 caratteri:</P>
        <Pre label="Data URL Base64">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="Che cos'è un data URL">
        <P>
          Un data URL contiene un file all&apos;interno dell&apos;URL stesso invece di puntare a
          esso. Il formato è definito in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext>:
        </P>
        <Pre label="Struttura di un data URL">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          Il media type deriva dal file letto dal browser, ad esempio <C>image/png</C>,{" "}
          <C>image/jpeg</C> o <C>image/svg+xml</C>. I dati sono i byte del file in Base64 standard
          secondo <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>: ogni 3 byte
          diventano 4 caratteri tra <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> e <C>/</C>, con
          il padding <C>=</C> alla fine. L&apos;output proviene da{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>{" "}
          del browser, quindi i byte vengono codificati esattamente come sono; l&apos;immagine non
          viene ridimensionata né ricompressa.
        </P>
      </Section>

      <Section title="Quanto cresce l'immagine codificata">
        <P>
          Base64 rende i dati circa un terzo più grandi, perché 3 byte diventano 4 caratteri. La{" "}
          <strong>Dimensione codificata</strong> conta i caratteri dell&apos;intero data URL,
          compreso il prefisso <C>data:image/png;base64,</C>. Le dimensioni usano 1024 byte per
          KB.
        </P>
        <Table
          caption="Dimensioni originali e codificate"
          head={["File", "Dimensione originale", "Dimensione codificata", "Crescita indicata nella nota"]}
          rows={[
            ["PNG 1×1", "70 Byte", "118 Byte", "69%"],
            ["Piccola icona SVG", "110 Byte", "174 Byte", "58%"],
            ["PNG da 30,000 byte", "29.3 KB", "39.08 KB", "33%"],
          ]}
        />
        <P>
          Sotto il data URL, una nota indica la crescita per il tuo file, ad esempio{" "}
          <strong>
            Nota: il data URL è più grande del 33% rispetto al file originale. Base64 aggiunge
            circa il 33% a qualsiasi file, quindi per le immagini grandi conviene collegare
            direttamente il file.
          </strong>{" "}
          Per i file molto piccoli la percentuale è più alta, perché il prefisso{" "}
          <C>data:image/png;base64,</C> e il padding costituiscono una parte consistente del
          risultato.
        </P>
      </Section>

      <Section title="Quando incorporare un'immagine">
        <P>
          L&apos;incorporamento fa risparmiare una richiesta HTTP e mantiene un file autosufficiente.
          Incolla l&apos;URL ovunque sia previsto un URL:
        </P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>Casi adatti:</strong> piccole icone e placeholder, immagini in email HTML o in
            report a file singolo, fixture di test e metadati NFT on-chain, dove il campo{" "}
            <C>image</C> contiene spesso un URL <C>data:image/svg+xml;base64,</C>.
          </Item>
          <Item>
            <strong>Casi poco adatti:</strong> foto grandi e immagini usate in molte pagine.
            Un&apos;immagine incorporata non può essere messa in cache da sola, viene scaricata di
            nuovo con ogni pagina o foglio di stile che la contiene, e rende l&apos;HTML o il CSS
            più pesanti da analizzare.
          </Item>
          <Item>
            <strong>SVG:</strong> lo strumento codifica in Base64 l&apos;SVG come qualsiasi altro
            file. L&apos;SVG è testo, quindi per il CSS puoi anche codificarlo come URL, il che
            spesso dà un risultato più piccolo.
          </Item>
        </List>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Il file viene letto con l&apos;API FileReader del browser e non lascia mai il tuo
          dispositivo: lo strumento non effettua caricamenti né richieste di rete e non salva
          nulla. Questo lo rende adatto a screenshot e design non ancora pubblicati, purché tu ti
          fidi del dispositivo che stai usando.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            Codifica o decodifica testo Base64 con{" "}
            <ToolLink id="base64-text" locale="it">
              Da Base64 a testo
            </ToolLink>
            .
          </Item>
          <Item>
            Visualizza in anteprima e ispeziona il markup SVG con il{" "}
            <ToolLink id="svg-viewer" locale="it">
              visualizzatore SVG
            </ToolLink>
            , oppure crea le varie dimensioni delle icone con il{" "}
            <ToolLink id="favicon-generator" locale="it">
              generatore di favicon
            </ToolLink>
            .
          </Item>
          <Item>
            Inserisci il data URL nel campo <C>image</C> dei metadati del tuo NFT, trasforma i
            metadati in un token URI con il{" "}
            <ToolLink id="token-uri-generator" locale="it">
              generatore di token URI
            </ToolLink>{" "}
            e verificali con il{" "}
            <ToolLink id="nft-metadata-validator" locale="it">
              validatore di metadati NFT
            </ToolLink>
            , che accetta URL di immagini <C>data:</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come converto un'immagine in Base64?",
      answer:
        "Scegli il file sotto Seleziona immagine. Lo strumento lo legge nel tuo browser e mostra il Data URL Base64, pronto da copiare, insieme a un'anteprima e alle dimensioni originale e codificata.",
    },
    {
      question: "La mia immagine viene caricata su un server?",
      answer:
        "No. L'immagine viene letta con l'API FileReader del browser e codificata sul tuo dispositivo. Lo strumento non effettua richieste di rete e non salva il file.",
    },
    {
      question: "Perché la versione Base64 è più grande dell'immagine?",
      answer:
        "Base64 trasforma ogni 3 byte in 4 caratteri di testo, quindi i dati crescono di circa un terzo, più il prefisso data:image/...;base64,. Un file da 30,000 byte diventa un data URL di 40,022 caratteri.",
    },
    {
      question: "Come uso un'immagine Base64 in HTML o CSS?",
      answer:
        "Usa l'intero data URL ovunque vada un URL: come src di un tag img, oppure dentro url(\"...\") in un background-image CSS. Limitalo alle immagini piccole, perché le immagini incorporate non possono essere messe in cache separatamente.",
    },
  ],
};
