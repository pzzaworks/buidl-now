import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di slug: trasforma un titolo in uno slug per URL",
  features: [
    "Slug adatto agli URL generato mentre scrivi",
    "Separatore trattino o underscore",
    "Conversione in minuscolo facoltativa",
    "Traslitterazione delle lettere latine accentate (da é a e, da ő a o, da İ a I, da ß a ss, da ł a l)",
    "Punteggiatura e simboli rimossi, separatori ripetuti compressi",
    "Copia lo slug con un clic",
  ],
  body: (
    <>
      <Section title="Genera uno slug">
        <P>
          Scrivi o incolla un titolo in <strong>Input testo</strong>. Lo slug compare in{" "}
          <strong>Slug generato</strong> mentre scrivi, con un pulsante di copia; non c&apos;è
          nessun pulsante da premere. <C>Hello World!</C> diventa <C>hello-world</C>.
        </P>
        <P>Tre opzioni modificano il risultato, e lo slug si aggiorna non appena ne cambi una:</P>
        <List>
          <Item>
            <strong>Converti in minuscolo</strong> (attiva per impostazione predefinita).
            Disattivala per mantenere le maiuscole originali: <C>Hello-World</C>.
          </Item>
          <Item>
            <strong>Traslittera i caratteri speciali</strong> (attiva per impostazione
            predefinita). Sostituisce le lettere latine accentate con quelle semplici prima di
            qualsiasi altro passaggio.
          </Item>
          <Item>
            <strong>Separatore</strong>: <strong>Trattino (-)</strong> o{" "}
            <strong>Trattino basso (_)</strong>. Con l&apos;underscore, <C>Hello World!</C> diventa{" "}
            <C>hello_world</C>.
          </Item>
        </List>
        <P>
          <strong>Reimposta</strong> cancella il testo e lascia le opzioni come sono.
        </P>
      </Section>

      <Section title="Come viene costruito lo slug">
        <List ordered>
          <Item>
            Le lettere accentate vengono traslitterate, se l&apos;opzione è attiva: <C>é</C> in{" "}
            <C>e</C>, <C>ş</C> in <C>s</C>, <C>İ</C> in <C>I</C>, <C>ß</C> in <C>ss</C>, <C>æ</C>{" "}
            in <C>ae</C>, <C>ł</C> in <C>l</C>. Le maiuscole restano maiuscole.
          </Item>
          <Item>Il testo viene portato in minuscolo, se l&apos;opzione è attiva.</Item>
          <Item>
            Ogni carattere che non è una lettera ASCII, una cifra, un underscore, un trattino o
            uno spazio viene eliminato. Gli apostrofi spariscono senza lasciare spazi, quindi{" "}
            <C>Don&apos;t</C> diventa <C>dont</C>.
          </Item>
          <Item>
            Ogni sequenza di spazi, trattini e underscore diventa un solo separatore, e i
            separatori all&apos;inizio e alla fine vengono rimossi.
          </Item>
        </List>
        <Table
          caption="Esempi di slug con le opzioni predefinite"
          head={["Input", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="Accenti, altri sistemi di scrittura e simboli">
        <P>
          La traslitterazione applica prima la decomposizione canonica Unicode (
          <Ext href="https://unicode.org/reports/tr15/">NFD</Ext>), che divide una lettera come{" "}
          <C>é</C>, <C>ő</C> o <C>İ</C> nella lettera di base e nei suoi segni diacritici, e poi
          elimina i segni. Questo copre ogni lettera latina accentata che Unicode sa decomporre,
          in qualsiasi lingua: <C>Szőlő és bor</C> diventa <C>szolo-es-bor</C>. Le lettere senza
          decomposizione provengono da una piccola tabella: <C>æ</C>, <C>œ</C>, <C>ß</C>,{" "}
          <C>ð</C>, <C>đ</C>, <C>þ</C>, <C>ø</C>, <C>ł</C>, <C>ı</C> e poche altre più rare,
          quindi <C>Đorđe Łódź</C> diventa <C>dorde-lodz</C>. Ogni lettera corrisponde a una sola
          forma semplice, quindi le dieresi tedesche perdono i puntini invece di guadagnare una{" "}
          <C>e</C>: <C>Ärger über Straße</C> diventa <C>arger-uber-strasse</C>, non{" "}
          <C>aerger-ueber-strasse</C>.
        </P>
        <P>Alcuni risultati che è facile non notare:</P>
        <List>
          <Item>
            <strong>Le maiuscole sopravvivono alla traslitterazione.</strong> Con{" "}
            <strong>Converti in minuscolo</strong> disattivata,{" "}
            <C>İstanbul&apos;da Şehir Gezisi</C> diventa <C>Istanbulda-Sehir-Gezisi</C> e{" "}
            <C>Ærø Øl Straße</C> diventa <C>Aero-Ol-Strasse</C>.
          </Item>
          <Item>
            <strong>Gli alfabeti non latini spariscono del tutto.</strong> Cirillico, greco,
            arabo, cinese e altri sistemi di scrittura non vengono traslitterati, quindi{" "}
            <C>Привет мир</C> non lascia nulla e non viene mostrato alcuno slug. Per quelle pagine
            scrivi un titolo in caratteri latini, oppure mantieni la scrittura originale e lascia
            che il browser la codifichi in percent-encoding.
          </Item>
          <Item>
            <strong>I simboli non hanno significato.</strong> <C>C++</C> e <C>C#</C> diventano
            entrambi <C>c</C>, e <C>&amp;</C> viene rimosso invece di essere scritto per esteso.
            Scrivi <C>and</C>, <C>plus</C> o <C>sharp</C> nel titolo se la differenza conta.
          </Item>
          <Item>
            <strong>Disattivare la traslitterazione elimina le lettere accentate.</strong>{" "}
            <C>Crème Brûlée &amp; Café</C> dà allora <C>crme-brle-caf</C>, quindi lascia
            l&apos;opzione attiva a meno che il tuo input non sia ASCII semplice.
          </Item>
        </List>
      </Section>

      <Section title="Trattini o underscore?">
        <P>
          Per gli URL usa i trattini. Le{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            linee guida sulla struttura degli URL
          </Ext>{" "}
          di Google consigliano i trattini invece degli underscore per separare le parole, e la
          maggior parte di blog, CMS e framework genera slug con trattini. Gli underscore sono
          comodi per identificatori che non sono URL, come nomi di file, chiavi di database o
          nomi in stile variabile d&apos;ambiente.
        </P>
        <P>
          Entrambi i separatori fanno parte dei caratteri non riservati di{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, insieme
          a lettere ASCII, cifre, punto e tilde. Poiché uno slug prodotto da questo strumento
          contiene solo questi caratteri, non ha mai bisogno di percent-encoding e si legge allo
          stesso modo nella barra degli indirizzi, nei log e nei link.
        </P>
        <P>
          Lo strumento non accorcia gli slug né rimuove parole come <C>a</C> o <C>the</C>, quindi
          un titolo lungo dà uno slug lungo. Accorcia il titolo, o modifica lo slug a mano, se
          vuoi un URL compatto.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Lo slug viene calcolato nel tuo browser mentre scrivi. Nulla viene inviato a un server
          o salvato.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="case-converter" locale="it">Converti tra camelCase, snake_case e kebab-case</ToolLink>{" "}
            per gli identificatori nel codice.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="it">Codifica il testo per gli URL</ToolLink> quando
            devi mantenere caratteri che uno slug eliminerebbe.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="it">Converti un nome di dominio internazionalizzato</ToolLink>{" "}
            nella sua forma <C>xn--</C>.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="it">Ripulisci gli spazi bianchi</ToolLink> nel
            testo di partenza.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Che cos'è lo slug di un URL?",
      answer:
        "Uno slug è la parte leggibile di un URL che dà il nome a una pagina, come hello-world in example.com/blog/hello-world. Di solito contiene solo lettere minuscole, cifre e trattini.",
    },
    {
      question: "Gli slug dovrebbero usare trattini o underscore?",
      answer:
        "Trattini. Google consiglia i trattini invece degli underscore per separare le parole negli URL. Questo strumento usa il trattino per impostazione predefinita e offre l'opzione underscore per identificatori che non sono URL.",
    },
    {
      question: "Come vengono gestiti i caratteri accentati?",
      answer:
        "Con Traslittera i caratteri speciali attiva, gli accenti vengono rimossi tramite la decomposizione Unicode, quindi é diventa e, ő diventa o e İ diventa I, e le lettere senza decomposizione provengono da una piccola tabella: ad esempio ß diventa ss e ł diventa l. Gli alfabeti non latini vengono rimossi.",
    },
    {
      question: "Perché il mio slug è vuoto?",
      answer:
        "Tutto ciò che non è una lettera ASCII, una cifra, uno spazio, un trattino o un underscore viene rimosso. Un titolo scritto solo in cirillico, cinese o un altro alfabeto non latino, oppure solo con simboli, non lascia nulla.",
    },
  ],
};
