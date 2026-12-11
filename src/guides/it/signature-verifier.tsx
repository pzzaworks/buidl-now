import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Verificatore di firme Ethereum (personal_sign)",
  features: [
    "Recupera l'indirizzo del firmatario dalla firma di un messaggio personal_sign EIP-191",
    "Confronto facoltativo con un indirizzo del firmatario atteso",
    "Accetta firme da 65 byte con v pari a 27/28 o 0/1, e firme compatte EIP-2098 da 64 byte",
    "Messaggi di errore chiari per firme malformate e indirizzi attesi non validi",
    "Messaggi su più righe, come il testo di Sign-In with Ethereum",
    "Funziona nel browser con recoverMessageAddress di viem, senza richieste di rete",
  ],
  body: (
    <>
      <Section title="Verifica un messaggio firmato">
        <P>
          Incolla il testo esatto che è stato firmato in <strong>Messaggio originale</strong> e la
          firma in <strong>Firma (65 o 64 byte in hex)</strong>, poi premi{" "}
          <strong>Verifica firma</strong>. Lo strumento recupera l&apos;indirizzo che ha prodotto
          la firma e lo mostra in <strong>Indirizzo del firmatario recuperato</strong>.
        </P>
        <P>
          Se compili anche <strong>Indirizzo del firmatario atteso (opzionale)</strong>, lo
          strumento verifica che sia un indirizzo valido, confronta i due ignorando maiuscole e
          minuscole e mostra <strong>La firma corrisponde all&apos;indirizzo atteso</strong> o{" "}
          <strong>La firma non corrisponde all&apos;indirizzo atteso</strong>. I risultati cambiano
          solo quando premi di nuovo il pulsante; <strong>Reimposta</strong> svuota tutti i campi.
        </P>
        <P>
          Provalo con una firma prodotta dalla chiave privata demo{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>. È una chiave
          demo banalmente indovinabile con cui chiunque può firmare, quindi il suo indirizzo non
          deve mai contenere fondi:
        </P>
        <Pre label="Esempio">{`
Message    Hello, Ethereum!
Signature  ${signature}
Recovered  ${signer}
`}</Pre>
      </Section>

      <Section title="Cosa viene firmato: personal_sign EIP-191">
        <P>
          Lo strumento verifica le firme create con <C>personal_sign</C> (in viem,{" "}
          <C>signMessage</C>; in ethers, <C>signer.signMessage</C>). Queste seguono la versione{" "}
          <C>0x45</C> di <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext>: il
          wallet non firma direttamente il tuo testo, ma l&apos;hash Keccak-256 di una sua
          versione con un prefisso.
        </P>
        <Pre label="EIP-191 versione 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" is 16 bytes, so the wallet hashes
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          La lunghezza è il numero di byte UTF-8, scritto in decimale. Il prefisso impedisce che
          un messaggio firmato possa mai essere una transazione valida. Dall&apos;hash e dalla
          firma, il recupero ECDSA su{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> fornisce la chiave
          pubblica, e da questa l&apos;indirizzo.
        </P>
        <SubSection title="Il recupero restituisce sempre un indirizzo">
          <P>
            Il recupero ECDSA non fallisce quando il messaggio è sbagliato; restituisce un
            indirizzo diverso. Basta uno spazio finale o una lettera minuscola:
          </P>
          <Table
            head={["Messaggio", "Indirizzo recuperato"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (spazio finale)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            Quindi un indirizzo recuperato da solo non prova nulla. Compila sempre
            l&apos;indirizzo atteso, oppure confronta tu il risultato con l&apos;account che ti
            aspetti.
          </P>
        </SubSection>
      </Section>

      <Section title="Formati accettati e messaggi di errore">
        <List>
          <Item>
            <strong>Firma:</strong> 65 byte come 130 caratteri hex, r poi s poi v. v può essere
            27/28 (<C>1b</C>/<C>1c</C>) o 0/1. Una firma high-s viene accettata e recupera lo
            stesso firmatario, anche se molti contratti la rifiutano. Il prefisso <C>0x</C> è
            facoltativo e gli spazi o gli a capo attorno alla firma vengono ignorati.
          </Item>
          <Item>
            <strong>Firme compatte:</strong> 64 byte (128 caratteri hex) vengono letti come firma
            compatta <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>, r seguito
            da <C>yParityAndS</C>, dove il bit più alto della seconda word è la parità y. Sotto
            l&apos;indirizzo recuperato lo strumento annota{" "}
            <C>Letta come firma compatta EIP-2098 di 64 byte: la parità Y deriva dal bit più alto
            dei secondi 32 byte.</C> <C>Hello World!</C> firmato con la chiave demo ha la forma
            compatta{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>{" "}
            e recupera <C>{signer}</C>.
          </Item>
          <Item>
            <strong>Indirizzo atteso:</strong> deve essere un indirizzo valido. Il minuscolo
            funziona, ma un indirizzo con maiuscole e minuscole miste e un checksum EIP-55 errato,
            o qualsiasi altro testo non valido, viene rifiutato con{" "}
            <C>L&apos;indirizzo del firmatario atteso non è un indirizzo valido. Usa 0x seguito da
            40 caratteri hex; con maiuscole e minuscole miste il checksum EIP-55 deve essere
            corretto.</C>
          </Item>
        </List>
        <P>In tutti gli altri casi compare un errore invece di un risultato:</P>
        <Table
          head={["Input", "Errore"]}
          rows={[
            ["Messaggio vuoto", <C key="e">Inserisci il messaggio che è stato firmato.</C>],
            ["Firma vuota", <C key="e">Inserisci la firma.</C>],
            [<C key="i">0x1234zz</C>, <C key="e">La firma non è una stringa esadecimale.</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                La firma deve essere di 65 byte (130 caratteri hex) o una firma compatta EIP-2098
                di 64 byte (128 caratteri hex), ma ha 4 caratteri hex.
              </C>,
            ],
            [
              "v = 37 (un valore di transazione EIP-155)",
              <C key="e">Valore v non supportato 37: una firma di messaggio usa 27 o 28 (oppure 0 o 1).</C>,
            ],
            [
              "r o s fuori dall'ordine della curva",
              <span key="e">
                <C>Impossibile recuperare un firmatario:</C> seguito dal motivo
              </span>,
            ],
          ]}
        />
        <P>
          Per esaminare le parti di una firma, il{" "}
          <ToolLink id="ecdsa-signature" locale="it">parser di firme ECDSA</ToolLink> la divide in
          r, s e v.
        </P>
        <SubSection title="I messaggi sono sempre testo">
          <P>
            Il campo del messaggio viene sottoposto a hash come testo UTF-8, byte per byte, a capo
            compresi. Un messaggio come <C>0x1234</C> sono i sei caratteri, non due byte. Se
            l&apos;app ha firmato byte grezzi (<C>signMessage({"{ message: { raw } }"})</C> di
            viem), lo strumento recupera un indirizzo diverso: per i byte <C>0x1234</C> firmati
            con la chiave demo mostra <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Cosa questo strumento non verifica">
        <List>
          <Item>
            <strong>Typed data EIP-712</strong> (<C>eth_signTypedData_v4</C>, permit, ordini).
            L&apos;hash viene costruito in modo diverso; calcolalo con l&apos;
            <ToolLink id="eip712-hasher" locale="it">hasher di messaggi EIP-712</ToolLink>.
          </Item>
          <Item>
            <strong>Firme su un hash grezzo da 32 byte</strong> senza il prefisso EIP-191.
          </Item>
          <Item>
            <strong>Wallet smart contract</strong> come Safe. Vengono verificati on chain con{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext>{" "}
            <C>isValidSignature</C>, che richiede una chiamata RPC. Questo strumento funziona
            offline, quindi la firma di un contract wallet non recupera l&apos;indirizzo del
            wallet.
          </Item>
          <Item>
            <strong>Regole di Sign-In with Ethereum.</strong> Un messaggio SIWE è semplice testo{" "}
            <C>personal_sign</C>, quindi lo strumento può recuperarne il firmatario se incolli
            l&apos;intero messaggio con i suoi a capo, ma non controlla dominio, nonce o scadenza.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="Privacy">
        <P>
          Il recupero avviene nel tuo browser con <C>recoverMessageAddress</C> di viem. Lo
          strumento non effettua richieste di rete e non salva nulla. Una firma rivela la chiave
          pubblica del firmatario ma non quella privata, quindi verificarne una qui non espone
          nulla di segreto.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come verifico un messaggio firmato Ethereum?",
      answer:
        "Incolla il messaggio esatto e la firma da 65 byte (o una firma compatta EIP-2098 da 64 byte), aggiungi l'indirizzo che ti aspetti e premi Verifica firma. Lo strumento recupera il firmatario dall'hash personal_sign EIP-191 e ti dice se corrisponde all'indirizzo atteso.",
    },
    {
      question: "Perché l'indirizzo recuperato non corrisponde?",
      answer:
        "Il più delle volte il messaggio differisce per un carattere, uno spazio o un a capo, e il recupero restituisce quindi un indirizzo diverso. Altre cause sono una firma su typed data EIP-712 o su byte grezzi, oppure un wallet smart contract, casi che questo strumento non verifica.",
    },
    {
      question: "Quali formati di firma accetta il verificatore?",
      answer:
        "Una firma r, s, v da 65 byte con v pari a 27, 28, 0 o 1, oppure una firma compatta EIP-2098 da 64 byte. Il prefisso 0x è facoltativo e gli spazi attorno vengono ignorati. Qualsiasi altra lunghezza, un carattere non hex o un altro valore di v mostra un errore che spiega cosa non va.",
    },
    {
      question: "Questo strumento può verificare firme EIP-712 o di wallet smart contract?",
      answer:
        "No. Gestisce solo firme personal_sign (EIP-191) di account normali. I typed data usano un hash diverso, e i contract wallet vengono verificati on chain tramite EIP-1271.",
    },
  ],
};
