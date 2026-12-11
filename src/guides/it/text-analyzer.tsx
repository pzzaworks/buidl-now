import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Analizzatore di testo: conteggio di parole e caratteri e tempo di lettura",
  features: [
    "Conteggio dei caratteri con e senza spazi",
    "Conteggio di righe e paragrafi",
    "Conteggio delle parole totali e univoche",
    "Lunghezza media delle parole e lunghezza media delle frasi",
    "Rapporto type/token (varietà del vocabolario)",
    "Conta le parole in qualsiasi lingua, comprese le lettere accentate e i testi senza spazi",
    "Parola più lunga e più corta",
    "Tempo di lettura a 200 parole al minuto",
    "Le 15 lettere e cifre più frequenti",
    "Si aggiorna mentre scrivi, nel tuo browser",
  ],
  body: (
    <>
      <Section title="Analizza un testo">
        <P>
          Scrivi o incolla nel campo <strong>Inserisci il testo da analizzare</strong>. Le
          statistiche compaiono sotto il riquadro appena c&apos;è del testo e si aggiornano a ogni
          tasto premuto; non c&apos;è nessun pulsante da premere. Sono raggruppate in tre blocchi:
        </P>
        <List>
          <Item>
            <strong>Conteggi di base</strong>: Caratteri, Caratteri (senza spazi), Righe e
            Paragrafi.
          </Item>
          <Item>
            <strong>Statistiche sulle parole</strong>: Parole totali, Parole univoche, Lunghezza
            media delle parole, Rapporto type/token, Parola più lunga, Parola più corta, Lunghezza
            media delle frasi e Tempo di lettura.
          </Item>
          <Item>
            <strong>Distribuzione della frequenza dei caratteri</strong>: le 15 lettere e cifre più
            comuni, ciascuna con una barra, il suo conteggio e la sua quota sul totale di lettere e
            cifre.
          </Item>
        </List>
        <P>Ecco cosa riporta lo strumento per un breve testo di due paragrafi:</P>
        <Pre label="Inserisci il testo da analizzare">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="Statistiche del testo di esempio"
          head={["Metrica", "Valore"]}
          rows={[
            ["Caratteri", "81"],
            ["Caratteri (senza spazi)", "66"],
            ["Righe", "3"],
            ["Paragrafi", "2"],
            ["Parole totali", "15"],
            ["Parole univoche", "12"],
            ["Lunghezza media delle parole", "4.20"],
            ["Rapporto type/token", "80.0%"],
            ["Parola più lunga", "paragraph (9 caratteri)"],
            ["Parola più corta", "a (1 carattere)"],
            ["Lunghezza media delle frasi", "5.0 parole"],
            ["Tempo di lettura", "1 minuto"],
            ["Lettere più frequenti", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="Come viene calcolato ogni numero">
        <Table
          caption="Regole di conteggio"
          head={["Metrica", "Regola"]}
          rows={[
            ["Caratteri", "Ogni carattere così come lo vedi, compresi spazi e a capo; un'emoji conta come 1"],
            ["Caratteri (senza spazi)", "I caratteri meno spazi, tabulazioni e a capo"],
            ["Righe", "Gli a capo più uno, quindi un a capo finale aggiunge una riga vuota"],
            ["Paragrafi", "Blocchi separati da almeno una riga vuota"],
            ["Parole", "Segmentazione Unicode delle parole: lettere e cifre in qualsiasi sistema di scrittura, con apostrofi, trattini e punti decimali mantenuti all'interno della parola"],
            ["Parole univoche", "Parole distinte, senza distinzione tra maiuscole e minuscole: The e the sono una sola parola"],
            ["Frasi", "Segmentazione Unicode delle frasi, quindi 3.14, e.g. e titoli come Mr. e Dr. non chiudono una frase"],
            ["Tempo di lettura", "Parole totali divise per 200, arrotondate per eccesso ai minuti interi"],
            ["Frequenza dei caratteri", "Lettere e cifre in qualsiasi sistema di scrittura, senza distinzione tra maiuscole e minuscole, prime 15"],
          ]}
        />
        <P>
          Il <strong>Rapporto type/token</strong> è il numero di parole univoche (type) diviso per
          il numero totale di parole (token), espresso in percentuale. È una misura semplice della{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">diversità lessicale</Ext>, e
          non è la stessa cosa della{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">densità lessicale</Ext>, che
          conta le parole piene (sostantivi, verbi, aggettivi) rispetto a tutte le parole. Il
          rapporto scende man mano che un testo si allunga, perché le parole comuni si ripetono: 201
          copie della stessa parola danno 0,5%. Confrontalo solo tra testi di lunghezza simile.
        </P>
      </Section>

      <Section title="Parole, frasi e caratteri in qualsiasi lingua">
        <P>
          Parole e frasi vengono individuate con le regole di{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">segmentazione del testo Unicode</Ext>{" "}
          che i browser usano per la selezione delle parole e l&apos;andata a capo, tramite{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          . Anche i caratteri vengono contati allo stesso modo, come i caratteri che vede chi legge.
          Alcuni esempi:
        </P>
        <Table
          caption="Come vengono contati gli input più comuni"
          head={["Input", "Risultato", "Perché"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "Parole totali 2, Parola più lunga e-mail", "Apostrofi e trattini all'interno di una parola la mantengono intera"],
            [<C key="i">café</C>, "Parole totali 1, Parola più lunga café (4 caratteri)", "Le lettere accentate sono lettere, sia digitate precomposte sia con un accento combinante"],
            [<C key="i">Привет мир</C>, "Parole totali 2, Tempo di lettura 1 minuto", "Conta qualsiasi sistema di scrittura"],
            [<C key="i">你好世界，我是学生</C>, "Parole totali 4", "Cinese, giapponese e thailandese vengono divisi in parole anche senza spazi"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "Parole totali 5, Lunghezza media delle frasi 5.0 parole", "Un punto decimale o un'abbreviazione non chiudono una frase"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "Parole totali 7, Lunghezza media delle frasi 3.5 parole", "Titoli come Mr. e Dr. non chiudono una frase"],
            [<C key="i">😀 👍🏽</C>, "Caratteri 3, Caratteri (senza spazi) 2", "Un'emoji, anche con un tono della pelle, è un solo carattere"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "Righe 3", "L'a capo finale apre una terza riga"],
          ]}
        />
        <P>
          Poiché i caratteri vengono contati come appaiono sullo schermo, i numeri possono essere
          più bassi della{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>{" "}
          di JavaScript o di un limite HTML <C>maxlength</C>, che contano unità di codice UTF-16,
          dove un&apos;emoji ne occupa 2 o più. Il rilevamento delle frasi conosce le abbreviazioni
          inglesi più comuni; un&apos;abbreviazione insolita seguita da una lettera maiuscola può
          comunque iniziare una nuova frase.
        </P>
      </Section>

      <Section title="Tempo di lettura">
        <P>
          Il tempo di lettura presuppone 200 parole al minuto e arrotonda sempre per eccesso,
          quindi da 1 a 200 parole viene mostrato <strong>1 minuto</strong> e con 201 parole{" "}
          <strong>2 minuti</strong>. Un testo senza parole conteggiabili mostra{" "}
          <strong>0 minuti</strong>. I lettori adulti di testi in inglese di solito leggono la
          saggistica un po&apos; più velocemente di 200 parole al minuto, quindi considera il dato
          una stima prudente per un articolo di blog o un README, non una misurazione.
        </P>
      </Section>

      <Section title="Strumenti di testo correlati">
        <List>
          <Item>
            Per una tabella completa di quante volte compare ogni parola, usa il{" "}
            <ToolLink id="word-frequency" locale="it">contatore di frequenza delle parole</ToolLink>.
          </Item>
          <Item>
            Per tagliare un testo a un limite di caratteri, usa il{" "}
            <ToolLink id="string-truncator" locale="it">troncatore di stringhe</ToolLink>.
          </Item>
          <Item>
            Per ordinare una lista o rimuoverne i duplicati, usa l&apos;
            <ToolLink id="line-sorter" locale="it">ordinatore di righe</ToolLink>.
          </Item>
          <Item>
            Per riempire un layout con testo di esempio di lunghezza nota, usa il{" "}
            <ToolLink id="lorem-ipsum" locale="it">generatore di Lorem Ipsum</ToolLink>.
          </Item>
          <Item>
            Per confrontare due bozze, usa il{" "}
            <ToolLink id="text-comparer" locale="it">comparatore di testi</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          Tutto il conteggio avviene nel tuo browser mentre scrivi. Lo strumento non fa nessuna
          richiesta di rete con il tuo testo e non lo memorizza, quindi bozze, contratti e
          documenti interni restano sul tuo dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come conto le parole e i caratteri di un testo?",
      answer:
        "Incolla il testo in Inserisci il testo da analizzare. Caratteri, Caratteri (senza spazi), Righe, Paragrafi e Parole totali compaiono subito sotto il riquadro e si aggiornano mentre modifichi.",
    },
    {
      question: "Come viene calcolato il tempo di lettura?",
      answer:
        "Il numero totale di parole viene diviso per 200 parole al minuto e arrotondato per eccesso al minuto intero, quindi qualsiasi testo da 1 a 200 parole si legge in 1 minuto.",
    },
    {
      question: "Che cos'è il rapporto type/token?",
      answer:
        "È il numero di parole univoche diviso per il numero totale di parole, mostrato in percentuale: una misura della varietà del vocabolario. Diminuisce man mano che un testo si allunga, quindi confrontalo solo tra testi di lunghezza simile.",
    },
    {
      question: "Perché il mio conteggio delle parole è diverso da quello del mio programma di videoscrittura?",
      answer:
        "Questo strumento usa la segmentazione Unicode delle parole invece di dividere sugli spazi, quindi punteggiatura, trattini e simboli isolati non sono parole, mentre don't ed e-mail contano come una parola ciascuna. Il testo cinese e giapponese viene diviso in parole del dizionario, mentre alcuni programmi di videoscrittura contano ogni carattere come una parola.",
    },
    {
      question: "Come vengono contate le emoji?",
      answer:
        "Come un carattere ciascuna. Lo strumento conta i caratteri che vedi (cluster di grafemi), quindi un'emoji, una bandiera o un'emoji con un tono della pelle conta una volta sola, anche se la String length di JavaScript la conta come due o più.",
    },
  ],
};
