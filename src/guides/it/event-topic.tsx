import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "Calcolatore di topic di evento (topic0)",
  features: [
    "Hash topic0 completo di 32 byte da una firma di evento o da una dichiarazione Solidity completa",
    "Mostra la firma canonica su cui è stato calcolato l'hash",
    "Si aggiorna mentre scrivi, con un pulsante Calcola per ricalcolare",
    "Funziona con qualsiasi evento, compresi parametri tuple e array",
    "Copia il topic con un clic",
  ],
  body: (
    <>
      <Section title="Calcola il topic di un evento">
        <P>
          Scrivi la firma dell&apos;evento, per esempio <C>Transfer(address,address,uint256)</C>,
          oppure incolla la dichiarazione dal contratto, come{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>, nel
          campo <strong>Firma dell&apos;evento</strong>. Mentre scrivi, il campo{" "}
          <strong>Firma canonica</strong> mostra la stringa su cui viene calcolato l&apos;hash e il
          campo <strong>Topic dell&apos;evento (Topic0 - 32 byte)</strong> mostra il topic,
          ciascuno con un pulsante di copia. <strong>Calcola</strong> ricalcola e{" "}
          <strong>Reimposta</strong> cancella tutto.
        </P>
        <P>
          Un input che non si può analizzare mostra un errore invece di un topic. Un nome da solo
          come <C>Transfer</C> dà{" "}
          <em>
            Firma di evento non valida. Usa una forma come Transfer(address,address,uint256) o
            event Transfer(address indexed from, address indexed to, uint256 value).
          </em>{" "}
          La firma viene analizzata con{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem di viem</Ext> e l&apos;hash
          viene calcolato con <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext>{" "}
          nel tuo browser. Non viene fatta alcuna richiesta di rete.
        </P>
      </Section>

      <Section title="Che cos'è topic0">
        <P>
          Ogni log emesso da un contratto EVM porta fino a quattro <strong>topic</strong> di 32
          byte e un campo <strong>data</strong>. Per un normale evento Solidity (non anonimo), la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            specifica ABI
          </Ext>{" "}
          mette l&apos;hash Keccak-256 della firma dell&apos;evento in topic0, i parametri{" "}
          <C>indexed</C> nei topic da 1 a 3 e gli altri parametri codificati in ABI in data. Un
          trasferimento ERC-20 di 10^18 unità base da{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> a{" "}
          <C>0x1111111111111111111111111111111111111111</C> ha questo aspetto:
        </P>
        <Pre label="Log Transfer ERC-20">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          I nodi indicizzano i topic, quindi topic0 è il modo per chiedere «tutti gli eventi
          Transfer» senza leggere ogni log. A differenza di un selettore di funzione, che tiene
          solo i primi 4 byte, il topic è l&apos;intero hash di 32 byte.
        </P>
        <SubSection title="Parametri indicizzati ed eventi anonimi">
          <List>
            <Item>
              Un evento non anonimo può avere fino a tre parametri <C>indexed</C>. Un evento{" "}
              <C>anonymous</C> non ha affatto topic0 e può indicizzarne quattro, il che significa
              anche che non si può filtrare per firma.
            </Item>
            <Item>
              Un tipo valore indicizzato (<C>address</C>, <C>uint256</C>, <C>bool</C>,{" "}
              <C>bytes32</C>...) viene memorizzato riempito a sinistra fino a 32 byte, come in
              topics[1] qui sopra.
            </Item>
            <Item>
              Un tipo riferimento indicizzato (<C>string</C>, <C>bytes</C>, array, struct) viene
              memorizzato come hash Keccak-256 del suo valore, quindi l&apos;originale non si può
              rileggere dal log. Una <C>string</C> indicizzata che contiene <C>hello</C> è il topic{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>, che è ciò
              che lo <ToolLink id="keccak-hash" locale="it">strumento Keccak-256</ToolLink> dà per
              quel testo.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Topic degli eventi dei token più comuni">
        <Table
          caption="topic0 degli eventi ERC-20, ERC-721 ed ERC-1155"
          head={["Firma dell'evento", "Standard", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          <C>Transfer</C> di ERC-20 ed ERC-721 hanno la stessa firma e quindi lo stesso topic0. La
          differenza sta in ciò che viene indicizzato: ERC-721 indicizza il token id, quindi il suo
          log Transfer ha quattro topic e data vuoto, mentre quello di ERC-20 ha tre topic e
          l&apos;importo in data. Controlla il numero di topic prima di decodificare un log
          individuato solo tramite topic0.
        </P>
      </Section>

      <Section title="La firma canonica su cui l'ABI calcola l'hash">
        <P>
          topic0 è l&apos;hash della firma canonica: il nome dell&apos;evento e i tipi dei
          parametri separati da virgole, senza la parola chiave <C>event</C>, senza{" "}
          <C>indexed</C>, senza nomi di parametri e senza spazi. Calcolare l&apos;hash della
          dichiarazione come testo grezzo dà un hash diverso e inutile; il testo{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> ha come
          hash <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>. Per
          questo lo strumento prima analizza l&apos;input e ricostruisce la firma canonica, così
          tutti questi danno <C>Transfer(address,address,uint256)</C> e il topic corretto{" "}
          <C>0xddf252ad...523b3ef</C>:
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C>, perché <C>uint</C> viene espanso in{" "}
            <C>uint256</C>
          </Item>
        </List>
        <P>
          Anche le tuple inline vengono espanse:{" "}
          <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          diventa <C>OrderFilled((address,uint256)[],bytes32)</C>, topic{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>.
        </P>
        <P>
          Lo strumento non vede le tue definizioni di tipo, quindi una struct scritta per nome,
          come in <C>event Deposited(Order order)</C>, dà{" "}
          <em>
            Tipo sconosciuto &quot;Order&quot;. Scrivi una struct come tupla dei tipi dei suoi
            membri, ad esempio (address,uint256), e un enum come uint8.
          </em>{" "}
          Scrivi anche i tipi contratto come <C>address</C>. Una dichiarazione <C>function</C> o{" "}
          <C>error</C> viene rifiutata con un rimando allo strumento del selettore di funzione. Il
          nome resta sensibile a maiuscole e minuscole.
        </P>
      </Section>

      <Section title="Filtra i log per topic">
        <P>
          Con JSON-RPC grezzo, passa i topic a{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>{" "}
          per posizione. <C>null</C> corrisponde a qualsiasi valore, e un topic di indirizzo è
          l&apos;indirizzo riempito fino a 32 byte. Questo filtro restituisce i log Transfer in cui
          il mittente è <C>0xd8dA...6045</C>:
        </P>
        <Pre label="Parametri di eth_getLogs">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>
          viem calcola il topic al posto tuo, e il suo <C>toEventSelector</C> accetta anche una
          dichiarazione completa, che normalizza prima di calcolare l&apos;hash:
        </P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          In Solidity, un evento non anonimo espone il suo topic come <C>Transfer.selector</C>, un{" "}
          <C>bytes32</C>. In ethers v6, <C>id(&quot;Transfer(address,address,uint256)&quot;)</C>{" "}
          restituisce lo stesso hash ma lo calcola sul testo così com&apos;è, quindi richiede la
          forma canonica; copiala dal campo <strong>Firma canonica</strong>.
        </P>
        <P>
          Per decodificare i valori non indicizzati nel data di un log, incollalo nel{" "}
          <ToolLink id="abi-encoder" locale="it">decodificatore ABI</ToolLink> insieme ai loro
          tipi. Per i selettori di 4 byte di funzioni ed errori, usa il{" "}
          <ToolLink id="function-selector" locale="it">calcolatore di selettori di funzione</ToolLink>.
          Altri strumenti si trovano tra gli{" "}
          <PageLink href="/?category=web3" locale="it">strumenti per sviluppatori Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Che cos'è topic0 in un log Ethereum?",
      answer:
        "Per un evento Solidity non anonimo, topic0 è l'hash Keccak-256 della firma canonica dell'evento, come Transfer(address,address,uint256). Identifica di quale evento si tratta in un log, così puoi filtrare i log in base a esso. I parametri indicizzati seguono nei topic da 1 a 3.",
    },
    {
      question: "Qual è il topic dell'evento Transfer di ERC-20?",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef, l'hash keccak256 di Transfer(address,address,uint256). Il Transfer di ERC-721 ha la stessa firma e lo stesso topic0, ma indicizza il token id, quindi i suoi log hanno quattro topic invece di tre.",
    },
    {
      question: "Perché il topic del mio evento non corrisponde ai log?",
      answer:
        "Controlla la firma canonica che mostra lo strumento. Se è diversa dall'evento nel contratto, un tipo è sbagliato: una struct va scritta come tupla dei tipi dei suoi membri e un tipo contratto come address. Se il tuo codice calcola da solo il topic, deve calcolare l'hash esattamente di quella stringa canonica; la parola chiave event, indexed, i nomi dei parametri e gli spazi cambiano tutti l'hash.",
    },
    {
      question: "Perché non riesco a leggere una string indicizzata da un log?",
      answer:
        "I tipi riferimento indicizzati, come string, bytes, array e struct, vengono memorizzati come hash Keccak-256 del loro valore, perché un topic è di soli 32 byte. Puoi verificare se un log corrisponde a un valore noto calcolandone l'hash, ma non puoi ricavare il valore dal topic.",
    },
    {
      question: "Gli eventi anonimi hanno un topic0?",
      answer:
        "No. Un evento anonimo non memorizza l'hash della sua firma, quindi tutti i suoi topic sono parametri indicizzati e può indicizzarne quattro invece di tre. Non si può filtrare per firma dell'evento.",
    },
  ],
};
