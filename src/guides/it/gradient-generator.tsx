import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di gradienti CSS: gradienti lineari e radiali",
  features: [
    "Gradienti lineari con un angolo da 0 a 360 gradi",
    "Gradienti radiali circolari centrati",
    "Da 2 a 5 punti di colore con selettore di colore, campo di testo e slider della posizione",
    "Gradiente casuale a due colori con un angolo casuale",
    "Anteprima in tempo reale",
    "Copia come dichiarazione background, come valore puro o come dichiarazione background-image",
  ],
  body: (
    <>
      <Section title="Crea un gradiente CSS">
        <P>
          Scegli <strong>Lineare</strong> o <strong>Radiale</strong> sotto{" "}
          <strong>Tipo di gradiente</strong>. Per un gradiente lineare, trascina lo slider{" "}
          <strong>Angolo</strong> per impostare la direzione. Sotto{" "}
          <strong>Punti di colore</strong>, ogni punto ha un selettore di colore, un campo di testo
          per il colore e uno slider per la sua posizione da 0% a 100%. L&apos;
          <strong>Anteprima del gradiente</strong> si aggiorna a ogni modifica.
        </P>
        <P>
          <strong>Aggiungi punto di colore</strong> aggiunge un colore casuale al 50%, fino a
          cinque punti, e <strong>Rimuovi</strong> compare su ogni punto finché ce ne sono più di
          due. <strong>Genera gradiente casuale</strong> sostituisce tutti i punti con due colori
          casuali allo 0% e al 100% e sceglie un angolo casuale; non cambia il tipo di gradiente.
        </P>
        <P>Lo strumento parte con questo gradiente, mostrato in tre forme pronte da copiare:</P>
        <Pre label="Codice CSS / Valore della proprietà CSS / Immagine di sfondo">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="Quale output copiare">
        <Table
          caption="I tre campi di output"
          head={["Campo", "Usalo quando"]}
          rows={[
            [
              "Codice CSS",
              <>
                Vuoi il corpo completo di una regola. <C>background</C> è una shorthand, quindi
                reimposta anche <C>background-color</C>, <C>background-size</C> e le altre
                proprietà di sfondo impostate in precedenza sull&apos;elemento.
              </>,
            ],
            [
              "Valore della proprietà CSS",
              "Ti serve il valore puro: una custom property, un oggetto di stile in JavaScript, oppure una mask o un border-image.",
            ],
            [
              "Immagine di sfondo",
              <>
                Vuoi mantenere un <C>background-color</C> di fallback o altre impostazioni di
                sfondo sullo stesso elemento.
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="Angoli, punti e forma radiale">
        <P>
          I gradienti sono definiti in{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>
          . Per <C>linear-gradient</C>, <C>0deg</C> punta verso l&apos;alto e gli angoli ruotano in
          senso orario, quindi <C>90deg</C> va da sinistra a destra, <C>180deg</C> dall&apos;alto
          in basso e <C>270deg</C> da destra a sinistra. <C>360deg</C> ha la stessa direzione di{" "}
          <C>0deg</C>.
        </P>
        <P>
          I punti vengono scritti in ordine di posizione, qualunque sia il loro ordine
          nell&apos;elenco. Aggiungendo un punto e poi spostando il primo all&apos;80% si ottiene:
        </P>
        <Pre label="Punti ordinati per posizione">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          Tra due punti il browser sfuma i colori. Quando due punti condividono la stessa
          posizione, il cambio avviene lì senza sfumatura: è così che si creano strisce e bordi
          netti.
        </P>
        <P>
          Il tipo Radiale scrive sempre <C>radial-gradient(circle, ...)</C>: un cerchio centrato
          nell&apos;elemento che si estende fino all&apos;angolo più lontano, la dimensione
          predefinita di CSS. Con i punti predefiniti risulta{" "}
          <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>. Per un&apos;ellisse,
          un&apos;origine non centrata o una dimensione diversa, modifica il valore copiato, ad
          esempio <C>radial-gradient(ellipse at top left, ...)</C>.
        </P>
      </Section>

      <Section title="Scrivere i colori">
        <P>
          Il campo di testo di ogni punto accetta le quattro forme HEX di CSS: <C>#rgb</C>,{" "}
          <C>#rgba</C>, <C>#rrggbb</C> e <C>#rrggbbaa</C>. Il codice viene scritto nel CSS così
          come lo digiti, quindi <C>#f00</C> dà{" "}
          <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>, e un <C>#</C> mancante viene
          aggiunto automaticamente. Le forme con alfa creano punti trasparenti:{" "}
          <C>#667eea00</C> è il primo colore predefinito completamente trasparente, utile per
          sfumare un&apos;immagine nella pagina.
        </P>
        <P>
          Qualsiasi altra cosa, come un codice a cinque cifre tipo <C>#66eea</C>, un nome di colore
          come <C>tomato</C> o un valore <C>rgb()</C>, mostra un errore sotto quel punto e lascia
          vuoti i tre campi di output finché non viene corretta. Un solo colore non valido farebbe
          scartare al browser l&apos;intera dichiarazione, quindi lo strumento non offre mai quel
          CSS da copiare. Converti gli altri formati in HEX con il{" "}
          <ToolLink id="color-converter" locale="it">
            convertitore di colori
          </ToolLink>
          . Il selettore di colore mostra la parte RGB del codice e ignora il suo alfa.
        </P>
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>
              Gradiente su <C>background-color</C>.
            </strong>{" "}
            Un gradiente è un&apos;immagine, quindi funziona solo in <C>background</C> o{" "}
            <C>background-image</C> (e in altre proprietà di immagine), mai in{" "}
            <C>background-color</C>.
          </Item>
          <Item>
            <strong>Testo sopra un gradiente.</strong> Il contrasto cambia lungo il gradiente.
            Verifica che il testo resti leggibile rispetto a entrambi i colori alle estremità, non
            solo al centro.
          </Item>
          <Item>
            <strong>Aspettarsi più controllo.</strong> Non ci sono opzioni per gradienti ripetuti
            o conici, né un angolo per i gradienti radiali. Sono CSS validi, ma devi modificare a
            mano il valore copiato.
          </Item>
        </List>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Ti servono colori che stiano bene insieme? Parti dal{" "}
          <ToolLink id="color-palette-generator" locale="it">
            generatore di palette di colori
          </ToolLink>
          , oppure converti un colore tra HEX, RGB e HSL con il{" "}
          <ToolLink id="color-converter" locale="it">
            convertitore di colori
          </ToolLink>
          . Per completare una card o un pulsante, aggiungi profondità con il{" "}
          <ToolLink id="box-shadow-generator" locale="it">
            generatore di box-shadow
          </ToolLink>{" "}
          e arrotondane gli angoli con il{" "}
          <ToolLink id="border-radius-generator" locale="it">
            generatore di border-radius
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Il gradiente viene assemblato come stringa e mostrato in anteprima dal tuo browser. Lo
          strumento non effettua richieste di rete e non salva nulla; ricaricando la pagina torna
          il gradiente predefinito.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come creo un gradiente CSS?",
      answer:
        "Scegli Lineare o Radiale, imposta l'angolo per un gradiente lineare, poi scegli i colori e le posizioni dei punti di colore. Copia il risultato da Codice CSS, Valore della proprietà CSS o Immagine di sfondo.",
    },
    {
      question: "Quanti punti di colore può avere un gradiente qui?",
      answer:
        "Da 2 a 5. Aggiungi punto di colore aggiunge un colore casuale al 50%, e ogni punto può essere rimosso finché ce ne sono più di due.",
    },
    {
      question: "In quale direzione punta l'angolo di un gradiente CSS?",
      answer:
        "0deg punta verso l'alto e gli angoli ruotano in senso orario, quindi 90deg va da sinistra a destra e 180deg dall'alto in basso.",
    },
    {
      question: "Per un gradiente devo usare background o background-image?",
      answer:
        "Funzionano entrambi. background è una shorthand che reimposta anche le altre proprietà di sfondo, come background-color. Usa background-image quando vuoi mantenere un colore di fallback o altre impostazioni di sfondo sull'elemento.",
    },
    {
      question: "Quali formati di colore posso scrivere in un punto di colore?",
      answer:
        "Codici HEX in una qualsiasi delle quattro forme CSS: #rgb, #rgba, #rrggbb o #rrggbbaa. Altri valori, come i nomi dei colori o un codice HEX a cinque cifre, mostrano un errore e i campi di output restano vuoti finché il colore non viene corretto, così non copi mai un gradiente che il browser scarterebbe.",
    },
  ],
};
