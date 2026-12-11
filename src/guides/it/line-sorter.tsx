import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Ordinatore di righe: ordina le righe alfabeticamente e rimuovi i duplicati",
  features: [
    "Ordina le righe in ordine crescente (dalla A alla Z) o decrescente (dalla Z alla A)",
    "Confronto senza o con distinzione tra maiuscole e minuscole",
    "Rimuove le righe duplicate, mantenendo la prima occorrenza",
    "Rimuove le righe vuote e quelle con soli spazi",
    "Copia il risultato ordinato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Ordina un elenco di righe">
        <P>
          Incolla il tuo elenco in <strong>Testo di input (un elemento per riga)</strong>, scegli
          un <strong>Ordinamento</strong>, imposta le tre opzioni e premi{" "}
          <strong>Ordina righe</strong>. Il risultato compare in{" "}
          <strong>Output ordinato</strong> con un pulsante per copiarlo. Non succede nulla finché
          non premi il pulsante, quindi puoi cambiare le opzioni e ordinare di nuovo tutte le
          volte che vuoi. <strong>Reimposta</strong> svuota sia l&apos;input sia l&apos;output.
        </P>
        <List>
          <Item>
            <strong>Crescente (A → Z)</strong> o <strong>Decrescente (Z → A)</strong> imposta la
            direzione. Crescente è selezionato quando la pagina si apre.
          </Item>
          <Item>
            <strong>Distingui maiuscole/minuscole</strong> (disattivato per impostazione
            predefinita) decide se <C>Apple</C> e <C>apple</C> contano come lo stesso testo, sia
            per l&apos;ordinamento sia per la rimozione dei duplicati.
          </Item>
          <Item>
            <strong>Rimuovi duplicati</strong> (disattivato per impostazione predefinita) mantiene
            solo la prima occorrenza di ogni riga.
          </Item>
          <Item>
            <strong>Rimuovi righe vuote</strong> (attivo per impostazione predefinita) elimina le
            righe vuote e quelle che contengono solo spazi o tabulazioni.
          </Item>
        </List>
        <P>
          I passaggi vengono sempre eseguiti nello stesso ordine: prima vengono rimosse le righe
          vuote, poi i duplicati, e solo alla fine vengono ordinate le righe rimaste.
        </P>
      </Section>

      <Section title="Come le opzioni cambiano il risultato">
        <P>Tutti e quattro i risultati qui sotto partono dalle stesse sei righe, una delle quali vuota:</P>
        <Pre label="Input">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="Output ordinato per ogni combinazione di opzioni"
          head={["Opzioni", "Output ordinato"]}
          rows={[
            ["Predefinite (crescente, senza distinzione tra maiuscole e minuscole)", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["Rimuovi duplicati", <C key="o">Apple, banana, cherry</C>],
            ["Rimuovi duplicati + Distingui maiuscole/minuscole", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["Rimuovi duplicati + Decrescente (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          L&apos;output ha una riga per elemento; la tabella li unisce con le virgole solo per
          risparmiare spazio. Vale la pena conoscere alcuni dettagli:
        </P>
        <List>
          <Item>
            Con Distingui maiuscole/minuscole disattivato, le righe che differiscono solo per le
            maiuscole sono uguali, quindi restano nell&apos;ordine che avevano nell&apos;input:{" "}
            <C>Apple</C> veniva prima di <C>apple</C>, e <C>banana</C> prima di <C>Banana</C>.
          </Item>
          <Item>
            La rimozione dei duplicati mantiene la grafia che ha visto per prima. <C>banana</C>{" "}
            compare prima di <C>Banana</C> nell&apos;input, quindi sopravvive quella minuscola.
          </Item>
          <Item>
            Con Distingui maiuscole/minuscole attivo, la riga minuscola viene prima di quella con
            l&apos;iniziale maiuscola quando per il resto sono uguali. Questo è l&apos;ordine del
            dizionario, non l&apos;ordine ASCII di un semplice comando <C>sort</C>, in cui tutte
            le lettere maiuscole vengono prima di tutte le minuscole.
          </Item>
        </List>
      </Section>

      <Section title="Ordinamento e collazione">
        <P>
          Le righe vengono confrontate con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          di JavaScript, che segue le regole di collazione della lingua del tuo browser. Queste
          regole derivano dall&apos;
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>,
          quindi le lettere accentate vengono ordinate accanto alla lettera di base (<C>é</C>{" "}
          vicino a <C>e</C>) invece che dopo la <C>z</C>. Alcune lingue hanno regole proprie, come
          lo svedese che mette la <C>å</C> dopo la <C>z</C>, quindi l&apos;ordine esatto di un
          testo non inglese può dipendere dall&apos;impostazione della lingua del browser.
        </P>
      </Section>

      <Section title="Sorprese comuni">
        <List>
          <Item>
            <strong>I numeri vengono ordinati come testo.</strong> Il confronto avviene carattere
            per carattere, quindi <C>10</C>, <C>9</C>, <C>100</C>, <C>2</C> diventa <C>10</C>,{" "}
            <C>100</C>, <C>2</C>, <C>9</C>. Aggiungi zeri iniziali ai numeri (<C>002</C>,{" "}
            <C>009</C>, <C>010</C>) se ti serve l&apos;ordine numerico.
          </Item>
          <Item>
            <strong>Gli spazi iniziali contano.</strong> Le righe non vengono ripulite, e uno
            spazio viene prima delle lettere, quindi <C>{"  zebra"}</C> finisce sopra{" "}
            <C>apple</C>. Togli prima l&apos;indentazione se non ha significato.
          </Item>
          <Item>
            <strong>Gli spazi finali impediscono la rimozione dei duplicati.</strong> <C>apple</C>{" "}
            e <C>{"apple "}</C> (con uno spazio alla fine) sono righe diverse, quindi vengono
            mantenute entrambe.
          </Item>
          <Item>
            <strong>Le righe vuote finiscono in cima.</strong> Se disattivi Rimuovi righe vuote,
            in ordine crescente una riga vuota viene prima di tutto il resto: <C>b</C>, riga
            vuota, <C>a</C> dà una prima riga vuota seguita da <C>a</C> e <C>b</C>.
          </Item>
          <Item>
            <strong>Un input vuoto non produce nulla.</strong> Ordinare un riquadro vuoto non
            mostra alcun output, e lo stesso vale per un input che diventa vuoto dopo la
            rimozione delle righe vuote.
          </Item>
        </List>
      </Section>

      <Section title="Strumenti di testo correlati">
        <List>
          <Item>
            Per trovare quali righe compaiono in un elenco ma non in un altro, usa il{" "}
            <ToolLink id="list-comparer" locale="it">
              comparatore di elenchi
            </ToolLink>
            .
          </Item>
          <Item>
            Per vedere cosa è cambiato tra due versioni di un file, usa il{" "}
            <ToolLink id="text-comparer" locale="it">
              comparatore di testi
            </ToolLink>{" "}
            o il{" "}
            <ToolLink id="diff-viewer" locale="it">
              visualizzatore di diff
            </ToolLink>
            . Ordinare prima entrambi i lati nasconde le modifiche che sono solo riordinamenti.
          </Item>
          <Item>
            Per contare quante volte compare ogni parola in un testo, usa il{" "}
            <ToolLink id="word-frequency" locale="it">
              contatore di frequenza delle parole
            </ToolLink>
            .
          </Item>
          <Item>
            Per uniformare maiuscole e minuscole prima di ordinare, passa le righe nel{" "}
            <ToolLink id="case-converter" locale="it">
              convertitore di maiuscole/minuscole
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Ordinamento, deduplicazione e rimozione delle righe vuote avvengono tutti nel tuo
          browser. Lo strumento non invia il tuo elenco da nessuna parte e non lo salva, quindi
          va bene per elenchi di indirizzi email, hostname o indirizzi di wallet, purché tu ti
          fidi del dispositivo che stai usando.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come ordino le righe alfabeticamente?",
      answer:
        "Incolla il testo con un elemento per riga, lascia selezionato Crescente (A → Z) e premi Ordina righe. Scegli Decrescente (Z → A) per l'ordine inverso. Il risultato compare in Output ordinato con un pulsante per copiarlo.",
    },
    {
      question: "Come rimuovo le righe duplicate?",
      answer:
        "Spunta Rimuovi duplicati prima di premere Ordina righe. Viene mantenuta la prima occorrenza di ogni riga. Con Distingui maiuscole/minuscole disattivato, le righe che differiscono solo per maiuscole e minuscole contano come duplicati.",
    },
    {
      question: "Perché 10 viene prima di 2?",
      answer:
        "L'ordinatore confronta le righe come testo, carattere per carattere, e il carattere 1 viene prima del 2. Per ordinare i numeri per valore con questo strumento, aggiungi zeri iniziali in modo che abbiano tutti la stessa lunghezza.",
    },
    {
      question: "Perché sono state mantenute due righe che sembrano uguali?",
      answer:
        "Le righe vengono confrontate esattamente come sono scritte, quindi uno spazio finale, una tabulazione o un tipo di spazio diverso le rende diverse. Con Distingui maiuscole/minuscole attivo, anche una differenza nelle maiuscole fa mantenere entrambe le righe.",
    },
  ],
};
