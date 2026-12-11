import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Chrome 120 su Windows", "Chrome 120.0.0.0", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Edge 120 su Windows", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Opera 106 su Windows", "Opera 106.0.0.0", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Safari 17 su un Mac", "Safari 17.2", "macOS 10.15.7", "Desktop", "WebKit 605.1"],
  ["Firefox 121 su Ubuntu", "Firefox 121.0", "Ubuntu", "Desktop", "Gecko 121.0"],
  ["Safari su un iPhone", "Safari 17.0", "iOS 17.0", "Mobile, Apple, iPhone", "WebKit 605.1"],
  ["Safari su un iPad", "Safari 17.2", "iOS 17.2", "Tablet, Apple, iPad", "WebKit 605.1"],
  ["Chrome su un iPhone", "Chrome 120.0.6099.119", "iOS 17.2", "Mobile, Apple, iPhone", "WebKit 605.1"],
  ["Chrome su un Samsung Galaxy S9", "Chrome 74.0.3729.157", "Android 9", "Mobile, Samsung, SM-G960F", "Blink 74.0.3729.157"],
  ["Chrome su un tablet Android", "Chrome 120.0.0.0", "Android 13", "Tablet", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "Desktop", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "Sconosciuto", "Sconosciuto", "Desktop", "Sconosciuto"],
];

