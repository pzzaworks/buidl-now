import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Visualizzatore di diff: confronta due testi riga per riga",
  features: [
    "Diff riga per riga con i numeri di riga di entrambe le versioni",
    "Diff parola per parola con evidenziazione in linea",
    "Contatori di aggiunte, eliminazioni e righe invariate",
    "Inverti il testo originale e quello modificato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Confronta due versioni di un testo">
        <P>
          Incolla la versione vecchia in <strong>Testo originale</strong> e quella nuova in{" "}
          <strong>Testo modificato</strong>. In <strong>Modalità differenze</strong>, lascia{" "}
          <strong>Riga per riga</strong> (l&apos;impostazione predefinita) o scegli{" "}
          <strong>Parola per parola</strong>, poi premi <strong>Confronta</strong>.{" "}
          <strong>Inverti</strong> scambia i due input e <strong>Reimposta</strong> cancella tutto.
          Una volta che c&apos;è un risultato sullo schermo, <strong>Inverti</strong> e i pulsanti
          della modalità lo ricalcolano subito, così corrisponde sempre agli input e alla modalità
          selezionata.
        </P>
        <P>
          Il risultato ha due parti. <strong>Statistiche</strong> conta aggiunte, eliminazioni ed
          elementi invariati (righe in modalità riga, parole in modalità parola).{" "}
          <strong>Differenze</strong> mostra la vista unificata: il contenuto aggiunto in verde,
          quello rimosso in rosso, il resto così com&apos;è.
        </P>
        <P>
          In modalità riga ogni riga ha quattro colonne: il numero di riga nell&apos;originale, il
          numero di riga nel testo modificato, un indicatore <C>+</C> o <C>-</C> e la riga stessa.
          Ecco un piccolo file di configurazione in cui è cambiato un valore ed è stata aggiunta una
          riga in fondo:
        </P>
        <Table
          caption="Diff per righe di due file di configurazione"
          head={["Originale", "Modificato", "", "Riga"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          Le statistiche per questa coppia indicano <strong>Aggiunte: 2</strong>,{" "}
          <strong>Eliminazioni: 1</strong>, <strong>Invariate: 2</strong>.
        </P>
      </Section>

      <Section title="Come viene calcolato il diff">
        <P>
          Lo strumento trova la{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            sottosequenza comune più lunga
          </Ext>{" "}
          (LCS) dei due input: l&apos;insieme più grande di righe (o token) che compaiono in
          entrambi, nello stesso ordine. Tutto ciò che nell&apos;originale non ne fa parte è
          un&apos;eliminazione, tutto ciò che nel testo modificato non ne fa parte è
          un&apos;aggiunta. È la stessa idea alla base del classico{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext> di
          Unix.
        </P>
        <P>Alcune conseguenze utili da sapere quando leggi l&apos;output:</P>
        <List>
          <Item>
            Non esiste un tipo «riga modificata». Una riga che è cambiata compare come una riga
            rimossa seguita da una riga aggiunta, come con <C>port=8080</C> e <C>port=9090</C> qui
            sopra.
          </Item>
          <Item>
            Le righe vengono confrontate come stringhe esatte. Maiuscole e minuscole,
            indentazione e spazi finali contano tutti, quindi <C>x</C> e <C>x</C> seguito da due
            spazi danno un&apos;eliminazione e un&apos;aggiunta.
          </Item>
          <Item>
            La tabella LCS ha una cella per ogni coppia di righe, quindi il lavoro cresce con il
            prodotto dei due numeri di righe. File di qualche migliaio di righe vanno bene; file
            molto grandi rallentano la pagina.
          </Item>
        </List>
      </Section>

      <Section title="Riga per riga o parola per parola">
        <P>
          <strong>Riga per riga</strong> è adatto a codice, file di configurazione, CSV e
          qualsiasi altra cosa in cui l&apos;unità di modifica è la riga. Ottieni i numeri di riga
          per entrambi i lati, il che rende facile trovare una modifica nel tuo editor.
        </P>
        <P>
          <strong>Parola per parola</strong> divide entrambi i testi in corrispondenza delle
          sequenze di spazi e confronta i token risultanti, quindi è adatto a testi in prosa,
          messaggi di commit e singole righe lunghe. Il risultato è un unico blocco di testo: le
          parole rimosse in rosso e barrate, quelle aggiunte in verde. Confrontando{" "}
          <C>the quick brown fox</C> con <C>the quick red fox</C>, <C>brown</C> viene segnato come
          rimosso e <C>red</C> come aggiunto.
        </P>
        <P>
          Le statistiche contano solo le parole. Quell&apos;esempio riporta{" "}
          <strong>Aggiunte: 1</strong>, <strong>Eliminazioni: 1</strong> e{" "}
          <strong>Invariate: 3</strong>: <C>the</C>, <C>quick</C> e <C>fox</C>. Gli spazi tra le
          parole vengono comunque confrontati e mantenuti nell&apos;output, quindi una modifica
          della sola spaziatura viene evidenziata ma non aggiunge nulla ai contatori: <C>a</C> e{" "}
          <C>b</C> separati da uno spazio contro le stesse parole separate da due spazi riportano 0
          aggiunte, 0 eliminazioni e 2 invariate. La modalità parola non mostra i numeri di riga.
          Per le differenze a livello di carattere, come una lettera sbagliata in un hash o in un
          ID, usa il <ToolLink id="text-comparer" locale="it">Comparatore di testi</ToolLink> nella
          sua modalità a caratteri.
        </P>
      </Section>

      <Section title="Casi limite e sorprese">
        <List>
          <Item>
            <strong>A capo finale.</strong> L&apos;input viene diviso in corrispondenza degli a
            capo, quindi un testo che termina con un a capo ha un&apos;ultima riga vuota in più.
            Confrontando <C>a</C>, <C>b</C> più un a capo finale con le stesse due righe senza, si
            ottiene un&apos;eliminazione: una riga 3 vuota.
          </Item>
          <Item>
            <strong>Un lato vuoto.</strong> Un riquadro vuoto non ha righe. Con un originale vuoto e{" "}
            <C>hello</C> come testo modificato ottieni una sola aggiunta e nient&apos;altro.
          </Item>
          <Item>
            <strong>Fine riga.</strong> I browser normalizzano gli a capo di una casella di testo in
            LF, quindi un file con fine riga Windows CRLF e lo stesso file con fine riga Unix LF
            risultano identici. Per controllare i fine riga, usa <C>git diff</C> o <C>file</C> da
            riga di comando.
          </Item>
          <Item>
            <strong>Modifiche dopo un confronto.</strong> Scrivere in uno dei due riquadri non
            aggiorna il risultato; premi di nuovo <strong>Confronta</strong>.{" "}
            <strong>Inverti</strong> e i pulsanti della modalità invece lo aggiornano: invertire{" "}
            <C>a</C> contro <C>a</C>, <C>b</C> trasforma un&apos;aggiunta in un&apos;eliminazione.
          </Item>
          <Item>
            <strong>Rumore dovuto alla formattazione.</strong> Un JSON riformattato o righe
            riordinate compaiono come grandi modifiche. Prima formatta entrambi i lati allo stesso
            modo con il <ToolLink id="json-formatter" locale="it">formattatore JSON</ToolLink>,
            elimina gli spazi superflui con{" "}
            <ToolLink id="whitespace-remover" locale="it">Rimozione degli spazi bianchi</ToolLink>,
            oppure ordina entrambi gli elenchi con l&apos;
            <ToolLink id="line-sorter" locale="it">Ordinatore di righe</ToolLink> quando
            l&apos;ordine non conta.
          </Item>
        </List>
      </Section>

      <Section title="Lo stesso diff da riga di comando">
        <P>
          La vista per righe contiene le stesse informazioni di un{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            diff unificato
          </Ext>
          . Per l&apos;esempio di configurazione qui sopra, <C>diff -u a.conf b.conf</C> stampa
          questo hunk dopo le due righe di intestazione dei file:
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git può confrontare due file qualsiasi, tracciati o no, con <C>--no-index</C>, e{" "}
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> fornisce la vista per
          parole in un terminale:
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="Privacy e strumenti correlati">
        <P>
          Il confronto avviene interamente nel tuo browser. I testi che incolli non vengono
          caricati né salvati, quindi puoi confrontare file di configurazione privati o bozze non
          pubblicate.
        </P>
        <P>
          Per confrontare due elenchi come insiemi (elementi solo in A, solo in B o in entrambi),
          usa il <ToolLink id="list-comparer" locale="it">Comparatore di elenchi</ToolLink>. Per gli
          smart contract distribuiti, il{" "}
          <ToolLink id="bytecode-differ" locale="it">Comparatore di bytecode</ToolLink> confronta il
          codice compilato.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come confronto due testi e vedo che cosa è cambiato?",
      answer:
        "Incolla la versione vecchia in Testo originale e quella nuova in Testo modificato, scegli Riga per riga o Parola per parola e premi Confronta. Le righe o parole rimosse sono mostrate in rosso, quelle aggiunte in verde, e il riquadro Statistiche conta aggiunte, eliminazioni ed elementi invariati.",
    },
    {
      question: "Perché una riga modificata compare come un'eliminazione e un'aggiunta?",
      answer:
        "Il diff è costruito dalla sottosequenza comune più lunga dei due testi, e due righe o corrispondono esattamente o no. Una riga cambiata non è presente in entrambi i testi, quindi viene elencata come rimossa dall'originale e aggiunta nel testo modificato.",
    },
    {
      question: "Meglio la modalità riga o la modalità parola?",
      answer:
        "Usa Riga per riga per codice, file di configurazione e dati, quando vuoi i numeri di riga di entrambe le versioni. Usa Parola per parola per testi in prosa o singole righe lunghe, dove la modifica di una sola parola segnerebbe altrimenti come diversa l'intera riga.",
    },
    {
      question: "Perché il diff mostra una riga vuota come rimossa?",
      answer:
        "Il testo viene diviso in corrispondenza degli a capo, quindi un testo che termina con un a capo ha un'ultima riga vuota che l'altra versione potrebbe non avere. Rimuovi l'a capo finale da uno dei due lati, oppure ignora quella riga.",
    },
    {
      question: "Il mio testo viene inviato a un server?",
      answer:
        "No. Il diff viene calcolato nel tuo browser e i testi non vengono caricati né salvati.",
    },
  ],
};
