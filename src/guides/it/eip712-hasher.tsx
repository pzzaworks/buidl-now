import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "Calcolatore di hash per typed data EIP-712",
  features: [
    "Domain separator EIP-712, struct hash e digest finale 0x1901",
    "Mostra la stringa del tipo di dominio, la stringa del tipo primario e il suo type hash",
    "Ricava EIP712Domain dai campi del dominio quando i types lo omettono",
    "Struct annidate, array, string, bytes, bytesN, interi, address e bool",
    "Messaggi di errore che indicano il campo mancante o con il tipo sbagliato",
    "Esempio Mail EIP-712 della specifica con un clic",
  ],
  body: (
    <>
      <Section title="Calcola l'hash di typed data EIP-712">
        <P>
          Incolla le quattro parti di un payload <C>signTypedData</C>: il JSON del{" "}
          <strong>domain</strong>, il JSON dei <strong>types</strong>, il JSON del{" "}
          <strong>message</strong> e il <strong>tipo primario</strong> (la struct che viene
          firmata, come <C>Permit</C> o <C>Mail</C>). Premi <strong>Calcola hash</strong> per
          ottenere il domain separator (passaggio 1), lo struct hash del messaggio (passaggio 2) e
          il digest finale che il wallet firma (passaggio 3), oltre alla stringa del tipo di
          dominio, alla stringa del tipo primario e al suo type hash. Confronta ogni valore con
          quello che calcola il tuo contratto per scoprire dove una firma va storta.
        </P>
        <P>
          Puoi omettere <C>EIP712Domain</C> dai types; in quel caso lo strumento lo costruisce a
          partire dai campi del dominio che hai compilato. Gli interi possono essere numeri JSON,
          stringhe decimali o stringhe hex 0x (usa le stringhe oltre 2^53). L&apos;hash viene
          calcolato nel tuo browser con{" "}
          <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>, senza chiamate di
          rete; lo strumento non invia né salva i tuoi dati. Calcola solo gli hash: non firma e non
          recupera un firmatario.
        </P>
      </Section>

      <Section title="Come viene costruito il digest EIP-712">
        <P>
          La <Ext href="https://eips.ethereum.org/EIPS/eip-712">specifica EIP-712</Ext> definisce
          tre passaggi annidati:
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="Passaggio 1: il domain separator">
          <P>
            Il dominio è a sua volta una struct, <C>EIP712Domain</C>, di cui si calcola
            l&apos;hash con <C>hashStruct</C>. Lega una firma a una sola app, versione, chain e
            contratto, così una firma per una testnet o per un altro contratto non può essere
            riutilizzata.
          </P>
        </SubSection>
        <SubSection title="Passaggio 2: typeHash ed encodeData">
          <P>
            Il type hash è il keccak256 della stringa del tipo, per esempio{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>.
            encodeData scrive poi ogni campo come una parola di 32 byte nell&apos;ordine in cui il
            tipo li elenca, e il keccak256 di type hash più parole è lo struct hash.
          </P>
        </SubSection>
        <SubSection title="Passaggio 3: il prefisso 0x1901 e il digest finale">
          <P>
            EIP-712 è una versione dello standard per dati firmati{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext>: <C>0x19</C> indica
            dati firmati che non possono essere una transazione RLP valida, e il byte di versione{" "}
            <C>0x01</C> dice che i 32 byte successivi sono un domain separator. Il digest è il
            keccak256 di quei 66 byte più lo struct hash di 32 byte.
          </P>
        </SubSection>
      </Section>

      <Section title="I campi di EIP712Domain (e quali puoi omettere)">
        <Table
          head={["Campo", "Tipo", "Significato"]}
          rows={[
            [<C key="c">name</C>, "string", "Nome dell'app o del protocollo"],
            [<C key="c">version</C>, "string", "Versione principale attuale del dominio di firma"],
            [<C key="c">chainId</C>, "uint256", "Chain id EIP-155"],
            [<C key="c">verifyingContract</C>, "address", "Il contratto che verifica la firma"],
            [<C key="c">salt</C>, "bytes32", "Un salt per disambiguare, come ultima risorsa"],
          ]}
        />
        <P>
          Tutti e cinque sono facoltativi: la specifica dice che chi progetta un protocollo deve
          includere solo i campi che hanno senso per il suo dominio. Il tipo di dominio deve
          elencare esattamente i campi di cui il contratto calcola l&apos;hash, perché{" "}
          <C>EIP712Domain(string name,string version,uint256 chainId)</C> e la versione a quattro
          campi danno separator diversi per gli stessi valori. Quando lo strumento ricava il tipo
          di dominio, usa i campi presenti nel tuo JSON del dominio nell&apos;ordine qui sopra; se
          il tuo contratto usa un altro ordine, metti un <C>EIP712Domain</C> esplicito nel JSON dei
          types. Lo strumento mostra il tipo di dominio che ha usato, così puoi confrontarlo.
        </P>
        <P>
          Per vedere che cosa usa il contratto, chiama la sua view <C>DOMAIN_SEPARATOR()</C> e
          confrontala con il passaggio 1 oppure, se implementa{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>, leggi i campi da{" "}
          <C>eip712Domain()</C>. Non tutti i contratti ce l&apos;hanno: USDC su mainnet fa revert
          su <C>eip712Domain()</C> ma espone <C>DOMAIN_SEPARATOR()</C>.
        </P>
      </Section>

      <Section title="Regole di codifica che rompono le firme">
        <SubSection title="Struct annidate e stringa del tipo">
          <P>
            Una struct che fa riferimento ad altre struct aggiunge le loro definizioni alla propria
            stringa del tipo, ordinate per nome. Fai clic su{" "}
            <strong>Carica l&apos;esempio EIP-712</strong> per caricare l&apos;esempio Mail della
            specifica, in cui <C>Mail</C> ha due campi <C>Person</C>. Lo strumento mostra:
          </P>
          <Pre label="Esempio Mail (EIP-712)">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            Corrispondono all&apos;implementazione di riferimento distribuita con l&apos;EIP. Il
            valore di una struct annidata viene codificato come il suo <C>hashStruct</C>, quindi un
            solo campo sbagliato in profondità cambia tutti gli hash sopra di esso.
          </P>
        </SubSection>
        <SubSection title="string, bytes e array">
          <P>
            I valori <C>string</C> e <C>bytes</C> vengono codificati come keccak256 del loro
            contenuto, non come dati codificati in ABI. Un array viene codificato come keccak256
            della concatenazione degli encodeData dei suoi elementi, che per un array di struct
            significa i loro struct hash. Gli array a dimensione fissa come <C>uint256[3]</C>{" "}
            devono avere esattamente quel numero di elementi.
          </P>
        </SubSection>
        <SubSection title="Interi, indirizzi e booleani">
          <P>
            Gli interi vengono estesi con segno a 256 bit, gli indirizzi codificati come{" "}
            <C>uint160</C> e i booleani come 0 o 1, ciascuno in una parola di 32 byte. Un campo il
            cui tipo nel JSON è <C>uint256</C> mentre la struct Solidity dice <C>uint64</C> cambia
            la stringa del tipo e quindi il type hash, anche se il valore è lo stesso.
          </P>
        </SubSection>
      </Section>

      <Section title="Esempio pratico: permit ERC-2612">
        <P>
          Il dominio qui sotto è USDC su mainnet (<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>)
          così come letto dal contratto: <C>name()</C> restituisce <C>USD Coin</C> e{" "}
          <C>version()</C> restituisce <C>2</C>. Owner, spender, value, nonce e deadline sono
          illustrativi: 1 USDC (6 decimali), nonce 0 e una scadenza al 2027-01-01 00:00 UTC.
        </P>
        <Pre label="Input">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="Output">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          Il domain separator è uguale a quello che il contratto restituisce da{" "}
          <C>DOMAIN_SEPARATOR()</C>, e il type hash è uguale al suo <C>PERMIT_TYPEHASH()</C>,
          quindi il dominio è corretto. Con <C>version</C> impostato su <C>1</C> o <C>chainId</C>{" "}
          impostato su una testnet, lo struct hash resta lo stesso ma il domain separator e il
          digest cambiano, e il token rifiuta la firma. Per un permit reale, leggi il nonce
          attuale dell&apos;owner da <C>nonces(owner)</C>. Per impostare i campi del Permit, usa il{" "}
          <ToolLink id="erc20-permit-generator" locale="it">generatore di permit ERC-20 (EIP-2612)</ToolLink>
          , poi incolla qui il dominio e il messaggio per verificare gli hash.
        </P>
      </Section>

      <Section title="Debug di una firma che non si verifica">
        <P>
          Controlla gli hash dall&apos;esterno verso l&apos;interno: se il domain separator è
          diverso, il problema è nel dominio; se è diverso solo lo struct hash, è nei types o nel
          messaggio.
        </P>
        <List>
          <Item>
            <strong>chainId sbagliato.</strong> Una firma fatta su una testnet non si verifica su
            mainnet, e un wallet connesso alla rete sbagliata firma il dominio sbagliato.
          </Item>
          <Item>
            <strong>verifyingContract sbagliato.</strong> Dietro un proxy, usa l&apos;indirizzo
            del proxy (quello che chiamano gli utenti), non l&apos;implementazione.
          </Item>
          <Item>
            <strong>Version o name non corrispondenti.</strong> Usa le stringhe esatte di cui il
            contratto calcola l&apos;hash; USDC su mainnet è <C>USD Coin</C> e <C>2</C>, non{" "}
            <C>USDC</C> e <C>1</C>.
          </Item>
          <Item>
            <strong>Campi del dominio mancanti o in più.</strong> Un dominio con <C>salt</C>, o
            senza <C>verifyingContract</C>, ha una stringa del tipo di dominio diversa.
          </Item>
          <Item>
            <strong>Ordine o tipi dei campi diversi dalla struct Solidity.</strong> La stringa del
            tipo deve corrispondere al type hash del contratto carattere per carattere.
          </Item>
          <Item>
            <strong>Nonce già usato o deadline scaduta.</strong> Gli hash possono essere giusti e
            la chiamata fare comunque revert.
          </Item>
        </List>
        <P>
          Una volta che il digest corrisponde, un problema di firma sta nella firma stessa. Puoi{" "}
          <ToolLink id="ecdsa-signature" locale="it">separare una firma in r, s, v</ToolLink> per
          controllarne le parti, o calcolare da solo un type hash con lo strumento{" "}
          <ToolLink id="keccak-hash" locale="it">hash Keccak-256</ToolLink>.
        </P>
      </Section>

      <Section title="Calcolalo nel codice">
        <P>viem accetta le stesse quattro parti dello strumento:</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          In ethers v6, <C>TypedDataEncoder.hash(domain, types, value)</C> restituisce il digest.
          Passa i types senza <C>EIP712Domain</C>: ethers costruisce il tipo di dominio
          dall&apos;oggetto domain e ricava da solo il tipo primario.
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          On-chain, il contratto <C>EIP712</C> di OpenZeppelin costruisce il dominio da{" "}
          <C>name</C>, <C>version</C>, il chain id corrente e <C>address(this)</C>, e{" "}
          <C>_hashTypedDataV4(structHash)</C> restituisce il digest:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          Altri strumenti per le firme e il lavoro sui contratti si trovano tra gli{" "}
          <PageLink href="/?category=web3" locale="it">strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come calcolo un digest EIP-712 per signTypedData?",
      answer:
        "Incolla domain, types, message e tipo primario del payload signTypedData nel calcolatore qui sopra e premi Calcola hash. Il digest è il keccak256 di 0x1901, del domain separator e dello struct hash del messaggio; nel codice, hashTypedData di viem o TypedDataEncoder.hash di ethers restituiscono lo stesso valore.",
    },
    {
      question: "Che cos'è il domain separator EIP-712?",
      answer:
        "È l'hashStruct della struct EIP712Domain: nome dell'app, versione, chain id, contratto verificatore e salt facoltativo. Lega una firma a un solo contratto su una sola chain, così non può essere riutilizzata altrove. I contratti di solito lo espongono come DOMAIN_SEPARATOR().",
    },
    {
      question: "Perché la mia firma EIP-712 non si verifica on-chain?",
      answer:
        "Di solito il dominio è diverso da quello del contratto: un chainId sbagliato, l'indirizzo dell'implementazione invece di quello del proxy, una stringa name o version diversa, oppure un campo del dominio in più o mancante. Se il domain separator corrisponde, confronta la stringa del tipo e lo struct hash, poi controlla nonce e deadline.",
    },
    {
      question: "Che cosa significa il prefisso 0x1901?",
      answer:
        "0x19 è il prefisso ERC-191 che impedisce ai dati firmati di essere una transazione Ethereum valida, e 0x01 è il byte di versione per i dati strutturati, che indica che i 32 byte successivi sono il domain separator. Segue lo struct hash del messaggio.",
    },
    {
      question: "Quali campi di EIP712Domain sono obbligatori?",
      answer:
        "Nessuno singolarmente: la specifica permette a ogni protocollo di includere solo i campi che hanno senso per lui, tra name, version, chainId, verifyingContract e salt. Quello che conta è che chi firma e il contratto usino esattamente lo stesso insieme, nello stesso ordine.",
    },
    {
      question: "Come si calcola l'hash di struct annidate e array in EIP-712?",
      answer:
        "Un campo struct annidato viene codificato come l'hashStruct di quella struct, e la sua definizione viene aggiunta alla stringa del tipo del genitore, ordinata per nome. Un array viene codificato come keccak256 della concatenazione delle codifiche dei suoi elementi, e i valori string e bytes come keccak256 del loro contenuto.",
    },
  ],
};
