import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Generatore UUID: UUID v4 casuali online",
  features: [
    "Genera UUID casuali di versione 4",
    "Generazione in blocco, da 1 a 100 UUID alla volta",
    "Casualità crittograficamente sicura tramite crypto.randomUUID()",
    "Un UUID per riga, copia di tutti con un clic",
  ],
  body: (
    <>
      <Section title="Genera UUID">
        <P>
          Inserisci quanti UUID ti servono, da 1 a 100, e premi <strong>Genera UUID</strong>. Un
          solo UUID compare in un singolo campo; più UUID compaiono uno per riga, pronti da
          incollare in codice, fixture, file di seed o righe di database. Il pulsante di copia
          copia l&apos;intero elenco. Un numero superiore a 100 viene limitato a 100, e 0 o un
          campo vuoto producono un solo UUID.
        </P>
        <P>
          Ogni valore è un UUID casuale di versione 4 ottenuto da{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>{" "}
          del browser, che attinge a un generatore di numeri casuali crittograficamente sicuro.
          Gli UUID vengono creati nel tuo browser e non vengono inviati né memorizzati dallo
          strumento.
        </P>
      </Section>

      <Section title="Com'è fatto un UUID v4">
        <P>
          Un UUID è composto da 128 bit scritti come 32 cifre esadecimali in cinque gruppi,
          8-4-4-4-12, per un totale di 36 caratteri con i trattini. In un UUID di versione 4 solo
          due posizioni sono fisse:
        </P>
        <Pre label="Struttura">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="Parti di un UUID v4"
          head={["Parte", "Nell'esempio", "Significato"]}
          rows={[
            ["Prima cifra del gruppo 3", <C key="v">4</C>, "Versione 4: casuale"],
            [
              "Prima cifra del gruppo 4",
              <C key="y">a</C>,
              "Bit di variante 10, quindi questa cifra è sempre 8, 9, a o b",
            ],
            ["Le altre 30 cifre e i 2 bit bassi di y", "Hex casuale", "122 bit casuali"],
          ]}
        />
        <P>
          128 bit meno 4 bit di versione meno 2 bit di variante lasciano 122 bit casuali. Entrambi
          i campi sono definiti nella{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext>, che nel 2024 ha
          sostituito la RFC 4122.
        </P>
      </Section>

      <Section title="Due UUID possono mai coincidere?">
        <P>
          In teoria sì, in pratica no. Con 2<sup>122</sup> valori possibili (circa 5,32 ×
          10<sup>36</sup>), il limite del paradosso del compleanno dice che servono all&apos;incirca
          la radice quadrata di quel numero di UUID prima che una ripetizione diventi probabile:
        </P>
        <Pre label="Limite del compleanno">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          Sono circa 2,71 trilioni di UUID v4 per avere il 50% di probabilità di una singola
          collisione, ovvero circa 86 anni generando un
          miliardo di UUID al secondo. Anche 103 mila miliardi di UUID mantengono la probabilità di
          una qualsiasi collisione a circa una su un miliardo.
        </P>
        <P>
          Questi numeri presuppongono una buona sorgente di casualità. Un generatore debole come{" "}
          <C>Math.random()</C> può ripetersi molto prima, ed è per questo che questo strumento usa{" "}
          <C>crypto.randomUUID()</C>.
        </P>
      </Section>

      <Section title="UUID v4, v7 e v1 come chiavi di database">
        <Table
          caption="Confronto tra le versioni di UUID"
          head={["Versione", "Composto da", "Ordinato per tempo", "Attenzione a"]}
          rows={[
            ["v4", "122 bit casuali", "No", "Gli inserimenti casuali si sparpagliano in un indice B-tree"],
            [
              "v7",
              "Tempo Unix a 48 bit in millisecondi, poi bit casuali",
              "Sì",
              "Rivela quando è stato creato l'ID",
            ],
            [
              "v1",
              "Timestamp a 60 bit, sequenza di clock e ID del nodo",
              "Non come testo",
              "L'ID del nodo è spesso l'indirizzo MAC",
            ],
          ]}
        />
        <P>
          v4 è la scelta predefinita sicura per gli ID che non devono rivelare nulla. Come chiave
          primaria in un indice B-tree (PostgreSQL, MySQL InnoDB), però, ogni nuovo valore casuale
          finisce in una pagina casuale, il che costa split di pagina e cache miss sulle tabelle
          grandi. La versione 7 inizia con un timestamp, quindi i nuovi ID finiscono uno accanto
          all&apos;altro alla fine dell&apos;indice pur restando univoci tra macchine diverse. La
          RFC 9562 raccomanda v7 rispetto a v1 e v6 per i nuovi sistemi. PostgreSQL 18 include una
          funzione <C>uuidv7()</C> e Python 3.14 aggiunge <C>uuid.uuid7()</C>. Questo strumento
          genera solo v4.
        </P>
      </Section>

      <Section title="UUID, GUID e Nano ID">
        <P>
          GUID (globally unique identifier) è il nome usato da Microsoft per lo stesso valore a
          128 bit, e la RFC 9562 osserva che gli UUID sono noti anche come GUID. Gli strumenti
          Microsoft stampano spesso i GUID in maiuscolo o racchiusi tra parentesi graffe, e la
          struttura <C>GUID</C> di Windows memorizza i primi tre gruppi in ordine di byte
          little-endian, ma la forma testuale identifica lo stesso valore.
        </P>
        <P>
          Quando 36 caratteri sono troppi per un URL o un codice breve, usa{" "}
          <ToolLink id="nanoid-generator" locale="it">ID più brevi e sicuri per gli URL</ToolLink>:
          un Nano ID predefinito ha 21 caratteri da un alfabeto di 64 simboli, cioè 126 bit
          casuali. Per ottenere un&apos;impronta di un contenuto invece di dargli un nome, usa un{" "}
          <ToolLink id="hash-generator" locale="it">generatore di hash</ToolLink>.
        </P>
      </Section>

      <Section title="Generare un UUID nel codice">
        <Pre label="JavaScript / TypeScript (browser, Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          Nei browser <C>crypto.randomUUID()</C> richiede un contesto sicuro (HTTPS o localhost).
          Le versioni più vecchie di Node.js la esportano da <C>node:crypto</C>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come genero un UUID online?",
      answer:
        "Lascia il numero a 1 e premi Genera UUID, poi copia il valore. L'UUID è un valore casuale di versione 4 creato nel tuo browser.",
    },
    {
      question: "I valori UUID v4 sono univoci?",
      answer:
        "Non è garantito, ma una collisione è estremamente improbabile. Un UUID v4 ha 122 bit casuali, quindi ne servirebbero circa 2,71 trilioni per avere il 50% di probabilità di un duplicato, purché la sorgente di casualità sia crittograficamente sicura.",
    },
    {
      question: "Qual è la differenza tra UUID v4 e v7?",
      answer:
        "v4 è completamente casuale a parte i bit di versione e di variante. v7 inizia con un timestamp Unix a 48 bit in millisecondi, quindi gli ID v7 si ordinano per data di creazione e si indicizzano meglio come chiavi di database, ma rivelano quando sono stati creati.",
    },
    {
      question: "Un UUID è la stessa cosa di un GUID?",
      answer:
        "Sì. GUID è il nome usato da Microsoft per lo stesso identificatore a 128 bit. Gli strumenti Microsoft possono mostrarlo in maiuscolo o tra parentesi graffe, ma il valore è lo stesso.",
    },
    {
      question: "Posso generare UUID in blocco?",
      answer:
        "Sì. Imposta il numero su un valore qualsiasi da 1 a 100 e premi Genera UUID. Compaiono uno per riga e il pulsante di copia copia l'intero elenco.",
    },
    {
      question: "Un UUID v4 è sicuro da usare come token segreto?",
      answer:
        "Non come unica protezione. I valori di crypto.randomUUID() sono difficili da indovinare, ma la RFC 9562 sconsiglia di presumere che gli UUID siano difficili da indovinare e di usarli come capability di sicurezza. Per token di sessione o chiavi API, usa un generatore di token casuali dedicato e tratta il token come un segreto.",
    },
  ],
};
