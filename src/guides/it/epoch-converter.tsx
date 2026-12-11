import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Convertitore epoch: da timestamp Unix a data e viceversa",
  features: [
    "Tempo epoch Unix attuale in tempo reale",
    "Da timestamp Unix a data ISO 8601 (UTC)",
    "Da data a timestamp Unix",
    "Rilevamento automatico di secondi, millisecondi, microsecondi e nanosecondi",
    "Conversione in blocco, un timestamp per riga",
    "Da secondi a giorni, ore, minuti e secondi",
  ],
  body: (
    <>
      <Section title="Converti un timestamp Unix">
        <P>
          Il riquadro in alto mostra il tempo epoch Unix attuale in secondi, aggiornato ogni
          secondo, con lo stesso istante come data UTC sotto. Più in basso ci sono quattro
          pannelli:
        </P>
        <List>
          <Item>
            <strong>Timestamp e data.</strong> Scrivi o incolla un timestamp e la data ISO 8601
            compare mentre scrivi, con l&apos;unità rilevata (<C>s</C>, <C>ms</C>, <C>µs</C> o{" "}
            <C>ns</C>) mostrata accanto al campo. Funziona anche al contrario: scrivi una data nel
            secondo campo e compare il timestamp in secondi. Premendo{" "}
            <strong>Da timestamp a data leggibile</strong> con il campo vuoto viene caricato il
            secondo attuale.
          </Item>
          <Item>
            <strong>Inserimento manuale della data.</strong> Compila anno, mese e giorno, e
            facoltativamente ora, minuto e secondo, per ottenere il timestamp in secondi. Questi
            campi vengono letti nel fuso orario locale del tuo browser.
          </Item>
          <Item>
            <strong>Conversione in blocco.</strong> Incolla molti timestamp, uno per riga, e
            convertili tutti in una volta.
          </Item>
          <Item>
            <strong>Da secondi a giorni, ore, minuti.</strong> Scompone una durata nelle sue parti:{" "}
            <C>90061</C> diventa <C>1 giorno, 1 ora, 1 minuto, 1 secondo</C>.
          </Item>
        </List>
        <P>
          Tutto viene calcolato nel tuo browser; lo strumento non invia né salva i tuoi timestamp.
        </P>
      </Section>

      <Section title="Secondi o millisecondi?">
        <P>
          Un timestamp Unix conta il tempo trascorso dal 1970-01-01T00:00:00Z, ma i sistemi lo
          contano in unità diverse: gli strumenti Unix e la maggior parte delle API usano i
          secondi, JavaScript usa i millisecondi, e alcuni database, sistemi di tracing e log ad
          alta risoluzione usano microsecondi o nanosecondi. Il convertitore sceglie l&apos;unità
          in base alla grandezza del numero:
        </P>
        <Table
          caption="Unità dei timestamp e come vengono rilevate"
          head={["Unità", "Cifre oggi", "Letto in questa unità quando il valore è", "2024-01-01T00:00:00Z"]}
          rows={[
            ["Secondi (s)", "10", "sotto 10^11", <C key="e">1704067200</C>],
            ["Millisecondi (ms)", "13", "da 10^11 a 10^14", <C key="e">1704067200000</C>],
            ["Microsecondi (µs)", "16", "da 10^14 a 10^17", <C key="e">1704067200000000</C>],
            ["Nanosecondi (ns)", "19", "10^17 e oltre", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          Confrontare le grandezze invece di contare le cifre gestisce correttamente i valori brevi
          e negativi. <C>946684800</C> ha solo 9 cifre ma viene letto come secondi e dà{" "}
          <C>2000-01-01T00:00:00.000Z</C>, <C>0</C> è l&apos;epoch stessa, e <C>-86400</C> è un
          giorno prima, <C>1969-12-31T00:00:00.000Z</C>. È accettata anche una parte decimale,
          quindi un valore di <C>time.time()</C> di Python come <C>1700000000.123</C> diventa{" "}
          <C>2023-11-14T22:13:20.123Z</C>.
        </P>
        <P>
          Due limiti da conoscere. L&apos;output ha una precisione al millisecondo, quindi le cifre
          in più di microsecondi e nanosecondi vengono scartate: <C>1704067200123456789</C> appare
          come <C>2024-01-01T00:00:00.123Z</C>. E gli intervalli si sovrappongono solo ai bordi: un
          timestamp in millisecondi anteriore al 1973-03-03 (sotto 10^11) viene letto come
          secondi, e un valore in secondi successivo all&apos;anno 5138 verrebbe letto come
          millisecondi.
        </P>
      </Section>

      <Section title="Ottieni l'epoch attuale nel tuo linguaggio">
        <P>
          Ogni riga indica se restituisce secondi o millisecondi; confonderli è il bug più comune
          con i timestamp.
        </P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC, ISO 8601 e fusi orari">
        <P>
          Un timestamp Unix non ha fuso orario: indica un singolo istante, lo stesso ovunque. Il
          convertitore stampa quell&apos;istante in formato ISO 8601 in UTC, per esempio{" "}
          <C>2024-01-01T00:00:00.000Z</C>. La <C>Z</C> finale significa UTC (scostamento zero). Per
          leggerlo nell&apos;ora locale, aggiungi il tuo scostamento: lo stesso istante corrisponde
          alle 09:00 del 1° gennaio a Tokyo (UTC+9) e alle 19:00 del 31 dicembre a New York
          (UTC-5). Il tempo Unix ignora anche i secondi intercalari, quindi ogni giorno dura
          esattamente 86,400 secondi.
        </P>
        <SubSection title="Come vengono lette le date che scrivi">
          <List>
            <Item>
              Con <C>Z</C> o uno scostamento, la data è esatta: <C>2024-01-01T03:00:00+03:00</C>{" "}
              dà <C>1704067200</C>.
            </Item>
            <Item>
              Una data da sola, come <C>2024-01-01</C>, corrisponde alla mezzanotte UTC e dà anche
              lei <C>1704067200</C>.
            </Item>
            <Item>
              Una data con ora senza scostamento, come <C>2024-01-01T00:00:00</C>, e i campi di
              Inserimento manuale della data usano il fuso orario locale del tuo browser. Aggiungi{" "}
              <C>Z</C> quando intendi UTC.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Converti timestamp in blocco">
        <P>
          Copia una colonna di timestamp da un log, un CSV o il risultato di un database,
          incollala in Conversione in blocco e premi il pulsante. Ogni riga viene convertita per
          conto suo, con il proprio rilevamento dell&apos;unità, quindi secondi e millisecondi
          possono essere mescolati. Le righe vuote vengono saltate e tutto ciò che non è un
          timestamp viene segnato come Non valido:
        </P>
        <Pre label="Timestamp (uno per riga)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="Risultati">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → Non valido`}</Pre>
        <P>
          Il risultato ha un pulsante di copia, così puoi incollare la colonna convertita nei tuoi
          appunti o nel tuo ticket.
        </P>
      </Section>

      <Section title="Il problema dell'anno 2038">
        <P>
          Molti sistemi più vecchi memorizzano il tempo Unix come intero con segno a 32 bit di
          secondi. Il suo valore massimo è 2<sup>31</sup> - 1 = <C>2147483647</C>, cioè{" "}
          <C>2038-01-19T03:14:07.000Z</C>. Un secondo dopo il contatore torna a{" "}
          <C>-2147483648</C>, che quei sistemi leggono come <C>1901-12-13T20:45:52.000Z</C>.
        </P>
        <P>
          La soluzione è un valore temporale a 64 bit, che i sistemi operativi e i linguaggi
          moderni a 64 bit usano già. Il rischio sta nei vecchi dispositivi a 32 bit, nei formati
          di file, nei protocolli e nelle colonne dei database: il tipo <C>TIMESTAMP</C> di MySQL,
          per esempio, si ferma al 2038-01-19 03:14:07 UTC. I campi a 32 bit senza segno durano
          di più, fino a <C>4294967295</C> = <C>2106-02-07T06:28:15.000Z</C>. Le date JavaScript
          non sono interessate: contano i millisecondi in un float a 64 bit e arrivano ben oltre
          entrambe le date.
        </P>
      </Section>

      <Section title="Timestamp della blockchain">
        <P>
          Ethereum e le altre chain EVM usano lo stesso orologio. In Solidity,{" "}
          <C>block.timestamp</C> è l&apos;ora del blocco in secondi Unix come <C>uint256</C>,
          quindi puoi incollarlo direttamente nel convertitore. Dal Merge, gli slot di Ethereum
          distano 12 secondi l&apos;uno dall&apos;altro, quindi l&apos;intervallo tra due blocchi
          della mainnet è sempre un multiplo di 12 secondi. Ricorda che il timestamp appartiene al
          blocco, non al momento in cui è stata inviata una transazione.
        </P>
        <P>
          Per passare da un&apos;altezza di blocco al suo orario, usa{" "}
          <ToolLink id="block-timestamp-converter" locale="it">da numero di blocco a timestamp</ToolLink>.
          Per un&apos;introduzione all&apos;epoch in sé, vedi{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">il tempo Unix su Wikipedia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual è il tempo epoch Unix attuale?",
      answer:
        "È il numero di secondi trascorsi dal 1970-01-01T00:00:00Z, e il riquadro in cima a questa pagina lo mostra in tempo reale, aggiornandolo ogni secondo. Nel codice, Math.floor(Date.now() / 1000) in JavaScript o int(time.time()) in Python restituiscono lo stesso valore.",
    },
    {
      question: "Perché il mio timestamp ha 13 cifre?",
      answer:
        "È in millisecondi, l'unità usata da Date.now() di JavaScript. Dividilo per 1000 per avere i secondi, oppure incollalo così com'è: il convertitore rileva automaticamente i millisecondi, così come i microsecondi a 16 cifre e i nanosecondi a 19 cifre.",
    },
    {
      question: "Come converto un tempo epoch in una data?",
      answer:
        "Incolla il timestamp nel campo Timestamp Unix e la data ISO 8601 in UTC compare mentre scrivi. Per esempio, 1704067200 diventa 2024-01-01T00:00:00.000Z.",
    },
    {
      question: "Un timestamp Unix è in UTC?",
      answer:
        "Un timestamp Unix non ha un fuso orario proprio: conta i secondi dalla mezzanotte UTC del 1° gennaio 1970, quindi lo stesso numero indica lo stesso istante ovunque. Questo convertitore lo mostra come data UTC che termina con Z.",
    },
    {
      question: "Che cosa succede nel 2038?",
      answer:
        "Alle 2038-01-19T03:14:07Z, il tempo Unix supera 2147483647, il più grande intero con segno a 32 bit. I sistemi che memorizzano ancora il tempo in 32 bit tornano a un valore negativo che si legge come dicembre 1901; i sistemi a 64 bit non sono interessati.",
    },
    {
      question: "Come ottengo il timestamp attuale in JavaScript o Python?",
      answer:
        "In JavaScript, Date.now() restituisce millisecondi e Math.floor(Date.now() / 1000) restituisce secondi. In Python, int(time.time()) restituisce secondi e time.time_ns() restituisce nanosecondi.",
    },
  ],
};
