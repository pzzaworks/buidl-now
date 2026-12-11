import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/cidr-calculator-guide.test.tsx.

const prefixRows = [
  ["/8", "255.0.0.0", "16,777,216", "16,777,214"],
  ["/16", "255.255.0.0", "65,536", "65,534"],
  ["/20", "255.255.240.0", "4,096", "4,094"],
  ["/22", "255.255.252.0", "1,024", "1,022"],
  ["/24", "255.255.255.0", "256", "254"],
  ["/26", "255.255.255.192", "64", "62"],
  ["/28", "255.255.255.240", "16", "14"],
  ["/29", "255.255.255.248", "8", "6"],
  ["/30", "255.255.255.252", "4", "2"],
  ["/31", "255.255.255.254", "2", "2 (punto-punto)"],
  ["/32", "255.255.255.255", "1", "1"],
].map(([prefix, mask, total, usable]) => [<C key="p">{prefix}</C>, <C key="m">{mask}</C>, total, usable]);

export const guide: ToolGuide = {
  heading: "Calcolatore CIDR: intervalli, blocchi e suddivisione in sottoreti",
  features: [
    "Converte un blocco CIDR nel suo primo e ultimo indirizzo, nella maschera di sottorete e nella dimensione",
    "Converte un indirizzo IPv4 iniziale e uno finale nell'elenco più breve di blocchi CIDR",
    "Suddivide un blocco CIDR in sottoreti uguali con un prefisso più lungo, 256 per pagina",
    "Numero di host utilizzabili per ogni sottorete, con gestione di /31 e /32",
    "Riferimento rapido delle dimensioni di prefisso più comuni",
  ],
  body: (
    <>
      <Section title="Tre conversioni CIDR in un unico posto">
        <P>Il calcolatore ha tre pannelli indipendenti. Ognuno ha il proprio pulsante:</P>
        <List>
          <Item>
            <strong>Da CIDR a intervallo IP</strong>: inserisci un blocco come{" "}
            <C>10.0.0.0/8</C> e premi <strong>Converti in intervallo</strong> per ottenere{" "}
            <strong>IP iniziale</strong>, <strong>IP finale</strong>,{" "}
            <strong>Maschera di sottorete</strong> e <strong>Indirizzi totali</strong>.
          </Item>
          <Item>
            <strong>Da intervallo IP a CIDR</strong>: inserisci un indirizzo iniziale e uno finale
            e premi <strong>Converti in CIDR</strong> per ottenere l&apos;elenco dei blocchi che
            copre esattamente quell&apos;intervallo.
          </Item>
          <Item>
            <strong>Suddividi CIDR in sottoreti più piccole</strong>: inserisci un blocco e un{" "}
            <strong>Nuovo prefisso</strong> e premi <strong>Suddividi sottorete</strong> per
            elencare ogni sottorete di quella dimensione all&apos;interno del blocco.
          </Item>
        </List>
        <P>
          Gli errori di qualsiasi pannello compaiono in un unico banner in cima allo strumento, e{" "}
          <strong>Reimposta tutto</strong> svuota i tre pannelli in una volta. Tutto viene
          calcolato nel tuo browser con aritmetica su interi a 32 bit; nessun indirizzo lascia la
          pagina.
        </P>
      </Section>

      <Section title="La notazione CIDR in breve">
        <P>
          Un blocco CIDR è un indirizzo IPv4 seguito da una lunghezza di prefisso:{" "}
          <C>192.168.1.0/24</C> significa che i primi 24 bit sono fissi e gli ultimi 8 possono
          assumere qualsiasi valore, il che dà 2^8 = 256 indirizzi. Il formato è definito nella{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext>. Ogni passo in meno
          nella lunghezza del prefisso raddoppia il blocco, e un blocco inizia sempre su un
          multiplo della propria dimensione.
        </P>
        <Table
          caption="Dimensioni di prefisso IPv4 comuni"
          head={["Prefisso", "Maschera di sottorete", "Indirizzi", "Host utilizzabili"]}
          rows={prefixRows}
        />
        <P>
          Lo strumento mostra una versione più breve di questa tabella in{" "}
          <strong>Riferimento rapido</strong>. Gli host utilizzabili sono il totale meno gli
          indirizzi di rete e di broadcast, tranne per <C>/31</C>, dove la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> consente di usare
          entrambi gli indirizzi sui collegamenti punto-punto, e per <C>/32</C>, un singolo host.
        </P>
      </Section>

      <Section title="Da CIDR a intervallo IP">
        <P>
          La parte dell&apos;indirizzo non deve per forza essere l&apos;inizio del blocco. Lo
          strumento azzera prima i bit dell&apos;host, quindi un indirizzo di host mostra il blocco
          a cui appartiene:
        </P>
        <Pre label="Converti in intervallo">{`
192.168.1.77/26

IP iniziale             192.168.1.64
IP finale               192.168.1.127
Maschera di sottorete   255.255.255.192
Indirizzi totali        64
`}</Pre>
        <P>
          Senza una barra e un prefisso l&apos;input viene rifiutato con{" "}
          <C>Notazione CIDR non valida. Usa il formato: x.x.x.x/prefix</C>. L&apos;indirizzo
          richiede quattro ottetti da 0 a 255 scritti in semplici cifre decimali, quindi anche{" "}
          <C>192.168.1.1abc/24</C> viene rifiutato, e il prefisso deve essere compreso tra 0 e 32.
        </P>
      </Section>

      <Section title="Da intervallo IP a blocchi CIDR">
        <P>
          Regole di firewall, security group del cloud e allow list spesso accettano solo blocchi
          CIDR. Quando un intervallo non è allineato a un confine potenza di due, servono più
          blocchi per coprirlo. Lo strumento parte dall&apos;indirizzo iniziale e ogni volta
          sceglie il blocco allineato più grande che sta ancora prima dell&apos;indirizzo finale:
        </P>
        <Pre label="Converti in CIDR: da 10.0.0.5 a 10.0.0.20">{`
Blocchi CIDR (5)
10.0.0.5/32 (1 indirizzo)
10.0.0.6/31 (2 indirizzi)
10.0.0.8/29 (8 indirizzi)
10.0.0.16/30 (4 indirizzi)
10.0.0.20/32 (1 indirizzo)
`}</Pre>
        <P>
          I cinque blocchi sommano i 16 indirizzi da <C>.5</C> a <C>.20</C>, senza buchi né
          sovrapposizioni. Un intervallo allineato si riduce a un unico blocco: da{" "}
          <C>192.168.0.0</C> a <C>192.168.3.255</C> si ottiene{" "}
          <C>192.168.0.0/22 (1,024 indirizzi)</C>. Gli intervalli possono attraversare qualsiasi
          confine, compresa la metà dello spazio degli indirizzi: da <C>127.255.255.254</C> a{" "}
          <C>128.0.0.1</C> si ottengono <C>127.255.255.254/31</C> e <C>128.0.0.0/31</C>, e
          l&apos;intero spazio da <C>0.0.0.0</C> a <C>255.255.255.255</C> è <C>0.0.0.0/0</C>. Un
          indirizzo iniziale più alto di quello finale dà <C>Intervallo IP non valido</C>, e
          lasciare vuoto uno dei due campi dà{" "}
          <C>Inserisci sia l&apos;indirizzo IP iniziale che quello finale</C>.
        </P>
      </Section>

      <Section title="Suddividere un blocco in sottoreti">
        <P>
          La suddivisione è il modo in cui si ritaglia un piano di indirizzamento: una VPC in
          sottoreti per zona, il blocco di una sede in VLAN. Passare dal prefisso <C>/p</C> a{" "}
          <C>/n</C> produce 2^(n - p) sottoreti da 2^(32 - n) indirizzi ciascuna. Ogni riga mostra
          la sottorete, il suo primo e ultimo indirizzo e il numero di host utilizzabili:
        </P>
        <Pre label="Suddividi sottorete: 10.0.0.0/16 in /18">{`
Sottoreti risultanti (4)
10.0.0.0/18    10.0.0.0 - 10.0.63.255 (16.382 utilizzabili)
10.0.64.0/18   10.0.64.0 - 10.0.127.255 (16.382 utilizzabili)
10.0.128.0/18  10.0.128.0 - 10.0.191.255 (16.382 utilizzabili)
10.0.192.0/18  10.0.192.0 - 10.0.255.255 (16.382 utilizzabili)
`}</Pre>
        <List>
          <Item>
            Il nuovo prefisso deve essere più lungo di quello attuale. Suddividere un{" "}
            <C>/24</C> in <C>/24</C> restituisce{" "}
            <C>CIDR o prefisso non valido. Il nuovo prefisso deve essere maggiore di quello attuale.</C>
          </Item>
          <Item>
            Un <strong>Nuovo prefisso</strong> vuoto dà{" "}
            <C>Inserisci una lunghezza del prefisso valida</C>.
          </Item>
          <Item>
            Un indirizzo di host viene prima ridotto alla sua rete: <C>10.0.0.77/24</C> suddiviso
            in <C>/25</C> dà <C>10.0.0.0/25</C> e <C>10.0.0.128/25</C>, con 126 host utilizzabili
            ciascuna.
          </Item>
          <Item>
            Suddividere in <C>/31</C> conta 2 indirizzi utilizzabili per sottorete, secondo la RFC
            3021.
          </Item>
          <Item>
            Le suddivisioni grandi vengono mostrate a 256 sottoreti per pagina. Suddividere{" "}
            <C>10.0.0.0/8</C> in <C>/30</C> dà <C>Sottoreti risultanti (4,194,304)</C> e inizia
            con <C>Visualizzati da 1 a 256 di 4,194,304</C>; usa <strong>Precedente</strong>,{" "}
            <strong>Successiva</strong> o il campo <strong>Pagina</strong> (qui da 1 a 16,384) per
            scorrere l&apos;elenco. La pagina 16,384 termina con <C>10.255.255.252/30</C>.
          </Item>
        </List>
        <P>
          I provider cloud riservano alcuni indirizzi in ogni sottorete oltre agli indirizzi di
          rete e di broadcast. AWS, per esempio,{" "}
          <Ext href="https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html">
            ne riserva cinque per sottorete
          </Ext>
          , quindi lì una <C>/24</C> ha 251 indirizzi utilizzabili, non 254.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Per un singolo indirizzo con wildcard mask, classe, tipo di indirizzo e vista binaria,
          usa il{" "}
          <ToolLink id="ip-calculator" locale="it">calcolatore di indirizzi IP</ToolLink>. Per
          controllare una maschera o un ottetto in binario o esadecimale, usa il{" "}
          <ToolLink id="number-base" locale="it">convertitore di base numerica</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quanti indirizzi IP ci sono in un blocco CIDR?",
      answer:
        "2 elevato a (32 meno la lunghezza del prefisso). Una /24 ha 256 indirizzi, una /16 ne ha 65,536 e una /8 ne ha 16,777,216. Gli host utilizzabili sono due in meno, tranne per /31 e /32.",
    },
    {
      question: "Come converto un intervallo IP in CIDR?",
      answer:
        "Inserisci l'indirizzo iniziale e quello finale in Da intervallo IP a CIDR e premi Converti in CIDR. Lo strumento restituisce l'elenco più breve di blocchi allineati che copre esattamente l'intervallo. Da 10.0.0.5 a 10.0.0.20 sono 10.0.0.5/32, 10.0.0.6/31, 10.0.0.8/29, 10.0.0.16/30 e 10.0.0.20/32.",
    },
    {
      question: "Come suddivido una /24 in sottoreti più piccole?",
      answer:
        "Scegli un prefisso più lungo: una /25 dà 2 sottoreti da 128 indirizzi, una /26 ne dà 4 da 64 e una /27 ne dà 8 da 32. Nello strumento, inserisci 192.168.1.0/24 con Nuovo prefisso 26 per ottenere 192.168.1.0/26, .64/26, .128/26 e .192/26, ciascuna con 62 host utilizzabili.",
    },
    {
      question: "Qual è il primo e l'ultimo IP di 10.0.0.0/8?",
      answer:
        "Il primo indirizzo è 10.0.0.0 e l'ultimo è 10.255.255.255, con maschera di sottorete 255.0.0.0 e 16,777,216 indirizzi in totale.",
    },
  ],
};
