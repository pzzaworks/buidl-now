import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di stringhe casuali: token, hex e chiavi API",
  features: [
    "Set di caratteri Alfanumerico, Hex, Numerico e Personalizzato",
    "Set personalizzato composto da minuscole, maiuscole, numeri e simboli",
    "Lunghezza da 1 a 512 caratteri, 32 per impostazione predefinita",
    "Generazione in blocco, da 1 a 100 stringhe alla volta",
    "Caratteri casuali uniformi da crypto.getRandomValues, senza bias del modulo",
  ],
  body: (
    <>
      <Section title="Genera stringhe casuali">
        <P>
          Scegli un <strong>Tipo di carattere</strong>, imposta{" "}
          <strong>Lunghezza (1-512)</strong> e <strong>Numero di stringhe (1-100)</strong>, poi
          premi <strong>Genera stringa</strong> (o <strong>Genera stringhe</strong> quando ne
          chiedi più di una). Una sola stringa compare in un unico campo con un pulsante di copia;
          più stringhe compaiono una per riga, e il pulsante di copia le copia tutte.
        </P>
        <P>
          La lunghezza parte da 32. Entrambi i campi accettano solo numeri interi: una lunghezza
          di 0, un campo vuoto o un valore oltre 512 mostra{" "}
          <strong>La lunghezza deve essere un numero intero da 1 a 512.</strong> sotto il campo, e
          allo stesso modo il conteggio mostra{" "}
          <strong>Il numero di stringhe deve essere un numero intero da 1 a 100.</strong> Finché
          un campo non è valido, premere il pulsante non genera nulla e cancella l&apos;eventuale
          output precedente.
        </P>
      </Section>

      <Section title="Set di caratteri">
        <Table
          caption="Tipi di carattere, i loro caratteri e l'entropia per carattere"
          head={["Tipo di carattere", "Caratteri", "Dimensione del set", "Bit per carattere"]}
          rows={[
            ["Alfanumerico (predefinito)", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["Numerico", <C key="c">0-9</C>, "10", "3.32"],
            ["Personalizzato, tutte e quattro le caselle spuntate", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>Personalizzato</strong> mostra quattro caselle sotto{" "}
          <strong>Includi caratteri</strong>: Minuscole, Maiuscole e Numeri partono spuntate,
          Simboli no. Il set di simboli è formato dai 26 caratteri{" "}
          <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>. L&apos;output Hex è in minuscolo e non ha il
          prefisso <C>0x</C>.
        </P>
        <P>
          Ogni carattere viene estratto con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , e le estrazioni che renderebbero alcuni caratteri più probabili di altri vengono
          scartate e ripetute, quindi ogni carattere del set ha esattamente la stessa probabilità.
          È lo stesso generatore usato dal{" "}
          <ToolLink id="password-generator" locale="it">generatore di password</ToolLink>.
        </P>
      </Section>

      <Section title="Quanto deve essere lungo un token?">
        <P>
          L&apos;entropia è lunghezza × bit per carattere. 128 bit sono un obiettivo comune per i
          token che non devono poter essere indovinati, e l&apos;
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          chiede almeno 64 bit per un ID di sessione.
        </P>
        <Table
          caption="Lunghezze comuni e la loro entropia"
          head={["Impostazione", "Entropia", "Uso tipico"]}
          rows={[
            ["Numerico, 6 caratteri", "circa 19.9 bit", "Codici monouso, solo con rate limiting"],
            ["Hex, 32 caratteri", "128 bit (16 byte)", "ID di richiesta, token CSRF"],
            ["Alfanumerico, 22 caratteri", "circa 131 bit", "La stringa alfanumerica più corta oltre i 128 bit"],
            ["Alfanumerico, 32 caratteri (predefinito)", "circa 190.5 bit", "Chiavi API, token di sessione"],
            ["Hex, 64 caratteri", "256 bit (32 byte)", "Segreti di firma, chiavi di cifratura nella configurazione"],
          ]}
        />
        <P>
          Due caratteri hex formano un byte, quindi quando una libreria chiede un segreto da 32
          byte in hex, genera 64 caratteri hex.
        </P>
      </Section>

      <Section title="Casi limite">
        <List>
          <Item>
            <strong>Zeri iniziali.</strong> Le stringhe Numerico e Hex possono iniziare con{" "}
            <C>0</C>. Salvale come testo; salvare <C>000123</C> in una colonna intera o in un
            foglio di calcolo lo trasforma in <C>123</C>.
          </Item>
          <Item>
            <strong>Simboli nei file di configurazione.</strong> <C>$</C>, <C>#</C> e{" "}
            <C>&amp;</C> possono essere interpretati come variabili, commenti o separatori nelle
            shell, nei file <C>.env</C> e negli URL. Alfanumerico o Hex evitano il problema.
          </Item>
          <Item>
            <strong>Set Personalizzato vuoto.</strong> Con tutte le caselle deselezionate non c&apos;è
            nulla da cui estrarre, quindi lo strumento mostra{" "}
            <strong>Seleziona almeno un set di caratteri per generare una stringa.</strong> e non
            genera nulla finché non spunti una casella.
          </Item>
          <Item>
            <strong>Non uniche per costruzione.</strong> Le stringhe casuali sono uniche solo in
            pratica, e quelle corte si ripetono prima di quanto ti aspetti. Per gli ID, aggiungi un
            vincolo di unicità oppure usa il{" "}
            <ToolLink id="uuid-generator" locale="it">generatore UUID</ToolLink> o il{" "}
            <ToolLink id="nanoid-generator" locale="it">generatore Nano ID</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Lo stesso nel codice">
        <P>
          Quando uno script o una pipeline di deploy ha bisogno di un segreto, crealo dove viene
          usato invece di copiarlo da una pagina web:
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>
          Entrambi stampano 64 caratteri hex, come il tipo Hex con una lunghezza di 64.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Le stringhe vengono generate nel tuo browser e non vengono inviate a un server né
          salvate. Ricaricare la pagina le elimina, quindi copia prima ciò che ti serve. Per
          ricavare l&apos;impronta di un valore esistente invece di crearne uno nuovo, usa il{" "}
          <ToolLink id="hash-generator" locale="it">generatore di hash</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come genero una chiave API casuale?",
      answer:
        "Scegli Alfanumerico, lascia la lunghezza a 32 e premi Genera stringa. Ottieni circa 190 bit di entropia. Scegli Hex con una lunghezza di 64 se il sistema si aspetta una chiave da 32 byte in hex.",
    },
    {
      question: "Le stringhe sono crittograficamente sicure?",
      answer:
        "Sì. Ogni carattere viene estratto con crypto.getRandomValues, la sorgente casuale crittograficamente sicura del browser, con rejection sampling in modo che ogni carattere del set sia ugualmente probabile.",
    },
    {
      question: "Come includo i simboli?",
      answer:
        "Scegli Personalizzato e spunta Simboli. Il set di simboli è !@#$%^&*()_+-=[]{}|;:,.<>? e può essere combinato con minuscole, maiuscole e numeri.",
    },
    {
      question: "Quante stringhe posso generare in una volta?",
      answer:
        "Fino a 100, ciascuna lunga fino a 512 caratteri. Compaiono una per riga e un solo pulsante di copia le copia tutte.",
    },
  ],
};
