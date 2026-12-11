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

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Costruttore di transazioni batch Safe",
  features: [
    "Un numero qualsiasi di transazioni, ciascuna con un indirizzo to, un valore in wei e calldata hex",
    "Selettore di rete per il chainId, o qualsiasi chain ID personalizzato",
    "File batch nel formato del Safe Transaction Builder, con lo stesso meta.checksum scritto dall'app",
    "Download come file .json da trascinare sul Transaction Builder, oppure copia del JSON",
    "Controlla ogni indirizzo, valore e calldata prima di generare",
  ],
  body: (
    <>
      <Section title="Costruisci un batch di transazioni Safe">
        <P>
          Scegli la <strong>Rete</strong> del tuo Safe (oppure{" "}
          <strong>Altra (inserisci il chain ID)</strong> per scrivere un{" "}
          <strong>Chain ID</strong>). Ogni scheda è una transazione: compila{" "}
          <strong>Indirizzo di destinazione</strong>, <strong>Valore (in Wei)</strong> e{" "}
          <strong>Dati (Hex)</strong>, e premi <strong>+ Aggiungi transazione</strong> per la
          successiva (<strong>Rimuovi</strong> elimina una scheda quando ce n&apos;è più di una).
          Premi <strong>Genera batch</strong> per ottenere l&apos;
          <strong>Output batch JSON</strong>.
        </P>
        <P>
          L&apos;output è un file batch per l&apos;app{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          di Safe. Il Transaction Builder importa file, non testo incollato: premi{" "}
          <strong>Scarica file JSON</strong> per salvarlo come <C>safe-batch-1.json</C> (il numero
          è il chain ID), apri il Transaction Builder nel tuo Safe e trascina il file su di esso,
          oppure fai clic sulla sua area di rilascio per scegliere il file. Il Safe propone quindi
          tutte le transazioni come un&apos;unica transazione multisig che gli owner firmano una
          sola volta. Se una qualsiasi chiamata del batch va in revert, va in revert l&apos;intero
          batch.
        </P>
        <P>
          Lo strumento funziona nel tuo browser e non effettua richieste di rete. Non si collega
          al tuo Safe né a un wallet, e non verifica che i calldata facciano ciò che intendi.
        </P>
      </Section>

      <Section title="Esempio pratico: inviare ETH e USDC in un unico batch">
        <P>
          Rete Ethereum (chain ID 1). La transazione 1 invia 0,01 ETH (
          <C>10000000000000000</C> wei) con dati vuoti. La transazione 2 chiama USDC su mainnet
          con valore <C>0</C> e i calldata di{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>, cioè 1 USDC,
          perché USDC ha 6 decimali. Entrambi i destinatari sono account di test pubblici di
          Hardhat/Anvil.
        </P>
        <Pre label="Output batch JSON">{exampleJson}</Pre>
        <P>
          I calldata sono il selector <C>0xa9059cbb</C> seguito dal destinatario e
          dall&apos;importo, ciascuno riempito fino a 32 byte. <C>createdAt</C> è il momento in cui
          hai premuto <strong>Genera batch</strong>, in millisecondi, quindi il checksum cambia a
          ogni generazione.
        </P>
      </Section>

      <Section title="Il formato del file batch">
        <Table
          head={["Campo", "Cosa scrive lo strumento", "Note"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "Versione del formato del file batch"],
            [<C key="f">chainId</C>, "La rete selezionata, come stringa", "Chain ID decimale"],
            [<C key="f">createdAt</C>, "Ora attuale in ms", "Informativo"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "La versione del Transaction Builder di cui segue il formato"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "Lo strumento non conosce il tuo Safe né il tuo owner"],
            [<C key="f">meta.checksum</C>, "keccak256 del batch", "Vedi sotto"],
            [<C key="f">transactions[].to</C>, "Il tuo indirizzo, così come scritto", "Con checksum o tutto in minuscolo"],
            [<C key="f">transactions[].value</C>, "Il tuo valore, come stringa", "Wei, come numero intero"],
            [<C key="f">transactions[].data</C>, "I tuoi calldata", <><C>0x</C> per un semplice trasferimento</>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "Lo strumento non accetta un ABI"],
          ]}
        />
        <P>
          Non c&apos;è alcun campo <C>operation</C>: il formato non lo prevede, e il Transaction
          Builder propone ogni voce come una normale call.
        </P>
        <SubSection title="Il checksum">
          <P>
            All&apos;importazione il Transaction Builder ricalcola <C>meta.checksum</C> e, quando
            manca o non corrisponde, avvisa che il batch contiene proprietà modificate. Lo
            strumento lo calcola esattamente come il <C>checksum.ts</C> dell&apos;app: il batch
            senza <C>meta.checksum</C> e con <C>meta.name</C> impostato a <C>null</C> viene
            serializzato con le chiavi ordinate, e il checksum è l&apos;hash keccak256 di quella
            stringa. La suite di test verifica l&apos;implementazione con la fixture del checksum
            dei test dell&apos;app stessa. Poiché <C>meta.name</C> è escluso, puoi rinominare il
            batch nel file senza avvisi; modificare qualsiasi altro valore lo fa scattare.
          </P>
        </SubSection>
        <SubSection title="Scegli la rete giusta">
          <P>
            Il Transaction Builder confronta <C>chainId</C> con la rete del Safe aperto e avvisa
            che il batch proviene da un&apos;altra chain quando sono diversi. L&apos;elenco
            comprende reti come <C>10</C> (OP Mainnet), <C>137</C> (Polygon), <C>8453</C> (Base),{" "}
            <C>42161</C> (Arbitrum One) e <C>11155111</C> (Sepolia); qualsiasi altro chain ID può
            essere scritto come numero intero positivo.
          </P>
        </SubSection>
      </Section>

      <Section title="Validazione ed errori comuni">
        <Table
          head={["Messaggio", "Causa"]}
          rows={[
            ["Tutte le transazioni devono avere un indirizzo 'to'", "Una scheda ha l'Indirizzo di destinazione vuoto."],
            [<C key="m">Indirizzo non valido: 0x1234</C>, "Non è 0x più 40 caratteri hex, oppure è un indirizzo con maiuscole e minuscole miste e un checksum errato."],
            [<C key="m">Valore non valido: 0.5</C>, "Il valore non è un numero intero di wei (anche 1e18, -1 o 1,000)."],
            [<C key="m">I dati devono essere 0x seguito da un numero pari di cifre hex: 0xzz</C>, "I calldata non sono hex, non hanno 0x o hanno una lunghezza dispari."],
            [<C key="m">Chain ID non valido: 0. Inserisci un numero intero positivo, ad es. 11155111</C>, "Il chain ID personalizzato è vuoto, zero o non è un numero intero."],
          ]}
        />
        <List>
          <Item>
            <strong>Valore in ETH invece che in wei.</strong> Il valore è in wei. Il{" "}
            <ToolLink id="eth-unit-converter" locale="it">convertitore di unità ETH</ToolLink>{" "}
            trasforma 0,01 ETH in <C>10000000000000000</C>.
          </Item>
          <Item>
            <strong>Importi di token senza decimali.</strong> Gli importi dei token vanno dentro i
            calldata, nell&apos;unità più piccola del token: 1 USDC è <C>1000000</C>, 1 DAI è{" "}
            <C>1000000000000000000</C>. Il{" "}
            <ToolLink id="token-decimals-converter" locale="it">convertitore di decimali dei token</ToolLink>{" "}
            esegue la conversione.
          </Item>
          <Item>
            <strong>Calldata in hex valido ma sbagliati.</strong> Lo strumento controlla la forma,
            non il significato. Costruisci i calldata dal{" "}
            <ToolLink id="function-selector" locale="it">selettore di funzione</ToolLink> più gli
            argomenti{" "}
            <ToolLink id="abi-encoder" locale="it">codificati in ABI</ToolLink>, e controllali con
            la <ToolLink id="method-id-finder" locale="it">ricerca del method ID</ToolLink>.
          </Item>
          <Item>
            <strong>Inviare ETH a un contratto di token.</strong> Un trasferimento di token ha
            valore <C>0</C>; il valore in ETH va solo nelle transazioni che devono ricevere ETH.
          </Item>
        </List>
      </Section>

      <Section title="Costruisci lo stesso batch nel codice">
        <P>viem costruisce i calldata che lo strumento si aspetta nel campo data:</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          All&apos;interno di una Safe App, <C>sdk.txs.send({"{ txs }"})</C> del Safe Apps SDK
          propone un array del genere come un unico batch; è ciò che il Transaction Builder chiama
          dopo l&apos;importazione. Per i flussi di governance con un ritardo, vedi il{" "}
          <ToolLink id="timelock-transaction-builder" locale="it">
            costruttore di transazioni timelock
          </ToolLink>
          . Altri strumenti si trovano tra gli{" "}
          <PageLink href="/?category=web3" locale="it">strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come importo un batch nel Safe Transaction Builder?",
      answer:
        "Scegli la rete del tuo Safe, genera il batch e premi Scarica file JSON. Apri l'app Transaction Builder nel tuo Safe e trascina il file su di essa, oppure fai clic sull'area di rilascio per scegliere il file. Controlla le transazioni elencate, poi crea il batch e fallo firmare agli owner.",
    },
    {
      question: "Perché il Transaction Builder avvisa di proprietà modificate o di un'altra chain?",
      answer:
        "L'avviso sulle proprietà modificate significa che meta.checksum non corrisponde al file, cosa che accade quando il file è stato modificato dopo la generazione (rinominare meta.name è l'eccezione). L'avviso sulla chain compare quando chainId è diverso dalla rete del Safe; genera di nuovo il batch con la rete giusta.",
    },
    {
      question: "Il valore è in ETH o in wei?",
      answer:
        "In wei, come numero intero scritto come stringa decimale. 0,01 ETH è 10000000000000000. Gli importi dei token non si impostano qui: fanno parte dei calldata, nell'unità più piccola del token.",
    },
    {
      question: "Posso fare una DelegateCall con il Transaction Builder?",
      answer:
        "No. Il suo formato di file batch non ha un campo operation e ogni voce viene proposta come normale call, quindi questo strumento non ha un'opzione DelegateCall. Le delegatecall eseguono codice con lo storage del Safe stesso e possono cambiarne gli owner; usale solo con contratti verificati da un audit e con un flusso pensato per esse.",
    },
    {
      question: "Cosa succede se una transazione di un batch Safe fallisce?",
      answer:
        "Il batch viene eseguito tramite il MultiSend di Safe, che annulla tutte le transazioni se anche una sola fallisce. Nulla del batch ha effetto, anche se chi lo esegue paga comunque il gas.",
    },
  ],
};
