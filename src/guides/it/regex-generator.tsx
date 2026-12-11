import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generatore di regex: espressioni regolari comuni con spiegazioni",
  features: [
    "15 pattern pronti, da email e URL a IPv4, date e colori hex",
    "Ricerca del pattern a partire da una breve descrizione",
    "Una spiegazione da sinistra a destra di ogni parte del pattern",
    "Pattern ancorati con ^ e $ per validare valori interi",
    "Tester integrato che controlla un valore per riga",
    "Copia il pattern con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Ottieni una regex per un pattern comune">
        <P>
          Ci sono due modi per ottenere un pattern. Fai clic su uno dei pulsanti sotto{" "}
          <strong>Oppure seleziona un pattern comune</strong>, oppure scrivi una breve
          descrizione come <C>email address</C> in <strong>Descrivi cosa vuoi trovare</strong> e
          premi <strong>Genera regex</strong>. Il pattern compare in{" "}
          <strong>Pattern regex generato</strong> con un pulsante di copia, seguito da una{" "}
          <strong>Spiegazione del pattern</strong> e da un tester.
        </P>
        <P>
          Ogni pattern controlla un valore intero, come un campo di un modulo. Per testarlo,
          scrivi dei valori di esempio in <strong>Stringa di test</strong>, uno per riga, e premi{" "}
          <strong>Testa pattern</strong>. Lo strumento esegue il pattern con i flag global e
          multiline, quindi ogni riga viene controllata separatamente, ed elenca sotto{" "}
          <strong>Corrispondenze</strong> ogni riga che corrisponde, numerata. Il pattern Email su
          queste quattro righe:
        </P>
        <Pre label="Stringa di test">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>restituisce:</P>
        <Pre label="Corrispondenze (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C> non ha un punto nel dominio, e l&apos;ultima riga ha del testo
          attorno all&apos;indirizzo, quindi nessuna delle due è di per sé un&apos;email valida. Il
          campo generato è di sola lettura. Per modificare un pattern o provare altri flag,
          copialo nel <ToolLink id="regex-tester" locale="it">tester di regex</ToolLink>.
        </P>
      </Section>

      <Section title="Come vengono abbinate le descrizioni">
        <P>
          La descrizione non viene interpretata da un modello linguistico. Lo strumento la porta
          in minuscolo, la divide in parole e cerca parole chiave in un ordine fisso; vince la
          prima corrispondenza. Una parola chiave conta solo come parola intera, con una
          desinenza plurale facoltativa, quindi <C>emails</C> e <C>phone numbers</C> funzionano,{" "}
          <C>zip code</C> restituisce il pattern ZIP e <C>ip address</C> restituisce IPv4. Una
          descrizione senza parole chiave note, come <C>birthday</C> o <C>tooltip text</C>,
          mostra{" "}
          <strong>
            Impossibile generare il pattern dalla descrizione. Prova a selezionare un pattern
            comune qui sotto.
          </strong>
        </P>
        <Table
          caption="Parole chiave della descrizione, controllate in questo ordine"
          head={["Parole chiave", "Pattern"]}
          rows={[
            ["email, e-mail", "Email"],
            ["phone, telephone", "Telefono (US)"],
            ["url, link, website", "URL"],
            ["ipv6, oppure ip insieme a v6", "Indirizzo IPv6"],
            ["ipv4, ip", "Indirizzo IPv4"],
            ["date insieme a iso o yyyy", "Data (YYYY-MM-DD)"],
            ["date", "Data (MM/DD/YYYY)"],
            ["time", "Ora (24h)"],
            ["hex, color", "Colore hex"],
            ["credit, card", "Carta di credito"],
            ["zip, zipcode, postal", "Codice ZIP (US)"],
            ["username, user name", "Nome utente"],
            ["password", "Password (forte)"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html, tag", "Tag HTML"],
          ]}
        />
      </Section>

      <Section title="Cosa trovano i pattern">
        <P>
          I pattern usano la sintassi delle espressioni regolari di JavaScript, definita nella{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            specifica ECMAScript
          </Ext>{" "}
          e spiegata nella{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            guida di MDN
          </Ext>
          . Controllano la forma di un valore, non la sua esistenza. Questi risultati vengono dal
          tester, con un valore per riga:
        </P>
        <Table
          caption="Pattern comuni, righe di esempio e righe che corrispondono"
          head={["Pattern", "Righe di test", "Corrispondenze", "Nota"]}
          rows={[
            ["Telefono (US)", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "Spazi o trattini tra i gruppi; punti e un 1 iniziale non sono accettati"],
            ["Indirizzo IPv4", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "Ogni ottetto è limitato a 0-255"],
            ["Indirizzo IPv6", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "Solo il primo", "Solo la forma completa a 8 gruppi; l'abbreviazione :: non corrisponde"],
            ["Data (YYYY-MM-DD)", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "Controlla gli intervalli di mese e giorno, non il calendario"],
            ["Colore hex", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 o 6 cifre; nessuna forma alpha a 4 o 8 cifre"],
            ["Nome utente", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "Da 3 a 16 caratteri, iniziando con una lettera"],
            ["Password (forte)", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "Richiede una lettera minuscola e una maiuscola, una cifra e uno tra @$!%*?&"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "Richiede un punto nell'host; porta, percorso, query e frammento sono consentiti"],
            ["Codice ZIP (US)", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "5 cifre con un suffisso -1234 facoltativo"],
          ]}
        />
        <P>
          Nella tabella, <C>/</C> separa le righe del testo di test. Il pattern Carta di credito
          accetta 16 cifre qualsiasi in gruppi di quattro, con spazi o trattini, e non esegue il
          checksum di Luhn. Ora (24h) accetta <C>HH:MM</C> con secondi facoltativi, e Slug accetta
          lettere minuscole e cifre unite da trattini singoli.
        </P>
      </Section>

      <Section title="Ancorati per la validazione">
        <P>
          Ogni pattern inizia con <C>^</C> e finisce con <C>$</C>, quindi accetta un valore solo
          quando l&apos;intero valore corrisponde. È ciò che serve per validare un modulo: il
          pattern IPv4 accetta <C>10.0.0.1</C> ma non <C>host 10.0.0.1 is up</C>, che restituisce{" "}
          <strong>Nessuna corrispondenza trovata</strong>. Gli ancoraggi fanno anche sì che i
          lookahead di Password (forte) controllino solo il valore in esame, quindi{" "}
          <C>password</C> viene rifiutata anche quando sulla riga successiva c&apos;è una password
          più forte.
        </P>
        <P>
          Per cercare valori all&apos;interno di un testo più lungo, come un file di log, rimuovi
          il <C>^</C> iniziale e il <C>$</C> finale ed esegui il risultato nel{" "}
          <ToolLink id="regex-tester" locale="it">tester di regex</ToolLink> con il flag global.
        </P>
      </Section>

      <Section title="Leggere la spiegazione">
        <P>
          La spiegazione percorre il pattern da sinistra a destra e dedica una riga a ogni
          costrutto. I caratteri letterali, compresi quelli con escape come <C>\.</C>, vengono
          mostrati con il testo che trovano, e le righe all&apos;interno di un gruppo sono
          rientrate sotto di esso. Per il pattern email mostra:
        </P>
        <Pre label="Spiegazione del pattern">{`
^ - Inizio della stringa/riga
[...] - Classe di caratteri: corrisponde a uno qualsiasi tra a-zA-Z0-9._%+-
+ - Uno o più dell'elemento precedente
@ - Corrisponde letteralmente a "@"
[...] - Classe di caratteri: corrisponde a uno qualsiasi tra a-zA-Z0-9.-
+ - Uno o più dell'elemento precedente
\\. - Corrisponde letteralmente a "."
[...] - Classe di caratteri: corrisponde a uno qualsiasi tra a-zA-Z
{n,} - 2 o più occorrenze
$ - Fine della stringa/riga
`}</Pre>
        <P>
          Un quantificatore come <C>+</C> o <C>{"{n}"}</C> si applica alla riga immediatamente
          sopra. Un gruppo senza cattura <C>(?:...)</C> viene indicato come tale, come nel pattern
          ZIP, dove <C>(?:-\d{"{4}"})?</C> è elencato come gruppo senza cattura che contiene un
          trattino letterale ed esattamente 4 cifre, seguito da «? - Zero o uno
          dell&apos;elemento precedente (opzionale)».
        </P>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          La ricerca dei pattern e i test avvengono nel tuo browser con il motore <C>RegExp</C>{" "}
          integrato. Le stringhe di test non vengono inviate da nessuna parte né salvate, quindi
          puoi provare righe di log o indirizzi reali sul tuo dispositivo.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Testa qualsiasi pattern con flag e gruppi di cattura nel{" "}
          <ToolLink id="regex-tester" locale="it">tester di regex</ToolLink>. Crea slug per gli URL
          con il <ToolLink id="slug-generator" locale="it">generatore di slug</ToolLink>, crea
          password robuste con il{" "}
          <ToolLink id="password-generator" locale="it">generatore di password</ToolLink>, e
          lavora con gli indirizzi trovati dal pattern IPv4 nel{" "}
          <ToolLink id="ip-calculator" locale="it">calcolatore di indirizzi IP</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come genero una regex per un indirizzo email?",
      answer:
        "Fai clic sul pulsante Email, oppure scrivi email address e premi Genera regex. Lo strumento mostra il pattern, una spiegazione e un tester in cui puoi provarlo sul tuo testo prima di copiarlo.",
    },
    {
      question: "Perché il tester non trova nulla in una frase?",
      answer:
        "I pattern sono ancorati con ^ e $, quindi ogni riga del testo di test deve essere esattamente un valore, come un campo di un modulo. Per trovare valori all'interno di un testo più lungo, rimuovi ^ e $ e usa il tester di regex con il flag global.",
    },
    {
      question: "Posso descrivere qualsiasi pattern in inglese semplice?",
      answer:
        "No. La descrizione viene confrontata con un elenco fisso di parole chiave come email, phone, url, date, time, hex, zip e slug. Ogni parola chiave deve comparire come parola intera, quindi zip code trova il pattern ZIP e non IPv4. Le descrizioni senza parole chiave note mostrano un errore, e puoi invece scegliere un pattern comune.",
    },
    {
      question: "I pattern generati sono validatori completi?",
      answer:
        "No. Controllano la forma di un valore. Il pattern della data accetta 2024-02-31, il pattern della carta di credito non esegue il controllo di Luhn e il pattern IPv6 trova solo la forma completa a 8 gruppi.",
    },
    {
      question: "Il mio testo di test viene inviato a un server?",
      answer: "No. Il confronto avviene nel tuo browser e il testo non viene caricato né salvato.",
    },
  ],
};
