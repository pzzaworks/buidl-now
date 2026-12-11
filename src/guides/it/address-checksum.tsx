import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["Tutto maiuscolo", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["Tutto maiuscolo", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["Tutto minuscolo", "0xde709f2102306220921060314715629080e2fb77"],
  ["Tutto minuscolo", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["Misto", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["Misto", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["Misto", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["Misto", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "Convertitore di checksum degli indirizzi EIP-55",
  features: [
    "Converte qualsiasi indirizzo Ethereum valido nella sua forma checksum EIP-55 con maiuscole e minuscole miste",
    "Ti dice se l'indirizzo incollato aveva già il checksum corretto",
    "Segnala un indirizzo con maiuscole e minuscole miste il cui checksum è errato, indizio di un errore di battitura",
    "Accetta input in minuscolo, maiuscolo e misto, eliminando gli spazi attorno",
    "Rifiuta l'input che non è 0x più 40 caratteri esadecimali",
    "Pulsante per copiare il risultato con checksum",
    "Funziona nel browser con getAddress di viem, senza richieste di rete",
  ],
  body: (
    <>
      <Section title="Applicare il checksum a un indirizzo Ethereum">
        <P>
          Incolla un indirizzo in <strong>Indirizzo Ethereum</strong> e premi{" "}
          <strong>Converti in checksum</strong>. Lo strumento risponde con uno di quattro
          messaggi:
        </P>
        <List>
          <Item>
            <strong>Già nel formato checksum corretto (EIP-55)</strong>: ciò che hai incollato è
            esattamente la forma con checksum, carattere per carattere.
          </Item>
          <Item>
            <strong>Convertito nel formato checksum (EIP-55)</strong>: hai incollato un indirizzo
            tutto minuscolo o tutto maiuscolo, che non contiene alcun checksum. La forma con
            checksum compare in <strong>Indirizzo checksum (EIP-55)</strong> con un pulsante per
            copiarla.
          </Item>
          <Item>
            <strong>Checksum non valido: maiuscole e minuscole non corrispondono a EIP-55</strong>:
            hai incollato un indirizzo con maiuscole e minuscole miste, ma la sua combinazione di
            maiuscole e minuscole non è la forma EIP-55. Lo strumento mostra comunque la forma
            EIP-55 dei caratteri inseriti, con un avviso che invita a verificare l&apos;indirizzo
            prima di usarlo.
          </Item>
          <Item>
            <strong>Indirizzo Ethereum non valido</strong>: l&apos;input non è <C>0x</C> seguito
            da esattamente 40 caratteri esadecimali.
          </Item>
        </List>
        <P>
          Spazi e a capo attorno all&apos;indirizzo vengono eliminati. A parte questo,
          l&apos;input deve essere uno <C>0x</C> minuscolo seguito dai 40 caratteri
          esadecimali: un prefisso mancante, uno <C>0X</C> maiuscolo, un indirizzo troncato o un
          nome ENS come <C>vitalik.eth</C> danno tutti{" "}
          <strong>Indirizzo Ethereum non valido</strong>. Modificare il campo cancella il
          risultato precedente, e <strong>Reimposta</strong> svuota tutto.
        </P>
      </Section>

      <Section title="Leggere il risultato: senza checksum oppure con checksum errato">
        <P>
          I tre input qui sotto sono gli stessi 20 byte, e ciascuno mostra{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> come forma EIP-55. È il messaggio a
          distinguerli:
        </P>
        <Table
          head={["Input", "Messaggio"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "Convertito nel formato checksum (EIP-55)"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "Convertito nel formato checksum (EIP-55)"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "Checksum non valido: maiuscole e minuscole non corrispondono a EIP-55"],
          ]}
        />
        <P>
          I primi due non contengono alcun checksum, quindi convertirli è il caso normale.
          Secondo EIP-55 sono validi, solo non protetti. Il terzo ha maiuscole e minuscole miste
          con l&apos;ultima lettera invertita, che è esattamente ciò che un checksum deve
          intercettare: l&apos;indirizzo potrebbe contenere un errore di battitura, oppure è stato
          modificato a mano. Non inviarci fondi finché non lo hai verificato con la fonte
          originale, e non copiare come correzione la forma EIP-55 mostrata sotto l&apos;avviso,
          perché si limita a riscrivere con le maiuscole giuste i caratteri che hai inserito.
        </P>
      </Section>

      <Section title="Come funziona EIP-55">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext> nasconde un checksum
          nelle maiuscole e minuscole dell&apos;indirizzo esadecimale, così l&apos;indirizzo
          mantiene la stessa lunghezza e resta compatibile con i software che ignorano le
          maiuscole:
        </P>
        <List ordered>
          <Item>Scrivi i 40 caratteri esadecimali in minuscolo, senza lo <C>0x</C>.</Item>
          <Item>Calcola l&apos;hash Keccak-256 di quel testo (i caratteri ASCII, non i 20 byte).</Item>
          <Item>
            Per ogni posizione, se il carattere dell&apos;indirizzo è una lettera da <C>a</C> a{" "}
            <C>f</C> e il nibble dell&apos;hash nella stessa posizione vale 8 o più, scrivi la
            lettera in maiuscolo. Le cifre non cambiano mai.
          </Item>
        </List>
        <P>Per il vettore di test dell&apos;EIP <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>:</P>
        <Pre label="Primi 10 caratteri">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          In media un indirizzo ha 15 lettere, quindi 15 bit di controllo. L&apos;EIP stima allo
          0,0247% la probabilità che un indirizzo digitato male superi comunque il controllo.
          Poiché solo le lettere portano il controllo, un indirizzo il cui hash produce per caso
          lettere tutte minuscole o tutte maiuscole ha comunque un checksum corretto; i vettori
          dell&apos;EIP stesso includono casi del genere, e lo strumento li segnala tutti come già
          dotati di checksum:
        </P>
        <Table head={["Tipo", "Vettore di test EIP-55"]} rows={vectors} />
      </Section>

      <Section title="Errori comuni">
        <List>
          <Item>
            <strong>Considerare sbagliato il minuscolo.</strong> Un indirizzo tutto minuscolo è
            valido; semplicemente non ha un checksum che lo protegga. Convertirlo aggiunge la
            protezione per chi lo copierà dopo.
          </Item>
          <Item>
            <strong>Pensare che le maiuscole facciano parte dell&apos;indirizzo.</strong> Il
            checksum non cambia nulla on-chain. <C>0x5aaeb6...</C> e <C>0x5aAeb6...</C> sono lo
            stesso account.
          </Item>
          <Item>
            <strong>Incollare un indirizzo hard-coded in Solidity.</strong> Il compilatore rifiuta
            un letterale di indirizzo che non è in forma checksum, quindi convertilo prima qui.
          </Item>
          <Item>
            <strong>Usare la chiamata di libreria sbagliata per validare.</strong> In viem,{" "}
            <C>isAddress</C> è rigoroso per impostazione predefinita e restituisce false per un
            checksum misto non valido, mentre <C>getAddress</C> restituisce in silenzio la forma
            corretta. Questo strumento confronta invece il tuo input con <C>getAddress</C> e
            segnala la discrepanza. In ethers v6, <C>getAddress</C> lancia un errore con un input
            a maiuscole e minuscole miste e checksum errato.
          </Item>
          <Item>
            <strong>Checksum specifici della chain.</strong> Alcune reti usano{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>, che inserisce il
            chain id nell&apos;hash. Questo strumento calcola solo l&apos;EIP-55 semplice.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="Privacy e strumenti correlati">
        <P>
          La conversione avviene nel tuo browser con <C>getAddress</C> di viem. Lo strumento non
          fa richieste di rete e non salva ciò che incolli, quindi non verifica mai se un
          indirizzo esiste o contiene fondi.
        </P>
        <P>
          Per calcolare tu stesso l&apos;hash Keccak-256, usa lo strumento{" "}
          <ToolLink id="keccak-hash" locale="it">Hash keccak256</ToolLink>. Per ottenere
          l&apos;indirizzo che corrisponde a una chiave, usa{" "}
          <ToolLink id="private-key-to-address" locale="it">Da chiave privata a indirizzo</ToolLink>
          ; per trasformare un nome ENS in un indirizzo, usa il{" "}
          <ToolLink id="ens-resolver" locale="it">risolutore di nomi ENS</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Che cos'è un indirizzo con checksum EIP-55?",
      answer:
        "È un indirizzo Ethereum scritto con maiuscole e minuscole miste, in cui la forma di ogni lettera codifica un checksum. Una lettera è maiuscola quando il nibble corrispondente dell'hash Keccak-256 dell'indirizzo in minuscolo vale 8 o più. I wallet lo usano per intercettare gli errori di battitura prima di un trasferimento.",
    },
    {
      question: "Come verifico se un indirizzo Ethereum ha un checksum valido?",
      answer:
        "Incollalo nello strumento e premi Converti in checksum. Già nel formato checksum corretto significa che maiuscole e minuscole sono giuste. Checksum non valido significa che un indirizzo con maiuscole e minuscole miste le ha sbagliate, quindi verificalo con la sua fonte. Convertito nel formato checksum significa che l'input era tutto minuscolo o tutto maiuscolo e non aveva alcun checksum da verificare.",
    },
    {
      question: "Un indirizzo Ethereum in minuscolo è valido?",
      answer:
        "Sì. La forma in minuscolo e quella con checksum puntano allo stesso account. Il minuscolo semplicemente non contiene alcun checksum, quindi un errore di battitura al suo interno non può essere rilevato. Lo strumento lo converte nella forma con checksum.",
    },
    {
      question: "Perché il mio indirizzo risulta non valido?",
      answer:
        "Lo strumento richiede un prefisso 0x minuscolo seguito da esattamente 40 caratteri esadecimali. Gli spazi attorno all'indirizzo vengono eliminati, ma un prefisso mancante o uno 0X maiuscolo, un indirizzo accorciato o un nome ENS vengono rifiutati.",
    },
  ],
};
