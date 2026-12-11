import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "Generatore di typed data per permit ERC-20 (EIP-2612)",
  features: [
    "Costruisce i typed data Permit EIP-2612 in JSON eth_signTypedData_v4",
    "Calcola il domain separator, lo struct hash del Permit e il digest EIP-712",
    "Convalida campo per campo indirizzi (con checksum EIP-55), valori uint256 e chain ID",
    "Esempio con USDC su Ethereum in un clic",
    "Imposta la scadenza a 24 ore da adesso",
    "Snippet viem che firma in un wallet e chiama permit()",
    "Non chiede mai una chiave privata",
  ],
  body: (
    <>
      <Section title="Costruisci un permit da firmare">
        <P>
          Compila il dominio del token (<strong>Nome del token</strong>, <strong>Versione</strong>,{" "}
          <strong>Chain ID</strong>,{" "}
          <strong>Indirizzo del contratto del token (verifyingContract)</strong>) e
          l&apos;approvazione (<strong>Indirizzo del proprietario</strong>,{" "}
          <strong>Indirizzo dello spender</strong>, <strong>Valore (unità raw)</strong>,{" "}
          <strong>Nonce</strong>, <strong>Scadenza (secondi Unix)</strong>), poi premi{" "}
          <strong>Genera dati tipizzati e digest</strong>. <strong>Carica l&apos;esempio USDC</strong>{" "}
          compila USDC su Ethereum con un&apos;approvazione a Permit2 di Uniswap e lo genera
          subito.
        </P>
        <P>Lo strumento restituisce:</P>
        <List>
          <Item>
            <strong>Digest EIP-712 (ciò che firma il proprietario)</strong>, il valore di 32 byte
            che un wallet firma;
          </Item>
          <Item>
            <strong>Domain separator</strong>, da confrontare con il <C>DOMAIN_SEPARATOR()</C> del
            token;
          </Item>
          <Item>
            <strong>Struct hash del Permit</strong>, l&apos;hash dell&apos;approvazione stessa;
          </Item>
          <Item>
            <strong>Dati tipizzati (JSON eth_signTypedData_v4)</strong>, pronti per una richiesta
            al wallet;
          </Item>
          <Item>
            uno snippet viem che chiede a un wallet connesso di firmare e poi chiama{" "}
            <C>permit()</C>.
          </Item>
        </List>
        <P>
          Lo strumento non firma nulla e non ha un campo per la chiave privata. Il proprietario
          firma i typed data nel proprio wallet, e lo snippet separa la firma in <C>v</C>, <C>r</C>{" "}
          e <C>s</C> per la chiamata al contratto.
        </P>
      </Section>

      <Section title="Come funzionano i permit EIP-2612">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> aggiunge{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C> a ERC-20. Invece di inviare una
          transazione <C>approve</C>, il proprietario firma un messaggio{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext>, e chiunque può
          inviarlo. Il token ricostruisce il digest, recupera il firmatario, verifica che sia il
          proprietario, controlla la scadenza, consuma il nonce e imposta l&apos;allowance. Il
          digest è:
        </P>
        <Pre label="Digest EIP-2612">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          Per <strong>Carica l&apos;esempio USDC</strong> (nome <C>USD Coin</C>, versione <C>2</C>,
          chain 1, proprietario <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, spender{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>, valore <C>1000000000</C> (1,000 USDC),
          nonce 0, scadenza <C>1893456000</C>) lo strumento stampa:
        </P>
        <Table
          caption="Hash per l'esempio USDC"
          head={["Output", "Valore"]}
          rows={[
            ["Type hash del Permit", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["Domain separator", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Struct hash del Permit", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["Digest EIP-712", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          Il domain separator è il valore che restituisce il <C>DOMAIN_SEPARATOR()</C> di USDC
          sulla mainnet Ethereum. Per vedere ogni passaggio EIP-712 per qualsiasi struct, usa
          l&apos;<ToolLink id="eip712-hasher" locale="it">hasher EIP-712</ToolLink>.
        </P>
      </Section>

      <Section title="Imposta il dominio in modo esatto">
        <P>
          Nome e versione entrano nell&apos;hash byte per byte, e lo strumento non li ripulisce
          dagli spazi. Un solo carattere sbagliato dà un domain separator diverso, la firma viene
          ricondotta a un indirizzo diverso e <C>permit()</C> va in revert. Con l&apos;esempio
          USDC:
        </P>
        <Table
          caption="Domain separator per valori di dominio USDC sbagliati"
          head={["Modifica", "Domain separator"]}
          rows={[
            ["Corretto (USD Coin, 2, chain 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Versione 1 invece di 2", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["Nome USDC invece di USD Coin", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["Chain ID 8453 invece di 1", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          Leggi i valori dal contratto, non da una token list: <C>name()</C>, <C>version()</C>{" "}
          quando il token ce l&apos;ha, oppure <C>eip712Domain()</C> di{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext>, che i token
          OpenZeppelin recenti implementano. La maggior parte dei token <C>ERC20Permit</C> di
          OpenZeppelin usa la versione <C>1</C>; USDC usa <C>2</C>. Se il Domain separator dello
          strumento corrisponde al <C>DOMAIN_SEPARATOR()</C> del token, il dominio è corretto.
        </P>
      </Section>

      <Section title="Regole dei campi e messaggi di errore">
        <List>
          <Item>
            <strong>Valore</strong> è espresso nell&apos;unità più piccola del token: 1 USDC (6
            decimali) è <C>1000000</C>. Converti gli importi leggibili con il{" "}
            <ToolLink id="token-decimals-converter" locale="it">convertitore di decimali dei token</ToolLink>.
            Il massimo,{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            (2^256 - 1), è un&apos;approvazione illimitata.
          </Item>
          <Item>
            <strong>Nonce</strong> deve essere uguale a <C>nonces(owner)</C> sul token in questo
            momento. Ogni permit riuscito lo incrementa, quindi una firma con un nonce vecchio non
            funziona più.
          </Item>
          <Item>
            <strong>Scadenza</strong> è un orario Unix in secondi;{" "}
            <strong>Imposta a 24 ore da adesso</strong> ne inserisce uno. Un valore in
            millisecondi viene accettato ma indica una data molto lontana nel futuro. Controllalo
            con il <ToolLink id="epoch-converter" locale="it">convertitore di epoch</ToolLink>.
          </Item>
          <Item>
            <strong>Gli indirizzi</strong> possono essere in minuscolo, e lo strumento ne calcola
            il checksum, oppure in maiuscole e minuscole con un checksum EIP-55 valido. Un checksum
            errato viene rifiutato.
          </Item>
        </List>
        <P>Ogni errore indica il campo, per esempio:</P>
        <Pre label="Messaggi di errore">{`
Indirizzo dello spender: inserisci un indirizzo valido (0x seguito da 40 cifre esadecimali, con checksum corretto se usa maiuscole e minuscole).
Valore (unità raw): inserisci un numero intero da 0 a 2^256 - 1.
Chain ID: inserisci un numero intero positivo, ad esempio 1 per Ethereum.
`}</Pre>
      </Section>

      <Section title="Token che non seguono EIP-2612">
        <P>
          Non tutti gli ERC-20 hanno <C>permit</C>, e alcuni usano un messaggio diverso. DAI sulla
          mainnet Ethereum firma <C>Permit(holder, spender, nonce, expiry, allowed)</C>, e il
          dominio di UNI non ha il campo version. Questo strumento non costruisce né l&apos;uno né
          l&apos;altro. Per i token senza permit, Permit2 di Uniswap richiede un normale approve
          verso il contratto Permit2 e poi usa i propri messaggi firmati. Controlla il sorgente del
          token prima di fare affidamento su un permit.
        </P>
      </Section>

      <Section title="Privacy e sicurezza">
        <P>
          Tutto viene calcolato nel tuo browser; lo strumento non fa richieste di rete e non legge
          nulla dalla chain. Questo significa anche che non può controllare il nonce o il dominio
          al posto tuo, quindi confrontali tu stesso con il contratto.
        </P>
        <P>
          Una firma di permit è potente quanto una transazione approve, e firmarla non costa nulla
          al proprietario, il che la rende un bersaglio di phishing comune. Prima di firmare,
          controlla spender, valore e scadenza nella richiesta del wallet. Per esaminare una firma
          in seguito,{" "}
          <ToolLink id="ecdsa-signature" locale="it">separala in r, s e v</ToolLink> oppure{" "}
          <ToolLink id="signature-verifier" locale="it">verifica chi l&apos;ha firmata</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Che cosa contiene una firma di permit EIP-2612?",
      answer:
        "Il proprietario firma il digest EIP-712 di Permit(owner, spender, value, nonce, deadline) nel dominio del token: nome, versione, chain ID e indirizzo. La funzione permit del token ricostruisce questo digest, recupera il firmatario e imposta l'allowance se il firmatario è il proprietario, il nonce corrisponde e la scadenza non è passata.",
    },
    {
      question: "Perché permit() va in revert con una firma non valida?",
      answer:
        "Di solito è sbagliato il dominio o il nonce. Confronta il Domain separator dello strumento con il DOMAIN_SEPARATOR() del token; se sono diversi, è sbagliato il nome, la versione, il chain ID o l'indirizzo del token. Poi controlla che il nonce sia uguale a nonces(owner) e che la scadenza sia ancora nel futuro.",
    },
    {
      question: "Quale versione usa USDC per il permit?",
      answer:
        "USDC su Ethereum usa il nome USD Coin e la versione 2. Con chain ID 1 e l'indirizzo di USDC questo dà il domain separator 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335, lo stesso valore restituito dal DOMAIN_SEPARATOR() di USDC.",
    },
    {
      question: "Questo strumento ha bisogno della mia chiave privata?",
      answer:
        "No. Costruisce solo i typed data e il digest. Il proprietario firma nel proprio wallet con eth_signTypedData_v4, e lo snippet viem incluso mostra come richiedere quella firma e inviare permit().",
    },
    {
      question: "Posso usarlo per i permit di DAI?",
      answer:
        "Non per DAI sulla mainnet Ethereum. Usa un permit più vecchio con holder, spender, nonce, expiry e un booleano allowed, quindi i typed data e il digest sono diversi da EIP-2612.",
    },
  ],
};
