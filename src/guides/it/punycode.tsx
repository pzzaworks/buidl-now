import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "Convertitore Punycode per nomi di dominio internazionalizzati",
  features: [
    "Converte i nomi di dominio Unicode nella forma Punycode (xn--)",
    "Decodifica le etichette xn-- riportandole in Unicode",
    "Conversione etichetta per etichetta; le etichette ASCII restano invariate",
    "Incolla un URL completo o un indirizzo email: viene convertito solo il nome host",
    "Errori chiari per etichette xn-- non valide e caratteri non consentiti",
    "Algoritmo Punycode di RFC 3492, emoji e altri caratteri fuori dal BMP compresi",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Converti un nome di dominio">
        <P>
          Scegli <strong>Codifica (da Unicode a Punycode)</strong> o{" "}
          <strong>Decodifica (da Punycode a Unicode)</strong>, inserisci un nome di dominio e premi{" "}
          <strong>Codifica in Punycode</strong> o <strong>Decodifica in Unicode</strong>. Il
          risultato compare sotto con un pulsante di copia. <strong>Reimposta</strong> cancella
          l&apos;input e il risultato.
        </P>
        <Table
          caption="Domini Unicode e la loro forma Punycode"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          Il dominio viene diviso in corrispondenza dei punti e ogni etichetta viene convertita
          separatamente. Le etichette già in ASCII semplice, come <C>de</C> o <C>example</C>,
          restano invariate. La decodifica converte ogni etichetta che inizia con <C>xn--</C> e
          lascia stare le altre.
        </P>
      </Section>

      <Section title="Come funziona Punycode">
        <P>
          Il DNS trasporta solo lettere, cifre e trattini. I nomi di dominio internazionalizzati
          (IDN) aggirano il limite salvando ogni etichetta non ASCII in una forma ASCII, definita
          da <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> e usata
          da{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext>:
        </P>
        <List ordered>
          <Item>
            Prima vengono copiati tutti i caratteri ASCII dell&apos;etichetta, seguiti da un
            trattino: <C>münchen</C> inizia con <C>mnchen-</C>.
          </Item>
          <Item>
            I caratteri non ASCII e le loro posizioni vengono codificati come un numero compatto
            scritto con <C>a-z</C> e <C>0-9</C>: qui <C>3ya</C> significa «inserisci ü alla
            posizione 1».
          </Item>
          <Item>
            Il prefisso <C>xn--</C> segnala che l&apos;etichetta è codificata, e si ottiene{" "}
            <C>xn--mnchen-3ya</C>.
          </Item>
        </List>
        <P>
          Un&apos;etichetta scritta interamente in un altro sistema di scrittura non ha una parte
          ASCII né il trattino separatore, come in <C>xn--r8jz45g</C> per <C>例え</C>. Lo
          strumento gestisce anche i caratteri al di fuori del Basic Multilingual Plane:{" "}
          <C>😀.example</C> diventa <C>xn--e28h.example</C>, anche se la maggior parte dei
          registri non accetta domini con emoji.
        </P>
      </Section>

      <Section title="URL, indirizzi email ed elenchi">
        <P>
          Puoi incollare un URL completo o un indirizzo email. Viene convertito solo il nome host;
          schema, nome utente, porta, percorso, query e frammento restano esattamente come li hai
          scritti:
        </P>
        <Table
          caption="Nomi host all'interno di URL e indirizzi"
          head={["Input", "Risultato"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          Il percorso non viene codificato in percent-encoding, quindi il testo non ASCII dopo
          l&apos;host resta com&apos;è; per quella parte usa il{" "}
          <ToolLink id="url-encoder" locale="it">codificatore URL</ToolLink>. Inserisci un dominio o
          un URL per riga per convertirne diversi in una volta. La decodifica funziona allo stesso
          modo, quindi <C>https://xn--mnchen-3ya.de/path</C> diventa{" "}
          <C>https://münchen.de/path</C>.
        </P>
      </Section>

      <Section title="Etichette non valide">
        <P>
          La decodifica controlla ogni etichetta <C>xn--</C> e mostra un errore che nomina
          l&apos;etichetta invece di restituirla invariata. Un&apos;etichetta viene rifiutata
          quando:
        </P>
        <List>
          <Item>
            contiene caratteri che non sono cifre Punycode, come in <C>xn--zz!.com</C>:{" "}
            <C>Etichetta xn--zz!: Punycode non valido: cifra non valida</C>;
          </Item>
          <Item>
            è troncata, come in <C>xn--mnchen-3y.de</C>: <C>fine dell&apos;input inattesa</C>;
          </Item>
          <Item>
            si decodifica in un carattere che nessun dominio può contenere, come un carattere di
            controllo: <C>xn--a</C> è Punycode valido per U+0080, quindi lo strumento segnala{" "}
            <C>U+0080 non è consentito in un nome di dominio</C>;
          </Item>
          <Item>
            si decodifica in ASCII semplice, come in <C>xn--abc-.com</C>, che va scritto senza il
            prefisso;
          </Item>
          <Item>non è la codifica standard del testo in cui si decodifica.</Item>
        </List>
        <P>
          La codifica applica lo stesso controllo sui caratteri, quindi <C>mün chen.de</C>{" "}
          segnala che U+0020, lo spazio, non è consentito.
        </P>
      </Section>

      <Section title="Cosa non fa il convertitore">
        <P>
          Lo strumento applica l&apos;algoritmo Punycode con i controlli descritti sopra, non
          l&apos;elaborazione IDNA completa che eseguono un browser o un registrar:
        </P>
        <List>
          <Item>
            <strong>Le maiuscole vengono convertite solo nelle etichette codificate.</strong>{" "}
            Un&apos;etichetta con caratteri non ASCII viene portata in minuscolo prima della
            codifica, ma le etichette ASCII mantengono le maiuscole: <C>MÜNCHEN.DE</C> produce{" "}
            <C>xn--mnchen-3ya.DE</C>. Il DNS ignora le maiuscole, quindi funziona comunque, ma la
            forma abituale è in minuscolo.
          </Item>
          <Item>
            <strong>Nessuna normalizzazione né regole dei registri.</strong> L&apos;input non
            viene normalizzato in NFC, non viene mappato come richiede{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext> e non viene
            controllato per sistemi di scrittura misti o per il limite di 63 caratteri per
            etichetta. Un risultato di questo strumento può quindi essere un nome che nessun
            registro rilascerebbe.
          </Item>
        </List>
      </Section>

      <Section title="Riconoscere i domini sosia">
        <P>
          Alcune lettere di altri sistemi di scrittura sono identiche a quelle latine. La{" "}
          <C>а</C> cirillica (U+0430) sembra una <C>a</C> latina, quindi <C>аpple.com</C> scritto
          con essa è un dominio diverso: questo strumento lo codifica come{" "}
          <C>xn--pple-43d.com</C>. Gli attaccanti registrano nomi del genere per il phishing, una
          tecnica nota come attacco omografico IDN.
        </P>
        <P>
          Decodificare il Punycode di un link sospetto rivela che cosa imita:{" "}
          <C>xn--80ak6aa92e.com</C> si decodifica in <C>аррӏе.com</C>, scritto interamente con
          lettere cirilliche. È proprio per questo motivo che i browser ripiegano sulla forma{" "}
          <C>xn--</C> per molti nomi con sistemi di scrittura misti. Se un nome <C>xn--</C>{" "}
          compare dove ti aspettavi un marchio noto, decodificalo qui prima di fidarti.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          La conversione avviene nel tuo browser con un&apos;implementazione Punycode integrata.
          Lo strumento non esegue lookup DNS né richieste di rete, e non salva nulla.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="it">Codificatore URL</ToolLink> per il percorso e la
            query di un URL, che usano il percent-encoding invece di Punycode.
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="it">Codificatore di escape Unicode</ToolLink> per
            vedere il code point di ogni carattere di un nome sospetto.
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="it">Risolutore di nomi ENS</ToolLink> per i nomi
            Ethereum Name Service, che seguono regole di normalizzazione proprie invece di IDNA.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="it">Generatore di slug</ToolLink> per percorsi
            URL solo ASCII.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Che cos'è Punycode?",
      answer:
        "Punycode, definito in RFC 3492, è un modo per scrivere testo Unicode usando solo le lettere ASCII, le cifre e i trattini consentiti dal DNS. I nomi di dominio internazionalizzati salvano ogni etichetta non ASCII in questa forma con un prefisso xn--.",
    },
    {
      question: "Che cosa significa xn-- in un nome di dominio?",
      answer:
        "Segnala un'etichetta codificata con Punycode. Decodificala per vedere il nome Unicode originale: ad esempio xn--mnchen-3ya.de è münchen.de.",
    },
    {
      question: "Come converto un IDN in Punycode?",
      answer:
        "Scegli Codifica (da Unicode a Punycode), inserisci il dominio o un URL completo e premi Codifica in Punycode. Ogni etichetta non ASCII del nome host diventa un'etichetta xn--, mentre le etichette ASCII e il resto dell'URL restano uguali.",
    },
    {
      question: "Punycode può smascherare i domini di phishing?",
      answer:
        "Sì. I domini sosia usano spesso lettere di altri sistemi di scrittura che somigliano a quelle latine. Decodificare la forma xn-- mostra i caratteri reali: ad esempio xn--80ak6aa92e.com si decodifica in un nome scritto in lettere cirilliche che sembra apple.com.",
    },
  ],
};
