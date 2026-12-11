import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "Ogni 5 minuti", "10:10, 10:15, 10:20 del 15 gen"],
  ["30 3 * * *", "Ogni giorno alle 03:30", "16, 17, 18 gen alle 03:30"],
  ["0 9 * * 1-5", "Giorni feriali alle 09:00", "ven 16 gen, lun 19 gen, mar 20 gen alle 09:00"],
  ["0 0 1 * *", "Mezzanotte del primo giorno di ogni mese", "1 feb, 1 mar, 1 apr alle 00:00"],
  ["0 */6 * * *", "Ogni 6 ore, allo scoccare dell'ora", "15 gen 12:00, 15 gen 18:00, 16 gen 00:00"],
  ["*/15 9-17 * * 1-5", "Ogni 15 minuti, dalle 09:00 alle 17:45, giorni feriali", "10:15, 10:30, 10:45 del 15 gen"],
  ["0 0 1,15 * *", "Mezzanotte del giorno 1 e del 15", "1 feb, 15 feb, 1 mar"],
  ["0 12 * * SUN", "La domenica a mezzogiorno", "18 gen, 25 gen, 1 feb alle 12:00"],
  ["0 0 L * *", "Mezzanotte dell'ultimo giorno del mese", "31 gen, 28 feb, 31 mar"],
  ["0 0 * * 5L", "Mezzanotte dell'ultimo venerdì del mese", "30 gen, 27 feb, 27 mar"],
  ["0 0 * * 1#1", "Mezzanotte del primo lunedì del mese", "2 feb, 2 mar, 6 apr"],
  ["@weekly", "La domenica a mezzanotte", "18 gen, 25 gen, 1 feb"],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Parser di espressioni cron",
  features: [
    "Descrizione di un'espressione cron in linguaggio semplice",
    "Da 1 a 20 prossime esecuzioni in ISO 8601 UTC",
    "Espressioni a 5 campi e a 6 campi (con i secondi)",
    "Intervalli, elenchi, passi, L, #, H e macro come @daily",
    "Preset con un clic per le pianificazioni più comuni",
  ],
  body: (
    <>
      <Section title="Analizza un'espressione cron">
        <P>
          Scrivi o incolla un&apos;espressione come <C>*/5 * * * *</C>, scegli quante esecuzioni
          future vuoi vedere (da 1 a 20) e premi <strong>Analizza espressione</strong>. Ottieni una
          descrizione della pianificazione in una riga e i prossimi orari di esecuzione come
          timestamp ISO 8601 in UTC, pronti da copiare. Un&apos;espressione non valida mostra invece
          l&apos;errore del parser, per esempio{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>.
        </P>
        <P>
          La pianificazione viene calcolata con la libreria open source{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> (versione 5.4) nel
          tuo browser, nel fuso orario locale del browser, e poi stampata in UTC. Lo strumento non
          invia l&apos;espressione a un server e non la salva. La descrizione copre minuti, ore,
          giorni, mesi e giorni della settimana; per le forme per cui non ha una frase (un valore
          dei secondi diverso da 0, <C>L</C>, <C>#</C> o entrambi i campi del giorno impostati)
          dice «Viene eseguito secondo la pianificazione», e a fare fede è l&apos;elenco delle
          esecuzioni. Per{" "}
          <ToolLink id="cron-generator" locale="it">costruire un&apos;espressione cron in modo visuale</ToolLink>
          , usa il generatore e poi incolla qui il risultato.
        </P>
      </Section>

      <Section title="Schema riassuntivo della sintassi cron">
        <P>
          Un&apos;espressione standard ha cinque campi separati da spazi. Se ne indichi sei, il
          primo sono i secondi.
        </P>
        <Table
          head={["Campo", "Valori ammessi", "Note"]}
          rows={[
            ["Secondo (facoltativo, solo con 6 campi)", "0-59", "Primo campo quando sono sei"],
            ["Minuto", "0-59", ""],
            ["Ora", "0-23", "Orologio a 24 ore"],
            ["Giorno del mese", "1-31", <>Anche <C>L</C></>],
            ["Mese", "1-12", <>Funzionano anche <C>JAN</C>-<C>DEC</C></>],
            ["Giorno della settimana", "0-7", <>0 e 7 sono la domenica; funzionano anche <C>SUN</C>-<C>SAT</C></>],
          ]}
        />
        <Table
          head={["Sintassi", "Significato", "Esempio"]}
          rows={[
            [<C key="c">*</C>, "Qualsiasi valore", <><C>* * * * *</C> ogni minuto</>],
            [<C key="c">?</C>, "Qualsiasi valore (alias di *)", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "Elenco", <><C>0 0 1,15 * *</C> il giorno 1 e il 15</>],
            [<C key="c">-</C>, "Intervallo", <><C>0 9 * * 1-5</C> da lunedì a venerdì</>],
            [<C key="c">/</C>, "Passo", <><C>*/5</C> un valore ogni 5; <C>5/15</C> significa 5, 20, 35, 50</>],
            [<C key="c">L</C>, "Ultimo", <><C>L</C> nel giorno del mese è l&apos;ultimo giorno; <C>5L</C> nel giorno della settimana è l&apos;ultimo venerdì</>],
            [<C key="c">#</C>, "N-esimo giorno della settimana del mese", <><C>1#1</C> primo lunedì, <C>2#3</C> terzo martedì</>],
            [<C key="c">H</C>, "Un valore scelto per te", <><C>H 3 * * *</C> viene eseguito una volta nell&apos;ora 3; qui il minuto è casuale a ogni analisi</>],
          ]}
        />
        <P>
          Macro: <C>@yearly</C> (uguale a <C>@annually</C>), <C>@monthly</C>, <C>@weekly</C>,{" "}
          <C>@daily</C>, <C>@hourly</C>, più <C>@minutely</C>, <C>@secondly</C>,{" "}
          <C>@weekdays</C> e <C>@weekends</C>. Devono essere in minuscolo. <C>@reboot</C>,{" "}
          <C>@midnight</C> e il <C>W</C> di Quartz (giorno feriale più vicino) non sono supportati e
          restituiscono un errore.
        </P>
      </Section>

      <Section title="Esempi cron comuni">
        <P>
          Le prossime tre esecuzioni di ogni espressione, contate dal 2026-01-15 10:07 UTC (un
          giovedì) con il fuso orario impostato su UTC. Fai clic su un preset nello strumento o
          incolla una riga qualsiasi per confrontarla con il tuo orologio.
        </P>
        <Table head={["Espressione", "Significato", "Prossime 3 esecuzioni (UTC)"]} rows={exampleRows} />
        <P>
          Una trappola: quando sono impostati sia il giorno del mese sia il giorno della settimana,
          cron esegue quando corrisponde <em>uno dei due</em>. <C>0 0 1-7 * 1</C> non è «il primo
          lunedì»; scatta ogni lunedì e in ciascuno dei giorni da 1 a 7 (19 gen, 26 gen, 1 feb, 2
          feb). Usa <C>0 0 * * 1#1</C> per il primo lunedì.
        </P>
      </Section>

      <Section title="5 campi, 6 campi (con i secondi) e Quartz">
        <List>
          <Item>
            <strong>Cron di Unix (5 campi)</strong>: minuto, ora, giorno del mese, mese, giorno
            della settimana. È ciò che usano i file crontab, e l&apos;unità più piccola è un minuto.
          </Item>
          <Item>
            <strong>6 campi con i secondi all&apos;inizio</strong>: usati da cron-parser e da
            diversi altri scheduler JavaScript. <C>0 30 9 * * *</C> corrisponde alle 09:30:00 di
            ogni giorno, e <C>*/10 * * * * *</C> viene eseguito ogni 10 secondi (10:07:10,
            10:07:20, 10:07:30).
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>{" "}
            (Java): 6 o 7 campi, con i secondi all&apos;inizio e un anno facoltativo alla fine. Uno
            dei due campi del giorno deve essere <C>?</C>, e il giorno della settimana va da 1 a 7
            con 1 come domenica.
          </Item>
        </List>
        <P>
          Questo parser usa la numerazione di Unix, quindi un&apos;espressione Quartz incollata può
          significare altro: in Quartz <C>0 0 12 ? * 2</C> è lunedì a mezzogiorno, ma qui il giorno
          2 è martedì. Un&apos;espressione a 7 campi con l&apos;anno viene rifiutata con «too many
          fields». Prima di copiare una pianificazione da un sistema all&apos;altro, verifica quale
          dialetto usa il sistema di destinazione.
        </P>
      </Section>

      <Section title="Fusi orari e ora legale">
        <P>
          Un demone cron valuta l&apos;espressione nel proprio fuso orario, che su molti server e
          scheduler in hosting è UTC. <C>0 9 * * *</C> su una macchina in UTC viene eseguito alle
          09:00 UTC, cioè alle 04:00 a New York in inverno. Questo strumento valuta
          l&apos;espressione nel fuso orario del tuo browser e stampa in UTC, quindi su un portatile
          impostato su Berlino a gennaio <C>0 9 * * *</C> elenca <C>08:00:00.000Z</C>. Se il tuo
          server gira in UTC, puoi leggere la parte delle ore dell&apos;output come l&apos;ora in
          cui il job verrà eseguito lì solo quando anche il tuo orologio è in UTC.
        </P>
        <P>
          L&apos;ora legale sposta le pianificazioni locali rispetto a UTC. Con il fuso orario
          impostato su <C>America/New_York</C>, <C>0 9 * * *</C> viene eseguito alle 14:00Z fino al
          7 marzo 2026 e alle 13:00Z dall&apos;8 marzo. Quella notte le 02:30 non esistono, e
          cron-parser esegue <C>30 2 * * *</C> alle 03:30 ora locale; il 1° novembre 2026, quando
          le 01:30 capitano due volte, esegue <C>30 1 * * *</C> una sola volta. Altre
          implementazioni di cron gestiscono queste ore in modo diverso, quindi tieni i job fuori
          dalla finestra tra le 01:00 e le 03:00 o pianificali in UTC. Per confrontare le
          esecuzioni con i log, puoi{" "}
          <ToolLink id="epoch-converter" locale="it">convertire gli orari di esecuzione in timestamp Unix</ToolLink>
          .
        </P>
      </Section>

      <Section title="Analizzare cron nel codice">
        <P>
          La stessa libreria funziona in Node.js. Passa <C>tz</C> per fissare il fuso orario e{" "}
          <C>currentDate</C> per iniziare a contare da un momento preciso:
        </P>
        <Pre label="JavaScript (npm install cron-parser)">{`
import { CronExpressionParser } from "cron-parser";

const interval = CronExpressionParser.parse("*/15 9-17 * * 1-5", {
  currentDate: "2026-01-15T10:07:00Z",
  tz: "UTC",
});

for (const date of interval.take(3)) {
  console.log(date.toDate().toISOString());
}
// 2026-01-15T10:15:00.000Z
// 2026-01-15T10:30:00.000Z
// 2026-01-15T10:45:00.000Z
`}</Pre>
        <P>
          In Python, <Ext href="https://pypi.org/project/croniter/">croniter</Ext> fa lo stesso
          lavoro:
        </P>
        <Pre label="Python (pip install croniter)">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          Un <C>try</C>/<C>catch</C> attorno a <C>CronExpressionParser.parse</C> fa anche da
          validatore: lancia un&apos;eccezione con valori fuori intervallo, caratteri sconosciuti e
          più di sei campi. Un&apos;introduzione al formato si trova su{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipedia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come si legge un'espressione cron?",
      answer:
        "Leggi i cinque campi da sinistra a destra: minuto, ora, giorno del mese, mese e giorno della settimana. Un asterisco significa qualsiasi valore, quindi 30 3 * * * è il minuto 30 dell'ora 3 di ogni giorno, cioè le 03:30 ogni giorno. Se i campi sono sei, il primo sono i secondi.",
    },
    {
      question: "Che cosa significa */5 in cron?",
      answer:
        "È un passo: un valore ogni cinque del campo, partendo dal più basso. Nel campo dei minuti */5 significa i minuti 0, 5, 10 e così via fino a 55, quindi il job viene eseguito ogni 5 minuti. Un valore di partenza cambia lo scostamento: 5/15 significa i minuti 5, 20, 35 e 50.",
    },
    {
      question: "Come vedo i prossimi orari di esecuzione di un cron job?",
      answer:
        "Incolla l'espressione nel parser qui sopra, scegli quante esecuzioni vuoi (fino a 20) e premi Analizza espressione. Lo strumento elenca le prossime esecuzioni come timestamp ISO 8601 in UTC, calcolate nel fuso orario del tuo browser. Nel codice, take() di cron-parser o get_next() di croniter restituiscono lo stesso elenco.",
    },
    {
      question: "Qual è la differenza tra cron a 5 campi e a 6 campi?",
      answer:
        "Un'espressione a 5 campi inizia dai minuti, quindi l'intervallo più breve è un minuto. Un'espressione a 6 campi aggiunge in testa un campo per i secondi, supportato da librerie come cron-parser: 0 30 9 * * * corrisponde alle 09:30:00 di ogni giorno. Anche Quartz mette i secondi per primi e ammette un settimo campo per l'anno.",
    },
    {
      question: "Cron usa UTC o l'ora locale?",
      answer:
        "Cron usa il fuso orario della macchina o del servizio che lo esegue, e molti server e scheduler in hosting usano UTC. Questo strumento valuta l'espressione nel fuso orario del tuo browser e stampa i risultati in UTC. Se un job scatta a un'ora inattesa, confronta il fuso orario del server con quello che avevi in mente.",
    },
    {
      question: "Che cosa significano L e # in cron?",
      answer:
        "L significa ultimo: L nel campo del giorno del mese è l'ultimo giorno del mese, e 5L nel campo del giorno della settimana è l'ultimo venerdì. # sceglie l'n-esimo giorno della settimana del mese, quindi 1#1 è il primo lunedì e 2#3 il terzo martedì. Sono entrambe estensioni che il classico crontab di Unix non accetta, ma cron-parser sì.",
    },
  ],
};
