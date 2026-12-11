import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di box-shadow CSS con ombre sovrapposte",
  features: [
    "Fino a 5 ombre sovrapposte",
    "Spostamento orizzontale e verticale, sfocatura, estensione, colore e opacità per ogni ombra",
    "Ombre interne (inset)",
    "Sei preset: Leggera, Media, Grande, XL, Interna e Contorno",
    "Anteprima dal vivo su un colore di sfondo a tua scelta",
    "Copia come CSS o come valore arbitrario Tailwind",
  ],
  body: (
    <>
      <Section title="Progettare un'ombra">
        <P>
          Parti da un preset o dall&apos;ombra predefinita a due livelli, poi regola ogni ombra in{" "}
          <strong>Ombre</strong>. Ogni ombra ha slider per lo spostamento{" "}
          <strong>Orizzontale</strong> e <strong>Verticale</strong> (da -50 a 50px), la{" "}
          <strong>Sfocatura</strong> (da 0 a 100px) e l&apos;<strong>Estensione</strong> (da -50 a
          50px), un selettore di <strong>Colore</strong> con un campo di testo, uno slider di{" "}
          <strong>Opacità</strong> e una casella <strong>Interna</strong>.{" "}
          <strong>Aggiungi ombra</strong> aggiunge un altro livello, fino a cinque, e{" "}
          <strong>Rimuovi</strong> ne elimina uno finché ne resta più di uno.
        </P>
        <P>
          L&apos;<strong>Anteprima</strong> mostra un quadrato bianco con angoli arrotondati sul
          colore impostato in <strong>Sfondo dell&apos;anteprima</strong>, così puoi verificare
          come appare un&apos;ombra sul colore della tua pagina. Sotto, <strong>Codice CSS</strong>{" "}
          contiene la dichiarazione e <strong>Valore arbitrario Tailwind</strong> la stessa ombra
          come classe Tailwind:
        </P>
        <Pre label="Ombra predefinita">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="I preset">
        <P>
          Fare clic su un preset sostituisce tutte le ombre attuali. I preset di elevazione
          sovrappongono due livelli neri morbidi, uno più grande e sfocato e uno più stretto, che
          risultano più naturali di un&apos;ombra singola.
        </P>
        <Table
          caption="Preset di box-shadow e il loro CSS"
          head={["Preset", "Valore di box-shadow"]}
          rows={[
            ["Leggera", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["Media", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["Grande", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["Interna", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["Contorno", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          Contorno non ha spostamento né sfocatura, solo estensione, quindi disegna un anello
          pieno che segue gli angoli arrotondati dell&apos;elemento. Per questo è un indicatore di
          focus molto comune. A differenza di <C>border</C>, un&apos;ombra non occupa spazio nel
          layout, quindi aggiungerla non sposta mai gli elementi vicini.
        </P>
      </Section>

      <Section title="Come funzionano i valori di box-shadow">
        <P>
          La sintassi è definita nel{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Ogni ombra si scrive come <C>[inset] offset-x offset-y blur spread color</C>, e più
          ombre sono separate da virgole.
        </P>
        <List>
          <Item>
            <strong>Gli spostamenti</strong> muovono l&apos;ombra verso destra e verso il basso; i
            valori negativi la muovono verso sinistra e verso l&apos;alto.
          </Item>
          <Item>
            <strong>La sfocatura</strong> ammorbidisce il bordo. Non può essere negativa, ed è per
            questo che lo slider si ferma a 0.
          </Item>
          <Item>
            <strong>L&apos;estensione</strong> ingrandisce l&apos;ombra prima della sfocatura;
            un&apos;estensione negativa la riduce, il che evita che un&apos;ombra morbida si veda
            ai lati dell&apos;elemento.
          </Item>
          <Item>
            <strong>Interna</strong> disegna l&apos;ombra all&apos;interno del bordo, come se
            l&apos;elemento fosse premuto verso l&apos;interno.
          </Item>
          <Item>
            <strong>L&apos;ordine</strong> conta: la prima ombra dell&apos;elenco viene dipinta
            sopra. L&apos;Ombra 1 nello strumento è la prima nel CSS.
          </Item>
        </List>
        <P>
          Colore e opacità sono combinati in un unico valore <C>rgba()</C>, quindi un&apos;ombra
          nera al 10% di opacità diventa <C>rgba(0, 0, 0, 0.1)</C>. Una nuova ombra creata con
          Aggiungi ombra parte da <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>.
        </P>
      </Section>

      <Section title="Formati di colore">
        <P>
          Il campo del colore accetta le quattro forme HEX del CSS, con o senza il <C>#</C>{" "}
          iniziale: <C>#rgb</C>, <C>#rgba</C>, <C>#rrggbb</C> e <C>#rrggbbaa</C>. I codici brevi
          vengono espansi, quindi <C>#f00</C> sul preset Contorno dà{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C>, come <C>#ff0000</C>. Un alfa nel codice
          viene moltiplicato per lo slider Opacità: <C>#ff000080</C> (circa 50% di alfa) al 50%
          di opacità dà <C>rgba(255, 0, 0, 0.251)</C>.
        </P>
        <P>
          Qualsiasi altra cosa, come un nome di colore tipo <C>red</C> o un valore <C>rgb()</C>,
          mostra un errore sotto il campo e lascia vuoti i campi Codice CSS e Tailwind finché il
          colore non viene corretto, così non copi mai un&apos;ombra del colore sbagliato.
          Converti gli altri formati in HEX con il{" "}
          <ToolLink id="color-converter" locale="it">convertitore di colori</ToolLink>. Il campo
          Sfondo dell&apos;anteprima accetta le stesse forme.
        </P>
      </Section>

      <Section title="Usare il valore Tailwind">
        <P>
          I nomi delle classi Tailwind non possono contenere spazi, quindi lo strumento sostituisce
          ogni spazio con un trattino basso, e Tailwind riconverte i trattini bassi in spazi
          quando genera il CSS. È la sintassi dei{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            valori arbitrari
          </Ext>
          , quindi la classe funziona senza aggiungere un&apos;ombra al tuo tema Tailwind.
          Incolla la classe così com&apos;è: riconvertire i trattini bassi in spazi la spezza in
          diverse classi non valide.
        </P>
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>Ombre che sembrano sporche.</strong> Un&apos;opacità alta con una sfocatura
            ampia diventa una foschia grigia. Due livelli a bassa opacità, come nei preset, di
            solito sono più puliti di un&apos;unica ombra intensa.
          </Item>
          <Item>
            <strong>Ombre tagliate.</strong> Un genitore con <C>overflow: hidden</C> taglia la
            parte dell&apos;ombra che cade al suo esterno. Aggiungi padding al genitore o sposta
            l&apos;ombra sul genitore.
          </Item>
          <Item>
            <strong>Ombre sul testo.</strong> <C>box-shadow</C> segue il riquadro
            dell&apos;elemento, non i suoi glifi. Per il testo serve <C>text-shadow</C>.
          </Item>
        </List>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Le ombre seguono <C>border-radius</C>, quindi modella prima gli angoli con il{" "}
          <ToolLink id="border-radius-generator" locale="it">generatore di border-radius</ToolLink>.
          Abbina alla card uno sfondo creato con il{" "}
          <ToolLink id="gradient-generator" locale="it">generatore di gradienti</ToolLink>
          , scegli un colore del brand per un anello colorato con il{" "}
          <ToolLink id="color-palette-generator" locale="it">generatore di palette di colori</ToolLink>{" "}
          e riordina il foglio di stile finale con il{" "}
          <ToolLink id="css-formatter" locale="it">formattatore CSS</ToolLink>.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          La stringa dell&apos;ombra viene costruita e mostrata in anteprima nel tuo browser. Lo
          strumento non fa richieste di rete e non salva nulla; ricaricare la pagina riporta
          l&apos;ombra predefinita.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come aggiungo più di un'ombra?",
      answer:
        "Premi Aggiungi ombra per aggiungere un altro livello, fino a cinque. Lo strumento le scrive come un unico valore box-shadow separato da virgole, e la prima ombra dell'elenco viene dipinta sopra.",
    },
    {
      question: "Che cosa fa lo spread in box-shadow?",
      answer:
        "Lo spread ingrandisce l'ombra su ogni lato prima della sfocatura, e uno spread negativo la riduce. Senza spostamento e senza sfocatura, lo spread da solo disegna un anello pieno, come nel preset Contorno.",
    },
    {
      question: "Come uso l'ombra in Tailwind CSS?",
      answer:
        "Copia il campo Valore arbitrario Tailwind, per esempio shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)] per il preset Contorno. I trattini bassi stanno per spazi e Tailwind li riconverte quando genera il CSS.",
    },
    {
      question: "Quali formati di colore posso scrivere per un'ombra?",
      answer:
        "Qualsiasi forma HEX del CSS: #rgb, #rgba, #rrggbb o #rrggbbaa, con o senza il #. Un alfa nel codice viene moltiplicato per lo slider Opacità. I nomi di colore e i valori rgb() mostrano un errore e i campi CSS restano vuoti finché non inserisci un codice HEX.",
    },
  ],
};
