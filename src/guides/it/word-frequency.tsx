import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Contatore di frequenza delle parole",
  features: [
    "Conta quante volte compare ogni parola, mentre scrivi",
    "Elenco ordinato con conteggi, percentuali e barre",
    "Filtro facoltativo per 119 stop word inglesi comuni",
    "Senza distinzione tra maiuscole e minuscole per impostazione predefinita, con un'opzione per distinguerle",
    "Filtro per lunghezza minima delle parole",
    "Funziona con lettere accentate e con qualsiasi sistema di scrittura",
    "Mostra da 1 a 500 parole più frequenti",
  ],
  body: (
    <>
      <Section title="Conta la frequenza delle parole">
        <P>
          Incolla il testo in <strong>Input testo</strong>. I conteggi si aggiornano mentre
          scrivi. Due riquadri mostrano <strong>Parole totali</strong> e{" "}
          <strong>Parole univoche</strong>, e l&apos;elenco <strong>Frequenza delle parole</strong>{" "}
          ordina le parole dalla più comune alla meno comune, ciascuna con il suo conteggio, la sua
          quota sul totale e una barra proporzionata alla parola più frequente.
        </P>
        <P>Quattro impostazioni determinano il risultato:</P>
        <List>
          <Item>
            <strong>Mostra le prime N parole</strong>: quante righe elencare, 25 per impostazione
            predefinita, fino a 500. I totali qui sopra coprono sempre tutte le parole.
          </Item>
          <Item>
            <strong>Lunghezza minima delle parole</strong>: salta le parole più corte di questo
            valore, 1 per impostazione predefinita.
          </Item>
          <Item>
            <strong>Ignora le parole comuni (the, and, is, ecc.)</strong>, attivo per impostazione
            predefinita: esclude 119 stop word inglesi comuni.
          </Item>
          <Item>
            <strong>Distingui maiuscole/minuscole</strong>, disattivato per impostazione
            predefinita: quando è disattivato, <C>Cat</C> e <C>cat</C> vengono contati insieme ed
            elencati in minuscolo. Quando è attivo, vengono contati separatamente ed elencati come
            sono scritti.
          </Item>
        </List>
      </Section>

      <Section title="Un esempio svolto">
        <Pre label="Testo">{wordFrequencySample}</Pre>
        <P>Con le impostazioni predefinite si ottengono 16 parole totali e 12 parole univoche:</P>
        <Table
          caption="Parole più frequenti con le impostazioni predefinite"
          head={["Posizione", "Parola", "Conteggio", "Quota"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>Alcune cose che questo esempio mostra su come vengono contate le parole:</P>
        <List>
          <Item>
            <strong>Le percentuali si riferiscono alle parole contate.</strong> Le stop word
            vengono rimosse prima, quindi 2 su 16 fa 12,5%. Togli la spunta all&apos;opzione delle
            stop word e <C>the</C> passa al primo posto con 5 parole su 26, il 19,2%.
          </Item>
          <Item>
            <strong>A parità di conteggio si mantiene l&apos;ordine di prima comparsa.</strong>{" "}
            <C>cat</C>, <C>hat</C>, <C>cats</C> e <C>42</C> compaiono tutte due volte e sono
            elencate nell&apos;ordine in cui compaiono per la prima volta.
          </Item>
          <Item>
            <strong>Non c&apos;è stemming.</strong> <C>cat</C>, <C>cats</C> e{" "}
            <C>cat&apos;s</C> sono tre parole diverse, così come <C>hat</C> e <C>hats</C>.
          </Item>
          <Item>
            <strong>I numeri contano come parole</strong>, quindi <C>42</C> compare
            nell&apos;elenco. Porta Lunghezza minima delle parole a 4 e restano solo <C>cats</C>{" "}
            (2), <C>cat&apos;s</C>, <C>cat-lovers</C>, <C>rule</C> e <C>hats</C>: 6 parole, 5
            univoche.
          </Item>
        </List>
      </Section>

      <Section title="Come vengono divise le parole">
        <P>
          Le parole vengono individuate con la segmentazione Unicode delle parole, le stesse regole
          che i browser usano per selezionare una parola con un doppio clic. Lettere e cifre in
          qualsiasi sistema di scrittura appartengono a una parola, e il resto è un separatore. Di
          conseguenza:
        </P>
        <List>
          <Item>
            Contrazioni e genitivi sassoni restano interi: <C>cat&apos;s</C>, <C>don&apos;t</C>.
          </Item>
          <Item>
            Le parole composte con il trattino restano intere: <C>Cat-lovers</C> è una sola parola,
            elencata come <C>cat-lovers</C>.
          </Item>
          <Item>
            La punteggiatura come virgole, punti, due punti e virgolette doppie non si attacca mai
            a una parola.
          </Item>
          <Item>
            <strong>
              Le lettere accentate e gli altri sistemi di scrittura fanno parte della parola.
            </strong>{" "}
            <C>Café naïve résumé café</C> dà <C>café</C> (2), <C>naïve</C> e <C>résumé</C>, e{" "}
            <C>Привет мир, привет</C> dà <C>привет</C> (2) e <C>мир</C>. Un accento digitato come
            segno combinante separato conta come la stessa parola della lettera precomposta.
          </Item>
        </List>
      </Section>

      <Section title="Stop word e maiuscole/minuscole">
        <P>
          Le stop word sono parole brevi e frequenti come articoli, pronomi, preposizioni e verbi
          ausiliari (<C>the</C>, <C>and</C>, <C>is</C>, <C>of</C>, <C>you</C>, <C>would</C>).
          Filtrarle fa salire in cima le parole che caratterizzano l&apos;argomento di un testo,
          che di solito è ciò che serve per i controlli sulle parole chiave e l&apos;analisi dei
          contenuti. L&apos;elenco è solo in inglese.
        </P>
        <P>
          Le stop word vengono confrontate senza distinzione tra maiuscole e minuscole, anche con{" "}
          <strong>Distingui maiuscole/minuscole</strong> attivo, quindi un <C>The</C> maiuscolo a
          inizio frase viene filtrato come <C>the</C>. Nell&apos;esempio qui sopra, la modalità
          che distingue maiuscole e minuscole conta comunque 16 parole, 12 univoche;
          l&apos;unica differenza è che <C>Cat-lovers</C> mantiene la maiuscola. Attiva la
          distinzione tra maiuscole e minuscole quando devi separare nomi o acronimi dalle parole
          comuni.
        </P>
      </Section>

      <Section title="A cosa serve">
        <List>
          <Item>Individuare le parole abusate in una bozza, un README o delle note di rilascio.</Item>
          <Item>Verificare quali termini una landing page o un articolo enfatizzano davvero.</Item>
          <Item>
            Trovare i valori più comuni in una colonna incollata, come codici di stato, tag o nomi
            di eventi.
          </Item>
        </List>
        <P>
          Tutto avviene nel tuo browser mentre scrivi; il testo non viene inviato da nessuna parte
          né memorizzato.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="it">Analizzatore di testo</ToolLink> per il
            conteggio di caratteri, parole, frasi e righe.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="it">Rimuovi le righe duplicate</ToolLink> per
            ottenere i valori distinti di un elenco.
          </Item>
          <Item>
            <ToolLink id="line-sorter" locale="it">Ordina le righe</ToolLink> dalla A alla Z o
            dalla Z alla A.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="it">Converti maiuscole/minuscole</ToolLink>{" "}
            prima di contare, se vuoi conteggi che distinguono maiuscole e minuscole su un testo
            scritto in modo uniforme.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come conto quante volte compare ogni parola?",
      answer:
        "Incolla il testo nel campo di input. Lo strumento elenca ogni parola con il suo conteggio e la sua percentuale sul totale, a partire dalla più frequente, e si aggiorna mentre scrivi.",
    },
    {
      question: "Cosa sono le stop word?",
      answer:
        "Le stop word sono parole molto comuni come the, and, is e of. Con Ignora le parole comuni attivo, 119 stop word inglesi vengono escluse dai conteggi e dalle percentuali, così le parole significative risaltano.",
    },
    {
      question: "Cat e cats vengono contate come la stessa parola?",
      answer:
        "No. Lo strumento non applica lo stemming, quindi le forme singolari e plurali, i genitivi come cat's e le altre varianti vengono contati separatamente.",
    },
    {
      question: "Il contatore di parole funziona con le lettere accentate?",
      answer:
        "Sì. Le parole vengono individuate con la segmentazione Unicode delle parole, quindi café, naïve e le parole in cirillico, greco o altri sistemi di scrittura vengono contate per intero. L'elenco delle stop word è solo in inglese.",
    },
  ],
};
