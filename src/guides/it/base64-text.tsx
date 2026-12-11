import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codificare e decodificare testo in Base64",
  features: [
    "Codifica il testo in Base64 standard come UTF-8",
    "Decodifica il Base64 in testo UTF-8, inclusi accenti, caratteri CJK ed emoji",
    "Accetta Base64 senza padding e con spazi o a capo",
    "Messaggi di errore chiari per Base64 non valido e dati binari",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Codificare o decodificare Base64">
        <P>
          Scegli <strong>Codifica</strong> o <strong>Decodifica</strong> in alto, incolla
          l&apos;input e premi il pulsante sotto il campo, che porta lo stesso nome. Il risultato
          compare nel riquadro inferiore con un pulsante per copiarlo. Cambiare modalità cancella
          il risultato; <strong>Reimposta</strong> svuota entrambi i riquadri.
        </P>
        <Table
          caption="Esempi di Base64"
          head={["Modalità", "Input", "Risultato"]}
          rows={[
            ["Codifica", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["Decodifica", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["Decodifica, senza padding", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["Decodifica, con uno spazio", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          La decodifica è tollerante: spazi e a capo vengono ignorati e il padding <C>=</C>{" "}
          mancante è accettato, quindi il Base64 spezzato su più righe di un&apos;email o di un
          file PEM si decodifica così com&apos;è.
        </P>
      </Section>

      <Section title="Come funziona Base64">
        <P>
          Base64, definito nella{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>, scrive
          dati binari con 64 caratteri sicuri: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> e{" "}
          <C>/</C>. Prende l&apos;input 3 byte (24 bit) alla volta e li scrive come 4 caratteri da
          6 bit ciascuno. Quando la lunghezza dell&apos;input non è un multiplo di 3,
          l&apos;ultimo gruppo viene completato con uno o due segni <C>=</C>.
        </P>
        <P>
          L&apos;output è quindi circa un terzo più grande dell&apos;input. <C>Hello, World!</C>{" "}
          è lungo 13 byte e diventa 20 caratteri: quattro gruppi completi da 3 byte, poi un byte
          rimanente scritto come 2 caratteri più <C>==</C>.
        </P>
        <P>
          Base64 è una codifica, non una cifratura. Chiunque può decodificarlo, quindi non
          nasconde password, chiavi API o dati personali. Esiste per trasportare byte attraverso
          canali pensati per il testo: allegati email (MIME), data URL, campi JSON, header HTTP
          Basic auth e certificati PEM.
        </P>
      </Section>

      <Section title="Accenti, altre scritture ed emoji">
        <P>
          Base64 codifica byte, quindi il testo va prima trasformato in byte. Lo strumento usa
          UTF-8, come TextEncoder di JavaScript, Python, Node.js e il comando <C>base64</C>,
          quindi il suo output coincide con il loro:
        </P>
        <Table
          caption="Esempi UTF-8"
          head={["Testo", "Byte UTF-8", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          La decodifica rilegge i byte come UTF-8, quindi <C>Y2Fmw6k=</C> si decodifica in{" "}
          <C>café</C> e <C>8J+YgA==</C> in <C>😀</C>. La stessa conversione nel codice:
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="Errori">
        <List>
          <Item>
            <strong>Base64 URL-safe.</strong> La variante base64url (
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 sezione 5</Ext>
            ), usata nei JWT e in molti URL, scrive <C>-</C> e <C>_</C> al posto di <C>+</C> e{" "}
            <C>/</C>. Questo strumento accetta solo l&apos;alfabeto standard, quindi{" "}
            <C>PDw_Pz8-Pg==</C> mostra «Base64 non valido», mentre <C>PDw/Pz8+Pg==</C> si
            decodifica in <C>{"<<???>>"}</C>. Sostituisci prima i due caratteri, oppure usa il{" "}
            <ToolLink id="jwt-decoder" locale="it">decodificatore JWT</ToolLink> per i token.
          </Item>
          <Item>
            <strong>Caratteri o lunghezza non validi.</strong> I caratteri fuori
            dall&apos;alfabeto, come <C>$</C>, o una lunghezza che lascia un singolo carattere
            isolato, come <C>A</C>, mostrano lo stesso messaggio «Base64 non valido».
          </Item>
          <Item>
            <strong>Dati binari.</strong> Se il Base64 contiene byte che non sono testo UTF-8,
            come l&apos;header di un PNG (<C>iVBORw0KGgo=</C>) o testo Latin-1 (<C>6Q==</C> è{" "}
            <C>é</C> come singolo byte), lo strumento dice che i byte non sono testo UTF-8 valido
            invece di mostrare caratteri illeggibili. Per le immagini usa il{" "}
            <ToolLink id="image-base64" locale="it">convertitore da immagine a Base64</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Codifica e decodifica avvengono nel tuo browser. Lo strumento non invia nulla in rete e
          non salva nulla. Il Base64 racchiude spesso credenziali, come gli header Basic auth,
          quindi è utile sapere che decodificarle qui non le espone, purché tu ti fidi del
          dispositivo che stai usando.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="it">Da testo a hex</ToolLink> e{" "}
            <ToolLink id="binary-text" locale="it">da testo a binario</ToolLink> mostrano gli
            stessi byte in altre notazioni.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="it">Codificatore URL</ToolLink> per la
            percent-encoding dei valori di query.
          </Item>
          <Item>
            <ToolLink id="jwt-decoder" locale="it">Decodificatore JWT</ToolLink> per i token
            composti da segmenti base64url.
          </Item>
          <Item>
            <ToolLink id="hash-generator" locale="it">Generatore di hash</ToolLink> quando ti
            serve un&apos;impronta invece di una codifica reversibile.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come decodifico una stringa Base64?",
      answer:
        "Scegli Decodifica, incolla il Base64 e premi Decodifica. Per esempio, SGVsbG8sIFdvcmxkIQ== si decodifica in Hello, World!. Spazi, a capo e padding mancante sono accettati.",
    },
    {
      question: "Base64 è una cifratura?",
      answer:
        "No. Base64 è una codifica reversibile senza chiave. Chiunque può decodificarlo, quindi non va usato per proteggere segreti.",
    },
    {
      question: "Perché il Base64 finisce con = o ==?",
      answer:
        "Base64 codifica 3 byte come 4 caratteri. Quando la lunghezza dell'input non è un multiplo di 3, l'ultimo gruppo viene completato con uno o due segni =.",
    },
    {
      question: "Gestisce accenti ed emoji?",
      answer:
        "Sì. Il testo viene codificato come UTF-8, quindi é diventa w6k= e 😀 diventa 8J+YgA==, come in Node.js, Python e nel comando base64. La decodifica rilegge i byte come UTF-8; se non sono UTF-8 valido, lo strumento lo segnala invece di mostrare caratteri illeggibili.",
    },
    {
      question: "Questo strumento supporta il Base64 URL-safe?",
      answer:
        "No. Accetta l'alfabeto standard con + e /. Sostituisci - con + e _ con / prima di decodificare un input base64url.",
    },
  ],
};
