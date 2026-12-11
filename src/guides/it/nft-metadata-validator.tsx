import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "Obbligatorio. Deve essere una stringa; oltre 50 caratteri genera un avviso"],
  ["description", "20", "Obbligatorio. Deve essere una stringa; oltre 1000 caratteri genera un avviso"],
  ["image", "20", "Obbligatorio. Deve iniziare con ipfs://, https://, http://, ar:// o data: (http:// genera un avviso ma mantiene i punti). Quando image manca, conta invece una stringa SVG grezza in image_data"],
  ["attributes", "15", "Deve essere un array; dà punti solo quando ogni elemento ha trait_type e value e l'eventuale display_type è valido"],
  ["external_url", "10", "Deve iniziare con http"],
  ["animation_url", "10", "Un'estensione di file diversa da mp4, webm, mp3, wav, ogg, gltf, glb o html genera un avviso; gli URI senza estensione, come ipfs://<CID>, passano"],
  ["background_color", "5", "Devono essere sei cifre hex senza #"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "Validatore di metadati NFT",
  features: [
    "Valida un JSON incollato o recupera i metadati da un URI ipfs://, https:// o http://",
    "Controlla name, description, image o image_data, attributes, external_url, animation_url e background_color",
    "Punteggio di conformità da 0 a 100%",
    "Elenchi separati di errori e avvisi",
    "Controlla il display_type degli attributi rispetto ai valori di OpenSea",
    "Anteprima di nome, descrizione, URI dell'immagine e trait",
  ],
  body: (
    <>
      <Section title="Valida i metadati NFT">
        <P>
          Scegli <strong>Input JSON</strong> e incolla i metadati, oppure{" "}
          <strong>Input URI</strong> e inserisci l&apos;URL restituito dal <C>tokenURI</C> del tuo
          contratto. Premi <strong>Valida metadati</strong>. Il risultato mostra un{" "}
          <strong>Punteggio di conformità</strong>, un elenco di <strong>Errori</strong> e{" "}
          <strong>Avvisi</strong> con i rispettivi conteggi, e un&apos;
          <strong>Anteprima OpenSea</strong> con il nome, la descrizione, i primi 50 caratteri
          dell&apos;URI dell&apos;immagine (o dell&apos;SVG di <C>image_data</C>) e ogni trait.
          Quando non ci sono errori ottieni anche «I metadati sono validi e rispettano gli
          standard OpenSea/ERC-721/ERC-1155!». Gli avvisi non rendono i metadati non validi.
        </P>
        <P>Questi metadati ottengono il 100% senza errori né avvisi:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="Gli standard dei metadati">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> definisce
          un&apos;estensione facoltativa per i metadati: <C>tokenURI(tokenId)</C> restituisce un
          URI che punta a un file JSON con <C>name</C>, <C>description</C> e <C>image</C>. Il suo
          schema elenca i tre campi ma non ne indica nessuno come obbligatorio; il validatore li
          considera tutti e tre obbligatori perché wallet e marketplace se li aspettano.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> usa gli stessi tre
          campi, aggiunge <C>decimals</C>, <C>properties</C> e <C>localization</C>, e consente
          all&apos;URI di contenere <C>{"{id}"}</C>, che i client sostituiscono con l&apos;ID del
          token espresso come 64 cifre hex minuscole.
        </P>
        <P>
          Il resto viene dagli{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">
            standard dei metadati di OpenSea
          </Ext>
          , seguiti dalla maggior parte dei marketplace: <C>attributes</C> con{" "}
          <C>trait_type</C>, <C>value</C> e un <C>display_type</C> facoltativo (<C>number</C>,{" "}
          <C>boost_number</C>, <C>boost_percentage</C> o <C>date</C>), <C>external_url</C>,{" "}
          <C>animation_url</C>, <C>background_color</C>, <C>youtube_url</C> e{" "}
          <C>image_data</C>, markup SVG grezzo per le immagini generate on-chain, che i
          marketplace usano solo quando <C>image</C> manca.
        </P>
      </Section>

      <Section title="Come viene calcolato il punteggio">
        <P>
          Ogni campo aggiunge i suoi punti solo quando è presente e supera il proprio controllo,
          fino a 100. Un campo che non lo supera aggiunge un errore o un avviso al posto dei
          punti:
        </P>
        <Table caption="Campi, punti e controlli" head={["Campo", "Punti", "Controllo"]} rows={scoreRows} />
        <P>
          Un <C>image</C> con un protocollo sbagliato, un <C>background_color</C> con un # iniziale
          o un attributo senza <C>trait_type</C> non guadagnano nulla per quel campo. Gli avvisi
          di tipo consultivo, come un nome oltre i 50 caratteri o un&apos;immagine{" "}
          <C>http://</C>, mantengono i punti. Nome, descrizione e immagine da soli valgono il 60%
          con un avviso: «Nessun campo &apos;attributes&apos; (consigliato per NFT basati su
          trait)». Metadati interamente on-chain con nome, descrizione, <C>image_data</C> e un
          array <C>attributes</C> vuoto ottengono il 75% senza segnalazioni. Qualsiasi altra
          chiave di primo livello oltre a <C>properties</C> e <C>youtube_url</C> aggiunge un
          avviso «Campo sconosciuto» che indica il nome della chiave.
        </P>
      </Section>

      <Section title="Errori comuni">
        <P>Questi metadati hanno sei problemi tipici e ottengono il 20%, solo grazie al nome:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="Cosa segnala il validatore e come correggerlo"
          head={["Messaggio", "Correzione"]}
          rows={[
            [<C key="m">Campo obbligatorio mancante: &apos;description&apos;</C>, "Aggiungi una stringa description"],
            [<C key="m">&apos;image&apos; dovrebbe usare ipfs://, https://, ar:// o data: URI</C>, <>Un CID da solo non è un URI; scrivi <C>ipfs://Qm...</C></>],
            [<C key="m">All&apos;attributo 0 manca &apos;trait_type&apos;</C>, "Dai un nome al trait (gli attributi si contano da 0)"],
            [<C key="m">L&apos;attributo 1 ha un &apos;display_type&apos; non valido: integer</C>, <>Usa <C>number</C> per i trait numerici</>],
            [<C key="m">&apos;background_color&apos; dovrebbe essere un colore hex di 6 caratteri (senza #)</C>, <>Scrivi <C>0F172A</C></>],
            [<C key="m">Campo sconosciuto: &apos;edition&apos; (potrebbe non essere mostrato su tutte le piattaforme)</C>, "Sposta i dati personalizzati in attributes, oppure ignora l'avviso se è voluto"],
          ]}
        />
        <P>Tieni presente i controlli che lo strumento non esegue:</P>
        <List>
          <Item>
            I campi ERC-1155 come <C>decimals</C> e <C>localization</C> vengono segnalati come
            sconosciuti.
          </Item>
          <Item>
            Lo strumento non apre gli URL dell&apos;immagine o dell&apos;animazione, quindi un
            link non funzionante passa il controllo.
          </Item>
        </List>
      </Section>

      <Section title="Recupero da un URI e privacy">
        <P>
          In modalità URI un URI <C>ipfs://</C> viene riscritto in <C>https://ipfs.io/ipfs/</C>{" "}
          più il resto del percorso; qualsiasi altro valore viene recuperato così come è scritto.{" "}
          <C>ar://</C> non viene riscritto, quindi usa invece l&apos;URL{" "}
          <C>https://arweave.net/</C>. Un errore del server viene segnalato, per esempio, come{" "}
          <C>HTTP 404: Not Found</C>. La richiesta parte dal tuo browser, quindi il server deve
          consentire le richieste cross-origin, e quel server (o ipfs.io) vede il tuo indirizzo IP
          e l&apos;URL. Per un URI <C>data:application/json;base64,...</C>, decodificalo con il{" "}
          <ToolLink id="base64-text" locale="it">
            decodificatore Base64
          </ToolLink>{" "}
          e incolla il JSON.
        </P>
        <P>
          In modalità JSON nulla lascia il tuo browser. Per riordinare prima il JSON, usa il{" "}
          <ToolLink id="json-formatter" locale="it">
            formattatore JSON
          </ToolLink>
          ; per produrre gli URI e un data URI per metadati già pronti, vedi il{" "}
          <ToolLink id="token-uri-generator" locale="it">
            generatore di token URI
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quali campi servono nei metadati NFT?",
      answer:
        "ERC-721 ed ERC-1155 descrivono name, description e image. I marketplace leggono anche attributes (un array di trait_type e value), external_url, animation_url e background_color dallo standard dei metadati di OpenSea. Il validatore richiede name, description e image (o image_data, SVG grezzo, quando manca image) e assegna un punteggio al resto.",
    },
    {
      question: "Perché il mio punteggio è sotto il 100% anche se non ci sono errori?",
      answer:
        "Il punteggio aggiunge punti per ogni campo presente che supera il proprio controllo: 20 ciascuno per name, description e image, 15 per attributes, 10 ciascuno per external_url e animation_url, e 5 per background_color. I campi facoltativi mancanti abbassano il punteggio senza causare errori, e un campo che non supera il controllo non guadagna punti.",
    },
    {
      question: "L'immagine deve usare ipfs:// o https://?",
      answer:
        "Sono accettati entrambi. ipfs:// lega l'immagine al suo hash di contenuto e funziona con qualsiasi gateway IPFS, ed è per questo che la maggior parte delle collezioni lo usa. Un URL https:// dipende dal fatto che quel server resti online. Un CID da solo senza ipfs:// viene rifiutato.",
    },
    {
      question: "Perché background_color con # genera un avviso?",
      answer:
        "Lo standard di OpenSea definisce background_color come sei caratteri esadecimali senza # iniziale, per esempio 0F172A.",
    },
    {
      question: "Può validare i metadati direttamente dal mio contratto?",
      answer:
        "Non direttamente: non chiama il contratto. Leggi tokenURI(tokenId) con un block explorer o con cast call, poi incolla l'URI in modalità Input URI. Per i data: URI restituiti dai metadati on-chain, decodifica la parte base64 e incolla il JSON.",
    },
  ],
};
