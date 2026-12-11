import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Confronto di testi: trova le differenze tra due testi",
  features: [
    "Diff a livello di parola per prosa, email e contratti",
    "Diff a livello di carattere per ID, hash e refusi di una lettera",
    "Testo aggiunto evidenziato in verde, testo rimosso in rosso e barrato",
    "Contatori di aggiunte, eliminazioni e parti invariate",
    "Funziona nel tuo browser, senza bisogno di un account",
  ],
  body: (
    <>
      <Section title="Confronta due testi online">
        <P>
          Incolla il testo originale nel primo riquadro (<strong>Testo originale</strong>) e la
          versione modificata nel secondo (<strong>Testo modificato</strong>), scegli{" "}
          <strong>Livello parola</strong> o <strong>Livello carattere</strong> e premi{" "}
          <strong>Confronta testi</strong>. Il risultato mostra le due versioni unite in una sola: il
          testo aggiunto in verde, il testo rimosso in rosso e barrato, e il resto invariato. Sopra,
          tre contatori riportano il numero di aggiunte, eliminazioni e parti invariate.
        </P>
        <P>
          È gratuito, non richiede un account e il confronto avviene nel tuo browser: lo strumento
          non invia né memorizza i testi che incolli.
        </P>
      </Section>

      <Section title="Come confrontare due testi">
        <List ordered>
          <Item>Incolla il testo originale in <strong>Testo originale</strong>.</Item>
          <Item>Incolla il testo modificato in <strong>Testo modificato</strong>.</Item>
          <Item>
            Scegli <strong>Livello parola</strong> (l&apos;impostazione predefinita) o{" "}
            <strong>Livello carattere</strong>.
          </Item>
          <Item>
            Premi <strong>Confronta testi</strong>. Se poi cambi modalità, premilo di nuovo per
            ricalcolare.
          </Item>
          <Item>
            Leggi il riquadro <strong>Differenze</strong> (verde per le aggiunte, rosso barrato per
            le rimozioni) e i contatori <strong>Aggiunte</strong>, <strong>Eliminazioni</strong> e{" "}
            <strong>Invariate</strong>.
          </Item>
        </List>
      </Section>

      <Section title="Diff per parola, carattere o riga: quale usare">
        <P>
          La modalità decide che cosa conta come un&apos;unità di modifica. Scegli quella che
          corrisponde alla struttura del tuo testo:
        </P>
        <Table
          caption="Modalità di diff e i loro usi migliori"
          head={["Modalità", "Ideale per", "Esempio"]}
          rows={[
            ["Parola (questo strumento)", "Prosa, email, contratti, note di rilascio", <C key="w">brown fox</C>],
            ["Carattere (questo strumento)", "ID, hash, refusi di una lettera, ortografia", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="it">Riga (Visualizzatore di diff)</ToolLink>,
              "Codice sorgente, file di configurazione, CSV, JSON formattato",
              <C key="l2">one changed line</C>,
            ],
          ]}
        />
        <SubSection title="Modalità parola">
          <P>
            La modalità parola divide il testo in parole e sequenze di spazi bianchi e confronta
            questi token. Una parola cambiata viene mostrata come la vecchia parola rimossa e la
            nuova aggiunta, che è il modo in cui le persone leggono le modifiche alle frasi. La
            punteggiatura resta attaccata alla sua parola, quindi <C>grey.</C> e <C>gray.</C> sono
            due parole diverse.
          </P>
        </SubSection>
        <SubSection title="Modalità carattere">
          <P>
            La modalità carattere confronta un carattere alla volta. Usala quando la modifica è
            all&apos;interno di una parola: un refuso, una cifra in un numero di fattura, una lettera
            in un hash o in un indirizzo. Su frasi intere può risultare rumorosa, perché fa
            corrispondere anche singole lettere che due parole diverse hanno per caso in comune.
          </P>
        </SubSection>
        <SubSection title="Modalità riga (Visualizzatore di diff)">
          <P>
            Questo strumento non ha una modalità riga. Per codice e file di configurazione usa il{" "}
            <ToolLink id="diff-viewer" locale="it">diff riga per riga con numeri di riga</ToolLink>:
            segna ogni riga come aggiunta (+) o rimossa (-) e numera le righe di entrambe le
            versioni, che è quello che ti serve quando un file ha centinaia di righe e solo poche
            sono cambiate.
          </P>
        </SubSection>
      </Section>

      <Section title="Leggere il risultato">
        <P>
          Il testo verde esiste solo nella versione modificata (un&apos;aggiunta). Il testo rosso e
          barrato esiste solo nell&apos;originale (un&apos;eliminazione). Tutto il resto è invariato e
          compare una sola volta. Quando una parola viene sostituita, la parola rimossa viene
          mostrata per prima, poi quella aggiunta.
        </P>
        <P>
          Ecco un esempio svolto in modalità parola. Qui sotto, <C>[-x-]</C> indica il testo rosso
          barrato e <C>{"{+x+}"}</C> il testo verde:
        </P>
        <Pre label="Modalità parola">{`
Originale:  The quick brown fox jumps over the lazy dog.
Modificato: The quick red fox jumped over the lazy dog.

Risultato:  The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
Contatori:  Aggiunte: 2  Eliminazioni: 2  Invariate: 15
`}</Pre>
        <P>
          I contatori contano parti, non righe o caratteri di testo. In modalità parola una parte è
          una parola o una sequenza di spazi bianchi, quindi le 15 parti invariate sono 7 parole più
          gli 8 spazi tra di esse. In modalità carattere ogni carattere è una parte. La stessa
          breve coppia mostra la differenza tra le modalità:
        </P>
        <Pre label="Parola e carattere a confronto">{`
Originale:  The colour is grey.
Modificato: The color is gray.

Parola:     The [-colour-]{+color+} is [-grey.-]{+gray.+}
Carattere:  The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          La modalità parola riporta due parole sostituite (2 aggiunte, 2 eliminazioni). La
          modalità carattere individua le lettere esatte: una <C>u</C> rimossa, una <C>e</C>{" "}
          sostituita da <C>a</C> (1 aggiunta, 2 eliminazioni). Per un ID come{" "}
          <C>INV-2024-0042</C> confrontato con <C>INV-2024-0043</C>, la modalità carattere mostra{" "}
          <C>INV-2024-004[-2-]{"{+3+}"}</C>.
        </P>
      </Section>

      <Section title="Confrontare file, elenchi, codice e pagine web">
        <SubSection title="Due file di testo">
          <P>
            Lo strumento non apre file. Apri ciascun file in un editor, copiane il contenuto e
            incollalo nei due riquadri. Funziona con qualsiasi formato di testo semplice: .txt, .md,
            .csv, log, sottotitoli. Dai documenti Word o PDF occorre prima copiare il testo.
          </P>
        </SubSection>
        <SubSection title="Due elenchi (l'ordine non conta)">
          <P>
            Un diff di testo tiene conto dell&apos;ordine: gli stessi elementi in un ordine diverso
            risultano come modifiche. Per scoprire quali email, SKU o indirizzi mancano in un
            elenco, usa invece{" "}
            <ToolLink id="list-comparer" locale="it">confronta due elenchi</ToolLink>. Restituisce
            gli elementi presenti solo nell&apos;elenco 1, solo nell&apos;elenco 2 e in entrambi.
          </P>
        </SubSection>
        <SubSection title="Codice e file di configurazione">
          <P>
            Il codice è organizzato in righe, quindi un diff per righe è più facile da rivedere. Usa
            il <ToolLink id="diff-viewer" locale="it">Visualizzatore di diff</ToolLink>. Per gli
            smart contract compilati, il{" "}
            <ToolLink id="bytecode-differ" locale="it">Comparatore di bytecode</ToolLink> confronta
            il bytecode EVM e separa i metadati del compilatore alla fine, che spesso differiscono
            anche quando la logica è la stessa.
          </P>
        </SubSection>
        <SubSection title="Due pagine web">
          <P>
            Lo strumento non scarica URL. Copia il testo visibile di ciascuna pagina (o il suo
            sorgente, se ti interessa il markup) e incolla entrambe le versioni. Copiare il sorgente
            di due deployment è un modo rapido per individuare un meta tag o uno script cambiato.
          </P>
        </SubSection>
        <SubSection title="JSON e XML">
          <P>
            Due documenti JSON o XML con gli stessi dati possono differire solo per spaziatura e a
            capo. Passali prima entrambi nel{" "}
            <ToolLink id="json-formatter" locale="it">formattatore JSON</ToolLink> o nel{" "}
            <ToolLink id="xml-formatter" locale="it">formattatore XML</ToolLink> in modo che
            abbiano lo stesso layout, poi confronta l&apos;output formattato, idealmente riga per
            riga nel Visualizzatore di diff.
          </P>
        </SubSection>
      </Section>

      <Section title="Privato per progettazione: elaborato nel tuo browser">
        <P>
          Il confronto è semplice JavaScript eseguito nella pagina. Lo strumento non fa nessuna
          richiesta di rete con il tuo testo, non lo salva e non crea link di condivisione, quindi
          bozze, contratti o dati dei clienti che incolli non vengono inviati né memorizzati dallo
          strumento. Non serve alcun login e non c&apos;è nulla da installare. Chiudere o ricaricare
          la scheda svuota entrambi i riquadri.
        </P>
      </Section>

      <Section title="Come funziona il confronto">
        <P>
          Lo strumento calcola la{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            sottosequenza comune più lunga
          </Ext>{" "}
          (LCS) delle due liste di token: parole e sequenze di spazi bianchi in modalità parola,
          caratteri in modalità carattere. I token in quella sottosequenza comune sono invariati. I
          token dell&apos;originale che non ne fanno parte sono eliminazioni, e i token del testo
          modificato che non ne fanno parte sono aggiunte. È la stessa idea alla base della classica
          utility <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext>, applicata a parole o
          caratteri invece che a righe. La corrispondenza è esatta, quindi maiuscole/minuscole e
          spaziatura contano.
        </P>
      </Section>

      <Section title="Limiti da conoscere">
        <List>
          <Item>
            <strong>Dimensione.</strong> LCS riempie una tabella con una cella per ogni coppia di
            token, quindi il lavoro cresce con il prodotto delle due lunghezze. Due testi da 5,000
            caratteri in modalità carattere significano circa 25 milioni di celle. Pagine di testo
            vanno bene; input molto grandi diventano lenti e possono bloccare la scheda. La modalità
            parola gestisce testi più lunghi della modalità carattere.
          </Item>
          <Item>
            <strong>Nessuna opzione per ignorare.</strong> Non c&apos;è un interruttore per ignorare
            maiuscole/minuscole o spazi bianchi: <C>Hello</C> e <C>hello</C> sono diversi, così come
            uno e due spazi. Normalizza prima entrambi i testi con il{" "}
            <ToolLink id="case-converter" locale="it">convertitore di maiuscole/minuscole</ToolLink>{" "}
            o con lo strumento di{" "}
            <ToolLink id="whitespace-remover" locale="it">rimozione degli spazi bianchi</ToolLink>.
          </Item>
          <Item>
            <strong>Nessuna unione né salvataggio.</strong> Lo strumento mostra le differenze; non
            unisce versioni, non conserva una cronologia e non crea link a un confronto.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come confronto due testi online?",
      answer:
        "Incolla l'originale in Testo originale e la versione modificata in Testo modificato, scegli Livello parola o Livello carattere e premi Confronta testi. Il testo aggiunto viene mostrato in verde, il testo rimosso in rosso e barrato, e i contatori mostrano il numero di aggiunte, eliminazioni e parti invariate.",
    },
    {
      question: "Il mio testo viene caricato o memorizzato quando lo confronto?",
      answer:
        "No. Il confronto viene eseguito come JavaScript nel tuo browser. Lo strumento non invia il tuo testo a un server, non lo salva e non crea link di condivisione.",
    },
    {
      question: "Qual è la differenza tra il confronto per parola e per carattere?",
      answer:
        "La modalità parola confronta parole intere, quindi una parola cambiata appare come una parola rimossa e una aggiunta. La modalità carattere confronta singoli caratteri e individua una lettera o una cifra cambiata, il che è adatto a ID, hash e refusi ma risulta più rumoroso sulla prosa.",
    },
    {
      question: "Posso confrontare due file online?",
      answer:
        "Sì, incollandone il contenuto: apri ciascun file, copia il testo e incollalo nei due riquadri. Lo strumento non carica né apre file da solo. Per codice o file di configurazione, il Visualizzatore di diff mostra un diff riga per riga con i numeri di riga.",
    },
    {
      question: "Come confronto due elenchi e trovo gli elementi mancanti?",
      answer:
        "Usa il Comparatore di elenchi, che ignora l'ordine e restituisce gli elementi presenti solo nell'elenco 1, solo nell'elenco 2 e in entrambi. Un diff di testo è sensibile all'ordine, quindi riporta gli elementi riordinati come modifiche.",
    },
    {
      question: "Posso confrontare due pagine web?",
      answer:
        "Non tramite URL: lo strumento non scarica pagine. Copia il testo visibile o il sorgente di ciascuna pagina e incolla entrambe le versioni per vedere cosa è cambiato.",
    },
    {
      question: "C'è un limite di dimensione?",
      answer:
        "Non c'è un limite fisso, ma il confronto costruisce nel tuo browser una tabella la cui dimensione è il prodotto delle due lunghezze di input. Pagine di testo si confrontano rapidamente; input molto lunghi, soprattutto in modalità carattere, diventano lenti e possono bloccare la scheda.",
    },
    {
      question: "Ignora le maiuscole/minuscole o gli spazi in più?",
      answer:
        "No. La corrispondenza è esatta, quindi un cambio di maiuscole/minuscole o del numero di spazi conta come differenza. Normalizza prima entrambi i testi con il convertitore di maiuscole/minuscole o con lo strumento di rimozione degli spazi bianchi se quelle modifiche non ti interessano.",
    },
  ],
};
