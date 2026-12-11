import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Rimuovi le righe duplicate da un elenco",
  features: [
    "Rimuove le righe ripetute e mantiene la prima occorrenza",
    "Ordine originale delle righe preservato",
    "Senza distinzione tra maiuscole e minuscole per impostazione predefinita, con l'opzione Distingui maiuscole/minuscole",
    "Conteggio delle righe originali, delle righe univoche e dei duplicati rimossi",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Rimuovi le righe duplicate">
        <P>
          Incolla il tuo elenco in <strong>Testo di input (una riga per elemento)</strong> e
          premi <strong>Rimuovi duplicati</strong>. Ogni riga è un elemento. Lo strumento scorre
          le righe dall&apos;alto verso il basso, mantiene una riga la prima volta che la incontra
          ed elimina ogni copia successiva. Non viene ordinato nulla, quindi il risultato mantiene
          l&apos;ordine del tuo elenco originale.
        </P>
        <P>
          Sopra il risultato trovi tre conteggi: <strong>Righe originali</strong>,{" "}
          <strong>Righe univoche</strong> e <strong>Duplicati rimossi</strong>. L&apos;elenco
          ripulito compare in <strong>Output (duplicati rimossi)</strong> con un pulsante di
          copia. <strong>Reimposta</strong> svuota entrambi i campi.
        </P>
        <Pre label="Input">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="Output (predefinito, senza distinzione tra maiuscole e minuscole)">{`
apple
banana
cherry
`}</Pre>
        <P>
          Qui i conteggi indicano 6 righe originali, 3 righe univoche e 3 duplicati rimossi. Nota
          che <C>Apple</C> alla riga 3 viene eliminata perché <C>apple</C> compariva prima: quando
          due righe differiscono solo per maiuscole e minuscole, vince la grafia della prima.
        </P>
      </Section>

      <Section title="Con o senza distinzione tra maiuscole e minuscole">
        <P>
          Per impostazione predefinita il confronto ignora maiuscole e minuscole, quindi{" "}
          <C>Apple</C>, <C>apple</C> e <C>APPLE</C> contano come lo stesso elemento. Spunta{" "}
          <strong>Distingui maiuscole/minuscole</strong> per trattarle come righe diverse.
          Cambiare l&apos;opzione cancella il risultato attuale, quindi premi di nuovo il
          pulsante subito dopo.
        </P>
        <Table
          caption="Lo stesso input con e senza Distingui maiuscole/minuscole"
          head={["Modalità", "Output", "Originali", "Univoche", "Rimosse"]}
          rows={[
            ["Predefinita", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["Distingui maiuscole/minuscole", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          Per ignorare maiuscole e minuscole, prima del confronto viene applicato il{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>{" "}
          di JavaScript a ogni riga. È una semplice conversione in minuscolo, non un case folding
          Unicode completo, quindi alcune coppie che le persone leggono come uguali restano
          separate: <C>Straße</C> e <C>STRASSE</C> sono due righe diverse, e lo stesso vale per il
          turco <C>İstanbul</C> e <C>istanbul</C>.
        </P>
      </Section>

      <Section title="Che cosa conta come duplicato">
        <P>
          A parte l&apos;opzione sulle maiuscole, due righe devono corrispondere carattere per
          carattere. La sorpresa più comune sono gli spazi bianchi:
        </P>
        <List>
          <Item>
            <strong>Gli spazi iniziali e finali contano.</strong> <C>apple</C>,{" "}
            <C>{"apple "}</C> (con uno spazio finale) e <C>{" apple"}</C> (con uno spazio
            iniziale) sono tre righe diverse, quindi non viene rimosso nulla. Prima ripulisci
            l&apos;elenco con la{" "}
            <ToolLink id="whitespace-remover" locale="it">rimozione degli spazi bianchi</ToolLink>{" "}
            e premi Rifila righe, poi rimuovi i duplicati.
          </Item>
          <Item>
            <strong>Anche le righe vuote sono righe.</strong> La prima riga vuota viene mantenuta
            e le righe vuote successive vengono rimosse come qualsiasi altra ripetizione.
            L&apos;input <C>a</C>, vuota, <C>b</C>, vuota, <C>c</C> dà <C>a</C>, vuota, <C>b</C>,{" "}
            <C>c</C>: 5 righe originali, 4 univoche, 1 rimossa.
          </Item>
          <Item>
            <strong>Vengono confrontate solo righe intere.</strong> Virgole, tabulazioni e altri
            separatori all&apos;interno di una riga fanno parte della riga. Per eliminare i
            duplicati da un elenco separato da virgole, metti prima un elemento per riga.
          </Item>
        </List>
      </Section>

      <Section title="Lo stesso lavoro nel codice">
        <P>
          Quando l&apos;elenco si trova in un file o in uno script, questi comandi mantengono la
          prima occorrenza e l&apos;ordine originale, come questo strumento:
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          Anche <C>sort -u</C> rimuove i duplicati, ma in più ordina le righe, e <C>uniq</C> da
          solo rimuove soltanto le ripetizioni adiacenti.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Le righe vengono confrontate nel tuo browser. Lo strumento non usa il tuo testo in
          alcuna richiesta di rete e non lo salva, quindi va bene per elenchi di email, elenchi di
          indirizzi di wallet o righe di log che preferisci non caricare.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <List>
          <Item>
            <ToolLink id="line-sorter" locale="it">Ordina le righe</ToolLink> dalla A alla Z o
            dalla Z alla A una volta che l&apos;elenco non ha più duplicati.
          </Item>
          <Item>
            <ToolLink id="list-comparer" locale="it">Confronta due elenchi</ToolLink> per trovare
            gli elementi presenti in un elenco ma non nell&apos;altro.
          </Item>
          <Item>
            <ToolLink id="word-frequency" locale="it">Conta la frequenza delle parole</ToolLink>{" "}
            quando vuoi sapere quante volte si ripete ogni elemento, e non solo rimuovere le
            ripetizioni.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="it">Confronta due testi</ToolLink> riga per riga
            per vedere che cosa è cambiato.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come rimuovo le righe duplicate da un elenco?",
      answer:
        "Incolla l'elenco con un elemento per riga e premi Rimuovi duplicati. Lo strumento mantiene la prima occorrenza di ogni riga, rimuove le copie successive e conserva l'ordine originale.",
    },
    {
      question: "Il confronto distingue tra maiuscole e minuscole?",
      answer:
        "Non per impostazione predefinita: Apple e apple contano come la stessa riga, e viene mantenuta la prima grafia. Spunta Distingui maiuscole/minuscole per trattare come elementi diversi le righe che differiscono solo per maiuscole e minuscole.",
    },
    {
      question: "Perché alcuni duplicati non vengono rimossi?",
      answer:
        "Le righe devono corrispondere carattere per carattere, quindi uno spazio iniziale o finale rende diverse due righe. Prima rifila le righe con uno strumento di rimozione degli spazi bianchi, poi rimuovi di nuovo i duplicati.",
    },
    {
      question: "Rimuovere i duplicati cambia l'ordine delle mie righe?",
      answer:
        "No. Le righe restano nel loro ordine originale e vengono rimosse solo le ripetizioni successive. Ordina il risultato a parte se ti serve ordinato.",
    },
  ],
};
