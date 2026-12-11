import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "Generatore di password: password casuali e sicure online",
  features: [
    "Lunghezza da 4 a 128 caratteri, 16 per impostazione predefinita",
    "Minuscole, maiuscole, numeri e simboli, ciascuno attivabile o disattivabile",
    "Caratteri casuali uniformi da crypto.getRandomValues, senza bias da modulo",
    "Copia la password con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Genera una password sicura">
        <P>
          Imposta <strong>Lunghezza password (4-128)</strong>, scegli i{" "}
          <strong>Tipi di caratteri</strong> e premi <strong>Genera password</strong>. Il
          risultato compare sotto <strong>Password generata</strong> con un pulsante per
          copiarla. Ogni pressione genera una nuova password.
        </P>
        <P>
          La lunghezza parte da 16. Qualsiasi valore sotto 4, compreso 0, viene portato a 4,
          qualsiasi valore sopra 128 viene ridotto a 128, e un campo vuoto torna a 16. Se togli
          la spunta a tutti e quattro i tipi di caratteri non c&apos;è nulla da cui pescare,
          quindi non viene mostrata nessuna password.
        </P>
        <Table
          caption="Tipi di caratteri e loro dimensioni"
          head={["Opzione", "Caratteri", "Quantità"]}
          rows={[
            ["Minuscole (a-z)", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["Maiuscole (A-Z)", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["Numeri (0-9)", <C key="c">0123456789</C>, "10"],
            ["Simboli", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["Tutti e quattro (predefinito)", "", "88"],
          ]}
        />
      </Section>

      <Section title="Come vengono scelti i caratteri">
        <P>
          I tipi selezionati vengono uniti in un unico insieme e ogni posizione viene estratta da
          esso in modo indipendente con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , la sorgente di casualità crittograficamente sicura del browser. Un semplice{" "}
          <C>value % 88</C> su un numero casuale a 32 bit favorirebbe in minima parte alcuni
          caratteri, quindi le estrazioni che cadono nella fascia superiore incompleta vengono
          scartate e ripetute (rejection sampling). Ogni carattere dell&apos;insieme ha
          esattamente la stessa probabilità.
        </P>
        <P>
          Poiché ogni posizione è indipendente, lo strumento non impone un carattere di ciascun
          tipo. Con 16 caratteri presi da tutti gli 88, circa 1 password su 7 (14,5%) non ha
          cifre. Se un sito pretende una cifra o un simbolo e il risultato non ne ha, generane
          un&apos;altra.
        </P>
      </Section>

      <Section title="Quanto deve essere lunga una password?">
        <P>
          La robustezza di una password casuale è la sua entropia in bit: lunghezza ×
          log₂(dimensione dell&apos;insieme). Ogni carattere preso dall&apos;insieme di 88
          caratteri aggiunge circa 6,46 bit, una cifra da sola solo 3,32, e ogni bit in più
          raddoppia il numero di tentativi necessari a un attacco a forza bruta.
        </P>
        <Table
          caption="Bit di entropia per lunghezza e insieme di caratteri"
          head={["Lunghezza", "Minuscole (26)", "Minuscole + numeri (36)", "Lettere + numeri (62)", "Tutti e quattro (88)"]}
          rows={entropyRows}
        />
        <P>
          La lunghezza conta più della varietà: 16 lettere minuscole (75 bit) battono 8
          caratteri di tutti e quattro i tipi (52 bit). Il valore predefinito di 16 caratteri di
          tutti e quattro i tipi dà circa 103 bit. Se un sito rifiuta i simboli, due caratteri in
          più compensano: 18 lettere e cifre danno circa 107 bit. Questi valori valgono solo per
          le password generate in modo casuale; una password che inventi tu ha molta meno
          entropia di quanto suggerisca la sua lunghezza.
        </P>
        <P>
          La{" "}
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext> del NIST
          va nella stessa direzione. Chiede ai servizi di richiedere almeno 15 caratteri quando la
          password è l&apos;unico fattore (8 con un secondo fattore), di accettarne almeno 64, di
          eliminare regole di composizione come «una maiuscola e un simbolo», di smettere di
          imporre cambi periodici e di consentire i password manager e l&apos;incolla.
        </P>
      </Section>

      <Section title="Simboli che creano problemi">
        <P>
          L&apos;insieme dei simboli non contiene virgolette, barra rovesciata, backtick, barra o
          spazio, il che evita i problemi di escaping peggiori. Alcuni dei suoi caratteri
          richiedono comunque attenzione quando una password finisce fuori da un modulo di
          login:
        </P>
        <List>
          <Item>
            <C>$</C> viene espanso nelle stringhe della shell tra virgolette doppie, quindi sulla
            riga di comando racchiudi il valore tra virgolette singole.
          </Item>
          <Item>
            <C>#</C> apre un commento negli script di shell e in molti parser di <C>.env</C>{" "}
            quando il valore non è tra virgolette.
          </Item>
          <Item>
            <C>@</C>, <C>:</C>, <C>?</C>, <C>#</C> e <C>&amp;</C> hanno un significato negli URL,
            quindi una password dentro una stringa di connessione come{" "}
            <C>postgres://user:pass@host</C> deve essere codificata con percent-encoding. Lo fa
            il{" "}
            <ToolLink id="url-encoder" locale="it">
              codificatore URL
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Per un segreto di macchina che vive solo nei file di configurazione, spesso è più
          semplice togliere la spunta a Simboli e aumentare la lunghezza, oppure usare il{" "}
          <ToolLink id="random-string-generator" locale="it">
            generatore di stringhe casuali
          </ToolLink>{" "}
          con l&apos;insieme Hex o Alfanumerico.
        </P>
      </Section>

      <Section title="Un generatore di password online è sicuro?">
        <P>
          Dipende da dove viene la casualità e da dove finisce il risultato. Qui la casualità
          viene da <C>crypto.getRandomValues</C>, non da <C>Math.random</C>, che non è pensato per
          i segreti. La password viene creata nel tuo browser; lo strumento non la invia a un
          server né la salva, quindi se chiudi la pagina senza copiarla, è persa. Incollala
          direttamente nel tuo password manager invece che in note, chat o screenshot.
        </P>
        <List>
          <Item>Usa una password diversa per ogni account, così una fuga di dati resta una sola.</Item>
          <Item>Attiva l&apos;autenticazione a due fattori dove il servizio la offre.</Item>
          <Item>
            Cambia una password quando c&apos;è un motivo, come una violazione segnalata, non a
            scadenza fissa.
          </Item>
        </List>
        <P>
          Una password non è un backup del wallet. Per creare una frase di recupero per un
          wallet crypto, usa il{" "}
          <ToolLink id="mnemonic-generator" locale="it">
            generatore di mnemoniche BIP39
          </ToolLink>
          , e per ottenere l&apos;impronta di un testo invece di proteggere un account, usa il{" "}
          <ToolLink id="hash-generator" locale="it">
            generatore di hash
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quanto deve essere lunga la mia password?",
      answer:
        "Almeno 15 caratteri quando la password è l'unica cosa che protegge l'account, che è il minimo che la NIST SP 800-63B-4 chiede ai servizi di richiedere. Il valore predefinito qui, 16 caratteri di tutti e quattro i tipi, dà circa 103 bit di entropia. Con un password manager, 20 o più non costano nulla.",
    },
    {
      question: "Ogni password generata contiene un numero e un simbolo?",
      answer:
        "Non necessariamente. Ogni carattere viene estratto in modo indipendente dall'insieme che scegli, quindi circa 1 password su 7 da 16 caratteri non ha cifre. Se un sito ne richiede una, generane un'altra.",
    },
    {
      question: "Questo generatore di password è sicuro?",
      answer:
        "La casualità viene dal generatore crittografico del browser, crypto.getRandomValues, con rejection sampling in modo che ogni carattere abbia la stessa probabilità. La password viene creata nel tuo browser e non viene inviata da nessuna parte né salvata.",
    },
    {
      question: "Devo includere i simboli?",
      answer:
        "I simboli aggiungono entropia per carattere, ma la lunghezza ne aggiunge di più. Se un sito o un file di configurazione ha problemi con i simboli, togli la spunta e aggiungi due caratteri: 18 lettere e cifre danno circa 107 bit, più di 16 caratteri con simboli.",
    },
    {
      question: "Le password che genero vengono salvate?",
      answer:
        "No. Lo strumento tiene la password solo nella pagina e non la invia né la salva. Ricaricando o chiudendo la pagina va persa, quindi prima copiala nel tuo password manager.",
    },
  ],
};