export const guide: ToolGuide = {
  heading: "Parser di stringhe User-Agent",
  features: [
    "Nome e versione del browser: Chrome, Edge, Firefox, Safari, Opera e Internet Explorer",
    "Sistema operativo e versione: Windows, macOS, Android, iOS, distribuzioni Linux e Chrome OS",
    "Tipo di dispositivo (desktop, mobile, tablet, smart TV), con produttore e modello quando la stringa li contiene",
    "Motore di rendering e versione: Blink, WebKit, Gecko, Trident e Presto",
    "Analisi con un clic dello User-Agent del tuo browser",
    "Stringhe di esempio da provare",
  ],
  body: (
    <>
      <Section title="Analizza una stringa User-Agent">
        <P>
          Incolla una stringa in <strong>Stringa User-Agent</strong> e premi{" "}
          <strong>Analizza User-Agent</strong>, oppure premi{" "}
          <strong>Analizza il mio User-Agent</strong> per inserire e analizzare la stringa
          riportata dal tuo browser, che viene mostrata in cima allo strumento. I tre pulsanti
          sotto <strong>Esempi di User-Agent</strong> (Chrome su Windows, Safari su iPhone, Chrome
          su macOS) caricano e analizzano una stringa di esempio. Il risultato ha quattro riquadri:
        </P>
        <List>
          <Item>
            <strong>Browser</strong>: nome e versione.
          </Item>
          <Item>
            <strong>Sistema operativo</strong>: nome e versione.
          </Item>
          <Item>
            <strong>Dispositivo</strong>: tipo, produttore e modello.
          </Item>
          <Item>
            <strong>Motore di rendering</strong>: nome e versione.
          </Item>
        </List>
        <P>
          I campi che il parser non riesce a trovare mostrano <strong>Sconosciuto</strong> per i
          nomi e <strong>N/D</strong> per versioni, produttori e modelli. L&apos;analisi avviene
          nel tuo browser con una serie di controlli sulla stringa; il testo che incolli non viene
          inviato da nessuna parte.
        </P>
      </Section>

      <Section title="Cosa contiene una stringa User-Agent">
        <P>
          I browser inviano la stringa nell&apos;header di richiesta <C>User-Agent</C>, definito
          nella <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext>{" "}
          come un elenco di token di prodotto con commenti facoltativi tra parentesi. In pratica
          quasi tutti i browser iniziano con <C>Mozilla/5.0</C> per compatibilità storica e poi
          elencano la piattaforma e i motori con cui vogliono essere trattati:
        </P>
        <Pre label="Chrome 120 su Windows">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          Qui Chrome cita WebKit, KHTML, Gecko e Safari, ma solo <C>Chrome/120.0.0.0</C> indica il
          browser effettivo. Ecco perché i parser controllano i token in un ordine fisso: anche le
          stringhe di Edge e Opera contengono un token Chrome e quelle di Chrome un token Safari,
          quindi Edge e Opera vengono controllati prima di Chrome e Chrome prima di Safari.
        </P>
        <Table
          caption="Risultati dell'analisi per stringhe User-Agent comuni"
          head={["Stringa", "Browser", "OS", "Dispositivo", "Motore"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="Come decide il parser">
        <List>
          <Item>
            <strong>Browser</strong>: controllato nell&apos;ordine <C>Firefox/</C> o{" "}
            <C>FxiOS/</C>, <C>Edg/</C> (anche <C>EdgA/</C> ed <C>EdgiOS/</C>), <C>OPR/</C> o{" "}
            <C>Opera/</C>, <C>CriOS/</C> o <C>Chrome/</C>, <C>Safari/</C> (dove la versione
            proviene da <C>Version/</C>), poi <C>MSIE</C> o <C>Trident/</C>. Vince la prima
            corrispondenza, quindi Opera viene riportato come Opera con la sua versione{" "}
            <C>OPR/</C>, non come Chrome.
          </Item>
          <Item>
            <strong>Windows</strong>: la versione NT corrisponde a una release.{" "}
            <C>Windows NT 10.0</C> viene mostrato come <C>10/11</C> perché Windows 11 invia ancora
            10.0; 6.3 è 8.1, 6.2 è 8 e 6.1 è 7.
          </Item>
          <Item>
            <strong>Dispositivi mobili Apple</strong>: una stringa con <C>iPhone</C>,{" "}
            <C>iPad</C> o <C>iPod</C> è iOS, con la versione presa da <C>OS 17_2</C> come 17.2.
            Queste stringhe contengono anche <C>like Mac OS X</C>, quindi vengono controllate
            prima di macOS.
          </Item>
          <Item>
            <strong>Altri sistemi</strong>: <C>Mac OS X 10_15_7</C> diventa macOS 10.15.7, la
            versione di Android viene letta dopo <C>Android</C>, e le stringhe Linux che citano
            Ubuntu, Fedora o Debian mostrano quella distribuzione. <C>CrOS</C> è Chrome OS.
          </Item>
          <Item>
            <strong>Dispositivo</strong>: <C>iPad</C> è Tablet, <C>iPhone</C> e <C>iPod</C> sono
            Mobile, tutti con Apple come produttore. <C>TV</C> è Smart TV. Una stringa{" "}
            <C>Android</C> è Mobile quando contiene <C>Mobile</C> e Tablet quando non lo contiene,
            che è il modo in cui i browser Android distinguono i due casi. Le altre stringhe con{" "}
            <C>Mobile</C> sono Mobile, quelle con <C>Tablet</C> sono Tablet, e tutto il resto è
            Desktop. Per Android il modello è il testo prima di <C>Build/</C>, e ai modelli che
            iniziano con <C>SM-</C> o che contengono Pixel, Xiaomi o Redmi viene assegnato come
            produttore Samsung, Google o Xiaomi.
          </Item>
          <Item>
            <strong>Motore</strong>: ogni browser su iPhone, iPad e iPod è WebKit, perché lo
            impone Apple. Altrove <C>Gecko/</C> è Gecko con la versione <C>rv:</C>, un token{" "}
            <C>Chrome/</C> indica Blink (Chrome, Edge, Opera e altri browser Chromium) con la
            versione di Chromium, e qualsiasi altra stringa <C>AppleWebKit/</C>, come Safari su un
            Mac, è WebKit. Trident e Presto coprono le vecchie versioni di Internet Explorer e
            Opera.
          </Item>
        </List>
      </Section>

      <Section title="Limiti dell'analisi dello User-Agent">
        <P>
          Una stringa User-Agent è autodichiarata, facile da modificare e piena di token di
          compatibilità, quindi qualsiasi parser che lavora solo sulla stringa sbaglia alcuni
          casi. Conoscerli aiuta a leggere i risultati di questo:
        </P>
        <List>
          <Item>
            Safari su iPadOS invia per impostazione predefinita una stringa da Mac desktop, che
            nessun parser può distinguere da un Mac, quindi viene mostrato come macOS e Desktop.
            Solo le stringhe che dicono <C>iPad</C> vengono riportate come iPad.
          </Item>
          <Item>
            I tablet Android vengono riconosciuti dall&apos;assenza del token <C>Mobile</C>,
            quindi un&apos;app o un browser Android che omette il token su un telefono viene
            riportato come Tablet.
          </Item>
          <Item>
            I browser Chromium diversi da Edge e Opera vengono riportati come Chrome: Samsung
            Internet compare come Chrome con la versione di Chromium, e Brave e Vivaldi inviano di
            proposito una semplice stringa di Chrome.
          </Item>
          <Item>
            Bot e client da riga di comando come <C>curl/8.4.0</C> o Googlebot non vengono
            riconosciuti: ogni campo è Sconosciuto e il tipo di dispositivo ripiega su Desktop.
          </Item>
        </List>
        <P>
          I browser Chromium inoltre{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">riducono la stringa</Ext>: la
          versione minore è sempre <C>0.0.0</C>, macOS è bloccato a <C>10_15_7</C>, Windows a{" "}
          <C>NT 10.0</C> e Android alla versione 10 con il modello <C>K</C>. Una stringa Android
          ridotta come <C>Linux; Android 10; K</C> viene quindi analizzata come Android 10 senza
          produttore né modello, qualunque sia il telefono. Per dati accurati su piattaforma e
          modello, Chromium offre gli{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>{" "}
          (header <C>Sec-CH-UA-*</C> e <C>navigator.userAgentData</C>); Firefox e Safari non li
          supportano.
        </P>
        <P>
          Per il supporto delle funzionalità, verifica la funzionalità stessa invece del nome del
          browser, come{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            raccomanda MDN
          </Ext>
          . Riserva l&apos;analisi dello User-Agent ad analytics, log e debugging.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Per consultare il codice di stato che un server ha restituito con una risposta, usa il{" "}
          <ToolLink id="http-status" locale="it">riferimento dei codici di stato HTTP</ToolLink>.
          Per decodificare le stringhe con percent-encoding dei log di accesso, usa il{" "}
          <ToolLink id="url-encoder" locale="it">codificatore e decodificatore URL</ToolLink>, e
          per provare un&apos;espressione regolare su un elenco di stringhe User-Agent, usa il{" "}
          <ToolLink id="regex-tester" locale="it">tester di espressioni regolari</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Che cos'è una stringa User-Agent?",
      answer:
        "È il valore dell'header HTTP User-Agent, che browser e altri client inviano con ogni richiesta per identificare il software, la sua versione e la piattaforma su cui gira. I server lo usano per analytics, logging e talvolta per servire contenuti diversi.",
    },
    {
      question: "Come trovo lo User-Agent del mio browser?",
      answer:
        "Apri il parser: la stringa del tuo browser è mostrata in cima allo strumento, e Analizza il mio User-Agent la scompone in browser, sistema operativo, dispositivo e motore. Nel codice, navigator.userAgent restituisce la stessa stringa.",
    },
    {
      question: "Perché il mio PC con Windows 11 mostra Windows 10/11?",
      answer:
        "I browser su Windows 11 inviano ancora Windows NT 10.0 nella stringa User-Agent, come Windows 10, quindi la stringa non può distinguerli. I browser Chromium espongono la versione reale tramite il client hint Sec-CH-UA-Platform-Version.",
    },
    {
      question: "Perché Chrome mostra Blink quando la sua stringa dice AppleWebKit?",
      answer:
        "Il motore di Chrome è Blink, un fork di WebKit, ma la sua stringa User-Agent contiene ancora AppleWebKit/537.36 per compatibilità. Il parser tratta un token Chrome/ come Blink, quindi Chrome, Edge e Opera mostrano Blink con la versione di Chromium. Su un iPhone o un iPad ogni browser, Chrome compreso, deve usare WebKit, quindi quelli mostrano WebKit.",
    },
    {
      question: "Lo User-Agent che incollo viene inviato a un server?",
      answer: "No. La stringa viene analizzata nel tuo browser e non lascia mai la pagina.",
    },
  ],
};
