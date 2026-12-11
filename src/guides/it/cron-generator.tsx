import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di espressioni cron",
  features: [
    "Costruisci un'espressione cron a 5 campi con i menu a tendina",
    "Sei preset con un clic per le pianificazioni più comuni",
    "Valori con passo per minuti e ore, insiemi di giorni feriali e fine settimana",
    "Descrizione dell'espressione in linguaggio semplice",
    "Copia l'espressione con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Costruisci un'espressione cron con i menu a tendina">
        <P>
          Scegli un valore in ciascuno dei cinque menu a tendina, <strong>Minuto</strong>,{" "}
          <strong>Ora</strong>, <strong>Giorno del mese</strong>, <strong>Mese</strong> e{" "}
          <strong>Giorno della settimana</strong>, e il campo <strong>Espressione cron</strong> si
          aggiorna man mano, con un pulsante di copia accanto. Sotto, il riquadro{" "}
          <strong>Descrizione leggibile</strong> rilegge l&apos;espressione in linguaggio semplice,
          così puoi verificare di aver costruito ciò che intendevi. Ogni campo parte da{" "}
          <strong>Ogni (*)</strong>, che dà <C>* * * * *</C>, «Ogni minuto», e{" "}
          <strong>Ripristina i valori predefiniti</strong> ti riporta lì.
        </P>
        <P>
          La riga <strong>Preset rapidi</strong> compila tutti e cinque i campi in un colpo solo:
          Ogni minuto, Ogni ora, Ogni giorno a mezzanotte, Ogni giorno a mezzogiorno, Ogni lunedì
          alle 9 e Ogni giorno feriale alle 9. Un preset è un punto di partenza; puoi cambiare
          qualsiasi menu a tendina dopo. Per esempio, Ogni giorno feriale alle 9 imposta{" "}
          <C>0 9 * * 1-5</C>, descritto come «Al minuto 0, alle 9:00, nei giorni feriali».
        </P>
      </Section>

      <Section title="Che cosa offre ogni menu a tendina">
        <Table
          caption="Valori disponibili in ciascun campo"
          head={["Campo", "Opzioni", "Intervallo"]}
          rows={[
            ["Minuto", <>Ogni, <C>*/5</C>, <C>*/10</C>, <C>*/15</C>, <C>*/30</C> o un singolo minuto</>, "0-59"],
            ["Ora", <>Ogni, <C>*/2</C>, <C>*/4</C>, <C>*/6</C>, <C>*/12</C> o una singola ora</>, "0-23"],
            ["Giorno del mese", "Ogni o un singolo giorno", "1-31"],
            ["Mese", "Ogni o un mese per nome (salvato come numero)", "1-12"],
            ["Giorno della settimana", <>Ogni, Giorni feriali (<C>1-5</C>), Fine settimana (<C>0,6</C>) o un singolo giorno</>, "0-6, la domenica è 0"],
          ]}
        />
        <P>
          L&apos;elenco delle ore mostra i valori come <C>09:00</C> per renderli facili da scorrere,
          ma nell&apos;espressione entra solo l&apos;ora; i minuti arrivano dal campo Minuto. Quindi
          Minuto 30 con Ora <C>*/2</C> dà <C>30 */2 * * *</C>, «Al minuto 30, ogni 2 ore», e Minuto
          0, Ora 0, Giorno del mese 1 e Mese Gennaio danno <C>0 0 1 1 *</C>, «Al minuto 0, alle
          0:00, il giorno 1 del mese, a gennaio».
        </P>
        <P>
          I menu a tendina coprono valori singoli, alcuni passi e i due insiemi di giorni. Cron in
          sé accetta anche elenchi come <C>0,30</C>, intervalli come <C>9-17</C>, passi su qualsiasi
          campo e nomi di mesi o giorni. Per usarli, copia l&apos;espressione generata, modificala a
          mano e poi incollala nel{" "}
          <ToolLink id="cron-parser" locale="it">parser di espressioni cron</ToolLink> per vedere i
          prossimi orari di esecuzione. La guida del parser contiene anche lo schema completo della
          sintassi.
        </P>
      </Section>

      <Section title="Come leggere correttamente la descrizione">
        <P>
          La descrizione viene costruita campo per campo e unita con virgole. È un controllo
          rapido, non un simulatore di pianificazione, ma segue le regole che cron applica quando
          esegue il job:
        </P>
        <List>
          <Item>
            <strong>Un minuto con passo o <C>*</C> insieme a un&apos;ora fissa esegue più volte.</strong>{" "}
            <C>*/15 9 * * *</C> viene descritto come «Ogni 15 minuti, dalle 9:00 alle 9:45»:
            quattro esecuzioni, alle 09:00, 09:15, 09:30 e 09:45. <C>* 9 * * *</C> si legge «Ogni
            minuto, dalle 9:00 alle 9:59», 60 esecuzioni. Per una sola esecuzione, imposta il campo
            Minuto su un numero: Minuto 0 con Ora 9 dà <C>0 9 * * *</C>, «Al minuto 0, alle 9:00».
          </Item>
          <Item>
            <strong>Un minuto con passo insieme a un&apos;ora con passo.</strong>{" "}
            <C>*/15 */2 * * *</C> si legge «Ogni 15 minuti, ogni 2 ore». Valgono entrambi i passi:
            il job viene eseguito ogni 15 minuti durante un&apos;ora sì e una no, dalle 00:00 alle
            00:45, poi dalle 02:00 alle 02:45 e così via.
          </Item>
          <Item>
            <strong>Giorno del mese e giorno della settimana insieme significano l&apos;uno o
            l&apos;altro.</strong> <C>0 0 15 * 1</C> viene descritto come «Al minuto 0, alle 0:00,
            il giorno 15 del mese o di lunedì». Il cron standard lo esegue il 15 <em>e</em> ogni
            lunedì: quando entrambi i campi del giorno sono limitati, conta un giorno che
            corrisponde a uno dei due. Il{" "}
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">manuale crontab(5)</Ext>{" "}
            lo spiega in modo esplicito. Il mese limita comunque entrambi, quindi{" "}
            <C>0 9 1 1 1-5</C> si legge «Al minuto 0, alle 9:00, il giorno 1 del mese o nei giorni
            feriali, a gennaio». Lascia uno dei due campi del giorno su Ogni per limitare solo in
            base all&apos;altro.
          </Item>
          <Item>
            <strong>Gli orari seguono il formato della tua lingua.</strong> In italiano l&apos;ora 0
            appare come 0:00 (mezzanotte) e l&apos;ora 12 come 12:00 (mezzogiorno); in inglese la
            descrizione usa invece il formato a 12 ore (12:00 AM e 12:00 PM). L&apos;espressione in
            sé usa sempre l&apos;orologio a 24 ore.
          </Item>
        </List>
        <P>
          Nel dubbio, incolla l&apos;espressione nel{" "}
          <ToolLink id="cron-parser" locale="it">parser</ToolLink> o in{" "}
          <ToolLink id="crontab-guru" locale="it">Crontab Guru</ToolLink>, che elencano i veri
          orari delle prossime esecuzioni.
        </P>
      </Section>

      <Section title="Dove usare l'espressione">
        <P>
          L&apos;output è il classico formato a cinque campi del cron di Unix, descritto nella{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            specifica POSIX di crontab
          </Ext>
          . Gli stessi cinque campi funzionano nella maggior parte degli scheduler, con piccole
          differenze:
        </P>
        <Pre label="crontab -e">{`
# minute hour day-of-month month day-of-week  command
0 9 * * 1-5  /usr/local/bin/backup.sh
`}</Pre>
        <Pre label="GitHub Actions">{`
on:
  schedule:
    - cron: "0 9 * * 1-5"
`}</Pre>
        <Pre label="Kubernetes CronJob">{`
spec:
  schedule: "0 9 * * 1-5"
  timeZone: "Etc/UTC"
`}</Pre>
        <List>
          <Item>
            Una riga di crontab viene eseguita nel fuso orario del server. Le{" "}
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              pianificazioni di GitHub Actions
            </Ext>{" "}
            vengono sempre eseguite in UTC, possono partire in ritardo quando i runner sono occupati
            e non vengono eseguite più spesso di ogni 5 minuti.
          </Item>
          <Item>
            Un{" "}
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              CronJob di Kubernetes
            </Ext>{" "}
            usa il fuso orario del controller, a meno che tu non imposti <C>timeZone</C>.
          </Item>
          <Item>
            Quartz e Spring si aspettano sei o più campi, a partire dai secondi, quindi
            un&apos;espressione a cinque campi di questo strumento lì richiede uno <C>0</C>{" "}
            iniziale. Quartz vuole inoltre <C>?</C> in uno dei due campi del giorno.
          </Item>
        </List>
        <P>
          Poiché l&apos;ora che scegli viene letta nel fuso orario usato dallo scheduler, decidi
          prima quello. Le 9 su un server in UTC non sono le 9 nel tuo ufficio. Per trasformare
          un&apos;esecuzione pianificata in un timestamp Unix da confrontare con i log, usa il{" "}
          <ToolLink id="epoch-converter" locale="it">convertitore di epoch</ToolLink>.
        </P>
      </Section>

      <Section title="Funziona nel tuo browser">
        <P>
          L&apos;espressione e la sua descrizione vengono costruite da JavaScript nella pagina
          mentre cambi i menu a tendina. Nulla viene inviato a un server o salvato, e lo strumento
          non pianifica né esegue niente: scrive soltanto il testo che incolli nel tuo scheduler.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come creo un'espressione cron per ogni giorno feriale alle 9?",
      answer:
        "Premi il preset Ogni giorno feriale alle 9, oppure imposta Minuto su 0, Ora su 9 e Giorno della settimana su Giorni feriali (1-5). Il risultato è 0 9 * * 1-5. Viene eseguita alle 09:00 nel fuso orario dello scheduler in cui la incolli.",
    },
    {
      question: "Che cosa significa */15 in un'espressione cron?",
      answer:
        "È un passo: un valore ogni 15 del campo, partendo dal più basso. Nel campo dei minuti, */15 esegue ai minuti 0, 15, 30 e 45 di ogni ora consentita dagli altri campi.",
    },
    {
      question: "Perché il mio job viene eseguito in più giorni di quanto mi aspettassi?",
      answer:
        "Se imposti sia Giorno del mese sia Giorno della settimana, il cron standard esegue il job quando corrisponde uno dei due, e la descrizione lo dice: 0 0 15 * 1 si legge «il giorno 15 del mese o di lunedì» e viene eseguito il 15 e ogni lunedì. Lascia uno dei due campi su Ogni (*) per limitare solo in base all'altro.",
    },
    {
      question: "Posso costruire espressioni con intervalli o elenchi?",
      answer:
        "I menu a tendina offrono valori singoli, alcuni valori con passo e gli insiemi di giorni feriali e fine settimana. Per elenchi come 0,30 o intervalli come 9-17, copia l'espressione, modificala a mano e controlla gli orari di esecuzione con il parser di espressioni cron.",
    },
    {
      question: "Il generatore cron usa il mio fuso orario?",
      answer:
        "No. Un'espressione cron non ha un fuso orario proprio. Le ore che scegli vengono lette nel fuso orario del sistema che esegue il job, che è UTC su GitHub Actions e su molti server.",
    },
  ],
};
