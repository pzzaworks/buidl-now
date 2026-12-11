import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "Generatore e validatore di mnemoniche BIP39",
  features: [
    "Genera mnemoniche BIP39 da 12, 15, 18, 21 o 24 parole",
    "Entropia da crypto.getRandomValues",
    "Lista inglese BIP39 completa di 2048 parole",
    "Valida il numero di parole, le parole sconosciute e il checksum SHA-256",
  ],
  body: (
    <>
      <Section title="Genera o valida una mnemonica BIP39">
        <P>
          Lo strumento ha due modalità. <strong>Genera</strong> prende nuova entropia casuale con{" "}
          <C>crypto.getRandomValues</C> del browser e la codifica come frase da 12, 15, 18, 21 o
          24 parole dalla lista inglese ufficiale di 2048 parole. <strong>Valida</strong>{" "}
          controlla una frase che incolli e ti dice esattamente cosa c&apos;è che non va:
        </P>
        <List>
          <Item>
            <strong>Numero di parole</strong>: BIP39 definisce solo 12, 15, 18, 21 e 24 parole,
            quindi una frase da 13 parole viene rifiutata prima di ogni altro controllo.
          </Item>
          <Item>
            <strong>Parole sconosciute</strong>: ogni parola deve essere nella lista inglese. Un
            errore di battitura come <C>yelow</C> viene segnalato per nome.
          </Item>
          <Item>
            <strong>Checksum</strong>: quando tutte le parole esistono, lo strumento ricalcola il
            checksum SHA-256. Scambiare le ultime due parole di{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>{" "}
            lascia solo parole reali, ma fa fallire questo controllo.
          </Item>
        </List>
        <P>
          Maiuscole/minuscole e spazi o a capo in eccesso vengono ignorati. La frase viene
          elaborata nel tuo browser; lo strumento non la invia né la salva. Anche così, considera
          esposto tutto ciò che scrivi in una pagina web: usa questa pagina per wallet di test,
          fixture di sviluppo e per imparare, e mai per una seed phrase che custodisce fondi
          reali.
        </P>
      </Section>

      <Section title="Come funziona BIP39">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
          trasforma byte casuali in parole che una persona può scrivere su carta:
        </P>
        <List ordered>
          <Item>Genera ENT bit di entropia, un multiplo di 32 tra 128 e 256.</Item>
          <Item>
            Calcola l&apos;hash SHA-256 dell&apos;entropia e prendi i primi ENT / 32 bit come
            checksum (4 bit per un&apos;entropia da 128 bit, 8 bit per una da 256 bit).
          </Item>
          <Item>Aggiungi il checksum in coda all&apos;entropia e dividi il risultato in gruppi da 11 bit.</Item>
          <Item>
            Ogni gruppo è un numero da 0 a 2047, un indice nella lista di parole: 0 è{" "}
            <C>abandon</C>, 2047 è <C>zoo</C>.
          </Item>
        </List>
        <Table
          head={["Parole", "Entropia (ENT)", "Checksum (CS)", "Bit totali"]}
          rows={[
            ["12", "128 bit", "4 bit", "132"],
            ["15", "160 bit", "5 bit", "165"],
            ["18", "192 bit", "6 bit", "198"],
            ["21", "224 bit", "7 bit", "231"],
            ["24", "256 bit", "8 bit", "264"],
          ]}
        />
        <P>
          Il checksum si trova nell&apos;ultima parola. In una frase da 12 parole quella parola
          porta 7 bit di entropia e 4 bit di checksum, quindi una volta fissate le prime 11 parole
          solo 2<sup>7</sup> = 128 delle 2048 parole producono una frase valida. In una frase da
          24 parole l&apos;ultima parola ha 3 bit di entropia e 8 bit di checksum, lasciando 8
          scelte valide. Ecco perché una frase di 12 parole scelte a mano è quasi sempre non
          valida, e perché il test vector tutto a zero termina con <C>about</C> invece che con un
          dodicesimo <C>abandon</C>:
        </P>
        <Pre label="Test vector BIP39">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          Un wallet poi espande la frase in un seed con PBKDF2-HMAC-SHA512: la password è la
          mnemonica, il salt è la stringa <C>mnemonic</C> seguita da una passphrase facoltativa, e
          la funzione esegue 2048 iterazioni per produrre un seed da 512 bit (64 byte). Questa
          pagina si ferma alla mnemonica; non calcola seed e non accetta passphrase. I risultati
          del generatore corrispondono ai 24 vettori inglesi dell&apos;implementazione di
          riferimento (
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ), che i test dello strumento controllano uno per uno.
        </P>
      </Section>

      <Section title="Dalla mnemonica agli indirizzi">
        <P>
          Una mnemonica diventa un insieme di indirizzi tramite il seed e un percorso di
          derivazione. Per Ethereum il percorso abituale è <C>m/44&apos;/60&apos;/0&apos;/0/0</C>:
          purpose 44 (BIP44), coin type 60 (Ether), account 0, la catena esterna 0 e
          l&apos;indice di indirizzo 0. L&apos;apostrofo indica un passaggio hardened. Aumenta
          l&apos;ultimo numero per ottenere l&apos;indirizzo successivo dello stesso wallet.
        </P>
        <Table
          head={["Percorso", "Indirizzo per la frase di test tutta a zero"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          Per{" "}
          <ToolLink id="multi-chain-address-deriver" locale="it">
            derivare indirizzi da una mnemonica
          </ToolLink>
          , usa il derivatore di indirizzi multi-chain: accetta una frase da 12 o 24 parole e un
          percorso e mostra l&apos;indirizzo EVM, che è lo stesso su Ethereum, BSC, Polygon,
          Arbitrum, Optimism, Avalanche e Base. Non verifica il checksum, quindi valida prima la
          frase qui; una parola scritta male ma esistente ti dà comunque un indirizzo, solo che è
          di un wallet diverso. Se hai già una chiave privata grezza, lo strumento{" "}
          <ToolLink id="private-key-to-address" locale="it">
            da chiave privata a indirizzo
          </ToolLink>{" "}
          salta il passaggio della mnemonica.
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="Regole di sicurezza per le seed phrase">
        <List>
          <Item>
            Una seed phrase è il wallet. Chiunque la veda può spostare tutti gli asset su tutti gli
            indirizzi che ne derivano, su ogni chain.
          </Item>
          <Item>
            Scrivi nei siti web, compreso questo, solo frasi di test. Genera la frase di un wallet
            reale su un hardware wallet o su una macchina offline, e scrivila su carta o su
            metallo, non in un&apos;app di note o in un documento nel cloud.
          </Item>
          <Item>
            Non condividere mai una frase con il personale di supporto, con siti di airdrop o con
            pop-up del browser. Nessun servizio legittimo te la chiede.
          </Item>
          <Item>
            Non inventare una frase scegliendo le parole da solo. Le scelte umane hanno poca
            entropia, e l&apos;ultima parola non supererebbe quasi mai il checksum.
          </Item>
          <Item>
            Una frase incollata in una pagina web, in una chat o finita in uno screenshot va
            considerata bruciata: sposta i fondi su un nuovo wallet.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come controllo se una seed phrase è valida?",
      answer:
        "Passa lo strumento in modalità Valida, incolla la frase e premi Valida mnemonica. Controlla che ci siano 12, 15, 18, 21 o 24 parole, che ogni parola sia nella lista inglese BIP39 e che il checksum SHA-256 corrisponda. Fallo solo con frasi di test, mai con una frase che custodisce fondi reali.",
    },
    {
      question: "Cos'è un checksum BIP39?",
      answer:
        "Sono i primi ENT/32 bit dell'hash SHA-256 dell'entropia, aggiunti prima che i bit vengano divisi in parole: 4 bit per una frase da 12 parole e 8 bit per una frase da 24 parole. Un wallet lo ricalcola durante l'importazione, così la maggior parte degli errori di battitura e delle parole scambiate viene intercettata prima che tu ripristini il wallet sbagliato.",
    },
    {
      question: "Perché in una frase da 12 parole solo alcune ultime parole sono valide?",
      answer:
        "L'ultima parola contiene 7 bit di entropia e i 4 bit di checksum, e il checksum dipende da tutta l'entropia che la precede. Con le prime 11 parole fissate, solo 128 delle 2048 parole danno un checksum corrispondente. In una frase da 24 parole l'ultima parola porta 8 bit di checksum, quindi vanno bene solo 8 parole.",
    },
    {
      question: "Qual è la differenza tra 12 e 24 parole?",
      answer:
        "Una frase da 12 parole codifica 128 bit di entropia più un checksum da 4 bit, e una frase da 24 parole codifica 256 bit più un checksum da 8 bit. Oggi entrambe sono ben oltre la portata di un attacco a forza bruta; 24 parole danno un margine più ampio al prezzo di più parole da conservare. BIP39 definisce anche frasi da 15, 18 e 21 parole, e questo strumento genera tutte e cinque le lunghezze.",
    },
    {
      question: "Come converto una mnemonica in un indirizzo Ethereum?",
      answer:
        "La frase viene trasformata in un seed da 512 bit con PBKDF2-HMAC-SHA512, poi una chiave BIP32 viene derivata lungo un percorso, di solito m/44'/60'/0'/0/0 per il primo indirizzo Ethereum. Questa pagina non esegue quel passaggio; lo fa il derivatore di indirizzi multi-chain di questo sito, con mnemonicToAccount di viem.",
    },
    {
      question: "È sicuro inserire la mia seed phrase online?",
      answer:
        "No. Questo strumento elabora la frase nel tuo browser e non la invia né la salva, ma qualsiasi pagina web, estensione del browser o malware sulla tua macchina potrebbe comunque leggere ciò che scrivi. Usa gli strumenti online solo con frasi di test, e conserva le seed phrase reali su un hardware wallet o offline.",
    },
  ],
};
