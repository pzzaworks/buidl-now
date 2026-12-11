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

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Decodificatore di transazioni Ethereum",
  features: [
    "Decodifica transazioni Ethereum serializzate, firmate o non firmate, con parseTransaction di viem",
    "Envelope legacy (con o senza chain id EIP-155), EIP-2930, EIP-1559, EIP-4844 ed EIP-7702",
    "Recupera il mittente (Indirizzo mittente) e calcola l'hash delle transazioni firmate",
    "Mostra tipo, chain id, destinatario con checksum EIP-55, valore in wei ed ETH, calldata, nonce e gas limit",
    "Gas price in wei e gwei per legacy ed EIP-2930, max fee e priority fee in gwei per EIP-1559 e successivi, comprese le fee pari a zero",
    "Mostra l'errore di parsing di viem quando l'input non è una transazione valida",
  ],
  body: (
    <>
      <Section title="Decodifica una transazione grezza">
        <P>
          Incolla una transazione serializzata (la stringa hex <C>0x</C> che passi a{" "}
          <C>eth_sendRawTransaction</C>, o la transazione grezza esportata da un block explorer o
          da un wallet) in <strong>Transazione grezza (Hex)</strong> e premi{" "}
          <strong>Decodifica transazione</strong>. In{" "}
          <strong>Campi della transazione decodificati</strong> lo strumento mostra l&apos;hash
          della transazione, il tipo, il chain ID, il mittente, il destinatario, il valore in wei e
          in ETH, la calldata, il nonce, il gas limit e i campi delle fee propri del tipo di
          transazione.
        </P>
        <P>
          Usalo per controllare cosa sta per trasmettere un wallet o uno script prima di inviarlo,
          o per rileggere una transazione che hai solo in hex. La decodifica avviene nel tuo
          browser con{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">parseTransaction di viem</Ext>
          ; lo strumento non fa nessuna richiesta di rete, quindi non può dirti se la transazione è
          stata minata o se andrà a buon fine.
        </P>
        <P>
          Una transazione serializzata non ha un campo mittente. Per una transazione firmata lo
          strumento recupera il mittente dalla firma e lo mostra come{" "}
          <strong>Indirizzo mittente</strong>, e mostra l&apos;
          <strong>Hash della transazione</strong>, l&apos;hash Keccak-256 dei byte firmati (vedi
          sotto). Una transazione non firmata non ha né l&apos;uno né l&apos;altro, quindi lo
          strumento dice{" "}
          <C>Transazione non firmata: senza firma non c&apos;è un mittente da recuperare né un hash della transazione.</C>{" "}
          La calldata viene mostrata come hex grezzo, non decodificata in una chiamata di
          funzione.
        </P>
      </Section>

      <Section title="Esempio svolto: la transazione di test di EIP-155">
        <P>
          La <Ext href="https://eips.ethereum.org/EIPS/eip-155">specifica EIP-155</Ext> si chiude
          con un esempio firmato: nonce 9, un gas price di 20 gwei, 21,000 gas e 1 ETH verso{" "}
          <C>0x3535...3535</C> sulla chain 1.
        </P>
        <Pre label="Input">{eip155Tx}</Pre>
        <Pre label="Decodificato">{`
Hash della transazione   0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
Tipo                     legacy
Chain ID                 1
Indirizzo mittente       0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
Indirizzo destinatario   0x3535353535353535353535353535353535353535
Valore (Wei)             1000000000000000000
Valore (ETH)             1
Dati                     0x
Nonce                    9
Limite di gas            21000
Prezzo del gas (Wei)     20000000000
Prezzo del gas (Gwei)    20
`}</Pre>
        <P>
          Un trasferimento EIP-1559 di 0,01 ETH firmato con la chiave privata demo{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> (una chiave
          demo banalmente indovinabile che non deve mai contenere fondi) viene decodificato con
          tipo <C>eip1559</C>, valore <C>10000000000000000</C> wei,{" "}
          <strong>Commissione massima per gas</strong> <C>30 gwei</C> e <strong>Commissione di priorità massima</strong>{" "}
          <C>1.5 gwei</C>. Il mittente è l&apos;indirizzo della chiave demo e il destinatario
          viene mostrato con il suo checksum EIP-55:
        </P>
        <Pre label="Input EIP-1559">{eip1559Tx}</Pre>
        <Pre label="Decodificato (estratto)">{`
Hash della transazione   0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
Indirizzo mittente       0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
Indirizzo destinatario   0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="Tipi di transazione e loro codifica">
        <P>
          Una transazione legacy è una semplice lista{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>
          , quindi il suo primo byte è <C>0xc0</C> o superiore (l&apos;esempio inizia con{" "}
          <C>0xf8</C>). Da{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext> in poi, le
          transazioni più recenti sono un byte di tipo seguito dal payload RLP di quel tipo. Lo
          strumento riporta il tipo con il nome usato da viem:
        </P>
        <Table
          head={["Primo byte", "Tipo mostrato", "Campi delle fee mostrati", "Specifica"]}
          rows={[
            ["Da 0xc0 a 0xff", <C key="t">legacy</C>, "Prezzo del gas (Wei), Prezzo del gas (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Prezzo del gas (Wei), Prezzo del gas (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "Commissione massima per gas, Commissione di priorità massima", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "Commissione massima per gas, Commissione di priorità massima", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "Commissione massima per gas, Commissione di priorità massima", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          Vengono mostrati solo i campi comuni a tutti i tipi. La access list (EIP-2930 e
          successivi), la blob fee e gli hash dei blob (EIP-4844), la authorization list
          (EIP-7702) e i valori di firma <C>v</C>, <C>r</C> e <C>s</C> vengono analizzati ma non
          mostrati; la firma serve a recuperare il mittente.
        </P>
        <SubSection title="Chain ID ed EIP-155">
          <P>
            Le transazioni tipizzate contengono il chain id come campo. Una transazione legacy lo
            codifica nel valore <C>v</C> della firma: <C>v = chainId * 2 + 35</C> oppure{" "}
            <C>+ 36</C>. L&apos;esempio ha <C>v = 0x25</C> (37), quindi chain 1. Una transazione
            legacy firmata prima di EIP-155, con <C>v</C> pari a 27 o 28, non ha chain id; è
            valida su ogni chain che accetta ancora transazioni di questo tipo, e il campo{" "}
            <strong>Chain ID</strong> resta vuoto.
          </P>
        </SubSection>
      </Section>

      <Section title="Casi limite ed errori">
        <List>
          <Item>
            <strong>Le fee pari a zero vengono mostrate.</strong> viem omette una fee pari a zero
            dalla transazione analizzata, ma lo strumento mostra comunque ogni campo delle fee del
            tipo: una priority fee pari a 0 si legge <C>0 gwei</C> e un gas price legacy pari a 0
            si legge <C>0</C>.
          </Item>
          <Item>
            <strong>Creazione di un contratto.</strong> Una transazione senza destinatario
            effettua il deployment di un contratto: <strong>Indirizzo destinatario</strong> è vuoto
            e <strong>Dati</strong> contiene l&apos;init code.
          </Item>
          <Item>
            <strong>Destinatario con checksum.</strong> Il destinatario è codificato in minuscolo,
            e lo strumento lo mostra nella sua forma con checksum EIP-55, come lo strumento di{" "}
            <ToolLink id="address-checksum" locale="it">checksum degli indirizzi</ToolLink>.
          </Item>
          <Item>
            <strong>Non è una transazione.</strong> Un input che non si riesce ad analizzare
            mostra il messaggio di viem dopo <C>Errore:</C>. Per <C>0x1234</C> è{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>, perché <C>0x12</C>{" "}
            non è un byte di tipo noto. Una transazione troncata elenca gli attributi mancanti.
          </Item>
          <Item>
            <strong>Un hash di transazione non è una transazione.</strong> L&apos;hash di 32 byte
            mostrato sugli explorer non può essere decodificato; servono i byte serializzati
            completi.
          </Item>
          <Item>
            <strong>Transazioni blob con sidecar.</strong> Una transazione EIP-4844 nella sua
            forma di rete porta blob, commitment e proof dopo il payload firmato. L&apos;hash copre
            solo la transazione firmata, quindi lo strumento ne calcola l&apos;hash senza i
            sidecar.
          </Item>
          <Item>
            <strong>Firma non valida.</strong> Se i valori della firma non permettono il
            recupero, per esempio con un <C>r</C> fuori dall&apos;ordine della curva, l&apos;hash
            viene comunque mostrato e <strong>Indirizzo mittente</strong> resta vuoto con{" "}
            <C>Impossibile recuperare il mittente:</C> seguito dal motivo.
          </Item>
        </List>
      </Section>

      <Section title="Come vengono ricavati mittente e hash">
        <P>
          L&apos;hash della transazione è il keccak256 dei byte firmati serializzati. Lo strumento{" "}
          <ToolLink id="keccak-hash" locale="it">hash Keccak-256</ToolLink> in modalità Hex dà lo
          stesso valore per l&apos;esempio di EIP-155,{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>. Il mittente
          viene recuperato dalla firma sul payload non firmato, ed è quello che fa lo strumento
          con viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          In ethers v6, <C>Transaction.from(raw)</C> analizza i byte ed espone <C>from</C> e{" "}
          <C>hash</C> per le transazioni firmate.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Cerca la funzione dietro i primi quattro byte della calldata con la{" "}
          <ToolLink id="method-id-finder" locale="it">ricerca di Method ID</ToolLink>, e
          decodifica gli argomenti che seguono con il{" "}
          <ToolLink id="abi-encoder" locale="it">codificatore e decodificatore ABI</ToolLink>.
          Converti importi in wei e gwei con il{" "}
          <ToolLink id="eth-unit-converter" locale="it">convertitore di unità ETH</ToolLink>. Se
          una transazione è fallita on-chain, il{" "}
          <ToolLink id="revert-reason-decoder" locale="it">decodificatore di motivi di revert</ToolLink>{" "}
          spiega perché. Trovi altri strumenti negli{" "}
          <PageLink href="/?category=web3" locale="it">strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come decodifico una transazione Ethereum grezza?",
      answer:
        "Incolla la stringa hex 0x nel decodificatore e premi Decodifica transazione. Analizza la lista RLP o l'envelope tipizzato con parseTransaction di viem e mostra tipo, chain id, destinatario, valore, calldata, nonce, gas limit e campi delle fee, oltre al mittente e all'hash della transazione per una transazione firmata. Nel codice, parseTransaction di viem o Transaction.from di ethers fanno la stessa cosa.",
    },
    {
      question: "Come fa il decodificatore a conoscere l'indirizzo mittente?",
      answer:
        "Una transazione serializzata non ha un campo from: il mittente viene recuperato dalla firma con recoverTransactionAddress di viem, come Transaction.from(raw).from di ethers. Una transazione non firmata non ha firma, quindi il decodificatore non mostra né mittente né hash.",
    },
    {
      question: "Come capisco di che tipo è una transazione grezza?",
      answer:
        "Guarda il primo byte. 0x01 è EIP-2930, 0x02 EIP-1559, 0x03 EIP-4844 e 0x04 EIP-7702. Un primo byte pari a 0xc0 o superiore indica una lista RLP legacy. Il decodificatore mostra il tipo come legacy, eip2930, eip1559, eip4844 o eip7702.",
    },
    {
      question: "Come ottengo l'hash della transazione dall'hex di una transazione grezza?",
      answer:
        "L'hash è il keccak256 dell'intera transazione firmata serializzata. Il decodificatore lo mostra come Hash della transazione per qualsiasi transazione firmata; nel codice, chiama keccak256(raw) in viem.",
    },
    {
      question: "Il decodificatore di transazioni invia la mia transazione da qualche parte?",
      answer:
        "No. Il parsing avviene nel tuo browser e lo strumento non fa nessuna richiesta di rete. Inoltre non può trasmettere la transazione né controllare se è stata minata.",
    },
  ],
};
