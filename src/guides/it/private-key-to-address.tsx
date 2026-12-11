import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Da chiave privata a indirizzo Ethereum",
  features: [
    "Deriva l'indirizzo Ethereum con checksum di una chiave privata secp256k1",
    "Accetta 64 caratteri hex con o senza prefisso 0x",
    "Campo della chiave mascherato",
    "Genera una chiave casuale da 32 byte con crypto.getRandomValues",
    "Spiega i formati non validi e le chiavi fuori intervallo",
    "Funziona nel browser senza richieste di rete",
  ],
  body: (
    <>
      <Section title="Ottieni l'indirizzo di una chiave privata">
        <P>
          Incolla una chiave privata in <strong>Chiave privata (hex)</strong> e premi{" "}
          <strong>Converti in indirizzo</strong>. L&apos;indirizzo compare in{" "}
          <strong>Indirizzo pubblico</strong>, nella forma con checksum EIP-55 e con un pulsante
          per copiarlo. Il campo della chiave è un campo password, quindi la chiave è mascherata
          sullo schermo.
        </P>
        <P>
          <strong>Genera casuale</strong> riempie il campo con 32 byte casuali presi da{" "}
          <C>crypto.getRandomValues</C> del browser. Non li converte: premi{" "}
          <strong>Converti in indirizzo</strong> per vedere l&apos;indirizzo.{" "}
          <strong>Reimposta</strong> svuota la chiave e il risultato.
        </P>
        <P>
          Provalo con la chiave demo 1, la più piccola chiave privata valida. È una chiave demo
          banalmente indovinabile: chiunque può firmare con essa e i bot svuotano in pochi
          secondi qualsiasi fondo inviato al suo indirizzo, quindi non deve mai custodire fondi.
          Usala solo per imparare e fare test.
        </P>
        <Pre label="Chiave demo 1 (non inviarle mai fondi)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="Come viene derivato l'indirizzo">
        <P>
          Una chiave privata Ethereum è un numero a 256 bit <C>k</C> con <C>1 ≤ k &lt; n</C>,
          dove <C>n</C> è l&apos;ordine della curva{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> (SEC 2). L&apos;indirizzo
          si ottiene in tre passaggi:
        </P>
        <List ordered>
          <Item>
            <strong>Chiave pubblica.</strong> Moltiplica il punto generatore della curva per{" "}
            <C>k</C>. Il risultato è un punto (x, y), di solito scritto in forma non compressa
            come <C>0x04</C> seguito dalla x da 32 byte e dalla y da 32 byte.
          </Item>
          <Item>
            <strong>Hash.</strong> Calcola il Keccak-256 dei 64 byte di x e y, senza il prefisso{" "}
            <C>0x04</C>.
          </Item>
          <Item>
            <strong>Indirizzo.</strong> Tieni gli ultimi 20 byte dell&apos;hash e scrivili con il{" "}
            <ToolLink id="address-checksum" locale="it">
              checksum EIP-55
            </ToolLink>
            .
          </Item>
        </List>
        <Pre label="Chiave 1 passo per passo">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          Con <C>k = 1</C> la chiave pubblica è il punto generatore stesso, ed è per questo che
          la sua coordinata x, <C>79be667e...</C>, compare nella specifica di secp256k1.
        </P>
        <P>
          Ogni passaggio è a senso unico. Puoi andare dalla chiave all&apos;indirizzo, ma non
          tornare indietro: un indirizzo non rivela né la chiave pubblica (finché l&apos;account
          non firma qualcosa) né la chiave privata. Lo strumento esegue tutti e tre i passaggi
          con <C>privateKeyToAddress</C> di viem.
        </P>
      </Section>

      <Section title="Cosa accetta lo strumento e quali errori mostra">
        <Table
          head={["Input", "Risultato"]}
          rows={[
            ["64 caratteri hex, con o senza 0x, cifre minuscole o maiuscole", "L'indirizzo"],
            ["Campo vuoto", <C key="e">Errore: Inserisci una chiave privata</C>],
            [
              "Lunghezza sbagliata, un carattere non hex, un prefisso 0X maiuscolo o uno spazio iniziale",
              <C key="e">
                Errore: Formato della chiave privata non valido. Deve essere di 64 caratteri hex
                (con o senza prefisso 0x)
              </C>,
            ],
            ["Zero, o un numero pari o superiore all'ordine della curva n", "L'errore di intervallo della libreria, qui sotto"],
          ]}
        />
        <P>
          Non tutte le stringhe hex da 64 caratteri sono chiavi. Tutti zeri, o qualsiasi valore
          da <C>n</C> fino a <C>0xff...ff</C>, vengono rifiutati con l&apos;errore della libreria
          secp256k1 sottostante, che stampa n in decimale:
        </P>
        <Pre label="Chiave 0x00...00">{`
Errore: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          In esadecimale, n è{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>. Un valore
          casuale da 32 byte finisce fuori dall&apos;intervallo con una probabilità di circa 1 su
          2<sup>128</sup>, quindi in pratica solo i valori costruiti a mano incappano in questo
          errore.
        </P>
        <SubSection title="Cosa non accetta">
          <P>
            Lo strumento accetta solo una chiave grezza. Una seed phrase passa prima per la
            derivazione BIP-32; per quella usa il{" "}
            <ToolLink id="multi-chain-address-deriver" locale="it">
              derivatore di indirizzi multi-chain
            </ToolLink>
            . I file JSON keystore cifrati, le chiavi WIF di Bitcoin e le chiavi estese (
            <C>xprv</C>) non sono supportati, e lo strumento mostra solo l&apos;indirizzo, non la
            chiave pubblica.
          </P>
        </SubSection>
      </Section>

      <Section title="Sicurezza della chiave privata">
        <List>
          <Item>
            Chi ha la chiave controlla l&apos;account su ogni chain EVM. Non esiste un reset né
            un servizio di assistenza.
          </Item>
          <Item>
            Non incollare mai una chiave che custodisce fondi reali in un sito web che non hai
            verificato, compreso questo. Lo strumento funziona nel tuo browser e non invia nulla,
            ma estensioni del browser, gestori degli appunti e malware possono leggere ciò che
            incolli.
          </Item>
          <Item>
            Per una chiave reale, deriva l&apos;indirizzo offline: nel codice con una libreria
            come viem, su una macchina di cui ti fidi, leggendo la chiave dall&apos;ambiente invece
            di scriverla nel sorgente.
          </Item>
          <Item>
            Una chiave scritta in una pagina web, in una chat, in uno screenshot o in un commit
            git va considerata compromessa: sposta i fondi su un nuovo account.
          </Item>
          <Item>
            Le chiavi create con <strong>Genera casuale</strong> vanno bene per gli account di
            test, ma esistono solo in questa pagina; nulla le salva.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="Privacy e strumenti correlati">
        <P>
          La derivazione avviene interamente nel tuo browser. Lo strumento non fa richieste di
          rete, non salva la chiave e non cerca l&apos;indirizzo su nessuna chain.
        </P>
        <P>
          Per firmare e verificare messaggi con un account di test, vedi il{" "}
          <ToolLink id="signature-verifier" locale="it">
            verificatore di firme
          </ToolLink>
          . Per creare una seed phrase di test, usa il{" "}
          <ToolLink id="mnemonic-generator" locale="it">
            generatore di mnemoniche BIP39
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come ottengo un indirizzo Ethereum da una chiave privata?",
      answer:
        "Calcola la chiave pubblica secp256k1 della chiave privata, calcola l'hash Keccak-256 dei suoi 64 byte e tieni gli ultimi 20 byte. Lo strumento lo fa quando incolli una chiave hex da 64 caratteri e premi Converti in indirizzo, e scrive il risultato nella forma con checksum EIP-55.",
    },
    {
      question: "È sicuro incollare la mia chiave privata in questo strumento?",
      answer:
        "Lo strumento funziona nel tuo browser e non fa richieste di rete, ma non dovresti comunque mai incollare una chiave che custodisce fondi reali in un sito web che non hai verificato. Qui usa chiavi di test e deriva gli indirizzi reali offline con una libreria su una macchina fidata.",
    },
    {
      question: "Perché la mia chiave privata viene rifiutata?",
      answer:
        "Lo strumento si aspetta esattamente 64 caratteri hex con un prefisso 0x minuscolo facoltativo e senza spazi. Viene rifiutata anche una chiave tutta a zero o un valore pari o superiore all'ordine della curva secp256k1, perché non è una chiave privata valida.",
    },
    {
      question: "Posso risalire alla chiave privata a partire da un indirizzo?",
      answer:
        "No. L'indirizzo è la fine di una catena di passaggi a senso unico: la moltiplicazione su curva ellittica e un hash Keccak-256. Nessuno dei due si può invertire in pratica.",
    },
  ],
};
