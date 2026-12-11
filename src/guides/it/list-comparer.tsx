import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Confronto di liste: trova le differenze tra due liste",
  features: [
    "Elementi presenti solo nella lista 1, solo nella lista 2 e in entrambe le liste",
    "Un elemento per riga, con gli spazi ai bordi rimossi e le righe vuote ignorate",
    "Duplicati elencati una sola volta in ogni risultato",
    "Numero di elementi per ogni risultato",
    "Copia di ogni risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Confronta due liste">
        <P>
          Incolla una lista in <strong>Lista 1</strong> e un&apos;altra in{" "}
          <strong>Lista 2</strong>, un elemento per riga, e premi{" "}
          <strong>Confronta liste</strong>. Ottieni tre risultati, ciascuno con il numero di
          elementi e un pulsante per copiarlo: <strong>Solo nella Lista 1</strong>,{" "}
          <strong>Solo nella Lista 2</strong> e <strong>In entrambe le liste</strong>.
        </P>
        <P>Le regole sono semplici ed esatte:</P>
        <List>
          <Item>
            Ogni riga è un elemento. Spazi e tabulazioni all&apos;inizio e alla fine di una riga
            vengono rimossi.
          </Item>
          <Item>Le righe vuote vengono ignorate.</Item>
          <Item>
            La corrispondenza è esatta e distingue maiuscole e minuscole: <C>Bob@example.com</C>{" "}
            e <C>bob@example.com</C> sono elementi diversi.
          </Item>
          <Item>
            I duplicati vengono rimossi dai risultati. Ogni risultato elenca un elemento una sola
            volta, nell&apos;ordine in cui compare per la prima volta nella sua lista (In entrambe
            le liste segue l&apos;ordine della lista 1).
          </Item>
        </List>
        <P>
          Il confronto avviene nel tuo browser; lo strumento non invia né salva le tue liste.
        </P>
      </Section>

      <Section title="Come confrontare due liste in 3 passaggi">
        <List ordered>
          <Item>Incolla la prima lista in Lista 1, un elemento per riga.</Item>
          <Item>Incolla la seconda lista in Lista 2.</Item>
          <Item>
            Premi <strong>Confronta liste</strong>, poi copia il risultato che ti serve con
            l&apos;icona di copia accanto alla sua intestazione. <strong>Reimposta</strong> svuota
            entrambe le liste.
          </Item>
        </List>
      </Section>

      <Section title="Solo nella lista 1, solo nella lista 2, in entrambe">
        <P>
          I tre risultati sono operazioni di base sugli insiemi. Se A è la lista 1 e B è la lista
          2, <strong>Solo nella Lista 1</strong> è la differenza A meno B,{" "}
          <strong>Solo nella Lista 2</strong> è B meno A, e{" "}
          <strong>In entrambe le liste</strong> è l&apos;intersezione di A e B. I due risultati
          «solo» insieme formano la differenza simmetrica: tutti gli elementi che si trovano in
          esattamente una delle due liste.
        </P>
        <Pre label="Esempio">{`
Lista 1: apple, banana, orange   (uno per riga)
Lista 2: banana, grape, orange

Solo nella Lista 1 (1): apple
Solo nella Lista 2 (1): grape
In entrambe le liste (2): banana, orange
`}</Pre>
        <P>
          In un diagramma di Venn, <C>apple</C> sta solo nel cerchio di sinistra, <C>grape</C>{" "}
          solo in quello di destra, e <C>banana</C> e <C>orange</C> nella sovrapposizione.
        </P>
      </Section>

      <Section title="Usi comuni">
        <P>
          Lavori tipici: trovare quali iscritti alla newsletter mancano da un export del CRM,
          quali SKU sono nel report del magazzino ma non nel negozio, o quali username sono
          entrati in un gruppo o ne sono usciti tra due export. Ecco una lista di email con il
          solito disordine, uno spazio di troppo, una ripetizione e maiuscole diverse:
        </P>
        <Pre label="Liste di email">{`
Lista 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

Lista 2:
bob@example.com
carol@example.com
dave@example.com

Solo nella Lista 1 (2): alice@example.com, Bob@example.com
Solo nella Lista 2 (2): bob@example.com, dave@example.com
In entrambe le liste (1): carol@example.com
`}</Pre>
        <P>
          Il duplicato indentato di <C>alice@example.com</C> viene ripulito ed elencato una sola
          volta, ma <C>Bob@example.com</C> e <C>bob@example.com</C> non corrispondono perché le
          maiuscole sono diverse. Vedi i consigli qui sotto per risolvere.
        </P>
        <SubSection title="Confrontare colonne di Excel o Google Sheets">
          <P>
            Seleziona una colonna nel foglio di calcolo, copiala e incollala in Lista 1; fai lo
            stesso con l&apos;altra colonna per Lista 2. Ogni cella arriva su una riga a sé, e i
            fine riga di Windows vengono gestiti perché ogni riga viene ripulita. Copia una
            colonna alla volta: se copi più colonne, ogni riga del foglio viene incollata come
            una sola riga con tabulazioni tra le celle, e l&apos;intera riga diventa un unico
            elemento.
          </P>
        </SubSection>
        <SubSection title="Confrontare liste di indirizzi di wallet">
          <P>
            Confrontare una allowlist con i possessori di un token o con chi ha richiesto un
            airdrop funziona allo stesso modo, con un&apos;insidia. Gli indirizzi Ethereum sono
            spesso scritti nel formato misto maiuscole/minuscole del{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">checksum EIP-55</Ext>, mentre molti
            export usano le minuscole. <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> e la sua
            forma in minuscolo sono lo stesso indirizzo ma un testo diverso, quindi non
            corrispondono. Prima converti entrambe le liste in minuscolo con il{" "}
            <ToolLink id="case-converter" locale="it">
              convertitore di maiuscole/minuscole
            </ToolLink>
            . Per controllare o generare la forma con checksum di un singolo indirizzo, usa lo{" "}
            <ToolLink id="address-checksum" locale="it">
              strumento di checksum degli indirizzi
            </ToolLink>
            .
          </P>
        </SubSection>
      </Section>

      <Section title="Consigli per risultati puliti">
        <Table
          caption="Problemi comuni e soluzioni"
          head={["Problema", "Soluzione"]}
          rows={[
            [
              "Stesso elemento con maiuscole diverse",
              <>
                Prima{" "}
                <ToolLink id="case-converter" locale="it">
                  uniforma maiuscole e minuscole
                </ToolLink>{" "}
                di entrambe le liste
              </>,
            ],
            [
              "Lista separata da virgole su una sola riga",
              "Prima sostituisci ogni virgola con un a capo nel tuo editor; un'intera riga conta come un solo elemento",
            ],
            [
              "Risultati necessari in ordine alfabetico",
              <>
                Incolla il risultato nell&apos;
                <ToolLink id="line-sorter" locale="it">
                  ordinatore di righe
                </ToolLink>
              </>,
            ],
            [
              "Duplicati all'interno di una lista",
              <>
                I risultati sono già senza duplicati; per ripulire una singola lista, usa{" "}
                <ToolLink id="remove-duplicates" locale="it">
                  rimuovi duplicati
                </ToolLink>
              </>,
            ],
          ]}
        />
        <P>
          Vengono rimossi solo gli spazi alle estremità di una riga. Gli spazi all&apos;interno di
          un elemento contano ancora, quindi <C>New  York</C> con due spazi non corrisponde a{" "}
          <C>New York</C>.
        </P>
      </Section>

      <Section title="Confronto di liste e confronto di testi">
        <P>
          Il confronto di liste ignora ordine e posizione: si chiede solo se un elemento esiste
          nell&apos;altra lista. È ciò che ti serve per insiemi di cose come email, ID o
          indirizzi. Quando l&apos;ordine conta, per esempio con due versioni di un documento, di
          un contratto o di un file di configurazione, usa lo{" "}
          <ToolLink id="text-comparer" locale="it">
            strumento per confrontare testi in cui l&apos;ordine conta
          </ToolLink>
          , che evidenzia sul posto parole o caratteri aggiunti e rimossi.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come confronto due liste e trovo le differenze?",
      answer:
        "Incolla ogni lista nel suo riquadro, un elemento per riga, e premi Confronta liste. Solo nella Lista 1 e Solo nella Lista 2 mostrano gli elementi che mancano nell'altra lista, ciascuno con un conteggio e un pulsante per copiare.",
    },
    {
      question: "Come trovo gli elementi presenti in entrambe le liste?",
      answer:
        "Dopo aver premuto Confronta liste, il risultato In entrambe le liste mostra ogni elemento che compare in tutte e due le liste, una volta ciascuno, nell'ordine della lista 1. Questa è l'intersezione delle due liste.",
    },
    {
      question: "Il confronto distingue maiuscole e minuscole?",
      answer:
        "Sì. Gli elementi devono corrispondere esattamente, quindi Apple e apple sono diversi. Se maiuscole e minuscole non devono contare, prima converti entrambe le liste nello stesso formato con il convertitore di maiuscole/minuscole.",
    },
    {
      question: "Posso confrontare liste separate da virgole?",
      answer:
        "Non direttamente: ogni riga è un elemento, quindi una riga separata da virgole viene trattata come un unico elemento. Prima sostituisci le virgole con degli a capo, per esempio con trova e sostituisci nel tuo editor.",
    },
    {
      question: "Come confronto online due colonne di Excel?",
      answer:
        "Copia una colonna da Excel o Google Sheets e incollala in Lista 1, poi incolla l'altra colonna in Lista 2 e premi Confronta liste. Ogni cella diventa una riga; copia una colonna alla volta, perché una riga con più colonne viene trattata come un unico elemento.",
    },
    {
      question: "I duplicati vengono rimossi?",
      answer:
        "Sì, nei risultati. Se un elemento compare più volte in una lista, viene elencato una sola volta nel risultato a cui appartiene. Il tuo input non viene modificato.",
    },
  ],
};
