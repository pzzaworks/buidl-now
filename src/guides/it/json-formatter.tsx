import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Formattatore e validatore JSON online",
  features: [
    "Formatta il JSON in modo leggibile con un'indentazione di 2 spazi",
    "Minifica il JSON su una sola riga",
    "Valida il JSON e mostra il messaggio di errore del parser",
    "Numeri, escape nelle stringhe e ordine delle chiavi mantenuti esattamente come scritti",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Formatta, minifica o valida JSON">
        <P>
          Incolla il JSON in <strong>Input JSON</strong> e premi{" "}
          <strong>Formatta (leggibile)</strong> per indentarlo con 2 spazi per livello, oppure{" "}
          <strong>Minifica</strong> per metterlo su una riga senza spazi bianchi superflui.
          Entrambi i pulsanti eseguono prima la validazione. Un input valido mostra{" "}
          <strong>JSON valido</strong> e il risultato, con un pulsante di copia. Un input non
          valido mostra <strong>JSON non valido:</strong> seguito dal messaggio del parser del tuo
          browser, così sai cosa si è rotto e dove.
        </P>
        <P>
          La validazione usa <C>JSON.parse</C>, integrato nel browser, che segue lo standard JSON
          (<Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>). L&apos;output viene
          poi prodotto a partire dal tuo testo originale, non dai valori analizzati, quindi numeri,
          escape nelle stringhe come <C>é</C> e ordine delle chiavi escono esattamente come li hai
          scritti. Questo conta per i numeri interi grandi: un passaggio di parse e stringify
          trasformerebbe <C>9007199254740993</C> in <C>9007199254740992</C>.
        </P>
        <Pre label="Formatta (leggibile)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="Errori JSON comuni e come correggerli">
        <P>
          La maggior parte del JSON non valido deriva dall&apos;uso della sintassi degli oggetti
          JavaScript, o da testo passato per un programma di videoscrittura. I messaggi qui sotto
          sono quelli che i browser basati su Chromium e Node.js (entrambi usano il motore V8)
          stampano per ciascun esempio. Firefox e Safari li formulano in modo diverso, e la
          formulazione può cambiare tra una versione del browser e l&apos;altra, ma la causa è la
          stessa.
        </P>
        <Table
          caption="Errori JSON comuni, il messaggio di V8 e la correzione"
          head={["Problema", "Input non valido", "Messaggio (Chromium, Node.js)", "Correzione"]}
          rows={[
            [
              "Virgola finale",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "Elimina la virgola dopo l'ultimo elemento",
            ],
            [
              "Virgolette singole",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Usa le virgolette doppie per chiavi e stringhe",
            ],
            [
              "Chiave senza virgolette",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Metti tra virgolette ogni chiave: \"name\"",
            ],
            [
              "Commento",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Rimuovi i commenti // e /* */; il JSON non li prevede",
            ],
            [
              "NaN o undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "Usa null, un numero o una stringa",
            ],
            [
              "Virgolette tipografiche",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Sostituisci le virgolette curve con virgolette doppie dritte",
            ],
            [
              "Virgola mancante",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Aggiungi una virgola tra i membri",
            ],
            [
              "Input troncato",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "Copia la risposta completa, comprese le parentesi di chiusura",
            ],
            [
              "Parentesi graffa di chiusura in più",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "Rimuovi ciò che segue il valore di primo livello",
            ],
          ]}
        />
        <P>
          <strong>Leggere la posizione.</strong> La posizione è un indice di carattere che parte da
          zero, mentre riga e colonna si contano da 1, quindi la posizione 29 è il 30° carattere.
          Vai lì nel tuo editor e guarda subito prima: una virgola finale, per esempio, viene
          segnalata sulla parentesi graffa di chiusura che la segue. Le versioni meno recenti di
          Chrome e Node.js usavano una forma più breve, come{" "}
          <C>{"Unexpected token } in JSON at position 29"}</C>.
        </P>
        <P>
          <strong>Caratteri invisibili.</strong> Un file salvato con un byte order mark (BOM) inizia
          con il carattere invisibile U+FEFF, che <C>JSON.parse</C> rifiuta con{" "}
          <C>Unexpected token</C> e una citazione che sembra non mostrare nulla. Elimina il primo
          carattere o salva di nuovo il file come UTF-8 senza BOM.
        </P>
      </Section>

      <Section title="Formattazione leggibile e minificazione a confronto">
        <P>
          La formattazione leggibile è pensata per le persone: rivedere una risposta di un&apos;API,
          leggere una configurazione o fare il commit di un file su cui altri faranno un diff. La
          minificazione è pensata per le macchine: rimuove ogni spazio e a capo fuori dalle
          stringhe, il che rende più piccoli payload, fixture e variabili d&apos;ambiente e mantiene
          un valore su una sola riga. L&apos;esempio precedente occupa 83 caratteri minificato e 113
          caratteri formattato, circa il 36% in più per gli stessi dati. La differenza cresce con
          l&apos;annidamento, perché ogni livello aggiunge due spazi a ciascuna riga al suo interno.
        </P>
        <P>
          Entrambe le operazioni cambiano solo gli spazi bianchi tra i token. Valori, ordine delle
          chiavi e chiavi duplicate restano come sono; non c&apos;è alcun ordinamento delle chiavi.
        </P>
      </Section>

      <Section title="Lavorare con le risposte delle API">
        <List ordered>
          <Item>
            Negli strumenti per sviluppatori del tuo browser, apri la scheda Rete, seleziona la
            richiesta e copiane la risposta.
          </Item>
          <Item>
            Incollala qui e premi Formatta (leggibile) per leggerla, o per capire perché
            l&apos;analisi non riesce.
          </Item>
          <Item>
            <ToolLink id="json-path" locale="it">
              Interroga il JSON con un percorso
            </ToolLink>{" "}
            per estrarre il campo che ti serve, oppure visualizza un array di oggetti come griglia
            con{" "}
            <ToolLink id="json-to-table" locale="it">
              Da JSON a tabella
            </ToolLink>
            .
          </Item>
          <Item>
            Convertilo con{" "}
            <ToolLink id="json-yaml" locale="it">
              Da JSON a YAML
            </ToolLink>{" "}
            o{" "}
            <ToolLink id="csv-json" locale="it">
              Da CSV a JSON
            </ToolLink>{" "}
            quando un altro sistema richiede un altro formato.
          </Item>
          <Item>
            Per vedere cosa è cambiato tra due risposte, formattale entrambe, poi{" "}
            <ToolLink id="text-comparer" locale="it">
              confronta i due documenti JSON
            </ToolLink>
            . Formattarle prima dà a entrambe lo stesso layout, così emergono solo le modifiche
            reali.
          </Item>
        </List>
        <P>
          Lavori invece con XML? Il{" "}
          <ToolLink id="xml-formatter" locale="it">
            formattatore XML
          </ToolLink>{" "}
          indenta l&apos;XML e verifica che sia ben formato.
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Formattazione e validazione avvengono nel tuo browser con il parser JSON integrato. Lo
          strumento non effettua richieste di rete con il tuo input, non lo salva e non ha link di
          salvataggio o di condivisione, quindi nulla di ciò che incolli diventa raggiungibile da
          un URL pubblico. Questo lo rende adatto a risposte che contengono token, hostname interni
          o dati dei clienti, purché tu ti fidi del dispositivo che stai usando.
        </P>
      </Section>

      <Section title="JSON per sviluppatori Web3">
        <P>
          ABI dei contratti, artefatti del compilatore e metadati NFT sono tutti JSON. Formatta
          un&apos;ABI per trovare la firma di una funzione o di un evento, poi codifica o decodifica
          le chiamate con il{" "}
          <ToolLink id="abi-encoder" locale="it">
            codificatore ABI
          </ToolLink>
          . Per i metadati dei token, questa pagina controlla la sintassi, e il{" "}
          <ToolLink id="nft-metadata-validator" locale="it">
            validatore di metadati NFT
          </ToolLink>{" "}
          controlla i campi che i marketplace si aspettano, come name, image e attributes.
        </P>
        <P>
          Poiché l&apos;output mantiene ogni numero come è stato scritto, valori come il massimo di
          un <C>uint256</C> o un saldo in wei superano la formattazione cifra per cifra, anche
          quando sono memorizzati come numeri JSON anziché come stringhe. Il tuo codice richiede
          comunque attenzione: un semplice <C>JSON.parse</C> in JavaScript trasforma questi numeri
          in valori a virgola mobile e perde precisione oltre 2^53.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come formatto il JSON online?",
      answer:
        "Incolla il tuo JSON nell'input e premi Formatta (leggibile). Lo strumento lo valida e lo stampa con un'indentazione di 2 spazi, pronto da copiare. Premi invece Minifica per averlo su una sola riga.",
    },
    {
      question: "Perché il mio JSON non è valido?",
      answer:
        "Le cause più comuni sono una virgola finale, virgolette singole, chiavi senza virgolette, commenti, valori come NaN o undefined, virgolette tipografiche da un programma di videoscrittura e input troncato. Il messaggio di errore mostra la posizione del problema; guarda quel carattere e quello subito prima.",
    },
    {
      question: "Il JSON ammette virgole finali o commenti?",
      answer:
        "No. Il JSON standard (RFC 8259) non ammette né le une né gli altri, e JSON.parse li rifiuta entrambi. Formati come JSON5 o JSONC li accettano, ma richiedono un parser apposito.",
    },
    {
      question: "Qual è la differenza tra formattare e minificare il JSON?",
      answer:
        "La formattazione aggiunge a capo e indentazione perché le persone possano leggere la struttura. La minificazione rimuove tutti gli spazi bianchi fuori dalle stringhe per rendere i dati il più piccoli possibile. Entrambe mantengono gli stessi valori.",
    },
    {
      question: "È sicuro incollare JSON in un formattatore online?",
      answer:
        "Con questo strumento, il JSON viene analizzato e formattato da JavaScript nel tuo browser e non viene inviato a un server né salvato, e non ci sono link condivisibili. Evita comunque di incollare segreti attivi su un computer condiviso o non affidabile.",
    },
    {
      question: "Come valido il JSON?",
      answer:
        "Incollalo e premi Formatta (leggibile) o Minifica. Un input valido mostra JSON valido; un input non valido mostra il messaggio di errore del parser con la posizione del problema. Questo controlla la sintassi JSON, non uno JSON Schema.",
    },
  ],
};
