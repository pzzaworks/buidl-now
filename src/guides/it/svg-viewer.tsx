import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Visualizzatore SVG: anteprima online del codice SVG",
  features: [
    "Anteprima in tempo reale del markup SVG incollato",
    "Larghezza e altezza dell'anteprima regolabili",
    "Vista del codice con evidenziazione della sintassi e numeri di riga",
    "Lunghezza del codice in caratteri e dimensione del file in KB",
    "Anteprima sicura: l'SVG viene mostrato come immagine, quindi gli script non vengono eseguiti",
    "SVG di esempio da cui partire",
  ],
  body: (
    <>
      <Section title="Visualizza l'anteprima del codice SVG">
        <P>
          Incolla il markup SVG in <strong>Codice SVG</strong>. Non appena il testo contiene un
          tag <C>{"<svg"}</C>, lo strumento mostra:
        </P>
        <List>
          <Item>
            <strong>Anteprima SVG</strong>: il disegno, ridimensionato per rientrare nel riquadro
            definito da <strong>Larghezza anteprima (px)</strong> e{" "}
            <strong>Altezza anteprima (px)</strong> (300 per 300 per impostazione predefinita)
            mantenendo le proporzioni;
          </Item>
          <Item>
            una copia del codice con evidenziazione della sintassi, numeri di riga e un pulsante
            di copia;
          </Item>
          <Item>
            <strong>Lunghezza codice</strong> in caratteri e <strong>Dimensione file</strong> in
            KB, misurata in byte UTF-8.
          </Item>
        </List>
        <P>
          <strong>Carica SVG di esempio</strong> inserisce una piccola faccina sorridente con cui
          provare lo strumento: 351 caratteri, mostrati come 0.34 KB. <strong>Reimposta</strong>{" "}
          cancella il codice e riporta la dimensione dell&apos;anteprima a 300 per 300.
        </P>
        <P>
          Se il campo contiene solo spazi, lo strumento ti chiede di inserire il codice SVG.
          Senza un tag <C>{"<svg>"}</C> mostra{" "}
          <strong>SVG non valido: deve contenere un tag &lt;svg&gt;</strong> invece di
          un&apos;anteprima. SVG è XML, dove i nomi dei tag distinguono tra maiuscole e
          minuscole, quindi un <C>{"<SVG>"}</C> o un <C>{"<Svg>"}</C> non verrebbe disegnato: in
          quei casi lo strumento indica{" "}
          <strong>
            SVG non valido: i nomi dei tag distinguono tra maiuscole e minuscole, quindi scrivi
            &lt;svg&gt; in minuscolo
          </strong>
          .
        </P>
      </Section>

      <Section title="Perché l'anteprima è un'immagine">
        <P>
          L&apos;anteprima viene disegnata nel modo in cui un tag <C>{"<img>"}</C> disegna un
          file SVG, non inserendo il markup nella pagina. I browser applicano regole rigide agli
          SVG usati come immagini:
        </P>
        <List>
          <Item>
            Gli elementi <C>{"<script>"}</C> e gli event handler come <C>onload</C> non vengono
            eseguiti, quindi un file incollato non può agire all&apos;interno di questo sito.
          </Item>
          <Item>
            Le risorse esterne non vengono caricate: immagini, font e fogli di stile referenziati
            tramite URL restano vuoti. Incorporali come data URL se devono essere visibili.
          </Item>
          <Item>
            Le animazioni scritte in SMIL o in CSS all&apos;interno del file vengono comunque
            riprodotte.
          </Item>
        </List>
        <P>
          Per questo qui è sicuro aprire file SVG di provenienza sconosciuta. Significa anche che
          l&apos;anteprima corrisponde all&apos;aspetto che il file avrà in una pagina web tramite{" "}
          <C>{"<img>"}</C> o un <C>background-image</C> CSS. Se l&apos;SVG non ha un attributo{" "}
          <C>xmlns</C>, che non serve per l&apos;SVG inline in HTML, lo strumento aggiunge{" "}
          <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C> per l&apos;anteprima, così il
          browser può comunque leggerlo come SVG. Il tuo codice non viene modificato.
        </P>
      </Section>

      <Section title="Quando l'anteprima resta vuota o sembra sbagliata">
        <List>
          <Item>
            <strong>XML non valido.</strong> Lo strumento controlla solo la presenza del tag{" "}
            <C>{"<svg"}</C>; non analizza il markup. Un tag non chiuso, una <C>&amp;</C> senza
            escape o una virgoletta fuori posto impediscono di disegnare l&apos;intera immagine.
          </Item>
          <Item>
            <strong>Nessun viewBox.</strong> Senza un <C>viewBox</C>, un SVG non può adattare il
            proprio contenuto al riquadro dell&apos;anteprima, quindi il disegno compare alla sua
            dimensione o viene tagliato. Aggiungi un <C>viewBox</C> che corrisponda al sistema di
            coordinate, ad esempio <C>viewBox=&quot;0 0 24 24&quot;</C> per un&apos;icona da 24
            pixel.
          </Item>
          <Item>
            <strong>Disegno fuori dal viewBox.</strong> Le forme con coordinate al di fuori del{" "}
            <C>viewBox</C> vengono ritagliate.
          </Item>
          <Item>
            <strong>Riempimenti currentColor.</strong> Le icone che usano{" "}
            <C>fill=&quot;currentColor&quot;</C> prendono il colore dal testo circostante, e
            un&apos;immagine non ne ha, quindi vengono rese in nero.
          </Item>
        </List>
        <Pre label="Un SVG minimo e valido">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          Gli elementi e gli attributi sono definiti nella{" "}
          <Ext href="https://www.w3.org/TR/SVG2/">specifica SVG 2</Ext>; il{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            riferimento su viewBox di MDN
          </Ext>{" "}
          spiega il sistema di coordinate.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          L&apos;anteprima viene costruita nel tuo browser a partire da un data URL. L&apos;SVG
          non viene caricato né salvato e non ha un link di condivisione, quindi le icone interne
          e le grafiche non ancora pubblicate restano sul tuo computer.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="image-base64" locale="it">Da immagine a Base64</ToolLink> per
            trasformare un file immagine in un data URL.
          </Item>
          <Item>
            <ToolLink id="favicon-generator" locale="it">Generatore di favicon</ToolLink> per
            creare le icone del sito.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="it">Formattatore XML</ToolLink> per indentare il
            markup SVG e verificare che sia ben formato.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="it">Convertitore di colori</ToolLink> per i
            colori di fill e stroke.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come visualizzo l'anteprima di un codice SVG?",
      answer:
        "Incolla il markup SVG nel campo Codice SVG. L'anteprima compare non appena il testo contiene un tag <svg>, insieme a una copia evidenziata del codice e alla sua dimensione.",
    },
    {
      question: "È sicuro aprire qui un SVG di provenienza sconosciuta?",
      answer:
        "Sì. L'anteprima viene resa come immagine, e i browser non eseguono script o event handler né caricano risorse esterne nelle immagini SVG. Inoltre il file non viene caricato da nessuna parte.",
    },
    {
      question: "Perché il mio SVG non viene visualizzato?",
      answer:
        "Le cause più comuni sono un XML malformato, come un tag non chiuso o una e commerciale senza escape, un tag <svg> mancante, oppure un viewBox mancante, che impedisce al disegno di adattarsi al riquadro dell'anteprima.",
    },
    {
      question: "Perché la mia icona viene resa in nero?",
      answer:
        "Probabilmente usa fill=\"currentColor\", che prende il colore dal testo circostante. Un SVG mostrato come immagine non ha un colore del testo circostante, quindi ripiega sul nero.",
    },
  ],
};
