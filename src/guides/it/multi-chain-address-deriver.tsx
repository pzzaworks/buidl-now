import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "Predefinito; primo indirizzo (account #0 di Hardhat)"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "Secondo indirizzo (account #1)"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "Terzo indirizzo (account #2)"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "Secondo account, primo indirizzo"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "Struttura legacy a quattro livelli"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "Derivatore di indirizzi EVM multi-chain",
  features: [
    "Deriva un indirizzo EVM da una mnemonica da 12, 15, 18, 21 o 24 parole o da una chiave privata",
    "Controlla la frase con la lista di parole inglese BIP-39 e con il checksum prima di derivare",
    "Ignora maiuscole/minuscole e spazi o a capo in eccesso nella frase",
    "Percorso di derivazione BIP-32 personalizzato, predefinito m/44'/60'/0'/0/0",
    "Percorsi Ethereum comuni con un clic",
    "Mostra l'indirizzo per Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche e Base con link agli explorer",
    "Campo della chiave privata mascherato",
    "Funziona nel browser senza richieste di rete",
  ],
  body: (
    <>
      <Section title="Deriva un indirizzo EVM da una seed phrase o da una chiave">
        <P>
          Scegli il <strong>Tipo di input</strong>: <strong>Frase mnemonica</strong> (il
          predefinito) o <strong>Chiave privata</strong>. Per una frase, scrivi le parole e, se
          serve, cambia il <strong>Percorso di derivazione</strong>; per una chiave, incolla 64
          caratteri hex con o senza <C>0x</C> nel campo mascherato. Premi{" "}
          <strong>Deriva indirizzi</strong>.
        </P>
        <P>
          Sotto <strong>Indirizzi su tutte le chain</strong> lo strumento elenca Ethereum (chain
          ID 1), BSC (56), Polygon (137), Arbitrum (42161), Optimism (10), Avalanche C-Chain
          (43114) e Base (8453). Ogni scheda ha un pulsante per copiare e un link{" "}
          <strong>Visualizza su Explorer</strong>. Sotto le schede,{" "}
          <strong>Percorsi di derivazione comuni</strong> offre quattro percorsi con un pulsante{" "}
          <strong>Usa</strong>; questo riempie solo il campo del percorso, quindi premi di nuovo{" "}
          <strong>Deriva indirizzi</strong> per vedere il nuovo indirizzo.{" "}
          <strong>Reimposta e cancella dati</strong> svuota gli input e i risultati.
        </P>
        <P>
          Tutte e sette le schede mostrano sempre lo stesso indirizzo. Lo strumento deriva un
          solo indirizzo in stile Ethereum ed elenca le chain che lo usano; non produce indirizzi
          Bitcoin, Solana, Cosmos o di altre reti non EVM. L&apos;account è lo stesso su ogni
          chain, ma saldi, nonce e stato dei contratti sono separati.
        </P>
      </Section>

      <Section title="Esempio con la frase di test pubblica">
        <P>
          La frase qui sotto è quella predefinita di Hardhat e Anvil. È pubblicata ovunque e
          qualsiasi cosa inviata ai suoi indirizzi su una rete pubblica viene sottratta nel giro
          di pochi secondi, quindi usala solo per imparare e fare test.
        </P>
        <Pre label="Mnemonica di test pubblica">{testPhrase}</Pre>
        <Table head={["Percorso", "Indirizzo", "Nota"]} rows={pathRows} />
        <P>
          La frase supera i controlli della lista di parole e del checksum. Passando a{" "}
          <strong>Chiave privata</strong> e incollando la chiave privata dell&apos;account #0, la
          prima chiave che Hardhat e Anvil stampano all&apos;avvio, si ottiene lo stesso{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C> del percorso predefinito, perché è
          proprio con quel percorso che la chiave è stata derivata dalla frase.
        </P>
      </Section>

      <Section title="Come una frase diventa un indirizzo">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            espande la frase in un seed da 64 byte con PBKDF2-HMAC-SHA512, 2048 round, con salt{" "}
            <C>mnemonic</C> più una passphrase facoltativa.
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            trasforma il seed in una master key e percorre il path un livello alla volta. Un
            apostrofo indica un livello hardened.
          </Item>
          <Item>
            La chiave alla fine del percorso dà l&apos;indirizzo: chiave pubblica secp256k1,
            Keccak-256, ultimi 20 byte.
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          fissa il significato di ogni livello:{" "}
          <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>. Il
          purpose è 44, e il coin type 60 è Ether nel registro{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>
          . Le reti EVM come BSC e Polygon riutilizzano il coin type 60, ed è per questo che una
          frase dà lo stesso indirizzo su tutte.
        </P>
        <SubSection title="Quale percorso usa il mio wallet?">
          <P>
            La maggior parte dei wallet, compresi MetaMask e gli account di test di Hardhat e
            Anvil, conta gli indirizzi nell&apos;ultimo livello:{" "}
            <C>m/44&apos;/60&apos;/0&apos;/0/i</C>. Ledger Live invece conta gli account nel terzo
            livello: <C>m/44&apos;/60&apos;/i&apos;/0/0</C>. Le configurazioni più vecchie di
            Ledger e MyEtherWallet usavano quattro livelli, <C>m/44&apos;/60&apos;/0&apos;/i</C>.
            Se un wallet ripristinato mostra un account vuoto, prova queste strutture prima di
            concludere che la frase sia sbagliata.
          </P>
          <P>
            Il campo accetta qualsiasi percorso BIP-32, compresi altri coin type. Con{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C> (il coin type di Bitcoin) lo strumento stampa
            comunque un indirizzo Ethereum, <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C> per
            la frase di test, non un indirizzo Bitcoin.
          </P>
        </SubSection>
      </Section>

      <Section title="Regole di input e messaggi di errore">
        <List>
          <Item>
            <strong>12, 15, 18, 21 o 24 parole.</strong> Qualsiasi altro numero dà, per esempio,{" "}
            <C>La mnemonica deve avere 12, 15, 18, 21 o 24 parole (ricevute: 3)</C>.
          </Item>
          <Item>
            <strong>Maiuscole e spazi non contano.</strong> La frase viene normalizzata in
            Unicode NFKD e convertita in minuscolo, e qualsiasi sequenza di spazi, tabulazioni o a
            capo conta come un unico separatore. <C>Test test test ... junk</C> con la T
            maiuscola, la frase tutta in maiuscolo, una parola per riga o uno spazio finale
            derivano tutti l&apos;account #0, <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>.
            Le tastiere del telefono che mettono la maiuscola alla prima parola non creano
            problemi.
          </Item>
          <Item>
            <strong>Ogni parola deve essere nella lista di parole inglese BIP-39.</strong> Le
            parole sconosciute vengono elencate nell&apos;errore, quindi <C>junky</C> al posto di{" "}
            <C>junk</C> dà <C>Non presenti nella lista di parole BIP-39 inglese: junky</C>.
          </Item>
          <Item>
            <strong>Il checksum deve corrispondere.</strong> L&apos;ultima parola porta alcuni
            bit di checksum SHA-256 calcolato sulle altre, il che intercetta la maggior parte
            delle parole scambiate o sbagliate. Dodici volte <C>test</C> usa solo parole valide ma
            non supera il controllo:{" "}
            <C>Checksum BIP-39 non valido: tutte le parole sono nella lista, ma la frase non torna. Cerca una parola scritta male, scambiata o mancante.</C>{" "}
            Un errore di battitura che supera comunque il checksum (circa 1 su 16 con 12 parole)
            deriva un wallet diverso, quindi confronta il risultato con l&apos;indirizzo che ti
            aspetti.
          </Item>
          <Item>
            <strong>Nessuna passphrase.</strong> Un wallet protetto da una passphrase BIP-39 (la
            «venticinquesima parola») deriva indirizzi diversi, che questo strumento non può
            riprodurre.
          </Item>
          <Item>
            <strong>Errori nel percorso.</strong> Un percorso che non inizia con <C>m</C> dà{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>. In modalità chiave
            privata il percorso viene ignorato.
          </Item>
          <Item>
            <strong>Errori nella chiave privata.</strong> Un campo vuoto dà{" "}
            <C>La chiave privata è obbligatoria</C>, una lunghezza sbagliata dà{" "}
            <C>Lunghezza della chiave privata non valida (deve essere di 64 caratteri hex)</C>, e
            i caratteri non hex danno il messaggio della libreria{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>.
          </Item>
        </List>
      </Section>

      <Section title="Sicurezza e privacy">
        <P>
          Lo strumento deriva tutto nel tuo browser con <C>mnemonicToAccount</C> e{" "}
          <C>privateKeyToAccount</C> di viem. Non fa richieste di rete e non salva nulla. Un link{" "}
          <strong>Visualizza su Explorer</strong> apre l&apos;explorer in una nuova scheda solo
          quando ci clicchi, e gli invia l&apos;indirizzo, mai la frase o la chiave.
        </P>
        <P>
          Una seed phrase controlla tutti gli indirizzi su tutti i percorsi e su tutte le chain.
          Non scriverne mai una che custodisce fondi reali in un sito web che non hai verificato,
          compreso questo: estensioni e malware possono leggere la pagina. Qui usa frasi di test,
          e deriva gli indirizzi reali su un hardware wallet o offline con una libreria. Una frase
          incollata in una pagina web va considerata esposta.
        </P>
        <P>
          Strumenti correlati:{" "}
          <ToolLink id="private-key-to-address" locale="it">
            da chiave privata a indirizzo
          </ToolLink>{" "}
          per una singola chiave, e il convertitore di{" "}
          <ToolLink id="address-checksum" locale="it">
            checksum degli indirizzi
          </ToolLink>{" "}
          per controllare un indirizzo che hai copiato.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Il mio indirizzo è lo stesso su ogni chain EVM?",
      answer:
        "Sì. Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche C-Chain e Base derivano l'indirizzo dalla stessa chiave nello stesso modo, quindi una chiave o una frase dà un unico indirizzo su tutte. Saldi, nonce e stato dei contratti restano comunque separati per ogni chain.",
    },
    {
      question: "Quale percorso di derivazione usa MetaMask?",
      answer:
        "MetaMask usa m/44'/60'/0'/0/i, dove i vale 0 per il primo indirizzo, 1 per il secondo e così via. Questo è anche il percorso predefinito dello strumento. Ledger Live invece usa m/44'/60'/i'/0/0.",
    },
    {
      question: "Perché la mia seed phrase dà un indirizzo diverso da quello del mio wallet?",
      answer:
        "Di solito il wallet usa un altro percorso di derivazione o ha una passphrase BIP-39. Lo strumento rifiuta le parole sconosciute e le frasi che non superano il checksum BIP-39, ma un errore di battitura che per caso supera il checksum deriva comunque un wallet diverso, dall'aspetto valido. Maiuscole/minuscole e spazi non fanno differenza.",
    },
    {
      question: "Questo strumento può derivare indirizzi Bitcoin o Solana?",
      answer:
        "No. Deriva un solo indirizzo EVM e lo elenca per sette chain EVM. Cambiare il coin type nel percorso produce comunque un indirizzo in stile Ethereum.",
    },
    {
      question: "È sicuro inserire qui la mia mnemonica?",
      answer:
        "Lo strumento funziona nel tuo browser e non fa richieste di rete, ma una frase che custodisce fondi reali non andrebbe mai scritta in un sito web. Qui usa frasi di test e deriva gli indirizzi reali su un hardware wallet o offline.",
    },
  ],
};
