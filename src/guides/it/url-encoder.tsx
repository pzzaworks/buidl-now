import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codificatore e decodificatore URL (percent-encoding)",
  features: [
    "Percent-encoding del testo da usare in un componente di URL",
    "Decodifica del testo con percent-encoding in caratteri leggibili",
    "Codifica UTF-8 per lettere accentate, caratteri CJK ed emoji",
    "Due riquadri modificabili, codifica e decodifica in entrambe le direzioni",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Codifica o decodifica un componente di URL">
        <P>
          Scrivi in <strong>Testo decodificato</strong> e premi <strong>Codifica</strong> per
          riempire <strong>Testo codificato in URL</strong>. Incolla un valore codificato nel
          riquadro inferiore e premi <strong>Decodifica</strong> per ottenere il testo leggibile in
          quello superiore. Entrambi i riquadri restano modificabili; <strong>Reimposta</strong>{" "}
          li svuota.
        </P>
        <Table
          caption="Esempi di codifica URL"
          head={["Decodificato", "Codificato"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          Lo strumento usa{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          e{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>{" "}
          di JavaScript. È pensato per un solo pezzo di URL alla volta: il valore di un parametro
          di query, un segmento di percorso o un frammento.
        </P>
      </Section>

      <Section title="Come funziona il percent-encoding">
        <P>
          Un URL può contenere solo un insieme limitato di caratteri ASCII, e alcuni di essi, come{" "}
          <C>?</C>, <C>&amp;</C>, <C>=</C>, <C>/</C> e <C>#</C>, gli danno la struttura. Il
          percent-encoding, definito nella{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>, scrive
          qualsiasi altro byte come <C>%</C> seguito da due cifre hex. Il testo viene prima
          trasformato in byte UTF-8, quindi <C>é</C> (2 byte) diventa <C>%C3%A9</C> e
          l&apos;emoji <C>😀</C> (4 byte) diventa <C>%F0%9F%98%80</C>.
        </P>
        <P>
          Restano invariati: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C> e{" "}
          <C>{"- _ . ! ~ * ' ( )"}</C>. Ogni altro carattere viene codificato, compresi tutti
          quelli strutturali, ed è proprio questo lo scopo: un valore come <C>a+b=c&amp;d</C>{" "}
          sopravvive come un unico parametro invece di essere diviso in più parti.
        </P>
        <P>
          La RFC 3986 elenca solo <C>- _ . ~</C> come sempre sicuri. I cinque caratteri in più{" "}
          <C>{"! * ' ( )"}</C> sono ammessi nella maggior parte dei punti ma hanno un significato
          riservato in alcuni schemi. Se un&apos;API firma le richieste con una codifica RFC 3986
          rigorosa, come fanno OAuth 1.0 e AWS Signature Version 4, codifica anche quei cinque.
        </P>
      </Section>

      <Section title="Spazi: %20 o +?">
        <P>
          Questo strumento scrive uno spazio come <C>%20</C> e decodifica <C>+</C> come un segno
          più letterale: <C>a+b%20c</C> viene decodificato in <C>a+b c</C>. È corretto per i
          percorsi e per la maggior parte delle API.
        </P>
        <P>
          I form HTML e <C>URLSearchParams</C> usano un formato diverso,{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          , in cui uno spazio si scrive come <C>+</C>. Per decodificare una query string copiata
          dall&apos;invio di un form, sostituisci prima ogni <C>+</C> con uno spazio, oppure
          decodificala nel codice:
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>Codificare un URL intero.</strong> Poiché lo strumento codifica anche{" "}
            <C>:</C>, <C>/</C> e <C>?</C>, <C>https://example.com/a b?q=1</C> diventa{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>, che non è più un link funzionante.
            Codifica solo i valori che inserisci, poi componi l&apos;URL.
          </Item>
          <Item>
            <strong>Input malformato in decodifica.</strong> Un <C>%</C> isolato come in{" "}
            <C>100%</C>, una sequenza troncata come <C>%E0%A4%A</C>, o un byte che non è UTF-8
            valido come la vecchia forma Latin-1 <C>caf%E9</C> non possono essere decodificati. Il
            riquadro Testo decodificato viene allora svuotato invece di mostrare un errore.
          </Item>
          <Item>
            <strong>Doppia codifica.</strong> Codificare un valore già codificato trasforma{" "}
            <C>%20</C> in <C>%2520</C>. Se vedi <C>%25</C> in un URL, decodifica una volta e
            controlla se era stato codificato due volte.
          </Item>
        </List>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Codifica e decodifica avvengono nel tuo browser con le funzioni JavaScript integrate. Lo
          strumento non invia nulla in rete e non memorizza nulla, il che è importante quando
          l&apos;URL contiene token, parametri firmati o indirizzi email.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="html-encoder" locale="it">Codificatore di entità HTML</ToolLink> per il
            testo inserito in HTML anziché in un URL.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="it">Codificatore Base64</ToolLink> per un testo
            sicuro per i dati binari.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="it">Convertitore Punycode</ToolLink> per i nomi di
            dominio internazionali, che usano una codifica propria anziché il percent-encoding.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="it">Generatore di slug</ToolLink> per percorsi
            URL leggibili che non richiedono alcuna codifica.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come codifico una stringa per un URL?",
      answer:
        "Scrivila in Testo decodificato e premi Codifica. Ogni carattere tranne lettere, cifre e - _ . ! ~ * ' ( ) viene sostituito da % e dal valore hex dei suoi byte UTF-8, quindi uno spazio diventa %20.",
    },
    {
      question: "Perché un + resta un + quando decodifico?",
      answer:
        "Nel percent-encoding un + è un segno più letterale. Solo la codifica dei form HTML usa + per lo spazio. Sostituisci + con uno spazio prima di decodificare i dati di un form, oppure usa URLSearchParams nel codice.",
    },
    {
      question: "Devo codificare un URL intero con questo strumento?",
      answer:
        "No. Codifica anche : / ? & = e #, il che rompe la struttura dell'URL. Codifica ogni valore di parametro o segmento di percorso separatamente e poi costruisci l'URL.",
    },
    {
      question: "Perché il risultato decodificato è vuoto?",
      answer:
        "L'input non è un percent-encoding valido: un % non seguito da due cifre hex, una sequenza troncata o byte che non sono UTF-8 valido. Correggi l'input e premi di nuovo Decodifica.",
    },
  ],
};
