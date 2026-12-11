import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/ip-calculator-guide.test.tsx.

const prefixRows = [
  ["192.168.1.100/24", "255.255.255.0", "192.168.1.0", "192.168.1.255", "192.168.1.1 - 192.168.1.254", "256 / 254"],
  ["172.20.3.4/20", "255.255.240.0", "172.20.0.0", "172.20.15.255", "172.20.0.1 - 172.20.15.254", "4,096 / 4,094"],
  ["10.0.0.1/30", "255.255.255.252", "10.0.0.0", "10.0.0.3", "10.0.0.1 - 10.0.0.2", "4 / 2"],
  ["10.0.0.0/31", "255.255.255.254", "10.0.0.0", "10.0.0.1", "10.0.0.0 - 10.0.0.1", "2 / 2"],
  ["10.0.0.5/32", "255.255.255.255", "10.0.0.5", "10.0.0.5", "10.0.0.5 - 10.0.0.5", "1 / 1"],
].map(([input, mask, network, broadcast, hosts, counts]) => [
  <C key="i">{input}</C>,
  <C key="m">{mask}</C>,
  <C key="n">{network}</C>,
  <C key="b">{broadcast}</C>,
  hosts,
  counts,
]);

export const guide: ToolGuide = {
  heading: "Calcolatore di indirizzi IP e sottoreti",
  features: [
    "Maschera di sottorete, maschera wildcard, indirizzo di rete e di broadcast da un indirizzo IPv4 e un prefisso",
    "Primo e ultimo host utilizzabile, indirizzi totali e numero di host utilizzabili",
    "Gestione di /31 e /32 secondo RFC 3021",
    "Classe dell'indirizzo secondo lo schema classful (da A a E)",
    "Tipo di indirizzo secondo il registro IANA degli indirizzi per usi speciali: privato, CGNAT, documentazione, loopback, link-local, multicast, riservato, broadcast o pubblico",
    "Vista binaria dell'indirizzo e della maschera di sottorete",
  ],
  body: (
    <>
      <Section title="Calcola una sottorete da un indirizzo IP">
        <P>
          Scrivi un indirizzo IPv4 in <strong>Indirizzo IP</strong> e premi{" "}
          <strong>Calcola</strong>. La lunghezza del prefisso può andare direttamente
          nell&apos;indirizzo (<C>192.168.1.100/24</C>) oppure in{" "}
          <strong>Prefisso CIDR (opzionale)</strong>. Quando sono compilati entrambi, prevale il
          prefisso scritto dopo la barra, e quando non lo è nessuno dei due, lo strumento usa{" "}
          <C>/24</C>. Così <C>8.8.8.8</C> da solo viene calcolato come <C>8.8.8.8/24</C>.
        </P>
        <P>Il risultato è diviso in quattro riquadri:</P>
        <List>
          <Item>
            <strong>Informazioni sulla rete</strong>: l&apos;indirizzo con il suo prefisso, la
            maschera di sottorete, la maschera wildcard, gli indirizzi di rete e di broadcast e la
            classe IP secondo lo schema classful.
          </Item>
          <Item>
            <strong>Intervallo host</strong>: il primo e l&apos;ultimo host, il numero totale di
            indirizzi del blocco e quanti di essi sono utilizzabili dagli host.
          </Item>
          <Item>
            <strong>Tipo di indirizzo</strong>: se l&apos;indirizzo che hai scritto è pubblico o
            rientra in un blocco per usi speciali, come lo spazio privato, CGNAT, di documentazione
            o di loopback.
          </Item>
          <Item>
            <strong>Rappresentazione binaria</strong>: l&apos;indirizzo e la maschera scritti come
            32 bit in quattro ottetti separati da punti, così puoi vedere dove finisce la parte di
            rete.
          </Item>
        </List>
        <P>
          Per <C>192.168.1.100/24</C> la vista binaria li mette uno accanto all&apos;altro. I 24
          uni della maschera coprono i primi tre ottetti, che sono la parte di rete; l&apos;ultimo
          ottetto è la parte host:
        </P>
        <Pre label="Rappresentazione binaria">{`
Indirizzo IP           11000000.10101000.00000001.01100100
Maschera di sottorete  11111111.11111111.11111111.00000000
`}</Pre>
      </Section>

      <Section title="Come si ricavano i numeri">
        <P>
          Una lunghezza di prefisso <C>/n</C> significa che i primi <C>n</C> dei 32 bit
          identificano la rete. Tutto il resto deriva da questo, come descritto in{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> (CIDR):
        </P>
        <List>
          <Item>
            <strong>Maschera di sottorete</strong>: <C>n</C> bit a uno seguiti da zeri.{" "}
            <C>/20</C> è <C>255.255.240.0</C>.
          </Item>
          <Item>
            <strong>Maschera wildcard</strong>: la maschera con ogni bit invertito,{" "}
            <C>0.0.15.255</C> per <C>/20</C>. Le ACL Cisco e le istruzioni network di OSPF usano
            questa forma al posto di una maschera.
          </Item>
          <Item>
            <strong>Indirizzo di rete</strong>: l&apos;indirizzo in AND con la maschera, quindi
            tutti i bit host sono a zero.
          </Item>
          <Item>
            <strong>Indirizzo di broadcast</strong>: l&apos;indirizzo di rete con tutti i bit host
            impostati a uno.
          </Item>
          <Item>
            <strong>Indirizzi totali</strong>: <C>2^(32 - n)</C>.{" "}
            <strong>Host utilizzabili</strong> è quel numero meno 2, perché gli indirizzi di rete e
            di broadcast non vengono assegnati agli host.
          </Item>
        </List>
        <Table
          caption="Esempi di calcolo di sottoreti"
          head={["Input", "Maschera", "Rete", "Broadcast", "Intervallo host", "Totali / utilizzabili"]}
          rows={prefixRows}
        />
        <P>
          L&apos;indirizzo che scrivi non deve per forza essere l&apos;indirizzo di rete.{" "}
          <C>172.20.3.4/20</C> è un host all&apos;interno di <C>172.20.0.0/20</C>, e lo strumento
          riporta quel blocco.
        </P>
      </Section>

      <Section title="/31 e /32 sono casi speciali">
        <P>
          Sottrarre due indirizzi non ha senso per i blocchi più piccoli, quindi lo strumento li
          tratta come fanno i router. Un <C>/31</C> ha due indirizzi ed entrambi sono
          utilizzabili: <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> lo
          consente sui collegamenti punto-punto, dove non serve un indirizzo di broadcast. Un{" "}
          <C>/32</C> è una route verso un singolo host, usata per le interfacce di loopback e
          nelle regole dei firewall. In entrambi i casi il primo host è l&apos;indirizzo di rete e
          l&apos;ultimo host è l&apos;indirizzo di broadcast.
        </P>
        <P>
          Un <C>/30</C> è il classico blocco punto-punto: quattro indirizzi, due dei quali
          utilizzabili. Usare invece un <C>/31</C> fa risparmiare metà dello spazio su ogni
          collegamento.
        </P>
      </Section>

      <Section title="Classe e tipo di indirizzo">
        <P>
          La <strong>Classe IP</strong> deriva dal primo ottetto secondo il vecchio schema
          classful: A sotto 128, B da 128 a 191, C da 192 a 223, D (multicast) da 224 a 239 ed E
          (riservata) da 240 in su. Il CIDR ha sostituito le classi per il routing, quindi la
          classe indica solo la maschera predefinita che un vecchio sistema presupporrebbe. Una
          rete <C>10.1.2.3/16</C> viene comunque indicata come Classe A.
        </P>
        <P>
          <strong>Tipo di indirizzo</strong> esamina l&apos;indirizzo che hai inserito (non il
          resto del blocco) e lo confronta con il{" "}
          <Ext href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">
            registro IANA degli indirizzi IPv4 per usi speciali
          </Ext>{" "}
          e con l&apos;intervallo multicast:
        </P>
        <Table
          caption="Tipi di indirizzo riconosciuti dal calcolatore"
          head={["Mostrato come", "Intervallo", "Definito in"]}
          rows={[
            ["Questa rete", <C key="r">0.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</Ext>],
            [<>Privato (<C>10.0.0.0/8</C>)</>, <C key="r">10.0.0.0 - 10.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</Ext>],
            ["Spazio di indirizzi condiviso (CGNAT)", <C key="r">100.64.0.0/10</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6598">RFC 6598</Ext>],
            ["Loopback", <C key="r">127.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</Ext>],
            ["Link-local", <C key="r">169.254.0.0/16</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</Ext>],
            [<>Privato (<C>172.16.0.0/12</C>)</>, <C key="r">172.16.0.0 - 172.31.255.255</C>, "RFC 1918"],
            ["Assegnazioni di protocollo IETF", <C key="r">192.0.0.0/24</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6890">RFC 6890</Ext>],
            [<>Documentazione (<C>192.0.2.0/24</C>)</>, "TEST-NET-1", <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5737">RFC 5737</Ext>],
            [<>Privato (<C>192.168.0.0/16</C>)</>, <C key="r">192.168.0.0 - 192.168.255.255</C>, "RFC 1918"],
            ["Benchmark", <C key="r">198.18.0.0/15</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc2544">RFC 2544</Ext>],
            [<>Documentazione (<C>198.51.100.0/24</C>)</>, "TEST-NET-2", "RFC 5737"],
            [<>Documentazione (<C>203.0.113.0/24</C>)</>, "TEST-NET-3", "RFC 5737"],
            ["Multicast", <C key="r">224.0.0.0 - 239.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5771">RFC 5771</Ext>],
            ["Riservato", <C key="r">240.0.0.0 - 255.255.255.254</C>, "RFC 1112"],
            ["Broadcast limitato", <C key="r">255.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc919">RFC 919</Ext>],
            ["Pubblico", "tutto il resto", ""],
          ]}
        />
        <P>
          Tutto ciò che non è Pubblico non è normale spazio unicast di internet. Per esempio{" "}
          <C>100.64.1.1</C> viene mostrato come <C>Spazio di indirizzi condiviso (CGNAT)</C>,
          l&apos;intervallo che gli operatori usano dietro il loro NAT, <C>192.0.2.10</C> come{" "}
          <C>Documentazione (192.0.2.0/24)</C> e <C>0.0.0.0</C> come <C>Questa rete</C>. Alcuni
          piccoli blocchi che il registro indica come raggiungibili globalmente, come i blocchi
          AS112, vengono riportati come Pubblico.
        </P>
      </Section>

      <Section title="Regole di input ed errori">
        <List>
          <Item>
            Solo IPv4. Un indirizzo IPv6 come <C>2001:db8::1</C> restituisce{" "}
            <C>Formato dell&apos;indirizzo IP non valido. Usa il formato: x.x.x.x</C>; con un
            prefisso come <C>/64</C> ottieni prima <C>Il CIDR deve essere compreso tra 0 e 32</C>.
          </Item>
          <Item>
            L&apos;indirizzo deve avere esattamente quattro ottetti da 0 a 255, scritti solo con
            cifre decimali. <C>192.168.1/24</C>, <C>192.168.1.300</C> e <C>192.168.1.1abc</C>{" "}
            vengono rifiutati con lo stesso errore di formato. Anche il prefisso deve essere
            composto da cifre: <C>10.1.2.3/24abc</C> restituisce{" "}
            <C>Il CIDR deve essere compreso tra 0 e 32</C>.
          </Item>
          <Item>
            Gli zeri iniziali vengono letti come decimali: <C>010.000.000.001/8</C> è{" "}
            <C>10.0.0.1</C>. Alcune funzioni di sistema come <C>inet_aton</C> leggono uno zero
            iniziale come ottale, quindi evita il riempimento con zeri nei file di configurazione.
          </Item>
          <Item>
            Un campo vuoto restituisce <C>Inserisci un indirizzo IP</C>.{" "}
            <strong>Reimposta</strong> svuota entrambi i campi e il risultato.
          </Item>
        </List>
        <P>
          Il calcolo è semplice aritmetica sui bit nel tuo browser. L&apos;indirizzo non viene
          inviato da nessuna parte, quindi puoi incollare in sicurezza gli intervalli interni.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Per elencare i blocchi CIDR tra un indirizzo iniziale e uno finale, o per dividere un
          blocco in sottoreti più piccole, usa il{" "}
          <ToolLink id="cidr-calculator" locale="it">
            calcolatore CIDR
          </ToolLink>
          . Per convertire un singolo ottetto o una maschera tra binario, decimale ed esadecimale,
          usa il{" "}
          <ToolLink id="number-base" locale="it">
            convertitore di basi numeriche
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come trovo l'indirizzo di rete di un IP?",
      answer:
        "Applica la maschera di sottorete all'indirizzo con un AND bit a bit, che imposta a zero tutti i bit host. Per 172.20.3.4/20 la maschera è 255.255.240.0 e l'indirizzo di rete è 172.20.0.0. Inserisci l'indirizzo e il prefisso nel calcolatore per ottenerlo direttamente.",
    },
    {
      question: "Quanti host utilizzabili ci sono in un /24?",
      answer:
        "Un /24 ha 256 indirizzi. L'indirizzo di rete e quello di broadcast sono riservati, il che lascia 254 host utilizzabili, ad esempio da 192.168.1.1 a 192.168.1.254 in 192.168.1.0/24.",
    },
    {
      question: "Perché un /31 mostra 2 host utilizzabili?",
      answer:
        "RFC 3021 consente reti /31 sui collegamenti punto-punto, dove non servono indirizzi di rete o di broadcast, quindi entrambi gli indirizzi possono essere assegnati. Il calcolatore segue questa regola per /31 e tratta un /32 come un unico host utilizzabile.",
    },
    {
      question: "Che cos'è una maschera wildcard?",
      answer:
        "È la maschera di sottorete con ogni bit invertito: i bit a 0 indicano la parte che deve corrispondere e i bit a 1 la parte che può variare. Per un /24 la maschera è 255.255.255.0 e la maschera wildcard è 0.0.0.255. La usano le access list Cisco e la configurazione di OSPF.",
    },
    {
      question: "Il calcolatore supporta IPv6?",
      answer:
        "No. Funziona con indirizzi IPv4 e prefissi da /0 a /32. Un indirizzo IPv6 viene rifiutato con un errore di formato non valido.",
    },
  ],
};
