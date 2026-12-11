import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "Ogni 15 minuti", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "al minuto 0, all'ora 9, nei giorni feriali 1-5", "0 9 * * 1-5"],
  ["0 */2 * * *", "al minuto 0, ogni 2 ore", "0 */2 * * *"],
  ["30 4 1,15 * *", "al minuto 30, all'ora 4, il giorno 1,15 del mese", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "al minuto 0, all'ora 12, nei mesi 1,7", "0 12 * 1,7 *"],
  ["5 4 * * sun", "al minuto 5, all'ora 4, di domenica", "5 4 * * 0"],
  ["@weekly", "al minuto 0, all'ora 0, di domenica", "0 0 * * 0"],
  ["@yearly", "al minuto 0, all'ora 0, il giorno 1 del mese, in gennaio", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "Viene eseguito secondo la pianificazione", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru: spiega una pianificazione crontab",
  features: [
    "Descrizione in linguaggio semplice di una pianificazione crontab a 5 campi",
    "Dettaglio dei campi con nomi e macro normalizzati in numeri",
    "Prossimi 5 orari di esecuzione in ISO 8601 UTC",
    "Macro standard: @yearly, @annually, @monthly, @weekly, @daily e @hourly",
    "Dodici espressioni comuni da caricare con un clic",
  ],
  body: (
    <>
      <Section title="Spiega una riga di crontab">
        <P>
          Scrivi i cinque campi di pianificazione di una riga di crontab in{" "}
          <strong>Espressione cron</strong> e premi <strong>Analizza espressione</strong> o Invio.
          Lascia fuori la parte del comando: <C>30 4 1,15 * *</C>, non{" "}
          <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>. Il risultato ha tre parti:
        </P>
        <List>
          <Item>una descrizione della pianificazione in una riga;</Item>
          <Item>
            il <strong>Dettaglio dei campi</strong>, che mostra ciascuno dei cinque campi sotto il
            suo nome (minuto, ora, giorno del mese, mese, giorno della settimana) dopo la
            normalizzazione, così come hanno effetto;
          </Item>
          <Item>
            i <strong>Prossimi 5 orari di esecuzione (UTC)</strong> come timestamp ISO 8601.
          </Item>
        </List>
        <P>
          L&apos;elenco <strong>Espressioni cron comuni</strong> carica con un clic una di dodici
          pianificazioni tipiche, ognuna etichettata con la sua descrizione. L&apos;analisi usa la
          libreria open source{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> nel tuo browser;
          nulla viene inviato a un server.
        </P>
      </Section>

      <Section title="I cinque campi di crontab">
        <Pre label="riga di crontab">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          Ogni campo accetta <C>*</C> per qualsiasi valore, un numero, un elenco (<C>1,15</C>), un
          intervallo (<C>1-5</C>) o un passo (<C>*/15</C>, <C>0-20/2</C>). I nomi dei mesi e dei
          giorni della settimana non distinguono tra maiuscole e minuscole. Il formato è descritto
          nella pagina di manuale{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext> e, per
          la base POSIX, nella specifica{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>
          , che non include nomi, passi né macro.
        </P>
      </Section>

      <Section title="Pianificazioni di esempio">
        <P>
          La descrizione e i campi normalizzati che lo strumento mostra per ogni espressione. I nomi
          diventano numeri, <C>7</C> diventa <C>0</C> per la domenica e le macro vengono espanse:
        </P>
        <Table
          caption="Esempi di crontab con la descrizione e il dettaglio dei campi dello strumento"
          head={["Espressione", "Descrizione", "Dettaglio dei campi"]}
          rows={exampleRows}
        />
        <P>
          Le descrizioni sono costruite con frasi brevi e coprono numeri semplici, elenchi,
          intervalli e passi <C>*/n</C>. Per le forme che restano fuori, come un intervallo con
          passo (<C>0-20/2</C>), <C>L</C>, <C>#</C> o una pianificazione che imposta entrambi i
          campi del giorno, lo strumento dice{" "}
          <C>Viene eseguito secondo la pianificazione</C> invece di tirare a indovinare, e il posto
          dove controllare è l&apos;elenco delle esecuzioni.
        </P>
      </Section>

      <Section title="Prossimi orari di esecuzione e fusi orari">
        <P>
          Le esecuzioni vengono calcolate nel fuso orario locale del tuo browser e stampate in UTC.
          Partendo dalle 10:07 UTC, <C>*/15 * * * *</C> elenca:
        </P>
        <Pre label="Prossimi 5 orari di esecuzione (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          Con le ore fisse il fuso conta. Il demone cron su un server usa il fuso orario del server
          (spesso UTC), quindi lì <C>0 9 * * *</C> viene eseguito alle 09:00. In un browser
          impostato su Berlino in inverno, lo strumento elenca la stessa espressione alle{" "}
          <C>08:00:00.000Z</C>, perché valuta le 09:00 ora di Berlino. Confronta gli orari UTC con
          l&apos;orologio del server, non con il tuo.
        </P>
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>Giorno del mese e giorno della settimana insieme</strong>: cron esegue quando
            corrisponde uno dei due campi. <C>0 0 1-7 * 1</C> scatta ogni lunedì e in ciascuno dei
            giorni da 1 a 7, non solo il primo lunedì, e lo strumento lo segnala sotto la
            descrizione. Un campo che copre tutti i giorni, come <C>1-31</C>, rende quindi la
            pianificazione giornaliera: <C>0 0 1-31 * 1</C> viene mostrato come <C>0 0 * * *</C>,{" "}
            <C>A mezzanotte ogni giorno</C>.
          </Item>
          <Item>
            <strong>Un campo del giorno che inizia con <C>*</C></strong> ribalta la regola. Vixie
            cron e cronie in quel caso eseguono solo nei giorni che corrispondono a entrambi i
            campi, quindi <C>0 0 */2 * 1</C> scatta di lunedì quando cade in un giorno dispari del
            mese (a gennaio 2026, il 5 e il 19), non ogni lunedì e ogni giorno dispari.
            L&apos;elenco delle esecuzioni segue questa regola, che cron-parser da solo non segue.
          </Item>
          <Item>
            <strong>Sei campi</strong>: crontab non ha un campo per i secondi, quindi{" "}
            <C>0 30 9 * * *</C> viene rifiutato con{" "}
            <C>
              Una pianificazione crontab ha esattamente 5 campi (minuto ora giorno-del-mese mese
              giorno-della-settimana) oppure è una macro come @daily.
            </C>{" "}
            Lo stesso messaggio compare per <C>@reboot</C>, che non ha una pianificazione da
            mostrare, e per le macro che cron non definisce, come <C>@midnight</C>.
          </Item>
          <Item>
            <strong>Valori fuori intervallo</strong>: <C>60 * * * *</C> dà{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>, e <C>0 0 * * 8</C> dà{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>.
          </Item>
          <Item>
            <strong>Caratteri non supportati</strong>: <C>a b c d e</C> dà{" "}
            <C>Invalid characters, got value: a</C>.
          </Item>
          <Item>
            <strong>Estensioni</strong>: lo strumento accetta anche le estensioni di cron-parser{" "}
            <C>L</C>, <C>#</C> e <C>?</C>. Vixie cron e cronie standard no, quindi prova queste
            pianificazioni sul sistema che le eseguirà.
          </Item>
          <Item>
            <strong>Segni di percentuale</strong>: nella parte del comando di una vera riga di
            crontab, un <C>%</C> non preceduto da escape avvia lo standard input, quindi{" "}
            <C>date +%F</C> va scritto come <C>date +\%F</C>.
          </Item>
        </List>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Per un massimo di 20 orari di esecuzione, espressioni a 6 campi con i secondi e il
          riferimento completo della sintassi, usa il{" "}
          <ToolLink id="cron-parser" locale="it">parser di espressioni cron</ToolLink>. Per
          costruire un&apos;espressione con i menu a tendina invece di scriverla, usa il{" "}
          <ToolLink id="cron-generator" locale="it">generatore cron</ToolLink>. Per confrontare un
          orario di esecuzione con un timestamp Unix nei tuoi log, usa il{" "}
          <ToolLink id="epoch-converter" locale="it">convertitore di epoch</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Che cosa significa */15 * * * * in crontab?",
      answer:
        "Esegue ogni 15 minuti: ai minuti 0, 15, 30 e 45 di ogni ora, ogni giorno. Il */15 nel campo dei minuti è un passo sull'intero intervallo 0-59.",
    },
    {
      question: "Come eseguo un cron job solo nei giorni feriali?",
      answer:
        "Metti 1-5 (o MON-FRI) nel campo del giorno della settimana. 0 9 * * 1-5 viene eseguito alle 09:00 dal lunedì al venerdì, e lo strumento lo descrive come al minuto 0, all'ora 9, nei giorni feriali 1-5.",
    },
    {
      question: "In cron la domenica è 0 o 7?",
      answer:
        "Entrambi. I giorni della settimana 0 e 7 sono la domenica, e lo strumento normalizza 7 in 0 nel dettaglio dei campi. Il lunedì è 1 e il sabato è 6.",
    },
    {
      question: "Perché lo strumento rifiuta la mia espressione a 6 campi?",
      answer:
        "Una riga di crontab ha esattamente cinque campi di pianificazione, a partire dal minuto. Un sesto campo per i secondi è una funzione di alcune librerie e scheduler, non di cron. Per le espressioni a 6 campi usa il Parser di espressioni CRON di questo sito.",
    },
    {
      question: "Quale fuso orario usa cron?",
      answer:
        "Il fuso orario della macchina o del servizio che esegue il demone cron, che su molti server è UTC. Questo strumento valuta la pianificazione nel fuso orario del tuo browser ed elenca le esecuzioni in UTC, quindi controlla il fuso del server prima di fare affidamento su un'ora fissa.",
    },
  ],
};
